const config = {
  sequence: ["A", "D"],
  maxThreshold: 100,
  sensitivity: 0.01,
  penaltyOnMiss: "reset",
  streakMultiplier: 0.5,
  maxCps: 20,
  tickRate: 30,
  syncRateMs: 100,
  idleReturnRate: 0.35,
  teamSize: 2,
  minTeamToStart: 1,
};

const TEAM_IDS = ["A", "B"];

const screens = {
    menu: document.getElementById("screen-menu"),
    lobby: document.getElementById("screen-lobby"),
    game: document.getElementById("screen-game"),
    result: document.getElementById("screen-result"),
  };

const ui = {
    create: document.getElementById("btn-create"),
    join: document.getElementById("btn-join"),
    joinInput: document.getElementById("join-input"),
    shareLink: document.getElementById("share-link"),
    copy: document.getElementById("btn-copy"),
    ready: document.getElementById("btn-ready"),
    back: document.getElementById("btn-back"),
    connStatus: document.getElementById("conn-status"),
    peerId: document.getElementById("peer-id"),
    nextKey: document.getElementById("next-key"),
    streak: document.getElementById("streak"),
    cps: document.getElementById("cps"),
    opponent: document.getElementById("opponent"),
    teamAScore: document.getElementById("team-a-score"),
    teamBScore: document.getElementById("team-b-score"),
    teamLabel: document.getElementById("team-label"),
    balanceCore: document.getElementById("balance-core"),
    balanceKnot: document.getElementById("balance-knot"),
    feedback: document.getElementById("feedback"),
    btnA: document.getElementById("btn-a"),
    btnD: document.getElementById("btn-d"),
    resultTitle: document.getElementById("result-title"),
    resultDetail: document.getElementById("result-detail"),
    rematch: document.getElementById("btn-rematch"),
    exit: document.getElementById("btn-exit"),
    teamAPlayers: document.getElementById("team-a-players"),
    teamBPlayers: document.getElementById("team-b-players"),
    teamACount: document.getElementById("team-a-count"),
    teamBCount: document.getElementById("team-b-count"),
    teamAColor: document.getElementById("team-a-color"),
    teamBColor: document.getElementById("team-b-color"),
    joinA: document.getElementById("btn-join-a"),
    joinB: document.getElementById("btn-join-b"),
    spectate: document.getElementById("btn-spectate"),
    spectatorCount: document.getElementById("spectator-count"),
    spectatorList: document.getElementById("spectator-list"),
    toast: document.getElementById("toast"),
    teamARoster: document.getElementById("team-a-roster"),
    teamBRoster: document.getElementById("team-b-roster"),
    nickname: document.getElementById("nickname"),
    saveNick: document.getElementById("btn-save-nick"),
    themeToggle: document.getElementById("btn-theme"),
    langSelect: document.getElementById("lang-select"),
  };

let peer = null;
let conn = null;
let isHost = false;
let roomId = null;
let playerId = null;
let hostId = null;
let hostConnections = new Map();

let players = new Map();
let teamConfig = {
  A: { color: "#ff8a00", leaderId: null },
  B: { color: "#4aa3ff", leaderId: null },
};

let localStats = null;
let gameActive = false;
let balance = 0;
let balanceDisplay = 0;
let expectedIndex = 0;
let lastInputAt = 0;
let syncTimer = null;
let gameTimer = null;
let cachedIceServers = null;
let lastTeamStats = {
  A: { score: 0, power: 0 },
  B: { score: 0, power: 0 },
};
let lastPlayerStats = new Map();
let toastTimer = null;
let preferredName = "";
const themeKey = "clickbattle:theme";
const langKey = "clickbattle:lang";
let currentLang = "en";

const i18n = {
  en: {
    tagline: "A/D speed duel over P2P",
    heroPill: "2v2 speed duel",
    heroTitle: "Fast fingers. Real opponents.",
    heroDesc: "Create a lobby and share the link. Or join with a code. First to pull the balance wins.",
    createLobby: "Create lobby",
    join: "Join",
    joinPlaceholder: "Room id",
    hintCreate: "Host a room and share the link",
    hintJoin: "Paste code from your friend",
    fineMenu: "No installs. Works on desktop and mobile.",
    lobbyTitle: "Lobby",
    nicknameLabel: "Your nickname",
    nicknamePlaceholder: "Player name",
    save: "Save",
    nicknameHint: "Visible to everyone in the lobby",
    shareLabel: "Share link",
    copy: "Copy",
    shareHint: "Send this link to your opponent",
    connectionLabel: "Connection",
    connectionHint: "Both players must be connected",
    teamA: "Team A",
    teamB: "Team B",
    team: "Team",
    spectators: "Spectators",
    teamColorHint: "Leader sets team color",
    joinTeamA: "Join Team A",
    joinTeamB: "Join Team B",
    spectate: "Spectate",
    start: "Start",
    back: "Back",
    fineLobby: "Ready up when both teams have 2 players.",
    nextKey: "Next key",
    streak: "Streak",
    cps: "CPS",
    yourTeam: "Your team",
    balanceHint: "Pull the bar to your side by pressing A/D fast",
    clicks: "clicks",
    gameHelp: "Press the glowing key in order: A then D, repeat. Wrong key resets your streak.",
    readyUp: "Ready",
    ready: "Unready",
    chooseTeam: "Choose team",
    spectator: "Spectator",
    inviteCopied: "Invite link copied",
    nicknameSaved: "Nickname saved",
    youWin: "You win!",
    youLost: "You lost",
    teamWins: "Team {team} wins",
    darkMode: "Dark mode",
    lightMode: "Light mode",
  },
  uk: {
    tagline: "Дуель на A/D через P2P",
    heroPill: "2v2 швидка дуель",
    heroTitle: "Швидкі пальці. Реальні суперники.",
    heroDesc: "Створи лобі та поділись посиланням. Або приєднайся за кодом. Хто перетягне шкалу — той перемагає.",
    createLobby: "Створити лобі",
    join: "Приєднатись",
    joinPlaceholder: "Код кімнати",
    hintCreate: "Створи кімнату та надішли посилання",
    hintJoin: "Встав код від друга",
    fineMenu: "Без інсталяцій. Працює на ПК та мобільних.",
    lobbyTitle: "Лобі",
    nicknameLabel: "Твій нік",
    nicknamePlaceholder: "Імʼя гравця",
    save: "Зберегти",
    nicknameHint: "Видно всім у лобі",
    shareLabel: "Посилання",
    copy: "Копіювати",
    shareHint: "Надішли це посилання супернику",
    connectionLabel: "Зʼєднання",
    connectionHint: "Обидва гравці мають бути підключені",
    teamA: "Команда A",
    teamB: "Команда B",
    team: "Команда",
    spectators: "Глядачі",
    teamColorHint: "Лідер обирає колір",
    joinTeamA: "У Команду A",
    joinTeamB: "У Команду B",
    spectate: "Спостерігати",
    start: "Старт",
    back: "Назад",
    fineLobby: "Готовність, коли у командах по 2 гравці.",
    nextKey: "Наступна",
    streak: "Серія",
    cps: "Клік/с",
    yourTeam: "Твоя команда",
    balanceHint: "Тягни шкалу на свій бік, швидко натискаючи A/D",
    clicks: "кліків",
    gameHelp: "Натискай підсвічену клавішу по черзі: A, потім D. Помилка скидає серію.",
    readyUp: "Готовий",
    ready: "Не готовий",
    chooseTeam: "Обери команду",
    spectator: "Глядач",
    inviteCopied: "Посилання скопійовано",
    nicknameSaved: "Нік збережено",
    youWin: "Ти переміг!",
    youLost: "Ти програв",
    teamWins: "Команда {team} перемагає",
    darkMode: "Темна тема",
    lightMode: "Світла тема",
  },
};

function t(key, vars = {}) {
  const entry = i18n[currentLang]?.[key] || i18n.en[key] || "";
  return entry.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
}

  const fallbackIceServers = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
    { urls: "stun:stun3.l.google.com:19302" },
    { urls: "stun:stun4.l.google.com:19302" },
    { urls: "stun:global.stun.twilio.com:3478" },
  ];

  async function getIceServers() {
    if (cachedIceServers) {
      return cachedIceServers;
    }

    let iceServers = fallbackIceServers;
    try {
      const turnResponse = await fetch(
        "https://fulldroper.metered.live/api/v1/turn/credentials?apiKey=84c2ac4f108b58ec5e2f01d93134afd08347"
      );
      const turnServers = await turnResponse.json();
      if (turnServers && !turnServers.error && Array.isArray(turnServers)) {
        iceServers = [...turnServers, ...fallbackIceServers];
      }
    } catch (err) {
      console.warn("TURN server unavailable, using STUN only:", err.message);
    }

    cachedIceServers = iceServers;
    return iceServers;
  }

  function showScreen(name) {
    Object.values(screens).forEach((screen) => screen.classList.remove("is-active"));
    screens[name].classList.add("is-active");
  }

  function setStatus(text) {
    ui.connStatus.textContent = text;
  }

  function updateShareLink(id) {
    const url = new URL(window.location.href);
    url.searchParams.set("room", id);
    ui.shareLink.value = url.toString();
    ui.peerId.textContent = `Room id: ${id}`;
  }

function createPlayer(id, name) {
  return {
    id,
    name,
    team: null,
    role: "spectator",
    ready: false,
    score: 0,
    streak: 0,
    cps: 0,
    clicks: [],
  };
}

function generateNickname() {
  const adjectives = ["Swift", "Rapid", "Neon", "Turbo", "Pulse", "Volt", "Shadow", "Drift"];
  const animals = ["Fox", "Hawk", "Wolf", "Lynx", "Tiger", "Falcon", "Viper", "Raven"];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const suffix = Math.floor(100 + Math.random() * 900);
  return `${pick(adjectives)}${pick(animals)}${suffix}`.slice(0, 18);
}

function loadNickname() {
  const saved = localStorage.getItem("clickbattle:nick");
  preferredName = saved ? saved.trim() : "";
  if (!preferredName) {
    preferredName = generateNickname();
    localStorage.setItem("clickbattle:nick", preferredName);
  }
  if (ui.nickname) {
    ui.nickname.value = preferredName;
  }
}

function saveNickname() {
  if (!ui.nickname) {
    return;
  }
  preferredName = ui.nickname.value.trim() || generateNickname();
  localStorage.setItem("clickbattle:nick", preferredName);
  applyNickname(preferredName);
  showToast(t("nicknameSaved"));
}

  function applyNickname(name) {
    const player = getLocalPlayer();
    if (!player) {
      return;
    }
    player.name = name;
    if (isHost) {
      broadcast({ type: "state", ...serializeState() });
      renderLobby();
    } else {
      sendToHost({ type: "setName", name });
    }
  }

  function getLocalPlayer() {
    return players.get(playerId) || null;
  }

  function resetLocalStats() {
    localStats = {
      score: 0,
      streak: 0,
      cps: 0,
      clicks: [],
    };
  }

  function resetGameState() {
    resetLocalStats();
    balance = 0;
    balanceDisplay = 0;
    expectedIndex = 0;
    lastInputAt = 0;
    lastPlayerStats = new Map();
    ui.feedback.textContent = "";
    lastTeamStats = {
      A: { score: 0, power: 0 },
      B: { score: 0, power: 0 },
    };
    updateHud();
    updateBalance();
  }

function serializeState() {
  return {
    players: Array.from(players.values()).map((player) => ({
      id: player.id,
      name: player.name,
      team: player.team,
      role: player.role,
      ready: player.ready,
    })),
    teams: teamConfig,
    hostId,
  };
}

function applyLanguage(lang) {
  currentLang = i18n[lang] ? lang : "en";
  if (ui.langSelect) {
    ui.langSelect.value = currentLang;
  }

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = value;
    }
  };

  setText("tagline", t("tagline"));
  setText("hero-pill", t("heroPill"));
  setText("hero-title", t("heroTitle"));
  setText("hero-desc", t("heroDesc"));
  setText("hint-create", t("hintCreate"));
  setText("hint-join", t("hintJoin"));
  setText("fine-menu", t("fineMenu"));
  setText("lobby-title", t("lobbyTitle"));
  setText("label-nickname", t("nicknameLabel"));
  setText("hint-nickname", t("nicknameHint"));
  setText("label-share", t("shareLabel"));
  setText("hint-share", t("shareHint"));
  setText("label-connection", t("connectionLabel"));
  setText("hint-connection", t("connectionHint"));
  setText("team-a-title", t("teamA"));
  setText("team-b-title", t("teamB"));
  setText("spectators-title", t("spectators"));
  setText("team-color-hint-a", t("teamColorHint"));
  setText("team-color-hint-b", t("teamColorHint"));
  setText("fine-lobby", t("fineLobby"));
  setText("label-next", t("nextKey"));
  setText("label-streak", t("streak"));
  setText("label-cps", t("cps"));
  setText("label-your-team", t("yourTeam"));
  setText("balance-team-a", t("teamA"));
  setText("balance-team-b", t("teamB"));
  setText("hint-balance", t("balanceHint"));
  setText("roster-team-a", t("teamA"));
  setText("roster-team-b", t("teamB"));
  setText("clicks-a", t("clicks"));
  setText("clicks-b", t("clicks"));
  setText("game-help", t("gameHelp"));

  const joinInput = document.getElementById("join-input");
  if (joinInput) {
    joinInput.placeholder = t("joinPlaceholder");
  }
  if (ui.nickname) {
    ui.nickname.placeholder = t("nicknamePlaceholder");
  }

  if (ui.create) {
    ui.create.textContent = t("createLobby");
  }
  if (ui.join) {
    ui.join.textContent = t("join");
  }
  if (ui.saveNick) {
    ui.saveNick.textContent = t("save");
  }
  if (ui.copy) {
    ui.copy.setAttribute("aria-label", t("copy"));
  }
  if (ui.joinA) {
    ui.joinA.textContent = t("joinTeamA");
  }
  if (ui.joinB) {
    ui.joinB.textContent = t("joinTeamB");
  }
  if (ui.spectate) {
    ui.spectate.textContent = t("spectate");
  }
  if (ui.back) {
    ui.back.textContent = t("back");
  }
  if (ui.ready && ui.ready.disabled) {
    ui.ready.textContent = t("chooseTeam");
  }

  applyTheme(document.body.classList.contains("theme-dark") ? "dark" : "light");
  renderLobby();
  updateHud();
}

function loadLanguage() {
  const saved = localStorage.getItem(langKey);
  const browser = navigator.language && navigator.language.startsWith("uk") ? "uk" : "en";
  const lang = saved || browser;
  applyLanguage(lang);
}

function applyTheme(mode) {
  const isDark = mode === "dark";
  document.body.classList.toggle("theme-dark", isDark);
  if (ui.themeToggle) {
    ui.themeToggle.textContent = isDark ? t("lightMode") : t("darkMode");
  }
}

function loadTheme() {
  const saved = localStorage.getItem(themeKey);
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const mode = saved || (prefersDark ? "dark" : "light");
  applyTheme(mode);
}

function toggleTheme() {
  const next = document.body.classList.contains("theme-dark") ? "light" : "dark";
  localStorage.setItem(themeKey, next);
  applyTheme(next);
}

function applyState(state) {
  players = new Map();
  state.players.forEach((player) => {
    players.set(player.id, {
      ...player,
      score: 0,
      streak: 0,
      cps: 0,
      clicks: [],
    });
  });
  teamConfig = state.teams;
  hostId = state.hostId || hostId;
  updateTeamColors();
  renderLobby();
}

  function updateTeamColors() {
    const root = document.documentElement;
    root.style.setProperty("--team-a", teamConfig.A.color);
    root.style.setProperty("--team-b", teamConfig.B.color);
  }

  function getInputKey(event) {
    if (event.code === "KeyA") {
      return "A";
    }
    if (event.code === "KeyD") {
      return "D";
    }
    const key = event.key.toUpperCase();
    if (key === "A" || key === "D") {
      return key;
    }
    return null;
  }

  function broadcast(payload) {
    hostConnections.forEach((connection) => {
      if (connection.open) {
        connection.send(payload);
      }
    });
  }

  function sendToHost(payload) {
    if (conn && conn.open) {
      conn.send(payload);
    }
  }

  function getTeamMembers(team) {
    return Array.from(players.values()).filter((player) => player.team === team);
  }

function renderPlayerChip(player, options = {}) {
  const chip = document.createElement("div");
  chip.className = "player-chip";
  if (player.ready) {
    chip.classList.add("ready");
  }
  const name = document.createElement("span");
  name.className = "player-name";
  name.textContent = player.name;
  chip.append(name);

  if (player.id === hostId) {
    const crown = document.createElement("span");
    crown.className = "crown";
    crown.title = "Host";
    chip.append(crown);
  }

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = player.ready ? "ready" : player.role;

    if (options.showCps) {
      const cps = document.createElement("span");
      cps.className = "cps";
      cps.textContent = `CPS ${Number(player.cps || 0).toFixed(1)}`;
      chip.append(cps);
    }

  chip.append(badge);
  return chip;
}

  function renderLobby() {
    const teamA = getTeamMembers("A");
    const teamB = getTeamMembers("B");
    const spectators = Array.from(players.values()).filter((player) => player.role === "spectator");

    ui.teamACount.textContent = `${teamA.length}/${config.teamSize}`;
    ui.teamBCount.textContent = `${teamB.length}/${config.teamSize}`;
    ui.spectatorCount.textContent = spectators.length;

    ui.teamAPlayers.innerHTML = "";
    ui.teamBPlayers.innerHTML = "";
    ui.spectatorList.innerHTML = "";

    teamA.forEach((player) => ui.teamAPlayers.append(renderPlayerChip(player)));
    teamB.forEach((player) => ui.teamBPlayers.append(renderPlayerChip(player)));
    spectators.forEach((player) => ui.spectatorList.append(renderPlayerChip(player)));

    const localPlayer = getLocalPlayer();
    const localTeam = localPlayer?.team ?? null;

    ui.joinA.disabled = teamA.length >= config.teamSize || localTeam === "A";
    ui.joinB.disabled = teamB.length >= config.teamSize || localTeam === "B";
    ui.spectate.disabled = localPlayer?.role === "spectator";

    ui.teamAColor.value = teamConfig.A.color;
    ui.teamBColor.value = teamConfig.B.color;
    ui.teamAColor.disabled = teamConfig.A.leaderId !== playerId;
    ui.teamBColor.disabled = teamConfig.B.leaderId !== playerId;

    if (!localPlayer || localPlayer.role !== "player") {
      ui.ready.disabled = true;
      ui.ready.textContent = t("chooseTeam");
    } else {
      ui.ready.disabled = false;
      ui.ready.textContent = localPlayer.ready ? t("ready") : t("readyUp");
    }
  }

  function ensureTeamLeader(team) {
    const members = getTeamMembers(team);
    if (members.length === 0) {
      teamConfig[team].leaderId = null;
      return;
    }
    if (!teamConfig[team].leaderId || !members.find((p) => p.id === teamConfig[team].leaderId)) {
      teamConfig[team].leaderId = members[0].id;
    }
  }

  function setPlayerTeam(player, team) {
    if (team && !TEAM_IDS.includes(team)) {
      return false;
    }

    const previousTeam = player.team;
    if (previousTeam && previousTeam !== team) {
      player.team = null;
      player.role = "spectator";
      player.ready = false;
      ensureTeamLeader(previousTeam);
    }

    if (!team) {
      player.team = null;
      player.role = "spectator";
      player.ready = false;
      return true;
    }

    const members = getTeamMembers(team);
    if (members.length >= config.teamSize && !members.find((p) => p.id === player.id)) {
      return false;
    }

    player.team = team;
    player.role = "player";
    player.ready = false;
    if (!teamConfig[team].leaderId) {
      teamConfig[team].leaderId = player.id;
    }
    return true;
  }

  function updatePlayerStats(player, data) {
    player.score = data.score;
    player.streak = data.streak;
    player.cps = data.cps;
  }

  function canStartGame() {
    const teamA = getTeamMembers("A");
    const teamB = getTeamMembers("B");
    if (teamA.length < config.minTeamToStart || teamB.length < config.minTeamToStart) {
      return false;
    }
    if (teamA.length !== teamB.length) {
      return false;
    }
    return [...teamA, ...teamB].every((player) => player.ready && player.role === "player");
  }

function handleHostMessage(senderId, data) {
  const player = players.get(senderId);
  if (!player || !data || typeof data !== "object") {
    return;
  }

    if (data.type === "joinTeam") {
      setPlayerTeam(player, data.team);
      ensureTeamLeader("A");
      ensureTeamLeader("B");
      broadcast({ type: "state", ...serializeState() });
      renderLobby();
    }

    if (data.type === "spectate") {
      setPlayerTeam(player, null);
      ensureTeamLeader("A");
      ensureTeamLeader("B");
      broadcast({ type: "state", ...serializeState() });
      renderLobby();
    }

    if (data.type === "setColor") {
      const team = data.team;
      if (teamConfig[team]?.leaderId === senderId && /^#[0-9a-fA-F]{6}$/.test(data.color)) {
        teamConfig[team].color = data.color;
        broadcast({ type: "state", ...serializeState() });
        renderLobby();
      }
    }

    if (data.type === "ready") {
      if (player.role === "player") {
        player.ready = Boolean(data.ready);
        broadcast({ type: "state", ...serializeState() });
        renderLobby();
        if (canStartGame()) {
          scheduleStart();
        }
      }
    }

    if (data.type === "tick") {
      updatePlayerStats(player, data);
    }

  if (data.type === "setName") {
    const cleanName = String(data.name || "Player").slice(0, 18).trim() || "Player";
    player.name = cleanName;
    broadcast({ type: "state", ...serializeState() });
    renderLobby();
  }

  if (data.type === "rematch") {
    resetLobbyState();
    broadcast({ type: "rematch" });
  }
}

  async function createPeer() {
    const iceServers = await getIceServers();
    peer = new Peer({
      config: {
        iceServers,
      },
    });

    peer.on("open", (id) => {
      roomId = id;
      hostId = id;
      isHost = true;
      playerId = id;
      const hostName = preferredName || generateNickname();
      players.set(id, createPlayer(id, hostName));
      updateShareLink(id);
      showScreen("lobby");
      setStatus("Waiting for players...");
      renderLobby();
    });

    peer.on("connection", (incoming) => {
      hostConnections.set(incoming.peer, incoming);
      const player = createPlayer(incoming.peer, generateNickname());
      players.set(incoming.peer, player);
      incoming.on("open", () => {
        incoming.send({ type: "welcome", playerId: incoming.peer, ...serializeState() });
        broadcast({ type: "state", ...serializeState() });
        renderLobby();
      });
      incoming.on("data", (data) => handleHostMessage(incoming.peer, data));
      incoming.on("close", () => {
        hostConnections.delete(incoming.peer);
        players.delete(incoming.peer);
        ensureTeamLeader("A");
        ensureTeamLeader("B");
        broadcast({ type: "state", ...serializeState() });
        renderLobby();
      });
    });

    peer.on("error", (err) => {
      console.error(err);
      setStatus("Peer error. Refresh to retry.");
    });
  }

  async function joinPeer(id) {
    const iceServers = await getIceServers();
    peer = new Peer({
      config: {
        iceServers,
      },
    });

    peer.on("open", (ownId) => {
      isHost = false;
      playerId = ownId;
      roomId = id;
      hostId = id;
      conn = peer.connect(id);
      wireConnection();
      showScreen("lobby");
      updateShareLink(id);
      setStatus("Connecting...");
    });

    peer.on("error", (err) => {
      console.error(err);
      setStatus("Peer error. Refresh to retry.");
    });
  }

  function wireConnection() {
    conn.on("open", () => {
      setStatus("Connected");
    });

    conn.on("data", handleClientMessage);
    conn.on("close", () => {
      setStatus("Disconnected");
    });
  }

  function handleClientMessage(data) {
    if (!data || typeof data !== "object") {
      return;
    }

    if (data.type === "welcome") {
      playerId = data.playerId;
      applyState({ players: data.players, teams: data.teams, hostId: data.hostId });
      applyNickname(preferredName || generateNickname());
    }

    if (data.type === "state") {
      applyState({ players: data.players, teams: data.teams, hostId: data.hostId });
    }

    if (data.type === "start") {
      startGameAt(data.at);
    }

    if (data.type === "game") {
      balance = data.balance;
      lastTeamStats = data.teamStats;
      if (data.playerStats) {
        lastPlayerStats = new Map(data.playerStats.map((item) => [item.id, item]));
      }
    }

    if (data.type === "result") {
      showResult(data.winner);
    }

    if (data.type === "rematch") {
      resetLobbyState();
    }
  }

  function scheduleStart() {
    const startAt = Date.now() + 600;
    broadcast({ type: "start", at: startAt });
    startGameAt(startAt);
  }

  function startGameAt(timestamp) {
    resetGameState();
    gameActive = true;
    const localPlayer = getLocalPlayer();
    if (localPlayer) {
      localPlayer.ready = false;
    }
    showScreen("game");

    const delay = Math.max(0, timestamp - Date.now());
    setTimeout(() => {
      startLoops();
    }, delay);
  }

  function startLoops() {
    if (syncTimer) {
      clearInterval(syncTimer);
    }
    if (gameTimer) {
      clearInterval(gameTimer);
    }

    syncTimer = setInterval(sendTick, config.syncRateMs);
    gameTimer = setInterval(gameStep, 1000 / config.tickRate);
    requestAnimationFrame(renderLoop);
  }

  function stopLoops() {
    clearInterval(syncTimer);
    clearInterval(gameTimer);
    syncTimer = null;
    gameTimer = null;
  }

  function sendTick() {
    const localPlayer = getLocalPlayer();
    if (!localPlayer || localPlayer.role !== "player") {
      return;
    }

    const payload = {
      type: "tick",
      score: localStats.score,
      streak: localStats.streak,
      cps: localStats.cps,
    };

    if (isHost) {
      updatePlayerStats(localPlayer, payload);
    } else {
      sendToHost(payload);
    }
  }

  function computeTeamStats() {
    const stats = {
      A: { score: 0, power: 0, cps: 0, count: 0 },
      B: { score: 0, power: 0, cps: 0, count: 0 },
    };

    players.forEach((player) => {
      if (!player.team || player.role !== "player") {
        return;
      }
      const bucket = stats[player.team];
      const playerPower = player.cps + (player.cps > 0 ? player.streak * config.streakMultiplier : 0);
      bucket.score += player.score;
      bucket.power += playerPower;
      bucket.cps += player.cps;
      bucket.count += 1;
    });

    TEAM_IDS.forEach((team) => {
      const bucket = stats[team];
      if (bucket.count > 0) {
        bucket.power = bucket.power / bucket.count;
        bucket.cps = bucket.cps / bucket.count;
      }
    });

    return stats;
  }

  function buildPlayerStatsSnapshot() {
    return Array.from(players.values()).map((player) => ({
      id: player.id,
      name: player.name,
      team: player.team,
      role: player.role,
      cps: player.cps,
      score: player.score,
      streak: player.streak,
    }));
  }

  function gameStep() {
    if (!gameActive) {
      return;
    }

    updateCps();

    if (isHost) {
      const stats = computeTeamStats();
      lastTeamStats = stats;
      const delta = stats.A.power - stats.B.power;
      balance += delta * config.sensitivity;

      if (stats.A.cps + stats.B.cps === 0) {
        balance += (0 - balance) * config.idleReturnRate;
      }

      if (balance >= config.maxThreshold) {
        broadcast({ type: "result", winner: "A" });
        showResult("A");
        return;
      }
      if (balance <= -config.maxThreshold) {
        broadcast({ type: "result", winner: "B" });
        showResult("B");
        return;
      }

      const playerStats = buildPlayerStatsSnapshot();
      lastPlayerStats = new Map(playerStats.map((item) => [item.id, item]));
      broadcast({ type: "game", balance, teamStats: stats, playerStats });
    }

    updateHud();
  }

  function renderLoop() {
    if (!gameActive) {
      return;
    }

    balanceDisplay += (balance - balanceDisplay) * 0.15;
    updateBalance();
    requestAnimationFrame(renderLoop);
  }

  function updateHud() {
    const next = config.sequence[expectedIndex % config.sequence.length];
    const localPlayer = getLocalPlayer();
    ui.nextKey.textContent = next;
    ui.streak.textContent = localStats.streak;
    ui.cps.textContent = localStats.cps.toFixed(1);
    if (ui.teamAScore) {
      ui.teamAScore.textContent = lastTeamStats.A.score;
    }
    if (ui.teamBScore) {
      ui.teamBScore.textContent = lastTeamStats.B.score;
    }
    ui.teamLabel.textContent = localPlayer?.team ? `${t("team")} ${localPlayer.team}` : t("spectator");
    ui.teamLabel.style.color = localPlayer?.team ? teamConfig[localPlayer.team].color : "";
    ui.btnA.classList.toggle("is-next", next === "A");
    ui.btnD.classList.toggle("is-next", next === "D");
    renderRoster();
  }

  function renderRoster() {
    if (!ui.teamARoster || !ui.teamBRoster) {
      return;
    }

    const roster = Array.from(lastPlayerStats.values());
    const teamA = roster.filter((player) => player.team === "A");
    const teamB = roster.filter((player) => player.team === "B");

    ui.teamARoster.innerHTML = "";
    ui.teamBRoster.innerHTML = "";

    teamA.forEach((player) => ui.teamARoster.append(renderPlayerChip(player, { showCps: true })));
    teamB.forEach((player) => ui.teamBRoster.append(renderPlayerChip(player, { showCps: true })));
  }

  function updateBalance() {
    const normalized = balanceDisplay / config.maxThreshold;
    const offset = Math.max(-50, Math.min(50, normalized * 50));
    const width = Math.abs(offset);
    ui.balanceCore.style.width = `${width}%`;
    ui.balanceCore.style.left = offset >= 0 ? "50%" : `${50 - width}%`;
    ui.balanceKnot.style.left = `${50 + offset}%`;
  }

  function updateCps() {
    const now = performance.now();
    localStats.clicks = localStats.clicks.filter((time) => now - time <= 1000);
    localStats.cps = localStats.clicks.length;
  }

  function applyPenalty() {
    if (config.penaltyOnMiss === "reset") {
      localStats.streak = 0;
    } else if (config.penaltyOnMiss === "minus") {
      localStats.score = Math.max(0, localStats.score - 1);
    }
  }

  function handleInput(key) {
    if (!gameActive) {
      return;
    }

    const localPlayer = getLocalPlayer();
    if (!localPlayer || localPlayer.role !== "player") {
      return;
    }

    const now = performance.now();
    if (now - lastInputAt < 1000 / config.maxCps) {
      return;
    }

    lastInputAt = now;
    const expected = config.sequence[expectedIndex % config.sequence.length];
    if (key === expected) {
      expectedIndex += 1;
      localStats.score += 1;
      localStats.streak += 1;
      localStats.clicks.push(now);
      ui.feedback.textContent = "Good!";
      ui.feedback.className = "feedback ok";
    } else {
      applyPenalty();
      ui.feedback.textContent = "Miss";
      ui.feedback.className = "feedback bad";
    }
  }

  function showResult(winnerTeam) {
    gameActive = false;
    stopLoops();

    const localPlayer = getLocalPlayer();
    if (!localPlayer || localPlayer.role === "spectator") {
      ui.resultTitle.textContent = t("teamWins", { team: winnerTeam });
    } else {
      ui.resultTitle.textContent = localPlayer.team === winnerTeam ? t("youWin") : t("youLost");
    }
    ui.resultDetail.textContent = `Score A ${lastTeamStats.A.score} vs B ${lastTeamStats.B.score}`;
    showScreen("result");
  }

  function resetLobbyState() {
    gameActive = false;
    stopLoops();
    players.forEach((player) => {
      player.ready = false;
      player.score = 0;
      player.streak = 0;
      player.cps = 0;
      player.clicks = [];
    });
    showScreen("lobby");
    renderLobby();
  }

  function handleReady() {
    const localPlayer = getLocalPlayer();
    if (!localPlayer || localPlayer.role !== "player") {
      return;
    }

    const nextReady = !localPlayer.ready;
    localPlayer.ready = nextReady;
    if (isHost) {
      broadcast({ type: "state", ...serializeState() });
      renderLobby();
      if (canStartGame()) {
        scheduleStart();
      }
    } else {
      sendToHost({ type: "ready", ready: nextReady });
    }
  }

  function copyLink() {
    if (!ui.shareLink.value) {
      return;
    }
    navigator.clipboard.writeText(ui.shareLink.value).then(() => {
      showToast(t("inviteCopied"));
    }).catch(() => {
      ui.shareLink.select();
    });
  }

  function showToast(message) {
    if (!ui.toast) {
      return;
    }
    ui.toast.textContent = message;
    ui.toast.classList.add("show");
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
      ui.toast.classList.remove("show");
    }, 1600);
  }

  function leaveLobby() {
    if (conn) {
      conn.close();
    }
    if (peer) {
      peer.destroy();
    }
    peer = null;
    conn = null;
    hostConnections = new Map();
    isHost = false;
    roomId = null;
    playerId = null;
    players = new Map();
    showScreen("menu");
  }

  function requestJoinTeam(team) {
    if (isHost) {
      const player = getLocalPlayer();
      if (player) {
        setPlayerTeam(player, team);
        ensureTeamLeader("A");
        ensureTeamLeader("B");
        broadcast({ type: "state", ...serializeState() });
        renderLobby();
      }
    } else {
      sendToHost({ type: "joinTeam", team });
    }
  }

  function requestSpectate() {
    if (isHost) {
      const player = getLocalPlayer();
      if (player) {
        setPlayerTeam(player, null);
        ensureTeamLeader("A");
        ensureTeamLeader("B");
        broadcast({ type: "state", ...serializeState() });
        renderLobby();
      }
    } else {
      sendToHost({ type: "spectate" });
    }
  }

  function requestColor(team, color) {
    if (isHost) {
      if (teamConfig[team].leaderId === playerId) {
        teamConfig[team].color = color;
        broadcast({ type: "state", ...serializeState() });
        renderLobby();
      }
    } else {
      sendToHost({ type: "setColor", team, color });
    }
  }

  function attachEvents() {
    ui.create.addEventListener("click", createPeer);
    ui.join.addEventListener("click", () => {
      const id = ui.joinInput.value.trim();
      if (id) {
        joinPeer(id);
      }
    });
    ui.copy.addEventListener("click", copyLink);
    if (ui.saveNick) {
      ui.saveNick.addEventListener("click", saveNickname);
    }
    if (ui.nickname) {
      ui.nickname.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          saveNickname();
        }
      });
    }
    ui.ready.addEventListener("click", handleReady);
    ui.back.addEventListener("click", leaveLobby);
    ui.rematch.addEventListener("click", () => {
      if (isHost) {
        resetLobbyState();
        broadcast({ type: "rematch" });
      } else {
        sendToHost({ type: "rematch" });
      }
    });
    ui.exit.addEventListener("click", leaveLobby);

    ui.joinA.addEventListener("click", () => requestJoinTeam("A"));
    ui.joinB.addEventListener("click", () => requestJoinTeam("B"));
    ui.spectate.addEventListener("click", requestSpectate);

    ui.teamAColor.addEventListener("input", (event) =>
      requestColor("A", event.target.value)
    );
    ui.teamBColor.addEventListener("input", (event) =>
      requestColor("B", event.target.value)
    );

    ui.btnA.addEventListener("click", () => handleInput("A"));
    ui.btnD.addEventListener("click", () => handleInput("D"));

    if (ui.themeToggle) {
      ui.themeToggle.addEventListener("click", toggleTheme);
    }
    if (ui.langSelect) {
      ui.langSelect.addEventListener("change", (event) => {
        const lang = event.target.value;
        localStorage.setItem(langKey, lang);
        applyLanguage(lang);
      });
    }

    window.addEventListener("keydown", (event) => {
      if (event.target && ["INPUT", "TEXTAREA"].includes(event.target.tagName)) {
        return;
      }
      const key = getInputKey(event);
      if (key) {
        handleInput(key);
      }
    });
  }

  function initFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const room = params.get("room");
    if (room) {
      joinPeer(room);
    } else {
      showScreen("menu");
    }
  }

attachEvents();
resetLocalStats();
loadNickname();
loadTheme();
loadLanguage();
initFromUrl();
