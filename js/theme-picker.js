(function () {
  'use strict';

  var STORAGE_KEY = 'wiw-palette';
  var FAV_KEY     = 'wiw-palette-favs';
  var MAX_FAVS    = 5;

  // ── Color utilities ──────────────────────────────────────────────────────

  function hexToRgb(hex) {
    return parseInt(hex.slice(1,3),16)+', '+parseInt(hex.slice(3,5),16)+', '+parseInt(hex.slice(5,7),16);
  }

  function colorMix(hex1, pct, hex2) {
    var p=pct/100, q=1-p;
    var r1=parseInt(hex1.slice(1,3),16), g1=parseInt(hex1.slice(3,5),16), b1=parseInt(hex1.slice(5,7),16);
    var r2=parseInt(hex2.slice(1,3),16), g2=parseInt(hex2.slice(3,5),16), b2=parseInt(hex2.slice(5,7),16);
    function m(a,b){return Math.round(a*p+b*q).toString(16).padStart(2,'0');}
    return '#'+m(r1,r2)+m(g1,g2)+m(b1,b2);
  }

  function hslToHex(h, s, l) {
    s/=100; l/=100;
    var a=s*Math.min(l,1-l);
    function f(n){var k=(n+h/30)%12,c=l-a*Math.max(Math.min(k-3,9-k,1),-1);return Math.round(255*c).toString(16).padStart(2,'0');}
    return '#'+f(0)+f(8)+f(4);
  }

  // ── Theme definitions — loaded from _data/sam_themes.yml via sam-themes-data.js
  var THEMES = window.__SAM_THEMES || [];

  // ── Winter 自己的那张色卡（2026-09-23）────────────────────────────────────
  // 列表最上面那张＝站点默认色「晴雪」，下面才是 54 个 Sam 角色。它不走
  // lightVars/darkVars 那套推导（那套以暖奶油为底、是给角色色卡用的），
  // 选它＝把所有覆盖清掉、回到 _sass/0-settings/_colors.scss 里的站点本色。
  // ⚠️ 所以改默认配色只改那个 scss 文件，这里的四色只是「展示用」，改色时
  // 两处一起改（值不一致的话，卡片上的点和实际页面颜色就对不上了）。
  var WINTER_ID = '__winter';
  var WINTER = {
    id: WINTER_ID,
    name: 'Winter Sun',
    cn: '晴空冰蓝', en: 'Sunlit Blue',
    bg_cn: '雪地薄影', bg_en: 'Snowfield',
    text_cn: '窗上凝霜', text_en: 'Frosted Pane',
    muted_cn: '远山灰青', muted_en: 'Far Ridge',
    accent: '#3f9ecb', bg: '#0d161f', text: '#e9f1f7', muted: '#7d8fa0'
  };

  // 没挑过任何颜色时，最上面那张就是「当前」——站点本来就是这个色。
  function isWinterState(s) {
    return !s || (s.type === 'preset' && s.id === WINTER_ID);
  }

  // ── Color derivation — mirrors au-palette-style.html exactly ─────────────

  var LB   = '#f6f2ea';
  var LBS  = '#faf6ef';
  var LP   = '#fdfbf6';
  var DTINT = '#1a1614';

  function lightVars(p) {
    var bg     = colorMix(p.accent, 30, LB);
    var bgSoft = colorMix(p.accent, 20, LBS);
    var paper  = colorMix(p.accent, 13, LP);
    var accent = p.accent_ink || colorMix(p.accent, 70, DTINT);
    var acSoft = p.accent_ink ? colorMix(p.accent_ink, 75, p.accent) : colorMix(p.accent, 78, DTINT);
    var acDark = colorMix(accent, 58, '#000000');
    return {
      '--c-bg': bg, '--c-bg-soft': bgSoft, '--c-paper': paper,
      '--c-ink': '#2b2620', '--c-ink-soft': '#4a443c',
      '--c-muted': '#847a6d', '--c-muted-soft': '#a59a8a',
      '--c-line': 'rgba(0,0,0,.10)', '--c-line-strong': 'rgba(0,0,0,.16)',
      '--c-accent': accent, '--c-accent-soft': acSoft, '--c-accent-dark': acDark,
      '--c-status-red': '#c0594a', '--c-status-green': '#6b8a5b',
      '--rgb-accent': hexToRgb(accent),
      '--rgb-bg': hexToRgb(bg),
      '--rgb-paper': hexToRgb(paper),
      '--rgb-shadow': '43, 38, 32',
      '--rgb-line-warm': hexToRgb(colorMix(p.accent, 14, '#d4c4b0'))
    };
  }

  function darkVars(p) {
    return {
      '--c-bg': p.bg, '--c-bg-soft': p.bg, '--c-paper': p.bg,
      '--c-ink': p.text, '--c-ink-soft': p.text,
      '--c-muted': p.muted, '--c-muted-soft': p.muted,
      '--c-line': 'rgba(255,255,255,.10)', '--c-line-strong': 'rgba(255,255,255,.20)',
      '--c-accent': p.accent, '--c-accent-soft': p.accent, '--c-accent-dark': p.accent,
      '--c-status-red': '#c06868', '--c-status-green': '#6a9460',
      '--rgb-accent': hexToRgb(p.accent),
      '--rgb-bg': hexToRgb(p.bg),
      '--rgb-paper': hexToRgb(p.bg),
      '--rgb-shadow': '0, 0, 0',
      '--rgb-line-warm': hexToRgb(p.bg)
    };
  }

  var ALL_VARS = [
    '--c-bg','--c-bg-soft','--c-paper',
    '--c-ink','--c-ink-soft','--c-muted','--c-muted-soft',
    '--c-line','--c-line-strong',
    '--c-accent','--c-accent-soft','--c-accent-dark',
    '--c-status-red','--c-status-green',
    '--rgb-accent','--rgb-bg','--rgb-paper','--rgb-shadow','--rgb-line-warm'
  ];

  // ── Apply helpers ─────────────────────────────────────────────────────────

  function applyVars(vars) {
    var root = document.documentElement;
    for (var k in vars) root.style.setProperty(k, vars[k]);
  }

  function clearVars() {
    var root = document.documentElement;
    ALL_VARS.forEach(function (k) { root.style.removeProperty(k); });
  }

  function isDark() {
    var dt = document.documentElement.getAttribute('data-theme');
    if (dt === 'dark') return true;
    if (dt === 'light') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function buildVars(p) {
    return isDark() ? darkVars(p) : lightVars(p);
  }

  // ── State ─────────────────────────────────────────────────────────────────

  var currentState = null;

  // ── 分场配色（2026-10-19，「冬的陪伴」聊天页）─────────────────────────────
  // 页面调 window.wiwPaletteScope(键, 他的颜色) 进入「分场」：这一场默认穿他的颜色，
  // 她在这一场里换过的按键记在 SCOPE_KEY，全站那份 wiw-palette 不动；
  // 「还原默认」＝回到他的颜色。调 wiwPaletteScope(null) 退出、回到全站的颜色。
  // 别的页面不调它，就跟以前一模一样。
  var SCOPE_KEY = 'wiw-palette-scoped';
  var scope = null;   // { key, fallback }

  function scopedMap() {
    try { return JSON.parse(localStorage.getItem(SCOPE_KEY) || '{}') || {}; } catch (e) { return {}; }
  }

  function globalState() {
    try { var raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  function saveState(state) {
    currentState = state;
    if (scope) {
      var m = scopedMap();
      if (state) m[scope.key] = state; else delete m[scope.key];
      try { localStorage.setItem(SCOPE_KEY, JSON.stringify(m)); } catch (e) {}
      if (!state) currentState = scope.fallback;
      return;
    }
    try { localStorage.setItem(STORAGE_KEY, state ? JSON.stringify(state) : ''); } catch (e) {}
  }

  function applyState(state) {
    if (!state) { clearVars(); return; }
    if (state.type === 'preset') {
      if (state.id === WINTER_ID) { clearVars(); return; }   // 回到 Winter 自己的颜色
      var t = THEMES.filter(function (x) { return x.id === state.id; })[0];
      if (!t) { clearVars(); return; }
      applyVars(buildVars(t));
    } else if (state.type === 'custom') {
      applyCustomHue(state.hue, false);
    } else if (state.type === 'au-direct') {
      applyVars(buildVars(state));
    }
  }

  function applyCustomHue(hue, save) {
    var s = isDark() ? 62 : 58;
    var l = isDark() ? 65 : 47;
    var fakeTheme = {
      accent: hslToHex(hue, s, l),
      bg: '#1a1815', text: '#efe8da', muted: '#948a7c'
    };
    clearVars();
    applyVars(buildVars(fakeTheme));
    if (save !== false) saveState({ type: 'custom', hue: hue });
  }

  // ── Dark mode observation ─────────────────────────────────────────────────

  var hueSliderEl = null;

  function onModeChange() {
    applyState(currentState);
    if (hueSliderEl) updateHuePreview(parseInt(hueSliderEl.value, 10));
    updateCurrentIndicator();
  }

  new MutationObserver(function (ms) {
    ms.forEach(function (m) { if (m.attributeName === 'data-theme') onModeChange(); });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      if (!document.documentElement.getAttribute('data-theme')) onModeChange();
    });
  }

  // ── Favorites ─────────────────────────────────────────────────────────────

  function loadFavs() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { return []; }
  }

  function saveFavs(favs) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) {}
  }

  function addFav(hue) {
    var s = isDark() ? 62 : 58, l = isDark() ? 65 : 47;
    var hex = hslToHex(hue, s, l);
    var favs = loadFavs().filter(function (f) { return f.hue !== hue; });
    favs.unshift({ hue: hue, hex: hex });
    if (favs.length > MAX_FAVS) favs = favs.slice(0, MAX_FAVS);
    saveFavs(favs);
    renderFavs();
  }

  function renderFavs() {
    var container = document.getElementById('js-palette-favs');
    if (!container) return;
    var favs = loadFavs();
    container.innerHTML = favs.map(function (f) {
      return '<button class="c-palette-fav" data-hue="' + f.hue + '" title="应用此色"></button>';
    }).join('');
    container.querySelectorAll('.c-palette-fav').forEach(function (btn, i) {
      btn.style.background = favs[i].hex;
      btn.addEventListener('click', function () {
        var hue = parseInt(this.getAttribute('data-hue'), 10);
        applyCustomHue(hue, true);
        var sl = document.getElementById('js-palette-hue');
        if (sl) { sl.value = hue; updateHuePreview(hue); }
        updateSwatchStates();
      });
    });
  }

  // ── Heartbeat animation ───────────────────────────────────────────────────
  // Pulses BOTH the nav-bar trigger (visible when picker is closed, e.g. an AU
  // strip switch) and the in-modal heart (visible when the picker is open —
  // the overlay blurs the trigger, so the modal heart is what the user sees).

  function pulse(el) {
    if (!el) return;
    el.classList.remove('is-beating');
    // Force a reflow to commit the class removal so the animation restarts on
    // every selection. Read offsetWidth on a guaranteed HTMLElement (<html>):
    // el itself may be an <svg> (the modal heart), whose offsetWidth is
    // undefined and would NOT flush layout — that made the heart beat only once.
    void document.documentElement.offsetWidth;
    el.classList.add('is-beating');
  }

  function heartbeat() {
    pulse(document.getElementById('js-palette-trigger'));
    pulse(document.getElementById('js-palette-modal-heart'));
  }

  // ── UI ────────────────────────────────────────────────────────────────────

  var PERFS = '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>';

  function buildUI() {
    var trigger  = document.getElementById('js-palette-trigger');
    var baseurl  = trigger ? (trigger.getAttribute('data-baseurl') || '') : '';
    var galleryHref = baseurl + '/sam/many-faces/';

    var overlay = document.createElement('div');
    overlay.className = 'c-palette-overlay';
    overlay.id = 'js-palette-overlay';
    overlay.setAttribute('aria-hidden', 'true');

    // Winter 自己那张排在最前面：底色用雪地浅蓝而不是角色的深底，
    // 右下角那行小字写「你自己的颜色」而不是角色名。
    var cards =
      '<button class="c-palette-card c-palette-card--winter" data-theme-id="' + WINTER_ID + '"' +
        ' aria-label="' + WINTER.cn + ' \u00b7 ' + WINTER.name + '"' +
        '>' +
        '<span class="c-palette-card__perfs">' + PERFS + '</span>' +
        '<span class="c-palette-card__body">' +
          '<span class="c-palette-card__dot"></span>' +
          '<span class="c-palette-card__cn">' + WINTER.cn + '</span>' +
          '<span class="c-palette-card__en">' + WINTER.en + '</span>' +
          '<span class="c-palette-card__sep"></span>' +
          '<span class="c-palette-card__bg-cn">' + WINTER.bg_cn + '</span>' +
          '<span class="c-palette-card__bg-en">' + WINTER.bg_en + '</span>' +
          '<span class="c-palette-card__minis">' +
            '<span class="c-palette-card__mini">' +
              '<i></i>' +
              '<span class="c-palette-card__mini-cn">' + WINTER.text_cn + '</span>' +
              '<span class="c-palette-card__mini-en">' + WINTER.text_en + '</span>' +
            '</span>' +
            '<span class="c-palette-card__mini">' +
              '<i></i>' +
              '<span class="c-palette-card__mini-cn">' + WINTER.muted_cn + '</span>' +
              '<span class="c-palette-card__mini-en">' + WINTER.muted_en + '</span>' +
            '</span>' +
          '</span>' +
          '<span class="c-palette-card__char c-palette-card__char--winter">\u6674\u96ea \u00b7 Winter\u2019s own</span>' +
        '</span>' +
        '<span class="c-palette-card__perfs">' + PERFS + '</span>' +
      '</button>';
    THEMES.forEach(function (t) {
      var charHref = baseurl + '/sam/many-faces/#' + (t.anchor || t.id);
      cards +=
        '<button class="c-palette-card" data-theme-id="' + t.id + '" aria-label="' + t.cn + ' · ' + t.name + '"' +
          '>' +
          '<span class="c-palette-card__perfs">' + PERFS + '</span>' +
          '<span class="c-palette-card__body">' +
            '<span class="c-palette-card__dot"></span>' +
            '<span class="c-palette-card__cn">' + t.cn + '</span>' +
            '<span class="c-palette-card__en">' + t.en + '</span>' +
            '<span class="c-palette-card__sep"></span>' +
            '<span class="c-palette-card__bg-cn">' + t.bg_cn + '</span>' +
            '<span class="c-palette-card__bg-en">' + t.bg_en + '</span>' +
            // 四色全名：浅色 + 灰色（text/muted），有名字才渲染（全站四色标准）
            (t.text_cn && t.muted_cn
              ? '<span class="c-palette-card__minis">' +
                  '<span class="c-palette-card__mini">' +
                    '<i></i>' +
                    '<span class="c-palette-card__mini-cn">' + t.text_cn + '</span>' +
                    '<span class="c-palette-card__mini-en">' + t.text_en + '</span>' +
                  '</span>' +
                  '<span class="c-palette-card__mini">' +
                    '<i></i>' +
                    '<span class="c-palette-card__mini-cn">' + t.muted_cn + '</span>' +
                    '<span class="c-palette-card__mini-en">' + t.muted_en + '</span>' +
                  '</span>' +
                '</span>'
              : '') +
            '<a class="c-palette-card__char" href="' + charHref + '" target="_blank" rel="noopener" tabindex="-1">' + t.name + '</a>' +
          '</span>' +
          '<span class="c-palette-card__perfs">' + PERFS + '</span>' +
        '</button>';
    });

    overlay.innerHTML =
      '<div class="c-palette-modal" role="dialog" aria-label="配色主题 · 换个心情">' +
        '<div class="c-palette-modal__header">' +
          '<span class="c-palette-modal__title">' +
            '换个心情' +
            '<span class="c-palette-modal__subtitle">他走过银幕，停在你面前 · <a class="c-palette-modal__gallery-link" href="' + galleryHref + '" target="_blank" rel="noopener">Many Faces ↗</a></span>' +
          '</span>' +
          '<button class="c-palette-modal__close" id="js-palette-close" aria-label="关闭">✕</button>' +
        '</div>' +
        '<div class="c-palette-current" id="js-palette-current">' +
          '<span class="c-palette-current__label">当前</span>' +
          '<svg class="c-palette-current__heart" id="js-palette-modal-heart" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
            '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>' +
          '</svg>' +
          '<span class="c-palette-current__divider" aria-hidden="true"></span>' +
          '<span class="c-palette-current__pair" id="js-palette-current-pair"></span>' +
        '</div>' +
        '<div class="c-palette-modal__body">' +
          '<div class="c-palette-cards" id="js-palette-grid">' + cards + '</div>' +
        '</div>' +
        '<div class="c-palette-modal__footer">' +
          '<div class="c-palette-footer__left">' +
            '<span class="c-palette-footer__label">随心染色</span>' +
            '<div class="c-palette-favs" id="js-palette-favs"></div>' +
          '</div>' +
          '<input type="range" class="c-palette-hue" id="js-palette-hue" min="0" max="359" value="0" aria-label="自定义色相">' +
          '<div class="c-palette-custom__preview" id="js-palette-preview"></div>' +
          '<button class="c-palette-panel__save" id="js-palette-save" title="把这一刻的颜色藏起来" aria-label="收藏此色">♡</button>' +
          '<button class="c-palette-panel__reset" id="js-palette-reset">还原默认</button>' +
        '</div>' +
      '</div>';

    // The private diary forbids inline style attributes in HTML. Paint only
    // the same four swatches through CSS properties, without relaxing its policy.
    var palette = [WINTER].concat(THEMES);
    overlay.querySelectorAll('.c-palette-card').forEach(function (card, i) {
      var t = palette[i];
      card.style.setProperty('--card-bg', t.bg);
      card.style.setProperty('--card-ac', t.accent);
      card.querySelectorAll('.c-palette-card__mini i').forEach(function (dot, j) {
        dot.style.background = j ? t.muted : t.text;
      });
    });
    document.body.appendChild(overlay);
    return { trigger: trigger, overlay: overlay };
  }

  function updateHuePreview(hue) {
    var el = document.getElementById('js-palette-preview');
    if (!el) return;
    var s = isDark() ? 62 : 58, l = isDark() ? 65 : 47;
    el.style.backgroundColor = 'hsl(' + hue + ',' + s + '%,' + l + '%)';
  }

  // Swatches shown in the "当前" indicator. A preset shows all FOUR named
  // colors — accent / bg / text / muted（全站四色标准）, matching the card.
  // Custom-hue / AU-direct / default have no named halves, so show one.
  function currentSwatches() {
    var s = currentState;
    if (isWinterState(s)) {
      return [
        { color: WINTER.accent, name: WINTER.cn    + ' \u00b7 ' + WINTER.en },
        { color: WINTER.bg,     name: WINTER.bg_cn + ' \u00b7 ' + WINTER.bg_en },
        { color: WINTER.text,   name: WINTER.text_cn  + ' \u00b7 ' + WINTER.text_en },
        { color: WINTER.muted,  name: WINTER.muted_cn + ' \u00b7 ' + WINTER.muted_en }
      ];
    }
    if (s && s.type === 'preset') {
      var t = THEMES.filter(function (x) { return x.id === s.id; })[0];
      if (t) {
        var sw = [
          { color: t.accent, name: t.cn + ' · ' + t.en },
          { color: t.bg,     name: t.bg_cn + ' · ' + t.bg_en }
        ];
        if (t.text_cn)  sw.push({ color: t.text,  name: t.text_cn + ' · ' + t.text_en });
        if (t.muted_cn) sw.push({ color: t.muted, name: t.muted_cn + ' · ' + t.muted_en });
        return sw;
      }
    } else if (s && s.type === 'custom') {
      var sat = isDark() ? 62 : 58, li = isDark() ? 65 : 47;
      return [{ color: hslToHex(s.hue, sat, li), name: '随心染色 · 自定义' }];
    } else if (s && s.type === 'au-direct') {
      // 「直接上色」＝该系列有意独立设计的配色（非画册同源）。若色卡里写了
      // 中英色名就照样显示四色，跟预设色卡的观感一致；老的本机记录没存名字，
      // 才退回一句笼统的「AU 专属配色」。
      var au = [];
      if (s.accent_name) au.push({ color: s.accent, name: s.accent_name });
      if (s.bg_name)     au.push({ color: s.bg,     name: s.bg_name });
      if (s.text_name)   au.push({ color: s.text,   name: s.text_name });
      if (s.muted_name)  au.push({ color: s.muted,  name: s.muted_name });
      return au.length ? au : [{ color: s.accent, name: 'AU 专属配色' }];
    }
    var fallback = getComputedStyle(document.documentElement).getPropertyValue('--c-accent').trim();
    return [{ color: fallback || '#c0594a', name: '站点默认' }];
  }

  function updateCurrentIndicator() {
    var pair = document.getElementById('js-palette-current-pair');
    if (!pair) return;
    var swatches = currentSwatches();
    pair.innerHTML = swatches.map(function (sw) {
      return '<span class="c-palette-current__swatch">' +
               '<span class="c-palette-current__dot"></span>' +
               '<span class="c-palette-current__name">' + sw.name + '</span>' +
             '</span>';
    }).join('');
    pair.querySelectorAll('.c-palette-current__dot').forEach(function (dot, i) {
      dot.style.backgroundColor = swatches[i].color;
    });
  }

  function updateSwatchStates() {
    document.querySelectorAll('[data-theme-id]').forEach(function (sw) {
      var id = sw.getAttribute('data-theme-id');
      var active = id === WINTER_ID
        ? isWinterState(currentState)
        : !!(currentState && currentState.type === 'preset' && currentState.id === id);
      sw.classList.toggle('is-active', active);
    });
    updateCurrentIndicator();
  }

  function initEvents(trigger, overlay) {
    var open = false;

    function openOverlay() {
      open = true;
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      trigger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      updateSwatchStates();
      renderFavs();
      // Patch ②: bring the currently-active preset card into view so the user
      // can see at a glance which palette they're on (no-op for custom/AU/default).
      var activeCard = overlay.querySelector('.c-palette-card.is-active');
      if (activeCard && activeCard.scrollIntoView) {
        activeCard.scrollIntoView({ block: 'center' });
      }
    }
    function closeOverlay() {
      open = false;
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      trigger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    trigger.addEventListener('click', function (e) { e.stopPropagation(); open ? closeOverlay() : openOverlay(); });
    document.getElementById('js-palette-close').addEventListener('click', closeOverlay);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeOverlay(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) closeOverlay(); });

    document.getElementById('js-palette-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-theme-id]');
      if (!btn) return;
      var state = { type: 'preset', id: btn.getAttribute('data-theme-id') };
      applyState(state);
      saveState(state);
      updateSwatchStates();
      var sl = document.getElementById('js-palette-hue');
      if (sl) { sl.value = 0; updateHuePreview(0); }
      heartbeat();
    });

    var hueSlider = document.getElementById('js-palette-hue');
    hueSliderEl = hueSlider;

    if (currentState && currentState.type === 'custom') hueSlider.value = currentState.hue;
    updateHuePreview(parseInt(hueSlider.value, 10));

    hueSlider.addEventListener('input', function () {
      var hue = parseInt(this.value, 10);
      updateHuePreview(hue);
      applyCustomHue(hue, true);
      updateSwatchStates();
    });

    document.getElementById('js-palette-save').addEventListener('click', function () {
      var hue = parseInt(hueSlider.value, 10);
      addFav(hue);
      var btn = this;
      btn.textContent = '♥';
      btn.classList.add('is-saved');
      setTimeout(function () { btn.textContent = '♡'; btn.classList.remove('is-saved'); }, 1200);
    });

    document.getElementById('js-palette-reset').addEventListener('click', function () {
      clearVars();
      saveState(null);
      applyState(currentState);   // 分场里＝穿回他的颜色；平时 currentState 是空，什么也不做
      updateSwatchStates();
      hueSlider.value = 0;
      updateHuePreview(0);
    });

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.au-strip__switch');
      if (!btn) return;
      var id = btn.getAttribute('data-au-theme');
      var state;
      if (id) {
        state = { type: 'preset', id: id };
      } else {
        state = {
          type:        'au-direct',
          accent:      btn.getAttribute('data-au-accent'),
          accent_ink:  btn.getAttribute('data-au-accent-ink') || null,
          bg:          btn.getAttribute('data-au-bg'),
          text:        btn.getAttribute('data-au-text'),
          muted:       btn.getAttribute('data-au-muted'),
          accent_name: btn.getAttribute('data-au-accent-name') || null,
          bg_name:     btn.getAttribute('data-au-bg-name') || null,
          text_name:   btn.getAttribute('data-au-text-name') || null,
          muted_name:  btn.getAttribute('data-au-muted-name') || null
        };
      }
      applyState(state);
      saveState(state);
      updateSwatchStates();
      heartbeat();
    });
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  function rescope(next) {
    scope = next;
    currentState = next ? (scopedMap()[next.key] || next.fallback || null) : globalState();
    clearVars();
    applyState(currentState);
    updateSwatchStates();
    var sl = document.getElementById('js-palette-hue');
    if (sl) {
      sl.value = currentState && currentState.type === 'custom' ? currentState.hue : 0;
      updateHuePreview(parseInt(sl.value, 10));
    }
    var reset = document.getElementById('js-palette-reset');
    if (reset) reset.textContent = next && next.fallback ? '还原他的颜色' : '还原默认';
  }

  window.wiwPaletteScope = function (key, fallback) {
    rescope(key ? { key: String(key), fallback: fallback || null } : null);
  };

  function init() {
    if (!scope) {
      currentState = globalState();
      if (currentState) applyState(currentState);
    }

    var ui = buildUI();
    initEvents(ui.trigger, ui.overlay);
    if (scope) rescope(scope);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
