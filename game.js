"use strict";

const STARTING_CASH = 2_000_000;
const TIME_LIMIT_CHOICES = [20, 30, 40, 50, 60];
const SALARY = 300_000;
const TAX = 200_000;
const TRAVEL_FEE = 100_000;
const TOURIST_PRICE = 100_000;
const TOURIST_RESALE = 50_000;
const MAX_BOOST = 5;
const PIECES = ["#1f7a50", "#c0482f", "#2f63b8", "#7b3fa0"];
const TEAM_PIECES = ["#1f7a50", "#d01f2e"];
const TEAM_NAMES = ["초록 팀", "빨강 팀"];
const PORTRAITS = [
  "./assets/traveler-1-green.webp",
  "./assets/traveler-2-terracotta.webp",
  "./assets/traveler-3-blue.webp",
  "./assets/traveler-4-violet.webp",
];
// styles.css의 --roll-time과 같은 값이다.
const ROLL_TIME = 1000;
const DICE_REST = 700;
const STEP_TIME = 450;
const HOP_TIME = 420;
// styles.css의 --flip-time과 같은 값이다.
const FLIP_TIME = 1000;
const DICE_PIPS = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
const GROUPS = [
  { name: "연두", tile: "#8dbb2c", ink: "#1b2c00" },
  { name: "초록", tile: "#2f8440", ink: "#fff" },
  { name: "하늘", tile: "#2f8ea8", ink: "#fff" },
  { name: "파랑", tile: "#3459c2", ink: "#fff" },
  { name: "분홍", tile: "#c5347a", ink: "#fff" },
  { name: "보라", tile: "#6638a3", ink: "#fff" },
  { name: "주황", tile: "#d9601a", ink: "#fff" },
  { name: "빨강", tile: "#c0333a", ink: "#fff" },
];
const ITEMS = ["땅", "빌라", "빌딩", "호텔", "랜드마크"];
const DEED_REVISION = 1;
// 증서 순서: 구매·건설, 통행료, 인수, 매각. 각 행은 땅부터 랜드마크까지 천 마블 단위다.
const DEED_ROWS = {
  방콕: [[20, 10, 40, 60, 60], [5, 10, 20, 60, 250], [40, 20, 80, 120, null], [10, 5, 20, 30, 30]],
  베이징: [[30, 10, 40, 60, 60], [5, 10, 20, 60, 250], [60, 20, 80, 120, null], [15, 5, 20, 30, 30]],
  타이페이: [[40, 20, 60, 100, 100], [10, 20, 40, 120, 450], [80, 40, 120, 200, null], [20, 10, 30, 50, 50]],
  두바이: [[40, 20, 60, 100, 100], [10, 20, 40, 120, 450], [80, 40, 120, 200, null], [20, 10, 30, 50, 50]],
  카이로: [[60, 20, 60, 100, 100], [10, 20, 50, 130, 450], [120, 40, 120, 200, null], [30, 10, 30, 50, 50]],
  도쿄: [[80, 40, 80, 160, 160], [20, 30, 80, 220, 600], [160, 80, 160, 320, null], [40, 20, 40, 80, 80]],
  // 사진 밖으로 잘린 시드니 땅 매각비는 땅값 8만의 절반을 적용한다.
  시드니: [[80, 40, 80, 160, 160], [20, 30, 80, 220, 600], [160, 80, 160, 320, null], [40, 20, 40, 80, 80]],
  퀘벡: [[100, 40, 120, 200, 200], [20, 50, 110, 270, 700], [200, 80, 240, 400, null], [50, 20, 60, 100, 100]],
  상파울로: [[100, 40, 120, 200, 200], [30, 50, 120, 280, 700], [200, 80, 240, 400, null], [50, 20, 60, 100, 100]],
  프라하: [[120, 40, 140, 240, 240], [30, 70, 170, 390, 750], [240, 80, 280, 480, null], [60, 20, 70, 120, 120]],
  베를린: [[120, 40, 140, 240, 240], [30, 70, 170, 390, 750], [240, 80, 280, 480, null], [60, 20, 70, 120, 120]],
  모스크바: [[140, 60, 180, 300, 300], [40, 80, 200, 460, 750], [280, 120, 360, 600, null], [70, 30, 90, 150, 150]],
  제네바: [[140, 60, 180, 300, 300], [50, 90, 220, 470, 750], [280, 120, 360, 600, null], [70, 30, 90, 150, 150]],
  로마: [[140, 60, 180, 300, 300], [50, 90, 220, 470, 750], [280, 120, 360, 600, null], [70, 30, 90, 150, 150]],
  런던: [[160, 80, 220, 360, 360], [50, 120, 280, 600, 700], [320, 160, 440, 720, null], [80, 40, 110, 180, 180]],
  파리: [[180, 80, 220, 360, 360], [60, 130, 290, 620, 700], [360, 160, 440, 720, null], [90, 40, 110, 180, 180]],
  뉴욕: [[200, 80, 240, 400, 400], [70, 150, 320, 680, 600], [400, 160, 480, 800, null], [100, 40, 120, 200, 200]],
  서울: [[220, 80, 240, 400, 400], [80, 160, 340, 700, 600], [440, 160, 480, 800, null], [110, 40, 120, 200, 200]],
};
const DEED_COLUMNS = ["costs", "tolls", "takeovers", "sales"];
const TOURIST_TOLLS = [0, 80_000, 160_000, 320_000];
const ROAD_EVENTS = {
  outage: { color: "outage", name: "정전", label: "정전 0", detail: "도시 정전 · 통행료 면제" },
  fog: { color: "fog", name: "안개", label: "안개 ½", detail: "안개 · 통행료 50% 할인" },
  warning: { color: "warning", name: "거리 점검", label: "점검 ½", detail: "거리 집중 점검 · 통행료 50% 할인" },
};
const MINIATURES = ["flag", "villa", "office", "hotel", "landmark"];
const TOURIST_LEVELS = ["", "깃발", "파라솔", "방갈로"];
const KIND = {
  start: ["↻", "월급 30만"], prison: ["⌇", "최대 세 차례"], host: ["✦", "개최비 10만"],
  travel: ["➜", "이용료 10만"], bonus: ["◐", "동전 게임"], card: ["◆", "카드"], tax: ["▤", "세금 20만"],
};
// 실물 판(02 기본 게임판/IMG_9425.JPG)의 칸 순서다. 출발지부터 시계 방향으로 적는다.
const route = [
  ["출발", "start"], ["방콕", 0], ["동전 정원", "bonus"], ["베이징", 0],
  ["독도", "island"], ["타이페이", 1], ["두바이", 1], ["카이로", 1],
  ["무인도", "prison"], ["발리", "beach"], ["도쿄", 2], ["시드니", 2],
  ["포춘", "card"], ["퀘벡", 3], ["하와이", "island"], ["상파울로", 3],
  ["축전", "host"], ["프라하", 4], ["푸켓", "island"], ["베를린", 4],
  ["포춘", "card"], ["모스크바", 5], ["제네바", 5], ["로마", 5],
  ["세계여행", "travel"], ["타히티", "beach"], ["런던", 6], ["파리", 6],
  ["포춘", "card"], ["뉴욕", 7], ["세무서", "tax"], ["서울", 7],
];
const BOARD_REVISION = 1;
// 칸 순서를 바꾸기 전에 저장한 게임을 옮길 때만 쓴다.
const FORMER_ROUTE = ["출발", "방콕", "발리", "베이징", "포춘", "타이페이", "독도", "카이로", "무인도", "도쿄", "동전 정원",
  "시드니", "하와이", "퀘벡", "상파울로", "포춘", "축전", "프라하", "타히티", "베를린", "포춘", "모스크바", "제네바", "푸켓",
  "세계여행", "두바이", "로마", "런던", "세무서", "파리", "뉴욕", "서울"];
const tiles = route.map(([name, type], id) => ({
  id, name, kind: Number.isInteger(type) ? "city" : type, group: type, line: Math.floor(id / 8),
}));
const purchasable = tiles.filter(tile => isProperty(tile));
const cityIds = tiles.filter(tile => tile.kind === "city").map(tile => tile.id);
const islands = tiles.filter(tile => tile.kind === "island");
const beaches = tiles.filter(tile => tile.kind === "beach");
const tourists = [...islands, ...beaches];
const TOURIST_PALETTE = {
  island: { tile: "#9adbd3", ink: "#0e3b39" },
  beach: { tile: "#f5b3b0", ink: "#4d1f1e" },
};
const DEED_GROUPS = [
  ...GROUPS.map((palette, group) => ({ label: palette.name, color: palette.tile, cities: tiles.filter(tile => tile.group === group) })),
  { label: "섬", color: TOURIST_PALETTE.island.tile, cities: islands },
  { label: "해변", color: TOURIST_PALETTE.beach.tile, cities: beaches },
];
const cards = {
  grant: ["여행 장려금", "다른 참가 단위마다 최대 10만 마블을 받아 장려금을 모읍니다.", "명령"],
  dues: ["가로등 수리", "세금 20만 마블", "명령"],
  start: ["집으로 가는 길", "출발지로 이동해 월급을 받고 내 도시 한 곳에 건설할 수 있습니다.", "명령"],
  prison: ["물길이 막혔어요", "월급 없이 무인도로 즉시 이동합니다.", "명령"],
  travel: ["여행 안내장", "세계여행 칸으로 이동합니다. 이용을 택하면 다음 차례에 출발합니다.", "명령"],
  bonus: ["동전의 행방", "동전 정원으로 이동해 도전할 수 있습니다.", "명령"],
  organize: ["개최권", "10만 마블을 내고 내 도시에서 축전을 개최할 수 있습니다.", "명령"],
  host: ["축전 초대장", "개최 중인 도시로 이동해서 통행료를 처리합니다. 개최지가 없으면 통과합니다.", "명령"],
  give: ["함께 나눠요", "내 도시 한 곳을 상대에게 넘깁니다. 랜드마크 도시도 선택할 수 있습니다.", "명령"],
  boost: ["월급 두 배", "월급을 받을 때 사용하면 이번 월급이 두 배가 됩니다.", "보관"],
  free: ["푸른 통행증", "통행료를 면제받거나 상대의 공격 하나를 막습니다.", "보관"],
  half: ["반값 승차권", "이번 통행료를 절반으로 줄입니다.", "보관"],
  escape: ["연락선 표", "비용과 더블 없이 무인도를 빠져나옵니다.", "보관"],
  shield: ["보호 우산", "상대의 공격 하나를 막습니다.", "보관"],
  outage: ["등불이 꺼진 밤", "고른 도시의 다음 방문 통행료를 면제합니다.", "공격"],
  fog: ["안개 낀 거리", "고른 도시의 다음 방문 통행료를 절반으로 줄입니다.", "공격"],
  warning: ["거리 집중 점검", "고른 색상 그룹에서 상대가 소유한 도시의 다음 방문 통행료를 절반으로 줄입니다.", "공격"],
  groupDamage: ["연쇄 돌풍", "상대가 같은 색상에 보유한 도시마다 가장 높은 건물을 하나 제거합니다. 랜드마크는 보호됩니다.", "공격"],
  damage: ["바람의 흔적", "상대 도시의 가장 높은 건물 하나를 제거합니다. 랜드마크 도시는 대상에서 빠집니다.", "공격"],
  liquidate: ["시장의 변화", "상대 도시 하나를 은행에 매각합니다. 랜드마크 도시는 대상에서 빠집니다.", "공격"],
  swap: ["서로 다른 풍경", "나와 상대의 도시를 하나씩 교환합니다. 랜드마크 도시는 교환할 수 없습니다.", "공격"],
};
const tileOf = kind => tiles.find(tile => tile.kind === kind).id;
const CARD_MOVES = {
  dues: [tileOf("tax"), "card"], start: [tileOf("start"), "start"], prison: [tileOf("prison"), "jail"],
  travel: [tileOf("travel"), "card"], bonus: [tileOf("bonus"), "card"],
};
const needsCityTarget = id => cards[id]?.[2] === "공격" || id === "give" || id === "organize";
const deckList = [...Object.keys(cards), "half", "free", "shield", "fog", "dues", "give"];
const number = new Intl.NumberFormat("ko-KR");
const money = value => number.format(value) + " 마블";
const board = document.querySelector("#board");
const actionEffects = document.querySelector("#action-effects");
const dialog = document.querySelector("#detail-dialog");
const detail = document.querySelector("#detail-content");
let session = restoreSession();
let previous = null;
let diceMotion = null;
let actionFeedback = null;
let news = null;
let coinMotion = false;
// 방금 뽑은 카드. waiting이면 앞면을 읽고 직접 넘길 때까지 다음 창을 열지 않는다.
let drawnCard = null;
let flipUntil = 0;
let stage = null;
let message = "";
let clockWakeup = null;
let buildDraft = [];
let risingItem = null; // 방금 눌러 땅에서 솟아오르는 건물
let deedView = null;
let shownWindow = "";
let config = {
  mode: "solo", count: 4, allowTakeover: true, allowAttackCards: true,
  useTimeLimit: false, timeLimitMinutes: 20, monopolyVictory: true, names: ["", "", "", ""], teamNames: ["", ""],
};

function isProperty(tile) {
  return ["city", "island", "beach"].includes(tile.kind);
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function button(label, action, value = "", style = "", disabled = false, note = "") {
  return `<button type="button" class="button ${style}" data-action="${action}" data-value="${value}" ${disabled ? "disabled" : ""}>${escapeText(label)}${note ? `<small>${note}</small>` : ""}</button>`;
}

// 스페이스바가 누를 기본 버튼.
function defaultButton() {
  if (diceMotion || coinMotion) return null;
  if (deedView !== null && !dialog.open) return board.querySelector('button[data-action="closeDeed"]');
  if (dialog.open) {
    const actions = dialog.querySelectorAll("button.primary[data-action]:enabled");
    return actions.length === 1 ? actions[0] : dialog.querySelector('button[data-action="close"]');
  }
  if (!session) return board.querySelector("#turn-controls button.primary[data-action]:enabled");
  if (session.phase === "won" || watching() || sending) return null;
  if (drawnCard?.waiting) return board.querySelector('button[data-action="readCard"]');
  if (atCoinGame()) {
    return board.querySelector('button[data-action="bonusClaim"]:enabled')
      ?? (session.coinResult?.matched === false ? board.querySelector('.coin-actions button[data-action="skip"]:enabled') : null);
  }

  const controls = board.querySelector("#turn-controls");
  if (!controls) return null;
  if (session.phase === "done") return controls.querySelector(`button[data-action="${session.extra ? "throwDice" : "next"}"]:enabled`);
  // 통행료를 낸 뒤 연달아 눌러도 인수되지 않게 한다.
  if (session.phase === "offer") return controls.querySelector('button[data-action="skip"]:enabled');
  // 카드를 쓸 수 있는데 무심코 돈을 내거나 월급을 받지 않도록 직접 고르게 한다.
  if (["pay", "salary"].includes(session.phase) && heldAction(acting())) return null;
  const primary = controls.querySelectorAll("button.primary[data-action]");
  if (primary.length) return primary.length === 1 && !primary[0].disabled ? primary[0] : null;
  const choices = controls.querySelectorAll('button[data-action]:enabled:not(.danger):not([data-action="deed"]):not([data-action="sell"])');
  return choices.length === 1 ? choices[0] : null;
}

function movedTile(id) {
  if (id === null || id === undefined) return id;
  const name = FORMER_ROUTE[id];
  const places = tiles.filter(tile => tile.name === name);
  return places.reduce((near, tile) => Math.abs(tile.id - id) < Math.abs(near.id - id) ? tile : near).id;
}

function moveToPhysicalOrder(saved) {
  const byTile = values => Object.fromEntries(Object.entries(values ?? {}).map(([id, value]) => [movedTile(Number(id)), value]));
  const picks = values => values && Object.fromEntries(Object.entries(values).map(([key, id]) => [key, movedTile(id)]));
  saved.estates = byTile(saved.estates);
  saved.deeds = byTile(saved.deeds);
  saved.festivals = saved.festivals.map(movedTile);
  if (saved.host) saved.host.id = movedTile(saved.host.id);
  for (const player of saved.players) player.pos = movedTile(player.pos);
  for (const key of ["target", "landing", "arrivals", "selected"]) saved[key] = movedTile(saved[key]);
  saved.cityPicks = picks(saved.cityPicks);
  if (saved.attack) Object.assign(saved.attack, { target: movedTile(saved.attack.target), own: movedTile(saved.attack.own) });
  saved.boardRevision = BOARD_REVISION;
}

function restoreSession() {
  try {
    const saved = JSON.parse(localStorage.getItem("hanbakwi-session-v1"));
    if (saved?.version !== 1 || !saved.players?.length) return null;
    const current = saved.boardRevision === BOARD_REVISION && saved.deedRevision === DEED_REVISION;
    if (saved.boardRevision !== BOARD_REVISION) moveToPhysicalOrder(saved);
    if (saved.deedRevision !== DEED_REVISION) {
      const formerCities = FORMER_ROUTE.filter(name => DEED_ROWS[name]);
      saved.deeds = Object.fromEntries(cityIds.map(id => {
        const standard = deed(tiles[id].name);
        const original = legacyDeed(formerCities.indexOf(tiles[id].name));
        const customized = saved.deeds?.[id];
        for (const column of DEED_COLUMNS) {
          standard[column] = standard[column].map((price, item) => {
            const value = customized?.[column]?.[item];
            return Number.isSafeInteger(value) && value >= 0 && value !== original[column][item] ? value : price;
          });
        }
        standard.takeovers[4] = null;
        return [id, standard];
      }));
      saved.deedRevision = DEED_REVISION;
    }
    if (!current) {
      try { localStorage.setItem("hanbakwi-session-v1", JSON.stringify(saved)); } catch { /* Continue with migrated data in memory. */ }
    }
    if (saved.team && saved.accounts[1].name === "테라코타 팀") saved.accounts[1].name = TEAM_NAMES[1];
    return saved;
  } catch {
    return null;
  }
}

function persist() {
  // 방 게임은 DB에 저장한다. 이 브라우저에 있던 한 대 게임은 그대로 둔다.
  if (room) return;
  try {
    if (session) localStorage.setItem("hanbakwi-session-v1", JSON.stringify(session));
    else localStorage.removeItem("hanbakwi-session-v1");
  } catch {
    // A browser that disables storage can still run the current game.
  }
}

function shuffle(values) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function deed(cityName) {
  return Object.fromEntries(DEED_ROWS[cityName].map((row, index) =>
    [DEED_COLUMNS[index], row.map(amount => amount === null ? null : amount * 1000)]));
}

function legacyDeed(index) {
  const base = 30_000 + index * 10_000;
  const costs = [base, 20_000 + index * 3_000, 40_000 + index * 6_000, 70_000 + index * 9_000, 110_000 + index * 14_000];
  const tolls = costs.map((cost, item) => Math.floor(cost * (item === 4 ? 1.25 : 0.4) / 500) * 500);
  return { costs, tolls, takeovers: costs.map(cost => cost * 2), sales: costs.map(cost => Math.floor(cost / 2)) };
}

function createGame(settings) {
  const team = settings.mode === "team";
  const players = settings.names.slice(0, team ? 4 : settings.count).map((name, index) => ({
    name: name.trim() || `플레이어 ${index + 1}`, account: team ? (index < 2 ? 0 : 1) : index,
    pos: 0, laps: 0, jail: 0, travel: false,
  }));
  const accounts = (team ? TEAM_NAMES.map((name, index) => settings.teamNames?.[index]?.trim() || name) : players.map(player => player.name)).map(name => ({
    name, cash: STARTING_CASH, alive: true, held: null,
  }));
  const minutes = TIME_LIMIT_CHOICES.includes(settings.timeLimitMinutes) ? settings.timeLimitMinutes : TIME_LIMIT_CHOICES[0];
  const deck = settings.allowAttackCards === false ? deckList.filter(card => cards[card][2] !== "공격") : deckList;
  return {
    version: 1, boardRevision: BOARD_REVISION, deedRevision: DEED_REVISION, team, allowTakeover: settings.allowTakeover !== false,
    allowAttackCards: settings.allowAttackCards !== false, monopolyVictory: settings.monopolyVictory !== false,
    deadline: settings.useTimeLimit ? now() + minutes * 60_000 : null,
    players, accounts, order: team ? [0, 2, 1, 3] : players.map((_, index) => index),
    cursor: 0, turn: 1, phase: "roll", doubles: 0, extra: false, target: null,
    estates: Object.fromEntries(purchasable.map(tile => [tile.id, { owner: null, buildings: [], visits: 0, effect: null }])),
    deeds: Object.fromEntries(cityIds.map(id => [id, deed(tiles[id].name)])),
    festivals: shuffle(purchasable.map(tile => tile.id)).slice(0, 3),
    deck: shuffle(deck), discard: [], history: [], host: null, arrivals: null,
  };
}

const current = () => session.players[session.order[session.cursor]];
const playerIndex = () => session.order[session.cursor];
const acting = () => current().account;
const seat = id => session.accounts[id];
const estate = id => session.estates[id];
const owned = account => purchasable.filter(tile => estate(tile.id).owner === account);
const funds = () => seat(acting()).cash;

function change(label, from, to, amount) {
  if (!Number.isSafeInteger(amount) || amount < 0) throw new Error("올바른 마블 금액을 입력하세요.");
  if (from !== null && seat(from).cash < amount) throw new Error("잔액이 부족합니다.");
  if (to !== null && !Number.isSafeInteger(seat(to).cash + amount)) throw new Error("지원하는 금액 한도를 초과했습니다.");
  if (from !== null) seat(from).cash -= amount;
  if (to !== null) seat(to).cash += amount;
  const path = [from === null ? "은행" : seat(from).name, to === null ? "은행" : seat(to).name];
  session.history.unshift({ label, amount, from, to, path: path.join(" → ") });
}

function position(id) {
  if (id < 8) return [9, 9 - id];
  if (id < 16) return [17 - id, 1];
  if (id < 24) return [1, id - 15];
  return [id - 23, 9];
}

function level(tile) {
  const property = estate(tile.id);
  if (tile.kind === "island") return islands.filter(other => estate(other.id).owner === property.owner).length;
  return 1 + Math.min(2, property.visits);
}

function setOwner(tile, owner, buildings = [], visits = 0) {
  estate(tile.id).owner = owner;
  estate(tile.id).buildings = buildings;
  estate(tile.id).visits = visits;
  if (owner === null) {
    estate(tile.id).effect = null;
    if (session.host?.id === tile.id) session.host = null;
  }
}

function hasAll(group, owner) {
  return group.length > 0 && group.every(tile => estate(tile.id).owner === owner);
}

function tollLines(tile) {
  if (tile.kind !== "city") return [{ label: TOURIST_LEVELS[level(tile)], amount: TOURIST_TOLLS[level(tile)] }];
  return [0, ...[...estate(tile.id).buildings].sort((left, right) => left - right)]
    .map(item => ({ label: ITEMS[item], amount: session.deeds[tile.id].tolls[item] }));
}

function tollFactors(tile, held = null) {
  const property = estate(tile.id);
  const group = tile.kind === "city" ? tiles.filter(other => other.group === tile.group) : tile.kind === "island" ? islands : beaches;
  const factors = [];
  if (hasAll(group, property.owner)) factors.push({ label: { island: "섬 모두 소유", beach: "해변 모두 소유" }[tile.kind] ?? "같은 색 모두 소유", factor: 2 });
  if (session.festivals.includes(tile.id)) factors.push({ label: "축제 도시", factor: 2 });
  if (session.host?.id === tile.id) factors.push({ label: "축전 개최", factor: session.host.multiplier });
  if (property.effect) factors.push({ label: ROAD_EVENTS[property.effect].name, factor: property.effect === "outage" ? 0 : 0.5 });
  if (held === "free" || held === "half") factors.push({ label: cards[held][0], factor: held === "free" ? 0 : 0.5 });
  return factors;
}

// 계산서의 항목과 실제 납부액이 같은 값을 쓴다.
function toll(tile, held = null) {
  const base = tollLines(tile).reduce((sum, line) => sum + line.amount, 0);
  return Math.floor(tollFactors(tile, held).reduce((amount, { factor }) => amount * factor, base));
}

function sumDeed(id, column) {
  const values = session.deeds[id][column];
  return [0, ...estate(id).buildings].reduce((sum, item) => sum + values[item], 0);
}

function saleValue(tile) {
  return tile.kind === "city" ? sumDeed(tile.id, "sales") : TOURIST_RESALE;
}

// 재산은 현금에 땅값과 지금 서 있는 건물의 건설비를 더한 값이다. 통행료 배수와 매각비는 쓰지 않는다.
function propertyValue(account) {
  return owned(account).reduce((sum, tile) => sum + (tile.kind === "city" ? sumDeed(tile.id, "costs") : TOURIST_PRICE), 0);
}

function standings() {
  const rows = session.accounts.map((account, id) => {
    const estates = propertyValue(id);
    return { id, name: account.name, alive: account.alive, cash: account.cash, estates, total: account.cash + estates, cities: owned(id).length };
  });
  // 재산이 같으면 땅과 건물 값이 큰 쪽, 그것도 같으면 도시가 많은 쪽이 앞선다.
  const compare = (left, right) => right.alive - left.alive || right.total - left.total || right.estates - left.estates || right.cities - left.cities;
  rows.sort(compare);
  return rows.map(row => ({ ...row, rank: rows.findIndex(other => !compare(other, row)) + 1 }));
}

function dispose(tile, owner) {
  change(`${tile.name} 매각`, null, owner, saleValue(tile));
  setOwner(tile, null);
}

function finishArrival() {
  if (session.arrivals !== null && estate(session.arrivals)) estate(session.arrivals).effect = null;
  session.arrivals = null;
  session.cityPicks = null;
  session.pickSlot = null;
  session.giftRecipient = null;
  session.selected = null;
  session.phase = "done";
}

function victoryReason(id) {
  if (hasAll(tourists, id)) return "관광지 독점";
  if (GROUPS.filter((_, group) => hasAll(tiles.filter(tile => tile.group === group), id)).length >= 3) return "트리플 독점";
  return [0, 1, 2, 3].some(index => hasAll(purchasable.filter(tile => tile.line === index), id)) ? "라인 독점" : null;
}

// 한 곳만 더 사면 이기는 사람과 그 칸을 찾는다. 살 수도 인수할 수도 없는 칸은 뺀다.
function winningTiles() {
  if (!session || session.monopolyVictory === false || session.phase === "won") return [];
  const open = purchasable.filter(tile => estate(tile.id).owner === null ||
    (session.allowTakeover !== false && tile.kind === "city" && !estate(tile.id).buildings.includes(4)));
  return session.accounts.flatMap((account, id) => !account.alive || victoryReason(id) ? [] : open.flatMap(tile => {
    const property = estate(tile.id);
    const { owner } = property;
    if (owner === id) return [];
    property.owner = id;
    const reason = victoryReason(id);
    property.owner = owner;
    return reason ? [{ owner: id, tile, reason }] : [];
  }));
}

const COLOR_SETS = [
  ...GROUPS.map(({ name, tile: color }, group) => ({ name, color, tiles: tiles.filter(tile => tile.group === group) })),
  { name: "섬", color: "#1f8f86", tiles: islands }, { name: "해변", color: "#c2607a", tiles: beaches },
];

// 방금 한 일로 새로 생긴 독점과 승리 직전 상황이다. 다음 조작을 할 때까지 창에 알린다.
function findNews(before, nearBefore) {
  if (!before || session.phase === "won") return null;
  const sets = COLOR_SETS.flatMap(set => {
    const { owner } = estate(set.tiles[0].id);
    const complete = owner !== null && hasAll(set.tiles, owner);
    return complete && !set.tiles.every(tile => before.estates[tile.id].owner === owner) ? [{ ...set, owner }] : [];
  });
  const near = winningTiles().filter(({ owner, tile }) => !nearBefore.some(old => old.owner === owner && old.tile === tile));
  return sets.length || near.length ? { sets, near, fresh: true } : null;
}

function newsLines() {
  if (!news) return "";
  const name = owner => escapeText(seat(owner).name);
  const sets = news.sets.map(({ name: label, color, owner }) =>
    `<p class="news" style="--g:${color}" role="status"><b>${label} 독점 완성!</b> <small>${name(owner)} · 통행료 2배</small></p>`);
  const near = [...new Set(news.near.map(({ owner }) => owner))].map(owner => {
    const goals = news.near.filter(item => item.owner === owner);
    return `<p class="news news--near" role="status"><b>★ ${name(owner)}, 한 곳만 더 사면 승리!</b> <small>${goals.map(({ tile }) => tile.name).join(" 또는 ")}</small></p>`;
  });
  return [...sets, ...near].join("");
}

// 승리가 걸린 칸에 멈춘 사람에게 그 사실을 알린다.
function stakeLine() {
  if (!["land", "offer"].includes(session?.phase) || diceMotion) return "";
  const stakes = winningTiles().filter(({ tile }) => tile.id === current().pos);
  const mine = stakes.find(({ owner }) => owner === acting());
  if (mine) return `<p class="news news--near" role="status"><b>★ 이 땅을 사면 승리!</b> <small>${mine.reason}</small></p>`;
  const rivals = [...new Set(stakes.map(({ owner }) => escapeText(seat(owner).name)))];
  return rivals.length ? `<p class="news news--near" role="status"><b>★ ${rivals.join(", ")}의 승리가 걸린 땅이에요</b></p>` : "";
}

function announceVictory(byTime = false, quiet = false) {
  const active = session.accounts.map((account, id) => ({ ...account, id })).filter(account => account.alive);
  let winners;
  if (byTime) {
    winners = standings().filter(({ alive, rank }) => alive && rank === 1).map(({ name }) => [name, "재산"]);
  } else if (active.length === 1) {
    winners = [[active[0].name, "마지막 생존"]];
  } else if (session.monopolyVictory === false) {
    winners = [];
  } else {
    winners = active.flatMap(({ id, name }) => {
      const reason = victoryReason(id);
      return reason ? [[name, reason]] : [];
    });
  }
  if (!winners.length) {
    if (!quiet) message = "아직 승리 조건을 달성한 플레이어 또는 팀이 없습니다.";
    return false;
  }
  session.winners = winners;
  session.phase = "won";
  return true;
}

// 제한 시간이 끝난 바퀴를 마지막 바퀴로 삼아 모두 같은 횟수만큼 차례를 갖게 한다.
function startLastRound() {
  if (!session?.deadline || session.lastRound || session.phase === "won" || now() < session.deadline) return false;
  session.lastRound = true;
  persist();
  return true;
}

// 메뉴에서 끝낼 때도 제한 시간과 같이 이번 바퀴를 마저 한다. 결과를 보기 전에는 취소할 수 있다.
const canCallEnd = () => ["roll", "done"].includes(session?.phase) && (!session.lastRound || Boolean(session.endCalled));

function callEnd(ending) {
  dialog.close();
  if (!canCallEnd()) throw new Error("지금은 끝내기를 바꿀 수 없습니다.");
  session.lastRound = ending;
  session.endCalled = ending;
}

const turnsLeft = () => session.order.slice(session.cursor + 1).map(index => session.players[index]).filter(player => seat(player.account).alive);

function openEnding() {
  const left = turnsLeft();
  const rest = left.length ? `지금 차례인 <b>${escapeText(current().name)}</b> 다음에 <b>${left.map(player => escapeText(player.name)).join(" → ")}</b>까지 하고 끝납니다.`
    : `<b>${escapeText(current().name)}</b>의 차례가 이번 바퀴의 마지막입니다. 이 차례를 마치면 끝납니다.`;
  const head = title => `<div class="dialog-head"><h2>${title}</h2>${button("닫기", "close")}</div>`;
  // 버튼은 모든 단말에 똑같이 두고, 누르면 방을 만든 사람만 할 수 있다고 알린다.
  if (room && !room.isHost) {
    showDialog(`${head(session.endCalled ? "끝내기 취소" : "게임 끝내기")}<p>방을 만든 사람만 할 수 있어요.</p>
      <p>${room.host_away ? "방을 만든 단말의 연결이 끊겼어요. 방 정보에서 방을 맡으면 할 수 있어요." : "방을 만든 단말에서 같은 버튼을 눌러 주세요."}</p>`);
    return;
  }
  showDialog(session.endCalled ? `${head("끝내기 취소")}<p>${rest} 취소하면 게임을 계속합니다.</p>
      <div class="action-grid">${button("끝내기 취소하고 계속하기", "cancelEnd")}</div>`
    : `${head("게임 끝내기")}<p>모두 같은 횟수만큼 하도록 이번 바퀴의 마지막 사람까지 차례를 마친 뒤 끝냅니다. ${rest}</p>
      <p>현금에 땅값과 건물값을 더한 재산이 가장 많은 쪽이 이깁니다. 재산이 같으면 땅과 건물 값, 도시 수 순서로 비교합니다.</p>
      <div class="action-grid">${room ? "" : button("승리 조건 확인", "victory")}${button("이번 바퀴까지 하고 끝내기", "callEnd", "", "danger")}</div>`);
}

function isFinalTurn() {
  return Boolean(session.lastRound) && !turnsLeft().length;
}

function refreshClock() {
  if (clockWakeup !== null) clearTimeout(clockWakeup);
  clockWakeup = null;
  // 기다리는 창에는 마지막 바퀴 안내를 바로 띄우고, 다른 창에서는 하던 일을 그대로 둔다.
  if (!sending && startLastRound() && ["roll", "done"].includes(session.phase) && !diceMotion && !coinMotion && !drawnCard && !stage) {
    render();
    return;
  }
  const clock = document.querySelector("#game-clock");
  const show = Boolean(session?.deadline);
  clock.hidden = !show;
  if (!show) return;
  const remaining = Math.max(0, session.deadline - now());
  const seconds = Math.ceil(remaining / 1000);
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const running = session.phase !== "won";
  clock.textContent = !running ? (session.timeExpired ? "시간 종료" : "게임 종료") : session.lastRound ? "마지막 바퀴" : `${onPhone ? "⏱" : "남은 시간"} ${time}`;
  clock.classList.toggle("game-clock--urgent", running && seconds <= 60);
  if (running && !session.lastRound) clockWakeup = setTimeout(refreshClock, remaining ? (remaining - (seconds - 1) * 1000) : 100);
}

function requirePayment(label, to, amount, after) {
  session.debt = { label, from: acting(), to, amount, after };
  session.phase = "pay";
}

function prepareArrivalPayment() {
  if (session?.phase !== "land") return;
  const tile = tiles[current().pos];
  if (tile.kind === "tax") {
    requirePayment(`${tile.name} 세금`, null, TAX, "done");
    return;
  }
  const owner = estate(tile.id)?.owner;
  if (owner != null && owner !== acting()) {
    requirePayment(`${tile.name} 통행료`, owner, toll(tile), "offer");
  }
}

function settlePayment() {
  const debt = session.debt;
  change(debt.label, debt.from, debt.to, debt.amount);
  session.debt = null;
  if (debt.after === "offer" && canTakeOver(tiles[current().pos])) session.phase = "offer";
  else finishArrival();
}

function bankrupt() {
  const debt = session.debt;
  if (funds() >= debt.amount || owned(acting()).length) throw new Error("지불하거나 매각 가능한 자산을 먼저 처리하세요.");
  change("파산 잔액 인계", acting(), debt.to, funds());
  seat(acting()).alive = false;
  seat(acting()).held = null;
  session.extra = false;
  session.debt = null;
  finishArrival();
}

function planMove(id, source = "walk") {
  session.cityPicks = null;
  session.pickSlot = null;
  session.target = id;
  session.moveSource = source;
  session.phase = "move";
}

function manualMove(id) {
  if (session.phase === "travel") planMove(id, "travel");
  if (session.target !== id || session.phase !== "move") throw new Error("표시된 도착 칸을 선택하세요.");
  const pawn = current();
  const old = pawn.pos;
  const source = session.moveSource;
  pawn.pos = id;
  session.landing = id;
  session.target = null;
  if (source === "travel") pawn.travel = false;
  if (source === "jail") {
    pawn.jail = JAIL_TURNS;
    session.extra = false;
    finishArrival();
    return;
  }
  const lap = id < old || (id === 0 && source === "start");
  if (lap) pawn.laps++;
  if (lap) session.phase = "salary";
  else arrive();
}

function roll(eyes) {
  if (eyes.some(eye => !Number.isInteger(eye) || eye < 1 || eye > 6)) throw new Error("주사위 값은 1~6이어야 합니다.");
  const pawn = current();
  session.lastRoll = eyes;
  const double = eyes[0] === eyes[1];
  if (pawn.jail) {
    if (!double) {
      pawn.jail--;
      session.extra = false;
      finishArrival();
      return;
    }
    pawn.jail = 0;
    session.extra = false;
  } else {
    session.doubles = double ? session.doubles + 1 : 0;
    session.extra = double;
    if (session.doubles === 3) {
      planMove(tileOf("prison"), "jail");
      return;
    }
  }
  planMove((pawn.pos + eyes[0] + eyes[1]) % tiles.length);
}

function arrive() {
  const tile = tiles[current().pos];
  session.phase = "land";
  if (isProperty(tile)) {
    session.arrivals = tile.id;
    if (tile.kind === "beach" && estate(tile.id).owner !== null) estate(tile.id).visits++;
    prepareArrivalPayment();
    if (estate(tile.id).owner === acting() &&
        (tile.kind !== "city" || session.moveSource === "hostTour" || !buildableItems(tile).length)) finishArrival();
    return;
  }
  if (tile.kind === "tax") {
    prepareArrivalPayment();
    return;
  }
  if (tile.kind === "prison") {
    current().jail = JAIL_TURNS;
    session.extra = false;
    finishArrival();
  }
  if (tile.kind === "travel") session.extra = false;
  if ((tile.kind === "start" && !buildableCities().length) ||
      (tile.kind === "host" && !hostableCities().length)) finishArrival();
  if (tile.kind === "bonus") {
    session.bonus = 0;
    session.coinResult = null;
  }
}

function next() {
  const active = session.accounts.filter(account => account.alive);
  if (active.length < 2) {
    announceVictory();
    return;
  }
  startLastRound();
  if (isFinalTurn()) {
    session.timeExpired = !session.endCalled;
    announceVictory(true);
    return;
  }
  do session.cursor = (session.cursor + 1) % session.order.length;
  while (!seat(acting()).alive);
  session.turn++;
  session.doubles = 0;
  session.extra = false;
  session.lastRoll = null;
  session.landing = null;
  session.cityPicks = null;
  session.pickSlot = null;
  session.phase = current().travel ? "travel" : "roll";
}

function sellable() {
  return owned(acting());
}

function buy(tile) {
  if (estate(tile.id).owner !== null) throw new Error("이미 주인이 있는 도시입니다.");
  const built = tile.kind === "city" ? selectedBuildings() : [];
  const amount = tile.kind === "city" ? built.reduce((sum, item) => sum + session.deeds[tile.id].costs[item], session.deeds[tile.id].costs[0]) : TOURIST_PRICE;
  change(`${tile.name} 구매`, acting(), null, amount);
  setOwner(tile, acting(), built);
  finishArrival();
}

function build(tile) {
  const property = estate(tile.id);
  const built = selectedBuildings();
  if (!built.length) throw new Error("지을 건물을 선택하세요.");
  change(`${tile.name} 건설`, acting(), null, built.reduce((sum, item) => sum + session.deeds[tile.id].costs[item], 0));
  property.buildings.push(...built);
  finishArrival();
}

function selectedBuildings() {
  return [...buildDraft].sort((left, right) => left - right);
}

function hostableCities() {
  return owned(acting()).filter(tile => session.host?.id !== tile.id || session.host.multiplier < MAX_BOOST);
}

function buildableCities() {
  return owned(acting()).filter(tile => tile.kind === "city" && buildableItems(tile).length);
}

function citySlots() {
  if (!session || diceMotion || coinMotion || drawnCard?.waiting) return [];
  const kind = tiles[current().pos].kind;
  const target = (label, choices) => [{ key: "target", label, choices }];
  if (session.phase === "travel") return target("여행 목적지", tiles.filter(tile => tile.id !== current().pos));
  if (session.phase === "land" && kind === "host") return target("축전을 개최할 도시", hostableCities());
  if (session.phase === "land" && kind === "start") return target("건설할 도시", buildableCities());
  if (session.phase !== "cardTarget") return [];
  if (session.card === "give") return target("기부할 도시", owned(acting()));
  if (session.card === "organize") return target("축전을 개최할 도시", hostableCities());
  const slots = target(session.card === "swap" ? "교환할 상대 도시" : "공격할 도시", legalTargets(session.card));
  if (session.card === "swap") slots.push({
    key: "own", label: "교환할 내 도시", choices: owned(acting()).filter(tile => !estate(tile.id).buildings.includes(4)),
  });
  return slots;
}

function activeCitySlot(slots) {
  if (!slots.length || slots.some(slot => !slot.choices.length)) return null;
  return slots.find(slot => slot.key === session.pickSlot) ?? slots[0];
}

function pickedCity(key = "target", slots = citySlots()) {
  return slots.find(slot => slot.key === key)?.choices.find(tile => tile.id === session.cityPicks?.[key]);
}

function selectCity(key = "target") {
  const tile = pickedCity(key);
  if (!tile) throw new Error("게임판에서 도시를 선택하세요.");
  return tile;
}

function pickCity(id) {
  const slots = citySlots();
  const slot = activeCitySlot(slots);
  if (!slot?.choices.some(tile => tile.id === id)) return false;
  session.cityPicks = { ...session.cityPicks, [slot.key]: id };
  const next = slots.find(choice => !pickedCity(choice.key, slots));
  if (next) session.pickSlot = next.key;
}

function otherAccounts() {
  return session.accounts.flatMap((account, index) => index !== acting() && account.alive ? [index] : []);
}

function canTakeOver(tile) {
  if (session.allowTakeover === false || tile?.kind !== "city" || session.moveSource === "hostTour") return false;
  const property = estate(tile.id);
  return property.owner !== null && property.owner !== acting() && !property.buildings.includes(4);
}

function take(tile) {
  if (session.phase !== "offer" || tile?.id !== current().pos || !canTakeOver(tile)) throw new Error("인수할 수 없는 도시입니다.");
  const property = estate(tile.id);
  change(`${tile.name} 인수`, acting(), property.owner, sumDeed(tile.id, "takeovers"));
  property.owner = acting();
  if ([1, 2, 3].every(item => property.buildings.includes(item))) session.phase = "upgrade";
  else finishArrival();
}

function salary(boost) {
  if (boost) useHeld("boost");
  change("출발지 월급", null, acting(), boost ? SALARY * 2 : SALARY);
  arrive();
}

function useHeld(id, owner = acting()) {
  if (seat(owner).held !== id) throw new Error("보관 중인 카드가 아닙니다.");
  seat(owner).held = null;
  session.discard.push(id);
}

function draw(slot) {
  if (!session.deck.length) {
    session.deck = shuffle(session.discard);
    session.discard = [];
  }
  const index = slot === -1 ? 0 : slot;
  const offset = slot === -1 ? 0 : slot - (Math.min(3, session.deck.length) - 1) / 2;
  session.card = session.deck.splice(index, 1)[0];
  if (!session.card) {
    finishArrival();
    message = "뽑을 수 있는 카드가 없습니다.";
    return;
  }
  const id = session.card;
  session.phase = "card";
  prepareFortune();
  const turning = !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  drawnCard = { id, offset, turning, waiting: session.phase !== "card" };
  flipUntil = turning ? performance.now() + FLIP_TIME : 0;
  playSound("card");
}

function prepareFortune() {
  const id = session.card;
  if (needsCityTarget(id)) session.phase = "cardTarget";
  let reason = "";
  if (session.phase === "cardTarget" && !activeCitySlot(citySlots())) reason = "선택 가능한 도시가 없습니다.";
  else if (id === "host" && !session.host) reason = "축전 개최지가 없습니다.";
  else if (id === "organize" && funds() < TRAVEL_FEE) reason = "축전 개최비가 부족합니다.";
  if (reason) {
    message = `${cards[id][0]} · ${reason}`;
    finishCard();
    finishArrival();
  }
}

function finishCard() {
  if (session.card) session.discard.push(session.card);
  session.card = null;
}

function fortuneDestination(id) {
  return id === "host" && session.host ? [session.host.id, "hostTour"] : CARD_MOVES[id];
}

function resolveCard(keep = true) {
  const id = session.card;
  if (cards[id][2] === "보관") {
    if (keep) {
      if (seat(acting()).held) session.discard.push(seat(acting()).held);
      seat(acting()).held = id;
      session.card = null;
    }
    finishCard();
    finishArrival();
    return;
  }
  finishCard();
  const destination = fortuneDestination(id);
  if (destination) {
    const [tile, source] = destination;
    planMove(tile, source);
    manualMove(tile);
  } else {
    if (id === "grant") {
      for (const [other, account] of session.accounts.entries()) {
        if (other !== acting() && account.alive) change("여행 장려금", other, acting(), Math.min(account.cash, 100_000));
      }
    }
    finishArrival();
  }
}

function enemyTiles() {
  return purchasable.filter(tile => estate(tile.id).owner !== null && estate(tile.id).owner !== acting());
}

function legalTargets(id) {
  const eligible = enemyTiles();
  if (["outage", "fog"].includes(id)) return eligible;
  if (id === "warning") return eligible.filter(tile => tile.kind === "city");
  const open = eligible.filter(tile => !estate(tile.id).buildings.includes(4));
  if (["damage", "groupDamage"].includes(id)) return open.filter(tile => estate(tile.id).buildings.length);
  return open;
}

function attack() {
  const type = session.card;
  const target = selectCity();
  const property = estate(target.id);
  if (type === "organize") {
    host(target);
    finishCard();
    return;
  }
  if (type === "give") {
    property.owner = session.giftRecipient ?? otherAccounts()[0];
    finishCard();
    finishArrival();
    return;
  }
  const own = type === "swap" ? selectCity("own").id : null;
  session.attack = { target: target.id, own, owner: property.owner };
  session.phase = "defend";
  if (!heldAction(property.owner)) defend(false);
}

function defend(block) {
  const { target, own, owner } = session.attack;
  const property = estate(target);
  const tile = tiles[target];
  const type = session.card;
  if (block) {
    const card = seat(owner).held;
    if (!["free", "shield"].includes(card)) throw new Error("사용할 방어 카드가 없습니다.");
    useHeld(card, owner);
    message = `${seat(owner).name}의 방어 카드가 적용됐습니다.`;
  } else if (type === "swap") {
    estate(own).owner = owner;
    property.owner = acting();
  } else if (type === "liquidate") {
    dispose(tile, owner);
  } else if (["damage", "groupDamage"].includes(type)) {
    const affected = type === "damage" ? [tile] : purchasable.filter(other => other.group === tile.group && estate(other.id).owner === owner);
    for (const other of affected) {
      const targetProperty = estate(other.id);
      if (!targetProperty.buildings.includes(4)) {
        const highest = Math.max(...targetProperty.buildings);
        targetProperty.buildings = targetProperty.buildings.filter(item => item !== highest);
      }
    }
  } else if (type === "warning") {
    for (const other of tiles.filter(other => other.kind === "city" && other.group === tile.group && estate(other.id).owner === owner)) {
      if (estate(other.id).effect !== "outage") estate(other.id).effect = type;
    }
  } else if (type === "outage" || property.effect !== "outage") {
    property.effect = type;
  }
  session.attack = null;
  finishCard();
  finishArrival();
}

function host(tile) {
  if (session.host?.id === tile.id && session.host.multiplier === MAX_BOOST) throw new Error("이미 최대 배수입니다.");
  change("축전 개최비", acting(), null, TRAVEL_FEE);
  session.host = { id: tile.id, multiplier: session.host?.id === tile.id ? session.host.multiplier + 1 : 2 };
  finishArrival();
}

function showDialog(content) {
  detail.innerHTML = content;
  if (!dialog.open) dialog.showModal();
  if (defaultButton()) document.activeElement?.blur();
  else focusControl(dialog.querySelector("button"));
  markSpaceButton();
}

function miniature(kind) {
  return `<span class="miniature miniature--${kind}" aria-hidden="true"><i></i><b></b></span>`;
}

function development(tile, property) {
  if (tile.kind !== "city") {
    const stage = level(tile);
    return { label: TOURIST_LEVELS[stage], pieces: [["flag", "parasol", "bungalow"][stage - 1]] };
  }
  const buildings = [...property.buildings].sort((left, right) => left - right);
  if (buildings.includes(4)) return { label: ITEMS[4], pieces: [MINIATURES[4]] };
  if (!buildings.length) return { label: "깃발", pieces: [MINIATURES[0]] };
  return { label: buildings.map(item => ITEMS[item]).join(" · "), pieces: buildings.map(item => MINIATURES[item]) };
}

function cityEvents(id) {
  if (!session) return [];
  const events = [];
  if (session.festivals.includes(id)) events.push({ color: "festival", label: "축제 ×2", detail: "축제 도시 · 통행료 2배" });
  if (session.host?.id === id) {
    const multiplier = session.host.multiplier;
    events.push({ color: "host", label: `축전 ×${multiplier}`, detail: `축전 개최 · 통행료 ${multiplier}배` });
  }
  const effect = ROAD_EVENTS[estate(id)?.effect];
  if (effect) events.push(effect);
  return events;
}

const ACTION_VISUALS = {
  buy: { kind: "acquire", label: "증서 획득", sign: "−" },
  build: { kind: "build", label: "건설 완료", sign: "−" },
  take: { kind: "acquire", label: "도시 인수", sign: "−" },
  sell: { kind: "sale", label: "은행에 매각", sign: "+" },
  salary: { kind: "income", label: "월급 수령", sign: "+" },
  boost: { kind: "income", label: "두 배 월급 수령", sign: "+" },
  bonusClaim: { kind: "income", label: "동전 게임 보상", sign: "+" },
  host: { kind: "toll", label: "축전 개최비 납부", sign: "−" },
  reserve: { kind: "toll", label: "세계여행 이용료 납부", sign: "−" },
  bail: { kind: "toll", label: "보석금 납부", sign: "−" },
};

// 이번 행동으로 칸에 새로 놓인 것만 고른다. 주인만 바뀌거나 건물이 줄어든 칸은 빼 둔다.
function newPieces(before) {
  const placed = {};
  for (const tile of purchasable) {
    const old = before.estates[tile.id];
    const property = estate(tile.id);
    if (property.owner === null) continue;
    const { pieces } = development(tile, property);
    const added = old.owner === null ? pieces
      : tile.kind === "city" ? pieces.filter(kind => property.buildings.some(item => MINIATURES[item] === kind && !old.buildings.includes(item))) : [];
    if (added.length) placed[tile.id] = added;
  }
  return placed;
}

// 시작 자금 200만을 기준으로 아픈 통행료를 나눈다.
const tollTier = amount => amount >= 1_000_000 ? 2 : amount >= 300_000 ? 1 : 0;

function gameActionFeedback(action, id, before) {
  if (!before || !session) return null;
  if (action === "useFortune" && before.phase === "salary") action = "boost";
  const transactions = session.history.slice(0, Math.max(0, session.history.length - before.history.length));
  const transaction = transactions[0];
  let visual = ACTION_VISUALS[action];
  let tile = tiles[id];
  let path = transaction?.path;
  let strike = null;
  const flows = transactions.filter(entry => entry.amount > 0).map(entry => ({
    kind: "cash", amount: entry.amount, from: { account: entry.from }, to: { account: entry.to },
  }));
  if (action === "pay") {
    const tier = tollTier(transaction?.amount ?? 0);
    visual = before.debt?.after === "offer" ? { kind: "toll", label: ["통행료 이체", "큰 통행료!", "엄청난 통행료!"][tier], sign: "−" }
      : { kind: "toll", label: "세금 납부", sign: "−" };
    tile = tiles[current().pos];
  }
  if (action === "salary" || action === "boost") tile = tiles[0];
  if (["bonusClaim", "reserve", "bail"].includes(action)) tile = tiles[current().pos];
  if (action === "host") tile = tiles[session.host?.id];
  const activeHeld = before.accounts[acting()].held;
  if (["tollCard", "useFortune"].includes(action) && !before.attack &&
      ["free", "half"].includes(activeHeld) && session.debt?.after === "offer") {
    tile = tiles[current().pos];
    visual = { kind: "guard", label: activeHeld === "free" ? "통행료 면제" : "통행료 할인" };
    path = `${cards[activeHeld][0]} → ${tile.name}`;
    flows.push({ kind: "guard", label: cards[activeHeld][0], from: { player: playerIndex() }, to: { tile: tile.id } });
  }
  if (action === "attack") {
    tile = tiles[before.cityPicks?.target];
    const card = cards[before.card];
    if (tile && card?.[2] === "공격") {
      visual = { kind: "strike", label: session.attack ? "공격 카드 사용" : "공격 성공" };
      path = `${card[0]} → ${tile.name}`;
      flows.unshift({ kind: "strike", label: card[0], from: { player: playerIndex() }, to: { tile: tile.id } });
      strike = { card: before.card, target: tile.id, step: session.attack ? "aim" : "full" };
    } else if (tile && before.card === "give") {
      visual = { kind: "acquire", label: "도시 소유권 이전" };
    } else if (tile && before.card === "organize") {
      visual = ACTION_VISUALS.host;
    }
  }
  if (before.attack && !session.attack && ["block", "useFortune", "unblocked"].includes(action)) {
    const { target, owner } = before.attack;
    const blocked = action !== "unblocked";
    tile = tiles[target];
    visual = blocked ? { kind: "guard", label: "공격 방어 성공" } : { kind: "strike", label: "공격 성공" };
    const card = cards[blocked ? before.accounts[owner].held : before.card];
    path = `${card[0]} → ${tile.name}`;
    flows.unshift({ kind: visual.kind, label: blocked ? card[0] : "공격 적용",
      from: blocked ? { account: owner } : { tile: target }, to: { tile: target } });
    strike = { card: before.card, target, step: "hit", guard: blocked ? before.accounts[owner].held : null };
  }
  if (strike && strike.step !== "aim" && !strike.guard) {
    Object.assign(strike, attackOutcome(strike, before));
    path += ` · ${strike.word}`;
  }
  if (!visual || !tile) return null;
  const ownershipPaths = [];
  for (const city of purchasable) {
    const oldOwner = before.estates[city.id].owner;
    const newOwner = estate(city.id).owner;
    if (oldOwner === newOwner) continue;
    flows.push({
      kind: "deed", label: `${city.name} 증서`,
      from: oldOwner === null ? { tile: city.id } : { account: oldOwner },
      to: { account: newOwner },
    });
    ownershipPaths.push(`${city.name} 증서 · ${oldOwner === null ? "도시" : seat(oldOwner).name} → ${newOwner === null ? "은행" : seat(newOwner).name}`);
  }
  const deltas = session.accounts.map((account, index) => account.cash - before.accounts[index].cash);
  const placed = newPieces(before);
  return { ...visual, tile: tile.id, amount: transaction?.amount ?? null, path: path ?? tile.name, deltas, flows, strike, ownershipPaths, placed, pieces: Object.values(placed).flat() };
}

// DB를 거친 상태는 항목의 순서가 달라져 글자로 비교할 수 없다.
function sameValue(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => sameValue(a[key], b[key]));
}

// 공격으로 바뀐 칸과 무너진 건물, 화면에 띄울 결과를 정리한다.
function attackOutcome({ card, target }, before) {
  const changed = purchasable.filter(tile => !sameValue(before.estates[tile.id], estate(tile.id))).map(tile => tile.id);
  const fallen = {};
  if (["damage", "groupDamage"].includes(card)) {
    for (const id of changed) fallen[id] = before.estates[id].buildings.filter(item => !estate(id).buildings.includes(item));
  }
  const lost = Object.values(fallen).flat();
  const words = { swap: "도시가 바뀌었다!", liquidate: "은행에 팔렸다!", outage: "다음 통행료 면제!", fog: "다음 통행료 절반!", warning: "다음 통행료 절반!" };
  const word = words[card] ?? (lost.length ? `${lost.length === 1 ? withParticle(ITEMS[lost[0]], "이", "가") : "건물이"} 무너졌다!` : "공격 성공!");
  return { hits: changed.length ? changed : [target], fallen, word };
}

const EFFECT_SYMBOLS = { deed: "▤", strike: "↯", guard: "⬟" };

function effectAnchor(endpoint, kind) {
  if (endpoint.tile !== undefined) return board.querySelector(`[data-action="tile"][data-value="${endpoint.tile}"]`);
  if (endpoint.account === null) return board.querySelector("[data-effect-bank]");
  const index = endpoint.player ?? (current().account === endpoint.account
    ? playerIndex() : session.players.findIndex(player => player.account === endpoint.account));
  return document.querySelector(`[data-effect-player="${index}"]${kind === "cash" ? "" : " .who"}`);
}

const reducedMotion = () => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
// styles.css의 --h와 같은 값이다.
const unit = () => onPhone ? phoneUnit() : Math.max(5.5, Math.min(innerHeight / 100, innerWidth / 176));

function effectPoint(endpoint, kind, margin = 5) {
  const rect = effectAnchor(endpoint, kind)?.getBoundingClientRect();
  if (!rect?.width || !rect.height) return null;
  const side = margin * unit();
  return {
    x: Math.min(innerWidth - side, Math.max(side, rect.left + rect.width / 2)),
    y: Math.min(innerHeight - side, Math.max(side, rect.top + rect.height / 2)),
  };
}

function boardCenter() {
  const rect = board.querySelector(".center").getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

const between = (from, to, part) => ({ x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part });
const place = ({ x, y }, scale = 1, turn = 0) => `translate(${x}px,${y}px) scale(${scale}) rotate(${turn}deg)`;

function addEffect(style, html) {
  const node = document.createElement("div");
  node.className = `stage-item ${style}`;
  node.innerHTML = html;
  actionEffects.append(node);
  return node;
}

function animateEffect(node, frames, options) {
  const animation = node.animate(frames, { fill: "both", ...options });
  stage?.animations.push(animation);
  return animation;
}

const BILL_FACE = `<rect width="120" height="58" rx="4" fill="#e6f1d4" stroke="#2f6b4a" stroke-width="2.5"/><rect x="6" y="6" width="108" height="46" rx="2" fill="none" stroke="#6ea77f" stroke-width="1.4"/>
  <path d="M8 42q13-14 26 0t26 0 26 0 26 0M8 48q13-14 26 0t26 0 26 0 26 0" fill="none" stroke="#a9cfa6" stroke-width="1.3"/>
  <circle cx="60" cy="29" r="17" fill="#fdf6d8" stroke="#2f6b4a" stroke-width="2"/><g stroke="#2f6b4a" stroke-width="2.2" fill="none"><circle cx="60" cy="29" r="9"/><path d="M60 16v26M47 29h26M51 20l18 18M69 20l-18 18"/></g><circle cx="60" cy="29" r="3" fill="#e0a526"/>
  <g font-size="7.5" font-weight="900" letter-spacing="-.4" text-anchor="middle" fill="#2f6b4a"><text x="25" y="19">우리집</text><text x="25" y="28">세계일주</text></g><text x="96" y="25" font-size="13" font-weight="900" text-anchor="middle" fill="#2f6b4a">Ⓜ</text>`;
const billPack = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 8h120v64q0 4-4 4H4q-4 0-4-4z" fill="#c4d9ae" stroke="#2f6b4a" stroke-width="2.5"/><path d="M2 62h116M2 66h116M2 70h116" stroke="#6b9a72" stroke-width="1.5"/>${BILL_FACE}
  <path d="M78 0h17v76h-17z" fill="#f0b63a" stroke="#a86f12" stroke-width="1.6"/><path d="M81 0v76M92 0v76" stroke="#ffe39a" stroke-width="1.6"/></g>`;
const billArt = (width, box, body) => `<svg class="bills" style="width:calc(var(--h)*${width})" viewBox="0 0 ${box}">${body}</svg>`;
const BILLS = {
  note: width => billArt(width, "120 58", BILL_FACE),
  bundle: width => billArt(width, "120 78", billPack(0, 0)),
  pile: width => billArt(width, "270 190", [[0, 112], [142, 112], [72, 98], [16, 72], [136, 74], [76, 34]].map(([x, y]) => billPack(x, y)).join("")),
};
// 금액이 커질수록 낱장, 묶음, 여러 묶음, 더미로 바뀐다. half는 화면 끝에서 띄울 거리다.
const BILL_SIZES = [
  { art: "note", width: 13, label: 3.4, drop: 5.4, half: 8, arrive: 1200, spin: 13 },
  { art: "bundle", width: 16, label: 4, drop: 7, half: 9, arrive: 1250, spin: 5 },
  { art: "bundle", width: 18, label: 4.8, drop: 8, half: 10, arrive: 1400, spin: 4 },
  { art: "pile", width: 29, label: 6, drop: 11.5, half: 15.5, arrive: 1500, spin: 2 },
];
const billSize = amount => amount >= 1_000_000 ? 3 : amount >= 300_000 ? 2 : amount >= 100_000 ? 1 : 0;

// 판 가운데 쪽으로 휘어 날아가 모두가 보게 한다. 창이 열려 있을 때는 curve를 0으로 두어 글자를 덜 가린다. arrive는 도착할 때까지의 밀리초다.
function flyBills(html, start, end, { arrive, delay = 0, spin = 0, hold = arrive * .28, rest = 650, curve = 20 }) {
  const node = addEffect("stage-bills", html);
  const total = arrive + rest;
  const offset = time => Math.min(1, time / total);
  const middle = between(start, end, .5);
  const center = boardCenter();
  const reach = Math.hypot(center.x - middle.x, center.y - middle.y);
  const bend = reach ? Math.min(1, unit() * curve / reach) : 0;
  const frames = [
    { transform: place(start, .3), opacity: 0, offset: 0 },
    { transform: place(start, 1.15), opacity: 1, offset: offset(hold * .7) },
    { transform: place(start), opacity: 1, offset: offset(hold) },
  ];
  for (let step = 1; step <= 12; step += 1) {
    const time = step / 12;
    const eased = time < .5 ? 2 * time * time : 1 - (2 - 2 * time) ** 2 / 2;
    const lift = Math.sin(Math.PI * eased);
    const point = between(start, end, eased);
    point.x += (center.x - middle.x) * bend * lift;
    point.y += (center.y - middle.y) * bend * lift;
    frames.push({ transform: place(point, 1 + lift * .18, Math.sin(eased * Math.PI * 2) * spin), opacity: 1, offset: offset(hold + (arrive - hold) * time) });
  }
  frames.push({ transform: place(end, 1.15), opacity: 1, offset: offset(arrive + rest * .2) },
    { transform: place(end), opacity: 1, offset: offset(arrive + rest * .65) }, { transform: place(end, .6), opacity: 0, offset: 1 });
  animateEffect(node, frames, { duration: total, delay }).finished.then(() => node.remove(), () => {});
}

const billLabel = (amount, { label, drop }) => `<b style="top:calc(var(--h)*${drop});font-size:calc(var(--h)*${label})">${short(amount)}</b>`;

// 바로 다음 창이 열리는 행동의 효과다. 월급이나 구매 돈도 같은 지폐로 1초 안에 보여 준다.
function playActionFeedback(feedback) {
  if (!actionEffects || !feedback || reducedMotion()) return;
  feedback.flows.forEach((flow, index) => {
    const start = effectPoint(flow.from, flow.kind, 9);
    const end = effectPoint(flow.to, flow.kind, 9);
    if (!start || !end) return;
    const delay = Math.min(index, 4) * 170;
    if (flow.kind === "cash") {
      const size = BILL_SIZES[Math.min(1, billSize(flow.amount))];
      flyBills(BILLS[size.art](size.width * .8) + billLabel(flow.amount, { label: 3.2, drop: size.drop * .8 }), start, end, { arrive: 660, delay, spin: size.spin, hold: 130, rest: 380, curve: 0 });
      return;
    }
    const packet = document.createElement("span");
    packet.className = `action-packet action-packet--${flow.kind}`;
    packet.innerHTML = `<b>${EFFECT_SYMBOLS[flow.kind]}</b>${escapeText(flow.label)}`;
    packet.style.left = `${start.x}px`;
    packet.style.top = `${start.y}px`;
    packet.style.animationDelay = `${delay}ms`;
    packet.style.setProperty("--fly-x", `${end.x - start.x}px`);
    packet.style.setProperty("--fly-y", `${end.y - start.y}px`);
    const arc = Math.min(64, Math.hypot(end.x - start.x, end.y - start.y) * .16);
    packet.style.setProperty("--fly-arc", `${start.y + end.y < 112 ? arc : -arc}px`);
    const impact = document.createElement("span");
    impact.className = `action-impact action-impact--${flow.kind}`;
    impact.style.left = `${end.x}px`;
    impact.style.top = `${end.y}px`;
    impact.style.animationDelay = `${delay + 660}ms`;
    for (const node of [packet, impact]) {
      node.addEventListener("animationend", () => node.remove(), { once: true });
      actionEffects.append(node);
    }
  });
}

// 통행료, 인수, 공격은 끝까지 보여 준 뒤에 다음 창을 연다. 규칙 계산과 저장은 이미 끝났고,
// 그동안 화면에는 행동하기 전의 판과 잔액이 남아 있다.
const isStaged = (flow, feedback) => flow.kind === "cash" ? flow.from.account !== null && flow.to.account !== null
  : Boolean(feedback.strike) && ["strike", "guard"].includes(flow.kind);

function canStage(feedback) {
  return Boolean(actionEffects && feedback) && !reducedMotion() && feedback.flows.some(flow => isStaged(flow, feedback));
}

function startStage(feedback, before, reveal) {
  const flows = feedback.flows.filter(flow => isStaged(flow, feedback));
  feedback.flows = feedback.flows.filter(flow => !flows.includes(flow));
  actionEffects.replaceChildren();
  stage = { animations: [], timers: [], reveal, sound: null };
  board.classList.add("board--staging");
  const hint = addEffect("stage-hint", onPhone ? "화면을 누르면 넘어가요" : "Space 또는 클릭으로 넘기기");
  const center = board.querySelector(".center").getBoundingClientRect();
  animateEffect(hint, [{ opacity: 0 }, { opacity: .9 }], { duration: 300, delay: 300 });
  hint.style.transform = `translate(${center.left + center.width / 2}px,${center.bottom - unit() * 3}px) translate(-50%,-50%)`;
  try {
    later(feedback.strike ? stageStrike(feedback.strike) : stagePayment(flows, before), endStage);
  } catch (error) {
    // 효과를 그리지 못해도 게임은 이어 간다.
    console.error(error);
    endStage();
  }
}

const later = (after, callback) => stage.timers.push(setTimeout(callback, after));

// 도착하거나 부딪히는 순간에 소리를 낸다. 그 전에 넘기면 넘길 때 낸다.
function soundAt(after, name, detail) {
  const lead = 400;
  const play = () => {
    stage.sound = null;
    playSound(name, lead, detail);
  };
  stage.sound = play;
  later(after - lead, play);
}

function endStage() {
  if (!stage) return;
  const { animations, timers, reveal, sound } = stage;
  sound?.();
  timers.forEach(clearTimeout);
  stage = null;
  animations.forEach(animation => animation.cancel());
  actionEffects.replaceChildren();
  board.classList.remove("board--staging");
  // 넘기려고 누른 키가 새로 열린 창의 버튼까지 누르지 않게 한다.
  flipUntil = Math.max(flipUntil, performance.now() + 350);
  reveal();
}

function stageRing(point, color, delay = 0) {
  const ring = addEffect("stage-ring", "");
  ring.style.setProperty("--ring", color);
  animateEffect(ring, [{ transform: place(point, .3), opacity: 1 }, { transform: place(point, 1.7), opacity: 0 }], { duration: 550, delay, easing: "ease-out" });
}

function countCash(account, from, to, duration) {
  const owner = stage;
  const started = performance.now();
  const labels = session.players.flatMap((player, index) => player.account === account ? [...document.querySelectorAll(`[data-effect-player="${index}"] .cash`)] : []);
  for (const label of labels) {
    label.classList.add(to > from ? "cash--up" : "cash--down");
    animateEffect(label, [{ transform: "scale(1)" }, { transform: "scale(1.2)", offset: .3 }, { transform: "scale(1)" }], { duration: duration + 200 });
  }
  const tick = () => {
    if (stage !== owner) return;
    const part = Math.min(1, (performance.now() - started) / duration);
    const value = part === 1 ? to : Math.round((from + (to - from) * part) / 1000) * 1000;
    for (const label of labels) label.textContent = "short" in label.dataset ? short(value) : number.format(value);
    if (part < 1) requestAnimationFrame(tick);
  };
  tick();
}

function stagePayment(flows, before) {
  let length = 0;
  for (const { from, to, amount } of flows) {
    const level = billSize(amount);
    const size = BILL_SIZES[level];
    const start = effectPoint(from, "cash", size.half);
    const end = effectPoint(to, "cash", size.half);
    const h = unit();
    if (start && end) {
      const fly = (html, x, y, options) => flyBills(html, { x: start.x + x * h, y: start.y + y * h }, { x: end.x + x * h, y: end.y + y * h }, options);
      if (level === 0) fly(BILLS.note(12), -3, 2, { arrive: 1300, delay: 110, spin: -16 });
      if (level === 2) for (const index of [3, 2, 1]) fly(BILLS.bundle(14), (index - 2) * 3, index % 2 * 2, { arrive: 1340 + index * 110, delay: index * 90, spin: 7 - index * 4 });
      flyBills(BILLS[size.art](size.width) + billLabel(amount, size), start, end, size);
    }
    countCash(from.account, before.accounts[from.account].cash, session.accounts[from.account].cash, 650);
    later(size.arrive, () => {
      countCash(to.account, before.accounts[to.account].cash, session.accounts[to.account].cash, 550);
      if (!end) return;
      stageRing(end, "#ffd23e");
      const count = [0, 0, 10, 17][level];
      for (let index = 0; index < count; index += 1) {
        const angle = index / count * Math.PI * 2;
        const reach = (13 + Math.random() * 9) * h;
        const x = Math.min(innerWidth - 4 * h, Math.max(4 * h, end.x + Math.cos(angle) * reach));
        const y = end.y + Math.sin(angle) * reach * .8;
        const turn = angle * 60;
        const loose = addEffect("stage-bills", BILLS.note(7));
        actionEffects.prepend(loose);
        animateEffect(loose, [
          { transform: place(end, .4), opacity: 0 }, { transform: place({ x, y }, 1, turn), opacity: 1, offset: .45 },
          { transform: place({ x, y: y + 9 * h }, 1, turn + 90), opacity: 0 },
        ], { duration: 640, easing: "ease-out" });
      }
    });
    soundAt(size.arrive, level > 1 ? "jackpot" : "cash", level - 1);
    length = Math.max(length, size.arrive + 650);
  }
  return length;
}

const STRIKE_SYMBOLS = { outage: "🌙", fog: "🌫️", warning: "🚧", groupDamage: "🌀", damage: "🌪️", liquidate: "💰", swap: "🔄" };
const UMBRELLA = `<svg viewBox="0 0 120 110"><path d="M60 8v88q0 9 9 9t9-9" fill="none" stroke="#7a4a1a" stroke-width="6" stroke-linecap="round"/>
  <path d="M4 62Q10 8 60 8t56 54q-9-9-18 0-10-9-19 0-9-9-19 0-9-9-19 0-9-9-19 0-9-9-18 0z" fill="#2aa198" stroke="#fff" stroke-width="4"/><path d="M41 62Q42 22 60 8q18 14 19 54-9-9-19 0-9-9-19 0" fill="#7fe0d3"/></svg>`;

function stageWord(text, tile, style = "") {
  const node = addEffect("stage-word", `<b class="${style}">${text}</b>`);
  const center = boardCenter();
  const spot = between(tile, center, .34);
  const half = node.firstChild.offsetWidth / 2 + unit() * 2;
  spot.x = Math.min(innerWidth - half, Math.max(half, spot.x));
  animateEffect(node, [
    { transform: place({ x: spot.x, y: spot.y + 3 * unit() }, .4), opacity: 0 }, { transform: place(spot, 1.15), opacity: 1, offset: .25 },
    { transform: place(spot), opacity: 1 },
  ], { duration: 550 });
}

function strikeTile(id, fallen = []) {
  const square = effectAnchor({ tile: id });
  const point = effectPoint({ tile: id });
  const h = unit();
  stageRing(point, "#ff5a36");
  stageRing(point, "#ffd23e", 120);
  animateEffect(square, [0, -1, 1, -.8, .8, -.4, .4, 0].map(step => ({ transform: `translateX(${step * h}px)` })), { duration: 520 });
  animateEffect(square, [{ filter: "none" }, { filter: "brightness(1.3) sepia(1) saturate(6) hue-rotate(-40deg)", offset: .15 }, { filter: "none" }], { duration: 650 });
  for (const item of fallen) {
    const piece = square.querySelector(`.miniature--${MINIATURES[item]}`);
    if (piece) animateEffect(piece, [
      { transform: "none", opacity: 1 }, { transform: "translate(60%,-30%) rotate(35deg)", opacity: 1, offset: .4 }, { transform: "translate(220%,90%) rotate(130deg)", opacity: 0 },
    ], { duration: 800, delay: 120 });
  }
}

// aim은 막을지 묻기 전, hit은 물은 뒤, full은 물을 필요가 없을 때다.
function stageStrike({ card, target, step, guard, hits, fallen, word }) {
  const h = unit();
  const tile = effectPoint({ tile: target });
  const center = boardCenter();
  const attacker = effectPoint({ player: playerIndex() }, "cash", 9);
  const near = between(tile, center, Math.min(1, 9 * h / Math.hypot(center.x - tile.x, center.y - tile.y)));
  const node = addEffect("stage-card", `<div><b>${STRIKE_SYMBOLS[card]}</b>${cards[card][0]}</div>`);
  const shown = between(step === "hit" ? tile : attacker, center, step === "hit" ? .5 : .3);
  const end = guard || step === "aim" ? near : tile;
  const travel = step === "hit" ? 750 : 1050;
  animateEffect(node, [
    { transform: place(step === "hit" ? shown : attacker, .3), opacity: 0 }, { transform: place(shown, 1.35), opacity: 1, offset: .25 },
    { transform: place(shown, 1.3), opacity: 1, offset: .5 }, { transform: place(end, .75, 360), opacity: 1 },
  ], { duration: travel, easing: "ease-in" });
  if (step === "aim") {
    playSound("card");
    return travel + 200;
  }
  if (!guard) {
    soundAt(travel, "strike");
    later(travel, () => {
      node.remove();
      for (const id of hits) strikeTile(id, fallen[id]);
      stageWord(word, tile);
    });
    return travel + 1250;
  }
  const shield = addEffect("stage-guard", guard === "shield" ? UMBRELLA : `<div>${cards[guard][0]}</div>`);
  const spot = { x: tile.x, y: tile.y - 3 * h };
  animateEffect(shield, [
    { transform: place({ x: spot.x, y: spot.y + 5 * h }, .2), opacity: 0 }, { transform: place(spot, 1.15), opacity: 1, offset: .6 }, { transform: place(spot), opacity: 1 },
  ], { duration: 330, delay: travel - 350 });
  soundAt(travel, "guard");
  later(travel, () => {
    stageRing(near, "#7cf9df");
    animateEffect(node, [{ transform: place(near, .75, 360), opacity: 1 }, { transform: place(between(near, { x: center.x + 20 * h, y: center.y - 8 * h }, 1.1), .6, 1000), opacity: 0 }], { duration: 600, easing: "ease-out" });
    stageWord("막았다!", tile, "good");
  });
  return travel + 1050;
}

// 칸 위에 짧은 글자를 띄운다.
function popOver(tile, text, style = "") {
  const rect = effectAnchor({ tile })?.getBoundingClientRect();
  if (!rect || !actionEffects) return;
  const pop = document.createElement("span");
  pop.className = `pop ${style}`;
  pop.textContent = text;
  pop.style.left = `${rect.left + rect.width / 2}px`;
  pop.style.top = `${rect.top + rect.height / 2}px`;
  pop.addEventListener("animationend", () => pop.remove(), { once: true });
  actionEffects.append(pop);
}

// 말이 멈춘 칸이 나에게 어떤 곳인지 바로 알려 준다.
function showArrival(player) {
  if (!session || globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
  const pawn = session.players[player];
  const tile = tiles[pawn.pos];
  const owner = isProperty(tile) ? estate(tile.id).owner : null;
  const due = pendingToll();
  if (!isProperty(tile)) popOver(tile.id, tile.kind === "tax" ? "세금!" : tile.kind === "card" ? "포춘카드!" : `${tile.name}!`);
  else if (owner === null) popOver(tile.id, "빈 땅!", "pop--open");
  else if (owner === pawn.account) popOver(tile.id, session.team ? "우리 땅!" : "내 땅!", "pop--mine");
  else popOver(tile.id, due ? `통행료 ${short(due.amount)}` : "통행료!", "pop--toll");
  if (isProperty(tile) && owner !== null) playSound(owner === pawn.account ? "mine" : "trap", 80);
}

const COIN_REWARDS = [0, 400_000, 800_000, 1_600_000];
const COIN_SIDES = ["앞면", "뒷면"];

function atCoinGame() {
  return session?.phase === "land" && tiles[current().pos].kind === "bonus";
}

async function tossCoin(matched) {
  coinMotion = true;
  try {
    render();
    playSound("coin");
    await waitForAnimation(reducedMotion() ? 60 : 620);
    playSound(matched ? "success" : "failure");
  } finally {
    coinMotion = false;
  }
}

async function flipCoin(guess, outcome = Math.floor(Math.random() * 2)) {
  if (!atCoinGame() || coinMotion || sending || session.bonus >= 3 || session.coinResult?.matched === false || ![0, 1].includes(guess)) return;
  const matched = guess === outcome;
  const settle = () => {
    session.coinResult = { outcome, matched };
    session.bonus = matched ? session.bonus + 1 : 0;
  };
  if (!room) {
    await tossCoin(matched);
    mutate(settle);
    return;
  }
  // 방에서는 결과를 먼저 저장해, 새로고침해도 다시 던질 수 없게 한다.
  const before = session;
  session = structuredClone(before);
  settle();
  const after = session;
  session = before;
  if (!await throwInRoom({ action: "flipCoin", guess, outcome }, after)) return;
  clearScreen();
  await tossCoin(matched);
  session = after;
  render();
}

// 주사위와 동전은 효과를 보여 주기 전에 저장한다.
async function throwInRoom(action, after) {
  const { failed } = await shareAction(action, after);
  if (failed && room) {
    message = failed;
    render();
  }
  return Boolean(room) && !failed;
}

const ORDINALS = ["첫", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];
const accountColor = account => ((session ? session.team : config.mode === "team") ? TEAM_PIECES : PIECES)[account];
const tokenColor = index => accountColor(session ? session.players[index].account : config.mode === "team" ? Number(index > 1) : index);
const setupTeamName = team => config.teamNames[team].trim() || TEAM_NAMES[team];
const paint = (tile, owner = null) => {
  const { tile: ground, ink } = tilePalette(tile);
  return `--g:${ground};--gi:${ink};${owner === null ? "" : `--own:${accountColor(owner)};`}`;
};

function short(amount) {
  if (!amount) return "0";
  if (amount % 1000) return number.format(amount);
  const large = Math.floor(amount / 10_000);
  const rest = amount % 10_000 / 1000;
  return (large ? number.format(large) + "만" : "") + (rest ? rest + "천" : "");
}

function withParticle(word, closed, open) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const final = code >= 0 && code < 11_172 ? code % 28 : 0;
  return word + (final && !(closed === "으로" && final === 8) ? closed : open);
}

function pieceRow(kinds, placed = []) {
  return `<span class="pieces">${kinds.map(kind => placed.includes(kind)
    ? `<span class="drop ${kind === "landmark" ? "drop--landmark" : ""}" style="--order:${placed.indexOf(kind)}">${miniature(kind)}</span>` : miniature(kind)).join("")}</span>`;
}

function pawnIcon(index, name, state = "", extra = "") {
  return `<span class="face ${state}" style="--c:${tokenColor(index)}" data-pawn="${index}" ${name ? `title="${escapeText(name)}"` : ""} aria-hidden="true">
    <img src="${PORTRAITS[index]}" alt="" width="256" height="256" draggable="false"><b>${index + 1}</b>${extra}</span>`;
}

function ownerChip(owner) {
  return `<span class="chip">${session.team ? [...seat(owner).name][0] : owner + 1}</span>`;
}

function tilePalette(tile) {
  return tile.kind === "city" ? GROUPS[tile.group] : TOURIST_PALETTE[tile.kind] ?? { tile: "#dfe6e9", ink: "#14303f" };
}

function pendingToll() {
  const debt = session?.debt;
  if (session?.phase !== "pay" || debt?.after !== "offer" || diceMotion) return null;
  const tile = tiles[current().pos];
  return { tile, owner: debt.to, amount: debt.amount };
}

// 산 뒤나 지은 뒤에 받을 통행료를 미리 계산하고 원래 상태로 되돌린다.
function projectedToll(tile, items) {
  const property = estate(tile.id);
  const before = { ...property };
  Object.assign(property, { owner: acting(), buildings: [...new Set([...property.buildings, ...items])], effect: null });
  if (before.owner === null) property.visits = 0;
  const amount = toll(tile);
  Object.assign(property, before);
  return amount;
}

function buildNote(tile, item, permitted) {
  const existing = estate(tile.id).buildings;
  if (item === 0) return estate(tile.id).owner === null ? "땅은 기본" : "보유";
  if (existing.includes(item)) return "지어짐";
  if (permitted.includes(item)) return "";
  if (item < 4) return `${ORDINALS[item - 1]} 바퀴째부터`;
  return [1, 2, 3].every(other => existing.includes(other)) ? "네 바퀴째부터" : "세 건물 완성 후";
}

const LOCK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#4e564d" stroke-width="3"/><rect x="4" y="10.5" width="16" height="11.5" rx="2.5" fill="#4e564d"/><circle cx="12" cy="16" r="1.9" fill="#e9ebe5"/></svg>';

// 땅에 건물을 눌러 세우는 증서. 체크박스는 화면에서 숨기고 키보드와 화면 낭독기용으로 남긴다.
function buildSheet(tile, title, permitted) {
  const { buildings, owner } = estate(tile.id);
  const buying = owner === null;
  const prices = session.deeds[tile.id];
  const spent = [...(buying ? [0] : []), ...buildDraft].reduce((sum, item) => sum + prices.costs[item], 0);
  const on = item => item === 0 || buildings.includes(item) || buildDraft.includes(item) ? ' class="on"' : "";
  const head = ITEMS.map((label, item) => {
    const cost = short(prices.costs[item]);
    const chosen = buildDraft.includes(item);
    const state = !buying && (item === 0 || buildings.includes(item)) ? "have" : chosen || item === 0 ? "set"
      : !permitted.includes(item) ? "lock" : spent + prices.costs[item] > funds() ? "poor" : "open";
    const pressable = chosen || state === "open";
    const tag = pressable ? "label" : "div";
    const note = { have: item ? "지어짐" : "보유", set: cost, lock: buildNote(tile, item, permitted) }[state] ?? `+${cost}`;
    return `<th scope="col"${on(item)}><${tag} class="plot plot--${state} ${risingItem === item ? "plot--rise" : ""}">
      ${pressable ? `<input type="checkbox" data-building value="${item}" ${chosen ? "checked" : ""} aria-label="${label} ${cost}">` : ""}
      <span class="lot">${miniature(MINIATURES[item])}${state === "lock" ? LOCK_ICON : ""}</span><b>${label}</b><em>${note}</em></${tag}></th>`;
  }).join("");
  const row = (label, values, style = "") => `<tr${style}><th scope="row">${label}</th>${values.map((value, item) =>
    `<td${on(item)}>${value === null ? "인수 불가" : short(value)}</td>`).join("")}</tr>`;
  return `<div class="sheet sheet--build" style="${paint(tile)}--own:${accountColor(acting())}">
    <b class="sheet-title">${pawnIcon(playerIndex())}<span>${title}</span><small>도시증서 · ${lapLabel()}</small></b>
    <table><thead><tr><td>건물을<br>눌러 지어요</td>${head}</tr></thead>
    <tbody>${row("통행료", prices.tolls, ' class="focus"')}${row("인수비용", prices.takeovers)}${row("매각비용", prices.sales)}</tbody></table></div>`;
}

// 고른 건물에 따라 받을 통행료가 어떻게 오르는지 보여 준다.
function draftTollLine(tile, idle) {
  const amount = short(projectedToll(tile, buildDraft));
  if (!buildDraft.length) return amountLine(idle, amount, "amount-line--earn");
  return amountLine(onPhone ? "받을 통행료" : "이렇게 지으면 받는 통행료",
    `<small>${short(projectedToll(tile, []))} →</small> <strong>${amount}</strong>`, "amount-line--earn");
}

// 실물 증서와 같은 행과 열로 보여 준다. permitted를 주면 건물을 고르는 창이고, 보기만 하는 단말에는 표만 보인다.
function deedSheet(tile, { title = "", permitted = null, focus = "tolls" } = {}) {
  const city = tile.kind === "city";
  if (city && permitted && !watching()) return buildSheet(tile, title, permitted);
  const property = session ? estate(tile.id) : null;
  const owner = property?.owner ?? null;
  const columns = city ? ITEMS : TOURIST_LEVELS.slice(1);
  const icons = city ? MINIATURES : ["flag", "parasol", "bungalow"];
  const marked = owner === null ? (permitted ? [0] : [])
    : city ? [0, ...property.buildings] : [level(tile) - 1];
  const on = index => marked.includes(index) ? ' class="on"' : "";
  const head = columns.map((label, index) => {
    const open = permitted?.includes(index);
    const note = permitted ? buildNote(tile, index, permitted) : "";
    return `<th scope="col"${on(index)}><div class="${permitted && !open && !marked.includes(index) ? "locked" : ""}">${miniature(icons[index])}<span>${label}</span>${note ? `<small>${note}</small>` : ""}</div></th>`;
  }).join("");
  const row = (label, values, key) => `<tr class="${key === focus ? "focus" : ""}"><th scope="row">${label}</th>${values.map((value, index) =>
    `<td${on(index)}>${value === null ? "인수 불가" : short(value)}</td>`).join("")}</tr>`;
  const wide = (label, value) => `<tr><th scope="row">${label}</th><td colspan="3">${value}</td></tr>`;
  const prices = city ? session?.deeds[tile.id] ?? deed(tile.name) : null;
  const body = city
    ? row("건설비용", prices.costs, "costs") + row("통행료", prices.tolls, "tolls") + row("인수비용", prices.takeovers, "takeovers") + row("매각비용", prices.sales, "sales")
    : wide("건설비용", short(TOURIST_PRICE)) + row("통행료", TOURIST_TOLLS.slice(1), "tolls") + wide("인수비용", "인수 불가") + wide("매각비용", short(TOURIST_RESALE));
  const kind = { city: "도시증서", island: "섬 관광지 증서", beach: "해변 관광지 증서" }[tile.kind];
  const band = title ? `<b class="sheet-title">${pawnIcon(playerIndex())}<span>${title}</span><small>${kind} · ${lapLabel()}</small></b>`
    : `<b>${tile.name}<small>${kind}</small></b>`;
  return `<div class="sheet" style="${paint(tile)}--own:${accountColor(owner ?? (session ? acting() : 0))}">${band}
    <table><thead><tr><td></td>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function lapLabel(player = playerIndex()) {
  const { laps } = session.players[player];
  return `${ORDINALS[laps] ?? laps + 1} 번째 바퀴`;
}

function windowHead(title, player = playerIndex()) {
  return `<header>${pawnIcon(player)}<h2>${title}</h2><p>${session.team ? escapeText(seat(session.players[player].account).name) + " · " : ""}${lapLabel(player)}</p></header>`;
}

function amountLine(label, value, style = "") {
  return `<div class="amount-line ${style}"><span>${label}</span><b>${value}</b></div>`;
}

// 잔액은 차례인 사람이 정할 때 보는 값이라, 보기만 하는 단말에는 넣지 않는다.
function balanceLines(cost = null) {
  if (watching()) return "";
  const rest = funds() - cost;
  return amountLine(session.team ? "우리 팀 잔액" : "내 잔액", number.format(funds()))
    + (cost === null ? "" : rest < 0 ? amountLine("부족한 돈", short(-rest), "amount-line--short") : amountLine("확정하면", number.format(rest)));
}

function windowFoot(left, right) {
  return `<div class="foot"><div>${left}</div><div class="col">${right}</div></div>`;
}

// 잔액과 버튼이 있는 창 아래쪽. 보기만 하는 단말에는 넣지 않는다.
function choiceFoot(left, right) {
  return watching() ? "" : windowFoot(left, right);
}

function deedWindow(tile) {
  const close = button("닫기", "closeDeed", "", "primary");
  if (!isProperty(tile)) {
    return { style: "plain", body: `<h2>${tile.name}</h2><p>${KIND[tile.kind][1]}</p>${close}` };
  }
  const owner = session ? estate(tile.id).owner : null;
  const events = cityEvents(tile.id).map(event => event.detail).join(" · ");
  const left = owner === null ? amountLine("아직 주인이 없는 땅이에요", "") + (events ? `<p>${events}</p>` : "")
    : amountLine(`${escapeText(seat(owner).name)} 땅 · 지금 통행료`, short(toll(tile)))
      + `<p>${tollLines(tile).map(line => `${line.label} ${short(line.amount)}`).join(" + ")}${tollFactors(tile).map(({ label, factor }) => ` · ${label} ${factorText(factor)}`).join("")}</p>`;
  return { style: "deed-window", body: deedSheet(tile) + windowFoot(left, close) };
}

function factorText(factor) {
  return factor === 0 ? "면제" : factor === 0.5 ? "×½" : `×${factor}`;
}

// 지금 쓸 수 있는 보관 카드를 창 안의 큰 버튼으로 보여 준다.
function heldOffer() {
  const account = acting();
  const action = heldAction(account);
  if (!action) return "";
  const { held } = seat(account);
  const effect = action === "boost" ? `월급 ${short(SALARY * 2)} 받기` : action === "escape" ? "무인도에서 바로 나오기"
    : held === "free" ? "통행료 없이 지나가기" : `절반인 ${short(Math.floor(session.debt.amount / 2))}만 내기`;
  const choose = ["pay", "salary"].includes(session.phase) ? `<p class="choose">${onPhone ? "" : "화살표나 마우스로 "}하나를 골라 주세요</p>` : "";
  return `${choose}<button type="button" class="card-offer" data-action="useFortune" data-value="${account}"><i aria-hidden="true">◆</i><span><small>${session.team ? "우리 팀" : "내"} 보관 카드 · ${cards[held][0]}</small>${effect}</span></button>`;
}

// 누가 누구에게 얼마를 내는지 말과 이름으로 보여 준다. 팀전에서는 받는 팀의 말을 모두 놓는다.
function tollRoute(due) {
  const owners = session.players.flatMap((player, index) => player.account === due.owner ? [index] : []);
  const side = (pawns, name, verb) => `<div class="party"><span>${pawns.map(index => pawnIcon(index)).join("")}</span><b>${escapeText(name)}</b><small>${verb}</small></div>`;
  return `<div class="route">${side([playerIndex()], current().name, "내요")}
    <span class="flow">${due.amount ? short(due.amount) : "0원"}<i aria-hidden="true">→</i></span>${side(owners, seat(due.owner).name, "받아요")}</div>`;
}

// 통행료만 내고 끝나는 땅은 인수 창이 왜 나오지 않는지 미리 알린다.
function takeoverLimit(tile) {
  if (session.allowTakeover === false) return "";
  const reason = tile.kind !== "city" ? "관광지는" : estate(tile.id).buildings.includes(4) ? "랜드마크가 있는 도시는" : "";
  return reason && `<p class="takeover-limit">${reason} 인수할 수 없어요</p>`;
}

function tollWindow(due) {
  const factors = tollFactors(due.tile, session.debt.card);
  return { style: "two", body: `${windowHead(`<span>${escapeText(current().name)}</span> · ${due.tile.name} 도착`)}
    <div class="col">${tollRoute(due)}<div class="bill">${tollLines(due.tile).map(line => `<div><span>${line.label}</span><span>${short(line.amount)}</span></div>`).join("")}
      ${factors.map(({ label, factor }) => `<div class="${factor < 1 ? "off" : "times"}"><span>${label}</span><span>${factorText(factor)}</span></div>`).join("")}
      <div class="sum sum--${tollTier(due.amount)}"><span>${["통행료", "큰 통행료!", "엄청난 통행료!"][tollTier(due.amount)]}</span><span>${short(due.amount)}</span></div></div></div>
    <div class="col">
      <div>${balanceLines(due.amount)}</div>
      ${heldOffer()}${button(due.amount ? `${short(due.amount)} 내기` : "0원 확인", "pay", "", heldAction(acting()) ? "even" : "primary")}
      ${button(`${due.tile.name} 증서 보기`, "deed", due.tile.id)}${takeoverLimit(due.tile)}</div>` };
}

function payWindow(due) {
  const debt = session.debt;
  if (funds() >= debt.amount) {
    if (due) return tollWindow(due);
    return { style: "plain", body: `${windowHead("세금을 내요")}<div class="bill"><div class="sum"><span>${escapeText(debt.label)}</span><span>${short(debt.amount)}</span></div></div>
      <div>${balanceLines(debt.amount)}</div>${button(`${short(debt.amount)} 내기`, "pay", "", "primary")}` };
  }
  const available = sellable();
  const name = due ? `${due.tile.name} 통행료` : "세금";
  return { style: "picker", body: `${windowHead(`${name} ${withParticle(short(debt.amount), "이", "가")} 부족해요`)}
    ${available.length ? `<p>은행에 팔 도시를 고르세요. 누르면 바로 팔립니다.</p><div class="pick-grid">${available.map(tile =>
      pickCard(tile, "sell", `팔면 ${short(saleValue(tile))}`)).join("")}</div>` : "<p>팔 수 있는 도시가 없어요. 남은 잔액을 내고 게임에서 빠집니다.</p>"}
    ${choiceFoot(balanceLines(debt.amount), `${heldOffer()}${available.length ? "" : button("잔액 내고 파산", "bankrupt", "", "danger")}
      ${due ? button(`${due.tile.name} 증서 보기`, "deed", due.tile.id) : ""}`)}` };
}

function pickCard(tile, action, caption, pressed = null) {
  const owner = estate(tile.id)?.owner ?? null;
  return `<button type="button" class="pick" data-action="${action}" data-value="${tile.id}" ${pressed === null ? "" : `aria-pressed="${pressed}"`} style="${paint(tile, owner)}">
    <b>${owner === null ? "" : ownerChip(owner)}${tile.name}</b>${owner === null ? "" : pieceRow(development(tile, estate(tile.id)).pieces)}<span>${caption}</span></button>`;
}

// 해변은 도착하면서 단계가 오르므로 도착한 뒤의 통행료를 계산한다.
function arrivalToll(tile) {
  const property = estate(tile.id);
  const visit = tile.kind === "beach" ? 1 : 0;
  property.visits += visit;
  const amount = toll(tile);
  property.visits -= visit;
  return amount;
}

// 세계여행에서는 내 땅, 같은 색의 빈 땅, 내거나 받을 돈을 구분한다. 순위는 매기지 않는다.
function travelCard(tile, pressed) {
  const property = isProperty(tile) ? estate(tile.id) : null;
  const owner = property?.owner ?? null;
  const mine = owner === acting();
  const { label, cities } = DEED_GROUPS.find(({ cities }) => cities.includes(tile)) ?? { cities: [] };
  const held = cities.filter(other => estate(other.id).owner === acting()).length;
  const match = property && owner === null && held > 0;
  const events = cityEvents(tile.id).map(({ color, label }) => `<span class="badge badge--${color}">${label.replace(" ", "")}</span>`).join("");
  const body = !property ? `<span>${KIND[tile.kind][1]}</span>`
    : owner === null ? `<span>사는 값 ${short(tile.kind === "city" ? session.deeds[tile.id].costs[0] : TOURIST_PRICE)}</span><span class="earn">받을 돈 ${short(projectedToll(tile, []))}</span>`
      : `${pieceRow(development(tile, property).pieces)}${mine ? `<span class="earn">받을 돈 ${short(arrivalToll(tile))}</span>` : `<span class="due">낼 돈 ${short(arrivalToll(tile))}</span>`}`;
  const mark = mine ? `<em>${session.team ? "팀 땅" : "내 땅"}</em>` : match ? `<em title="${label}">${held}/${cities.length}</em>` : owner === null ? "" : ownerChip(owner);
  return `<button type="button" class="pick ${mine ? "pick--mine" : match ? "pick--match" : ""}" data-action="pickCity" data-value="${tile.id}" aria-pressed="${pressed}" style="${paint(tile, owner)}">
    <b>${mark}${tile.name}</b><span class="pick-body">${body}${events ? `<span class="badges">${events}</span>` : ""}</span></button>`;
}

// 휴대폰의 판에 붙이는 표시: 세계여행은 내 땅, 같은 색 빈 땅, 낼 돈을, 다른 고르기는 지금 통행료를 보여 준다.
function pickTag(tile) {
  if (!isProperty(tile)) return "";
  const { owner } = estate(tile.id);
  let [kind, text] = ["", owner === null ? "" : short(toll(tile))];
  if (session.phase === "travel") {
    const { cities } = DEED_GROUPS.find(({ cities }) => cities.includes(tile));
    const held = cities.filter(other => estate(other.id).owner === acting()).length;
    if (owner === null) [kind, text] = ["match", held ? `빈 땅 ${held}/${cities.length}` : ""];
    else [kind, text] = owner === acting() ? ["mine", session.team ? "팀 땅" : "내 땅"] : ["due", `낼 ${short(arrivalToll(tile))}`];
  }
  return text && `<span class="tile-attack tile-goal tile-now tile-tag tile-tag--${kind}">${text}</span>`;
}

function cityPicker(slots, active) {
  const tabs = slots.length > 1 ? `<div class="pick-tabs">${slots.map(slot => {
    const picked = pickedCity(slot.key, slots);
    return button(picked ? `${slot.label} · ${picked.name}` : slot.label, "pickSlot", slot.key, slot === active ? "chosen" : "");
  }).join("")}</div>` : "";
  // 휴대폰에서는 판의 칸을 직접 누르고, 창에는 고른 칸만 보여 준다.
  if (onPhone) {
    const picked = pickedCity(active.key, slots);
    if (!picked) return `${tabs}<p class="pick-guide">판에서 밝은 칸을 눌러 고르세요</p>`;
    const owner = estate(picked.id)?.owner ?? null;
    const card = session.phase === "travel" ? travelCard(picked, true)
      : pickCard(picked, "pickCity", owner !== null ? `통행료 ${short(toll(picked))}` : isProperty(picked) ? "빈 땅" : KIND[picked.kind][1], true);
    return `${tabs}<div class="picked-city" inert>${card}</div>`;
  }
  return `${tabs}<div class="pick-grid ${active.choices.length > 18 ? "pick-grid--many" : ""}">${active.choices.map(tile => {
    if (session.phase === "travel") return travelCard(tile, session.cityPicks?.[active.key] === tile.id);
    const owner = estate(tile.id)?.owner ?? null;
    const caption = owner !== null ? `통행료 ${short(toll(tile))}` : isProperty(tile) ? "빈 땅" : KIND[tile.kind][1];
    return pickCard(tile, "pickCity", caption, session.cityPicks?.[active.key] === tile.id);
  }).join("")}</div>`;
}

function pickWindow(title, hint, confirm, extra = "") {
  const slots = citySlots();
  return { style: "picker", body: `<h2>${title}</h2>${extra}${cityPicker(slots, activeCitySlot(slots))}
    <div class="confirm"><p>${hint}</p>${confirm}</div>` };
}

// 마주 보는 면의 합이 7인 정육면체에서 해당 눈을 윗면으로 돌리는 각도 [가로축, 세로축].
const DIE_TURNS = { 1: [90, 0], 2: [0, 0], 3: [90, -90], 4: [90, 90], 5: [180, 0], 6: [90, 180] };

function diceFaces(faces) {
  const pips = side => DICE_PIPS[side].map(pip => `<i style="grid-area:${Math.ceil(pip / 3)}/${(pip - 1) % 3 + 1}"></i>`).join("");
  return (faces ?? [null, null]).map((face, index) => {
    const up = face ?? 1;
    const near = { 2: 1, 5: 6 }[up] ?? 5; // 윗면 아래로 보이는 앞면
    const [x, y] = DIE_TURNS[up];
    const sides = [1, 2, 3, 4, 5, 6].map(side =>
      `<span class="side side--${side}${side === up ? " side--up" : [near, 7 - near].includes(side) ? " side--near" : ""}">${face ? pips(side) : "<b>?</b>"}</span>`).join("");
    return `<span class="die die--${index + 1}"><span class="cube" style="--x:${x}deg;--y:${y}deg">${sides}</span></span>`;
  }).join("");
}

const JAIL_TURNS = 3;
const ISLAND = `<svg viewBox="0 0 200 130" aria-hidden="true">
  <circle cx="166" cy="26" r="15" fill="#ffe9a8"/>
  <path d="M0 96q12-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0v34H0z" fill="#2b9aa8"/>
  <path d="M28 108q14-34 72-34t72 34q-14 13-72 13t-72-13z" fill="#e9c988"/><path d="M42 100q18-24 58-24t58 24q-20-12-58-12t-58 12z" fill="#f8e2ab"/>
  <path d="M143 90q-9-28 4-54l5 2q-11 24-1 52z" fill="#8a5a32"/>
  <g fill="#2f9e57"><path d="M149 38q-26-16-40 5 20-8 40-5z"/><path d="M149 38q26-16 40 5-20-8-40-5z"/><path d="M149 38q-22 2-26 25 10-18 26-25z"/><path d="M149 38q22 2 26 25-10-18-26-25z"/><path d="M149 38q-10-22 6-31 0 18-6 31z"/></g>
  <circle cx="145" cy="42" r="4" fill="#7a4a26"/><circle cx="153" cy="43" r="4" fill="#7a4a26"/>
  <path class="wave" d="M-25 118q12-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0v14H-25z" fill="#1c7f92"/></svg>`;

// 무인도에 갇힌 말과 세 번의 기회를 그림으로 보여 준다. 지난 차례는 ✕, 이번 차례는 노란 원이다.
function jailScene(title, note, left, trying = false) {
  const player = playerIndex();
  const pawn = session.players[player];
  const past = JAIL_TURNS - left;
  const steps = Array.from({ length: JAIL_TURNS }, (_, index) => {
    const state = index < past ? "past" : trying && index === past ? "now" : "";
    return `<li class="${state}"><i>${state === "past" ? "✕" : index + 1}</i>${state === "now" ? "지금" : `${index + 1}번째`}</li>`;
  }).join("");
  return `<div class="jail-scene"><div><small>${session.team ? `${escapeText(seat(pawn.account).name)} · ` : ""}${escapeText(pawn.name)} · ${lapLabel(player)}</small><h2>${title}</h2><p>${note}</p>
    <ol>${steps}<li class="${left ? "" : "now"}"><i>⚑</i>자동 탈출</li></ol></div>
    <div class="island">${ISLAND}${pawnIcon(player)}</div></div>`;
}

const chancesLeft = left => left === 1 ? "이번이 <b>마지막 기회</b>예요" : `탈출 기회가 <b>${left}번</b> 남았어요`;

function motionWindow() {
  if (diceMotion.position !== null) {
    return { style: "moving", body: `${diceFaces(session.lastRoll)}<span>${diceMotion.distance ? `${diceMotion.step} / ${diceMotion.distance}칸` : "무인도로 이동"}</span>` };
  }
  const name = escapeText(current().name);
  if (diceMotion.jail) {
    const escaped = diceMotion.eyes[0] === diceMotion.eyes[1];
    const rolling = diceMotion.rolling;
    const title = rolling ? "더블 나와라!" : escaped ? "탈출 성공!" : "더블이 아니에요";
    return { style: "plain jail", body: `${jailScene(title, rolling ? chancesLeft(diceMotion.jail) : escaped ? "나온 눈만큼 섬을 떠나요" : "이번에는 나가지 못했어요", diceMotion.jail, true)}
      <div class="jail-roll"><div class="dice ${rolling ? "dice--rolling" : ""}" aria-hidden="true">${diceFaces(diceMotion.eyes)}</div>
      <p role="status">${rolling ? "두 주사위가<br><b>같으면 탈출!</b>" : `${diceMotion.eyes.join(" + ")}<br><b>${escaped ? "더블!" : "탈출 실패"}</b>`}</p></div>` };
  }
  if (diceMotion.rolling) {
    return { style: "plain", body: `${windowHead(`${name} 차례예요`)}<div class="dice dice--rolling" aria-hidden="true">${diceFaces(diceMotion.eyes)}</div><p class="dice-total" role="status">주사위가 굴러가고 있어요</p>` };
  }
  const [first, second] = session.lastRoll;
  return { style: "plain", body: `${windowHead(`${name} 차례예요`)}<div class="dice" aria-hidden="true">${diceFaces(session.lastRoll)}</div>
    <p class="dice-total" role="status">${first} + ${second} = <b>${first + second}</b>${first === second ? " · 더블!" : ""}</p>` };
}

// 차례인 사람의 돈과 땅을 주사위 창에서 바로 읽게 한다.
function turnSummary() {
  if (watching()) return "";
  const whose = session.team ? "우리 팀" : "내";
  return `<p class="turn-summary"><span>${whose} 돈 <b>${number.format(funds())}</b></span><span>${whose} 땅 <b>${purchasable.filter(tile => estate(tile.id).owner === acting()).length}곳</b></span></p>`;
}

function rollWindow() {
  const pawn = current();
  if (pawn.jail) {
    const poor = funds() < TAX;
    return { style: "plain jail", body: `${jailScene("무인도에 갇혔어요!", chancesLeft(pawn.jail), pawn.jail, true)}
      <div class="jail-roll"><div class="dice" aria-hidden="true">${diceFaces(null)}</div><p>두 주사위가<br><b>같으면 탈출!</b></p></div>
      ${heldOffer()}${button("주사위 굴려 탈출하기", "throwDice", "", "primary")}
      <div class="action-grid">${button(`보석금 ${short(TAX)} 내기`, "bail", "", "", poor, poor ? "잔액이 부족해요" : "바로 풀려나 주사위를 굴려요")}</div>` };
  }
  return { style: "plain", body: `${windowHead(`${escapeText(pawn.name)} 차례예요`)}${turnSummary()}
    <div class="dice" aria-hidden="true">${diceFaces(null)}</div>${heldOffer()}${button("주사위 굴리기", "throwDice", "", "primary")}` };
}

function buyWindow(tile) {
  const city = tile.kind === "city";
  const cost = city ? [0, ...buildDraft].reduce((sum, item) => sum + session.deeds[tile.id].costs[item], 0) : TOURIST_PRICE;
  return { style: "deed-window", body: `${deedSheet(tile, { title: `${withParticle(tile.name, "을", "를")} 살까요?`, permitted: city ? buildableItems(tile) : null })}
    ${choiceFoot(draftTollLine(tile, "사면 받는 통행료") + balanceLines(cost),
      button(`${short(cost)} 내고 사기`, "buy", tile.id, "primary", funds() < cost) + button("사지 않고 넘어가기", "skip"))}` };
}

function buildWindow(tile, immediate = false) {
  const cost = buildDraft.reduce((sum, item) => sum + session.deeds[tile.id].costs[item], 0);
  const affordable = buildableItems(tile, immediate).some(item => session.deeds[tile.id].costs[item] <= funds());
  return { style: "deed-window", body: `${deedSheet(tile, { title: `${tile.name}에 ${immediate ? "랜드마크를" : "더"} 지을까요?`, permitted: buildableItems(tile, immediate) })}
    ${choiceFoot(draftTollLine(tile, "지금 받는 통행료") + balanceLines(cost),
      button(buildDraft.length ? `${short(cost)} 내고 짓기` : affordable ? "지을 건물을 고르세요" : "지을 돈이 모자라요", "build", tile.id, "primary", !buildDraft.length || funds() < cost) + button("짓지 않고 넘어가기", "skip"))}` };
}

function offerWindow(tile) {
  if (!canTakeOver(tile)) return { style: "plain", body: `${windowHead("정산이 끝났어요")}${button("처리 완료", "skip", "", "primary")}` };
  const cost = sumDeed(tile.id, "takeovers");
  return { style: "deed-window", body: `${deedSheet(tile, { title: `${withParticle(tile.name, "을", "를")} 인수할까요?`, focus: "takeovers" })}
    ${choiceFoot(amountLine("인수하면 받는 통행료", short(projectedToll(tile, [])), "amount-line--earn") + balanceLines(cost),
      button(`${short(cost)} 내고 인수`, "take", tile.id, "even", funds() < cost) + button("인수하지 않기", "skip", "", "even"))}` };
}

function coinWindow() {
  const result = session.coinResult;
  const lost = result?.matched === false;
  const count = session.bonus;
  const title = coinMotion ? "동전이 뒤집히고 있어요" : lost ? `${COIN_SIDES[result.outcome]}이에요 · 도전 실패`
    : count ? `${COIN_SIDES[result.outcome]} · ${count}번 성공!` : "앞면일까요, 뒷면일까요?";
  const choosing = !coinMotion && !lost && count < 3;
  const coins = choosing ? COIN_SIDES.map((side, index) => `<button type="button" class="coin-choice" data-action="flipCoin" data-value="${index}">${side}</button>`).join("")
    : `<span class="coin ${coinMotion ? "coin--flipping" : result?.outcome ? "coin--tails" : ""}" aria-hidden="true"><span class="coin-face">앞면</span><span class="coin-face coin-tails">뒷면</span></span>`;
  const exit = coinMotion ? "" : count ? button(`${short(COIN_REWARDS[count])} 받고 ${count < 3 ? "멈추기" : "끝내기"}`, "bonusClaim", COIN_REWARDS[count], "primary")
    : button(lost ? "도전 마치기" : "하지 않고 넘어가기", "skip", "", lost ? "primary" : "");
  return { style: "plain", body: `${windowHead(title)}<div class="coins">${coins}</div>
    <div class="steps">${COIN_REWARDS.slice(1).map((reward, index) => `<span class="${count > index ? "on" : ""}">${index + 1}번 성공 ${short(reward)}</span>`).join("")}</div>
    <div class="coin-actions">${exit}</div>` };
}

function landWindow(tile) {
  if (isProperty(tile)) {
    if (estate(tile.id).owner === null) return buyWindow(tile);
    if (tile.kind === "city" && buildableItems(tile).length && session.moveSource !== "hostTour") return buildWindow(tile);
  }
  if (tile.kind === "bonus") return coinWindow();
  if (tile.kind === "card") {
    const backs = session.deck.length ? Array.from({ length: Math.min(3, session.deck.length) }, (_, index) =>
      `<button type="button" class="card-back" data-action="draw" data-value="${index}" aria-label="카드 ${index + 1}">◆<small>${index + 1}</small></button>`).join("") : "";
    const reuse = !backs && session.discard.length ? button("카드 다시 섞어 뽑기", "draw", -1, "primary") : "";
    return { style: "plain", body: `${windowHead("포춘카드를 한 장 고르세요")}<div class="card-backs">${backs}${reuse}</div>
      ${backs || reuse ? `<p>남은 카드 ${session.deck.length}장</p>` : button("처리 완료", "skip", "", "primary")}` };
  }
  if (tile.kind === "host" && hostableCities().length) {
    const picked = pickedCity();
    const multiplier = picked && session.host?.id === picked.id ? session.host.multiplier + 1 : 2;
    return pickWindow("축전을 열 도시를 고르세요", picked ? `${picked.name}의 통행료에 <b>×${multiplier}</b>` : "축전을 열면 그 도시의 통행료가 올라갑니다.",
      button("열지 않기", "skip") + button(`${short(TRAVEL_FEE)} 내고 열기`, "host", "", "primary", funds() < TRAVEL_FEE || !picked));
  }
  if (tile.kind === "travel") {
    return { style: "plain", body: `${windowHead("세계여행을 떠날까요?")}<p>지금 ${short(TRAVEL_FEE)}을 내면 다음 차례에 원하는 칸으로 갑니다.</p>
      <div>${balanceLines(TRAVEL_FEE)}</div>${button(`${short(TRAVEL_FEE)} 내고 예약`, "reserve", "", "primary", funds() < TRAVEL_FEE)}${button("떠나지 않기", "skip")}` };
  }
  if (tile.kind === "start" && buildableCities().length) {
    const picked = pickedCity();
    return pickWindow("출발지 도착! 건설할 도시를 고르세요", picked ? `${picked.name}에 건물을 지어요` : "출발 칸에 딱 멈추면 내 도시 한 곳에 건물을 지을 수 있어요.",
      button("짓지 않기", "skip") + button(picked ? `${withParticle(picked.name, "으로", "로")} 정하기` : "도시를 고르세요", "chooseBuild", "", "primary", !picked));
  }
  return { style: "plain", body: `${windowHead(tile.name)}${button("처리 완료", "skip", "", "primary")}` };
}

function heldAction(account) {
  const card = seat(account)?.held;
  const phase = session.phase;
  if (!card || diceMotion) return null;
  if (phase === "defend" && session.attack?.owner === account) {
    return ["free", "shield"].includes(card) ? "block" : null;
  }
  if (account !== acting()) return null;
  if (phase === "salary" && card === "boost") return "boost";
  if (phase === "roll" && current().jail && card === "escape") return "escape";
  if (["free", "half"].includes(card) && phase === "pay" &&
      session.debt?.after === "offer" && session.debt.from === account) return "tollCard";
  return null;
}

function heldButton(account, style = "") {
  const action = heldAction(account);
  if (!action || !canAct()) return "";
  const label = action === "block" ? "이 카드로 막기" : "이 카드 쓰기";
  return button(label, "useFortune", account, style);
}

function activateHeld(account) {
  const action = heldAction(account);
  if (!action) throw new Error("지금은 이 카드를 사용할 수 없습니다.");
  actions[action](current().pos);
}

function fortuneFace(cardId) {
  const [title, instructions, type] = cards[cardId];
  const style = type === "공격" ? "attack" : type === "보관" ? "hold" : "command";
  return `<div class="fortune fortune--${style}"><small>${type} 카드</small><strong>${title}</strong><p>${instructions}</p></div>`;
}

function drawnFace() {
  const { id, offset, turning } = drawnCard;
  return turning ? `<div class="flip" style="--offset:${offset}"><div class="flip-card">${fortuneFace(id)}<span class="flip-back" aria-hidden="true">◆</span></div></div>` : fortuneFace(id);
}

function drawnWindow() {
  return { style: "plain", body: `${windowHead("포춘카드")}${drawnFace()}${button(session.phase === "cardTarget" ? "도시 고르기" : "확인", "readCard", "", "primary")}` };
}

function openFortune(account) {
  const cardId = seat(account)?.held;
  if (!cardId) return;
  showDialog(`<div class="dialog-head"><h2>${escapeText(seat(account).name)} · 보관 카드</h2>${button("닫기", "close")}</div>
    ${fortuneFace(cardId)}<div class="action-grid">${heldButton(account, "primary")}</div>`);
}

function cardWindow() {
  const id = session.card;
  const [title, instructions, type] = cards[id];
  if (session.phase === "card") {
    const held = seat(acting()).held;
    const destination = fortuneDestination(id);
    const label = destination ? `${withParticle(tiles[destination[0]].name, "으로", "로")} 이동`
      : type === "보관" ? (held ? `${cards[held][0]} 대신 보관` : "이 카드 보관") : "장려금 받기";
    return { style: "plain", body: `${windowHead("포춘카드")}${drawnCard ? drawnFace() : fortuneFace(id)}${button(label, "resolve", "", "primary")}
      ${type === "보관" ? button(held ? `${cards[held][0]} 그대로 두기` : "카드 반납", "discard") : ""}` };
  }
  if (session.phase === "defend") {
    const { target, owner } = session.attack;
    const defender = session.players.findIndex(player => player.account === owner);
    return { style: "plain", body: `${windowHead(`${escapeText(seat(owner).name)}, 막을까요?`, defender)}${fortuneFace(id)}
      <p>공격받는 도시 <b>${tiles[target].name}</b> · 보관 카드 <b>${cards[seat(owner).held][0]}</b></p>${heldButton(owner, "primary")}${button("막지 않기", "unblocked")}` };
  }
  const slots = citySlots();
  if (!activeCitySlot(slots)) return { style: "plain", body: `${windowHead(title)}<p>고를 수 있는 도시가 없습니다.</p>${button("카드 반납", "noTarget", "", "primary")}` };
  const picked = pickedCity("target", slots);
  const ready = slots.every(slot => pickedCity(slot.key, slots));
  const recipient = session.giftRecipient ?? otherAccounts()[0];
  const extra = id === "give" ? `<div class="pick-tabs"><span>받을 상대</span>${otherAccounts().map(index =>
    button(seat(index).name, "giftRecipient", index, index === recipient ? "chosen" : "")).join("")}</div>` : "";
  let hint = instructions;
  if (picked && (id === "fog" || id === "outage") && !estate(picked.id).effect) {
    hint = `${picked.name}의 다음 방문 통행료 ${short(toll(picked))} → <b>${id === "fog" ? short(Math.floor(toll(picked) / 2)) : "면제"}</b>`;
  }
  const label = !ready ? "도시를 고르세요" : id === "organize" ? `${short(TRAVEL_FEE)} 내고 열기` : id === "swap" ? "두 도시 바꾸기" : id === "give" ? `${picked.name} 넘기기` : `${picked.name}에 쓰기`;
  return pickWindow(`${title} · 도시를 고르세요`, hint, button(label, "attack", "", "primary", !ready || (id === "organize" && funds() < TRAVEL_FEE)), extra);
}

function receipt() {
  if (!actionFeedback) return "";
  const { kind, label, amount, sign, path, ownershipPaths } = actionFeedback;
  return `<div class="receipt receipt--${kind}"><b>${label}</b>${amount === null ? "" : `<b>${amount && sign ? sign : ""}${short(amount)}</b>`}
    <small>${[path, ...ownershipPaths].map(escapeText).join(" · ")}</small></div>`;
}

function turnWindow(due) {
  if (deedView !== null) return deedWindow(tiles[deedView]);
  if (!session) return renderLobby();
  if (diceMotion) return motionWindow();
  if (drawnCard?.waiting && session.phase !== "won") return drawnWindow();
  const { phase } = session;
  const tile = tiles[current().pos];
  if (phase === "roll") return rollWindow();
  if (phase === "land") return landWindow(tile);
  if (phase === "pay") return payWindow(due);
  if (phase === "offer") return offerWindow(tile);
  if (phase === "upgrade") return buildWindow(tile, true);
  if (phase === "buildAt") return buildWindow(tiles[session.selected]);
  if (["card", "cardTarget", "defend"].includes(phase)) return cardWindow();
  if (phase === "move") {
    const target = tiles[session.target];
    return { style: "plain", body: `${windowHead(`${withParticle(target.name, "으로", "로")} 이동해요`)}${button("말 옮기기", "move", target.id, "primary")}` };
  }
  if (phase === "travel") {
    const picked = pickedCity();
    return pickWindow(`${escapeText(current().name)} · 어디로 떠날까요?`, picked ? `도착할 칸 <b>${picked.name}</b>` : onPhone ? "출발지를 지나면 월급을 받습니다." : '<span class="match-key"></span> 내 땅과 같은 색의 빈 땅(가진 수/전체) · 출발지를 지나면 월급을 받습니다.',
      button(picked ? `${withParticle(picked.name, "으로", "로")} 떠나기` : "칸을 고르세요", "travelMove", "", "primary", !picked));
  }
  if (phase === "salary") {
    return { style: "plain", body: `${windowHead("월급을 받아요")}<p>출발지를 지나 한 바퀴를 돌았습니다.</p><div>${balanceLines()}</div>${heldOffer()}${button(`월급 ${short(SALARY)} 받기`, "salary", "", heldAction(acting()) ? "even" : "primary")}` };
  }
  if (phase === "won") {
    const wealth = session.winners.some(([, reason]) => byWealth(reason));
    const first = standings().filter(({ alive, rank }) => alive && rank === 1);
    const heading = !wealth ? session.winners.map(([name, reason]) => `<h2>${escapeText(name)} 승리!</h2><p>${reason}</p>`).join("")
      : first.length > 1 ? `<h2>공동 승리!</h2><p><b>${first.map(({ name }) => escapeText(name)).join(" · ")}</b></p>` : `<h2>${escapeText(first[0].name)} 승리!</h2>`;
    const leftRoom = room?.seats.some(({ taken }) => !taken);
    return { style: "plain winner", body: `<p>${session.timeExpired ? "제한 시간이 끝났어요" : "게임이 끝났어요"}</p>
      ${heading}${wealth ? standingsTable() : ""}${!room ? button("새 게임 하기", "askReset", "", "primary") : leftRoom ? `<p>나간 사람이 있어 이 방에서는 새 게임을 시작할 수 없어요.</p>${button("처음 화면으로", "leaveRoom")}`
        : room.isHost ? `<div class="r-two">${button("같은 사람들과 새 게임", "startRoom", "", "primary")}${button("처음 화면으로", "leaveRoom")}</div>` : button("처음 화면으로", "leaveRoom")}` };
  }
  // 주사위 전에 풀려난 말은 이 칸을 떠나므로, 여기서 마친 말은 갇혀 있거나 세 번을 모두 보낸 말이다.
  const { jail } = current();
  const stranded = tiles[current().pos].kind === "prison" && seat(acting()).alive;
  const head = !stranded ? windowHead(session.extra ? "더블! 한 번 더 굴릴 수 있어요" : "차례를 마쳤어요")
    : jailScene(jail === JAIL_TURNS ? "무인도에 도착했어요!" : jail ? "아직 무인도예요" : "이제 풀려나요!",
      jail === 1 ? "다음 차례가 <b>마지막 기회</b>예요" : jail ? `다음 차례부터 탈출 기회가 <b>${jail}번</b> 있어요` : "다음 차례에는 평소처럼 굴려요", jail);
  return { style: stranded ? "plain jail" : "plain", body: `${head}
    ${session.extra ? button("한 번 더 굴리기", "throwDice", "", "primary") : ""}${button(isFinalTurn() ? "결과 보기" : "다음 사람에게 넘기기", "next", "", session.extra ? "" : "primary")}` };
}

// "잔액"은 현금만 비교하던 때에 저장된 결과다.
const byWealth = reason => reason === "재산" || reason === "잔액";

// 재산이 같은 사람이 있을 때 순위를 가른 기준을 알려 준다.
function tieNote([first, second]) {
  if (!second?.alive || first.total !== second.total) return "";
  if (first.rank === second.rank) return "<p>재산, 땅과 건물 값, 도시 수가 모두 같아요.</p>";
  const name = escapeText(withParticle(first.name, "이", "가"));
  return first.estates !== second.estates ? `<p>재산이 같아서 땅과 건물 값이 큰 <b>${name}</b> 이겼어요.</p>`
    : `<p>재산과 땅·건물 값이 같아서 도시가 많은 <b>${name}</b> 이겼어요. (${first.cities}곳 · ${second.cities}곳)</p>`;
}

function standingsTable() {
  const table = standings();
  const rows = table.map(({ id, name, alive, rank, cash, estates, total }) => `<tr class="${alive && rank === 1 ? "first" : ""}" style="--own:${accountColor(id)}">
    <th scope="row">${alive ? `${rank}위` : "파산"}</th><td>${ownerChip(id)}${escapeText(name)}</td>
    <td>${short(cash)}</td><td>${short(estates)}</td><td>${short(total)}</td></tr>`).join("");
  return `<table class="standings"><thead><tr><td></td><td></td><th scope="col">현금</th><th scope="col">땅과 건물</th><th scope="col">합계</th></tr></thead><tbody>${rows}</tbody></table>${tieNote(table)}
    <p>땅값과 지은 건물의 건설비를 현금에 더했어요.</p>`;
}

function boardOccupants() {
  if (!session) return new Map();
  const byTile = new Map();
  for (const [index, player] of session.players.entries()) {
    if (!seat(player.account).alive) continue;
    const moving = diceMotion?.player === index && diceMotion.position != null;
    const location = moving ? diceMotion.position : player.pos;
    const occupants = byTile.get(location) ?? [];
    occupants.push({ index, name: player.name, moving });
    byTile.set(location, occupants);
  }
  return byTile;
}

const movingPawn = () => board.querySelector(`.pawns [data-pawn="${diceMotion.player}"]`);

// 말이 이전 칸에서 새 칸으로 뛴다. 말은 포물선으로, 그림자는 바닥을 따라 곧게 움직인다.
function hopPawn(start) {
  const pawn = movingPawn();
  if (!pawn || !start) return;
  const end = pawn.getBoundingClientRect();
  const x = start.left + start.width / 2 - end.left - end.width / 2;
  const y = start.top + start.height / 2 - end.top - end.height / 2;
  const height = Math.max(end.height * .75, Math.min(end.height * 2.2, Math.hypot(x, y) * .3));
  const shadow = document.createElement("span");
  shadow.className = "pawn-shadow";
  pawn.parentElement.append(shadow);

  const landing = .8;
  const flight = Array.from({ length: 17 }, (_, index) => {
    const time = index / 16;
    return { offset: time * landing, left: x * (1 - time), top: y * (1 - time), lift: 4 * time * (1 - time) };
  });
  // transform 대신 자리와 크기를 바꾼다. 별도 층으로 나뉘면 짧게 나타나는 그림자가 그려지지 않을 때가 있다.
  const ground = ({ left, top, lift }) => {
    const size = pawn.offsetWidth * (1 - .25 * lift);
    return {
      left: `${pawn.offsetLeft + left + (pawn.offsetWidth - size) / 2}px`,
      top: `${pawn.offsetTop + top + pawn.offsetHeight * .86 - size * .2}px`,
      width: `${size}px`,
      height: `${size * .4}px`,
    };
  };
  const options = { duration: HOP_TIME, fill: "both" };
  pawn.animate([
    ...flight.map(({ offset, left, top, lift }) => ({ offset, translate: `${left}px ${top - height * lift}px`, scale: 1 + .16 * lift })),
    { offset: .88, translate: "0 5%", scale: "1.09 .88" },
    { offset: 1, translate: "0 0", scale: 1 },
  ], options);
  shadow.animate([
    ...flight.map(step => ({ offset: step.offset, ...ground(step) })),
    { offset: 1, ...ground({ left: 0, top: 0, lift: 0 }) },
  ], options);
}

// 뛰는 말 위에 남은 칸 수를 띄운다.
function stepsLeft() {
  const left = diceMotion.distance - diceMotion.step;
  return left > 0 ? `<span class="pawn-steps">${left}</span>` : "";
}

function boardPawns(id, occupants) {
  const [row, col] = position(id);
  const side = (row === 1 ? "n" : row === 9 ? "s" : "") + (col === 1 ? "w" : col === 9 ? "e" : "");
  const active = session.phase === "won" ? -1 : playerIndex();
  return `<span class="pawns pawns--${side}" data-pawn-tile="${id}" aria-hidden="true" style="grid-area:${row}/${col}">${occupants.map(({ index, name, moving }) =>
    pawnIcon(index, name, `${index === active ? "face--turn" : ""} ${index === active && !side[1] && !diceMotion ? "face--tail" : ""} ${moving ? "face--hop" : ""}`, moving ? stepsLeft() : "")).join("")}</span>`;
}

function tileBody(tile, property, placed) {
  const site = buildDraft.length ? session?.phase === "buildAt" ? session.selected : current().pos : null;
  if (tile.id === site) {
    const planned = [...property.buildings, ...selectedBuildings()];
    return `<span class="line line--plan" style="--piece-color:${accountColor(acting())}">${pieceRow((planned.includes(4) ? [4] : planned).map(item => MINIATURES[item]))}</span>`;
  }
  const events = cityEvents(tile.id);
  const badge = ({ color, label }, tight) => `<span class="badge badge--${color}">${tight ? label.replace(" ", "") : label}</span>`;
  const boosts = events.filter(event => ["festival", "host"].includes(event.color));
  const effect = events.find(event => !boosts.includes(event));
  const boostRow = boosts.length ? `<span class="badges">${boosts.map(event => badge(event, boosts.length > 1)).join("")}</span>` : "";
  if (!property || property.owner === null) return boostRow || `<span class="empty">${session ? "빈 땅" : ""}</span>`;
  const { label, pieces } = development(tile, property);
  const built = pieces.length === 1 && pieces[0] !== "landmark" ? `<span class="one">${pieceRow(pieces, placed)}${label}</span>` : pieceRow(pieces, placed);
  return `<span class="line ${effect ? "line--effect" : ""}">${built}${effect ? badge(effect, true) : ""}</span>${boostRow}`;
}

function renderBoard(due = pendingToll()) {
  const watch = watching();
  const slots = deedView === null && !watch ? citySlots() : [];
  const active = activeCitySlot(slots);
  const candidates = new Set(active?.choices.map(tile => tile.id));
  const occupantsByTile = boardOccupants();
  const onBoard = !diceMotion || diceMotion.position === null;
  const near = winningTiles();
  const turnOwner = session && session.phase !== "won" ? acting() : null;
  const fresh = new Set(news?.fresh ? news.sets.flatMap(set => set.tiles.map(tile => tile.id)) : []);
  // 건물이 떨어지는 효과는 한 번만 보여 준다. 증서를 열고 닫아 다시 그릴 때는 반복하지 않는다.
  const placed = actionFeedback?.placed ?? {};
  if (actionFeedback) actionFeedback.placed = {};
  const squares = tiles.map(tile => {
    const [row, col] = position(tile.id);
    const property = session && isProperty(tile) ? estate(tile.id) : null;
    const owner = property?.owner ?? null;
    const special = KIND[tile.kind];
    const events = cityEvents(tile.id);
    const occupants = occupantsByTile.get(tile.id) ?? [];
    const here = diceMotion?.position === tile.id ||
      (session && onBoard && seat(acting()).alive && session.phase !== "won" && current().pos === tile.id);
    const onTrail = !here && diceMotion?.path?.slice(Math.max(0, diceMotion.step - 4), diceMotion.step).includes(tile.id);
    const candidate = candidates.has(tile.id);
    const picked = candidate && session.cityPicks?.[active.key] === tile.id;
    const attacked = session?.attack?.target === tile.id;
    const classes = ["tile", special ? "tile--special" : "", special && tile.id % 8 ? `tile--pic tile--pic-${tile.kind}` : "", tile.id % 8 ? "" : `tile--corner tile--${tile.kind}`, owner === null ? "" : "tile--owned", owner !== null && owner === turnOwner ? "tile--mine" : "",
      here ? "tile--here" : "", here && !diceMotion && session.phase === "roll" ? "tile--wait" : "", onTrail ? "tile--trail" : "", session?.phase === "move" && session.target === tile.id ? "tile--target" : "",
      candidate ? "tile--candidate" : active ? "tile--dim" : "", picked || attacked ? "tile--picked" : "",
      actionFeedback?.tile === tile.id ? "tile--feedback" : "", placed[tile.id] ? "tile--building" : "", fresh.has(tile.id) ? "tile--set" : ""].filter(Boolean).join(" ");
    const structures = owner === null ? "" : development(tile, property).label;
    const hunters = [...new Set(near.filter(item => item.tile === tile).map(item => item.owner))];
    const goal = session?.phase === "move" && session.target === tile.id;
    const label = [`${tile.id}번 ${tile.name}`, tile.kind === "city" ? `${GROUPS[tile.group].name} 그룹` : "", owner === null ? "" : `${seat(owner).name} 소유`, structures,
      ...events.map(event => event.detail), occupants.length ? "말 " + occupants.map(({ index, name }) => `${index + 1}번 ${name}`).join(", ") : "",
      here ? "현재 위치" : "", attacked ? "공격 대상" : "", ...hunters.map(id => `${seat(id).name}의 승리가 걸린 칸`)].filter(Boolean).join(", ");
    return `<button type="button" class="${classes}" data-action="tile" data-value="${tile.id}" style="grid-area:${row}/${col};${paint(tile, owner)}"
      ${here ? 'aria-current="location"' : ""} ${candidate ? `aria-pressed="${picked}"` : ""} aria-label="${escapeText(label)}">
      ${special && tile.id % 8 ? `${tile.name}${tile.kind === "tax" ? ` ${short(TAX)}` : ""}`
        : special ? `<i aria-hidden="true">${special[0]}</i>${tile.name}<small>${special[1]}</small>`
        : `<span class="tile-name">${owner === null ? "" : ownerChip(owner)}${tile.name}</span><span class="tile-body">${tileBody(tile, property, placed[tile.id])}</span>`}
      ${hunters.map((id, order) => `<span class="tile-star" style="--own:${accountColor(id)};--order:${order}">★</span>`).join("")}
      ${attacked ? '<span class="tile-attack">공격 대상</span>' : goal ? '<span class="tile-attack tile-goal">도착</span>'
        : here && !diceMotion ? `<span class="tile-attack tile-goal tile-now ${row === 1 && tile.id % 8 ? "tile-now--north" : ""}">여기</span>` : onPhone && candidate ? pickTag(tile) : ""}</button>`;
  }).join("");
  const shown = turnWindow(due);
  const { style, body } = (onPhone && waitWindow(shown.style)) || shown;
  const flipping = deedView === null && drawnCard?.turning;
  if (flipping) drawnCard.turning = false;
  // 주사위가 멈춘 자리에서 결과가 바로 보이도록 굴리는 동안과 멈춘 뒤를 같은 창으로 본다.
  const key = diceMotion && diceMotion.position === null ? `dice${session.turn}` : [style, deedView, session?.phase, session?.turn, session?.card, drawnCard?.waiting].join();
  const usesBank = actionFeedback?.flows.some(flow => flow.from.account === null || flow.to.account === null);
  const warning = message ? `<p class="warning" role="status">${escapeText(message)}</p>` : "";
  const lastRound = session?.lastRound && ["roll", "done"].includes(session.phase)
    ? `<p class="warning" role="status">${session.endCalled ? "게임을 끝내기로 했어요" : "시간이 끝났어요"} · ${isFinalTurn() ? "마지막 차례예요" : "이번 바퀴까지만 해요"}</p>` : "";
  const stake = stakeLine();
  const notes = style === "moving" || deedView !== null ? "" : !session ? warning : `${style === "wait" ? "" : watchLine()}${stake || receipt()}${newsLines()}${lastRound}${warning}`;
  board.innerHTML = `<div class="center"><section id="turn-controls" class="window window--${style.split(" ").join(" window--")} ${flipping ? "window--flip" : key === shownWindow || diceMotion?.rolling ? "" : "window--arrive"} ${turnOwner !== null && style !== "moving" ? "window--turn" : ""} ${watch && deedView === null ? "window--watch" : ""}" ${watch && deedView === null ? "inert" : ""}
    ${turnOwner === null ? "" : `style="--turn:${accountColor(turnOwner)}"`} aria-live="polite">${notes}${body}</section>
    ${usesBank ? '<span class="bank" data-effect-bank aria-hidden="true">Ⓜ 은행</span>' : ""}</div>${onPhone ? foldButton() : ""}${squares}
    ${[...occupantsByTile].map(([id, occupants]) => boardPawns(id, occupants)).join("")}`;
  shownWindow = key;
  if (onPhone) fitWindow(key, watch && deedView === null);
}

function buildableItems(tile, immediate = false) {
  const existing = estate(tile.id).buildings;
  const permitted = immediate ? [] : [1, 2, 3].filter(item => item <= current().laps + 1 && !existing.includes(item));
  if ((immediate || current().laps >= 3) && [1, 2, 3].every(item => existing.includes(item)) && !existing.includes(4)) permitted.push(4);
  return permitted;
}

function renderSetup() {
  const team = config.mode === "team";
  const choice = (name, value, label, checked) => `<label class="choice"><input type="radio" name="${name}" value="${value}" ${checked ? "checked" : ""}>${label}</label>`;
  const option = (name, label) => `<label class="choice"><input type="checkbox" name="${name}" ${config[name] ? "checked" : ""}>${label}</label>`;
  const seatField = (name, index) => `<div class="r-seat">${pawnIcon(index)}${away[index] ? '<span class="r-later">들어온 사람이 이름을 넣어요</span>'
    : `<input class="r-text" name="name${index}" maxlength="18" placeholder="${index + 1}번 이름" aria-label="${index + 1}번 이름${team ? `, ${escapeText(setupTeamName(Number(index > 1)))}` : ""}" value="${escapeText(name)}">`}
    <label class="r-switch"><input type="checkbox" name="away${index}" aria-label="${index + 1}번은 다른 단말에서" ${away[index] ? "checked" : ""}><span>여기서</span><span>다른 단말</span></label></div>`;
  const teamField = index => `<input class="r-team" style="--c:${TEAM_PIECES[index]}" name="team${index}" maxlength="8" placeholder="${TEAM_NAMES[index]}" aria-label="${index * 2 + 1}번과 ${index * 2 + 2}번의 팀 이름" value="${escapeText(config.teamNames[index])}">`;
  const seats = config.names.slice(0, team ? 4 : config.count).map(seatField);
  const kinds = `<div class="choices">${choice("mode", "solo", "개인전", !team)}${choice("mode", "team", "2:2 팀전", team)}</div>`;
  const counts = `<div class="choices">${[2, 3, 4].map(count => choice("count", count, `${count}명`, count === config.count)).join("")}</div>`;
  const rules = option("allowTakeover", "강제 인수 허용") + option("allowAttackCards", "공격 포춘카드 허용") + option("monopolyVictory", "독점 즉시 승리");
  const time = `<div class="choices">${option("useTimeLimit", "제한 시간")}<select name="timeLimitMinutes" aria-label="제한 시간" ${config.useTimeLimit ? "" : "disabled"}>
        ${TIME_LIMIT_CHOICES.map(minutes => `<option value="${minutes}" ${minutes === config.timeLimitMinutes ? "selected" : ""}>${minutes}분</option>`).join("")}</select></div>`;
  const submit = `${loginNote()}<button class="button primary" type="submit">${awaySeats().some(Boolean) ? "방 만들기" : "게임 시작"}</button>`;
  const head = lobbyHead("새 게임", `${team ? "팀마다" : "한 사람마다"} <b>${short(STARTING_CASH)}</b>으로 시작`);
  if (onPhone) {
    return `<form id="setup">${head}<div class="r-cols"><div class="r-col">${nameField(0, config.names[0], "name0")}${kinds}
      ${team ? `<div class="choices">${teamField(0)}${teamField(1)}</div>` : counts}${time}</div><div class="r-col">${rules}${submit}</div></div></form>`;
  }
  return `<form id="setup">${head}
    <div class="r-cols"><div class="r-col">${(team ? [teamField(0), seats[0], seats[1], teamField(1), seats[2], seats[3]] : seats).join("")}</div>
    <div class="r-col">${kinds}
      ${team ? "" : counts}
      ${rules}
      ${time}</div></div>
    ${submit}</form>`;
}

function renderSeats(due = pendingToll()) {
  if (onPhone) {
    renderHud(due);
    return;
  }
  const count = session ? session.players.length : config.mode === "team" ? 4 : config.count;
  const positions = count === 2 ? ["top", "bottom"] : count === 3 ? ["top", "right", "left"] : ["top", "right", "bottom", "left"];
  for (const position of ["top", "left", "right", "bottom"]) {
    const element = document.querySelector("#seat-" + position);
    const index = positions.indexOf(position);
    element.hidden = index < 0;
    element.className = `seat seat--${position}`;
    element.innerHTML = "";
    // 인원이 줄어든 새 게임에서 숨은 자리가 앞 게임의 사람 번호를 갖고 있지 않게 한다.
    delete element.dataset.effectPlayer;
    if (index >= 0) seatPanel(element, index, due, position === "top" || position === "bottom" ? 11 : 15);
  }
}

function deedHand(index) {
  const { account } = session.players[index];
  const properties = DEED_GROUPS.flatMap(({ cities }) => cities).filter(tile => estate(tile.id).owner === account);
  if (!session.team) return properties;
  // 팀 증서는 두 자리에 나눠 놓는다.
  const half = Math.ceil(properties.length / 2);
  return index % 2 ? properties.slice(half) : properties.slice(0, half);
}

function ownedDeed(tile, tollTarget) {
  const { label, cities } = DEED_GROUPS.find(({ cities }) => cities.includes(tile));
  const owner = estate(tile.id).owner;
  const count = cities.filter(other => estate(other.id).owner === owner).length;
  const structures = development(tile, estate(tile.id));
  const rate = short(toll(tile));
  return `<button type="button" class="deed ${count === cities.length ? "deed--set" : ""} ${tollTarget === tile.id ? "deed--due" : ""}" data-action="deed" data-value="${tile.id}" style="${paint(tile, owner)}"
    title="${label} ${count}/${cities.length}" aria-label="${tile.name} 증서, ${label} ${count}/${cities.length}, ${structures.label}, 통행료 ${rate}">
    <b>${tile.name}</b>${pieceRow(structures.pieces)}<span class="rate">${rate}</span></button>`;
}

function heldCard(player) {
  const { held } = seat(player.account);
  if (!held) return '<div class="held held--none">보관 카드 없음</div>';
  const use = heldAction(player.account) && canAct() ? heldButton(player.account) : "";
  return `<div class="held ${use ? "held--ready" : ""}"><button type="button" data-action="fortune" data-value="${player.account}"><small>${session.team ? "팀 " : ""}보관 카드</small>${cards[held][0]}</button>${use}</div>`;
}

function seatPanel(element, index, due, roomy) {
  element.style.setProperty("--c", tokenColor(index));
  if (!session) {
    const { name, note } = lobbySeat(index);
    element.innerHTML = `<div class="who">${pawnIcon(index)}<strong><span>${escapeText(name)}</span></strong><small>${escapeText(note)}</small></div>`;
    return;
  }
  const player = session.players[index];
  const account = seat(player.account);
  const active = index === playerIndex() && session.phase !== "won" && account.alive;
  const receives = due?.owner === player.account;
  const deeds = deedHand(index);
  const delta = actionFeedback?.deltas[player.account];
  const near = winningTiles().some(({ owner }) => owner === player.account);
  const gone = room && (room.seats[index].away || !room.seats[index].taken) && session.phase !== "won";
  element.classList.toggle("seat--active", active);
  element.classList.toggle("seat--receives", receives);
  const mate = !active && session.phase !== "won" && player.account === acting();
  element.classList.toggle("seat--mate", mate);
  element.classList.toggle("seat--rest", !active && !mate && !receives && session.phase !== "won");
  element.classList.toggle("seat--out", !account.alive);
  element.dataset.effectPlayer = index;
  element.setAttribute("aria-label", `${player.name} 자리`);
  element.innerHTML = `<div class="who">${pawnIcon(index, player.name)}<strong title="${escapeText(player.name)}"><span>${escapeText(player.name)}</span>${active ? "<em>차례</em>" : ""}</strong>
    ${gone ? `<small class="near">${room.seats[index].taken ? "연결 끊김" : "빈 자리"}</small>` : `<small ${near ? 'class="near" title="한 곳만 더 사면 승리"' : ""}>${near ? "★ 한 곳 남음" : session.team ? `${escapeText(account.name)} 공동` : `도시 ${deeds.length}곳`}</small>`}
    <span class="cash">${account.alive ? number.format(account.cash) : "파산"}${delta ? `<span class="delta ${delta > 0 ? "delta--gain" : ""}">${delta > 0 ? "+" : "−"}${short(Math.abs(delta))}</span>` : ""}</span></div>
    <div class="deeds ${deeds.length > roomy ? "deeds--many" : ""}" style="--columns:${Math.ceil(deeds.length / 2)}">${deeds.map(tile => ownedDeed(tile, receives ? due.tile.id : null)).join("")}</div>
    ${account.alive ? heldCard(player) : ""}`;
}

function openHistory() {
  showDialog(`<div class="dialog-head"><h2>정산 기록</h2>${button("닫기", "close")}</div>
    ${session.history.length ? `<ol class="history">${session.history.map(entry => `<li><span>${escapeText(entry.label)}<br><small>${escapeText(entry.path)}</small></span><b>${money(entry.amount)}</b></li>`).join("")}</ol>` : "<p>아직 정산한 거래가 없습니다.</p>"}`);
}

function askReset() {
  if (diceMotion || coinMotion) return;
  if (room) {
    showDialog(roomInfo());
    return;
  }
  showDialog(`<div class="dialog-head"><h2>새 게임</h2>${button("닫기", "close")}</div><p>진행 중인 게임 기록을 지우고 새로 시작할까요?</p>${button("초기화", "reset", "", "danger")}`);
}

// 스페이스바는 테두리와 상관없이 그 창의 기본 버튼을 누르고, Enter는 파란 테두리로 고른 것을 누른다.
// 화살표와 마우스가 테두리를 옮긴다.
// Tab은 창·게임판·자리·메뉴 사이를 옮긴다.
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const WINDOW_CONTROLS = ["button", "input", "select"].map(tag => `#turn-controls ${tag}:enabled`).join();
const FOCUS_GROUPS = [WINDOW_CONTROLS, ".board > .tile", ".seat button:enabled", ".menu button:enabled"];
let deedOpener = null;

const visibleControls = (selector, root = document) => [...root.querySelectorAll(selector)].filter(element => element.getClientRects().length);

function focusedControl() {
  const element = document.activeElement;
  return element?.matches("button, input, select") ? element : null;
}

function controlKey(element) {
  if (!element?.matches(":focus-visible, #turn-controls *") || !element.closest(".stage")) return null;
  const { action, value } = element.dataset;
  const place = element.closest(".seat, #turn-controls, .board, .menu");
  const selector = action ? `[data-action="${action}"][data-value="${value ?? ""}"]`
    : element.name ? `[name="${element.name}"]${element.type === "radio" ? `[value="${element.value}"]` : ""}` : null;
  return selector && place?.id ? `#${place.id} ${selector}` : null;
}

// 휴대폰은 누르는 것만으로 하므로 테두리와 키 표시를 쓰지 않는다.
function focusControl(element) {
  if (!onPhone) element?.focus({ focusVisible: true });
}

const ENTER_LABELS = { draw: "뽑기", pickCity: "고르기", pickSlot: "고르기", deed: "보기", sell: "팔기", close: "닫기", closeDeed: "닫기" };

// Enter를 누르면 일어날 일을 테두리 위에 적는다.
function labelEnter(element) {
  if (onPhone || !element?.matches("button, input[type=checkbox], input[type=radio]") || !element.closest("#turn-controls, dialog")) return;
  const label = element.type === "checkbox" ? (element.matches("[data-building]") ? ["세우기", "빼기"] : ["켜기", "끄기"])[Number(element.checked)]
    : element.type === "radio" ? "고르기" : ENTER_LABELS[element.dataset.action] ?? "확정";
  (element.closest("label") ?? element).dataset.enter = `Enter ${label}`;
}

// 스페이스바가 누를 버튼에 표시를 붙인다.
function markSpaceButton() {
  if (onPhone) return;
  for (const element of document.querySelectorAll("[data-main]")) delete element.dataset.main;
  const main = defaultButton();
  if (main) main.dataset.main = "";
}

function windowStart() {
  const button = defaultButton();
  if (button || !session || session.phase === "won") return button;
  const picks = [...board.querySelectorAll("#turn-controls :is(.card-back, [data-action=pickCity]):enabled")];
  if (picks.length) return picks[0].matches(".card-back") ? picks[Math.floor((picks.length - 1) / 2)] : picks[0];
  return atCoinGame() ? board.querySelector("#turn-controls button:enabled") : null;
}

// 기본 버튼이 있는 창은 테두리 없이 시작하고, 직접 골라야 하는 창은 첫 항목에 테두리를 둔다.
function focusWindow() {
  if (!session || dialog.open || diceMotion || coinMotion) return;
  const start = windowStart();
  if (start && start !== defaultButton()) focusControl(start);
  else focusedControl()?.blur();
}

// 같은 창을 다시 그리면 고르던 자리를 유지한다. 도시를 고른 직후에는 테두리를 없앤다.
function restoreFocus(key) {
  if (dialog.open) return;
  const element = key && deedView === null ? document.querySelector(key) : null;
  if (element && !element.disabled && element.getAttribute("aria-pressed") !== "true") focusControl(element);
  else focusWindow();
}

function nearestControl(from, controls, [dx, dy]) {
  const box = element => (element.closest("label") ?? element).getBoundingClientRect();
  const start = box(from);
  let best = null;
  let bestScore = Infinity;
  for (const element of controls) {
    if (element === from) continue;
    const rect = box(element);
    const across = (rect.left + rect.right - start.left - start.right) / 2;
    const down = (rect.top + rect.bottom - start.top - start.bottom) / 2;
    const forward = dx ? across * dx : down * dy;
    const gap = dx ? Math.max(rect.top - start.bottom, start.top - rect.bottom) : Math.max(rect.left - start.right, start.left - rect.right);
    if (forward < 5) continue;
    // 좌우로는 같은 줄을 먼저 찾고, 다른 줄은 멀리 있는 것으로 본다.
    const score = forward + Math.max(0, gap) * 3 + Math.abs(dx ? down : across) * .3 + (dx && gap > 0 ? 200 : 0);
    if (score < bestScore) [best, bestScore] = [element, score];
  }
  return best;
}

function moveFocus(event) {
  const current = focusedControl();
  const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
  if (current?.matches("select") && !horizontal) return;
  if (current?.matches("input:not([type])") && horizontal && current.value) return;
  const controls = dialog.open ? visibleControls("button:enabled", dialog)
    : visibleControls(FOCUS_GROUPS.find(selector => current?.matches(selector)) ?? WINDOW_CONTROLS);
  if (!controls.length) return;
  // 테두리가 없으면 기본 버튼에서 출발한 것으로 본다.
  const main = defaultButton();
  const from = controls.includes(current) ? current : controls.includes(main) ? main : null;
  const target = from ? nearestControl(from, controls, ARROWS[event.key])
    : controls.find(element => element.matches(".card-offer")) ?? controls[0];
  if (!target && dialog.open && current) return;
  event.preventDefault();
  focusControl(target ?? from);
}

function switchGroup(event) {
  if (!session || dialog.open) return;
  const current = focusedControl();
  const index = Math.max(0, FOCUS_GROUPS.findIndex(selector => current?.matches(selector)));
  const step = event.shiftKey ? -1 : 1;
  for (let count = 1; count <= FOCUS_GROUPS.length; count++) {
    const next = (index + step * count + FOCUS_GROUPS.length * 2) % FOCUS_GROUPS.length;
    const controls = visibleControls(FOCUS_GROUPS[next]);
    if (!controls.length) continue;
    event.preventDefault();
    focusControl(controls.find(element => element.matches('[aria-current], .seat--active *')) ?? controls.find(element => element === windowStart()) ?? controls[0]);
    return;
  }
}

function render() {
  startLastRound();
  const focusKey = controlKey(document.activeElement);
  const previousWindow = shownWindow;
  if (!actionFeedback) for (const node of [...actionEffects?.children ?? []]) if (!node.matches(".pop")) node.remove();
  const due = pendingToll();
  renderSeats(due);
  renderBoard(due);
  document.querySelector("#game-mode-label").textContent = room?.offline ? "연결이 끊겼어요 · 다시 연결하는 중" : session ? `${room ? `방 ${roomCode(room.code)} · ` : ""}${session.team ? "2:2 팀전" : `${session.players.length}인 개인전`} · ${session.turn}번째 차례` : "가족 보드게임";
  for (const id of ["history", "undo", "end", "reset"]) document.querySelector(`#${id}-button`).hidden = !session;
  document.querySelector("#undo-button").disabled = room ? !room.canUndo : !previous;
  document.querySelector("#reset-button").textContent = room ? "방 정보" : "새 게임";
  // 끝내기로 한 동안에는 같은 버튼으로 취소 창을 연다.
  const endButton = document.querySelector("#end-button");
  const ending = Boolean(session?.endCalled) && session.phase !== "won";
  endButton.disabled = !canCallEnd();
  endButton.textContent = ending ? "끝내기 취소" : "끝내기";
  refreshClock();
  if (session?.phase === "won" && heardPhase !== "won") playSound("win", actionFeedback?.flows.length ? 1100 : 0);
  heardPhase = session?.phase;
  restoreFocus(previousWindow === shownWindow ? focusKey : null);
  if (!session && lobby === "code" && !onPhone) board.querySelector('#enter-code [name="code"]')?.focus();
  markSpaceButton();
}

// 고르는 중인 선택은 확정할 때까지 다른 단말에 보내지 않는다.
const DRAFT_ACTIONS = ["pickCity", "pickSlot", "giftRecipient"];

function mutate(callback, action, id) {
  if (sending) return;
  const before = session ? structuredClone(session) : null;
  const lastFeedback = actionFeedback;
  const nearBefore = winningTiles();
  let settled = false;
  message = "";
  deedView = null;
  drawnCard = null;
  try {
    const changed = callback();
    if (changed !== false) {
      settled = true;
      buildDraft = [];
      if (!room) previous = before;
      actionFeedback = gameActionFeedback(action, id, before);
      if (before && session.monopolyVictory !== false && session.phase !== "won" &&
          purchasable.some(tile => before.estates[tile.id].owner !== estate(tile.id).owner)) announceVictory(false, true);
      news = findNews(before, nearBefore);
      persist();
    }
  } catch (error) {
    session = before;
    message = error.message || "처리할 수 없습니다.";
  }
  const acted = Boolean(actionFeedback && actionFeedback !== lastFeedback);
  if (!room || !settled || DRAFT_ACTIONS.includes(action)) {
    present(before, acted);
    return;
  }
  const shared = { action, id: Number.isFinite(id) ? id : null, note: message, picks: before.cityPicks, card: drawnCard };
  void shareAction(shared, session).then(({ failed }) => {
    if (!room) return;
    if (failed) {
      session = before;
      clearScreen();
      message = failed;
      render();
      return;
    }
    if (drawnCard?.turning) flipUntil = performance.now() + FLIP_TIME;
    present(before, acted);
  });
}

// 바뀐 상태를 효과와 함께 보여 준다. before는 바뀌기 전의 상태다.
function present(before, acted) {
  const reveal = () => {
    render();
    if (acted) {
      playActionFeedback(actionFeedback);
      playFeedbackSound(actionFeedback);
    }
    if (news?.fresh) {
      news.fresh = false;
      playSound(news.sets.length ? "monopoly" : "near", 950);
    }
    if (before && session?.players.length === before.players.length && before.players[before.order[before.cursor]].pos !== session.players[before.order[before.cursor]].pos) showArrival(before.order[before.cursor]);
  };
  if (acted && canStage(actionFeedback)) startStage(actionFeedback, before, reveal);
  else reveal();
}

// 효과음은 파일 없이 브라우저가 바로 만들어 낸다. 켜고 끈 상태는 게임과 따로 이 브라우저에 저장한다.
const SOUND_KEY = "hanbakwi-sound";
let soundOn = true;
try { soundOn = localStorage.getItem(SOUND_KEY) !== "off"; } catch { /* 저장을 막은 브라우저에서는 켠 상태로 시작한다. */ }
let audio = null;
let heardPhase = session?.phase;

function openAudio(context) {
  const output = context.createGain();
  const limiter = context.createDynamicsCompressor();
  output.gain.value = .7;
  output.connect(limiter).connect(context.destination);
  const hiss = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = hiss.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  return { context, output, hiss };
}

// 시각과 길이는 초 단위다. 소리는 바로 커졌다가 자연스럽게 사라진다.
function envelope(at, length, volume, attack = .004) {
  const gain = audio.context.createGain();
  gain.gain.setValueAtTime(.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(.0001, at + length);
  gain.connect(audio.output);
  return gain;
}

function tone(at, pitch, length, volume, { type = "sine", slide = pitch, attack } = {}) {
  const source = audio.context.createOscillator();
  source.type = type;
  source.frequency.setValueAtTime(pitch, at);
  source.frequency.exponentialRampToValueAtTime(slide, at + length);
  source.connect(envelope(at, length, volume, attack));
  source.start(at);
  source.stop(at + length);
}

function noise(at, pitch, length, volume, { slide = pitch, width = 1, attack } = {}) {
  const source = audio.context.createBufferSource();
  const filter = audio.context.createBiquadFilter();
  source.buffer = audio.hiss;
  filter.type = "bandpass";
  filter.Q.value = width;
  filter.frequency.setValueAtTime(pitch, at);
  filter.frequency.exponentialRampToValueAtTime(slide, at + length);
  source.connect(filter).connect(envelope(at, length, volume, attack));
  source.start(at, Math.random() * .4, length);
}

const melody = (at, pitches, gap, length, volume, type) => pitches.forEach((pitch, index) => tone(at + index * gap, pitch, length, volume, { type }));

const SOUNDS = {
  // 화면의 주사위가 바닥에 닿는 때에 맞춘다.
  dice: at => [[.02, .3], [.09, .22], [.17, .26], [.42, .8], [.47, .4], [.75, .6], [.79, .3], [.93, .4]].forEach(([after, volume]) => {
    noise(at + after, 2400 + Math.random() * 1200, .05, volume, { width: 2 });
    tone(at + after, 520 + Math.random() * 160, .05, volume * .5, { type: "triangle", slide: 260 });
  }),
  // 칸을 지날 때마다 음이 조금씩 올라간다.
  step: (at, { last, index }) => {
    tone(at, (last ? 620 : 440) * 2 ** (index / 14), last ? .16 : .09, last ? .5 : .38, { type: "triangle", slide: last ? 310 : 260 });
    noise(at, 1500, .03, .25);
  },
  jail: at => {
    tone(at, 170, .4, .8, { slide: 55 });
    noise(at, 420, .22, .6);
  },
  cash: at => [[0, 1319], [.07, 1760], [.14, 2093]].forEach(([after, pitch]) => {
    tone(at + after, pitch, .26, .2);
    tone(at + after, pitch * 2.76, .09, .07);
  }),
  deed: at => {
    noise(at - .16, 2600, .16, .14, { slide: 5200, attack: .06 });
    tone(at, 210, .12, .5, { slide: 90 });
    noise(at, 900, .05, .35);
  },
  build: at => {
    tone(at, 190, .18, .7, { slide: 70 });
    noise(at, 700, .1, .45);
    tone(at + .02, 880, .08, .14, { type: "triangle" });
  },
  // 건물을 골라 세우고 뺄 때. 실제로 지을 때의 소리보다 가볍다.
  raise: at => {
    tone(at, 330, .16, .34, { type: "triangle", slide: 660 });
    noise(at, 1100, .06, .22);
  },
  lower: at => tone(at, 480, .14, .26, { type: "triangle", slide: 240 }),
  landmark: at => {
    SOUNDS.build(at);
    melody(at + .12, [523, 659, 784, 1047], .09, .45, .22, "triangle");
  },
  strike: at => {
    noise(at - .4, 3800, .4, .3, { slide: 500, attack: .2 });
    tone(at, 130, .5, .9, { slide: 38 });
    noise(at, 500, .35, .8, { slide: 120, width: .6 });
  },
  guard: at => [[1245, .3], [1865, .2], [2790, .12]].forEach(([pitch, volume]) => tone(at, pitch, .6, volume, { type: "triangle" })),
  card: at => {
    noise(at + .12, 1400, .3, .22, { slide: 4200, attack: .14 });
    noise(at + .44, 3000, .12, .3, { slide: 1400 });
    tone(at + .82, 784, .3, .2, { type: "triangle" });
  },
  jackpot: (at, tier) => {
    for (let index = 0; index < 5 + tier * 4; index += 1) tone(at - .3 + index * .07, 1319 + index % 4 * 260, .2, .17);
    tone(at, 110, .45, .4 + tier * .2, { slide: 50 });
    noise(at, 5200, .4, .16);
    SOUNDS.cash(at + .1);
  },
  monopoly: at => {
    melody(at, [523, 659, 784], .09, .3, .24, "triangle");
    [784, 988, 1175].forEach(pitch => tone(at + .29, pitch, .7, .15, { type: "triangle" }));
  },
  near: at => [0, .22].forEach(after => [440, 622].forEach(pitch => tone(at + after, pitch, .19, .18, { type: "triangle" }))),
  lap: at => melody(at, [784, 1047], .08, .25, .18, "triangle"),
  mine: at => melody(at, [659, 988], .09, .25, .2, "triangle"),
  trap: at => melody(at, [294, 220], .12, .24, .3, "triangle"),
  coin: at => [0, .1, .2, .3, .4, .5].forEach(after => tone(at + after, 2637, .09, .13)),
  success: at => melody(at, [784, 1047, 1319], .08, .3, .24, "triangle"),
  failure: at => melody(at, [392, 311], .16, .32, .26, "triangle"),
  win: at => {
    melody(at, [523, 659, 784, 1047, 784, 1047], .13, .4, .26, "triangle");
    [523, 659, 784, 1047].forEach(pitch => tone(at + .84, pitch, 1.3, .16, { type: "triangle" }));
  },
};

// after는 지금부터 소리가 날 때까지의 밀리초다. 소리가 안 나더라도 게임은 그대로 진행한다.
function playSound(name, after = 0, detail) {
  if (!soundOn) return;
  try {
    audio ??= openAudio(new AudioContext());
    if (audio.context.state === "suspended") void audio.context.resume();
    SOUNDS[name](audio.context.currentTime + .01 + after / 1000, detail);
  } catch { /* 소리를 지원하지 않는 브라우저 */ }
}

function playFeedbackSound(feedback) {
  const still = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  // 여러 개가 한꺼번에 도착하면 종류마다 한 번만 낸다.
  for (const kind of new Set(feedback.flows.map(flow => flow.kind))) {
    const order = Math.min(feedback.flows.findIndex(flow => flow.kind === kind), 4);
    playSound(kind, still ? 420 : order * 170 + 660);
  }
  // 칸에 떨어지는 건물이 바닥에 닿는 때다. styles.css의 .drop과 맞춘다.
  feedback.pieces.forEach((piece, index) => playSound(piece === "landmark" ? "landmark" : "build", (still ? 420 : 650) + index * 320));
}

function showSoundState() {
  const control = document.querySelector("#sound-button");
  control.textContent = soundOn ? "소리 켜짐" : "소리 꺼짐";
  control.setAttribute("aria-pressed", soundOn);
}

function toggleSound() {
  soundOn = !soundOn;
  try { localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off"); } catch { /* 이번에 여는 동안만 유지한다. */ }
  if (audio) audio.output.gain.value = soundOn ? .7 : 0;
  showSoundState();
  playSound("success");
}

function canThrowDice() {
  return session && canAct() && !sending && !diceMotion && !coinMotion && !stage && !dialog.open && (session.phase === "roll" || (session.phase === "done" && session.extra));
}

function waitForAnimation(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

function randomDice() {
  return [Math.floor(Math.random() * 6) + 1, Math.floor(Math.random() * 6) + 1];
}

async function throwDice(eyes = randomDice()) {
  if (!canThrowDice()) return;
  if (!room) {
    await playDice(eyes);
    return;
  }
  const before = session;
  session = structuredClone(before);
  roll(eyes);
  if (session.phase === "move") manualMove(session.target);
  const after = session;
  session = before;
  if (await throwInRoom({ action: "throwDice", eyes }, after)) await playDice(eyes, after);
}

// after는 이미 저장된 방 게임의 결과다. mine이 아니면 보고 있던 증서를 닫지 않는다.
async function playDice(eyes, after = null, mine = true) {
  const before = structuredClone(session);
  const still = reducedMotion();
  diceMotion = { rolling: true, eyes, player: playerIndex(), position: null, step: 0, jail: current().jail };
  message = "";
  actionFeedback = null;
  news = null;
  drawnCard = null;
  buildDraft = [];
  if (mine) deedView = null;
  try {
    render();
    playSound("dice");
    await waitForAnimation(still ? 60 : ROLL_TIME);
    roll(eyes);
    diceMotion.rolling = false;
    render();
    if (diceMotion.jail) playSound(eyes[0] === eyes[1] ? "success" : "failure");
    await waitForAnimation(DICE_REST);
    if (session.phase === "move") {
      const destination = session.target;
      const start = current().pos;
      const sentToJail = session.moveSource === "jail";
      const path = sentToJail ? [destination]
        : Array.from({ length: eyes[0] + eyes[1] }, (_, index) => (start + index + 1) % tiles.length);
      Object.assign(diceMotion, { destination, path, distance: sentToJail ? 0 : path.length });
      if (!still) {
        for (const [index, tile] of path.entries()) {
          diceMotion.position = tile;
          diceMotion.step = index + 1;
          const start = movingPawn()?.getBoundingClientRect();
          renderBoard();
          hopPawn(start);
          playSound(sentToJail ? "jail" : "step", HOP_TIME * .8, { index, last: index === path.length - 1 });
          if (tile === 0 && index < path.length - 1) {
            popOver(0, "한 바퀴!", "pop--mine");
            playSound("lap", HOP_TIME);
          }
          await waitForAnimation(STEP_TIME);
        }
      }
      manualMove(destination);
    }
    if (after) session = after;
    else previous = before;
    persist();
  } catch (error) {
    session = after ?? before;
    message = error.message || "주사위를 굴리지 못했습니다.";
  } finally {
    const { player } = diceMotion;
    diceMotion = null;
    render();
    if (session.players[player].pos !== before.players[player].pos) showArrival(player);
  }
}

function applyTollCard() {
  if (heldAction(acting()) !== "tollCard") throw new Error("지금은 통행료 카드를 사용할 수 없습니다.");
  const held = seat(acting()).held;
  session.debt.amount = toll(tiles[current().pos], held);
  session.debt.card = held;
  useHeld(held);
}

const actions = {
  pickCity,
  pickSlot: key => { if (citySlots().some(slot => slot.key === key)) session.pickSlot = key; },
  giftRecipient: id => { if (session.phase === "cardTarget" && session.card === "give" && otherAccounts().includes(id)) session.giftRecipient = id; },
  useFortune: activateHeld,
  move: manualMove,
  travelMove: () => manualMove(selectCity().id),
  bail: () => { change("무인도 보석금", acting(), null, TAX); current().jail = 0; },
  escape: () => { useHeld("escape"); current().jail = 0; },
  salary: () => salary(false),
  boost: () => salary(true),
  buy: id => buy(tiles[id]),
  build: id => build(tiles[id]),
  chooseBuild: () => { session.selected = selectCity().id; session.phase = "buildAt"; },
  skip: finishArrival,
  tollCard: applyTollCard,
  pay: settlePayment,
  sell: id => dispose(tiles[id], acting()),
  bankrupt,
  take: id => take(tiles[id]),
  draw,
  resolve: () => resolveCard(),
  discard: () => resolveCard(false),
  noTarget: () => { finishCard(); finishArrival(); },
  attack,
  block: () => defend(true),
  unblocked: () => defend(false),
  host: () => host(selectCity()),
  reserve: () => { change("세계여행 이용료", acting(), null, TRAVEL_FEE); current().travel = true; finishArrival(); },
  bonusClaim: () => {
    if (!atCoinGame() || !session.bonus) throw new Error("받을 수 있는 동전 게임 보상이 없습니다.");
    change("동전 정원 보상", null, acting(), COIN_REWARDS[session.bonus]);
    finishArrival();
  },
  next,
  victory: () => { dialog.close(); announceVictory(); },
  callEnd: () => callEnd(true),
  cancelEnd: () => callEnd(false),
};

function viewDeed(id) {
  if (id !== null && deedView === null) deedOpener = controlKey(document.activeElement);
  deedView = id;
  render();
  if (id === null) {
    restoreFocus(deedOpener);
    deedOpener = null;
  }
}

document.addEventListener("click", event => {
  if (stage) {
    endStage();
    return;
  }
  const control = event.target.closest("button[data-action]");
  if (!control || control.disabled || diceMotion || coinMotion || sending) return;
  const { action, value } = control.dataset;
  const id = Number(value);
  if (event.detail && !control.closest("#turn-controls, dialog")) control.blur();

  // 카드가 뒤집히는 동안이나 효과를 막 넘긴 때에 눌러 내용을 읽기 전에 넘어가지 않게 한다.
  if (performance.now() < flipUntil && control.closest("#turn-controls")) return;
  if (phoneActions[action]) {
    phoneActions[action](value);
    return;
  }
  if (lobbyActions[action]) {
    lobbyActions[action](value);
    return;
  }
  if (action === "readCard") {
    drawnCard = null;
    message = "";
    render();
    return;
  }
  if (action === "throwDice") {
    void throwDice();
    return;
  }
  if (action === "flipCoin") {
    void flipCoin(id);
    return;
  }
  if (action === "close") {
    dialog.close();
    return;
  }
  if (action === "tile") {
    const slot = canAct() ? activeCitySlot(citySlots()) : null;
    if (deedView === null && slot?.choices.some(tile => tile.id === id)) mutate(() => pickCity(id), "pickCity", id);
    else if (session?.phase === "move" && session.target === id && canAct()) mutate(() => manualMove(id), "move", id);
    else viewDeed(id);
    return;
  }
  if (action === "deed") {
    if (dialog.open) dialog.close();
    viewDeed(id);
    return;
  }
  if (action === "closeDeed") {
    viewDeed(null);
    return;
  }
  if (action === "history") {
    openHistory();
    return;
  }
  if (action === "askReset") {
    askReset();
    return;
  }
  if (action === "fortune") {
    openFortune(id);
    return;
  }
  if (action === "useFortune" && dialog.open) dialog.close();
  if (action === "end") {
    openEnding();
    return;
  }
  if (room && ["undo", "callEnd", "cancelEnd"].includes(action)) {
    void (action === "undo" ? undoInRoom() : endInRoom(action === "callEnd"));
    return;
  }
  if (action === "undo" && previous) {
    session = previous;
    previous = null;
    drawnCard = null;
    actionFeedback = null;
    news = null;
    buildDraft = [];
    deedView = null;
    message = "직전 조작을 되돌렸습니다.";
    persist();
    render();
    return;
  }
  if (action === "reset") {
    dialog.close();
    lobby = "setup";
    deedView = null;
    session = null;
    previous = null;
    actionFeedback = null;
    news = null;
    message = "";
    persist();
    render();
    return;
  }
  if (session && session.phase !== "won" && canAct() && actions[action]) mutate(() => actions[action](action === "pickSlot" ? value : id), action, id);
});

dialog.addEventListener("close", () => {
  // 메뉴 버튼으로 초점이 돌아가면 Enter가 같은 창을 다시 연다.
  document.activeElement?.blur();
  focusWindow();
  markSpaceButton();
});

document.addEventListener("focusin", event => labelEnter(event.target));

// 다 뒤집힌 카드는 입체 층에서 꺼내 글자를 또렷하게 한다.
document.addEventListener("animationend", event => {
  if (event.animationName === "card-flip") event.target.parentElement.replaceWith(event.target.querySelector(".fortune"));
});

// 마우스를 움직이면 창 안의 테두리가 따라온다. 화면이 바뀌어 버튼이 마우스 밑에 온 것만으로는 옮기지 않는다.
document.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || (!event.movementX && !event.movementY) || diceMotion || coinMotion) return;
  const target = event.target.closest("#turn-controls :is(button, label), dialog button");
  const control = target?.matches("label") ? target.querySelector("input[type=checkbox], input[type=radio]") : target;
  const current = focusedControl();
  if (!control || control.disabled || control === current || current?.matches("select, input:not([type])")) return;
  focusControl(control);
});

document.addEventListener("keydown", event => {
  if (stage) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    if (!event.repeat && (event.code === "Space" || ["Enter", "Escape"].includes(event.key))) endStage();
    return;
  }
  if (event.key === "Escape" && deedView !== null && !dialog.open) {
    viewDeed(null);
    return;
  }
  if (event.key === "Escape" && !dialog.open) {
    focusedControl()?.blur();
    focusWindow();
    return;
  }
  const plain = !event.metaKey && !event.ctrlKey && !event.altKey && !event.isComposing;
  if (plain && !diceMotion && !coinMotion && ARROWS[event.key] && !event.shiftKey) {
    moveFocus(event);
    return;
  }
  if (plain && !diceMotion && !coinMotion && event.key === "Tab") {
    switchGroup(event);
    return;
  }
  const space = event.code === "Space" || event.key === " ";
  if ((!space && event.key !== "Enter") || !plain) return;
  const typing = event.target.matches("input:not([type]), select");
  // 새 게임 화면에는 기본 버튼이 없어 스페이스바도 고른 것을 켜고 끈다.
  const native = typing || (space && event.target.closest("#setup"));
  // 누르고 있어도 다음 창까지 이어서 실행되지 않게 한다.
  if (event.repeat || diceMotion || coinMotion) {
    if (!typing) event.preventDefault();
    return;
  }
  if (native) return;
  if (space) {
    event.preventDefault();
    defaultButton()?.click();
    return;
  }
  if (event.target.matches("input")) {
    event.preventDefault();
    event.target.click();
    return;
  }
  if (event.target.closest("a, summary, button")) return;
  // 테두리가 없으면 아무것도 실행하지 않고 테두리부터 보여 준다.
  event.preventDefault();
  focusControl(dialog.open ? defaultButton() : windowStart());
});

// 스페이스바를 뗄 때 테두리가 있는 버튼까지 눌리지 않게 한다.
document.addEventListener("keyup", event => {
  if (event.code === "Space" && !event.target.closest("#setup, select, input:not([type])")) event.preventDefault();
});

function readSetup(form) {
  const data = new FormData(form);
  config.names = config.names.map((name, index) => String(data.get("name" + index) ?? name));
  config.teamNames = config.teamNames.map((name, index) => String(data.get("team" + index) ?? name));
  away = away.map((other, index) => form.elements["away" + index]?.checked ?? other);
  config.mode = String(data.get("mode"));
  config.count = Number(data.get("count") ?? config.count);
  config.allowTakeover = data.has("allowTakeover");
  config.allowAttackCards = data.has("allowAttackCards");
  config.monopolyVictory = data.has("monopolyVictory");
  config.useTimeLimit = data.has("useTimeLimit");
  const minutes = Number(data.get("timeLimitMinutes"));
  if (TIME_LIMIT_CHOICES.includes(minutes)) config.timeLimitMinutes = minutes;
}

document.addEventListener("change", event => {
  const field = event.target;
  if (field.matches("input[data-building]")) {
    const item = Number(field.value);
    buildDraft = field.checked ? [...buildDraft, item] : buildDraft.filter(other => other !== item);
    risingItem = field.checked ? item : null;
    playSound(field.checked ? "raise" : "lower");
    render();
    risingItem = null;
    focusControl(board.querySelector(`input[data-building][value="${item}"]`));
    return;
  }
  if (field.form?.id !== "setup") return;
  labelEnter(field);
  readSetup(field.form);
  if (field.name === "useTimeLimit") field.form.elements.timeLimitMinutes.disabled = !config.useTimeLimit;
  if (["mode", "count"].includes(field.name) || field.name.startsWith("away")) render();
  else if (/^(team|name)/.test(field.name)) renderSeats();
});

document.addEventListener("submit", event => {
  const form = event.target;
  if (form.id !== "setup" || diceMotion) return;
  event.preventDefault();
  readSetup(form);
  if (awaySeats().some(Boolean)) {
    void perform({ task: "create" });
    return;
  }
  mutate(() => { session = createGame(config); });
});

showSoundState();
document.querySelector("#sound-button").addEventListener("click", toggleSound);
document.querySelector("#rules-button").addEventListener("click", () => {
  if (diceMotion || coinMotion) return;
  const legend = [...MINIATURES.map((kind, index) => [kind, index ? ITEMS[index] : "깃발(땅만 소유)"]), ["parasol", "파라솔"], ["bungalow", "방갈로"]];
  showDialog(`<div class="dialog-head"><h2>게임 규칙</h2>${button("닫기", "close")}</div>${document.querySelector("#rules-template").innerHTML}
    <h3>게임판 표시</h3><div class="legend">${legend.map(([kind, label]) => `<span>${miniature(kind)}${label}</span>`).join("")}</div>`);
});
document.querySelector("#reset-button").addEventListener("click", askReset);

if (session?.phase === "card" || session?.phase === "cardTarget") prepareFortune();
if (session?.phase === "move" && ["card", "hostTour", "start", "jail"].includes(session.moveSource)) manualMove(session.target);
prepareArrivalPayment();
render();
startOnline();
