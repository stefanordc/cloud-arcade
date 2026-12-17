(function () {
  "use strict";

  const STORAGE_KEY = "cloud_arcade_settings_v1";
  const RECENT_STORAGE_KEY = "cloud_arcade_recent_v1";
  const DRIVE_TOKEN_KEY = "cloud_arcade_drive_token_v1";
  const DRIVE_CATALOG_CACHE_KEY = "cloud_arcade_drive_catalog_v1";
  const VIDEO_SHADER_KEY = "cloud_arcade_video_shader_v3";
  const CUSTOM_CHEATS_KEY = "cloud_arcade_custom_cheats_v1";
  const DEFAULT_VIDEO_SHADER = "4xScaleHQ.glslp";
  const ALLOWED_VIDEO_SHADERS = new Set([
    "4xScaleHQ.glslp",
    "sabr",
    "crt-lottes",
    "crt-geom.glslp",
    "crt-easymode.glslp",
    "2xScaleHQ.glslp",
    "bicubic",
    "disabled",
  ]);
  const ALLOWED_PSX_QUALITIES = new Set(["stable", "hw2x", "hw4x"]);
  const RECENT_DRIVE_FILE = "history.json";
  const MAX_RECENT_ITEMS = 20;

  const CONSOLES = {
    psx: {
      short: "PS1",
      name: "PlayStation 1",
      uploadFolder: "ps1",
      driveFolders: ["ps1", "playstation", "psx"],
      thumbRepo: "Sony_-_PlayStation",
      exts: /\.(chd|pbp|iso|bin|img)$/i,
      icon: "💿",
      accent: ["#0284c7", "#1e293b"],
    },
    snes: {
      short: "SNES",
      name: "Super Nintendo",
      uploadFolder: "snes",
      driveFolders: ["snes", "super nintendo"],
      thumbRepo: "Nintendo_-_Super_Nintendo_Entertainment_System",
      exts: /\.(sfc|smc|zip)$/i,
      icon: "🕹️",
      accent: ["#7c3aed", "#1e1b4b"],
    },
    gba: {
      short: "GBA",
      name: "Game Boy Advance",
      uploadFolder: "gba",
      driveFolders: ["gba", "gameboy advanced", "gameboy advance"],
      thumbRepo: "Nintendo_-_Game_Boy_Advance",
      exts: /\.(gba|zip)$/i,
      icon: "👾",
      accent: ["#db2777", "#312e81"],
    },
    segaMS: {
      short: "Master System",
      name: "Master System",
      uploadFolder: "sms",
      driveFolders: ["sms", "master system", "mastersystem"],
      thumbRepo: "Sega_-_Master_System_-_Mark_III",
      exts: /\.(sms|zip)$/i,
      icon: "🎯",
      accent: ["#0d9488", "#1e3a8a"],
    },
  };

  const BUILTIN_META = {
    "crash bandicoot (usa).chd": { title: "Crash Bandicoot", year: 1996, genre: "Plataforma", accent: ["#f97316", "#b91c1c"], icon: "🦊", cover: "Crash Bandicoot (USA)" },
    "ctr - crash team racing (usa).chd": { title: "Crash Team Racing", year: 1999, genre: "Corrida / Kart", accent: ["#f59e0b", "#7c2d12"], icon: "🏎️", cover: "CTR - Crash Team Racing (USA)" },
    "gran turismo 2 (usa) (arcade mode) (rev 1).chd": { title: "Gran Turismo 2 (Arcade)", year: 1999, genre: "Corrida / Simulação", accent: ["#0284c7", "#1e3a8a"], icon: "🏁", cover: "Gran Turismo 2 (USA) (Arcade Mode) (Rev 1)" },
    "jackie chan stuntmaster (usa).chd": { title: "Jackie Chan Stuntmaster", year: 2000, genre: "Ação / Luta", accent: ["#eab308", "#991b1b"], icon: "🥋", cover: "Jackie Chan Stuntmaster (USA)" },
    "medal of honor (usa).chd": { title: "Medal of Honor", year: 1999, genre: "Tiro / FPS", accent: ["#4d7c0f", "#1e293b"], icon: "🎖️", cover: "Medal of Honor (USA)" },
    "resident evil 3 - nemesis (usa).chd": { title: "Resident Evil 3: Nemesis", year: 1999, genre: "Survival Horror", accent: ["#991b1b", "#18181b"], icon: "☣️", cover: "Resident Evil 3 - Nemesis (USA)" },
    "castlevania - symphony of the night (usa).chd": { title: "Castlevania: Symphony of the Night", year: 1997, genre: "Ação / Metroidvania", accent: ["#581c87", "#0f172a"], icon: "🦇", cover: "Castlevania - Symphony of the Night (USA)" },
    "tony hawk's pro skater 2 (usa).chd": { title: "Tony Hawk's Pro Skater 2", year: 2000, genre: "Esporte / Skate", accent: ["#ea580c", "#1e293b"], icon: "🛹", cover: "Tony Hawk's Pro Skater 2 (USA)" },
    "donkey kong country (u) (v1.2) [!].smc": { title: "Donkey Kong Country", year: 1994, genre: "Plataforma", accent: ["#15803d", "#713f12"], icon: "🦍", cover: "Donkey Kong Country (USA)" },
    "legend of zelda, the - a link to the past (usa).sfc": { title: "The Legend of Zelda: A Link to the Past", year: 1991, genre: "Aventura / RPG", accent: ["#ca8a04", "#065f46"], icon: "🗡️", cover: "Legend of Zelda, The - A Link to the Past (USA)" },
    "super mario kart (usa).sfc": { title: "Super Mario Kart", year: 1992, genre: "Corrida / Kart", accent: ["#dc2626", "#1d4ed8"], icon: "🏆", cover: "Super Mario Kart (USA)" },
    "super mario world (u) [!].smc": { title: "Super Mario World", year: 1990, genre: "Plataforma", accent: ["#2563eb", "#16a34a"], icon: "⭐", cover: "Super Mario World (USA)" },
    "aladdin (usa).sfc": { title: "Disney's Aladdin", year: 1993, genre: "Plataforma / Ação", accent: ["#7e22ce", "#d97706"], icon: "🪔", cover: "Aladdin (USA)" },
    "contra iii - the alien wars (usa).sfc": { title: "Contra III: The Alien Wars", year: 1992, genre: "Ação / Run & Gun", accent: ["#b91c1c", "#1e293b"], icon: "🔥", cover: "Contra III - The Alien Wars (USA)" },
    "street fighter ii turbo (v1.0) (e) [!].smc": { title: "Street Fighter II Turbo", year: 1993, genre: "Luta", accent: ["#ea580c", "#1d4ed8"], icon: "🥊", cover: "Street Fighter II Turbo (USA)" },
    "street racer (usa).sfc": { title: "Street Racer", year: 1994, genre: "Corrida / Kart", accent: ["#0ea5e9", "#be123c"], icon: "🚗", cover: "Street Racer (USA)" },
    "super bomberman 5 gold cartridge (j) [!].smc": { title: "Super Bomberman 5", year: 1997, genre: "Ação / Arcade", accent: ["#f59e0b", "#1d4ed8"], icon: "💣", cover: "Super Bomberman 5 (Japan)" },
    "top gear (usa).sfc": { title: "Top Gear", year: 1992, genre: "Corrida", accent: ["#e11d48", "#0f172a"], icon: "🏎️", cover: "Top Gear (USA)" },
    "pokemon - firered version (usa, europe) (rev 1).gba": { title: "Pokémon FireRed", year: 2004, genre: "RPG / Aventura", accent: ["#dc2626", "#f97316"], icon: "🔥", cover: "Pokemon - FireRed Version (USA, Europe) (Rev 1)" },
    "geraldinho (brazil).sms": { title: "Geraldinho", year: 1994, genre: "Plataforma", accent: ["#0d9488", "#1e3a8a"], icon: "🕹️", cover: "Geraldinho (Brazil) (En)" },
    "2002 fifa world cup (usa) (en,es).chd": { title: "2002 FIFA World Cup", year: 2002, genre: "Esporte / Futebol", accent: ["#15803d", "#1d4ed8"], icon: "⚽", cover: "2002 FIFA World Cup (USA) (En,Es)" },
    "dino crisis 2 (usa).chd": { title: "Dino Crisis 2", year: 2000, genre: "Ação / Survival", accent: ["#b91c1c", "#1e293b"], icon: "🦖", cover: "Dino Crisis 2 (USA)" },
    "disney's hercules action game (usa) (rerelease).chd": { title: "Disney's Hercules", year: 1997, genre: "Plataforma / Ação", accent: ["#d97706", "#1d4ed8"], icon: "⚡", cover: "Disney's Hercules Action Game (USA)" },
    "disney's tarzan (usa).chd": { title: "Disney's Tarzan", year: 1999, genre: "Plataforma", accent: ["#15803d", "#78350f"], icon: "🌴", cover: "Disney's Tarzan (USA)" },
    "driver 2 (usa) (disc 1) (rev 1).chd": { title: "Driver 2 (Disco 1)", year: 2000, genre: "Ação / Corrida", accent: ["#334155", "#0f172a"], icon: "🚔", cover: "Driver 2 (USA) (Disc 1) (Rev 1)" },
    "driver 2 (usa) (disc 2) (rev 1).chd": { title: "Driver 2 (Disco 2)", year: 2000, genre: "Ação / Corrida", accent: ["#334155", "#0f172a"], icon: "🚔", cover: "Driver 2 (USA) (Disc 1) (Rev 1)" },
    "grand theft auto 2 (usa).chd": { title: "Grand Theft Auto 2", year: 1999, genre: "Ação / Mundo Aberto", accent: ["#ca8a04", "#18181b"], icon: "🚗", cover: "Grand Theft Auto 2 (USA)" },
    "harry potter and the sorcerer's stone (usa) (en,fr,es).chd": { title: "Harry Potter e a Pedra Filosofal", year: 2001, genre: "Aventura", accent: ["#6d28d9", "#92400e"], icon: "🪄", cover: "Harry Potter and the Sorcerer's Stone (USA) (En,Fr,Es)" },
    "harvest moon - back to nature (usa).chd": { title: "Harvest Moon: Back to Nature", year: 1999, genre: "Simulação / RPG", accent: ["#16a34a", "#ca8a04"], icon: "🌾", cover: "Harvest Moon - Back to Nature (USA)" },
    "marvel super heroes vs. street fighter (usa).chd": { title: "Marvel Super Heroes vs. Street Fighter", year: 1999, genre: "Luta", accent: ["#dc2626", "#2563eb"], icon: "💥", cover: "Marvel Super Heroes vs. Street Fighter (USA)" },
    "medal of honor - underground (usa).chd": { title: "Medal of Honor: Underground", year: 2000, genre: "Tiro / FPS", accent: ["#3f6212", "#1e293b"], icon: "🎖️", cover: "Medal of Honor - Underground (USA)" },
    "mega man x4 (usa).chd": { title: "Mega Man X4", year: 1997, genre: "Ação / Plataforma", accent: ["#0284c7", "#dc2626"], icon: "🤖", cover: "Mega Man X4 (USA)" },
    "mortal kombat trilogy (usa) (rev 1).chd": { title: "Mortal Kombat Trilogy", year: 1996, genre: "Luta", accent: ["#991b1b", "#09090b"], icon: "🐉", cover: "Mortal Kombat Trilogy (USA) (Rev 1)" },
    "need for speed - porsche unleashed (usa).chd": { title: "Need for Speed: Porsche Unleashed", year: 2000, genre: "Corrida", accent: ["#b45309", "#1e293b"], icon: "🏎️", cover: "Need for Speed - Porsche Unleashed (USA)" },
    "spider-man (usa).chd": { title: "Spider-Man", year: 2000, genre: "Ação / Aventura", accent: ["#dc2626", "#1e3a8a"], icon: "🕷️", cover: "Spider-Man (USA)" },
    "street fighter collection (usa) (disc 2).chd": { title: "Street Fighter Alpha 2 Gold", year: 1997, genre: "Luta", accent: ["#ea580c", "#1d4ed8"], icon: "🥊", cover: "Street Fighter Collection (USA) (Disc 2)" },
    "tomb raider (usa) (rev 2).chd": { title: "Tomb Raider", year: 1996, genre: "Ação / Aventura", accent: ["#78350f", "#0f766e"], icon: "🏺", cover: "Tomb Raider (USA) (Rev 2)" },
    "tony hawk's pro skater 3 (usa).chd": { title: "Tony Hawk's Pro Skater 3", year: 2001, genre: "Esporte / Skate", accent: ["#ea580c", "#0f172a"], icon: "🛹", cover: "Tony Hawk's Pro Skater 3 (USA)" },
    "tony hawk's pro skater 4 (usa).chd": { title: "Tony Hawk's Pro Skater 4", year: 2002, genre: "Esporte / Skate", accent: ["#0284c7", "#18181b"], icon: "🛹", cover: "Tony Hawk's Pro Skater 4 (USA)" },
    "twisted metal 4 (usa).chd": { title: "Twisted Metal 4", year: 1999, genre: "Combate Veicular", accent: ["#b91c1c", "#4c1d95"], icon: "🔥", cover: "Twisted Metal 4 (USA)" },
    "x-men vs. street fighter (usa).chd": { title: "X-Men vs. Street Fighter", year: 1998, genre: "Luta", accent: ["#ca8a04", "#1d4ed8"], icon: "⚡", cover: "X-Men vs. Street Fighter (USA)" },
    "doom (usa).sfc": { title: "DOOM", year: 1995, genre: "Tiro / FPS", accent: ["#991b1b", "#18181b"], icon: "🔫", cover: "Doom (USA)" },
    "goof troop (usa).sfc": { title: "Goof Troop", year: 1993, genre: "Aventura / Puzzle", accent: ["#0284c7", "#15803d"], icon: "🏴‍☠️", cover: "Goof Troop (USA)" },
    "international superstar soccer deluxe (usa).sfc": { title: "International Superstar Soccer Deluxe", year: 1995, genre: "Esporte / Futebol", accent: ["#15803d", "#ca8a04"], icon: "⚽", cover: "International Superstar Soccer Deluxe (USA)" },
    "lion king, the (usa).sfc": { title: "The Lion King", year: 1994, genre: "Plataforma", accent: ["#d97706", "#7c2d12"], icon: "🦁", cover: "Lion King, The (USA)" },
    "mask, the (usa).sfc": { title: "The Mask", year: 1995, genre: "Ação / Plataforma", accent: ["#16a34a", "#eab308"], icon: "🎭", cover: "Mask, The (USA)" },
    "mega man x (u) (v1.1).smc": { title: "Mega Man X", year: 1993, genre: "Ação / Plataforma", accent: ["#2563eb", "#0f172a"], icon: "🤖", cover: "Mega Man X (USA)" },
    "mighty morphin power rangers - the movie (usa).sfc": { title: "Power Rangers: The Movie", year: 1995, genre: "Beat 'em Up", accent: ["#dc2626", "#1e3a8a"], icon: "⚡", cover: "Mighty Morphin Power Rangers - The Movie (USA)" },
    "mighty morphin power rangers (usa).sfc": { title: "Mighty Morphin Power Rangers", year: 1994, genre: "Beat 'em Up", accent: ["#b91c1c", "#ca8a04"], icon: "⚡", cover: "Mighty Morphin Power Rangers (USA)" },
    "mortal kombat (usa) (rev 1).sfc": { title: "Mortal Kombat", year: 1993, genre: "Luta", accent: ["#991b1b", "#18181b"], icon: "🐉", cover: "Mortal Kombat (USA)" },
    "super castlevania iv (usa).sfc": { title: "Super Castlevania IV", year: 1991, genre: "Ação / Plataforma", accent: ["#581c87", "#0f172a"], icon: "🦇", cover: "Super Castlevania IV (USA)" },
    "top gear 2 (usa).sfc": { title: "Top Gear 2", year: 1993, genre: "Corrida", accent: ["#e11d48", "#1e3a8a"], icon: "🏎️", cover: "Top Gear 2 (USA)" },
    "ultimate mortal kombat 3 (usa).sfc": { title: "Ultimate Mortal Kombat 3", year: 1996, genre: "Luta", accent: ["#7f1d1d", "#09090b"], icon: "🐉", cover: "Ultimate Mortal Kombat 3 (USA)" },
    "x-men - mutant apocalypse (usa).sfc": { title: "X-Men: Mutant Apocalypse", year: 1994, genre: "Ação / Plataforma", accent: ["#ca8a04", "#1d4ed8"], icon: "✖️", cover: "X-Men - Mutant Apocalypse (USA)" },
  };

  function libretroThumbUrl(core, coverName) {
    const repo = CONSOLES[core] && CONSOLES[core].thumbRepo;
    if (!repo || !coverName) return null;
    const safe = coverName.replace(/[&*/:`<>?\\|"]/g, "_").trim();
    return `https://raw.githubusercontent.com/libretro-thumbnails/${repo}/master/Named_Boxarts/${encodeURIComponent(safe)}.png`;
  }

  function getBoxartUrls(game) {
    const urls = [];
    const pushName = (name) => {
      const u = libretroThumbUrl(game.core, name);
      if (u && !urls.includes(u)) urls.push(u);
    };

    const builtin = BUILTIN_META[(game.fileName || "").toLowerCase()];
    if (game.coverUrl) urls.push(game.coverUrl);
    if (game.cover) pushName(game.cover);
    if (builtin && builtin.cover) pushName(builtin.cover);

    const stem = (game.fileName || "").replace(/\.[^.]+$/, "").trim();
    if (stem) {
      pushName(stem);
      // Normalizações comuns de ROMs para nomes No-Intro/Redump do libretro-thumbnails
      const normalized = stem
        .replace(/\s*\(U\)\b/gi, " (USA)")
        .replace(/\s*\(E\)\b/gi, " (Europe)")
        .replace(/\s*\(J\)\b/gi, " (Japan)")
        .replace(/\s*\(UE\)\b/gi, " (USA, Europe)")
        .replace(/\s*\[[^\]]*\]/g, "")
        .replace(/\s*\(V\d+(?:\.\d+)*\)/gi, "")
        .replace(/\s+/g, " ")
        .trim();
      if (normalized && normalized !== stem) pushName(normalized);
      if (/\(Brazil\)$/i.test(normalized)) pushName(`${normalized} (En)`);
    }

    const clean = prettyTitleFromFilename(game.fileName || game.title || "");
    if (clean) {
      pushName(`${clean} (USA)`);
      pushName(`${clean} (USA, Europe)`);
      pushName(`${clean} (Europe)`);
      pushName(`${clean} (Brazil) (En)`);
      pushName(`${clean} (Japan)`);
    }
    return urls;
  }

  function attachCoverImage(imgEl, containerEl, urls) {
    if (!imgEl || !urls || !urls.length) return;
    let idx = 0;
    imgEl.onload = () => {
      imgEl.classList.add("loaded");
      if (containerEl) containerEl.classList.add("has-art");
    };
    imgEl.onerror = () => {
      idx++;
      if (idx < urls.length) {
        imgEl.src = urls[idx];
      } else {
        imgEl.remove();
      }
    };
    imgEl.src = urls[0];
  }

  function consoleInfo(core) {
    return CONSOLES[core] || { short: core.toUpperCase(), name: core, icon: "🎮", accent: ["#4f46e5", "#0f172a"] };
  }
  const DEFAULT_CFG = Object.assign(
    {
      driveFolderName: "Videogames",
      googleClientId: "",
      cloudBaseUrl: "",
      emulatorCdn: "https://cdn.emulatorjs.org/stable/data/",
      language: "pt-BR",
    },
    window.ARCADE_CONFIG || {}
  );

  // Estado global da aplicação
  const state = {
    mode: "none", // "none" | "local" | "cloud-url" | "gdrive"
    settings: loadSettings(),
    analogAsDpad: loadAnalogPreference(),
    videoShader: loadVideoShaderPreference(),
    psxQuality: "stable",
    games: [],
    filter: "all",
    recentFilter: "all",
    recentGames: loadRecentGames(),
    search: "",
    baseUrl: "",
    biosInfo: null, // { name, url?, driveFileId? }
    drive: {
      accessToken: null,
      expiresAt: 0,
      userEmail: "",
      tokenClient: null,
      rootFolderId: null,
      rootFolderName: "",
      savesFolderId: null,
      savesByName: new Map(), // filename -> fileId
      needsReconnect: false,
      pendingGameAfterLogin: null,
    },
    activeSession: null, // { game, objectUrls: [], currentSrmName }
    wakeLock: null,
    wakeLockTimer: null,
    abortController: null,
  };

  // Elementos DOM
  const el = {
    statusPill: document.getElementById("status-pill"),
    statusText: document.getElementById("status-text"),
    heroBanner: document.getElementById("hero-banner"),
    gamesGrid: document.getElementById("games-grid"),
    emptyState: document.getElementById("empty-state"),
    emptyTitle: document.getElementById("empty-title"),
    emptyDesc: document.getElementById("empty-desc"),
    librarySummary: document.getElementById("library-summary"),
    biosIndicator: document.getElementById("bios-indicator"),
    searchInput: document.getElementById("search-input"),
    filterPills: document.querySelectorAll(".pill[data-filter]"),
    recentSection: document.getElementById("recent-section"),
    recentGrid: document.getElementById("recent-grid"),
    recentEmpty: document.getElementById("recent-empty"),
    recentCount: document.getElementById("recent-count"),
    recentFilterPills: document.querySelectorAll(".pill[data-recent-filter]"),
    btnClearRecent: document.getElementById("btn-clear-recent"),
    dropzone: document.getElementById("dropzone"),
    localRomInput: document.getElementById("local-rom-input"),

    btnUploadDrive: document.getElementById("btn-upload-drive"),
    driveUploadInput: document.getElementById("drive-upload-input"),
    btnConnectDrive: document.getElementById("btn-connect-drive"),
    btnHeroDrive: document.getElementById("btn-hero-drive"),
    btnSettings: document.getElementById("btn-settings"),
    btnHeroSettings: document.getElementById("btn-hero-settings"),
    btnEmptySettings: document.getElementById("btn-empty-settings"),
    btnHelp: document.getElementById("btn-help"),

    settingsOverlay: document.getElementById("settings-overlay"),
    cfgClientId: document.getElementById("cfg-client-id"),
    cfgDriveFolder: document.getElementById("cfg-drive-folder"),
    cfgCloudUrl: document.getElementById("cfg-cloud-url"),
    btnSettingsClose: document.getElementById("btn-settings-close"),
    btnSaveSettings: document.getElementById("btn-save-settings"),
    btnUseCloudUrl: document.getElementById("btn-use-cloud-url"),

    helpOverlay: document.getElementById("help-overlay"),
    btnHelpClose: document.getElementById("btn-help-close"),

    downloadOverlay: document.getElementById("download-overlay"),
    dlTitle: document.getElementById("dl-title"),
    dlSubtitle: document.getElementById("dl-subtitle"),
    dlFill: document.getElementById("dl-fill"),
    dlBytes: document.getElementById("dl-bytes"),
    dlPercent: document.getElementById("dl-percent"),
    btnDlCancel: document.getElementById("btn-dl-cancel"),

    playerOverlay: document.getElementById("player-overlay"),
    playerFrame: document.getElementById("player-frame"),
    playerConsoleBadge: document.getElementById("player-console-badge"),
    playerTitle: document.getElementById("player-title"),
    playerStatus: document.getElementById("player-status"),
    selectPsxQuality: document.getElementById("select-psx-quality"),
    selectVideoShader: document.getElementById("select-video-shader"),
    btnCheats: document.getElementById("btn-cheats"),
    btnFastForward: document.getElementById("btn-fast-forward"),
    btnToggleAnalog: document.getElementById("btn-toggle-analog"),
    btnSyncSave: document.getElementById("btn-sync-save"),
    btnFullscreen: document.getElementById("btn-fullscreen"),
    btnClosePlayer: document.getElementById("btn-close-player"),

    cheatsOverlay: document.getElementById("cheats-overlay"),
    cheatsTitle: document.getElementById("cheats-title"),
    cheatsSearch: document.getElementById("cheats-search"),
    cheatsList: document.getElementById("cheats-list"),
    cheatsTipsWrap: document.getElementById("cheats-tips-wrap"),
    cheatsTipsList: document.getElementById("cheats-tips-list"),
    cheatsAddForm: document.getElementById("cheats-add-form"),
    cheatNewDesc: document.getElementById("cheat-new-desc"),
    cheatNewCode: document.getElementById("cheat-new-code"),
    cheatsStatusNote: document.getElementById("cheats-status-note"),
    btnCheatsDisableAll: document.getElementById("btn-cheats-disable-all"),
    btnCheatsClose: document.getElementById("btn-cheats-close"),
    btnCheatsCloseX: document.getElementById("btn-cheats-close-x"),

    toast: document.getElementById("toast"),
  };

  // ==================== Screen Wake Lock (evita bloqueio de tela jogando) ====================

  async function requestWakeLock() {
    if (!state.activeSession || document.visibilityState !== "visible") return;
    if (state.wakeLock && !state.wakeLock.released) return;
    if (!("wakeLock" in navigator) || !navigator.wakeLock || typeof navigator.wakeLock.request !== "function") {
      return;
    }
    try {
      const sentinel = await navigator.wakeLock.request("screen");
      if (!state.activeSession) {
        sentinel.release().catch(() => {});
        return;
      }
      state.wakeLock = sentinel;
      sentinel.addEventListener("release", () => {
        if (state.wakeLock === sentinel) state.wakeLock = null;
      });
    } catch (err) {
      console.warn("Wake Lock não pôde ser ativado:", err);
    }
  }

  function startWakeLockGuard() {
    requestWakeLock();
    if (state.wakeLockTimer) clearInterval(state.wakeLockTimer);
    state.wakeLockTimer = setInterval(() => {
      if (state.activeSession && document.visibilityState === "visible" && !state.wakeLock) {
        requestWakeLock();
      }
    }, 30000);
  }

  async function releaseWakeLock() {
    if (state.wakeLockTimer) {
      clearInterval(state.wakeLockTimer);
      state.wakeLockTimer = null;
    }
    const sentinel = state.wakeLock;
    state.wakeLock = null;
    if (sentinel && !sentinel.released) {
      try {
        await sentinel.release();
      } catch (_) {}
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && state.activeSession) {
      requestWakeLock();
    }
  });
  document.addEventListener("fullscreenchange", () => {
    if (state.activeSession) requestWakeLock();
  });
  window.addEventListener("focus", () => {
    if (state.activeSession) requestWakeLock();
  });
  window.addEventListener("pointerdown", () => {
    if (state.activeSession && !state.wakeLock) requestWakeLock();
  }, { passive: true });
  window.addEventListener("keydown", () => {
    if (state.activeSession && !state.wakeLock) requestWakeLock();
  });
  window.addEventListener("pagehide", () => {
    releaseWakeLock();
  });

  // ==================== Utilitários ====================

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        googleClientId: saved.googleClientId || DEFAULT_CFG.googleClientId || "",
        driveFolderName: saved.driveFolderName || DEFAULT_CFG.driveFolderName || "Videogames",
        cloudBaseUrl: saved.cloudBaseUrl || DEFAULT_CFG.cloudBaseUrl || "",
      };
    } catch (_) {
      return {
        googleClientId: DEFAULT_CFG.googleClientId || "",
        driveFolderName: DEFAULT_CFG.driveFolderName || "Videogames",
        cloudBaseUrl: DEFAULT_CFG.cloudBaseUrl || "",
      };
    }
  }

  function saveSettings(next) {
    state.settings = Object.assign({}, state.settings, next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.settings));
  }

  function loadAnalogPreference() {
    const saved = localStorage.getItem("cloud_arcade_analog_dpad_v1");
    return saved === null ? true : saved === "1";
  }

  function loadVideoShaderPreference() {
    try {
      const saved = localStorage.getItem(VIDEO_SHADER_KEY);
      if (saved && ALLOWED_VIDEO_SHADERS.has(saved)) return saved;
    } catch (_) {}
    return DEFAULT_VIDEO_SHADER;
  }

  function updateVideoShaderUI() {
    if (!el.selectVideoShader) return;
    el.selectVideoShader.value = state.videoShader;
  }

  function updatePsxQualityUI(core) {
    if (!el.selectPsxQuality) return;
    const isPsx = core === "psx";
    el.selectPsxQuality.classList.toggle("hidden", !isPsx);
    if (isPsx) el.selectPsxQuality.value = state.psxQuality;
  }

  function loadCustomCheatsMap() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CUSTOM_CHEATS_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveCustomCheat(gameKey, desc, code) {
    if (!gameKey) return;
    try {
      const map = loadCustomCheatsMap();
      const list = Array.isArray(map[gameKey]) ? map[gameKey] : [];
      list.push([desc, code]);
      map[gameKey] = list;
      localStorage.setItem(CUSTOM_CHEATS_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function getCheatsBundleForGame(game) {
    const db = window.ARCADE_CHEATS || {};
    const key = (game && game.fileName ? game.fileName : "").toLowerCase();
    let entry = db[key];
    if (!entry && key) {
      const stem = key.replace(/\.[^.]+$/, "");
      const foundKey = Object.keys(db).find((k) => k.replace(/\.[^.]+$/, "") === stem);
      if (foundKey) entry = db[foundKey];
    }
    const baseCodes = entry && Array.isArray(entry.codes) ? entry.codes.slice() : [];
    const customMap = loadCustomCheatsMap();
    const customCodes = Array.isArray(customMap[key]) ? customMap[key] : [];
    const tips = entry && Array.isArray(entry.tips) ? entry.tips.slice() : [];
    return { key, codes: baseCodes.concat(customCodes), tips };
  }

  function updateCheatsButtonUI(cheats) {
    if (!el.btnCheats) return;
    const list = Array.isArray(cheats) ? cheats : [];
    const activeCount = list.filter((c) => c.checked).length;
    el.btnCheats.textContent = activeCount > 0 ? `✨ Macetes (${activeCount})` : "✨ Macetes";
    el.btnCheats.classList.toggle("btn-primary", activeCount > 0);
  }

  function renderCheatsModal(cheats) {
    if (!el.cheatsList || !state.activeSession) return;
    const list = Array.isArray(cheats) ? cheats : [];
    const query = (el.cheatsSearch ? el.cheatsSearch.value : "").trim().toLowerCase();
    const filtered = query
      ? list.filter(
          (c) =>
            (c.desc || "").toLowerCase().includes(query) ||
            (c.code || "").toLowerCase().includes(query)
        )
      : list;

    el.cheatsList.innerHTML = "";
    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "cheats-empty";
      empty.textContent =
        list.length === 0
          ? "Nenhum macete pré-cadastrado para este arquivo. Você pode adicionar um código manualmente abaixo."
          : "Nenhum macete encontrado para essa busca.";
      el.cheatsList.appendChild(empty);
    } else {
      for (const item of filtered) {
        const row = document.createElement("label");
        row.className = `cheat-item${item.checked ? " active" : ""}`;

        const info = document.createElement("div");
        info.className = "cheat-info";

        const desc = document.createElement("div");
        desc.className = "cheat-desc";
        desc.textContent = item.desc;
        if (item.custom) {
          const tag = document.createElement("span");
          tag.className = "cheat-tag";
          tag.textContent = "Custom";
          desc.appendChild(tag);
        }

        const code = document.createElement("code");
        code.className = "cheat-code";
        code.textContent = item.code.replace(/\+/g, " ");

        info.appendChild(desc);
        info.appendChild(code);

        const toggle = document.createElement("input");
        toggle.type = "checkbox";
        toggle.className = "cheat-toggle";
        toggle.checked = Boolean(item.checked);
        toggle.addEventListener("change", () => {
          try {
            const fn =
              el.playerFrame.contentWindow && el.playerFrame.contentWindow.__ARCADE_SET_CHEAT__;
            if (fn) {
              const updated = fn(item.index, toggle.checked);
              renderCheatsModal(updated);
              updateCheatsButtonUI(updated);
            }
          } catch (_) {}
        });

        row.appendChild(info);
        row.appendChild(toggle);
        el.cheatsList.appendChild(row);
      }
    }

    const tips = state.activeSession.cheatTips || [];
    if (el.cheatsTipsWrap && el.cheatsTipsList) {
      if (tips.length > 0) {
        el.cheatsTipsWrap.classList.remove("hidden");
        el.cheatsTipsList.innerHTML = "";
        for (const [label, seq] of tips) {
          const tipRow = document.createElement("div");
          tipRow.className = "cheat-tip-row";
          const strong = document.createElement("strong");
          strong.textContent = label;
          const span = document.createElement("span");
          span.textContent = seq;
          tipRow.appendChild(strong);
          tipRow.appendChild(span);
          el.cheatsTipsList.appendChild(tipRow);
        }
      } else {
        el.cheatsTipsWrap.classList.add("hidden");
      }
    }

    const activeCount = list.filter((c) => c.checked).length;
    if (el.cheatsStatusNote) {
      el.cheatsStatusNote.textContent = `${activeCount} ativo${activeCount === 1 ? "" : "s"} de ${list.length}`;
    }
    if (el.btnCheatsDisableAll) {
      el.btnCheatsDisableAll.disabled = activeCount === 0;
    }
  }

  function openCheatsModal() {
    if (!state.activeSession || !el.cheatsOverlay) return;
    if (el.cheatsTitle) {
      el.cheatsTitle.textContent = `Macetes — ${state.activeSession.game.title}`;
    }
    if (el.cheatsSearch) el.cheatsSearch.value = "";
    let cheats = [];
    try {
      const fn =
        el.playerFrame.contentWindow && el.playerFrame.contentWindow.__ARCADE_GET_CHEATS__;
      if (fn) cheats = fn();
    } catch (_) {}
    renderCheatsModal(cheats);
    el.cheatsOverlay.classList.remove("hidden");
  }

  function closeCheatsModal() {
    if (el.cheatsOverlay) el.cheatsOverlay.classList.add("hidden");
  }

  function updateAnalogButtonUI() {
    if (!el.btnToggleAnalog) return;
    el.btnToggleAnalog.textContent = state.analogAsDpad
      ? "Analógico: ON"
      : "Analógico: OFF";
    el.btnToggleAnalog.classList.toggle("btn-primary", state.analogAsDpad);
  }

  function loadSavedDriveToken() {
    try {
      const saved = JSON.parse(localStorage.getItem(DRIVE_TOKEN_KEY) || "null");
      if (!saved || !saved.accessToken) return null;
      return saved;
    } catch (_) {
      return null;
    }
  }

  function saveDriveToken(accessToken, expiresInSec, userEmail) {
    const expiresAt = Date.now() + Math.max(60, Number(expiresInSec) || 3500) * 1000;
    state.drive.accessToken = accessToken;
    state.drive.expiresAt = expiresAt;
    state.drive.needsReconnect = false;
    if (userEmail) state.drive.userEmail = userEmail;
    try {
      localStorage.setItem(
        DRIVE_TOKEN_KEY,
        JSON.stringify({
          accessToken,
          expiresAt,
          userEmail: state.drive.userEmail || "",
        })
      );
    } catch (_) {}
  }

  function clearSavedDriveToken(keepEmail = true) {
    const email = keepEmail ? state.drive.userEmail : "";
    state.drive.accessToken = null;
    state.drive.expiresAt = 0;
    try {
      if (email) {
        localStorage.setItem(DRIVE_TOKEN_KEY, JSON.stringify({ accessToken: "", expiresAt: 0, userEmail: email }));
      } else {
        localStorage.removeItem(DRIVE_TOKEN_KEY);
      }
    } catch (_) {}
  }

  function hasValidDriveToken() {
    return Boolean(state.drive.accessToken && Date.now() < state.drive.expiresAt - 90_000);
  }

  function saveDriveCatalogCache() {
    try {
      localStorage.setItem(
        DRIVE_CATALOG_CACHE_KEY,
        JSON.stringify({
          folderName: state.drive.rootFolderName || state.settings.driveFolderName || "Videogames",
          rootFolderId: state.drive.rootFolderId,
          savesFolderId: state.drive.savesFolderId,
          biosInfo: state.biosInfo,
          games: state.games,
          savedAt: Date.now(),
        })
      );
    } catch (_) {}
  }

  function openSavesDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return resolve(null);
      try {
        const req = indexedDB.open("CloudArcadeSaves", 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("srm")) {
            db.createObjectStore("srm");
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function idbSaveSrm(srmName, bytes) {
    if (!srmName || !bytes || !bytes.byteLength) return;
    const db = await openSavesDb();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction("srm", "readwrite");
        tx.objectStore("srm").put(
          { bytes: new Uint8Array(bytes), updatedAt: Date.now() },
          srmName.toLowerCase()
        );
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch (_) {
        resolve();
      }
    });
  }

  async function idbLoadSrm(srmName) {
    if (!srmName) return null;
    const db = await openSavesDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction("srm", "readonly");
        const req = tx.objectStore("srm").get(srmName.toLowerCase());
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  function escapeDriveName(name) {
    return String(name || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  }

  function loadDriveCatalogCache() {
    try {
      const parsed = JSON.parse(localStorage.getItem(DRIVE_CATALOG_CACHE_KEY) || "null");
      if (!parsed || !Array.isArray(parsed.games) || parsed.games.length === 0) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function recentKey(item) {
    return `${item.core}::${(item.fileName || item.title || "").toLowerCase()}`;
  }

  function loadRecentGames() {
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_STORAGE_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((x) => x && x.core && x.fileName)
        .sort((a, b) => (b.playedAt || 0) - (a.playedAt || 0))
        .slice(0, MAX_RECENT_ITEMS);
    } catch (_) {
      return [];
    }
  }

  function persistRecentLocal() {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(state.recentGames));
    } catch (_) {}
  }

  async function syncRecentToDrive() {
    if (state.mode !== "gdrive" || !state.drive.accessToken || !state.drive.savesFolderId) {
      return;
    }
    try {
      const bytes = new TextEncoder().encode(JSON.stringify(state.recentGames, null, 2));
      await uploadSaveToDrive(RECENT_DRIVE_FILE, bytes);
    } catch (err) {
      console.warn("Não foi possível sincronizar histórico no Drive:", err);
    }
  }

  async function loadRecentFromDrive() {
    const fileId = state.drive.savesByName.get(RECENT_DRIVE_FILE.toLowerCase());
    if (!fileId) return;
    try {
      const resp = await fetch(
        `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
        { headers: { Authorization: `Bearer ${state.drive.accessToken}` } }
      );
      if (!resp.ok) return;
      const remote = await resp.json();
      if (!Array.isArray(remote)) return;

      // Mescla histórico local + remoto mantendo o playedAt mais recente
      const byKey = new Map();
      for (const item of [...state.recentGames, ...remote]) {
        if (!item || !item.core || !item.fileName) continue;
        const k = recentKey(item);
        const prev = byKey.get(k);
        if (!prev || (item.playedAt || 0) > (prev.playedAt || 0)) {
          byKey.set(k, item);
        }
      }
      state.recentGames = Array.from(byKey.values())
        .sort((a, b) => (b.playedAt || 0) - (a.playedAt || 0))
        .slice(0, MAX_RECENT_ITEMS);
      persistRecentLocal();
    } catch (err) {
      console.warn("Falha ao ler histórico do Drive:", err);
    }
  }

  function recordRecentGame(game) {
    if (!game || !game.core || !game.fileName) return;
    const info = consoleInfo(game.core);
    const entry = {
      fileName: game.fileName,
      title: game.title || prettyTitleFromFilename(game.fileName),
      core: game.core,
      console: game.console || info.name,
      icon: game.icon || info.icon,
      accent: game.accent || info.accent,
      playedAt: Date.now(),
    };
    const key = recentKey(entry);
    state.recentGames = [
      entry,
      ...state.recentGames.filter((item) => recentKey(item) !== key),
    ].slice(0, MAX_RECENT_ITEMS);
    persistRecentLocal();
    renderRecentGames();
    syncRecentToDrive();
  }

  function removeRecentGame(key) {
    state.recentGames = state.recentGames.filter((item) => recentKey(item) !== key);
    persistRecentLocal();
    renderRecentGames();
    syncRecentToDrive();
    showToast("Jogo removido de Jogados por último.");
  }

  function clearRecentGames() {
    if (state.recentFilter === "all") {
      state.recentGames = [];
    } else {
      state.recentGames = state.recentGames.filter((item) => item.core !== state.recentFilter);
    }
    persistRecentLocal();
    renderRecentGames();
    syncRecentToDrive();
    showToast("Histórico atualizado.");
  }

  function formatRelativeTime(ts) {
    if (!ts) return "";
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return "agora mesmo";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `há ${diffMin} min`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `há ${diffHr} h`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay === 1) return "ontem";
    if (diffDay < 7) return `há ${diffDay} dias`;
    return new Date(ts).toLocaleDateString("pt-BR");
  }

  function renderRecentGames() {
    // Mostra sempre a seção quando há jogos na biblioteca ou histórico salvo
    const shouldShow = state.recentGames.length > 0 || state.games.length > 0;
    if (!shouldShow) {
      el.recentSection.classList.add("hidden");
      return;
    }

    el.recentSection.classList.remove("hidden");
    const filtered = state.recentGames.filter(
      (item) => state.recentFilter === "all" || item.core === state.recentFilter
    );
    el.recentCount.textContent = String(filtered.length);

    if (filtered.length === 0) {
      el.recentGrid.innerHTML = "";
      el.recentEmpty.textContent =
        state.recentGames.length === 0
          ? "Nenhum jogo recente ainda — clique em Jogar em qualquer título abaixo para ele aparecer aqui automaticamente."
          : "Nenhum jogo recente encontrado para este console.";
      el.recentEmpty.classList.remove("hidden");
      return;
    }

    el.recentEmpty.classList.add("hidden");
    el.recentGrid.innerHTML = "";

    for (const item of filtered) {
      const key = recentKey(item);
      const liveGame = state.games.find((g) => recentKey(g) === key) || null;
      const [c1, c2] = (liveGame && liveGame.accent) || item.accent || ["#4f46e5", "#0f172a"];
      const title = (liveGame && liveGame.title) || item.title;
      const icon = (liveGame && liveGame.icon) || item.icon || "🎮";

      const card = document.createElement("article");
      card.className = "recent-card";
      card.tabIndex = 0;
      card.innerHTML = `
        <div class="recent-thumb" style="background: linear-gradient(135deg, ${c1}, ${c2});" aria-hidden="true">
          <span>${icon}</span>
          <img class="recent-thumb-img" alt="" loading="lazy" decoding="async" />
        </div>
        <div class="recent-body">
          <div class="recent-card-title" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
          <div class="recent-card-sub">
            <span class="console-badge ${item.core}">${consoleInfo(item.core).short}</span>
            <span>${formatRelativeTime(item.playedAt)}</span>
          </div>
        </div>
        <button class="btn-remove-recent" type="button" title="Remover dos jogados por último" aria-label="Remover ${escapeHtml(title)}">✕</button>
      `;

      attachCoverImage(
        card.querySelector(".recent-thumb-img"),
        card.querySelector(".recent-thumb"),
        getBoxartUrls(liveGame || item)
      );

      const removeBtn = card.querySelector(".btn-remove-recent");
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeRecentGame(key);
      });

      const handlePlay = () => {
        if (liveGame) {
          launchGame(liveGame);
        } else if (state.mode === "none") {
          showToast("Conecte seu Google Drive primeiro para jogar este título.", 4000);
        } else {
          showToast("Este jogo não foi encontrado na biblioteca conectada. Você pode removê-lo clicando no ✕.", 4500);
        }
      };

      card.addEventListener("click", handlePlay);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlePlay();
        }
      });

      el.recentGrid.appendChild(card);
    }
  }

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return "—";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }

  let toastTimer = null;
  function showToast(msg, duration = 3800) {
    el.toast.textContent = msg;
    el.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add("hidden"), duration);
  }

  function setConnectionStatus(connected, label) {
    el.statusPill.classList.toggle("connected", connected);
    el.statusText.textContent = label;
  }

  function encodeRelativePath(relPath) {
    return relPath
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
  }

  function prettyTitleFromFilename(fname) {
    return fname
      .replace(/\.[^.]+$/, "")
      .replace(/\s*\([^)]*\)/g, "")
      .replace(/\s*\[[^\]]*\]/g, "")
      .trim();
  }

  function defaultMetaForFile(fname, core) {
    const builtin = BUILTIN_META[(fname || "").toLowerCase()];
    if (builtin) return builtin;
    const info = consoleInfo(core);
    return {
      title: prettyTitleFromFilename(fname),
      year: "",
      genre: info.name,
      icon: info.icon,
      accent: info.accent,
    };
  }

  // ==================== Renderização da Biblioteca ====================

  function renderLibrary() {
    const query = state.search.trim().toLowerCase();
    const filtered = state.games.filter((g) => {
      if (state.filter !== "all" && g.core !== state.filter) return false;
      if (query && !g.title.toLowerCase().includes(query) && !g.fileName.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });

    const totalSize = state.games.reduce((acc, g) => acc + (g.sizeBytes || 0), 0);
    const counts = Object.keys(CONSOLES)
      .map((core) => {
        const n = state.games.filter((g) => g.core === core).length;
        return n > 0 ? `${n} ${CONSOLES[core].short}` : null;
      })
      .filter(Boolean)
      .join(" · ");

    if (state.games.length > 0) {
      el.librarySummary.textContent = `${state.games.length} jogos (${counts}) — ${formatBytes(totalSize)} na fonte`;
    } else {
      el.librarySummary.textContent = "Nenhuma biblioteca conectada";
    }

    if (state.biosInfo) {
      el.biosIndicator.textContent = `BIOS PS1 detectada: ${state.biosInfo.name}`;
    } else if (state.games.some((g) => g.core === "psx")) {
      el.biosIndicator.textContent = "PS1 usando BIOS emulada (HLE) — opcional adicionar scph5501.bin em bios/";
    } else {
      el.biosIndicator.textContent = "";
    }

    el.heroBanner.classList.toggle("hidden", state.mode !== "none");

    if (filtered.length === 0) {
      el.gamesGrid.innerHTML = "";
      el.emptyState.classList.remove("hidden");
      if (state.games.length > 0) {
        el.emptyTitle.textContent = "Nenhum jogo encontrado com esse filtro";
        el.emptyDesc.textContent = "Limpe a busca ou troque o filtro de console acima.";
      } else {
        el.emptyTitle.textContent = "Nenhum jogo conectado ainda";
        el.emptyDesc.textContent =
          "Conecte seu Google Drive, informe a URL de um bucket Cloudflare R2/S3, ou arraste uma ROM abaixo.";
      }
      return;
    }

    el.emptyState.classList.add("hidden");
    el.gamesGrid.innerHTML = "";

    for (const game of filtered) {
      const card = document.createElement("article");
      card.className = "game-card";
      card.tabIndex = 0;

      const [c1, c2] = game.accent || ["#4f46e5", "#0f172a"];
      const hasSave = Boolean(game.saveFile || game.driveSaveId);

      card.innerHTML = `
        <div class="game-cover" style="background: linear-gradient(135deg, ${c1}, ${c2});">
          <img class="game-cover-img" alt="Capa de ${escapeHtml(game.title)}" loading="lazy" decoding="async" />
          <div class="cover-pattern" aria-hidden="true">${game.icon || "🎮"}</div>
          <div class="cover-top">
            <span class="console-badge ${game.core}">${consoleInfo(game.core).short}</span>
            ${hasSave ? `<span class="save-badge">Save</span>` : ""}
          </div>
          <div class="cover-title">${escapeHtml(game.title)}</div>
        </div>
        <div class="game-meta">
          <div class="game-info">
            <div>${escapeHtml(game.genre || game.console)}${game.year ? ` · ${game.year}` : ""}</div>
            <div>${formatBytes(game.sizeBytes)}</div>
          </div>
          <span class="play-chip">▶ Jogar</span>
        </div>
      `;

      attachCoverImage(
        card.querySelector(".game-cover-img"),
        card.querySelector(".game-cover"),
        getBoxartUrls(game)
      );

      card.addEventListener("click", () => launchGame(game));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          launchGame(game);
        }
      });

      el.gamesGrid.appendChild(card);
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==================== Carregamento via URL / Modo Local ====================

  async function connectHttpLibrary(baseUrl, modeLabel, modeKey) {
    const cleanBase = baseUrl.replace(/\/+$/, "");
    const resp = await fetch(`${cleanBase}/library.json`, { cache: "no-store" });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} ao buscar library.json`);
    }
    const catalog = await resp.json();
    if (!catalog || !Array.isArray(catalog.games)) {
      throw new Error("library.json inválido");
    }

    state.mode = modeKey;
    state.baseUrl = cleanBase;
    state.biosInfo = null;
    state.games = catalog.games.map((g) =>
      Object.assign({}, g, {
        source: modeKey,
        url: `${cleanBase}/${encodeRelativePath(g.file)}`,
        saveUrl: g.saveFile ? `${cleanBase}/${encodeRelativePath(g.saveFile)}` : null,
      })
    );

    // Verifica BIOS opcional de PS1
    const candidates = catalog.biosCandidates || [
      "bios/scph5501.bin",
      "bios/SCPH1001.BIN",
      "bios/PSXONPSP660.bin",
    ];
    for (const rel of candidates) {
      try {
        const biosUrl = `${cleanBase}/${encodeRelativePath(rel)}`;
        const head = await fetch(biosUrl, { method: "HEAD" });
        if (head.ok) {
          state.biosInfo = { name: rel.split("/").pop(), url: biosUrl };
          break;
        }
      } catch (_) {}
    }

    setConnectionStatus(true, modeLabel);
    renderRecentGames();
    renderLibrary();
  }

  // ==================== Integração Google Drive ====================

  async function driveJson(url, opts = {}) {
    const headers = Object.assign(
      { Authorization: `Bearer ${state.drive.accessToken}` },
      opts.headers || {}
    );
    const resp = await fetch(url, Object.assign({}, opts, { headers }));
    if (resp.status === 401) {
      clearSavedDriveToken(true);
      state.drive.needsReconnect = true;
      throw new Error("Sessão do Google Drive expirou. Clique em Conectar Google Drive novamente.");
    }
    if (!resp.ok) {
      const txt = await resp.text().catch(() => "");
      throw new Error(`Google Drive erro ${resp.status}: ${txt.slice(0, 180)}`);
    }
    return resp.json();
  }

  async function driveList(q) {
    const files = [];
    let pageToken = "";
    do {
      const params = new URLSearchParams({
        q,
        fields: "nextPageToken,files(id,name,mimeType,size,parents,modifiedTime)",
        pageSize: "200",
        spaces: "drive",
      });
      if (pageToken) params.set("pageToken", pageToken);
      const data = await driveJson(`https://www.googleapis.com/drive/v3/files?${params}`);
      if (data.files) files.push(...data.files);
      pageToken = data.nextPageToken || "";
    } while (pageToken);
    return files;
  }

  async function findDriveFolder(name, parentId = null) {
    const safeName = name.replace(/'/g, "\\'");
    let q = `mimeType='application/vnd.google-apps.folder' and name='${safeName}' and trashed=false`;
    if (parentId) q += ` and '${parentId}' in parents`;
    const list = await driveList(q);
    return list[0] || null;
  }

  async function ensureDriveSubfolder(name, parentId) {
    const existing = await findDriveFolder(name, parentId);
    if (existing) return existing;
    return driveJson("https://www.googleapis.com/drive/v3/files", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        mimeType: "application/vnd.google-apps.folder",
        parents: [parentId],
      }),
    });
  }

  async function findAllDriveFolders(names) {
    const clauses = names
      .map((n) => `name='${n.replace(/'/g, "\\'")}'`)
      .join(" or ");
    return driveList(`mimeType='application/vnd.google-apps.folder' and (${clauses}) and trashed=false`);
  }

  async function listFilesRecursive(folderId, maxDepth = 2) {
    const children = await driveList(`'${folderId}' in parents and trashed=false`);
    const files = [];
    for (const item of children) {
      if (item.mimeType === "application/vnd.google-apps.folder") {
        if (maxDepth > 0) {
          const nested = await listFilesRecursive(item.id, maxDepth - 1);
          files.push(...nested);
        }
      } else {
        files.push(item);
      }
    }
    return files;
  }

  async function loadGoogleDriveLibrary() {
    setConnectionStatus(false, "Lendo Google Drive...");
    const targetName = (state.settings.driveFolderName || "Videogames").trim();
    const rootNames = Array.from(new Set([targetName, "Videogames", "upload-para-nuvem", "novos-para-subir"]));

    const rootFolders = await findAllDriveFolders(rootNames);
    // Também procura pastas de console colocadas diretamente na raiz do Meu Drive (ex: "Gameboy Advanced", "gba", "Master System")
    const looseConsoleNames = Array.from(
      new Set(Object.values(CONSOLES).flatMap((c) => c.driveFolders.concat(["Gameboy Advanced", "Game Boy Advance", "Master System", "Super Nintendo", "PS1"])))
    );
    const looseConsoleFolders = await findAllDriveFolders(looseConsoleNames);

    if (!rootFolders.length && !looseConsoleFolders.length) {
      throw new Error(
        `Pasta "${targetName}" não encontrada no seu Google Drive. Suba a pasta "upload-para-nuvem" para o Meu Drive.`
      );
    }

    // Prioriza a pasta principal (Videogames ou upload-para-nuvem) para salvar saves/novos uploads
    const primaryRoot =
      rootFolders.find((f) => f.name.toLowerCase() === targetName.toLowerCase()) ||
      rootFolders.find((f) => f.name.toLowerCase() === "upload-para-nuvem") ||
      rootFolders[0] ||
      looseConsoleFolders[0];

    state.drive.rootFolderId = primaryRoot.id;
    state.drive.savesByName.clear();
    state.biosInfo = null;

    const metaByFileName = new Map();
    const consoleFoldersByCore = new Map(Object.keys(CONSOLES).map((k) => [k, []]));
    const seenConsoleFolderIds = new Set();

    function matchCoreForFolderName(nameLower) {
      for (const [core, def] of Object.entries(CONSOLES)) {
        if (def.driveFolders.includes(nameLower)) return core;
      }
      if (nameLower.includes("gameboy") || nameLower.includes("game boy") || nameLower === "gba") return "gba";
      if (nameLower.includes("master system") || nameLower === "sms" || nameLower === "mastersystem") return "segaMS";
      if (nameLower.includes("super nintendo") || nameLower === "snes") return "snes";
      if (nameLower === "ps1" || nameLower === "psx" || nameLower.includes("playstation")) return "psx";
      return null;
    }

    let savesFolder = null;
    const biosFolders = [];

    for (const root of rootFolders) {
      const rootChildren = await driveList(`'${root.id}' in parents and trashed=false`);
      for (const child of rootChildren) {
        const lower = child.name.toLowerCase();
        if (child.mimeType === "application/vnd.google-apps.folder") {
          if (lower === "saves" && !savesFolder) {
            savesFolder = child;
          } else if (lower === "bios") {
            biosFolders.push(child);
          } else if (lower === "novos-para-subir" || lower === "upload-para-nuvem") {
            // Se o usuário soltou uma subpasta inteira dentro da outra, também inspeciona os filhos dela
            const subChildren = await driveList(`'${child.id}' in parents and trashed=false`);
            for (const sc of subChildren) {
              if (sc.mimeType === "application/vnd.google-apps.folder") {
                const c = matchCoreForFolderName(sc.name.toLowerCase());
                if (c && !seenConsoleFolderIds.has(sc.id)) {
                  seenConsoleFolderIds.add(sc.id);
                  consoleFoldersByCore.get(c).push(sc);
                }
              }
            }
          } else {
            const c = matchCoreForFolderName(lower);
            if (c && !seenConsoleFolderIds.has(child.id)) {
              seenConsoleFolderIds.add(child.id);
              consoleFoldersByCore.get(c).push(child);
            }
          }
        } else if (lower === "library.json") {
          try {
            const resp = await fetch(
              `https://www.googleapis.com/drive/v3/files/${child.id}?alt=media`,
              { headers: { Authorization: `Bearer ${state.drive.accessToken}` } }
            );
            if (resp.ok) {
              const cat = await resp.json();
              for (const g of cat.games || []) {
                metaByFileName.set(g.fileName.toLowerCase(), g);
              }
            }
          } catch (_) {}
        }
      }
    }

    // Inclui também pastas de console soltas no Drive (ex: "Gameboy Advanced" na raiz do Meu Drive)
    for (const lf of looseConsoleFolders) {
      const c = matchCoreForFolderName(lf.name.toLowerCase());
      if (c && !seenConsoleFolderIds.has(lf.id)) {
        seenConsoleFolderIds.add(lf.id);
        consoleFoldersByCore.get(c).push(lf);
      }
    }

    // Subpasta saves/
    if (!savesFolder) {
      savesFolder = await ensureDriveSubfolder("saves", primaryRoot.id);
    }
    state.drive.savesFolderId = savesFolder.id;
    const saveFiles = await driveList(`'${savesFolder.id}' in parents and trashed=false`);
    for (const sf of saveFiles) {
      state.drive.savesByName.set(sf.name.toLowerCase(), sf.id);
    }

    // Subpasta bios/
    for (const biosFolder of biosFolders) {
      const biosFiles = await driveList(`'${biosFolder.id}' in parents and trashed=false`);
      const binFiles = biosFiles.filter((f) => /\.bin$/i.test(f.name));
      const preferred =
        binFiles.find((f) => /scph5501|scph1001|psxonpsp660/i.test(f.name)) || binFiles[0];
      if (preferred) {
        state.biosInfo = { name: preferred.name, driveFileId: preferred.id };
        break;
      }
    }

    // Escaneia todas as pastas de cada console recursivamente (inclusive subpastas como Jogos/)
    const discovered = [];
    const seenKeys = new Set();

    for (const [core, def] of Object.entries(CONSOLES)) {
      const folders = consoleFoldersByCore.get(core) || [];
      for (const folder of folders) {
        const roms = await listFilesRecursive(folder.id, 2);
        for (const rf of roms) {
          if (!def.exts.test(rf.name)) continue;
          // Ignora arquivos muito pequenos (< 8 KB) que costumam ser páginas HTML de erro
          const sizeNum = Number(rf.size) || 0;
          if (sizeNum > 0 && sizeNum < 10000 && /\.(zip|7z|rar|chd|gba|sfc|smc|sms)$/i.test(rf.name)) {
            continue;
          }
          const dedupeKey = `${core}::${rf.name.toLowerCase()}`;
          if (seenKeys.has(dedupeKey)) continue;
          seenKeys.add(dedupeKey);

          const catalogMeta = metaByFileName.get(rf.name.toLowerCase());
          const fallback = defaultMetaForFile(rf.name, core);
          const stem = rf.name.replace(/\.[^.]+$/, "");
          const srmName = `${stem}.srm`;
          const driveSaveId = state.drive.savesByName.get(srmName.toLowerCase()) || null;

          discovered.push({
            id: `${core}-${rf.id}`,
            title: (catalogMeta && catalogMeta.title) || fallback.title,
            core,
            console: def.name,
            year: (catalogMeta && catalogMeta.year) || fallback.year || "",
            genre: (catalogMeta && catalogMeta.genre) || fallback.genre,
            icon: (catalogMeta && catalogMeta.icon) || fallback.icon,
            accent: (catalogMeta && catalogMeta.accent) || fallback.accent,
            fileName: rf.name,
            sizeBytes: sizeNum || (catalogMeta && catalogMeta.sizeBytes) || 0,
            source: "gdrive",
            driveFileId: rf.id,
            srmName,
            driveSaveId,
          });
        }
      }
    }

    // Ignora arquivos dentro de pastas de PlayStation 2 para que .chd de PS2 não apareçam em PS1
    const ps2Folders = await findAllDriveFolders(["ps2", "PS2", "Playstation 2", "PlayStation 2"]);
    const ps2FolderIds = new Set(ps2Folders.map((f) => f.id));

    // Também busca globalmente no Drive por extensões inequívocas (.gba, .sms, .sfc, .smc, .chd)
    // assim encontra qualquer ROM mesmo que tenha sido colocada em outra pasta ou na raiz do Meu Drive!
    const globalRomFiles = await driveList(
      "trashed=false and mimeType!='application/vnd.google-apps.folder' and " +
        "(name contains '.gba' or name contains '.GBA' or name contains '.sms' or name contains '.SMS' " +
        "or name contains '.sfc' or name contains '.SFC' or name contains '.smc' or name contains '.SMC' " +
        "or name contains '.chd' or name contains '.CHD')"
    );
    for (const rf of globalRomFiles) {
      if (Array.isArray(rf.parents) && rf.parents.some((pid) => ps2FolderIds.has(pid))) continue;
      const core = detectCoreByExtension(rf.name);
      if (!core || !CONSOLES[core]) continue;
      const sizeNum = Number(rf.size) || 0;
      if (sizeNum > 0 && sizeNum < 10000) continue;
      const dedupeKey = `${core}::${rf.name.toLowerCase()}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      const def = CONSOLES[core];
      const catalogMeta = metaByFileName.get(rf.name.toLowerCase());
      const fallback = defaultMetaForFile(rf.name, core);
      const stem = rf.name.replace(/\.[^.]+$/, "");
      const srmName = `${stem}.srm`;
      const driveSaveId = state.drive.savesByName.get(srmName.toLowerCase()) || null;

      discovered.push({
        id: `${core}-${rf.id}`,
        title: (catalogMeta && catalogMeta.title) || fallback.title,
        core,
        console: def.name,
        year: (catalogMeta && catalogMeta.year) || fallback.year || "",
        genre: (catalogMeta && catalogMeta.genre) || fallback.genre,
        icon: (catalogMeta && catalogMeta.icon) || fallback.icon,
        accent: (catalogMeta && catalogMeta.accent) || fallback.accent,
        fileName: rf.name,
        sizeBytes: sizeNum || (catalogMeta && catalogMeta.sizeBytes) || 0,
        source: "gdrive",
        driveFileId: rf.id,
        srmName,
        driveSaveId,
      });
    }

    discovered.sort((a, b) => a.console.localeCompare(b.console) || a.title.localeCompare(b.title));

    state.mode = "gdrive";
    state.games = discovered;
    state.drive.rootFolderName = primaryRoot.name;
    state.drive.needsReconnect = false;

    // Descobre e-mail da conta para facilitar futuras reconexões automáticas (login_hint)
    if (!state.drive.userEmail) {
      try {
        const about = await driveJson("https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)");
        if (about && about.user && about.user.emailAddress) {
          saveDriveToken(state.drive.accessToken, Math.floor((state.drive.expiresAt - Date.now()) / 1000), about.user.emailAddress);
        }
      } catch (_) {}
    }

    await loadRecentFromDrive();
    saveDriveCatalogCache();
    setConnectionStatus(true, `Google Drive (${primaryRoot.name})`);
    el.btnConnectDrive.textContent = "Atualizar Drive";
    if (el.btnUploadDrive) el.btnUploadDrive.classList.remove("hidden");
    renderRecentGames();
    renderLibrary();
  }

  function detectCoreByExtension(fileName) {
    const ext = (fileName.split(".").pop() || "").toLowerCase();
    if (["sfc", "smc"].includes(ext)) return "snes";
    if (ext === "gba") return "gba";
    if (ext === "sms") return "segaMS";
    if (["chd", "pbp", "iso", "bin", "img"].includes(ext)) return "psx";
    return null;
  }

  async function uploadResumableToDrive(file, targetFolderId, onProgress) {
    // 1. Inicia sessão de upload resumível (suporta arquivos grandes > 5 MB com confiabilidade total)
    const initResp = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${state.drive.accessToken}`,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Type": "application/octet-stream",
          "X-Upload-Content-Length": String(file.size),
        },
        body: JSON.stringify({ name: file.name, parents: [targetFolderId] }),
      }
    );
    if (!initResp.ok) {
      const txt = await initResp.text().catch(() => "");
      throw new Error(`Falha ao iniciar upload (${initResp.status}): ${txt.slice(0, 120)}`);
    }
    const uploadUrl = initResp.headers.get("Location");
    if (!uploadUrl) {
      throw new Error("Google Drive não retornou URL de upload resumível.");
    }

    // 2. Envia o arquivo binário via PUT com progresso real em MB
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl, true);
      xhr.setRequestHeader("Content-Type", "application/octet-stream");
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && onProgress) {
          onProgress(ev.loaded, ev.total);
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.responseText);
        else reject(new Error(`HTTP ${xhr.status}: ${(xhr.responseText || "").slice(0, 140)}`));
      };
      xhr.onerror = () => reject(new Error("Erro de rede durante o upload"));
      xhr.onabort = () => reject(Object.assign(new Error("Upload cancelado"), { name: "AbortError" }));
      state.abortController = { abort: () => xhr.abort() };
      xhr.send(file);
    });
  }

  async function uploadRomsToDrive(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    if (state.mode !== "gdrive" || !hasValidDriveToken() || !state.drive.rootFolderId) {
      showToast("Conecte seu Google Drive antes de enviar ROMs.", 4000);
      startGoogleDriveLogin();
      return;
    }

    el.dlTitle.textContent = "Enviando ROMs para o Google Drive...";
    el.dlSubtitle.textContent = "Arquivos que já estão no seu Drive são pulados automaticamente.";
    el.dlFill.style.width = "0%";
    el.dlBytes.textContent = `0 / ${files.length} arquivos`;
    el.dlPercent.textContent = "0%";
    el.downloadOverlay.classList.remove("hidden");

    let uploaded = 0;
    let alreadyExists = 0;
    let skipped = 0;
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const core = detectCoreByExtension(file.name);
        if (!core) {
          skipped++;
          continue;
        }
        const folderName = CONSOLES[core].uploadFolder;
        const targetFolder = await ensureDriveSubfolder(folderName, state.drive.rootFolderId);
        const safeName = file.name.replace(/'/g, "\\'");
        const existing = await driveList(
          `'${targetFolder.id}' in parents and name='${safeName}' and trashed=false`
        );

        if (existing[0]) {
          alreadyExists++;
          el.dlTitle.textContent = `Pulando já existente (${i + 1}/${files.length}): ${file.name}`;
          continue;
        }

        el.dlTitle.textContent = `Enviando (${i + 1}/${files.length}): ${file.name}`;
        el.dlBytes.textContent = `0 MB / ${formatBytes(file.size)} → ${folderName}/`;
        el.dlFill.style.width = "0%";
        el.dlPercent.textContent = "0%";

        const onProg = (loaded, total) => {
          const pct = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
          el.dlFill.style.width = `${pct}%`;
          el.dlBytes.textContent = `${formatBytes(loaded)} / ${formatBytes(total)} → ${folderName}/`;
          el.dlPercent.textContent = `${pct}%`;
        };

        await uploadResumableToDrive(file, targetFolder.id, onProg);
        uploaded++;
      }

      el.dlFill.style.width = "100%";
      el.dlPercent.textContent = "100%";
      await loadGoogleDriveLibrary();
      const extra = [];
      if (alreadyExists) extra.push(`${alreadyExists} já existiam`);
      if (skipped) extra.push(`${skipped} ignorado(s)`);
      showToast(
        `${uploaded} jogo(s) enviado(s) para o Google Drive!${extra.length ? ` (${extra.join(", ")})` : ""}`,
        6000
      );
    } catch (err) {
      if (err.name === "AbortError") showToast("Envio cancelado.");
      else showToast(`Erro no envio: ${err.message}`, 6000);
    } finally {
      state.abortController = null;
      el.downloadOverlay.classList.add("hidden");
    }
  }

  function startGoogleDriveLogin(opts = {}) {
    const { silent = false, pendingGame = null } = opts;
    const clientId = (state.settings.googleClientId || "").trim();
    if (!clientId) {
      if (!silent) {
        openSettingsModal();
        showToast("Informe seu Google OAuth Client ID para conectar o Drive.", 4500);
      }
      return;
    }

    if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
      if (!silent) {
        showToast("Biblioteca do Google ainda carregando. Tente novamente em 2 segundos.");
      }
      return;
    }

    if (pendingGame) {
      state.drive.pendingGameAfterLogin = pendingGame;
    }

    const tokenConfig = {
      client_id: clientId,
      scope: "https://www.googleapis.com/auth/drive",
      callback: async (tokenResponse) => {
        if (tokenResponse.error) {
          state.drive.pendingGameAfterLogin = null;
          if (!silent) {
            showToast(`Login cancelado ou falhou: ${tokenResponse.error}`, 5000);
          }
          return;
        }
        saveDriveToken(tokenResponse.access_token, tokenResponse.expires_in, state.drive.userEmail);
        try {
          await loadGoogleDriveLibrary();
          const toLaunch = state.drive.pendingGameAfterLogin;
          state.drive.pendingGameAfterLogin = null;
          if (toLaunch) {
            const freshGame =
              state.games.find((g) => recentKey(g) === recentKey(toLaunch)) || toLaunch;
            launchGame(freshGame);
          } else {
            showToast(`Google Drive conectado! ${state.games.length} jogos prontos.`);
          }
        } catch (err) {
          state.drive.pendingGameAfterLogin = null;
          setConnectionStatus(false, "Erro no Drive");
          showToast(err.message, 6000);
        }
      },
    };

    if (state.drive.userEmail) {
      tokenConfig.hint = state.drive.userEmail;
    }

    state.drive.tokenClient = window.google.accounts.oauth2.initTokenClient(tokenConfig);
    state.drive.tokenClient.requestAccessToken({ prompt: "" });
  }

  async function uploadSaveToDrive(fileName, uint8Bytes) {
    if (state.mode !== "gdrive" || !state.drive.accessToken || !state.drive.savesFolderId) {
      return false;
    }

    let existingId = state.drive.savesByName.get(fileName.toLowerCase());
    if (!existingId) {
      try {
        const matches = await driveList(
          `'${state.drive.savesFolderId}' in parents and name='${escapeDriveName(fileName)}' and trashed=false`
        );
        if (matches.length > 0) {
          existingId = matches[0].id;
          state.drive.savesByName.set(fileName.toLowerCase(), existingId);
        }
      } catch (_) {}
    }
    const blob = new Blob([uint8Bytes], { type: "application/octet-stream" });

    if (existingId) {
      const resp = await fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${existingId}?uploadType=media`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${state.drive.accessToken}`,
            "Content-Type": "application/octet-stream",
          },
          body: blob,
        }
      );
      if (!resp.ok) throw new Error(`Falha ao atualizar save (${resp.status})`);
      return true;
    } else {
      const metadata = {
        name: fileName,
        parents: [state.drive.savesFolderId],
      };
      const form = new FormData();
      form.append(
        "metadata",
        new Blob([JSON.stringify(metadata)], { type: "application/json" })
      );
      form.append("file", blob);

      const resp = await fetch(
        "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${state.drive.accessToken}` },
          body: form,
        }
      );
      if (!resp.ok) throw new Error(`Falha ao criar save (${resp.status})`);
      const created = await resp.json();
      state.drive.savesByName.set(fileName.toLowerCase(), created.id);
      return true;
    }
  }

  // ==================== Download com Progresso (em RAM) ====================

  async function fetchBlobWithProgress(url, headers, expectedSize, title) {
    state.abortController = new AbortController();
    el.dlTitle.textContent = `Carregando ${title}...`;
    el.dlFill.style.width = "0%";
    el.dlBytes.textContent = `0 MB / ${formatBytes(expectedSize)}`;
    el.dlPercent.textContent = "0%";
    el.downloadOverlay.classList.remove("hidden");

    try {
      const resp = await fetch(url, {
        headers: headers || {},
        signal: state.abortController.signal,
      });
      if (!resp.ok) {
        throw new Error(`Falha ao baixar arquivo (HTTP ${resp.status})`);
      }

      const contentLength = Number(resp.headers.get("content-length")) || expectedSize || 0;
      if (!resp.body || !resp.body.getReader) {
        const blob = await resp.blob();
        return blob;
      }

      const reader = resp.body.getReader();
      const chunks = [];
      let received = 0;
      const startedAt = performance.now();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.byteLength;

        const pct = contentLength > 0 ? Math.min(100, Math.round((received / contentLength) * 100)) : 0;
        const elapsedSec = Math.max(0.2, (performance.now() - startedAt) / 1000);
        const speedMBs = received / (1024 * 1024) / elapsedSec;

        el.dlFill.style.width = `${pct}%`;
        el.dlBytes.textContent =
          contentLength > 0
            ? `${formatBytes(received)} / ${formatBytes(contentLength)} (${speedMBs.toFixed(1)} MB/s)`
            : `${formatBytes(received)} (${speedMBs.toFixed(1)} MB/s)`;
        el.dlPercent.textContent = contentLength > 0 ? `${pct}%` : "...";
      }

      return new Blob(chunks);
    } finally {
      el.downloadOverlay.classList.add("hidden");
      state.abortController = null;
    }
  }

  async function fetchArrayBufferOptional(url, headers) {
    try {
      const resp = await fetch(url, { headers: headers || {} });
      if (!resp.ok) return null;
      return await resp.arrayBuffer();
    } catch (_) {
      return null;
    }
  }

  // ==================== Inicialização do Emulador ====================

  async function launchGame(game) {
    // Se for jogo do Google Drive e o token expirou (>1h), renova automaticamente e já abre o jogo!
    if (game.source === "gdrive" && !hasValidDriveToken()) {
      showToast("Renovando sessão do Google Drive para abrir o jogo...", 3500);
      startGoogleDriveLogin({ pendingGame: game });
      return;
    }

    // Registra imediatamente em "Jogados por último" ao iniciar o jogo
    if (game.source !== "file") {
      recordRecentGame(game);
    }

    const objectUrls = [];
    let gameUrl = "";
    let romBlob = null;
    let biosUrl = null;
    let biosBytes = null;
    let biosName = null;
    let initialSrmBytes = null;

    try {
      const authHeaders =
        game.source === "gdrive"
          ? { Authorization: `Bearer ${state.drive.accessToken}` }
          : {};

      if (game.source === "file" && game.localFile) {
        romBlob = game.localFile;
        gameUrl = URL.createObjectURL(romBlob);
        objectUrls.push(gameUrl);
        const expectedSrmName = game.srmName || `${(game.fileName || "").replace(/\.[^.]+$/, "")}.srm`;
        const localRec = await idbLoadSrm(expectedSrmName);
        if (localRec && localRec.bytes && localRec.bytes.byteLength) {
          initialSrmBytes = localRec.bytes;
        }
      } else if (game.source === "gdrive") {
        const romUrl = `https://www.googleapis.com/drive/v3/files/${game.driveFileId}?alt=media`;
        const blob = await fetchBlobWithProgress(romUrl, authHeaders, game.sizeBytes, game.title);
        romBlob = blob;
        gameUrl = URL.createObjectURL(blob);
        objectUrls.push(gameUrl);

        // Save .srm do Google Drive (com busca direta se o catálogo veio do cache)
        const expectedSrmName = game.srmName || `${game.fileName.replace(/\.[^.]+$/, "")}.srm`;
        let saveId = game.driveSaveId || state.drive.savesByName.get(expectedSrmName.toLowerCase());
        let driveModifiedMs = 0;
        if (!saveId && state.drive.savesFolderId) {
          try {
            const found = await driveList(
              `'${state.drive.savesFolderId}' in parents and name='${escapeDriveName(expectedSrmName)}' and trashed=false`
            );
            if (found.length > 0) {
              saveId = found[0].id;
              driveModifiedMs = found[0].modifiedTime ? Date.parse(found[0].modifiedTime) || 0 : 0;
              state.drive.savesByName.set(expectedSrmName.toLowerCase(), saveId);
              game.driveSaveId = saveId;
            }
          } catch (_) {}
        } else if (saveId && !driveModifiedMs) {
          try {
            const meta = await driveJson(
              `https://www.googleapis.com/drive/v3/files/${saveId}?fields=id,modifiedTime`
            );
            if (meta && meta.modifiedTime) {
              driveModifiedMs = Date.parse(meta.modifiedTime) || 0;
            }
          } catch (_) {}
        }
        const localRec = await idbLoadSrm(expectedSrmName);
        if (saveId) {
          initialSrmBytes = await fetchArrayBufferOptional(
            `https://www.googleapis.com/drive/v3/files/${saveId}?alt=media`,
            authHeaders
          );
        }
        if (localRec && localRec.bytes && localRec.bytes.byteLength) {
          const localNewer = !initialSrmBytes || (localRec.updatedAt || 0) > driveModifiedMs + 2000;
          if (localNewer) {
            initialSrmBytes = localRec.bytes;
          }
        }

        // BIOS de PS1 do Google Drive (se houver)
        if (game.core === "psx" && state.biosInfo && state.biosInfo.driveFileId) {
          const biosBuf = await fetchArrayBufferOptional(
            `https://www.googleapis.com/drive/v3/files/${state.biosInfo.driveFileId}?alt=media`,
            authHeaders
          );
          if (biosBuf) {
            biosBytes = biosBuf;
            biosName = state.biosInfo.name || "scph5501.bin";
            biosUrl = URL.createObjectURL(new Blob([biosBuf]));
            objectUrls.push(biosUrl);
          }
        }
      } else {
        // Modo Local ou URL Direta / Cloudflare R2
        const blob = await fetchBlobWithProgress(game.url, {}, game.sizeBytes, game.title);
        romBlob = blob;
        gameUrl = URL.createObjectURL(blob);
        objectUrls.push(gameUrl);

        if (game.saveUrl) {
          initialSrmBytes = await fetchArrayBufferOptional(game.saveUrl);
        }
        if (!initialSrmBytes) {
          const expectedSrmName = game.srmName || `${(game.fileName || "").replace(/\.[^.]+$/, "")}.srm`;
          const localRec = await idbLoadSrm(expectedSrmName);
          if (localRec && localRec.bytes && localRec.bytes.byteLength) {
            initialSrmBytes = localRec.bytes;
          }
        }
        if (game.core === "psx" && state.biosInfo && state.biosInfo.url) {
          biosUrl = state.biosInfo.url;
        }
      }

      // Configura sessão ativa
      const cheatsBundle = getCheatsBundleForGame(game);
      state.activeSession = {
        game,
        romBlob,
        objectUrls,
        srmName: game.srmName || `${prettyTitleFromFilename(game.fileName)}.srm`,
        saveSyncDebounce: null,
        cheatKey: cheatsBundle.key,
        cheatTips: cheatsBundle.tips,
      };

      el.playerConsoleBadge.textContent = consoleInfo(game.core).short;
      el.playerConsoleBadge.className = `console-badge ${game.core}`;
      el.playerTitle.textContent = game.title;
      el.playerStatus.textContent = initialSrmBytes
        ? "Iniciando com seu save..."
        : "Iniciando emulador...";
      el.btnSyncSave.textContent =
        state.mode === "gdrive" ? "💾 Salvar" : "💾 Baixar";
      updateAnalogButtonUI();
      updateVideoShaderUI();
      updatePsxQualityUI(game.core);
      updateCheatsButtonUI([]);
      closeCheatsModal();
      if (el.btnFastForward) {
        el.btnFastForward.textContent = "⏩ R3";
        el.btnFastForward.classList.remove("btn-primary");
      }

      window.__ARCADE_LAUNCH__ = {
        core: game.core,
        gameUrl,
        gameName: game.fileName,
        biosUrl,
        biosBytes,
        biosName,
        initialSrmBytes,
        analogAsDpad: state.analogAsDpad,
        videoShader: state.videoShader,
        psxQuality: state.psxQuality,
        cheats: cheatsBundle.codes,
        emulatorCdn: DEFAULT_CFG.emulatorCdn,
        language: DEFAULT_CFG.language,
        onCheatsChange: (cheats) => {
          updateCheatsButtonUI(cheats);
          if (el.cheatsOverlay && !el.cheatsOverlay.classList.contains("hidden")) {
            renderCheatsModal(cheats);
          }
        },
        onStatus: (text) => {
          el.playerStatus.textContent = text;
        },
        onFastForwardChange: (active) => {
          if (el.btnFastForward) {
            el.btnFastForward.textContent = active ? "⏩ ON" : "⏩ R3";
            el.btnFastForward.classList.toggle("btn-primary", active);
          }
          el.playerStatus.textContent = active ? "⏩ Velocidade máxima (Fast Forward)" : "Jogando";
        },
        onSrmSave: (bytes) => {
          if (!state.activeSession || !bytes || !bytes.byteLength) return;
          const srmName = state.activeSession.srmName;
          // Salva imediatamente no IndexedDB local (protege contra Ctrl+Shift+R / fechar aba)
          idbSaveSrm(srmName, bytes);
          if (state.mode !== "gdrive" || !hasValidDriveToken()) {
            el.playerStatus.textContent = "Save salvo localmente";
            return;
          }
          clearTimeout(state.activeSession.saveSyncDebounce);
          state.activeSession.saveSyncDebounce = setTimeout(async () => {
            try {
              if (!state.activeSession) return;
              el.playerStatus.textContent = "Sincronizando save no Drive...";
              await uploadSaveToDrive(srmName, bytes);
              const savedId = state.drive.savesByName.get(srmName.toLowerCase());
              if (savedId) {
                game.driveSaveId = savedId;
                saveDriveCatalogCache();
              }
              el.playerStatus.textContent = "Save sincronizado no Drive";
            } catch (err) {
              console.warn(err);
              el.playerStatus.textContent = "Save local OK (falha no Drive)";
            }
          }, 1000);
        },
        onStateSave: async (bytes) => {
          if (state.mode !== "gdrive") return;
          try {
            const stateName = state.activeSession.srmName.replace(/\.srm$/i, ".state");
            el.playerStatus.textContent = "Salvando Save State no Drive...";
            await uploadSaveToDrive(stateName, bytes);
            el.playerStatus.textContent = "Save State salvo no Google Drive";
          } catch (err) {
            console.warn(err);
          }
        },
      };

      el.playerOverlay.classList.remove("hidden");
      startWakeLockGuard();
      el.playerFrame.src = `./player.html?t=${Date.now()}`;
    } catch (err) {
      objectUrls.forEach((u) => URL.revokeObjectURL(u));
      if (err.name === "AbortError") {
        showToast("Download cancelado.");
      } else {
        showToast(`Erro ao iniciar jogo: ${err.message}`, 6000);
      }
    }
  }

  async function exportOrSyncCurrentSave(silent = false) {
    if (!state.activeSession) return;
    try {
      const fn =
        el.playerFrame.contentWindow && el.playerFrame.contentWindow.__ARCADE_EXPORT_SRM__;
      const bytes = fn ? fn() : null;
      if (!bytes || !bytes.length) {
        if (!silent) showToast("Nenhum save .srm gerado ainda neste jogo.");
        return;
      }

      const srmName = state.activeSession.srmName;
      await idbSaveSrm(srmName, bytes);

      if (state.mode === "gdrive") {
        if (!hasValidDriveToken() || !state.drive.savesFolderId) {
          el.playerStatus.textContent = "Save salvo localmente";
          if (!silent) {
            showToast("Save salvo no navegador! Reconecte o Google Drive para enviar à nuvem.", 5000);
          }
          return;
        }
        el.playerStatus.textContent = "Enviando save para o Drive...";
        await uploadSaveToDrive(srmName, bytes);
        const savedId = state.drive.savesByName.get(srmName.toLowerCase());
        if (savedId) {
          state.activeSession.game.driveSaveId = savedId;
          saveDriveCatalogCache();
        }
        el.playerStatus.textContent = "Save salvo no Google Drive!";
        if (!silent) showToast("Save sincronizado com seu Google Drive!");
      } else if (!silent) {
        const blob = new Blob([bytes], { type: "application/octet-stream" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = state.activeSession.srmName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        showToast(`Arquivo ${state.activeSession.srmName} baixado!`);
      }
    } catch (err) {
      if (!silent) showToast(`Erro ao salvar: ${err.message}`, 5000);
    }
  }

  async function closePlayer() {
    if (state.activeSession) {
      await exportOrSyncCurrentSave(true);
    }
    closeCheatsModal();
    await releaseWakeLock();
    el.playerFrame.src = "about:blank";
    el.playerOverlay.classList.add("hidden");

    if (state.activeSession) {
      clearTimeout(state.activeSession.saveSyncDebounce);
      state.activeSession.objectUrls.forEach((u) => URL.revokeObjectURL(u));
      state.activeSession = null;
    }
    window.__ARCADE_LAUNCH__ = null;

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    renderLibrary();
  }

  // ==================== Abrir ROM Local (Drag & Drop) ====================

  function playLocalFile(file) {
    if (!file) return;
    const core = detectCoreByExtension(file.name);
    if (!core) {
      showToast("Formato não reconhecido. Use .sfc/.smc (SNES), .gba (GBA), .sms (Master System) ou .chd/.pbp/.iso/.bin (PS1).", 5500);
      return;
    }

    const meta = defaultMetaForFile(file.name, core);
    launchGame({
      id: `local-${Date.now()}`,
      title: meta.title,
      core,
      console: consoleInfo(core).name,
      fileName: file.name,
      sizeBytes: file.size,
      source: "file",
      localFile: file,
      srmName: `${file.name.replace(/\.[^.]+$/, "")}.srm`,
    });
  }

  // ==================== Modais & Eventos ====================

  function openSettingsModal() {
    el.cfgClientId.value = state.settings.googleClientId || "";
    el.cfgDriveFolder.value = state.settings.driveFolderName || "Videogames";
    el.cfgCloudUrl.value = state.settings.cloudBaseUrl || "";
    el.settingsOverlay.classList.remove("hidden");
  }

  function closeSettingsModal() {
    el.settingsOverlay.classList.add("hidden");
  }

  if (el.btnUploadDrive && el.driveUploadInput) {
    el.btnUploadDrive.addEventListener("click", () => el.driveUploadInput.click());
    el.driveUploadInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files.length) {
        uploadRomsToDrive(e.target.files);
      }
      e.target.value = "";
    });
  }

  el.btnConnectDrive.addEventListener("click", () => {
    if (state.mode === "gdrive" && hasValidDriveToken()) {
      loadGoogleDriveLibrary()
        .then(() => showToast(`Biblioteca atualizada! ${state.games.length} jogos.`))
        .catch(() => startGoogleDriveLogin());
    } else {
      startGoogleDriveLogin();
    }
  });
  el.btnHeroDrive.addEventListener("click", () => startGoogleDriveLogin());
  el.btnSettings.addEventListener("click", openSettingsModal);
  el.btnHeroSettings.addEventListener("click", openSettingsModal);
  el.btnEmptySettings.addEventListener("click", openSettingsModal);
  el.btnSettingsClose.addEventListener("click", closeSettingsModal);

  el.btnSaveSettings.addEventListener("click", () => {
    saveSettings({
      googleClientId: el.cfgClientId.value.trim(),
      driveFolderName: el.cfgDriveFolder.value.trim() || "Videogames",
      cloudBaseUrl: el.cfgCloudUrl.value.trim(),
    });
    closeSettingsModal();
    startGoogleDriveLogin();
  });

  el.btnUseCloudUrl.addEventListener("click", async () => {
    const url = el.cfgCloudUrl.value.trim();
    if (!url) {
      showToast("Informe uma URL base válida (ex: https://pub-xxx.r2.dev).");
      return;
    }
    saveSettings({
      googleClientId: el.cfgClientId.value.trim(),
      driveFolderName: el.cfgDriveFolder.value.trim() || "Videogames",
      cloudBaseUrl: url,
    });
    closeSettingsModal();
    try {
      await connectHttpLibrary(url, "Nuvem (URL Direta)", "cloud-url");
      showToast("Biblioteca conectada via URL!");
    } catch (err) {
      showToast(`Erro ao conectar URL: ${err.message}`, 6000);
    }
  });

  el.btnHelp.addEventListener("click", () => el.helpOverlay.classList.remove("hidden"));
  el.btnHelpClose.addEventListener("click", () => el.helpOverlay.classList.add("hidden"));

  el.btnDlCancel.addEventListener("click", () => {
    if (state.abortController) state.abortController.abort();
  });

  if (el.selectPsxQuality) {
    el.selectPsxQuality.addEventListener("change", () => {
      const next = el.selectPsxQuality.value;
      if (!ALLOWED_PSX_QUALITIES.has(next)) return;
      state.psxQuality = next;
      el.selectPsxQuality.blur();
      if (state.activeSession && state.activeSession.game.core === "psx" && window.__ARCADE_LAUNCH__) {
        try {
          const exportFn =
            el.playerFrame.contentWindow && el.playerFrame.contentWindow.__ARCADE_EXPORT_SRM__;
          const srm = exportFn ? exportFn() : null;
          if (srm && srm.byteLength) {
            window.__ARCADE_LAUNCH__.initialSrmBytes = srm;
          }
        } catch (_) {}
        // EmulatorJS revoga o blob: URL após a primeira leitura; recria a partir do romBlob em memória
        if (state.activeSession.romBlob) {
          const freshUrl = URL.createObjectURL(state.activeSession.romBlob);
          state.activeSession.objectUrls.push(freshUrl);
          window.__ARCADE_LAUNCH__.gameUrl = freshUrl;
        }
        window.__ARCADE_LAUNCH__.psxQuality = next;
        window.__ARCADE_LAUNCH__.videoShader = state.videoShader;
        el.playerStatus.textContent = "Recarregando núcleo PS1...";
        el.playerFrame.src = `./player.html?t=${Date.now()}`;
        const label =
          el.selectPsxQuality.options[el.selectPsxQuality.selectedIndex]?.textContent || next;
        showToast(
          next === "stable"
            ? `Modo ${label} ativado.`
            : `Modo ${label} ativado (se falhar sem BIOS scph5501.bin, volte para 1x Estável).`,
          5000
        );
      }
    });
  }

  if (el.selectVideoShader) {
    updateVideoShaderUI();
    el.selectVideoShader.addEventListener("change", () => {
      const next = el.selectVideoShader.value;
      if (!ALLOWED_VIDEO_SHADERS.has(next)) return;
      state.videoShader = next;
      try {
        localStorage.setItem(VIDEO_SHADER_KEY, next);
      } catch (_) {}
      try {
        const fn =
          el.playerFrame.contentWindow && el.playerFrame.contentWindow.__ARCADE_SET_SHADER__;
        if (fn) fn(next);
      } catch (_) {}
      el.selectVideoShader.blur();
      const label =
        el.selectVideoShader.options[el.selectVideoShader.selectedIndex]?.textContent || next;
      showToast(`Filtro aplicado: ${label.replace(/^Imagem:\s*/i, "")}`);
    });
  }

  if (el.btnCheats) {
    el.btnCheats.addEventListener("click", () => {
      openCheatsModal();
      el.btnCheats.blur();
    });
  }
  if (el.btnCheatsClose) el.btnCheatsClose.addEventListener("click", closeCheatsModal);
  if (el.btnCheatsCloseX) el.btnCheatsCloseX.addEventListener("click", closeCheatsModal);
  if (el.cheatsOverlay) {
    el.cheatsOverlay.addEventListener("click", (e) => {
      if (e.target === el.cheatsOverlay) closeCheatsModal();
    });
  }
  if (el.cheatsSearch) {
    el.cheatsSearch.addEventListener("input", () => {
      try {
        const fn =
          el.playerFrame.contentWindow && el.playerFrame.contentWindow.__ARCADE_GET_CHEATS__;
        if (fn) renderCheatsModal(fn());
      } catch (_) {}
    });
  }
  if (el.btnCheatsDisableAll) {
    el.btnCheatsDisableAll.addEventListener("click", () => {
      try {
        const fn =
          el.playerFrame.contentWindow &&
          el.playerFrame.contentWindow.__ARCADE_DISABLE_ALL_CHEATS__;
        if (fn) {
          const updated = fn();
          renderCheatsModal(updated);
          updateCheatsButtonUI(updated);
          showToast("Todos os macetes foram desativados.");
        }
      } catch (_) {}
    });
  }
  if (el.cheatsAddForm) {
    el.cheatsAddForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const desc = (el.cheatNewDesc ? el.cheatNewDesc.value : "").trim();
      const rawCode = (el.cheatNewCode ? el.cheatNewCode.value : "").trim();
      if (!desc || !rawCode) {
        showToast("Informe o nome e o código do macete.");
        return;
      }
      const cleanCode = rawCode.replace(/[\s\r\n]+/g, "+").replace(/\+{2,}/g, "+").replace(/^\+|\+$/g, "");
      if (state.activeSession && state.activeSession.cheatKey) {
        saveCustomCheat(state.activeSession.cheatKey, desc, cleanCode);
      }
      try {
        const fn =
          el.playerFrame.contentWindow && el.playerFrame.contentWindow.__ARCADE_ADD_CHEAT__;
        if (fn) {
          const updated = fn(desc, cleanCode);
          renderCheatsModal(updated);
          updateCheatsButtonUI(updated);
        }
      } catch (_) {}
      if (el.cheatNewDesc) el.cheatNewDesc.value = "";
      if (el.cheatNewCode) el.cheatNewCode.value = "";
      showToast("Macete adicionado (desativado por padrão).");
    });
  }

  if (el.btnFastForward) {
    el.btnFastForward.addEventListener("click", () => {
      try {
        const fn = el.playerFrame.contentWindow && el.playerFrame.contentWindow.__ARCADE_TOGGLE_FF__;
        if (fn) fn();
      } catch (_) {}
    });
  }

  el.btnToggleAnalog.addEventListener("click", () => {
    state.analogAsDpad = !state.analogAsDpad;
    localStorage.setItem("cloud_arcade_analog_dpad_v1", state.analogAsDpad ? "1" : "0");
    updateAnalogButtonUI();
    try {
      const fn =
        el.playerFrame.contentWindow && el.playerFrame.contentWindow.__ARCADE_SET_ANALOG_DPAD__;
      if (fn) fn(state.analogAsDpad);
    } catch (_) {}
    showToast(
      state.analogAsDpad
        ? "Analógico esquerdo + Setas ativados!"
        : "Modo padrão (somente Setas no D-Pad)."
    );
  });

  el.btnSyncSave.addEventListener("click", () => exportOrSyncCurrentSave(false));
  el.btnClosePlayer.addEventListener("click", closePlayer);
  el.btnFullscreen.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      el.playerOverlay.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  el.filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      el.filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.filter = pill.dataset.filter;
      renderLibrary();
    });
  });

  el.recentFilterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      el.recentFilterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.recentFilter = pill.dataset.recentFilter;
      renderRecentGames();
    });
  });

  el.btnClearRecent.addEventListener("click", clearRecentGames);

  el.searchInput.addEventListener("input", () => {
    state.search = el.searchInput.value;
    renderLibrary();
  });

  // Drag & Drop
  ["dragenter", "dragover"].forEach((ev) => {
    el.dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      el.dropzone.classList.add("dragover");
    });
  });
  ["dragleave", "drop"].forEach((ev) => {
    el.dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      el.dropzone.classList.remove("dragover");
    });
  });
  el.dropzone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) playLocalFile(file);
  });
  el.localRomInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) playLocalFile(file);
    e.target.value = "";
  });

  // ==================== Inicialização Automática ====================

  async function init() {
    // 1. Tenta detectar Modo Local (quando iniciado via ./iniciar-local.sh)
    try {
      await connectHttpLibrary("./roms", "Servidor Local (Teste)", "local");
      return;
    } catch (_) {
      // Não está rodando com ./roms local — tenta URL da nuvem configurada
    }

    // 2. Se houver cloudBaseUrl configurada (ex: Cloudflare R2), conecta automaticamente
    if (state.settings.cloudBaseUrl) {
      try {
        await connectHttpLibrary(state.settings.cloudBaseUrl, "Nuvem (URL Direta)", "cloud-url");
        return;
      } catch (err) {
        console.warn("Falha ao conectar cloudBaseUrl:", err);
      }
    }

    // 3. Restaura sessão/catálogo do Google Drive automaticamente ao recarregar a página
    const savedToken = loadSavedDriveToken();
    if (savedToken && savedToken.userEmail) {
      state.drive.userEmail = savedToken.userEmail;
    }

    const cachedCatalog = loadDriveCatalogCache();
    if (cachedCatalog) {
      state.mode = "gdrive";
      state.games = cachedCatalog.games;
      state.biosInfo = cachedCatalog.biosInfo || null;
      state.drive.rootFolderId = cachedCatalog.rootFolderId || null;
      state.drive.rootFolderName = cachedCatalog.folderName || "Videogames";
      state.drive.savesFolderId = cachedCatalog.savesFolderId || null;
      state.drive.savesByName.clear();
      for (const g of state.games) {
        if (g && g.driveSaveId && g.srmName) {
          state.drive.savesByName.set(g.srmName.toLowerCase(), g.driveSaveId);
        }
      }
      renderRecentGames();
      renderLibrary();
    }

    if (savedToken && savedToken.accessToken && Date.now() < (savedToken.expiresAt || 0) - 90_000) {
      state.drive.accessToken = savedToken.accessToken;
      state.drive.expiresAt = savedToken.expiresAt;
      try {
        await loadGoogleDriveLibrary();
        return;
      } catch (err) {
        console.warn("Token salvo falhou, mantendo catálogo em cache:", err);
        clearSavedDriveToken(true);
      }
    }

    if (cachedCatalog) {
      state.drive.needsReconnect = true;
      setConnectionStatus(false, "Drive em espera (clique num jogo)");
      el.btnConnectDrive.textContent = "Reconectar Google Drive";
      return;
    }

    // 4. Primeiro acesso neste navegador
    setConnectionStatus(false, "Pronto para conectar");
    renderRecentGames();
    renderLibrary();
  }

  init();
})();
