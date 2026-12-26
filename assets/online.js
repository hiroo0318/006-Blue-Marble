// 여러 단말로 함께 하는 방. 규칙 계산은 game.js가 하고, 여기서는 로그인, 방, 상태 주고받기와 시작 화면을 맡는다.
// 모두 한 단말에서 하는 게임은 이 파일의 연결을 쓰지 않는다.
const ROOM_SERVER = "https://ultrjuxpudxlfllovcqq.supabase.co";
// 브라우저에 넣어도 되는 공개 키다. 권한은 DB 함수가 로그인한 계정으로 확인한다.
const ROOM_SERVER_KEY = "sb_publishable_972WNRyatAa2xYoRhKlc_A_uKxewYnB";
const LIVE_PAGE = "https://006-blue-marble.vercel.app/";
// 로그인이 저장되는 이름. 연결 파일의 기본 이름과 같다.
const LOGIN_KEY = `sb-${new URL(ROOM_SERVER).hostname.split(".")[0]}-auth-token`;
const DEVICE_KEY = "hanbakwi-device-v1";
const ROOM_KEY = "hanbakwi-room-v1";
const TASK_KEY = "hanbakwi-task-v1";
const POLL_TIME = 10_000;
// 세로로 열면 브라우저가 화면을 축소해 innerWidth가 커지므로 기기 화면 크기로 구분한다.
const deviceKind = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600 ? "phone" : "pc";
const THIS_DEVICE = deviceKind === "phone" ? "이 휴대폰" : "이 PC";

// 게임이 없을 때 보이는 화면: home, setup, code, seats, room, login, linking, retry
let lobby = "home";
let lobbyTask = null;
let attempt = 0;
// 새 게임에서 다른 단말이 맡을 자리.
let away = [false, false, false, false];
let codeDraft = "";
let foundRoom = null;
let chosenSeats = {};
let family = null;
let room = null;
let channel = null;
let sending = false;
let clientReady = null;
let retryTimer = null;

const ROOM_ERRORS = {
  OFFLINE: "인터넷 연결을 확인해 주세요.",
  NOT_FAMILY: "가족 목록에 없는 계정이에요. 등록된 가족 구글 계정으로 로그인해 주세요.",
  ROOM_NOT_FOUND: "이 번호의 방이 없어요. 번호를 다시 확인해 주세요.",
  NOT_IN_ROOM: "이 단말은 이제 그 방에 없어요. 다시 들어가려면 방 번호를 넣어 주세요.",
  SEAT_TAKEN: "그사이 다른 사람이 맡은 자리예요. 빈 자리를 다시 골라 주세요.",
  SEAT_EMPTY: "아직 빈 자리가 있어요.",
  BAD_SEAT: "고를 수 없는 자리예요.",
  PHONE_ONE_SEAT: "휴대폰에서는 한 자리만 맡을 수 있어요.",
  NOT_HOST: "방을 맡은 단말에서만 할 수 있어요.",
  STILL_HERE: "상대가 아직 접속해 있어요.",
  NOT_YOUR_TURN: "지금은 이 단말의 차례가 아니에요.",
  VERSION_CONFLICT: "그사이 상태가 바뀌었어요. 다시 눌러 주세요.",
  CANNOT_UNDO: "마지막에 조작한 단말에서만 되돌릴 수 있어요.",
  CANNOT_END: "지금은 끝내기를 바꿀 수 없어요.",
  NOT_PLAYING: "진행 중인 게임이 아니에요.",
  NO_CODE: "방 번호를 만들지 못했어요. 다시 눌러 주세요.",
};
const explain = error => ROOM_ERRORS[error.message] ?? "처리하지 못했어요. 다시 눌러 주세요.";

function stored(area, key, value) {
  try {
    if (value === undefined) return area.getItem(key);
    if (value === null) area.removeItem(key);
    else area.setItem(key, value);
  } catch { /* 저장을 막은 브라우저에서는 새로고침하면 방에 다시 들어가야 한다. */ }
  return null;
}

let memoryKey = null;
function deviceKey() {
  memoryKey ??= stored(localStorage, DEVICE_KEY);
  if (!memoryKey) {
    memoryKey = crypto.randomUUID();
    stored(localStorage, DEVICE_KEY, memoryKey);
  }
  return memoryKey;
}

// 서버 시각에 맞춰 단말마다 남은 시간이 같게 보이게 한다.
const now = () => Date.now() + (room?.offset ?? 0);
const canAct = () => !room || (room.status === "playing" && room.seats.some(seat => seat.here && room.actors.includes(seat.seat)));
const watching = () => Boolean(room && session) && session.phase !== "won" && !canAct();
const roomCode = code => `${code.slice(0, 3)} ${code.slice(3)}`;
const animating = () => Boolean(diceMotion || coinMotion || stage);

// 연결 -----------------------------------------------------------------------------

function connect() {
  clientReady ??= new Promise((resolve, reject) => {
    if (globalThis.supabase) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "./assets/supabase-2.121.0.js";
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      reject(new Error("OFFLINE"));
    };
    document.head.append(script);
  }).then(() => supabase.createClient(ROOM_SERVER, ROOM_SERVER_KEY, { db: { schema: "bluemarble" }, auth: { flowType: "pkce", storageKey: LOGIN_KEY } }))
    .catch(error => {
      clientReady = null;
      throw error;
    });
  return clientReady;
}

async function call(name, values = {}) {
  const client = await connect();
  const { data, error } = await client.rpc(name, values).abortSignal(AbortSignal.timeout(12_000));
  if (!error) return data;
  if (/^[A-Z]+(_[A-Z]+)+$/.test(error.message)) throw new Error(error.message);
  if (error.code === "42501" || error.code?.startsWith("PGRST3")) throw new Error("LOGIN");
  throw new Error(error.code ? "FAILED" : "OFFLINE");
}

const roomCall = (name, values = {}) => call(name, { p_room: room.id, p_device_key: deviceKey(), ...values });

async function signIn() {
  stored(sessionStorage, TASK_KEY, JSON.stringify({ task: lobbyTask, config, away }));
  const local = ["127.0.0.1", "localhost"].includes(location.hostname);
  const client = await connect();
  const { error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: local ? `${location.origin}/index.html` : `${location.origin}/`, queryParams: { prompt: "select_account" } },
  });
  if (error) throw new Error("OFFLINE");
}

// 방을 만들기 전에 로그인이 필요하다고 미리 알린다. 연결 파일을 불러오지 않고 저장된 로그인만 본다.
function loginNote() {
  return awaySeats().some(Boolean) && !stored(localStorage, LOGIN_KEY) ? '<p class="r-note">다른 단말과 하려면 구글 로그인이 필요해요</p>' : "";
}

// 다른 서비스의 로그인까지 끊지 않도록 이 브라우저에서만 로그아웃한다.
async function signOut() {
  const client = await connect();
  await client.auth.signOut({ scope: "local" });
  family = null;
}

// 로그인과 가족 확인이 필요한 일을 차례로 한다. 로그인하러 다녀온 뒤에도 같은 일을 이어 한다.
const TASKS = {
  code: () => {
    foundRoom = null;
    lobby = "code";
  },
  async create() {
    const { mode, count, teamNames, allowTakeover, allowAttackCards, monopolyVictory, useTimeLimit, timeLimitMinutes } = config;
    const seats = config.names.slice(0, mode === "team" ? 4 : count).flatMap((name, seat) => away[seat] ? [] : [{ seat, name: name.trim() }]);
    enterRoom(await call("create_room", {
      p_config: { mode, count, teamNames, allowTakeover, allowAttackCards, monopolyVictory, useTimeLimit, timeLimitMinutes },
      p_seats: seats, p_device_key: deviceKey(), p_kind: deviceKind,
    }));
  },
  async find({ code }) {
    codeDraft = code;
    lobby = "code";
    const target = await call("find_room", { p_code: code });
    const mine = family.rooms.find(item => item.id === target.id);
    if (mine?.here) {
      await TASKS.resume({ id: target.id });
      return;
    }
    foundRoom = target;
    Object.assign(config, target.config);
    const open = target.seats.find(seat => !seat.taken);
    chosenSeats = open && !target.seats.some(seat => seat.same_account) ? { [open.seat]: open.name ?? family.name } : {};
    lobby = "seats";
  },
  async join({ code }) {
    lobby = "seats";
    const seats = Object.entries(chosenSeats).map(([seat, name]) => ({ seat: Number(seat), name: name.trim() }));
    try {
      enterRoom(await call("join_room", { p_code: code, p_seats: seats, p_device_key: deviceKey(), p_kind: deviceKind }));
    } catch (error) {
      if (error.message !== "SEAT_TAKEN") throw error;
      await TASKS.find({ code });
      throw error;
    }
  },
  async resume({ id }) {
    lobby = "home";
    try {
      enterRoom(await call("get_room", { p_room: id, p_device_key: deviceKey() }));
    } catch (error) {
      if (["NOT_IN_ROOM", "ROOM_NOT_FOUND"].includes(error.message)) stored(localStorage, ROOM_KEY, null);
      throw error;
    }
  },
  // 같은 계정으로 다른 단말에서 하던 자리를 이 단말로 옮긴다. 휴대폰은 한 자리만 옮긴다.
  async move({ id, seats }) {
    lobby = "code";
    enterRoom(await call("move_seats", { p_room: id, p_device_key: deviceKey(), p_kind: deviceKind, p_seats: deviceKind === "phone" && seats ? seats.slice(0, 1) : null }));
  },
};

async function perform(task) {
  const turn = ++attempt;
  const back = lobby;
  lobbyTask = task;
  message = "";
  session = null;
  previous = null;
  actionFeedback = null;
  news = null;
  drawnCard = null;
  deedView = null;
  lobby = "linking";
  render();
  try {
    const client = await connect();
    const { data } = await client.auth.getSession();
    if (turn !== attempt) return;
    if (!data.session) throw new Error("LOGIN");
    family = await call("get_me", { p_device_key: deviceKey() });
    if (turn !== attempt) return;
    if (!family.family) {
      await signOut();
      throw new Error("NOT_FAMILY");
    }
    await TASKS[task.task](task);
  } catch (error) {
    if (turn !== attempt) return;
    if (error.message === "LOGIN" || error.message === "NOT_FAMILY") lobby = "login";
    else if (error.message === "OFFLINE") lobby = "retry";
    else if (lobby === "linking") lobby = back === "linking" || back === "login" || back === "retry" ? "home" : back;
    if (error.message !== "LOGIN") message = explain(error);
  }
  if (!room) render();
}

function goHome(text = "") {
  attempt++;
  lobbyTask = null;
  foundRoom = null;
  lobby = "home";
  session = restoreSession();
  message = text;
  render();
}

// 방 -------------------------------------------------------------------------------

function absorb(data) {
  room = Object.assign(room ?? { version: 0, actors: [], canUndo: false }, data.room, {
    isHost: data.me.is_host, seats: data.seats, offset: data.now - Date.now(), offline: false,
  });
  if (data.game) Object.assign(room, { version: data.game.version, actors: data.game.actor_seats, canUndo: data.game.can_undo });
}

function clearScreen() {
  previous = null;
  actionFeedback = null;
  news = null;
  drawnCard = null;
  buildDraft = [];
  deedView = null;
}

function enterRoom(data) {
  attempt++;
  room = null;
  absorb(data);
  Object.assign(config, data.room.config);
  stored(localStorage, ROOM_KEY, room.id);
  lobby = "room";
  message = "";
  session = data.game?.state ?? null;
  clearScreen();
  render();
  void listen();
}

function exitRoom(text = "") {
  if (channel) void connect().then(client => client.removeAllChannels(), () => {});
  channel = null;
  room = null;
  clearTimeout(retryTimer);
  stored(localStorage, ROOM_KEY, null);
  if (dialog.open) dialog.close();
  clearScreen();
  goHome(text);
}

// 신호에는 버전만 들어 있다. 이름과 돈은 함수로 받아 온다.
async function listen() {
  const entered = room;
  try {
    const client = await connect();
    await client.removeAllChannels();
    await client.realtime.setAuth();
    if (room !== entered) return;
    channel = client.channel(`bluemarble:${room.id}`, { config: { private: true } });
    channel.on("broadcast", { event: "changed" }, ({ payload }) => {
      if (!room || (payload?.version === room.version && Date.now() - (room.sentAt ?? 0) < 3000)) return;
      void refresh();
    }).subscribe(status => {
      if (status === "SUBSCRIBED") void refresh();
    });
  } catch { /* 신호가 없어도 10초마다 확인한다. */ }
}

// 효과가 나오거나 저장하는 동안에는 끝난 뒤에 다시 확인한다.
async function refresh() {
  if (!room) return;
  clearTimeout(retryTimer);
  if (sending || room.loading || animating()) {
    retryTimer = setTimeout(refresh, 250);
    return;
  }
  const asked = room;
  asked.loading = true;
  try {
    const data = await roomCall("get_room", { p_known_version: room.version || null });
    if (room === asked) receive(data);
  } catch (error) {
    if (room !== asked) return;
    if (["NOT_IN_ROOM", "ROOM_NOT_FOUND"].includes(error.message)) exitRoom(ROOM_ERRORS.NOT_IN_ROOM);
    else if (["LOGIN", "NOT_FAMILY"].includes(error.message)) {
      const { id } = room;
      exitRoom();
      void perform({ task: "resume", id });
    } else if (!room.offline) {
      room.offline = true;
      if (!animating() && !sending) render();
    }
  } finally {
    asked.loading = false;
  }
}

const roomLook = () => JSON.stringify([room.status, room.isHost, room.host_away, room.offline, room.canUndo, room.actors, room.seats]);

function receive(data) {
  if (sending || animating()) {
    retryTimer = setTimeout(refresh, 250);
    return;
  }
  const { game } = data;
  const known = room.version;
  if ((game?.version ?? 0) < known) return;
  const look = roomLook();
  absorb(data);
  if (game && game.version !== known) {
    if (session && game.version === known + 1 && game.last_action.action !== "start") void replay(game.last_action, game.state);
    else {
      session = game.state;
      message = "";
      clearScreen();
      if (dialog.open) dialog.close();
      render();
    }
  } else if (look !== roomLook()) render();
  if (dialog.open && detail.querySelector(".room-info")) detail.innerHTML = roomInfo();
}

// 다른 단말이 한 조작을 같은 효과로 보여 준다.
async function replay(action, after) {
  const { action: name, id, note = "" } = action;
  const mine = canAct();
  if (name === "throwDice") {
    await playDice(action.eyes, after, mine);
    return;
  }
  if (name === "flipCoin") {
    await tossCoin(action.guess === action.outcome);
    if (!room) return;
  }
  const before = session;
  if (action.picks) before.cityPicks = action.picks;
  const near = winningTiles();
  session = after;
  message = name === "undo" ? "직전 조작을 되돌렸습니다." : note;
  drawnCard = null;
  actionFeedback = null;
  news = null;
  if (mine) {
    deedView = null;
    buildDraft = [];
  }
  if (name === "draw" && action.card) {
    drawnCard = { ...action.card, turning: action.card.turning && !reducedMotion() };
    playSound("card");
  }
  if (["undo", "callEnd", "cancelEnd"].includes(name)) {
    render();
    return;
  }
  actionFeedback = gameActionFeedback(name, id, before);
  news = findNews(before, near);
  present(before, Boolean(actionFeedback));
}

// 조작 결과를 먼저 저장한다. 저장되면 빈 글자를, 안 되면 이유를 돌려준다.
async function share(name, values) {
  const asked = room;
  sending = true;
  document.body.classList.add("sending");
  try {
    const data = await roomCall(name, { p_version: room.version, ...values });
    if (room !== asked) return "";
    asked.sentAt = Date.now();
    absorb(data);
    return data;
  } catch (error) {
    // 저장됐는데 답만 못 받았을 수도 있으므로 최신 상태를 바로 확인한다.
    if (room === asked) retryTimer = setTimeout(refresh, 0);
    return { failed: explain(error) };
  } finally {
    sending = false;
    document.body.classList.remove("sending");
  }
}

const shareAction = (action, state) => share("submit_action", { p_action: action, p_state: state });

// 버튼 하나로 끝나는 방 조작.
async function roomTask(name, values, done) {
  if (sending || !room) return;
  const asked = room;
  sending = true;
  message = "";
  try {
    const data = await roomCall(name, values);
    if (room !== asked) return;
    sending = false;
    if (done) done(data);
    else {
      receive(data);
      render();
    }
  } catch (error) {
    sending = false;
    if (room !== asked) return;
    message = explain(error);
    render();
    void refresh();
  } finally {
    sending = false;
    if (room && dialog.open && detail.querySelector(".room-info")) detail.innerHTML = roomInfo();
  }
}

function startRoomGame() {
  const state = createGame({ ...config, ...room.config, names: room.seats.map(seat => seat.name ?? "") });
  if (dialog.open) dialog.close();
  void roomTask("start_game", { p_version: room.version, p_state: state }, data => {
    room.sentAt = Date.now();
    absorb(data);
    session = state;
    clearScreen();
    render();
  });
}

async function undoInRoom() {
  if (sending || !room.canUndo) return;
  const data = await share("undo_action", {});
  if (!room) return;
  if (!data.failed) {
    session = data.game.state;
    clearScreen();
  }
  message = data.failed ?? "직전 조작을 되돌렸습니다.";
  render();
}

async function endInRoom(ending) {
  if (sending) return;
  dialog.close();
  const data = await share("set_ending", { p_ending: ending });
  if (!room) return;
  // 고르던 도시는 그대로 두고 끝내기 표시만 바꾼다.
  if (!data.failed) Object.assign(session, { lastRound: ending, endCalled: ending });
  message = data.failed ?? "";
  render();
}

async function leaveRoom() {
  if (sending || !room) return;
  const ended = session?.phase === "won";
  sending = true;
  try {
    await roomCall("leave_room");
  } catch { /* 연결이 끊겼으면 이 단말만 나온다. 방을 맡은 단말이 자리를 비울 수 있다. */ }
  sending = false;
  exitRoom();
  // 끝난 방에서 나오면 이 단말에 저장된 한 대 게임으로 건너뛰지 않고 첫 화면을 보여 준다.
  if (!ended || !session) return;
  session = null;
  render();
}

// 화면 -----------------------------------------------------------------------------

function seatPlace({ here, taken, kind, away: gone }) {
  if (!taken) return "기다리는 중";
  return here ? THIS_DEVICE : gone ? "연결 끊김" : kind === "phone" ? "휴대폰" : "다른 PC";
}

// 게임 전에 판 둘레의 자리에 적을 이름과 단말.
function lobbySeat(index) {
  let name = `${index + 1}번`;
  let note = "";
  if (room) {
    const seat = room.seats[index];
    if (seat.taken) name = seat.name ?? `플레이어 ${index + 1}`;
    note = seatPlace(seat);
  } else if (lobby === "seats") {
    const seat = foundRoom.seats[index];
    if (index in chosenSeats) name = chosenSeats[index].trim() || name;
    else if (seat.taken) name = seat.name ?? `플레이어 ${index + 1}`;
    note = index in chosenSeats ? "여기서" : seatPlace(seat);
  } else if (lobby === "setup") {
    if (!away[index]) name = config.names[index].trim() || name;
    if (awaySeats().some(Boolean)) note = away[index] ? "다른 단말" : "여기서";
  }
  const team = config.mode === "team" ? setupTeamName(Number(index > 1)) : "";
  return { name, note: [team, note].filter(Boolean).join(" · ") || "준비" };
}

const awaySeats = () => away.slice(0, config.mode === "team" ? 4 : config.count);
const lobbyHead = (title, note = "", back = "home", first = "") => `<div class="r-head">${first}${back ? button("‹ 뒤로", back) : ""}<h2>${title}</h2>${note ? `<p>${note}</p>` : ""}</div>`;
const placeRow = (index, name, note, style = "", extra = "") => `<div class="r-place ${style}">${pawnIcon(index)}<span>${escapeText(name)}</span><small>${note}</small>${extra}</div>`;

const nameField = (index, value, field) => `<div class="r-named">${pawnIcon(index)}<input class="r-text" name="${field}" maxlength="18" autocomplete="off" placeholder="내 이름" aria-label="내 이름" value="${escapeText(value)}"></div>`;

function renderHome() {
  const kept = restoreSession() ? button("이 단말에서 하던 게임 이어 하기", "home") : "";
  if (onPhone) {
    return { style: "home", body: `<div class="r-home"><h2>우리집 세계일주</h2><div class="r-two">${button("방 만들기", "openSetup", "", "primary")}${button("방 들어가기", "openCode")}</div>${kept}</div>` };
  }
  return { style: "home", body: `<div class="r-home"><h2>우리집 세계일주</h2><p>한 대로 함께 하거나, 여러 대로 나눠서 할 수 있어요.</p>
    <div class="r-two">${button("새 게임", "openSetup", "", "primary")}${button("방 들어가기", "openCode")}</div>${kept}</div>` };
}

function renderLogin() {
  const why = { create: "방을 만들려면", resume: "방에 다시 들어가려면" }[lobbyTask?.task] ?? "방에 들어가려면";
  return { style: "home", body: `${lobbyHead("로그인", "", lobbyTask?.task === "create" ? "openSetup" : "home")}<div class="r-home"><p>${why} 가족 구글 계정으로 로그인해 주세요.<br>등록된 가족 계정만 쓸 수 있어요.</p></div>
    ${button("구글로 로그인", "signIn", "", "primary")}` };
}

function renderCode() {
  const mine = family?.rooms.filter(item => item.here || item.seats) ?? [];
  const head = lobbyHead("방 들어가기", family ? `${escapeText(family.name)} ${button("로그아웃", "signOut")}` : "");
  const enter = `<button class="button primary" type="submit" ${codeDraft.length === 6 ? "" : "disabled"}>들어가기</button>`;
  const rooms = mine.length ? `<div class="r-col"><p>하던 방</p>${mine.map(item => `<div class="r-place"><span>방 ${roomCode(item.code)}</span><small>${item.status === "waiting" ? "기다리는 중" : "게임 중"}</small>
      ${button(item.here ? "이어 하기" : "여기서 이어 하기", item.here ? "resumeRoom" : "moveRoom", item.id)}</div>`).join("")}</div>` : "";
  if (onPhone) {
    return { style: "room", body: `<form id="enter-code">${head}<div class="r-cols"><div class="r-col"><p>방을 만든 사람의 화면에 있는 번호 6자리</p>
      <div class="r-digits" role="status" aria-label="넣은 번호 ${codeDraft}">${digitBoxes()}</div>${enter}${rooms}</div>${numberPad()}</div></form>` };
  }
  return { style: "room", body: `<form id="enter-code">${head}
    <div class="r-home r-enter"><p>방을 만든 사람의 화면에 있는 번호 6자리를 넣으세요</p>
      <label class="r-digits"><input name="code" inputmode="numeric" autocomplete="off" maxlength="7" aria-label="방 번호 6자리" value="${codeDraft}">${digitBoxes()}</label></div>
    ${enter}</form>
    ${rooms}` };
}

const digitBoxes = () => Array.from({ length: 6 }, (_, index) => `<i class="${index === Math.min(5, codeDraft.length) ? "on" : ""}">${codeDraft[index] ?? ""}</i>`).join("");

const configItems = settings => [["방식", settings.mode === "team" ? "2:2 팀전" : `개인전 · ${settings.count}명`], ["강제 인수", settings.allowTakeover ? "허용" : "없음"],
    ["공격 포춘카드", settings.allowAttackCards ? "허용" : "없음"], ["독점 즉시 승리", settings.monopolyVictory ? "켜짐" : "꺼짐"],
    ["제한 시간", settings.useTimeLimit ? `${settings.timeLimitMinutes}분` : "없음"]];
const configLines = settings => configItems(settings).map(([label, value]) => `<div class="amount-line"><span>${label}</span><b>${value}</b></div>`).join("");
const configText = settings => configItems(settings).map(([label, value], index) => index ? `${label} ${value}` : value).join(" · ");

const SEAT_COUNTS = ["", "한", "두", "세", "네"];

function renderSeatChoice() {
  const { code, status, seats } = foundRoom;
  const count = Object.keys(chosenSeats).length;
  const playing = status !== "waiting";
  const rows = seats.map(seat => {
    if (seat.taken) return placeRow(seat.seat, seat.name ?? `플레이어 ${seat.seat + 1}`, seatPlace(seat), "gone");
    const chosen = seat.seat in chosenSeats;
    const label = playing ? escapeText(seat.name ?? `플레이어 ${seat.seat + 1}`) : "빈 자리";
    return `<label class="r-place ${chosen ? "own" : "free"}"><input type="checkbox" name="seat${seat.seat}" ${chosen ? "checked" : ""} aria-label="${seat.seat + 1}번 자리">${pawnIcon(seat.seat)}
      ${chosen && !playing && !onPhone ? `<input class="r-text" name="player${seat.seat}" maxlength="18" placeholder="${seat.seat + 1}번 이름" aria-label="${seat.seat + 1}번 이름" value="${escapeText(chosenSeats[seat.seat])}">` : `<span>${label}</span>`}</label>`;
  }).join("");
  const mine = seats.some(seat => seat.same_account) ? button("다른 단말에서 하던 내 자리를 여기서 이어 하기", "moveRoom", foundRoom.id) : "";
  if (onPhone) {
    const [picked] = Object.keys(chosenSeats).map(Number);
    const left = !count ? "" : playing ? `<p>이 자리를 이어서 해요</p>` : nameField(picked, chosenSeats[picked], `player${picked}`);
    return { style: "room", body: `<form id="choose-seats">${lobbyHead(seats.every(seat => seat.taken) ? "빈 자리가 없어요" : "내 자리를 고르세요", `방 ${roomCode(code)}`, "openCode")}
      <div class="r-cols"><div class="r-col">${left}<p>${configText(foundRoom.config)}</p><button class="button primary" type="submit" ${count ? "" : "disabled"}>${count ? "이 자리로 들어가기" : "자리를 고르세요"}</button></div>
      <div class="r-col">${rows}${mine}</div></div></form>` };
  }
  return { style: "room", body: `<form id="choose-seats">${lobbyHead(seats.every(seat => seat.taken) ? "빈 자리가 없어요" : `${THIS_DEVICE}에서 할 자리를 고르세요`, `방 ${roomCode(code)}`, "openCode")}
    <div class="r-cols"><div class="r-col">${rows}${mine}</div><div class="r-col"><p>방을 만든 사람이 정한 설정</p>${configLines(foundRoom.config)}</div></div>
    <button class="button primary" type="submit" ${count ? "" : "disabled"}>${count ? `${SEAT_COUNTS[count]} 자리로 들어가기` : "자리를 고르세요"}</button></form>` };
}

const roomLink = () => `${["127.0.0.1", "localhost"].includes(location.hostname) ? LIVE_PAGE : `${location.origin}/`}?room=${room.code}`;

function renderWaiting() {
  const full = room.seats.every(seat => seat.taken);
  const { mode, count } = room.config;
  const rows = room.seats.map(seat => placeRow(seat.seat, seat.taken ? seat.name ?? `플레이어 ${seat.seat + 1}` : "빈 자리", seatPlace(seat), seat.taken ? "" : "free", seatControl(seat))).join("");
  const leave = button("방 나가기", "leaveRoom");
  return { style: "room", body: `${lobbyHead("모두 모이면 시작해요", mode === "team" ? "2:2 팀전" : `개인전 · ${count}명`, "", onPhone ? leave : "")}
    <div class="r-wait"><div class="r-code"><p>방 번호</p><b>${roomCode(room.code)}</b>${qrPicture(roomLink())}<p>휴대폰 카메라로 찍거나 번호를 넣으세요</p></div>
      <div class="r-col">${rows}${room.isHost ? button(full ? "게임 시작" : "빈 자리를 기다리는 중", "startRoom", "", "primary", !full)
    : room.host_away ? button("방을 만든 단말이 끊겼어요 · 여기서 맡기", "claimHost") : '<p class="r-note">방을 만든 사람이 시작하면 게임이 열려요</p>'}
      ${onPhone ? "" : leave}</div></div>` };
}

// 방을 맡은 단말이 빈 자리를 맡거나 끊긴 자리를 비운다.
function seatControl(seat) {
  if (!room.isHost) return "";
  if (!seat.taken) return deviceKind === "pc" ? button("여기서 하기", "takeSeat", seat.seat) : "";
  return seat.away && !seat.here ? button("자리 비우기", "releaseSeat", seat.seat) : "";
}

function renderLobby() {
  if (room) return renderWaiting();
  if (lobby === "setup") return { style: "room", body: renderSetup() };
  if (lobby === "code") return renderCode();
  if (lobby === "seats") return renderSeatChoice();
  if (lobby === "login") return renderLogin();
  if (lobby === "linking") return { style: "home", body: `${lobbyHead("연결하는 중이에요")}<div class="r-home"><p>잠시만 기다려 주세요.</p></div>` };
  if (lobby === "retry") return { style: "home", body: `${lobbyHead("연결하지 못했어요")}${button("다시 연결하기", "retry", "", "primary")}` };
  return renderHome();
}

function roomInfo() {
  const rows = room.seats.map(seat => placeRow(seat.seat, seat.taken || room.status !== "waiting" ? seat.name ?? `플레이어 ${seat.seat + 1}` : "빈 자리", seat.taken ? seatPlace(seat) : "빈 자리", seat.taken ? "" : "free", seatControl(seat))).join("");
  return `<div class="room-info"><div class="dialog-head"><h2>방 ${roomCode(room.code)}</h2>${button("닫기", "close")}</div>${message ? `<p class="warning" role="status">${escapeText(message)}</p>` : ""}
    <div class="r-col">${rows}</div><div class="action-grid">
    ${!room.isHost && room.host_away ? button("방 맡기", "claimHost") : ""}${room.isHost && room.seats.every(seat => seat.taken) ? button("같은 사람들과 새 게임", "askRestart") : ""}${button("방 나가기", "askLeave", "", "danger")}</div></div>`;
}

function confirmRoom(title, text, label, action) {
  showDialog(`<div class="dialog-head"><h2>${title}</h2>${button("닫기", "close")}</div><p>${text}</p>${button(label, action, "", "danger")}`);
}

// 지금 누가 고르고 있는지 알려 준다.
function watchText() {
  const { phase, attack } = session;
  const name = phase === "defend" ? seat(attack.owner).name : current().name;
  const seats = room.seats.filter(seat => room.actors.includes(seat.seat));
  if (seats.every(seat => !seat.taken || seat.away)) {
    const why = seats.some(seat => seat.taken) ? "연결이 끊겼어요" : "자리가 비어 있어요";
    return `<b>${escapeText(name)}</b>의 ${why} · 방 정보에서 자리를 맡을 수 있어요`;
  }
  const who = `<b>${escapeText(withParticle(name, "이", "가"))}</b>`;
  if (phase === "roll") return onPhone ? `${who} 주사위를 굴리려고 해요` : "주사위를 굴릴 때까지 기다리는 중이에요";
  return `${who} 고르는 중이에요`;
}

const watchLine = () => !watching() || diceMotion ? "" : `<p class="news watching" role="status">${watchText()}</p>`;

const lobbyActions = {
  openSetup: () => { lobby = "setup"; message = ""; render(); },
  openCode: () => void perform({ task: "code" }),
  home: () => goHome(),
  retry: () => void perform(lobbyTask ?? { task: "code" }),
  resumeRoom: id => void perform({ task: "resume", id }),
  moveRoom: id => void perform({ task: "move", id, seats: foundRoom?.seats.filter(seat => seat.same_account).map(seat => seat.seat) }),
  signIn: () => void signIn().catch(error => { message = explain(error); render(); }),
  signOut: () => void signOut().then(() => goHome("로그아웃했어요."), () => goHome()),
  startRoom: startRoomGame,
  leaveRoom: () => void leaveRoom(),
  askLeave: () => confirmRoom("방 나가기", "이 단말이 맡은 자리가 비워집니다. 게임은 남아 있어서 같은 방 번호로 다시 들어올 수 있어요.", "방 나가기", "leaveRoom"),
  askRestart: () => confirmRoom("새 게임", "진행 중인 게임을 지우고 같은 자리, 같은 설정으로 새로 시작할까요?", "새로 시작하기", "startRoom"),
  takeSeat: value => void roomTask("take_seat", { p_seat: Number(value), p_name: config.names[value]?.trim() || null }),
  releaseSeat: value => void roomTask("release_seat", { p_seat: Number(value) }),
  claimHost: () => void roomTask("claim_host"),
};

document.addEventListener("submit", event => {
  if (!["enter-code", "choose-seats"].includes(event.target.id)) return;
  event.preventDefault();
  if (event.target.id === "enter-code" && codeDraft.length === 6) void perform({ task: "find", code: codeDraft });
  if (event.target.id === "choose-seats" && Object.keys(chosenSeats).length) void perform({ task: "join", code: foundRoom.code });
});

document.addEventListener("input", event => {
  const { form, name, value } = event.target;
  if (form?.id === "enter-code") {
    codeDraft = value.replace(/\D/g, "").slice(0, 6);
    event.target.value = codeDraft;
    form.querySelectorAll(".r-digits i").forEach(box => box.remove());
    event.target.insertAdjacentHTML("afterend", digitBoxes());
    form.querySelector("[type=submit]").disabled = codeDraft.length !== 6;
  }
  if (form?.id === "choose-seats" && name.startsWith("player")) {
    chosenSeats[name.slice(6)] = value;
    renderSeats();
  }
});

document.addEventListener("change", event => {
  const { form, name, checked } = event.target;
  if (form?.id !== "choose-seats" || !name.startsWith("seat")) return;
  const seat = Number(name.slice(4));
  if (onPhone) {
    // 한 자리만 맡으므로 다른 자리를 누르면 쓰던 이름을 가지고 옮긴다.
    chosenSeats = { [seat]: foundRoom.seats[seat].name ?? Object.values(chosenSeats)[0] ?? family.name };
    render();
    return;
  }
  if (!checked) delete chosenSeats[seat];
  else chosenSeats[seat] = foundRoom.seats[seat].name ?? (Object.keys(chosenSeats).length ? "" : family.name);
  render();
  (board.querySelector(checked ? `[name="player${seat}"]` : `[name="${name}"]`) ?? board.querySelector(`[name="${name}"]`))?.focus();
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) void refresh();
});
setInterval(() => void refresh(), POLL_TIME);

// 로그인하고 돌아왔거나, 방 주소로 열었거나, 하던 방이 있으면 이어 간다.
function startOnline() {
  const address = new URL(location.href);
  const code = address.searchParams.get("room");
  const refused = address.searchParams.has("error");
  const returned = refused || address.searchParams.has("code");
  const held = stored(sessionStorage, TASK_KEY);
  stored(sessionStorage, TASK_KEY, null);
  const saved = stored(localStorage, ROOM_KEY);
  if (code || refused) {
    for (const key of ["room", "error", "error_code", "error_description"]) address.searchParams.delete(key);
    address.hash = "";
    history.replaceState(null, "", address);
  }
  if (returned) {
    let task = null;
    try {
      const kept = JSON.parse(held);
      task = kept.task;
      Object.assign(config, kept.config);
      away = kept.away;
    } catch { /* 다른 탭에서 돌아왔으면 방 번호부터 넣는다. */ }
    void perform(task ?? (saved ? { task: "resume", id: saved } : { task: "code" })).then(() => {
      // 한 번 쓴 로그인 값이 주소에 남아 있으면 새로고침할 때 다시 쓰지 않게 지운다.
      const used = new URL(location.href);
      if (!used.searchParams.has("code")) return;
      used.searchParams.delete("code");
      history.replaceState(null, "", used);
    });
  } else if (/^\d{6}$/.test(code ?? "")) void perform({ task: "find", code });
  else if (saved) void perform({ task: "resume", id: saved });
}

// QR ------------------------------------------------------------------------------
// 버전 4, 오류 정정 L만 만든다. 78글자까지 담겨 방 주소에 충분하다.
function qrPicture(text) {
  const SIZE = 33;
  const DATA = 80;
  const CHECK = 20;
  const bytes = [...new TextEncoder().encode(text)];
  if (bytes.length > DATA - 2) return "";
  const bits = [4, bytes.length].flatMap((value, index) => bitsOf(value, index ? 8 : 4)).concat(bytes.flatMap(value => bitsOf(value, 8)), [0, 0, 0, 0]);
  const words = Array.from({ length: bits.length / 8 }, (_, index) => parseInt(bits.slice(index * 8, index * 8 + 8).join(""), 2));
  for (let pad = 0; words.length < DATA; pad++) words.push(pad % 2 ? 17 : 236);

  const power = [1];
  for (let index = 1; index < 255; index++) power.push(power[index - 1] * 2 ^ (power[index - 1] > 127 ? 285 : 0));
  const times = (a, b) => a && b ? power[(power.indexOf(a) + power.indexOf(b)) % 255] : 0;
  let divisor = [1];
  for (let index = 0; index < CHECK; index++) divisor = [...divisor, 0].map((value, at) => value ^ times(divisor[at - 1] ?? 0, power[index]));
  let rest = [...words, ...Array(CHECK).fill(0)];
  for (let index = 0; index < DATA; index++) {
    const lead = rest[index];
    divisor.forEach((value, at) => { rest[index + at] ^= times(value, lead); });
  }
  const stream = [...words, ...rest.slice(DATA)].flatMap(value => bitsOf(value, 8));

  const cells = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const square = (row, col, reach, dark) => {
    for (let y = -reach; y <= reach; y++) for (let x = -reach; x <= reach; x++) {
      if (row + y in cells && col + x >= 0 && col + x < SIZE) cells[row + y][col + x] = dark(Math.max(Math.abs(y), Math.abs(x)));
    }
  };
  for (const [row, col] of [[3, 3], [3, SIZE - 4], [SIZE - 4, 3]]) square(row, col, 4, far => far !== 2 && far !== 4);
  square(26, 26, 2, far => far !== 1);
  for (let index = 8; index < SIZE - 8; index++) cells[6][index] = cells[index][6] = index % 2 === 0;
  // 오류 정정 L, 가림 무늬 0의 형식 정보.
  const format = [..."111011111000100"].map(Number);
  format.forEach((bit, index) => {
    const line = index < 6 ? index : index < 8 ? index + 1 : null;
    if (index < 8) cells[8][line] = Boolean(bit);
    else cells[index === 8 ? 7 : 14 - index][8] = Boolean(bit);
    if (index < 7) cells[SIZE - 1 - index][8] = Boolean(bit);
    else cells[8][SIZE - 15 + index] = Boolean(bit);
  });
  cells[SIZE - 8][8] = true;

  let next = 0;
  for (let right = SIZE - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let step = 0; step < SIZE; step++) {
      const row = up ? SIZE - 1 - step : step;
      for (const col of [right, right - 1]) {
        if (cells[row][col] === null) cells[row][col] = Boolean((stream[next++] ?? 0) ^ Number((row + col) % 2 === 0));
      }
    }
  }
  const path = cells.flatMap((line, row) => line.flatMap((dark, col) => dark ? [`M${col} ${row}h1v1h-1z`] : [])).join("");
  return `<svg class="qr" viewBox="-2 -2 ${SIZE + 4} ${SIZE + 4}" role="img" aria-label="방 주소 QR"><path fill="#14303f" d="${path}"/></svg>`;
}

const bitsOf = (value, count) => Array.from({ length: count }, (_, index) => value >> (count - 1 - index) & 1);
