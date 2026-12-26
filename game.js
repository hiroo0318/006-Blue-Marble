"use strict";

const STARTING_CASH = 2_000_000;
const TIME_LIMIT_CHOICES = [20, 30, 40, 50, 60];
const SALARY = 300_000;
const TAX = 200_000;
const TRAVEL_FEE = 100_000;
const TOURIST_PRICE = 100_000;
const TOURIST_RESALE = 50_000;
const MAX_BOOST = 5;
const PIECES = ["#286650", "#9e4634", "#395e99", "#7b4a86"];
const PORTRAITS = [
  "./assets/player-1-green.webp",
  "./assets/player-2-terracotta.webp",
  "./assets/player-3-blue.webp",
  "./assets/player-4-violet.webp",
];
const DICE_PIPS = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
const GROUPS = [
  { name: "연두", tile: "#b7d377", ink: "#1c350e" },
  { name: "초록", tile: "#346b43", ink: "#fff9e9" },
  { name: "하늘", tile: "#75c6d9", ink: "#113346" },
  { name: "파랑", tile: "#3656a5", ink: "#fff9e9" },
  { name: "분홍", tile: "#b33d6e", ink: "#fff9e9" },
  { name: "보라", tile: "#684c98", ink: "#fff9e9" },
  { name: "주황", tile: "#ed9b56", ink: "#3c210e" },
  { name: "빨강", tile: "#ab4142", ink: "#fff9e9" },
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
  outage: { color: "outage", label: "정전 0", detail: "도시 정전 · 통행료 면제" },
  fog: { color: "fog", label: "안개 ½", detail: "안개 · 통행료 50% 할인" },
  warning: { color: "warning", label: "점검 ½", detail: "거리 집중 점검 · 통행료 50% 할인" },
};
const MINIATURES = ["flag", "villa", "office", "hotel", "landmark"];
const TOURIST_LEVELS = ["", "깃발", "파라솔", "방갈로"];
const KIND = {
  start: ["↻", "월급 30만"], prison: ["⌇", "최대 세 차례"], host: ["✦", "개최비 10만"],
  travel: ["➜", "이용료 10만"], bonus: ["◐", "동전 게임"], card: ["◇", "포춘카드"], tax: ["▤", "세금 20만"],
};
const route = [
  ["출발", "start"], ["방콕", 0], ["발리", "beach"], ["베이징", 0], ["포춘", "card"],
  ["타이페이", 1], ["독도", "island"], ["카이로", 1], ["무인도", "prison"],
  ["도쿄", 2], ["동전 정원", "bonus"], ["시드니", 2], ["하와이", "island"],
  ["퀘벡", 3], ["상파울로", 3], ["포춘", "card"], ["축전", "host"],
  ["프라하", 4], ["타히티", "beach"], ["베를린", 4], ["포춘", "card"],
  ["모스크바", 5], ["제네바", 5], ["푸켓", "island"], ["세계여행", "travel"],
  ["두바이", 1], ["로마", 5], ["런던", 6], ["세무서", "tax"],
  ["파리", 6], ["뉴욕", 7], ["서울", 7],
];
const tiles = route.map(([name, type], id) => ({
  id, name, kind: Number.isInteger(type) ? "city" : type, group: type, line: Math.floor(id / 8),
}));
const purchasable = tiles.filter(tile => isProperty(tile));
const cityIds = tiles.filter(tile => tile.kind === "city").map(tile => tile.id);
const islands = tiles.filter(tile => tile.kind === "island");
const beaches = tiles.filter(tile => tile.kind === "beach");
const tourists = [...islands, ...beaches];
const TOURIST_PALETTE = {
  island: { tile: "#acdcd1", ink: "#153f3d" },
  beach: { tile: "#efc0b9", ink: "#502c2b" },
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
const CARD_MOVES = { dues: [28, "card"], start: [0, "start"], prison: [8, "jail"], travel: [24, "card"], bonus: [10, "card"] };
const needsCityTarget = id => cards[id]?.[2] === "공격" || id === "give" || id === "organize";
const deckList = [...Object.keys(cards), "half", "free", "shield", "fog", "dues", "give"];
const number = new Intl.NumberFormat("ko-KR");
const money = value => number.format(value) + " 마블";
const board = document.querySelector("#board");
const sidebar = document.querySelector("#sidebar");
const actionEffects = document.querySelector("#action-effects");
const dialog = document.querySelector("#detail-dialog");
const detail = document.querySelector("#detail-content");
let session = restoreSession();
let previous = null;
let diceMotion = null;
let actionFeedback = null;
let coinMotion = false;
let message = "";
let clockWakeup = null;
let spaceMarkedButton = null;
let config = {
  mode: "solo", count: 4, allowTakeover: true, allowAttackCards: true,
  useTimeLimit: false, timeLimitMinutes: 20, monopolyVictory: true, names: ["", "", "", ""],
};

function isProperty(tile) {
  return ["city", "island", "beach"].includes(tile.kind);
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function button(label, action, value = "", style = "", disabled = false) {
  return `<button type="button" class="button ${style}" data-action="${action}" data-value="${value}" ${disabled ? "disabled" : ""}>${escapeText(label)}</button>`;
}

function spaceActionButton() {
  if (!session || diceMotion || coinMotion) return null;
  if (dialog.open) {
    const actions = dialog.querySelectorAll("button.primary[data-action]:enabled");
    return actions.length === 1 ? actions[0] : null;
  }
  if (session.phase === "won") return null;
  if (atCoinGame()) {
    return board.querySelector('button[data-action="bonusClaim"]:enabled')
      ?? (session.coinResult?.matched === false ? board.querySelector('.coin-actions button[data-action="skip"]:enabled') : null);
  }

  const controls = sidebar.querySelector("#turn-controls");
  if (!controls) return null;
  if (session.phase === "done") return controls.querySelector('button[data-action="next"]:enabled');
  const primary = controls.querySelectorAll("button.primary[data-action]");
  if (primary.length) return primary.length === 1 && !primary[0].disabled ? primary[0] : null;
  const choices = controls.querySelectorAll('button[data-action]:enabled:not(.danger):not([data-action="deed"])');
  return choices.length === 1 ? choices[0] : null;
}

function markSpaceAction() {
  spaceMarkedButton?.removeAttribute("aria-keyshortcuts");
  spaceMarkedButton = spaceActionButton();
  spaceMarkedButton?.setAttribute("aria-keyshortcuts", "Space");
}

function restoreSession() {
  try {
    const saved = JSON.parse(localStorage.getItem("hanbakwi-session-v1"));
    if (saved?.version !== 1 || !saved.players?.length) return null;
    if (saved.deedRevision !== DEED_REVISION) {
      saved.deeds = Object.fromEntries(cityIds.map((id, index) => {
        const standard = deed(tiles[id].name);
        const original = legacyDeed(index);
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
      try { localStorage.setItem("hanbakwi-session-v1", JSON.stringify(saved)); } catch { /* Continue with migrated data in memory. */ }
    }
    return saved;
  } catch {
    return null;
  }
}

function persist() {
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
  const accounts = (team ? ["초록 팀", "테라코타 팀"] : players.map(player => player.name)).map(name => ({
    name, cash: STARTING_CASH, alive: true, held: null,
  }));
  const minutes = TIME_LIMIT_CHOICES.includes(settings.timeLimitMinutes) ? settings.timeLimitMinutes : TIME_LIMIT_CHOICES[0];
  const deck = settings.allowAttackCards === false ? deckList.filter(card => cards[card][2] !== "공격") : deckList;
  return {
    version: 1, deedRevision: DEED_REVISION, team, allowTakeover: settings.allowTakeover !== false,
    allowAttackCards: settings.allowAttackCards !== false, monopolyVictory: settings.monopolyVictory !== false,
    deadline: settings.useTimeLimit ? Date.now() + minutes * 60_000 : null,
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

function toll(tile, held = null) {
  const property = estate(tile.id);
  const base = tile.kind === "city"
    ? sumDeed(tile.id, "tolls")
    : TOURIST_TOLLS[level(tile)];
  const group = tile.kind === "city" ? tiles.filter(other => other.group === tile.group) : tile.kind === "island" ? islands : beaches;
  const monopoly = hasAll(group, property.owner) ? 2 : 1;
  const festival = session.festivals.includes(tile.id) ? 2 : 1;
  const host = session.host?.id === tile.id ? session.host.multiplier : 1;
  const status = property.effect === "outage" ? 0 : property.effect ? 0.5 : 1;
  const defense = held === "free" ? 0 : held === "half" ? 0.5 : 1;
  return Math.floor(base * monopoly * festival * host * status * defense);
}

function sumDeed(id, column) {
  const values = session.deeds[id][column];
  return [0, ...estate(id).buildings].reduce((sum, item) => sum + values[item], 0);
}

function saleValue(tile) {
  return tile.kind === "city" ? sumDeed(tile.id, "sales") : TOURIST_RESALE;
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

function announceVictory(byTime = false, quiet = false) {
  const active = session.accounts.map((account, id) => ({ ...account, id })).filter(account => account.alive);
  let winners;
  if (byTime) {
    const best = Math.max(...active.map(account => account.cash));
    winners = active.filter(account => account.cash === best).map(account => [account.name, "잔액"]);
  } else if (active.length === 1) {
    winners = [[active[0].name, "마지막 생존"]];
  } else if (session.monopolyVictory === false) {
    winners = [];
  } else {
    winners = active.flatMap(({ id, name }) => {
      const monopoly = GROUPS.filter((_, group) => hasAll(tiles.filter(tile => tile.group === group), id)).length;
      const line = [0, 1, 2, 3].some(index => hasAll(purchasable.filter(tile => tile.line === index), id));
      const reason = hasAll(tourists, id) ? "관광지 독점" : monopoly >= 3 ? "트리플 독점" : line ? "라인 독점" : null;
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

function finishElapsedGame() {
  if (!session?.deadline || session.phase === "won" || diceMotion || coinMotion || Date.now() < session.deadline) return false;
  session.timeExpired = true;
  announceVictory(true);
  actionFeedback = null;
  previous = null;
  message = "";
  if (dialog.open) dialog.close();
  persist();
  return true;
}

function refreshClock() {
  if (clockWakeup !== null) clearTimeout(clockWakeup);
  clockWakeup = null;
  if (finishElapsedGame()) {
    render();
    return;
  }
  const clock = document.querySelector("#game-clock");
  const show = Boolean(session?.deadline);
  clock.hidden = !show;
  if (!show) return;
  const remaining = Math.max(0, session.deadline - Date.now());
  const seconds = Math.ceil(remaining / 1000);
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  clock.textContent = session.phase === "won" ? (session.timeExpired ? "시간 종료" : "게임 종료") : `남은 시간 ${time}`;
  clock.classList.toggle("game-clock--urgent", session.phase !== "won" && seconds <= 60);
  if (session.phase !== "won") clockWakeup = setTimeout(refreshClock, remaining ? (remaining - (seconds - 1) * 1000) : 100);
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
    pawn.jail = 3;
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
      planMove(8, "jail");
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
    current().jail = 3;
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
  return [...sidebar.querySelectorAll("input[data-building]:checked")].map(input => Number(input.value));
}

function hostableCities() {
  return owned(acting()).filter(tile => session.host?.id !== tile.id || session.host.multiplier < MAX_BOOST);
}

function buildableCities() {
  return owned(acting()).filter(tile => tile.kind === "city" && buildableItems(tile).length);
}

function citySlots() {
  if (!session || diceMotion || coinMotion) return [];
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
  session.card = session.deck.splice(index, 1)[0];
  if (!session.card) {
    finishArrival();
    message = "뽑을 수 있는 카드가 없습니다.";
    return;
  }
  session.phase = "card";
  prepareFortune();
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
  markSpaceAction();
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

function eventBadges(events, detailed = false) {
  return events.length ? `<span class="${detailed ? "event-list" : "tile-badges"}">${events.map(event =>
    `<span class="event-badge event-badge--${event.color}" title="${event.detail}">${detailed ? event.detail : event.label}</span>`).join("")}</span>` : "";
}

function openTile(id) {
  const tile = tiles[id];
  if (!isProperty(tile)) {
    showDialog(`<div class="dialog-head"><h2>${tile.name}</h2>${button("닫기", "close")}</div><p>${KIND[tile.kind][1]}</p>`);
    return;
  }
  const city = tile.kind === "city";
  const currentDeed = session?.deeds[id] ?? (city ? deed(tile.name) : null);
  const owner = session ? estate(id).owner : null;
  const status = owner === null ? "" : `<div class="deed-status" style="--piece-color:${PIECES[owner]}">
    <span class="piece-row">${development(tile, estate(id)).pieces.map(miniature).join("")}</span>
    <span><strong>${escapeText(seat(owner).name)}</strong><br><small>${development(tile, estate(id)).label}</small></span></div>`;
  const title = `<div class="dialog-head"><h2>${tile.name} 증서</h2>${button("닫기", "close")}</div>` + status + eventBadges(cityEvents(id), true);
  if (!city) {
    showDialog(title + `<p>구매비 ${money(TOURIST_PRICE)} · 매각비 ${money(TOURIST_RESALE)}</p>
      <p>깃발 8만 · 파라솔 16만 · 방갈로 32만 마블</p>`);
    return;
  }
  const body = ITEMS.map((item, index) => `<tr><th scope="row"><span class="deed-item">${miniature(MINIATURES[index])}${item}</span></th>${DEED_COLUMNS.map(column => {
    const value = currentDeed[column][index];
    return `<td>${value === null ? "인수 불가" : number.format(value)}</td>`;
  }).join("")}</tr>`).join("");
  const sourceNote = tile.name === "시드니" ? "사진에서 잘린 땅 매각비는 땅값의 절반인 4만 마블을 적용했습니다." : "증서 금액 · 마블 단위";
  showDialog(title + `<p class="detail-note">${sourceNote}</p>
    <table class="deed"><thead><tr><th scope="col">항목</th><th scope="col">구매·건설</th><th scope="col">통행료</th><th scope="col">인수</th><th scope="col">매각</th></tr></thead><tbody>${body}</tbody></table>`);
}

function pawnIcon(index, name, state = "") {
  return `<span class="pawn ${state}" style="--token:${PIECES[index]}" ${name ? `title="${escapeText(name)}"` : ""} aria-hidden="true">
    <img class="pawn-portrait" src="${PORTRAITS[index]}" alt="" width="192" height="192" draggable="false">
    <b class="pawn-base">${index + 1}</b></span>`;
}

function pendingToll() {
  const debt = session?.debt;
  if (session?.phase !== "pay" || debt?.after !== "offer" || diceMotion) return null;
  const tile = tiles[current().pos];
  return { tile, owner: debt.to, amount: debt.amount,
    recipient: session.players.findIndex(player => player.account === debt.to) };
}

function tollNotice(due, onBoard = false) {
  const player = playerIndex();
  const payer = session.team ? seat(acting()).name : current().name;
  const receiver = seat(due.owner).name;
  return `<div class="toll-notice ${onBoard ? "toll-notice--board" : ""}" style="--toll-owner:${PIECES[due.owner]}">
    <div class="toll-notice-heading"><strong>${due.tile.name}</strong><span>${due.amount ? "통행료 납부 대기" : "통행료 면제"}</span></div>
    <div class="toll-route">
      <div>${pawnIcon(player)}<span><small>방문</small><strong>${escapeText(payer)}</strong></span></div>
      <span class="toll-route-arrow" aria-label="에서">→</span>
      <div>${pawnIcon(due.recipient)}<span><small>소유</small><strong>${escapeText(receiver)}</strong></span></div>
    </div>
    <b class="toll-notice-amount">${money(due.amount)}</b>
  </div>`;
}

function tabletopStatus() {
  if (!session || session.phase === "won" || !seat(acting()).alive) return "";
  const travelling = diceMotion && !diceMotion.rolling;
  const arriving = session.landing === current().pos;
  const tileId = travelling ? diceMotion.destination : current().pos;
  const name = escapeText(current().name);
  if (tileId == null) return "";
  const count = travelling && diceMotion.distance > 0 ? ` · ${diceMotion.step}/${diceMotion.distance}칸` : "";
  return `<div class="table-status ${travelling ? "table-status--moving" : ""}" style="--active-piece:${PIECES[playerIndex()]}">
    ${pawnIcon(playerIndex())}<span><small>${name} · ${travelling ? "이동 중" : arriving ? "도착" : "현재 위치"}${count}</small>
    <strong>${tiles[tileId].name}</strong></span>
  </div>`;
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

function gameActionFeedback(action, id, before) {
  if (!before || !session) return null;
  const transactions = session.history.slice(0, Math.max(0, session.history.length - before.history.length));
  const transaction = transactions[0];
  let visual = ACTION_VISUALS[action];
  let tile = tiles[id];
  let path = transaction?.path;
  const flows = transactions.filter(entry => entry.amount > 0).map(entry => ({
    kind: "cash", label: money(entry.amount), from: { account: entry.from }, to: { account: entry.to },
  }));
  if (action === "pay") {
    visual = before.debt?.after === "offer" ? { kind: "toll", label: "통행료 이체", sign: "−" }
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
      visual = { kind: "strike", label: session.attack ? "공격 카드 사용" : "공격 적용" };
      path = `${card[0]} → ${tile.name}`;
      flows.unshift({ kind: "strike", label: card[0], from: { player: playerIndex() }, to: { tile: tile.id } });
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
    visual = blocked ? { kind: "guard", label: "공격 방어 성공" } : { kind: "strike", label: "공격 적용" };
    const card = cards[blocked ? before.accounts[owner].held : before.card];
    path = `${card[0]} → ${tile.name}`;
    flows.unshift({ kind: visual.kind, label: blocked ? card[0] : "공격 적용",
      from: blocked ? { account: owner } : { tile: target }, to: { tile: target } });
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
  return { ...visual, tile: tile.id, amount: transaction?.amount ?? null, path: path ?? tile.name, deltas, flows, ownershipPaths };
}

function actionToast() {
  if (!actionFeedback) return "";
  const { kind, label, tile, sign, amount } = actionFeedback;
  return `<div class="board-action board-action--${kind}" aria-hidden="true">
    <span class="board-action-symbol"></span><span><small>${tiles[tile].name}</small><strong>${label}</strong></span>
    ${amount === null ? "" : `<b>${amount && sign ? sign : ""}${money(amount)}</b>`}</div>`;
}

const EFFECT_SYMBOLS = { cash: "Ⓜ", deed: "▤", strike: "↯", guard: "⬟" };

function effectAnchor(endpoint, kind) {
  if (endpoint.tile !== undefined) return board.querySelector(`[data-action="tile"][data-value="${endpoint.tile}"]`);
  if (endpoint.account === null) return board.querySelector("[data-effect-bank]");
  const index = endpoint.player ?? (current().account === endpoint.account
    ? playerIndex() : session.players.findIndex(player => player.account === endpoint.account));
  const anchor = kind === "cash" ? ".seat-balance" : ".seat-heading";
  return document.querySelector(`[data-effect-player="${index}"] ${anchor}`);
}

function playActionFeedback(feedback) {
  if (!actionEffects || !feedback || globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
  const point = (endpoint, kind) => {
    const rect = effectAnchor(endpoint, kind)?.getBoundingClientRect();
    if (!rect?.width || !rect.height) return null;
    return {
      x: Math.min(innerWidth - 55, Math.max(55, rect.left + rect.width / 2)),
      y: Math.min(innerHeight - 22, Math.max(22, rect.top + rect.height / 2)),
    };
  };
  feedback.flows.forEach((flow, index) => {
    const start = point(flow.from, flow.kind);
    const end = point(flow.to, flow.kind);
    if (!start || !end) return;
    const delay = Math.min(index, 4) * 170;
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

const COIN_REWARDS = [0, 400_000, 800_000, 1_600_000];
const COIN_SIDES = ["앞면", "뒷면"];

function atCoinGame() {
  return session?.phase === "land" && tiles[current().pos].kind === "bonus";
}

function coinGame() {
  if (!atCoinGame()) return "";
  const result = session.coinResult;
  const lost = result?.matched === false;
  const count = session.bonus;
  const status = coinMotion ? "동전이 뒤집히는 중" : result
    ? `${COIN_SIDES[result.outcome]} · ${lost ? "도전 실패" : `${count}회 연속 성공`}` : "동전의 앞뒷면을 맞혀보세요.";
  const face = result?.outcome ?? 0;
  const picks = !lost && count < 3 && !coinMotion
    ? button("앞면", "flipCoin", 0, "primary") + button("뒷면", "flipCoin", 1, "primary") : "";
  const exit = coinMotion ? "" : count > 0
    ? button(`${money(COIN_REWARDS[count])} 받기`, "bonusClaim", COIN_REWARDS[count])
    : button(lost ? "도전 마치기" : "건너뛰기", "skip");
  return `<section class="coin-game" aria-label="동전 게임"><h3>동전 정원</h3>
    <div class="coin-stand"><span class="coin ${coinMotion ? "coin--flipping" : ""} ${face ? "coin--tails" : ""}" aria-hidden="true">
    <span class="coin-face coin-heads">✦</span><span class="coin-face coin-tails">♧</span>
    </span></div><p role="status">${status}</p>
    <div class="coin-actions">${picks}${exit}</div></section>`;
}

async function flipCoin(guess, outcome = Math.floor(Math.random() * 2)) {
  if (!atCoinGame() || coinMotion || session.bonus >= 3 || session.coinResult?.matched === false || ![0, 1].includes(guess)) return;
  coinMotion = true;
  try {
    render();
    await waitForAnimation(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? 60 : 620);
    mutate(() => {
      const matched = guess === outcome;
      session.coinResult = { outcome, matched };
      session.bonus = matched ? session.bonus + 1 : 0;
      coinMotion = false;
    });
  } finally {
    coinMotion = false;
  }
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

function boardPawnAnchor(id, occupants) {
  const [row, col] = position(id);
  const sides = [];
  if (row === 1) sides.push("board-pawn-anchor--top");
  if (row === 9) sides.push("board-pawn-anchor--bottom");
  if (col === 1) sides.push("board-pawn-anchor--left");
  if (col === 9) sides.push("board-pawn-anchor--right");
  const active = session.phase === "won" ? -1 : playerIndex();
  const turnPawn = occupants.find(({ index }) => index === active);
  const marker = turnPawn ?? occupants[0];
  return `<span class="board-pawn-anchor ${sides.join(" ")}${turnPawn ? " board-pawn-anchor--turn" : ""}" data-pawn-tile="${id}" aria-hidden="true"
    style="grid-area:${row}/${col};--pawn-marker:${PIECES[marker.index]}">
    <span class="board-pawn-group ${occupants.length > 2 ? "board-pawn-group--crowded" : occupants.length === 2 ? "board-pawn-group--shared" : ""}">${occupants.map(({ index, name, moving }) =>
      pawnIcon(index, name, moving ? "pawn--active pawn--hop" : index === active ? "pawn--active" : "")).join("")}</span>
  </span>`;
}

function tilePalette(tile) {
  return tile.kind === "city" ? GROUPS[tile.group] : TOURIST_PALETTE[tile.kind] ?? { tile: "#e5d9b9", ink: "#324037" };
}

function cityPicker(slots, active) {
  if (!active) return "";
  const tabs = slots.length > 1 ? `<div class="city-pick-tabs">${slots.map(slot => {
    const picked = pickedCity(slot.key, slots);
    return button(picked ? `${slot.label} · ${picked.name}` : slot.label, "pickSlot", slot.key, slot === active ? "primary" : "");
  }).join("")}</div>` : "";
  return `<section class="city-picker" aria-label="${active.label}">
    <h3>${active.label}</h3>${tabs}
    <div class="city-picker-grid" data-pick-slot="${active.key}">${active.choices.map(tile => {
      const property = estate(tile.id);
      const owner = property?.owner;
      const color = tilePalette(tile).tile;
      const chosen = session.cityPicks?.[active.key] === tile.id;
      const structures = owner == null ? [] : development(tile, property).pieces;
      const caption = owner != null ? escapeText(seat(owner).name) : KIND[tile.kind]?.[1] ?? "주인 없음";
      return `<button class="city-pick-card" type="button" data-action="pickCity" data-value="${tile.id}"
        aria-pressed="${chosen}" style="--pick-color:${color};--piece-color:${owner == null ? color : PIECES[owner]}">
        <strong>${tile.name}</strong>${structures.length ? `<span class="piece-row">${structures.map(miniature).join("")}</span>` : ""}
        <span>${caption}</span>
      </button>`;
    }).join("")}</div>
  </section>`;
}

function cityPickHint() {
  const slots = citySlots();
  const slot = activeCitySlot(slots);
  if (!slot) return "";
  if (slots.length > 1) {
    return `<p class="city-pick-hint">${slots.map(choice => `${choice.label}: <strong>${pickedCity(choice.key, slots)?.name ?? "선택 전"}</strong>`).join("<br>")}</p>`;
  }
  const chosen = pickedCity();
  return `<p class="city-pick-hint">${chosen ? `선택한 칸 <strong>${chosen.name}</strong>` : "강조된 보드 칸이나 중앙의 도시 카드를 선택하세요."}</p>`;
}

function renderBoard(due = pendingToll()) {
  const expected = session?.phase === "move" ? session.target : null;
  const slots = citySlots();
  const active = activeCitySlot(slots);
  const candidates = new Set(active?.choices.map(tile => tile.id));
  const previousPicker = board.querySelector(".city-picker-grid");
  const pickerScroll = previousPicker?.dataset.pickSlot === active?.key ? previousPicker?.scrollTop : 0;
  const center = `<div class="center ${atCoinGame() ? "center--coin" : ""} ${active ? "center--picking" : ""} ${due ? "center--toll" : ""}"><div class="center-inner">
    <div class="center-symbol" aria-hidden="true">✧</div><h2>한바퀴</h2><p>가족 부동산 보드게임</p>
    </div>${due ? tollNotice(due, true) : tabletopStatus()}${actionToast()}${coinGame()}${cityPicker(slots, active)}
    ${actionFeedback?.flows.some(flow => flow.from.account === null || flow.to.account === null)
      ? '<span class="action-bank" data-effect-bank aria-hidden="true">Ⓜ 은행</span>' : ""}</div>`;
  const occupantsByTile = boardOccupants();
  const squares = tiles.map(tile => {
    const [row, col] = position(tile.id);
    const property = session && isProperty(tile) ? estate(tile.id) : null;
    const occupants = occupantsByTile.get(tile.id) ?? [];
    const special = KIND[tile.kind];
    const palette = tilePalette(tile);
    const owner = property?.owner ?? null;
    const ownerText = owner === null ? "" : seat(owner).name;
    const structures = owner === null ? null : development(tile, property);
    const caption = structures ? "" : special?.[1] ?? (tile.kind === "city" ? "" : "관광지");
    const highlight = expected === tile.id;
    const events = cityEvents(tile.id);
    const movingTile = diceMotion?.position === tile.id;
    const onBoard = !diceMotion || diceMotion.position === null;
    const currentTile = session && onBoard && seat(acting()).alive && session.phase !== "won" && current().pos === tile.id;
    const hasTurnLight = currentTile || movingTile;
    const onTrail = diceMotion?.path?.slice(Math.max(0, diceMotion.step - 4), diceMotion.step).includes(tile.id) && !movingTile;
    const locationLabel = movingTile ? "이동" : currentTile ? (session.landing === tile.id ? "도착" : "현재") : highlight ? "목적지" : "";
    const feedbackHere = actionFeedback?.tile === tile.id;
    const attackTarget = session?.attack?.target === tile.id;
    const tollHere = due?.tile.id === tile.id;
    const ownerTag = tollHere ? (session.team ? `${ownerText} 소유` : `${due.recipient + 1}번 소유`) : "";
    const candidate = candidates.has(tile.id);
    const picked = candidate && session.cityPicks?.[active.key] === tile.id;
    return `<button type="button" class="tile tile--${tile.kind} ${tile.id % 8 === 0 ? "corner" : ""} ${highlight ? "emphasis" : ""} ${currentTile ? "tile--current" : ""} ${movingTile ? "tile--step" : ""} ${onTrail ? "tile--trail" : ""} ${feedbackHere ? "tile--feedback" : ""} ${structures ? "owned" : ""} ${candidate ? "tile--candidate" : active ? "tile--outside-picker" : ""} ${picked ? "tile--picked" : ""} ${tollHere ? "tile--toll-due" : ""}"
      data-action="tile" data-value="${tile.id}" style="grid-area:${row}/${col};--tile-color:${palette.tile};--tile-ink:${palette.ink};--piece-color:${owner === null ? palette.tile : PIECES[owner]}"
      ${currentTile ? 'aria-current="location"' : ""}
      ${candidate ? `aria-pressed="${picked}"` : active ? 'aria-disabled="true" tabindex="-1"' : ""}
      aria-label="${tile.id}번 ${tile.name}${palette.name ? ", " + palette.name + " 그룹" : ""}${ownerText ? ", " + escapeText(ownerText) + " 소유, " + structures.label : ""}${events.length ? ", " + events.map(event => event.detail).join(", ") : ""}${occupants.length ? ", 말 " + occupants.map(({ index, name }) => `${index + 1}번 ${escapeText(name)}`).join(", ") : ""}${locationLabel ? ", " + locationLabel : ""}${attackTarget ? ", 공격 대상" : ""}">
      ${hasTurnLight ? '<span class="tile-turn-light" aria-hidden="true"></span>' : ""}
      ${tollHere ? `<span class="tile-owner-tag">${escapeText(ownerTag)}</span>` : locationLabel ? `<span class="tile-locator">${locationLabel}</span>` : ""}
      ${attackTarget ? '<span class="tile-attack-tag">공격 대상</span>' : ""}
      ${candidate ? `<span class="tile-pick-tag">${picked ? "선택됨" : "선택"}</span>` : ""}
      ${special ? `<span class="tile-icon" aria-hidden="true">${special[0]}</span>` : ""}
      <span class="tile-name">${tile.name}</span>
      ${caption ? `<span class="tile-meta">${escapeText(caption)}</span>` : ""}
      ${structures ? `<span class="piece-row tile-buildings" title="${structures.label}">
        ${structures.pieces.map(miniature).join("")}
        ${structures.pieces.length === 1 ? `<span class="tile-building-name">${structures.label}</span>` : ""}
      </span>` : ""}
      ${eventBadges(events)}
    </button>`;
  }).join("");
  const pawns = [...occupantsByTile].map(([id, occupants]) => boardPawnAnchor(id, occupants)).join("");
  board.innerHTML = center + squares + pawns;
  if (pickerScroll) board.querySelector(".city-picker-grid").scrollTop = pickerScroll;
}

function buildableItems(tile, immediate = false) {
  const existing = estate(tile.id).buildings;
  const permitted = immediate ? [] : [1, 2, 3].filter(item => item <= current().laps + 1 && !existing.includes(item));
  if ((immediate || current().laps >= 3) && [1, 2, 3].every(item => existing.includes(item)) && !existing.includes(4)) permitted.push(4);
  return permitted;
}

function buildOptions(tile, immediate = false) {
  const permitted = buildableItems(tile, immediate);
  if (!permitted.length) return "";
  return `<fieldset class="fields building-choices" style="--piece-color:${PIECES[acting()]}"><legend>건물 선택</legend>${permitted.map(item =>
    `<label class="building-choice"><input type="checkbox" data-building value="${item}">
      <span class="miniature-well">${miniature(MINIATURES[item])}</span><span><strong>${ITEMS[item]}</strong><small>${money(session.deeds[tile.id].costs[item])}</small></span>
    </label>`).join("")}</fieldset>`;
}

function renderSetup() {
  const team = config.mode === "team";
  return `<form id="setup" class="panel">
    <h2>새 게임</h2><p>한 화면에서 돌아가며 플레이하세요.</p>
    <fieldset><legend>게임 모드</legend><div class="choice">
      <label><input type="radio" name="mode" value="solo" ${!team ? "checked" : ""}> 개인전</label>
      <label><input type="radio" name="mode" value="team" ${team ? "checked" : ""}> 2:2 팀전</label>
    </div></fieldset>
    ${team ? "" : `<label>인원<select name="count">${[2, 3, 4].map(count => `<option value="${count}" ${count === config.count ? "selected" : ""}>${count}명</option>`).join("")}</select></label>`}
    <div class="fields two">${config.names.slice(0, team ? 4 : config.count).map((name, index) => {
      const label = team ? `${index < 2 ? "초록 팀" : "테라코타 팀"} · ${index % 2 + 1}번` : `${index + 1}번 플레이어`;
      return `<label><span class="setup-player-label">${pawnIcon(index)}${label}</span><input name="name${index}" maxlength="18" placeholder="이름" value="${escapeText(name)}"></label>`;
    }).join("")}</div>
    <fieldset><legend>게임 옵션</legend>
      <label class="setup-switch"><input type="checkbox" name="allowTakeover" ${config.allowTakeover ? "checked" : ""} aria-describedby="takeover-help">
        <span>강제 인수 허용</span></label>
      <p id="takeover-help" class="setup-help">켜면 통행료를 낸 뒤 상대 일반도시의 인수를 선택할 수 있습니다.</p>
      <label class="setup-switch"><input type="checkbox" name="allowAttackCards" ${config.allowAttackCards ? "checked" : ""}><span>공격 포춘카드 허용</span></label>
      <label class="setup-switch"><input type="checkbox" name="monopolyVictory" ${config.monopolyVictory ? "checked" : ""}><span>독점 즉시 승리</span></label>
      <div class="time-setup"><label class="setup-switch"><input type="checkbox" name="useTimeLimit" ${config.useTimeLimit ? "checked" : ""}><span>제한 시간 사용</span></label>
        <select name="timeLimitMinutes" aria-label="제한 시간" ${config.useTimeLimit ? "" : "disabled"}>
          ${TIME_LIMIT_CHOICES.map(minutes => `<option value="${minutes}" ${minutes === config.timeLimitMinutes ? "selected" : ""}>${minutes}분</option>`).join("")}
        </select></div>
    </fieldset>
    <p class="setup-cash">시작 자금 <strong>${team ? "팀당" : "1인당"} ${money(STARTING_CASH)}</strong></p>
    <button class="button primary full" type="submit">게임 시작</button>
  </form><section class="panel"><h3>플레이 준비</h3><p>주사위 굴리기 버튼이나 스페이스바를 누르세요. 말이 도착하면 그 칸에서 할 행동을 직접 선택합니다.</p></section>`;
}

function diceDisplay() {
  const rolling = diceMotion?.rolling === true;
  const faces = rolling ? [3, 5] : session.lastRoll;
  const dice = (faces ?? [null, null]).map((face, index) => `<span class="die die--${index + 1}" aria-hidden="true">
    ${face ? DICE_PIPS[face].map(pip => `<i class="die-pip" style="grid-area:${Math.ceil(pip / 3)}/${(pip - 1) % 3 + 1}"></i>`).join("") : '<span class="die-empty">?</span>'}</span>`).join("");
  const result = rolling ? "주사위 굴리는 중" : faces ? `${faces[0]} + ${faces[1]} = ${faces[0] + faces[1]}` : "주사위 두 개";
  return `<div class="dice-tray ${rolling ? "dice-tray--rolling" : ""}">
    <span class="dice-pair">${dice}</span><strong class="dice-result">${result}</strong>
  </div>`;
}

function rollPanel() {
  const pawn = current();
  const escape = seat(acting()).held === "escape";
  return `<h3>${pawn.jail ? "무인도" : "주사위"}</h3>
    <p>${pawn.jail ? `남은 대기 ${pawn.jail}회. 두 눈이 같으면 탈출합니다.` : "주사위를 굴리면 나온 눈의 합만큼 이동합니다."}</p>
    ${button("주사위 굴리기", "throwDice", "", "primary full")}
    ${pawn.jail ? `<div class="action-grid">
      ${button("이번 차례 대기", "wait")}
      ${button("보석금 20만", "bail", "", "", funds() < TAX)}
      ${escape ? button("탈출 카드 사용", "escape") : ""}
    </div>` : ""}`;
}

function cityPanel(tile) {
  const property = estate(tile.id);
  const id = tile.id;
  const actions = [];
  let description = "";
  let fields = "";
  if (property.owner === null) {
    const cost = tile.kind === "city" ? session.deeds[id].costs[0] : TOURIST_PRICE;
    description = `구매비 ${money(cost)}`;
    if (tile.kind === "city") fields = buildOptions(tile);
    actions.push(button("구매 확정", "buy", id, "primary", funds() < cost), button("구매 건너뛰기", "skip"));
  } else {
    description = `${seat(acting()).name} 소유 · 통행료 없음`;
    if (tile.kind === "city" && session.moveSource !== "hostTour") fields = buildOptions(tile);
    if (fields) actions.push(button("건설 확정", "build", id, "primary"));
    actions.push(button("처리 완료", "skip"));
  }
  const tone = property.owner === null ? "purchase" : "own";
  const status = tone === "purchase" ? "매입 가능" : session.team ? "우리 팀 땅" : "내 땅";
  const summary = `<div class="arrival-scene arrival-scene--${tone}"><small>${status}</small>
    <h3>${tile.name}</h3><p>${escapeText(description)}</p></div>`;
  return `${summary}${eventBadges(cityEvents(id), true)}${fields}<div class="action-grid">${actions.join("")}
    ${button("도시증서", "deed", id)}</div>`;
}

function landPanel() {
  const tile = tiles[current().pos];
  if (isProperty(tile)) return cityPanel(tile);
  let body = "";
  if (tile.kind === "card") {
    const available = session.deck.length || session.discard.length;
    body = `<p>뒤집을 카드를 고르세요. 남은 카드 ${session.deck.length}장.</p><div class="action-grid">${available
      ? (session.deck.length ? Array.from({ length: Math.min(3, session.deck.length) }, (_, index) => button(`◇ 카드 ${index + 1}`, "draw", index, "primary")).join("") : button("카드 다시 섞어 뽑기", "draw", -1, "primary"))
      : button("처리 완료", "skip")}</div>`;
  } else if (tile.kind === "host") {
    body = hostableCities().length ? `${cityPickHint()}
      <div class="action-grid">${button("10만 내고 개최", "host", "", "primary", funds() < TRAVEL_FEE || !pickedCity())}${button("건너뛰기", "skip")}</div>`
      : `<p>개최할 수 있는 도시가 없습니다.</p>${button("처리 완료", "skip")}`;
  } else if (tile.kind === "travel") {
    body = `<p>10만 마블을 내면 다음 차례에 원하는 칸으로 이동합니다.</p><div class="action-grid">
      ${button("여행 예약", "reserve", "", "primary", funds() < TRAVEL_FEE)}${button("건너뛰기", "skip")}</div>`;
  } else if (tile.kind === "bonus") {
    body = '<p>게임판 중앙에서 동전의 앞뒷면을 고르세요. 최대 세 번 연속 도전할 수 있습니다.</p>';
  } else if (tile.kind === "start") {
    const choices = buildableCities();
    body = choices.length ? `<p>내 도시 한 곳에 건설할 수 있습니다.</p>${cityPickHint()}
      <div class="action-grid">${button("건설할 도시 확정", "chooseBuild", "", "primary", !pickedCity())}${button("건너뛰기", "skip")}</div>` : button("처리 완료", "skip");
  }
  return `<h3>${tile.name}</h3>${body}`;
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
  if (!action) return "";
  const label = action === "block" ? "이 카드로 방어" : "보관 카드 사용";
  return button(label, "useFortune", account, style);
}

function activateHeld(account) {
  const action = heldAction(account);
  if (!action) throw new Error("지금은 이 카드를 사용할 수 없습니다.");
  actions[action](current().pos);
}

function fortuneFace(cardId, compact = false) {
  const [title, instructions, type] = cards[cardId];
  const style = type === "공격" ? "attack" : type === "보관" ? "hold" : "command";
  return `<span class="fortune-face fortune-face--${style}">
    <span class="fortune-kicker">${type} 카드</span><strong>${title}</strong>
    ${compact ? "" : `<span class="fortune-instructions">${instructions}</span>`}</span>`;
}

function openFortune(account) {
  const cardId = seat(account)?.held;
  if (!cardId) return;
  showDialog(`<div class="dialog-head"><h2>${escapeText(seat(account).name)} · 보관 카드</h2>${button("닫기", "close")}</div>
    ${fortuneFace(cardId)}<div class="action-grid">${heldButton(account, "primary")}</div>`);
}

function cardPanel() {
  const [title, , type] = cards[session.card];
  if (session.phase === "card") {
    const held = seat(acting()).held;
    const destination = fortuneDestination(session.card);
    const label = destination ? `${tiles[destination[0]].name} 이동`
      : type === "보관" ? (held ? "기존 카드 대신 보관" : "이 카드 보관") : "장려금 받기";
    return `${fortuneFace(session.card)}<div class="action-grid">
      ${button(label, "resolve", "", "primary")}
      ${type === "보관" ? button(held ? "기존 카드 유지" : "카드 반납", "discard") : ""}</div>`;
  }
  if (session.phase === "defend") {
    const { target, owner } = session.attack;
    return `${fortuneFace(session.card)}<p>${escapeText(seat(owner).name)}의 ${tiles[target].name} · 방어 여부를 선택하세요.</p>
      <div class="action-grid">${heldButton(owner, "primary")}${button("방어 없이 적용", "unblocked")}</div>`;
  }
  const slots = citySlots();
  if (!activeCitySlot(slots)) return `<h3>${title}</h3><p>선택 가능한 도시가 없습니다.</p>${button("카드 반납", "noTarget")}`;
  const gift = session.card === "give";
  const organize = session.card === "organize";
  const recipient = session.giftRecipient ?? otherAccounts()[0];
  const players = gift ? `<p>받을 상대</p><div class="action-grid">${otherAccounts().map(index =>
    button(seat(index).name, "giftRecipient", index, index === recipient ? "pick-recipient--active" : "")).join("")}</div>` : "";
  const disabled = slots.some(slot => !pickedCity(slot.key, slots)) || (organize && funds() < TRAVEL_FEE);
  return `${fortuneFace(session.card)}${cityPickHint()}${players}
    <div class="action-grid">${button("선택한 도시 확정", "attack", "", "primary", disabled)}</div>`;

}

function turnPanel(due = pendingToll()) {
  const phase = session.phase;
  const tile = tiles[current().pos];
  if (diceMotion) return `<p class="motion-status">${diceMotion.rolling ? "두 주사위를 굴리고 있습니다." : `${tiles[session.target].name}(으)로 이동 중`}</p>`;
  if (phase === "roll") return rollPanel();
  if (phase === "land") return landPanel();
  if (phase === "move") {
    return `<h3>말 이동</h3><p>게임판에서 표시된 <strong>${tiles[session.target].name}</strong> 칸을 눌러 말을 옮기세요.</p>
      ${button(`${tiles[session.target].name}(으)로 이동`, "move", session.target, "primary")}`;
  }
  if (phase === "travel") {
    return `<h3>여행 목적지 선택</h3>${cityPickHint()}
      ${button("선택한 칸으로 이동", "travelMove", "", "primary", !pickedCity())}`;
  }
  if (phase === "salary") {
    return `<h3>출발지 월급</h3><p>출발지를 지난 차례의 월급을 정산합니다.</p><div class="action-grid">
      ${button("30만 마블 받기", "salary", "", "primary")}
      ${seat(acting()).held === "boost" ? button("두 배 카드로 60만 받기", "boost") : ""}</div>`;
  }
  if (phase === "pay") {
    const debt = session.debt;
    const canPay = funds() >= debt.amount;
    const available = sellable();
    const summary = due ? tollNotice(due) : `<div class="arrival-scene arrival-scene--toll"><small>${debt.after === "offer" ? "통행료 정산" : "세금 정산"}</small>
      <h3>${money(debt.amount)}</h3><p>${escapeText(seat(debt.from).name)} → ${debt.to === null ? "은행" : escapeText(seat(debt.to).name)}</p></div>`;
    return `${summary}${due ? eventBadges(cityEvents(tile.id), true) : ""}
      ${canPay ? `<div class="action-grid">${button("지불 확정", "pay", "", "primary")}
        ${due ? button("도시증서", "deed", tile.id) : ""}</div>` : `<p class="warning">잔액이 ${money(debt.amount - funds())} 부족합니다.</p>
        ${available.length ? `<div class="action-grid">${available.map(other => button(`${other.name} 매각 · ${money(saleValue(other))}`, "sell", other.id)).join("")}</div>`
          : button("잔액 지급 및 파산", "bankrupt", "", "danger")}
        ${due ? button("도시증서", "deed", tile.id) : ""}`}
      ${heldAction(acting()) ? `<div class="action-grid">${heldButton(acting())}</div>` : ""}`;
  }
  if (phase === "offer") {
    const eligible = canTakeOver(tile);
    const cost = eligible ? sumDeed(tile.id, "takeovers") : 0;
    return `<h3>${eligible ? "인수 선택" : "정산 완료"}</h3>${eligible ? `<p>${tile.name} 인수비 ${money(cost)}</p>` : ""}
      <div class="action-grid">${eligible ? button("인수 확정", "take", tile.id, "primary", funds() < cost) : ""}
      ${button(eligible ? "인수 건너뛰기" : "처리 완료", "skip")}</div>`;
  }
  if (phase === "buildAt" || phase === "upgrade") {
    const target = phase === "upgrade" ? tile : tiles[session.selected];
    const choices = buildOptions(target, phase === "upgrade");
    return `<h3>${target.name} 건설</h3>${choices || "<p>현재 지을 수 있는 건물이 없습니다.</p>"}
      <div class="action-grid">${choices ? button("건설 확정", "build", target.id, "primary") : ""}${button("건너뛰기", "skip")}</div>`;
  }
  if (["card", "cardTarget", "defend"].includes(phase)) return cardPanel();
  if (phase === "won") {
    return `<h3>${session.timeExpired ? "제한 시간 종료" : "게임 종료"}</h3><p>${session.winners.map(([name, reason]) => escapeText(`${name} · ${reason}`)).join("<br>")}</p>`;
  }
  return `<h3>턴 마무리</h3><p>${session.extra ? "더블입니다. 다시 굴리거나 차례를 넘기세요." : "이번 차례의 처리를 마쳤습니다."}</p>
    <div class="action-grid">${session.extra ? button("한 번 더 굴리기", "throwDice", "", "primary") : ""}
    ${button("다음 사람에게 넘기기", "next", "", session.extra ? "" : "primary")}${button("승리 조건 확인", "victory")}</div>`;
}

function renderSeats(due = pendingToll()) {
  const positions = session?.players.length === 2 ? ["top", "bottom"]
    : session?.players.length === 3 ? ["top", "right", "left"] : ["top", "right", "bottom", "left"];
  const assignments = Object.fromEntries(positions.map((position, index) => [position, session ? index : undefined]));
  document.querySelector("#player-table").classList.toggle("player-table--seated", Boolean(session));
  for (const position of ["top", "left", "right", "bottom"]) {
    const element = document.querySelector("#seat-" + position);
    const index = assignments[position];
    const previousHand = element.querySelector(".deed-hand");
    const scroll = previousHand ? [previousHand.scrollLeft, previousHand.scrollTop] : null;
    element.hidden = index === undefined;
    element.innerHTML = index === undefined ? "" : seatPanel(index, due);
    if (scroll) element.querySelector(".deed-hand")?.scrollTo(...scroll);
  }
}

function ownedDeedCard(tile, tollTarget) {
  const property = estate(tile.id);
  const structures = development(tile, property);
  const city = tile.kind === "city";
  const rate = city ? sumDeed(tile.id, "tolls") : TOURIST_TOLLS[level(tile)];
  const color = city ? GROUPS[tile.group].tile : TOURIST_PALETTE[tile.kind].tile;
  return `<button type="button" class="deed-card${tollTarget === tile.id ? " deed-card--toll" : ""}" data-action="deed" data-value="${tile.id}" style="--deed-color:${color}"
    aria-label="${tile.name} 증서, ${structures.label}, 기본 통행료 ${money(rate)}">
    <span class="deed-card-title"><strong>${tile.name}</strong><small>소유 증서</small></span>
    <span class="deed-card-seal">${structures.pieces.map(miniature).join("")}</span>
    <span class="deed-card-state">${structures.label}</span>
    <span class="deed-card-rate">기본 통행료 <b>${money(rate)}</b></span>
  </button>`;
}

function deedHand(account, tollTarget) {
  const groups = DEED_GROUPS.map(({ label, color, cities }) => {
    const properties = cities.filter(tile => estate(tile.id).owner === account);
    if (!properties.length) return "";
    const complete = properties.length === cities.length;
    const count = `${properties.length}/${cities.length}`;
    return `<section class="deed-group ${complete ? "deed-group--complete" : ""}" aria-label="${label} ${count}" style="--deed-group-color:${color}">
      <span class="deed-group-label"><strong>${label}</strong><span>${count}</span>${complete ? '<span aria-hidden="true">✓</span>' : ""}</span>
      <ul class="deed-group-cards">${properties.map(tile => `<li>${ownedDeedCard(tile, tollTarget)}</li>`).join("")}</ul>
    </section>`;
  }).join("");
  return groups ? `<div class="deed-hand">${groups}</div>` : '<p class="seat-empty">소유 증서 없음</p>';
}

function seatPanel(index, due = pendingToll()) {
  const player = session.players[index];
  const account = seat(player.account);
  const active = index === playerIndex() && session.phase !== "won";
  const receivesToll = due?.recipient === index;
  const displayedCard = account.held ? `<button type="button" class="held-card" data-action="fortune" data-value="${player.account}"
    aria-label="${escapeText(account.name)}의 보관 포춘카드: ${cards[account.held][0]}">${fortuneFace(account.held, true)}</button>
    ${heldAction(player.account) ? `<div class="held-action">${heldButton(player.account)}</div>` : ""}`
    : "";
  return `<section class="seat-card ${active ? "seat-card--active" : ""} ${receivesToll ? "seat-card--toll-owner" : ""}" data-effect-player="${index}" style="--seat-color:${PIECES[index]};--piece-color:${PIECES[player.account]}">
    <div class="seat-identity"><header class="seat-heading">${pawnIcon(index, player.name)}<span><strong>${escapeText(player.name)}</strong>
    ${session.team ? `<small>${escapeText(account.name)} 공동 자산</small>` : ""}</span>
    ${active ? '<span class="seat-turn">차례</span>' : receivesToll ? '<span class="seat-turn seat-toll-owner">소유자</span>' : ""}</header>
    <div class="seat-balance">${account.alive ? money(account.cash) : "파산"}
      ${actionFeedback?.deltas[player.account] ? `<small class="balance-delta ${actionFeedback.deltas[player.account] > 0 ? "balance-delta--gain" : "balance-delta--loss"}">${actionFeedback.deltas[player.account] > 0 ? "+" : "−"}${money(Math.abs(actionFeedback.deltas[player.account]))}</small>` : ""}</div>
    </div>${deedHand(player.account, receivesToll ? due.tile.id : null)}${displayedCard ? `<div class="seat-fortune">${displayedCard}</div>` : ""}
  </section>`;
}

function renderHistory() {
  return `<section class="panel"><details><summary>정산 기록 (${session.history.length})</summary>
    ${session.history.length ? `<ol class="history">${session.history.map(entry => `<li><span>${escapeText(entry.label)}<br><small>${escapeText(entry.path)}</small></span><b>${money(entry.amount)}</b></li>`).join("")}</ol>` : "<p>아직 정산한 거래가 없습니다.</p>"}
    </details><div class="action-grid">
      ${button("직전 조작 되돌리기", "undo", "", "", !previous)}
      ${session.phase === "done" ? button("시간제 종료", "end") : ""}</div></section>`;
}

function render() {
  if (!actionFeedback) actionEffects?.replaceChildren();
  const due = pendingToll();
  renderSeats(due);
  renderBoard(due);
  document.querySelector("#game-mode-label").textContent = session ? (session.team ? "4인 · 2:2 팀전" : `${session.players.length}인 · 개인전`) : "개인전 · 2:2 팀전";
  document.querySelector("#reset-button").hidden = !session;
  if (!session) {
    sidebar.innerHTML = renderSetup();
    markSpaceAction();
    refreshClock();
    return;
  }
  const pawn = current();
  sidebar.innerHTML = `<section class="panel"><p class="eyebrow">차례 ${session.turn} · ${escapeText(tiles[pawn.pos].name)}</p>
    <h2 class="turn-player">${pawnIcon(playerIndex())} ${escapeText(pawn.name)}</h2>
    <p class="piece-info">${session.team ? escapeText(seat(acting()).name) + " · " : ""}${pawn.laps + 1}번째 바퀴 · <strong>${money(funds())}</strong></p>
    <div id="turn-controls" aria-live="polite" aria-atomic="true">${session.phase === "roll" || session.lastRoll || diceMotion ? diceDisplay() : ""}
    ${actionFeedback ? `<p class="action-confirmation action-confirmation--${actionFeedback.kind}">${actionFeedback.label}${actionFeedback.amount === null ? "" : ` · ${money(actionFeedback.amount)}`}
      ${[actionFeedback.path, ...actionFeedback.ownershipPaths].map(line => `<small>${escapeText(line)}</small>`).join("")}</p>` : ""}
    ${message ? `<p class="warning">${escapeText(message)}</p>` : ""}${turnPanel(due)}</div></section>
    ${renderHistory()}`;
  markSpaceAction();
  refreshClock();
}

function mutate(callback, action, id) {
  if (finishElapsedGame()) {
    render();
    return;
  }
  const before = session ? structuredClone(session) : null;
  const lastFeedback = actionFeedback;
  message = "";
  try {
    const changed = callback();
    if (changed !== false) {
      previous = before;
      actionFeedback = gameActionFeedback(action, id, before);
      if (before && session.monopolyVictory !== false && session.phase !== "won" &&
          purchasable.some(tile => before.estates[tile.id].owner !== estate(tile.id).owner)) announceVictory(false, true);
      persist();
    }
  } catch (error) {
    session = before;
    message = error.message || "처리할 수 없습니다.";
  }
  render();
  if (actionFeedback && actionFeedback !== lastFeedback) playActionFeedback(actionFeedback);
}

function canThrowDice() {
  return session && !diceMotion && !coinMotion && !dialog.open && (session.phase === "roll" || (session.phase === "done" && session.extra));
}

function waitForAnimation(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

function randomDice() {
  return [Math.floor(Math.random() * 6) + 1, Math.floor(Math.random() * 6) + 1];
}

async function throwDice(eyes = randomDice()) {
  if (!canThrowDice()) return;
  const before = structuredClone(session);
  const reducedMotion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  diceMotion = { rolling: true, player: playerIndex(), position: null, step: 0 };
  message = "";
  actionFeedback = null;
  try {
    render();
    await waitForAnimation(reducedMotion ? 60 : 620);
    roll(eyes);
    diceMotion.rolling = false;
    if (session.phase === "move") {
      const destination = session.target;
      const start = current().pos;
      const sentToJail = session.moveSource === "jail";
      const path = sentToJail ? [destination]
        : Array.from({ length: eyes[0] + eyes[1] }, (_, index) => (start + index + 1) % tiles.length);
      Object.assign(diceMotion, { destination, path, distance: sentToJail ? 0 : path.length });
      render();
      if (!reducedMotion) {
        for (const [index, tile] of path.entries()) {
          diceMotion.position = tile;
          diceMotion.step = index + 1;
          renderBoard();
          await waitForAnimation(180);
        }
      }
      manualMove(destination);
    }
    previous = before;
    persist();
  } catch (error) {
    session = before;
    message = error.message || "주사위를 굴리지 못했습니다.";
  } finally {
    diceMotion = null;
    render();
  }
}

function applyTollCard() {
  if (heldAction(acting()) !== "tollCard") throw new Error("지금은 통행료 카드를 사용할 수 없습니다.");
  const held = seat(acting()).held;
  session.debt.amount = toll(tiles[current().pos], held);
  useHeld(held);
}

const actions = {
  pickCity,
  pickSlot: key => { if (citySlots().some(slot => slot.key === key)) session.pickSlot = key; },
  giftRecipient: id => { if (session.phase === "cardTarget" && session.card === "give" && otherAccounts().includes(id)) session.giftRecipient = id; },
  useFortune: activateHeld,
  move: manualMove,
  travelMove: () => manualMove(selectCity().id),
  wait: () => { current().jail--; finishArrival(); },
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
  victory: () => announceVictory(),
  finishTimed: () => { dialog.close(); announceVictory(true); },
};

document.addEventListener("click", event => {
  const control = event.target.closest("button[data-action]");
  if (!control || control.disabled || diceMotion || coinMotion) return;
  if (finishElapsedGame()) {
    render();
    return;
  }
  const { action, value } = control.dataset;
  const id = Number(value);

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
    const slot = activeCitySlot(citySlots());
    if (slot) {
      if (slot.choices.some(tile => tile.id === id)) mutate(() => pickCity(id));
    } else if (session?.phase === "move" && session.target === id) mutate(() => manualMove(id));
    else openTile(id);
    return;
  }
  if (action === "deed") {
    openTile(id);
    return;
  }
  if (action === "fortune") {
    openFortune(id);
    return;
  }
  if (action === "useFortune" && dialog.open) dialog.close();
  if (action === "end") {
    showDialog(`<div class="dialog-head"><h2>시간제 종료</h2>${button("닫기", "close")}</div>
      <p>현재 잔액이 가장 많은 플레이어 또는 팀을 승리로 기록할까요?</p>${button("종료 확정", "finishTimed", "", "primary")}`);
    return;
  }
  if (action === "undo" && previous) {
    session = previous;
    previous = null;
    actionFeedback = null;
    message = "직전 조작을 되돌렸습니다.";
    persist();
    render();
    return;
  }
  if (action === "reset") {
    dialog.close();
    session = null;
    previous = null;
    actionFeedback = null;
    message = "";
    persist();
    render();
    return;
  }
  if (session && session.phase !== "won" && actions[action]) mutate(() => actions[action](action === "pickSlot" ? value : id), action, id);
});

dialog.addEventListener("close", markSpaceAction);

document.addEventListener("keydown", event => {
  if ((event.code !== "Space" && event.key !== " ") || event.repeat || event.isComposing) return;
  if (!session || diceMotion || coinMotion) return;
  if (finishElapsedGame()) {
    event.preventDefault();
    render();
    return;
  }
  if (event.target.closest("input, select, textarea, [contenteditable], a, summary, button")) return;
  const action = spaceActionButton();
  if (action) {
    event.preventDefault();
    action.click();
  }
});

function readSetup(form) {
  const data = new FormData(form);
  config.names = config.names.map((name, index) => String(data.get("name" + index) ?? name));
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
  if (field.form?.id !== "setup") return;
  readSetup(field.form);
  if (field.name === "useTimeLimit") field.form.elements.timeLimitMinutes.disabled = !config.useTimeLimit;
  if (["mode", "count"].includes(field.name)) render();
});

document.addEventListener("submit", event => {
  const form = event.target;
  if (form.id !== "setup" || diceMotion) return;
  event.preventDefault();
  readSetup(form);
  mutate(() => { session = createGame(config); });
});

document.querySelector("#rules-button").addEventListener("click", () => !diceMotion && !coinMotion && showDialog(
  `<div class="action-grid">${button("닫기", "close")}</div>` + document.querySelector("#rules-template").innerHTML,
));
document.querySelector("#reset-button").addEventListener("click", () => !diceMotion && !coinMotion && showDialog(
  `<div class="dialog-head"><h2>새 게임</h2>${button("닫기", "close")}</div><p>진행 중인 게임 기록을 지우고 새로 시작할까요?</p>${button("초기화", "reset", "", "danger")}`,
));

document.querySelector("#pawn-legend").innerHTML = PIECES.map((_, index) => pawnIcon(index)).join("");
document.querySelector("#building-legend").innerHTML = MINIATURES.map((kind, index) =>
  `<span><span class="miniature-well">${miniature(kind)}</span>${index === 0 ? "소유 깃발" : ITEMS[index]}</span>`).join("");

if (session?.phase === "card" || session?.phase === "cardTarget") prepareFortune();
if (session?.phase === "move" && ["card", "hostTour", "start", "jail"].includes(session.moveSource)) manualMove(session.target);
prepareArrivalPayment();
render();
