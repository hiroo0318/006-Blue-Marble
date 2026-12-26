// 가로로 든 휴대폰 화면. 규칙과 창 내용은 game.js, 방은 online.js가 맡고,
// 여기서는 오른쪽의 내 정보, 옵션, 판을 덮는 창과 숫자판을 맡는다. 다른 단말에서는 아무것도 바꾸지 않는다.
const onPhone = deviceKind === "phone";

if (onPhone) {
  document.documentElement.classList.add("phone");
  document.querySelector("meta[name=viewport]").content += ", minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover";
  // 확대된 채로 남으면 판과 버튼이 화면 밖으로 나간다. iOS Safari는 위 설정으로 두 손가락 확대를 막지 않아 따로 막는다.
  for (const type of ["gesturestart", "gesturechange"]) document.addEventListener(type, event => event.preventDefault(), { passive: false });
  document.querySelector("#hud-turn").after(document.querySelector("#game-clock"));
  // 휴대폰에서는 새 게임을 만드는 사람만 이 단말에서 하고, 나머지는 각자 들어온다.
  away = [false, true, true, true];
}

const phoneUnit = () => Math.min(6, Math.max(4, innerHeight / 78));
// 이 휴대폰의 자리. 방 없이 하던 게임이면 지금 차례인 사람을 보여 준다.
const mySeat = () => room ? room.seats.findIndex(seat => seat.here) : playerIndex();
const landsOf = account => DEED_GROUPS.flatMap(({ cities }) => cities).filter(tile => estate(tile.id).owner === account);

function deltaMark(account) {
  const delta = actionFeedback?.deltas[account];
  return delta ? `<span class="delta ${delta > 0 ? "delta--gain" : ""}">${delta > 0 ? "+" : "−"}${short(Math.abs(delta))}</span>` : "";
}

function personNote(index) {
  const { account } = session.players[index];
  if (!seat(account).alive) return "파산";
  if (room && (room.seats[index].away || !room.seats[index].taken) && session.phase !== "won") return room.seats[index].taken ? "연결 끊김" : "빈 자리";
  if (winningTiles().some(({ owner }) => owner === account)) return "★ 한 곳 남음";
  return `${session.team ? `${escapeText(seat(account).name)} · ` : ""}땅 ${landsOf(account).length}곳${seat(account).held ? " · 카드" : ""}`;
}

function personRow(index, due) {
  const { name, account } = session.players[index];
  const turn = index === playerIndex() && session.phase !== "won";
  return `<button type="button" class="other ${turn ? "other--turn" : ""} ${due?.owner === account ? "other--receives" : ""} ${seat(account).alive ? "" : "seat--out"}" style="--c:${tokenColor(index)}" data-action="person" data-value="${index}" data-effect-player="${index}">
    ${pawnIcon(index)}<span class="who"><b>${escapeText(name)}</b><small>${deltaMark(account) || personNote(index)}</small></span><strong class="cash" data-short>${short(seat(account).cash)}</strong></button>`;
}

function myPanel(index, due) {
  const { name, account } = session.players[index];
  const { cash, held, alive } = seat(account);
  const turn = index === playerIndex() && session.phase !== "won" && alive;
  const usable = held && canAct() && heldAction(account);
  return `<section class="me ${turn ? "me--turn" : ""} ${due?.owner === account ? "other--receives" : ""}" style="--c:${tokenColor(index)}" data-effect-player="${index}" aria-label="${escapeText(name)} 자리">
    <div class="who">${pawnIcon(index)}<b><span>${escapeText(name)}</span>${turn ? "<em>내 차례</em>" : ""}</b><div><strong class="cash">${alive ? number.format(cash) : "파산"}</strong>${deltaMark(account)}</div></div>
    <div class="lands">${landsOf(account).map(tile => ownedDeed(tile, due?.owner === account ? due.tile.id : null)).join("") || "<p>아직 땅이 없어요</p>"}</div>
    ${held ? `<button type="button" class="my-card ${usable ? "held--ready" : ""}" data-action="fortune" data-value="${account}">◆ ${cards[held][0]}</button>` : ""}</section>`;
}

function renderHud(due) {
  const hud = document.querySelector("#hud");
  document.documentElement.classList.toggle("phone--lobby", !session);
  hud.hidden = !session;
  if (!session) return;
  const mine = mySeat();
  const scrolled = hud.querySelector(".lands")?.scrollTop ?? 0;
  hud.querySelector("#hud-turn").textContent = room?.offline ? "다시 연결하는 중" : `${session.turn}번째 차례`;
  hud.querySelector("#hud-people").innerHTML = session.players.map((_, index) => index === mine ? "" : personRow(index, due)).join("") + (mine < 0 ? "" : myPanel(mine, due));
  const lands = hud.querySelector(".lands");
  if (lands) lands.scrollTop = scrolled;
}

// 다른 사람이 고르는 동안에는 판을 가리지 않게 짧은 안내만 띄운다. 증서와 통행료는 그대로 보여 준다.
function waitWindow(style) {
  const waits = watching() && deedView === null && !diceMotion && !drawnCard?.waiting
    && (["roll", "done", "travel", "salary", "move"].includes(session.phase) || style.startsWith("picker"));
  if (!waits) return null;
  const { phase, attack } = session;
  const person = phase === "defend" ? session.players.findIndex(player => player.account === attack.owner) : playerIndex();
  return { style: "wait", body: `<p class="wait">${pawnIcon(person)}<span>${watchText()}</span></p>` };
}

// 큰 창은 판을 덮으므로 잠시 접어 판을 볼 수 있게 한다.
// 창은 판 가운데에 띄운다. 다 들어가지 않으면 간격을 줄이고, 그래도 넘칠 때만 판을 덮는다.
let foldedWindow = null;
let windowKey = null;
let fit = 0;
let refit = null;

const foldButton = () => '<button type="button" class="peek" data-action="fold"></button>';

function fitWindow(key, watch) {
  refit = () => fitWindow(key, watch);
  // 건물을 고르며 내용이 줄어도 같은 창의 크기 방식은 되돌리지 않는다.
  if (windowKey !== key) fit = 0;
  windowKey = key;
  const panel = board.querySelector(".window");
  const spills = (element, slack) => element.scrollHeight > element.clientHeight + slack || element.scrollWidth > element.clientWidth + 1;
  const last = session && !diceMotion && !watch ? 2 : 1;
  for (fit = Math.min(fit, last); ; fit++) {
    panel.classList.toggle("window--tight", fit === 1);
    board.classList.toggle("board--cover", fit === 2);
    if (fit === last || !(spills(panel, 1) || [...panel.querySelectorAll(".sheet :is(td, th), .pick, .button")].some(element => spills(element, 2)))) break;
  }
  if (fit < 2 || foldedWindow !== key) foldedWindow = null;
  board.classList.toggle("board--folded", foldedWindow !== null);
  const peek = board.querySelector(".peek");
  peek.hidden = fit < 2 || deedView !== null;
  peek.textContent = foldedWindow === null ? "판 보기" : "창 다시 열기";
}

// 휴대폰을 돌리거나 주소 막대가 접히면 들어가는지 다시 잰다.
if (onPhone) addEventListener("resize", () => {
  windowKey = null;
  refit?.();
});

const phonePanel = (title, body, face = "") => showDialog(`<div class="dialog-head">${face}<h2>${title}</h2>${button("닫기", "close")}</div>${body}`);

function openPerson(index) {
  const { name, account } = session.players[index];
  const { cash, held, alive } = seat(account);
  const lands = landsOf(account);
  phonePanel(escapeText(name), `<p class="totals"><span>돈 <b>${alive ? number.format(cash) : "파산"}</b></span><span>땅 <b>${lands.length}곳</b></span><span>보관 카드 <b>${held ? cards[held][0] : "없음"}</b></span></p>
    <div class="hand">${lands.map(tile => ownedDeed(tile, null)).join("")}</div>`, pawnIcon(index));
}

// PC의 메뉴 버튼을 한곳에 모은다. 누르면 원래 버튼이 하는 일을 그대로 한다.
function openOptions() {
  const items = [...document.querySelectorAll(".menu button:not([hidden])")].map(item =>
    button(item.textContent, "menu", item.id, item.id === "sound-button" && soundOn ? "chosen" : "", item.disabled));
  phonePanel("옵션", `<div class="options">${items.join("")}${room ? button("방 나가기", "askLeave", "", "danger") : ""}</div>`);
}

function typeDigit(key) {
  codeDraft = key === "clear" ? "" : key === "back" ? codeDraft.slice(0, -1) : (codeDraft + key).slice(0, 6);
  message = "";
  render();
}

const numberPad = () => `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit => button(digit, "digit", digit)).join("")}${button("지움", "digit", "clear")}${button(0, "digit", 0)}${button("⌫", "digit", "back")}</div>`;

const phoneActions = {
  options: openOptions,
  person: value => openPerson(Number(value)),
  digit: typeDigit,
  menu: id => {
    if (id !== "sound-button") dialog.close();
    document.getElementById(id).click();
    if (id === "sound-button") openOptions();
  },
  fold: () => {
    foldedWindow = foldedWindow === null ? shownWindow : null;
    board.classList.toggle("board--folded", foldedWindow !== null);
    board.querySelector(".peek").textContent = foldedWindow === null ? "판 보기" : "창 다시 열기";
  },
};
