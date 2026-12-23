(() => {
  const APP_CFG = window.APP_CONFIG || {};

  const STORAGE_KEYS = {
    config: 'event_screen_config_v2',
    legacyJamUrl: 'natal2026_spotify_jam_url',
    legacySnow: 'natal2026_snow_enabled',
    clientId: 'natal2026_spotify_client_id',
    verifier: 'natal2026_spotify_verifier',
    oauthState: 'natal2026_spotify_oauth_state',
    token: 'natal2026_spotify_token',
    playlistEmbed: 'natal2026_playlist_embed',
  };

  const DEFAULT_JAM_URL = 'https://open.spotify.com/';

  const SPOTIFY_SCOPES = [
    'user-read-currently-playing',
    'user-read-playback-state',
    'user-modify-playback-state',
  ].join(' ');

  const THEME_PRESETS = {
    'pine-gold': {
      preset: 'pine-gold',
      bgDeep: '#0e1f17',
      bgMid: '#163024',
      accent: '#d8b26e',
      ink: '#f6efe2',
      paper: '#fbf7ee',
    },
    'wine-night': {
      preset: 'wine-night',
      bgDeep: '#1f0d12',
      bgMid: '#3d1722',
      accent: '#e2c287',
      ink: '#faf2ec',
      paper: '#fcf7f2',
    },
    'new-year': {
      preset: 'new-year',
      bgDeep: '#0d111a',
      bgMid: '#1b2436',
      accent: '#e8c468',
      ink: '#f5f5f7',
      paper: '#faf8f2',
    },
    'nordic-blue': {
      preset: 'nordic-blue',
      bgDeep: '#0d1926',
      bgMid: '#1a324a',
      accent: '#9ec5e8',
      ink: '#eef5fb',
      paper: '#f7fafc',
    },
    'warm-party': {
      preset: 'warm-party',
      bgDeep: '#24140e',
      bgMid: '#422317',
      accent: '#f0a854',
      ink: '#fcf3e8',
      paper: '#fdf8f0',
    },
  };

  const VALID_QR_TYPES = new Set(['spotify', 'wifi', 'photos', 'link']);
  const VALID_QR_ACCENTS = new Set(['green', 'crimson', 'gold', 'blue', 'neutral']);
  const VALID_QR_LAYOUTS = new Set(['auto', 'carousel', 'grid']);
  const VALID_EFFECTS = new Set(['snow', 'sparkles', 'confetti', 'stars', 'none']);
  const VALID_INTENSITIES = new Set(['low', 'medium', 'high']);
  const VALID_ORNAMENTS = new Set(['tree', 'star', 'music', 'none']);
  const VALID_WIFI_SEC = new Set(['WPA', 'WEP', 'nopass']);

  const TYPE_LABELS = {
    spotify: 'Spotify',
    wifi: 'Wi-Fi',
    photos: 'Fotos',
    link: 'Link',
  };

  const redirectUri = (() => {
    const customPath = (APP_CFG.spotifyRedirectPath || '').trim();
    if (customPath) {
      const normalized = customPath.startsWith('/') ? customPath : `/${customPath}`;
      return `${window.location.origin}${normalized}`;
    }
    return `${window.location.origin}${window.location.pathname}`;
  })();

  const el = {
    screenRoot: document.getElementById('screen-root'),
    qrRail: document.getElementById('qr-rail'),
    qrRailList: document.getElementById('qr-rail-list'),
    qrCarouselBar: document.getElementById('qr-carousel-bar'),
    carouselPrev: document.getElementById('carousel-prev'),
    carouselNext: document.getElementById('carousel-next'),
    carouselDots: document.getElementById('carousel-dots'),
    displaySubtitle: document.getElementById('display-subtitle'),
    displayTitle: document.getElementById('display-title'),
    displayWelcomeTitle: document.getElementById('display-welcome-title'),
    displayFooter: document.getElementById('display-footer'),
    welcomeOrnament: document.getElementById('welcome-ornament'),
    clockBlock: document.getElementById('clock-block'),
    clockTime: document.getElementById('clock-time'),
    clockDate: document.getElementById('clock-date'),
    toggleSnow: document.getElementById('toggle-snow'),
    toggleFullscreen: document.getElementById('toggle-fullscreen'),
    openSettings: document.getElementById('open-settings'),
    viewWelcome: document.getElementById('view-welcome'),
    viewLive: document.getElementById('view-live'),
    viewEmbed: document.getElementById('view-embed'),
    btnConnectSpotify: document.getElementById('btn-connect-spotify'),
    btnEmbedPlaylist: document.getElementById('btn-embed-playlist'),
    btnChangeEmbed: document.getElementById('btn-change-embed'),
    spotifyIframe: document.getElementById('spotify-iframe'),
    statusText: document.getElementById('connection-status'),
    settingsDialog: document.getElementById('settings-dialog'),
    tabButtons: Array.from(document.querySelectorAll('.tab-btn')),
    tabPanels: Array.from(document.querySelectorAll('.tab-panel')),
    selectQrLayout: document.getElementById('select-qr-layout'),
    qrManagerList: document.getElementById('qr-manager-list'),
    qrEditorHeading: document.getElementById('qr-editor-heading'),
    qrType: document.getElementById('qr-type'),
    qrAccent: document.getElementById('qr-accent'),
    qrTag: document.getElementById('qr-tag'),
    qrTitle: document.getElementById('qr-title'),
    qrDesc: document.getElementById('qr-desc'),
    qrUrlFields: document.getElementById('qr-url-fields'),
    qrUrl: document.getElementById('qr-url'),
    qrWifiFields: document.getElementById('qr-wifi-fields'),
    qrWifiSsid: document.getElementById('qr-wifi-ssid'),
    qrWifiSec: document.getElementById('qr-wifi-sec'),
    qrWifiPass: document.getElementById('qr-wifi-pass'),
    qrWifiBssid: document.getElementById('qr-wifi-bssid'),
    btnSaveQr: document.getElementById('btn-save-qr'),
    btnCancelQr: document.getElementById('btn-cancel-qr'),
    presetButtons: Array.from(document.querySelectorAll('.preset-btn')),
    colorBgDeep: document.getElementById('color-bg-deep'),
    colorBgMid: document.getElementById('color-bg-mid'),
    colorAccent: document.getElementById('color-accent'),
    colorInk: document.getElementById('color-ink'),
    colorPaper: document.getElementById('color-paper'),
    selectEffect: document.getElementById('select-effect'),
    selectEffectIntensity: document.getElementById('select-effect-intensity'),
    selectOrnament: document.getElementById('select-ornament'),
    inputTitle: document.getElementById('input-title'),
    inputSubtitle: document.getElementById('input-subtitle'),
    inputWelcome: document.getElementById('input-welcome'),
    inputFooter: document.getElementById('input-footer'),
    checkShowClock: document.getElementById('check-show-clock'),
    btnExportConfig: document.getElementById('btn-export-config'),
    btnImportConfig: document.getElementById('btn-import-config'),
    inputImportFile: document.getElementById('input-import-file'),
    btnResetAll: document.getElementById('btn-reset-all'),
    spotifyModeHint: document.getElementById('spotify-mode-hint'),
    spotifyAdvancedBox: document.getElementById('spotify-advanced-box'),
    redirectUriDisplay: document.getElementById('redirect-uri-display'),
    btnCopyRedirect: document.getElementById('btn-copy-redirect'),
    inputClientId: document.getElementById('input-client-id'),
    inputPlaylistUrl: document.getElementById('input-playlist-url'),
    btnOauthLogin: document.getElementById('btn-oauth-login'),
    btnOauthLogout: document.getElementById('btn-oauth-logout'),
    btnSaveEmbed: document.getElementById('btn-save-embed'),
    btnClearEmbed: document.getElementById('btn-clear-embed'),
    settingsFeedback: document.getElementById('settings-feedback'),
    npCover: document.getElementById('np-cover'),
    npDot: document.getElementById('np-dot'),
    npLabel: document.getElementById('np-label'),
    npDevice: document.getElementById('np-device'),
    npTitle: document.getElementById('np-title'),
    npArtist: document.getElementById('np-artist'),
    npAlbum: document.getElementById('np-album'),
    npSpotifyLink: document.getElementById('np-spotify-link'),
    npElapsed: document.getElementById('np-elapsed'),
    npDuration: document.getElementById('np-duration'),
    npProgress: document.getElementById('np-progress'),
    btnPrev: document.getElementById('btn-prev'),
    btnPlayPause: document.getElementById('btn-play-pause'),
    btnNext: document.getElementById('btn-next'),
    iconPlay: document.getElementById('icon-play'),
    iconPause: document.getElementById('icon-pause'),
    queueCount: document.getElementById('queue-count'),
    queueList: document.getElementById('queue-list'),
    queueEmpty: document.getElementById('queue-empty'),
    snowCanvas: document.getElementById('snow-canvas'),
  };

  let state = null;
  let editingQrId = null;
  let carouselPage = 0;
  let carouselTimer = null;
  let pollTimer = null;
  let progressTimer = null;
  let currentPlayback = {
    isPlaying: false,
    progressMs: 0,
    durationMs: 0,
    updatedAt: 0,
  };

  /* ---------------- Helpers de cor & sanitização ---------------- */
  function isValidHex(color) {
    return typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color.trim());
  }

  function sanitizeHex(color, fallback) {
    return isValidHex(color) ? color.trim().toLowerCase() : fallback;
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }

  function rgbToHex(r, g, b) {
    const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
    return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  }

  function mixHex(a, b, t) {
    const c1 = hexToRgb(a);
    const c2 = hexToRgb(b);
    return rgbToHex(
      c1.r + (c2.r - c1.r) * t,
      c1.g + (c2.g - c1.g) * t,
      c1.b + (c2.b - c1.b) * t,
    );
  }

  function getLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const lin = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  function rgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function normalizeHttpUrl(raw) {
    const trimmed = (raw || '').trim();
    if (!trimmed) return null;
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
      return parsed.href;
    } catch {
      return null;
    }
  }

  function genId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return `qr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  /* ---------------- Estado padrão & migração ---------------- */
  function createDefaultConfig(legacyJamUrl, legacySnowEnabled) {
    return {
      texts: {
        title: 'Feliz Natal',
        subtitle: 'Confraternização · 2026',
        welcomeTitle: 'Que a noite seja leve, bonita e cheia de música boa.',
        footer: 'Escaneie os QR Codes à esquerda para participar',
        showClock: true,
        ornament: 'tree',
      },
      theme: { ...THEME_PRESETS['pine-gold'] },
      effect: {
        type: 'snow',
        intensity: 'medium',
        enabled: legacySnowEnabled !== false,
      },
      qrLayout: 'auto',
      qrCodes: [
        {
          id: 'default-jam',
          type: 'spotify',
          tag: 'Spotify Jam',
          accent: 'green',
          title: 'Entre na fila de músicas',
          desc: 'Aponte a câmera para entrar na Jam e adicionar suas músicas.',
          url: legacyJamUrl || DEFAULT_JAM_URL,
          wifi: { ssid: '', password: '', security: 'WPA', bssid: '' },
        },
        {
          id: 'default-wifi',
          type: 'wifi',
          tag: 'Wi-Fi Visitantes',
          accent: 'crimson',
          title: 'Conecte-se à rede',
          desc: '',
          url: '',
          wifi: {
            ssid: 'Visitantes-WiFi',
            password: 'BemVindo2026',
            security: 'WPA',
            bssid: '',
          },
        },
      ],
    };
  }

  function normalizeQrItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const type = VALID_QR_TYPES.has(raw.type) ? raw.type : 'link';
    const accent = VALID_QR_ACCENTS.has(raw.accent)
      ? raw.accent
      : type === 'spotify' ? 'green' : type === 'wifi' ? 'crimson' : type === 'photos' ? 'blue' : 'gold';
    const wifiRaw = raw.wifi && typeof raw.wifi === 'object' ? raw.wifi : {};
    const security = VALID_WIFI_SEC.has(wifiRaw.security) ? wifiRaw.security : 'WPA';

    const item = {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : genId(),
      type,
      tag: typeof raw.tag === 'string' ? raw.tag.trim().slice(0, 40) : '',
      accent,
      title: typeof raw.title === 'string' ? raw.title.trim().slice(0, 70) : '',
      desc: typeof raw.desc === 'string' ? raw.desc.trim().slice(0, 160) : '',
      url: type === 'wifi' ? '' : (normalizeHttpUrl(raw.url) || ''),
      wifi: {
        ssid: typeof wifiRaw.ssid === 'string' ? wifiRaw.ssid.trim().slice(0, 64) : '',
        password: typeof wifiRaw.password === 'string' ? wifiRaw.password.slice(0, 128) : '',
        security,
        bssid: typeof wifiRaw.bssid === 'string' ? wifiRaw.bssid.trim().slice(0, 48) : '',
      },
    };

    if (type === 'wifi' && !item.wifi.ssid) return null;
    if (type !== 'wifi' && !item.url) return null;
    if (!item.title) item.title = TYPE_LABELS[type];
    return item;
  }

  function sanitizeConfig(raw) {
    const base = createDefaultConfig();
    if (!raw || typeof raw !== 'object') return base;

    const textsRaw = raw.texts && typeof raw.texts === 'object' ? raw.texts : {};
    const themeRaw = raw.theme && typeof raw.theme === 'object' ? raw.theme : {};
    const effectRaw = raw.effect && typeof raw.effect === 'object' ? raw.effect : {};

    const qrCodes = Array.isArray(raw.qrCodes)
      ? raw.qrCodes.map(normalizeQrItem).filter(Boolean)
      : base.qrCodes;

    return {
      texts: {
        title: typeof textsRaw.title === 'string' ? textsRaw.title.slice(0, 60) : base.texts.title,
        subtitle: typeof textsRaw.subtitle === 'string' ? textsRaw.subtitle.slice(0, 80) : base.texts.subtitle,
        welcomeTitle: typeof textsRaw.welcomeTitle === 'string' ? textsRaw.welcomeTitle.slice(0, 140) : base.texts.welcomeTitle,
        footer: typeof textsRaw.footer === 'string' ? textsRaw.footer.slice(0, 140) : base.texts.footer,
        showClock: typeof textsRaw.showClock === 'boolean' ? textsRaw.showClock : base.texts.showClock,
        ornament: VALID_ORNAMENTS.has(textsRaw.ornament) ? textsRaw.ornament : base.texts.ornament,
      },
      theme: {
        preset: typeof themeRaw.preset === 'string' ? themeRaw.preset : 'custom',
        bgDeep: sanitizeHex(themeRaw.bgDeep, base.theme.bgDeep),
        bgMid: sanitizeHex(themeRaw.bgMid, base.theme.bgMid),
        accent: sanitizeHex(themeRaw.accent, base.theme.accent),
        ink: sanitizeHex(themeRaw.ink, base.theme.ink),
        paper: sanitizeHex(themeRaw.paper, base.theme.paper),
      },
      effect: {
        type: VALID_EFFECTS.has(effectRaw.type) ? effectRaw.type : base.effect.type,
        intensity: VALID_INTENSITIES.has(effectRaw.intensity) ? effectRaw.intensity : base.effect.intensity,
        enabled: typeof effectRaw.enabled === 'boolean' ? effectRaw.enabled : base.effect.enabled,
      },
      qrLayout: VALID_QR_LAYOUTS.has(raw.qrLayout) ? raw.qrLayout : 'auto',
      qrCodes,
    };
  }

  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.config);
      if (saved) {
        return sanitizeConfig(JSON.parse(saved));
      }
    } catch {
      // Fallback para migração/padrão
    }
    const legacyJam = normalizeHttpUrl(localStorage.getItem(STORAGE_KEYS.legacyJamUrl)) || DEFAULT_JAM_URL;
    const legacySnowRaw = localStorage.getItem(STORAGE_KEYS.legacySnow);
    const legacySnow = legacySnowRaw === null ? true : legacySnowRaw !== 'false';
    const migrated = createDefaultConfig(legacyJam, legacySnow);
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(migrated));
    return migrated;
  }

  function saveConfig() {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(state));
  }

  /* ---------------- Tema dinâmico ---------------- */
  function applyTheme(theme) {
    const root = document.documentElement.style;
    const bgGlow = mixHex(theme.bgMid, '#ffffff', 0.08);
    const inkMuted = mixHex(theme.ink, theme.bgDeep, 0.34);
    const accentLum = getLuminance(theme.accent);
    const accentInk = accentLum > 0.45 ? '#131b16' : '#fbf7ee';

    const paperLum = getLuminance(theme.paper);
    const paperIsLight = paperLum > 0.45;
    const paperInk = paperIsLight ? '#13261c' : '#f6efe2';
    const paperMuted = paperIsLight ? '#465b50' : '#c6d1c6';
    const paperSoft = paperIsLight ? 'rgba(19, 38, 28, 0.07)' : 'rgba(255, 255, 255, 0.1)';

    root.setProperty('--bg-deep', theme.bgDeep);
    root.setProperty('--bg-mid', theme.bgMid);
    root.setProperty('--bg-glow', bgGlow);
    root.setProperty('--surface-card', rgba(mixHex(theme.bgMid, theme.bgDeep, 0.35), 0.74));
    root.setProperty('--surface-border', rgba(theme.accent, 0.28));
    root.setProperty('--gold', theme.accent);
    root.setProperty('--gold-soft', rgba(theme.accent, 0.16));
    root.setProperty('--gold-ink', accentInk);
    root.setProperty('--ink', theme.ink);
    root.setProperty('--ink-muted', inkMuted);
    root.setProperty('--paper', theme.paper);
    root.setProperty('--paper-ink', paperInk);
    root.setProperty('--paper-muted', paperMuted);
    root.setProperty('--paper-soft', paperSoft);

    el.presetButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === theme.preset);
    });
  }

  /* ---------------- Textos & Ornamentos ---------------- */
  function createSvgEl(tag, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
    return node;
  }

  function renderOrnament(type) {
    el.welcomeOrnament.innerHTML = '';
    if (type === 'none') {
      el.welcomeOrnament.hidden = true;
      return;
    }
    el.welcomeOrnament.hidden = false;

    const svg = createSvgEl('svg', { viewBox: '0 0 220 220', width: 200, height: 200 });
    const accent = state.theme.accent;
    const ink = state.theme.ink;
    const mid = state.theme.bgMid;

    if (type === 'tree') {
      svg.appendChild(createSvgEl('circle', { cx: 110, cy: 40, r: 22, fill: accent, opacity: 0.15 }));
      svg.appendChild(createSvgEl('path', {
        d: 'M110 18 L114.5 32 L129 32 L117.5 40.5 L122 54 L110 45.5 L98 54 L102.5 40.5 L91 32 L105.5 32 Z',
        fill: accent,
      }));
      svg.appendChild(createSvgEl('path', {
        d: 'M110 56 L72 108 L90 108 L58 148 L80 148 L46 186 L174 186 L140 148 L162 148 L130 108 L148 108 Z',
        fill: mid,
        stroke: accent,
        'stroke-width': 1.8,
        'stroke-linejoin': 'round',
      }));
      svg.appendChild(createSvgEl('path', {
        d: 'M84 102 Q110 118 136 102',
        fill: 'none',
        stroke: accent,
        'stroke-width': 1.5,
        opacity: 0.85,
      }));
      svg.appendChild(createSvgEl('path', {
        d: 'M68 140 Q110 162 152 140',
        fill: 'none',
        stroke: accent,
        'stroke-width': 1.5,
        opacity: 0.85,
      }));
      [
        [96, 112, 5, '#b33b3b'],
        [128, 128, 5.5, accent],
        [88, 156, 5.5, accent],
        [136, 162, 5, '#b33b3b'],
        [110, 144, 4, ink],
        [106, 88, 3.5, ink],
      ].forEach(([cx, cy, r, fill]) => {
        svg.appendChild(createSvgEl('circle', { cx, cy, r, fill }));
      });
      svg.appendChild(createSvgEl('rect', { x: 98, y: 186, width: 24, height: 14, rx: 2, fill: '#5c3d28' }));
    } else if (type === 'star') {
      svg.appendChild(createSvgEl('circle', { cx: 110, cy: 110, r: 72, fill: accent, opacity: 0.12 }));
      svg.appendChild(createSvgEl('circle', { cx: 110, cy: 110, r: 54, fill: 'none', stroke: accent, 'stroke-width': 1.2, opacity: 0.4 }));
      svg.appendChild(createSvgEl('path', {
        d: 'M110 26 L124 88 L186 110 L124 132 L110 194 L96 132 L34 110 L96 88 Z',
        fill: accent,
      }));
      svg.appendChild(createSvgEl('path', {
        d: 'M110 56 L118 96 L158 110 L118 124 L110 164 L102 124 L62 110 L102 96 Z',
        fill: ink,
        opacity: 0.4,
      }));
    } else if (type === 'music') {
      svg.appendChild(createSvgEl('circle', { cx: 110, cy: 110, r: 72, fill: accent, opacity: 0.1 }));
      svg.appendChild(createSvgEl('circle', { cx: 110, cy: 110, r: 58, fill: 'none', stroke: accent, 'stroke-width': 1.4, opacity: 0.45 }));
      svg.appendChild(createSvgEl('path', {
        d: 'M90 144 V74 L152 60 V130',
        fill: 'none',
        stroke: accent,
        'stroke-width': 6,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }));
      svg.appendChild(createSvgEl('ellipse', { cx: 78, cy: 146, rx: 16, ry: 12, fill: accent, transform: 'rotate(-16 78 146)' }));
      svg.appendChild(createSvgEl('ellipse', { cx: 140, cy: 132, rx: 16, ry: 12, fill: ink, transform: 'rotate(-16 140 132)' }));
    }

    el.welcomeOrnament.appendChild(svg);
  }

  function applyTexts() {
    const t = state.texts;
    el.displayTitle.textContent = t.title || 'Feliz Natal';
    el.displaySubtitle.textContent = t.subtitle || '';
    el.displaySubtitle.hidden = !t.subtitle;
    el.displayWelcomeTitle.textContent = t.welcomeTitle || '';
    el.displayFooter.textContent = t.footer || '';
    el.clockBlock.hidden = !t.showClock;
    document.title = t.title ? `${t.title} — Tela Interativa` : 'Tela Interativa de Evento';
    renderOrnament(t.ornament);
  }

  /* ---------------- Relógio ---------------- */
  function updateClock() {
    const now = new Date();
    el.clockTime.textContent = now.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    el.clockDate.textContent = now.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }
  updateClock();
  setInterval(updateClock, 10000);

  /* ---------------- Tela cheia ---------------- */
  el.toggleFullscreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  /* ---------------- Motor de efeitos em Canvas ---------------- */
  let effectFrame = null;
  let particles = [];
  const ctx = el.snowCanvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CONFETTI_COLORS = ['#d8b26e', '#d65d5d', '#6cc08b', '#7cb3e6', '#f6efe2'];

  function getParticleCount() {
    const area = window.innerWidth * window.innerHeight;
    const base = Math.max(18, Math.floor(area / 22000));
    const mult = state.effect.intensity === 'low' ? 0.55 : state.effect.intensity === 'high' ? 1.65 : 1;
    return Math.min(130, Math.round(base * mult));
  }

  function createParticles() {
    const w = el.snowCanvas.width;
    const h = el.snowCanvas.height;
    const count = getParticleCount();
    const type = state.effect.type;

    particles = Array.from({ length: count }, (_, idx) => {
      if (type === 'confetti') {
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          w: 4 + Math.random() * 5,
          h: 6 + Math.random() * 7,
          speedY: 0.45 + Math.random() * 0.95,
          speedX: (Math.random() - 0.5) * 0.65,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.04,
          color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
          alpha: 0.5 + Math.random() * 0.35,
        };
      }
      if (type === 'sparkles') {
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: 2 + Math.random() * 5.5,
          speedY: -0.15 - Math.random() * 0.35,
          speedX: (Math.random() - 0.5) * 0.25,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.2 + Math.random() * 0.35,
        };
      }
      if (type === 'stars') {
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.8 + Math.random() * 2,
          phase: Math.random() * Math.PI * 2,
          speedPhase: 0.015 + Math.random() * 0.025,
          alpha: 0.25 + Math.random() * 0.55,
        };
      }
      // snow
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.9 + Math.random() * 2.2,
        speedY: 0.25 + Math.random() * 0.65,
        speedX: (Math.random() - 0.5) * 0.35,
        alpha: 0.16 + Math.random() * 0.42,
      };
    });
  }

  function resizeCanvas() {
    el.snowCanvas.width = window.innerWidth;
    el.snowCanvas.height = window.innerHeight;
    createParticles();
  }

  function stopEffectLoop() {
    if (effectFrame) {
      cancelAnimationFrame(effectFrame);
      effectFrame = null;
    }
    ctx.clearRect(0, 0, el.snowCanvas.width, el.snowCanvas.height);
  }

  function drawEffect() {
    if (!state.effect.enabled || state.effect.type === 'none' || reducedMotion) {
      stopEffectLoop();
      return;
    }

    const w = el.snowCanvas.width;
    const h = el.snowCanvas.height;
    const type = state.effect.type;
    const accent = state.theme.accent;
    const ink = state.theme.ink;

    ctx.clearRect(0, 0, w, h);

    for (const p of particles) {
      if (type === 'snow') {
        p.y += p.speedY;
        p.x += p.speedX;
        if (p.y > h + 4) {
          p.y = -4;
          p.x = Math.random() * w;
        }
        if (p.x > w + 4) p.x = -4;
        if (p.x < -4) p.x = w + 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = rgba(ink, p.alpha);
        ctx.fill();
      } else if (type === 'sparkles') {
        p.y += p.speedY;
        p.x += p.speedX;
        p.phase += 0.03;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x > w + 10) p.x = -10;
        if (p.x < -10) p.x = w + 10;
        const pulse = 0.6 + 0.4 * Math.sin(p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = rgba(accent, p.alpha * pulse);
        ctx.fill();
      } else if (type === 'stars') {
        p.phase += p.speedPhase;
        const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = rgba(ink, p.alpha * twinkle);
        ctx.fill();
      } else if (type === 'confetti') {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.rot) * 0.25;
        p.rot += p.rotSpeed;
        if (p.y > h + 12) {
          p.y = -12;
          p.x = Math.random() * w;
        }
        if (p.x > w + 12) p.x = -12;
        if (p.x < -12) p.x = w + 12;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }

    effectFrame = requestAnimationFrame(drawEffect);
  }

  function restartEffect() {
    stopEffectLoop();
    createParticles();
    if (state.effect.enabled && state.effect.type !== 'none' && !reducedMotion) {
      drawEffect();
    }
  }

  el.toggleSnow.addEventListener('click', () => {
    state.effect.enabled = !state.effect.enabled;
    saveConfig();
    restartEffect();
  });

  window.addEventListener('resize', resizeCanvas);

  /* ---------------- QR Codes Dinâmicos ---------------- */
  function escapeWifiField(value) {
    return String(value || '').replace(/([\\;,:"])/g, '\\$1');
  }

  function encodeWifiPayload(wifi) {
    const ssid = escapeWifiField(wifi.ssid);
    const sec = VALID_WIFI_SEC.has(wifi.security) ? wifi.security : 'WPA';
    if (sec === 'nopass') {
      return `WIFI:T:nopass;S:${ssid};;`;
    }
    const pass = escapeWifiField(wifi.password);
    return `WIFI:T:${sec};S:${ssid};P:${pass};;`;
  }

  function getQrPayload(item) {
    if (item.type === 'wifi') return encodeWifiPayload(item.wifi);
    return item.url;
  }

  function formatDisplayUrl(url) {
    try {
      const parsed = new URL(url);
      const shortPath = parsed.pathname.length > 26
        ? `${parsed.pathname.slice(0, 24)}…`
        : parsed.pathname;
      return `${parsed.host}${shortPath}`;
    } catch {
      return url;
    }
  }

  function buildQrSvg(payload, darkColor, lightColor, ariaLabel) {
    if (typeof window.qrcode !== 'function' || !payload) return null;

    let qr = null;
    for (const level of ['Q', 'M', 'L']) {
      try {
        const candidate = window.qrcode(0, level);
        candidate.addData(payload);
        candidate.make();
        qr = candidate;
        break;
      } catch {
        // Tenta nível de correção menor para URLs muito longas
      }
    }
    if (!qr) return null;

    const moduleCount = qr.getModuleCount();
    const margin = 2;
    const size = moduleCount + margin * 2;
    const parts = [];

    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if (qr.isDark(row, col)) {
          parts.push(`M${col + margin},${row + margin}h1v1h-1z`);
        }
      }
    }

    const svg = createSvgEl('svg', {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: `0 0 ${size} ${size}`,
      'shape-rendering': 'crispEdges',
      role: 'img',
      'aria-label': ariaLabel || 'QR Code',
    });
    svg.appendChild(createSvgEl('rect', { width: size, height: size, fill: lightColor }));
    svg.appendChild(createSvgEl('path', { fill: darkColor, d: parts.join('') }));
    return svg;
  }

  function buildQrCard(item) {
    const paperColor = state.theme.paper;
    const darkColor = getLuminance(paperColor) > 0.45 ? '#13261c' : '#f6efe2';
    const payload = getQrPayload(item);

    const card = document.createElement('section');
    card.className = 'qr-card';

    const frame = document.createElement('div');
    frame.className = 'qr-frame';
    const svg = buildQrSvg(payload, darkColor, paperColor, `QR Code: ${item.title}`);
    if (svg) frame.appendChild(svg);
    card.appendChild(frame);

    const info = document.createElement('div');
    info.className = 'qr-info';

    if (item.tag) {
      const tag = document.createElement('div');
      tag.className = `qr-tag qr-tag--${item.accent}`;
      tag.textContent = item.tag;
      info.appendChild(tag);
    }

    const title = document.createElement('h2');
    title.className = 'qr-title';
    title.textContent = item.title;
    info.appendChild(title);

    if (item.desc) {
      const desc = document.createElement('p');
      desc.className = 'qr-desc';
      desc.textContent = item.desc;
      info.appendChild(desc);
    }

    if (item.type === 'wifi') {
      const dl = document.createElement('dl');
      dl.className = 'wifi-meta';

      const ssidRow = document.createElement('div');
      const ssidDt = document.createElement('dt');
      ssidDt.textContent = 'Rede';
      const ssidDd = document.createElement('dd');
      ssidDd.textContent = item.wifi.ssid;
      ssidRow.append(ssidDt, ssidDd);
      dl.appendChild(ssidRow);

      if (item.wifi.security !== 'nopass' && item.wifi.password) {
        const passRow = document.createElement('div');
        const passDt = document.createElement('dt');
        passDt.textContent = 'Senha';
        const passDd = document.createElement('dd');
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'copy-pill';
        copyBtn.title = 'Clique para copiar a senha';
        copyBtn.textContent = item.wifi.password;
        copyBtn.addEventListener('click', async () => {
          const orig = item.wifi.password;
          try {
            await navigator.clipboard.writeText(orig);
            copyBtn.textContent = 'Copiada!';
            setTimeout(() => { copyBtn.textContent = orig; }, 1600);
          } catch {
            copyBtn.textContent = orig;
          }
        });
        passDd.appendChild(copyBtn);
        passRow.append(passDt, passDd);
        dl.appendChild(passRow);
      } else {
        const openRow = document.createElement('div');
        const openDt = document.createElement('dt');
        openDt.textContent = 'Acesso';
        const openDd = document.createElement('dd');
        openDd.textContent = 'Rede aberta';
        openRow.append(openDt, openDd);
        dl.appendChild(openRow);
      }

      info.appendChild(dl);

      if (item.wifi.bssid) {
        const bssid = document.createElement('p');
        bssid.className = 'wifi-bssid';
        bssid.textContent = `BSSID: ${item.wifi.bssid}`;
        info.appendChild(bssid);
      }
    } else if (item.url) {
      const link = document.createElement('a');
      link.className = 'qr-link';
      link.href = item.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = formatDisplayUrl(item.url);
      info.appendChild(link);
    }

    card.appendChild(info);
    return card;
  }

  function stopCarouselTimer() {
    if (carouselTimer) {
      clearInterval(carouselTimer);
      carouselTimer = null;
    }
  }

  function startCarouselTimer(pageCount) {
    stopCarouselTimer();
    if (pageCount <= 1) return;
    carouselTimer = setInterval(() => {
      if (el.settingsDialog.open || document.hidden) return;
      carouselPage = (carouselPage + 1) % pageCount;
      renderQrRail();
    }, 10000);
  }

  function renderQrRail() {
    const list = state.qrCodes;
    const count = list.length;
    el.screenRoot.dataset.qrCount = String(count);
    el.screenRoot.dataset.qrLayout = state.qrLayout;
    el.qrRailList.innerHTML = '';

    stopCarouselTimer();

    if (count === 0) {
      el.qrCarouselBar.hidden = true;
      return;
    }

    let mode = 'stack';
    let itemsToRender = list;

    if (state.qrLayout === 'carousel' && count > 2) {
      mode = 'stack';
      const pageCount = Math.ceil(count / 2);
      if (carouselPage >= pageCount) carouselPage = 0;
      const start = carouselPage * 2;
      itemsToRender = list.slice(start, start + 2);

      el.qrCarouselBar.hidden = false;
      el.carouselDots.innerHTML = '';
      for (let i = 0; i < pageCount; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = `carousel-dot${i === carouselPage ? ' is-active' : ''}`;
        dot.setAttribute('aria-label', `Página ${i + 1} de ${pageCount}`);
        dot.addEventListener('click', () => {
          carouselPage = i;
          renderQrRail();
        });
        el.carouselDots.appendChild(dot);
      }
      startCarouselTimer(pageCount);
    } else {
      el.qrCarouselBar.hidden = true;
      if (state.qrLayout === 'grid') {
        mode = 'grid';
      } else if (count >= 3) {
        mode = 'compact';
      } else {
        mode = 'stack';
      }
    }

    el.qrRail.dataset.mode = mode;
    itemsToRender.forEach((item) => {
      el.qrRailList.appendChild(buildQrCard(item));
    });
  }

  el.carouselPrev.addEventListener('click', () => {
    const pageCount = Math.ceil(state.qrCodes.length / 2);
    if (pageCount <= 1) return;
    carouselPage = (carouselPage - 1 + pageCount) % pageCount;
    renderQrRail();
  });

  el.carouselNext.addEventListener('click', () => {
    const pageCount = Math.ceil(state.qrCodes.length / 2);
    if (pageCount <= 1) return;
    carouselPage = (carouselPage + 1) % pageCount;
    renderQrRail();
  });

  /* ---------------- Gerenciador de QR Codes no Modal ---------------- */
  function syncQrFormVisibility() {
    const isWifi = el.qrType.value === 'wifi';
    el.qrWifiFields.hidden = !isWifi;
    el.qrUrlFields.hidden = isWifi;
    el.qrWifiPass.disabled = isWifi && el.qrWifiSec.value === 'nopass';
  }

  function resetQrEditor() {
    editingQrId = null;
    el.qrEditorHeading.textContent = 'Adicionar novo QR Code';
    el.btnSaveQr.textContent = 'Adicionar QR';
    el.btnCancelQr.hidden = true;
    el.qrType.value = 'photos';
    el.qrAccent.value = 'blue';
    el.qrTag.value = '';
    el.qrTitle.value = '';
    el.qrDesc.value = '';
    el.qrUrl.value = '';
    el.qrWifiSsid.value = '';
    el.qrWifiSec.value = 'WPA';
    el.qrWifiPass.value = '';
    el.qrWifiBssid.value = '';
    syncQrFormVisibility();
  }

  function startEditQr(item) {
    editingQrId = item.id;
    el.qrEditorHeading.textContent = `Editar: ${item.title}`;
    el.btnSaveQr.textContent = 'Salvar alterações';
    el.btnCancelQr.hidden = false;
    el.qrType.value = item.type;
    el.qrAccent.value = item.accent;
    el.qrTag.value = item.tag || '';
    el.qrTitle.value = item.title || '';
    el.qrDesc.value = item.desc || '';
    el.qrUrl.value = item.url || '';
    el.qrWifiSsid.value = item.wifi?.ssid || '';
    el.qrWifiSec.value = item.wifi?.security || 'WPA';
    el.qrWifiPass.value = item.wifi?.password || '';
    el.qrWifiBssid.value = item.wifi?.bssid || '';
    syncQrFormVisibility();
    el.qrTitle.focus();
  }

  function renderQrManagerList() {
    el.qrManagerList.innerHTML = '';
    if (state.qrCodes.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'qr-manager-empty';
      empty.textContent = 'Nenhum QR Code cadastrado. Adicione um abaixo!';
      el.qrManagerList.appendChild(empty);
      return;
    }

    state.qrCodes.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'qr-manager-item';

      const info = document.createElement('div');
      info.className = 'qr-manager-info';
      const title = document.createElement('span');
      title.className = 'qr-manager-title';
      title.textContent = item.tag ? `${item.title} · ${item.tag}` : item.title;
      const sub = document.createElement('span');
      sub.className = 'qr-manager-sub';
      sub.textContent = item.type === 'wifi'
        ? `Wi-Fi: ${item.wifi.ssid}`
        : item.url;
      info.append(title, sub);

      const actions = document.createElement('div');
      actions.className = 'qr-manager-actions';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'mini-btn';
      upBtn.textContent = '↑';
      upBtn.title = 'Mover para cima';
      upBtn.disabled = idx === 0;
      upBtn.addEventListener('click', () => {
        const tmp = state.qrCodes[idx - 1];
        state.qrCodes[idx - 1] = state.qrCodes[idx];
        state.qrCodes[idx] = tmp;
        saveConfig();
        renderQrRail();
        renderQrManagerList();
      });

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'mini-btn';
      downBtn.textContent = '↓';
      downBtn.title = 'Mover para baixo';
      downBtn.disabled = idx === state.qrCodes.length - 1;
      downBtn.addEventListener('click', () => {
        const tmp = state.qrCodes[idx + 1];
        state.qrCodes[idx + 1] = state.qrCodes[idx];
        state.qrCodes[idx] = tmp;
        saveConfig();
        renderQrRail();
        renderQrManagerList();
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'mini-btn';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', () => startEditQr(item));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'mini-btn mini-btn--danger';
      delBtn.textContent = 'Excluir';
      delBtn.addEventListener('click', () => {
        state.qrCodes = state.qrCodes.filter((q) => q.id !== item.id);
        if (editingQrId === item.id) resetQrEditor();
        saveConfig();
        renderQrRail();
        renderQrManagerList();
        setFeedback('QR Code removido.');
      });

      actions.append(upBtn, downBtn, editBtn, delBtn);
      li.append(info, actions);
      el.qrManagerList.appendChild(li);
    });
  }

  el.qrType.addEventListener('change', () => {
    const type = el.qrType.value;
    if (!editingQrId) {
      if (type === 'spotify') { el.qrAccent.value = 'green'; if (!el.qrTag.value) el.qrTag.value = 'Spotify'; }
      else if (type === 'wifi') { el.qrAccent.value = 'crimson'; if (!el.qrTag.value) el.qrTag.value = 'Wi-Fi'; }
      else if (type === 'photos') { el.qrAccent.value = 'blue'; if (!el.qrTag.value) el.qrTag.value = 'Google Fotos'; }
      else { el.qrAccent.value = 'gold'; }
    }
    syncQrFormVisibility();
  });

  el.qrWifiSec.addEventListener('change', syncQrFormVisibility);
  el.btnCancelQr.addEventListener('click', resetQrEditor);

  el.selectQrLayout.addEventListener('change', () => {
    state.qrLayout = VALID_QR_LAYOUTS.has(el.selectQrLayout.value) ? el.selectQrLayout.value : 'auto';
    carouselPage = 0;
    saveConfig();
    renderQrRail();
  });

  el.btnSaveQr.addEventListener('click', () => {
    const type = el.qrType.value;
    const isWifi = type === 'wifi';

    let url = '';
    const wifi = { ssid: '', password: '', security: 'WPA', bssid: '' };

    if (isWifi) {
      wifi.ssid = el.qrWifiSsid.value.trim();
      wifi.security = VALID_WIFI_SEC.has(el.qrWifiSec.value) ? el.qrWifiSec.value : 'WPA';
      wifi.password = wifi.security === 'nopass' ? '' : el.qrWifiPass.value;
      wifi.bssid = el.qrWifiBssid.value.trim();
      if (!wifi.ssid) {
        setFeedback('Informe o nome da rede Wi-Fi (SSID).');
        return;
      }
    } else {
      const normalized = normalizeHttpUrl(el.qrUrl.value);
      if (!normalized) {
        setFeedback('Informe uma URL válida (ex.: https://...).');
        return;
      }
      url = normalized;
    }

    const title = el.qrTitle.value.trim() || TYPE_LABELS[type];
    const item = {
      id: editingQrId || genId(),
      type,
      accent: VALID_QR_ACCENTS.has(el.qrAccent.value) ? el.qrAccent.value : 'neutral',
      tag: el.qrTag.value.trim(),
      title,
      desc: el.qrDesc.value.trim(),
      url,
      wifi,
    };

    if (editingQrId) {
      const idx = state.qrCodes.findIndex((q) => q.id === editingQrId);
      if (idx >= 0) state.qrCodes[idx] = item;
      setFeedback('QR Code atualizado!');
    } else {
      state.qrCodes.push(item);
      setFeedback('QR Code adicionado!');
    }

    saveConfig();
    renderQrRail();
    renderQrManagerList();
    resetQrEditor();
  });

  /* ---------------- Controles de Aparência & Textos ---------------- */
  function syncThemeInputs() {
    el.colorBgDeep.value = state.theme.bgDeep;
    el.colorBgMid.value = state.theme.bgMid;
    el.colorAccent.value = state.theme.accent;
    el.colorInk.value = state.theme.ink;
    el.colorPaper.value = state.theme.paper;
    el.selectEffect.value = state.effect.type;
    el.selectEffectIntensity.value = state.effect.intensity;
    el.selectOrnament.value = state.texts.ornament;
  }

  function syncTextInputs() {
    el.inputTitle.value = state.texts.title;
    el.inputSubtitle.value = state.texts.subtitle;
    el.inputWelcome.value = state.texts.welcomeTitle;
    el.inputFooter.value = state.texts.footer;
    el.checkShowClock.checked = Boolean(state.texts.showClock);
    el.selectQrLayout.value = state.qrLayout;
  }

  el.presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = THEME_PRESETS[btn.dataset.preset];
      if (!preset) return;
      state.theme = { ...preset };
      syncThemeInputs();
      applyTheme(state.theme);
      renderOrnament(state.texts.ornament);
      renderQrRail();
      saveConfig();
    });
  });

  [
    ['colorBgDeep', 'bgDeep'],
    ['colorBgMid', 'bgMid'],
    ['colorAccent', 'accent'],
    ['colorInk', 'ink'],
    ['colorPaper', 'paper'],
  ].forEach(([elKey, themeKey]) => {
    el[elKey].addEventListener('input', () => {
      state.theme[themeKey] = sanitizeHex(el[elKey].value, state.theme[themeKey]);
      state.theme.preset = 'custom';
      applyTheme(state.theme);
      renderOrnament(state.texts.ornament);
      renderQrRail();
      saveConfig();
    });
  });

  el.selectEffect.addEventListener('change', () => {
    state.effect.type = VALID_EFFECTS.has(el.selectEffect.value) ? el.selectEffect.value : 'snow';
    state.effect.enabled = state.effect.type !== 'none';
    saveConfig();
    restartEffect();
  });

  el.selectEffectIntensity.addEventListener('change', () => {
    state.effect.intensity = VALID_INTENSITIES.has(el.selectEffectIntensity.value)
      ? el.selectEffectIntensity.value
      : 'medium';
    saveConfig();
    restartEffect();
  });

  el.selectOrnament.addEventListener('change', () => {
    state.texts.ornament = VALID_ORNAMENTS.has(el.selectOrnament.value) ? el.selectOrnament.value : 'tree';
    renderOrnament(state.texts.ornament);
    saveConfig();
  });

  [
    ['inputTitle', 'title'],
    ['inputSubtitle', 'subtitle'],
    ['inputWelcome', 'welcomeTitle'],
    ['inputFooter', 'footer'],
  ].forEach(([elKey, textKey]) => {
    el[elKey].addEventListener('input', () => {
      state.texts[textKey] = el[elKey].value;
      applyTexts();
      saveConfig();
    });
  });

  el.checkShowClock.addEventListener('change', () => {
    state.texts.showClock = el.checkShowClock.checked;
    applyTexts();
    saveConfig();
  });

  /* ---------------- Exportar / Importar / Resetar ---------------- */
  el.btnExportConfig.addEventListener('click', () => {
    // Exporta apenas configurações visuais e QR codes (nunca tokens do Spotify!)
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tela-evento-config.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setFeedback('Configuração exportada em tela-evento-config.json!');
  });

  el.btnImportConfig.addEventListener('click', () => {
    el.inputImportFile.value = '';
    el.inputImportFile.click();
  });

  el.inputImportFile.addEventListener('change', async () => {
    const file = el.inputImportFile.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      state = sanitizeConfig(parsed);
      saveConfig();
      applyAllState();
      renderQrManagerList();
      syncThemeInputs();
      syncTextInputs();
      setFeedback('Configuração importada com sucesso!');
    } catch {
      setFeedback('Arquivo JSON inválido. Verifique e tente novamente.');
    }
  });

  el.btnResetAll.addEventListener('click', () => {
    if (!window.confirm('Restaurar textos, cores e QR codes para o padrão?')) return;
    state = createDefaultConfig();
    carouselPage = 0;
    resetQrEditor();
    saveConfig();
    applyAllState();
    renderQrManagerList();
    syncThemeInputs();
    syncTextInputs();
    setFeedback('Configurações restauradas para o padrão.');
  });

  /* ---------------- Abas & Modal ---------------- */
  function activateTab(tabId) {
    el.tabButtons.forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    el.tabPanels.forEach((panel) => {
      panel.hidden = panel.id !== tabId;
    });
  }

  el.tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
  });

  function setFeedback(msg) {
    el.settingsFeedback.textContent = msg;
  }

  function getResolvedClientId() {
    const override = (localStorage.getItem(STORAGE_KEYS.clientId) || '').trim();
    if (override) return override;
    return (APP_CFG.spotifyClientId || '').trim();
  }

  function openModal(tabId = 'tab-qrs', focusTarget = null) {
    el.redirectUriDisplay.textContent = redirectUri;
    el.inputClientId.value = localStorage.getItem(STORAGE_KEYS.clientId) || '';
    el.btnOauthLogout.hidden = !getStoredToken();

    const hasGlobalClientId = Boolean((APP_CFG.spotifyClientId || '').trim());
    el.spotifyAdvancedBox.open = !hasGlobalClientId;
    el.spotifyModeHint.textContent = hasGlobalClientId
      ? 'Conecte sua conta Spotify Premium com 1 clique para exibir música atual, fila da Jam e controles.'
      : 'Configure um Client ID do Spotify Developer Dashboard (ou defina em config.js) para conectar.';

    renderQrManagerList();
    syncThemeInputs();
    syncTextInputs();
    activateTab(tabId);

    if (window.location.protocol === 'http:' && window.location.hostname === 'localhost') {
      setFeedback(`Atenção: o Spotify bloqueia http://localhost. Use http://127.0.0.1:${window.location.port || '8080'}/ ou HTTPS.`);
    } else {
      setFeedback('');
    }

    el.settingsDialog.showModal();
    if (focusTarget === 'playlist') el.inputPlaylistUrl.focus();
    else if (focusTarget === 'client' && !hasGlobalClientId) el.inputClientId.focus();
  }

  el.openSettings.addEventListener('click', () => openModal('tab-qrs'));
  el.btnConnectSpotify.addEventListener('click', () => openModal('tab-spotify', 'client'));
  el.btnEmbedPlaylist.addEventListener('click', () => openModal('tab-spotify', 'playlist'));
  el.btnChangeEmbed.addEventListener('click', () => openModal('tab-spotify', 'playlist'));

  el.btnCopyRedirect.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(redirectUri);
      el.btnCopyRedirect.textContent = 'Copiado!';
      setTimeout(() => { el.btnCopyRedirect.textContent = 'Copiar'; }, 1600);
    } catch {
      setFeedback('Não foi possível copiar automaticamente.');
    }
  });

  /* ---------------- Controle de Views ---------------- */
  function showView(mode) {
    el.viewWelcome.hidden = mode !== 'welcome';
    el.viewLive.hidden = mode !== 'live';
    el.viewEmbed.hidden = mode !== 'embed';
  }

  function formatMs(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${String(sec).padStart(2, '0')}`;
  }

  /* ---------------- Playlist Embed ---------------- */
  function parseSpotifyPlaylistId(input) {
    const trimmed = input.trim();
    const match = trimmed.match(/open\.spotify\.com\/playlist\/([a-zA-Z0-9]+)/);
    if (match) return match[1];
    const uriMatch = trimmed.match(/spotify:playlist:([a-zA-Z0-9]+)/);
    if (uriMatch) return uriMatch[1];
    if (/^[a-zA-Z0-9]{15,30}$/.test(trimmed)) return trimmed;
    return null;
  }

  function loadEmbedView(playlistId) {
    el.spotifyIframe.src = `https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`;
    showView('embed');
    el.statusText.textContent = 'Playlist incorporada';
  }

  el.btnSaveEmbed.addEventListener('click', () => {
    const playlistId = parseSpotifyPlaylistId(el.inputPlaylistUrl.value);
    if (!playlistId) {
      setFeedback('Cole um link válido de playlist do Spotify.');
      return;
    }
    localStorage.setItem(STORAGE_KEYS.playlistEmbed, playlistId);
    stopPolling();
    loadEmbedView(playlistId);
    el.settingsDialog.close();
  });

  el.btnClearEmbed.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEYS.playlistEmbed);
    el.spotifyIframe.src = '';
    showView('welcome');
    el.statusText.textContent = '';
    el.settingsDialog.close();
  });

  /* ---------------- Spotify OAuth 2.0 PKCE (Business / Netlify) ---------------- */
  function base64UrlEncode(buffer) {
    return btoa(String.fromCharCode(...new Uint8Array(buffer)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  function randomState() {
    const bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    return base64UrlEncode(bytes);
  }

  async function generatePkce() {
    const bytes = new Uint8Array(64);
    crypto.getRandomValues(bytes);
    const verifier = base64UrlEncode(bytes);
    const data = new TextEncoder().encode(verifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const challenge = base64UrlEncode(digest);
    return { verifier, challenge };
  }

  function getStoredToken() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.token);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveToken(tokenData) {
    const expiresAt = Date.now() + (tokenData.expires_in - 60) * 1000;
    const stored = {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token || getStoredToken()?.refresh_token,
      expires_at: expiresAt,
    };
    localStorage.setItem(STORAGE_KEYS.token, JSON.stringify(stored));
    return stored;
  }

  el.btnOauthLogin.addEventListener('click', async () => {
    const typedId = el.inputClientId.value.trim();
    if (typedId) {
      localStorage.setItem(STORAGE_KEYS.clientId, typedId);
    } else if (!(APP_CFG.spotifyClientId || '').trim()) {
      localStorage.removeItem(STORAGE_KEYS.clientId);
    }

    const clientId = typedId || (APP_CFG.spotifyClientId || '').trim();
    if (!clientId) {
      el.spotifyAdvancedBox.open = true;
      setFeedback('Informe o Client ID do Spotify (ou configure em config.js).');
      return;
    }
    if (window.location.protocol === 'file:') {
      setFeedback('Abra a página via http://127.0.0.1:8080/ ou HTTPS (ex.: Netlify) para conectar.');
      return;
    }
    if (window.location.protocol === 'http:' && window.location.hostname === 'localhost') {
      setFeedback(`O Spotify bloqueia "localhost" em HTTP. Use http://127.0.0.1:${window.location.port || '8080'}/ ou HTTPS.`);
      return;
    }

    const { verifier, challenge } = await generatePkce();
    const oauthState = randomState();
    localStorage.setItem(STORAGE_KEYS.verifier, verifier);
    localStorage.setItem(STORAGE_KEYS.oauthState, oauthState);

    const params = new URLSearchParams({
      client_id: clientId,
      response_type: 'code',
      redirect_uri: redirectUri,
      state: oauthState,
      code_challenge_method: 'S256',
      code_challenge: challenge,
      scope: SPOTIFY_SCOPES,
    });
    window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
  });

  el.btnOauthLogout.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.verifier);
    localStorage.removeItem(STORAGE_KEYS.oauthState);
    stopPolling();
    el.btnOauthLogout.hidden = true;
    const savedEmbed = localStorage.getItem(STORAGE_KEYS.playlistEmbed);
    if (savedEmbed) {
      loadEmbedView(savedEmbed);
    } else {
      showView('welcome');
      el.statusText.textContent = '';
    }
    el.settingsDialog.close();
  });

  async function exchangeCodeForToken(code, returnedState) {
    const expectedState = localStorage.getItem(STORAGE_KEYS.oauthState);
    if (expectedState && returnedState !== expectedState) {
      localStorage.removeItem(STORAGE_KEYS.oauthState);
      localStorage.removeItem(STORAGE_KEYS.verifier);
      el.statusText.textContent = 'Falha na validação de segurança do login';
      return null;
    }

    const clientId = getResolvedClientId();
    const verifier = localStorage.getItem(STORAGE_KEYS.verifier);
    if (!clientId || !verifier) return null;

    const body = new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    });

    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!res.ok) return null;
    const data = await res.json();
    localStorage.removeItem(STORAGE_KEYS.verifier);
    localStorage.removeItem(STORAGE_KEYS.oauthState);
    return saveToken(data);
  }

  async function getValidAccessToken() {
    const token = getStoredToken();
    if (!token) return null;
    if (Date.now() < token.expires_at) return token.access_token;

    const clientId = getResolvedClientId();
    if (!token.refresh_token || !clientId) return null;

    const body = new URLSearchParams({
      client_id: clientId,
      grant_type: 'refresh_token',
      refresh_token: token.refresh_token,
    });
    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!res.ok) return null;
    const refreshed = saveToken(await res.json());
    return refreshed.access_token;
  }

  function syncPlayPauseIcon(isPlaying) {
    el.iconPlay.hidden = isPlaying;
    el.iconPause.hidden = !isPlaying;
    el.btnPlayPause.setAttribute('aria-label', isPlaying ? 'Pausar' : 'Tocar');
    el.btnPlayPause.title = isPlaying ? 'Pausar' : 'Tocar';
  }

  async function spotifyControl(endpoint, method = 'POST', body = null) {
    const accessToken = await getValidAccessToken();
    if (!accessToken) {
      el.statusText.textContent = 'Sessão expirada — reconecte';
      return false;
    }

    const opts = {
      method,
      headers: { Authorization: `Bearer ${accessToken}` },
    };
    if (body) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }

    try {
      const res = await fetch(`https://api.spotify.com/v1/me/player/${endpoint}`, opts);
      if (res.status === 403) {
        el.statusText.textContent = 'Reconecte o Spotify para liberar controles (requer Premium)';
        return false;
      }
      if (res.status === 404) {
        el.statusText.textContent = 'Nenhum dispositivo Spotify ativo';
        return false;
      }
      if (!res.ok && res.status !== 204) {
        el.statusText.textContent = 'Não foi possível controlar a reprodução';
        return false;
      }
      return true;
    } catch {
      el.statusText.textContent = 'Erro de conexão com o Spotify';
      return false;
    }
  }

  el.btnPrev.addEventListener('click', async () => {
    el.btnPrev.disabled = true;
    const ok = await spotifyControl('previous', 'POST');
    el.btnPrev.disabled = false;
    if (ok) setTimeout(fetchSpotifyState, 350);
  });

  el.btnNext.addEventListener('click', async () => {
    el.btnNext.disabled = true;
    const ok = await spotifyControl('next', 'POST');
    el.btnNext.disabled = false;
    if (ok) setTimeout(fetchSpotifyState, 350);
  });

  el.btnPlayPause.addEventListener('click', async () => {
    const nextState = !currentPlayback.isPlaying;
    el.btnPlayPause.disabled = true;
    const ok = await spotifyControl(nextState ? 'play' : 'pause', 'PUT');
    el.btnPlayPause.disabled = false;
    if (ok) {
      currentPlayback.isPlaying = nextState;
      currentPlayback.updatedAt = Date.now();
      syncPlayPauseIcon(nextState);
      el.npLabel.textContent = nextState ? 'Tocando agora' : 'Pausado';
      el.npDot.classList.toggle('is-paused', !nextState);
      setTimeout(fetchSpotifyState, 400);
    }
  });

  async function playFromQueue(uris, trackName) {
    if (!uris.length) return;
    el.statusText.textContent = `Tocando "${trackName}"...`;
    const ok = await spotifyControl('play', 'PUT', { uris });
    if (ok) setTimeout(fetchSpotifyState, 450);
  }

  function renderProgress() {
    if (!currentPlayback.durationMs) return;
    const elapsed = currentPlayback.isPlaying
      ? Math.min(currentPlayback.durationMs, currentPlayback.progressMs + (Date.now() - currentPlayback.updatedAt))
      : currentPlayback.progressMs;
    el.npElapsed.textContent = formatMs(elapsed);
    el.npDuration.textContent = formatMs(currentPlayback.durationMs);
    const pct = Math.min(100, (elapsed / currentPlayback.durationMs) * 100);
    el.npProgress.style.width = `${pct}%`;
  }

  async function fetchSpotifyState() {
    const accessToken = await getValidAccessToken();
    if (!accessToken) {
      el.statusText.textContent = 'Sessão expirada — reconecte';
      return;
    }

    const headers = { Authorization: `Bearer ${accessToken}` };

    try {
      const [playerRes, queueRes] = await Promise.all([
        fetch('https://api.spotify.com/v1/me/player', { headers }),
        fetch('https://api.spotify.com/v1/me/player/queue', { headers }),
      ]);

      if (playerRes.status === 204) {
        showView('live');
        el.npLabel.textContent = 'Nenhuma música ativa';
        el.npDot.classList.add('is-paused');
        syncPlayPauseIcon(false);
        el.npTitle.textContent = 'Aperte play no Spotify';
        el.npArtist.textContent = 'A Jam aparecerá aqui assim que começar.';
        el.npAlbum.textContent = '';
        el.npDevice.textContent = '';
        el.npSpotifyLink.hidden = true;
        el.statusText.textContent = 'Spotify conectado';
      } else if (playerRes.ok) {
        const player = await playerRes.json();
        const item = player.item;
        if (item) {
          showView('live');
          el.npCover.src = item.album?.images?.[0]?.url || '';
          el.npTitle.textContent = item.name || '—';
          el.npArtist.textContent = (item.artists || []).map((a) => a.name).join(', ') || '—';
          el.npAlbum.textContent = item.album?.name || '';
          el.npDevice.textContent = player.device?.name ? `em ${player.device.name}` : '';
          el.npLabel.textContent = player.is_playing ? 'Tocando agora' : 'Pausado';
          el.npDot.classList.toggle('is-paused', !player.is_playing);
          syncPlayPauseIcon(Boolean(player.is_playing));

          const spotifyUrl = item.external_urls?.spotify;
          if (spotifyUrl && normalizeHttpUrl(spotifyUrl)) {
            el.npSpotifyLink.href = spotifyUrl;
            el.npSpotifyLink.hidden = false;
          } else {
            el.npSpotifyLink.hidden = true;
          }

          currentPlayback = {
            isPlaying: Boolean(player.is_playing),
            progressMs: player.progress_ms || 0,
            durationMs: item.duration_ms || 0,
            updatedAt: Date.now(),
          };
          renderProgress();
          el.statusText.textContent = 'Spotify ao vivo';
        }
      }

      if (queueRes.ok) {
        const queueData = await queueRes.json();
        const upcoming = (queueData.queue || []).slice(0, 7);
        el.queueList.innerHTML = '';
        if (upcoming.length === 0) {
          el.queueEmpty.hidden = false;
          el.queueCount.textContent = '';
        } else {
          el.queueEmpty.hidden = true;
          el.queueCount.textContent = `${upcoming.length} na sequência`;
          upcoming.forEach((track, idx) => {
            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'queue-item';

            const idxSpan = document.createElement('span');
            idxSpan.className = 'queue-idx';
            idxSpan.textContent = String(idx + 1);

            const img = document.createElement('img');
            img.className = 'queue-thumb';
            img.src = track.album?.images?.[2]?.url || track.album?.images?.[0]?.url || '';
            img.alt = '';
            img.loading = 'lazy';

            const meta = document.createElement('div');
            meta.className = 'queue-meta';
            const trackSpan = document.createElement('span');
            trackSpan.className = 'queue-track';
            trackSpan.textContent = track.name || '—';
            const artistSpan = document.createElement('span');
            artistSpan.className = 'queue-artist';
            artistSpan.textContent = (track.artists || []).map((a) => a.name).join(', ') || '—';
            meta.append(trackSpan, artistSpan);

            const durSpan = document.createElement('span');
            durSpan.className = 'queue-dur';
            durSpan.textContent = formatMs(track.duration_ms || 0);

            btn.append(idxSpan, img, meta, durSpan);
            btn.addEventListener('click', () => {
              const uris = upcoming.slice(idx).map((t) => t.uri).filter(Boolean);
              playFromQueue(uris, track.name || 'faixa');
            });
            li.appendChild(btn);
            el.queueList.appendChild(li);
          });
        }
      }
    } catch {
      el.statusText.textContent = 'Sem conexão com o Spotify';
    }
  }

  function startPolling() {
    stopPolling();
    fetchSpotifyState();
    pollTimer = setInterval(fetchSpotifyState, 5000);
    progressTimer = setInterval(renderProgress, 500);
  }

  function stopPolling() {
    if (pollTimer) clearInterval(pollTimer);
    if (progressTimer) clearInterval(progressTimer);
    pollTimer = null;
    progressTimer = null;
  }

  function applyAllState() {
    applyTheme(state.theme);
    applyTexts();
    renderQrRail();
    restartEffect();
  }

  /* ---------------- Inicialização ---------------- */
  async function init() {
    state = loadConfig();
    resetQrEditor();
    resizeCanvas();
    applyAllState();

    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error');
    const code = params.get('code');
    const returnedState = params.get('state');

    if (oauthError) {
      window.history.replaceState({}, document.title, window.location.pathname);
      el.statusText.textContent = 'Autorização do Spotify cancelada ou negada';
    } else if (code) {
      window.history.replaceState({}, document.title, window.location.pathname);
      const token = await exchangeCodeForToken(code, returnedState);
      if (token) {
        startPolling();
        return;
      }
    }

    if (getStoredToken()) {
      startPolling();
      return;
    }

    const savedEmbed = localStorage.getItem(STORAGE_KEYS.playlistEmbed);
    if (savedEmbed) {
      loadEmbedView(savedEmbed);
      return;
    }

    showView('welcome');
  }

  init();
})();
