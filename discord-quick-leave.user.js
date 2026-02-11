// ==UserScript==
// @name         Discord Pig - Bulk Leave Servers
// @namespace    https://github.com/SwineFluFlew/PigBulkDiscordServerLeaver
// @version      0.1.1
// @description  List, multi-select, and leave Discord servers quickly
// @license      MIT
// @homepageURL  https://github.com/SwineFluFlew/PigBulkDiscordServerLeaver
// @supportURL   https://github.com/SwineFluFlew/PigBulkDiscordServerLeaver/issues
// @match        https://*.discord.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  const UI_ID = 'dqleave-modal';
  const BTN_ID = 'dqleave-btn';

  const styles = `
    #${BTN_ID} {
      width: 36px;
      height: 36px;
      min-width: 36px;
      min-height: 36px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 0;
      border-radius: 6px;
      padding: 0;
      background: transparent;
      color: #ff7a18;
      cursor: pointer;
      user-select: none;
      position: relative;
    }
    #${BTN_ID}:hover {
      background: rgba(255, 122, 24, 0.18);
      color: #ff9a4a;
    }
    #${BTN_ID}.active {
      color: #fff;
      background: #ff7a18;
    }
    #${BTN_ID} svg { width: 22px; height: 22px; }
    #${BTN_ID}::after {
      content: attr(data-tooltip);
      position: absolute;
      top: 38px;
      right: 0;
      padding: 6px 8px;
      border-radius: 6px;
      background: rgba(0,0,0,0.85);
      color: #fff;
      font-size: 12px;
      line-height: 12px;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transform: translateY(-2px);
      transition: opacity 120ms ease, transform 120ms ease;
      z-index: 10001;
    }
    #${BTN_ID}:hover::after { opacity: 1; transform: translateY(0); }
    #${UI_ID} {
      position: fixed; top: 50%; left: 50%; width: 320px; max-height: 70vh;
      background: var(--background-primary, #2f3136); color: var(--text-normal, #fff);
      border: 1px solid #202225; border-radius: 8px; padding: 12px;
      box-shadow: 0 12px 32px rgba(0,0,0,0.35); z-index: 10000; display: none;
      overflow: hidden; font-size: 13px;
      transform: translate(-50%, -50%);
      height: 80vh;
      flex-direction: column;
    }
    #${UI_ID}.open { display: flex; }
    #${UI_ID} header { display: flex; align-items: center; margin-bottom: 8px; gap: 8px; }
    #${UI_ID} header h3 { margin: 0; font-size: 14px; }
    #${UI_ID} .dq-count { font-size: 12px; opacity: 0.85; }
    #${UI_ID} .dq-spinner {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 2px solid rgba(255,255,255,0.25);
      border-top-color: rgba(255,255,255,0.9);
      animation: dqspin 0.8s linear infinite;
      display: none;
    }
    @keyframes dqspin { to { transform: rotate(360deg); } }
    #${UI_ID} .actions { display: flex; gap: 6px; margin: 8px 0; flex-wrap: wrap; align-items: center; }
    #${UI_ID} .actions .spacer { flex: 1; }
    #${UI_ID} .mask-toggle { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
    #${UI_ID} .dq-token-wrap { flex: 1; min-width: 140px; }
    #${UI_ID} .dq-token-wrap input { width: 100%; }
    #${UI_ID} #dqtokenPass { display: none; }
    #${UI_ID} .dq-token-wrap.masked #dqtokenText { display: none; }
    #${UI_ID} .dq-token-wrap.masked #dqtokenPass { display: block; }
    #${UI_ID} .dq-group {
      width: 100%;
      box-sizing: border-box;
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      padding: 8px;
      border-top: 2px solid rgba(255,255,255,0.12);
      border-left: 2px solid rgba(255,255,255,0.12);
      border-right: 4px solid rgba(0,0,0,0.55);
      border-bottom: 4px solid rgba(0,0,0,0.55);
      border-radius: 0;
      background: rgba(0,0,0,0.18);
    }
    #${UI_ID} button { cursor: pointer; border: 1px solid #555; border-radius: 6px; padding: 6px 10px; background: #3a3d42; color: #fff; }
    #${UI_ID} button.primary { background: #5865f2; border-color: #5865f2; }
    #${UI_ID} button.danger { background: #d83c3e; border-color: #d83c3e; }
    /* Make the window larger by default */
    #${UI_ID} { width: 920px; max-width: calc(100vw - 40px); max-height: 80vh; }

    /* Guild grid */
    #${UI_ID} #dqlist {
      margin: 0; padding: 0;
      overflow: auto;
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 8px;
      align-content: start;
      flex: 1 1 auto;
      min-height: 0;
    }
    #${UI_ID} .dq-guild {
      position: relative;
      font-family: Tahoma, Verdana, Arial, sans-serif;
      border-top: 2px solid rgba(255,255,255,0.12);
      border-left: 2px solid rgba(255,255,255,0.12);
      border-right: 4px solid rgba(0,0,0,0.55);
      border-bottom: 4px solid rgba(0,0,0,0.55);
      background: rgba(255,255,255,0.035);
      border-radius: 0px;
      padding: 8px;
      min-height: 96px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      user-select: none;
    }
    #${UI_ID} .dq-guild:hover {
      background: rgba(255,255,255,0.06);
    }
    #${UI_ID} .dq-guild.selected {
      background: rgba(255, 122, 24, 0.18);
      border-top-color: rgba(255, 190, 140, 0.35);
      border-left-color: rgba(255, 190, 140, 0.35);
      border-right-color: rgba(0,0,0,0.65);
      border-bottom-color: rgba(0,0,0,0.65);
      box-shadow: inset 0 0 0 2px rgba(255, 122, 24, 0.35);
    }

    /* Retro checkbox */
    #${UI_ID} .dq-guild input[type="checkbox"] {
      position: absolute;
      top: 8px;
      left: 8px;
      width: 18px;
      height: 18px;
      margin: 0;
      appearance: none;
      -webkit-appearance: none;
      background: rgba(0,0,0,0.25);
      border-top: 2px solid rgba(255,255,255,0.35);
      border-left: 2px solid rgba(255,255,255,0.35);
      border-right: 3px solid rgba(0,0,0,0.65);
      border-bottom: 3px solid rgba(0,0,0,0.65);
      border-radius: 0px;
      box-shadow: 1px 1px 0 rgba(0,0,0,0.25);
      cursor: pointer;
    }
    #${UI_ID} .dq-guild input[type="checkbox"]:hover {
      filter: brightness(1.1);
    }
    #${UI_ID} .dq-guild input[type="checkbox"]:checked {
      background: #5865f2;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='white' d='M7.6 14.6 3.4 10.4l1.6-1.6 2.6 2.6 7.4-7.4 1.6 1.6z'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: center;
      background-size: 14px 14px;
    }
    #${UI_ID} .dq-icon {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(0,0,0,0.25);
      display: grid;
      place-items: center;
      overflow: hidden;
      flex: 0 0 auto;
    }
    #${UI_ID} .dq-icon img { width: 100%; height: 100%; object-fit: cover; display: block; }
    #${UI_ID} .dq-acronym { font-weight: 700; color: rgba(255,255,255,0.85); }
    #${UI_ID} .dq-name {
      width: 100%;
      text-align: center;
      font-size: 12px;
      line-height: 14px;
      max-height: 28px;
      overflow: hidden;
      word-break: break-word;
    }
    #${UI_ID} .dq-log-hint { color: #ff7a18; }
    #${UI_ID} .log { margin-top: 8px; max-height: 100px; overflow: auto; background: rgba(0,0,0,0.25); padding: 6px; border-radius: 6px; font-family: monospace; font-size: 12px; }
  `;

  const addStyles = () => {
    if (document.getElementById('dqleave-style')) return;
    const s = document.createElement('style');
    s.id = 'dqleave-style';
    s.textContent = styles;
    document.head.appendChild(s);
  };

  // Token is kept in-memory and (optionally) per-tab sessionStorage.
  const TOKEN_KEY = 'dqleave_token';
  let manualToken = null;
  let observedToken = null;

  const cacheToken = (t, source) => {
    if (!t || typeof t !== 'string') return;
    if (t.startsWith('Bot ') || t.startsWith('Bearer ')) return;
    if (t.length < 20) return;
    observedToken = t;
    manualToken = manualToken || t;
    try {
      sessionStorage.setItem(TOKEN_KEY, t);
    } catch {}
  };

  (() => {
    try {
      const origFetch = window.fetch;
      window.fetch = function (...args) {
        try {
          const init = args[1] || {};
          const h = init.headers;
          let auth = null;
          if (h) {
            if (typeof h.get === 'function') auth = h.get('authorization') || h.get('Authorization');
            else if (Array.isArray(h)) {
              for (const [k, v] of h) if (String(k).toLowerCase() === 'authorization') auth = v;
            } else if (typeof h === 'object') {
              for (const k of Object.keys(h)) if (k.toLowerCase() === 'authorization') auth = h[k];
            }
          }
          if (auth) cacheToken(String(auth), 'fetch');
        } catch {}
        return origFetch.apply(this, args);
      };
    } catch {}

    try {
      const origOpen = XMLHttpRequest.prototype.open;
      const origSet = XMLHttpRequest.prototype.setRequestHeader;
      XMLHttpRequest.prototype.open = function (method, url) {
        this.__dqleave_url = url;
        return origOpen.apply(this, arguments);
      };
      XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
        try {
          if (String(name).toLowerCase() === 'authorization') cacheToken(String(value), 'xhr');
        } catch {}
        return origSet.apply(this, arguments);
      };
    } catch {}
  })();

  const getTokenUndiscordStyle = () => {
    window.dispatchEvent(new Event('beforeunload'));
    const LS = document.body.appendChild(document.createElement('iframe')).contentWindow.localStorage;
    try {
      return JSON.parse(LS.token);
    } catch {
      return (window.webpackChunkdiscord_app.push([[''], {}, e => {
        window.m = [];
        for (const c in e.c) window.m.push(e.c[c]);
      }]), window.m).find(m => m?.exports?.default?.getToken !== void 0).exports.default.getToken();
    }
  };

  const fillToken = () => {
    try {
      if (observedToken) return observedToken;
      return getTokenUndiscordStyle();
    } catch (_err) {
      return '';
    }
  };

  const getToken = (allowPrompt = true) => {
    if (manualToken) return manualToken;

    try {
      const stored = sessionStorage.getItem(TOKEN_KEY);
      if (stored) return stored;
    } catch {}

    const auto = fillToken();
    if (auto) return auto;

    if (allowPrompt) {
      const t = prompt('Discord token not found automatically. Paste token:');
      if (t) {
        manualToken = t;
        try {
          sessionStorage.setItem(TOKEN_KEY, t);
        } catch {}
        return manualToken;
      }
    }

    return null;
  };

  // Thin wrapper around fetch with auth + basic rate-limit retry.
  const apiFetch = async (path, opts = {}) => {
    const token = getToken();
    if (!token) throw new Error('Token not found');
    const headers = {
      authorization: token,
      ...(opts.headers || {}),
    };

    let body = opts.body;
    if (body !== undefined && body !== null) {
      const isFormData =
        typeof FormData !== 'undefined' && body instanceof FormData;
      const isString = typeof body === 'string';
      if (!isFormData && !isString) {
        body = JSON.stringify(body);
      }
      if (!isFormData) headers['content-type'] = 'application/json';
    } else {
      body = undefined;
    }

    const resp = await fetch(`https://discord.com/api/v9${path}`, {
      ...opts,
      body,
      headers,
    });
    if (resp.status === 429) {
      const data = await resp.json().catch(() => ({}));
      const wait = (data.retry_after || 1) * 1000;
      await new Promise(r => setTimeout(r, wait + 500));
      return apiFetch(path, opts);
    }
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(`HTTP ${resp.status}: ${txt}`);
    }
    return resp;
  };

  const fetchGuildFolders = async () => {
    const resp = await apiFetch('/users/@me/settings');
    const data = await resp.json();
    const folders = Array.isArray(data?.guild_folders) ? data.guild_folders : [];
    const folderGuildIds = new Set();
    for (const f of folders) {
      const ids = Array.isArray(f?.guild_ids) ? f.guild_ids : [];
      for (const id of ids) if (typeof id === 'string' && id) folderGuildIds.add(id);
    }
    return { folders, folderGuildIds };
  };

  // Fetch all guilds via pagination (limit is 200 per request).
  const fetchAllGuilds = async () => {
    const out = [];
    let before = null;
    let page = 0;
    while (true) {
      page++;
      const qs = new URLSearchParams({
        with_counts: 'false',
        limit: '200',
      });
      if (before) qs.set('before', before);

      const resp = await apiFetch(`/users/@me/guilds?${qs.toString()}`);
      const batch = await resp.json();
      if (!Array.isArray(batch) || batch.length === 0) break;
      out.push(...batch);

      before = batch[batch.length - 1].id;
      logLine(`Loaded ${out.length} servers… (page ${page})`);

      await new Promise(r => setTimeout(r, 300));

      if (batch.length < 200) break;
      if (page >= 30) break; // safety stop (up to 6000 servers)
    }

    const byId = new Map();
    for (const g of out) if (g?.id) byId.set(g.id, g);

    try {
      const { folderGuildIds } = await fetchGuildFolders();
      const missing = Array.from(folderGuildIds).filter(id => !byId.has(id));
      if (missing.length) logLine(`Ignoring ${missing.length} stale folder entries.`);
    } catch (_e) {
    }

    return Array.from(byId.values()).sort((a, b) =>
      String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' }),
    );
  };

  const leaveGuild = async id => {
    await apiFetch(`/users/@me/guilds/${id}`, { method: 'DELETE' });
  };

  const ui = {
    btn: null,
    modal: null,
    list: null,
    log: null,
    spinner: null,
    count: null,
  };

  const logLine = (msg, cls) => {
    if (!ui.log) return;
    const line = document.createElement('div');
    if (cls) line.className = cls;
    line.textContent = msg;
    ui.log.appendChild(line);
    ui.log.scrollTop = ui.log.scrollHeight;
  };

  const toggleModal = () => {
    const open = !ui.modal.classList.contains('open');
    ui.modal.classList.toggle('open', open);
    ui.btn.classList.toggle('active', open);
  };

  const setLoading = loading => {
    ui.btn.disabled = loading;
    ui.modal.querySelectorAll('button').forEach(b => {
      b.disabled = loading;
    });
    if (ui.spinner) ui.spinner.style.display = loading ? 'inline-block' : 'none';
  };

  const renderList = guilds => {
    ui.list.innerHTML = '';
    guilds.forEach(g => {
      const item = document.createElement('label');
      item.className = 'dq-guild';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = g.id;
      cb.addEventListener('change', () => {
        item.classList.toggle('selected', cb.checked);
      });

      const iconWrap = document.createElement('div');
      iconWrap.className = 'dq-icon';

      if (g.icon) {
        const img = document.createElement('img');
        img.alt = '';
        img.referrerPolicy = 'no-referrer';
        img.src = `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=64`;
        iconWrap.appendChild(img);
      } else {
        const acr = document.createElement('div');
        acr.className = 'dq-acronym';
        acr.textContent = String(g.name || '?')
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map(w => w[0]?.toUpperCase() || '')
          .join('')
          .slice(0, 2) || '?';
        iconWrap.appendChild(acr);
      }

      const name = document.createElement('div');
      name.className = 'dq-name';
      name.textContent = g.name;

      item.appendChild(cb);
      item.appendChild(iconWrap);
      item.appendChild(name);
      ui.list.appendChild(item);
    });
  };

  const handleRefresh = async () => {
    const tok = getToken(false);
    if (!tok) {
      logLine('Token not found. Click "Get token" (or reload Discord and click around), or paste it and click "Use token".');
      ui.list.textContent = 'Token missing. Click "Get token" or paste it above.';
      return;
    }
    if (ui.tokenInputText && !ui.tokenInputText.value && !ui.tokenInputPass.value) {
      ui.tokenInputText.value = tok;
      ui.tokenInputPass.value = tok;
    }
    setLoading(true);
    ui.list.textContent = 'Loading…';
    try {
      const guilds = await fetchAllGuilds();
      renderList(guilds);
      if (ui.count) ui.count.textContent = `Total Servers Found: ${guilds.length}`;
      logLine(`Loaded ${guilds.length} servers.`);
    } catch (e) {
      logLine(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveSelected = async () => {
    const selected = Array.from(
      ui.list.querySelectorAll('input[type=checkbox]:checked'),
    ).map(cb => cb.value);
    if (!selected.length) {
      logLine('No servers selected.');
      return;
    }
    const tok = getToken(false);
    if (!tok) {
      logLine('Token not found. Click "Get token" (or paste it and click "Use token").');
      return;
    }
    if (!confirm(`Leave ${selected.length} server(s)?`)) return;

    setLoading(true);
    for (const id of selected) {
      try {
        await leaveGuild(id);
        logLine(`Left ${id}`);
        const row = ui.list
          .querySelector(`input[value="${id}"]`)
          ?.closest('.dq-guild');
        if (row) row.remove();
      } catch (e) {
        logLine(`Failed ${id}: ${e.message}`);
      }
    }
    setLoading(false);
  };

  const buildUI = () => {
    if (document.getElementById(BTN_ID)) return;
    addStyles();

    // Button mounts into Discord's top bar (near Help).
    ui.btn = document.createElement('button');
    ui.btn.id = BTN_ID;
    ui.btn.type = 'button';
    ui.btn.setAttribute('aria-label', 'Discord Pig - Bulk Leave Servers');
    ui.btn.title = 'Discord Pig - Bulk Leave Servers';
    ui.btn.setAttribute('data-tooltip', 'Discord Pig - Bulk Leave Servers');
    ui.btn.innerHTML = `
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path fill="currentColor" d="M10 7a1 1 0 0 1 1-1h7a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-7a1 1 0 1 1 0-2h7a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1h-7a1 1 0 0 1-1-1Z"/>
        <path fill="currentColor" d="M11.7 16.3a1 1 0 0 1-1.4 1.4l-4-4a1 1 0 0 1 0-1.4l4-4a1 1 0 0 1 1.4 1.4L9.4 12H15a1 1 0 1 1 0 2H9.4l2.3 2.3Z"/>
      </svg>
    `;
    ui.btn.onclick = toggleModal;

    const mountBtn = () => {
      const helpBtn = document.querySelector('div[aria-label="Help"][role="button"]');
      const helpAnchor = helpBtn?.closest('a') || null;
      const trailing =
        helpAnchor?.parentElement ||
        document.querySelector('div[class^="bar_"] div[class^="trailing_"]') ||
        document.querySelector('div[class*="bar_"] div[class*="trailing_"]') ||
        null;

      if (trailing) {
        if (helpAnchor && helpAnchor.parentElement === trailing) {
          if (ui.btn.parentElement !== trailing || ui.btn.nextSibling !== helpAnchor) {
            trailing.insertBefore(ui.btn, helpAnchor);
          }
        } else {
          if (ui.btn.parentElement !== trailing) trailing.appendChild(ui.btn);
        }
        return true;
      }
      if (!ui.btn.parentElement) document.body.appendChild(ui.btn);
      return false;
    };

    mountBtn();

    ui.modal = document.createElement('div');
    ui.modal.id = UI_ID;
    ui.modal.innerHTML = `
      <header><h3>Discord Pig - Bulk Leave Servers</h3><div id="dqspinner" class="dq-spinner"></div><span style="flex:1"></span><div id="dqcount" class="dq-count">Total Servers Found: 0</div><button id="dqclose">×</button></header>
      <div class="dq-group">
        <button class="primary" id="dqrefresh">Refresh list</button>
        <button id="dqselectall">Select all</button>
        <button class="danger" id="dqleave">Leave selected</button>
      </div>
      <div class="actions">
        <div id="dqtokenWrap" class="dq-token-wrap masked">
          <input id="dqtokenText" type="text" placeholder="Paste token manually" autocomplete="off" autocapitalize="off" spellcheck="false" name="dqleave_token_text" data-lpignore="true" data-1p-ignore="true" />
          <input id="dqtokenPass" type="password" placeholder="Paste token manually" autocomplete="new-password" autocapitalize="off" spellcheck="false" name="dqleave_token_pass" data-lpignore="true" data-1p-ignore="true" />
        </div>
        <button id="dqgettoken">Get token</button>
        <button id="dqsettoken">Use token</button>
        <span class="spacer"></span>
        <label class="mask-toggle" title="Mask/unmask token field">
          <input id="dqmasktoken" type="checkbox" checked />
          Mask token
        </label>
      </div>
      <div id="dqlist">Click "Refresh list"</div>
      <div class="log" id="dqlog"></div>
    `;
    document.body.appendChild(ui.modal);

    ui.list = ui.modal.querySelector('#dqlist');
    ui.log = ui.modal.querySelector('#dqlog');
    ui.spinner = ui.modal.querySelector('#dqspinner');
    ui.count = ui.modal.querySelector('#dqcount');

    logLine('Usage: Your auth token should load automatically. If it does not, click \'Get token\'. If the token field is filled, click \'Use token\', then click \'Refresh list\'. If neither works, you will need to find your auth token manually. Select the servers you want to leave and click \'Leave selected\'.', 'dq-log-hint');

    ui.modal.querySelector('#dqclose').onclick = toggleModal;
    ui.modal.querySelector('#dqrefresh').onclick = handleRefresh;
    ui.modal.querySelector('#dqleave').onclick = handleLeaveSelected;
    ui.modal.querySelector('#dqselectall').onclick = () => {
      const boxes = ui.list.querySelectorAll('input[type=checkbox]');
      const allChecked = Array.from(boxes).every(cb => cb.checked);
      boxes.forEach(cb => {
        cb.checked = !allChecked;
        cb.dispatchEvent(new Event('change', { bubbles: true }));
      });
    };
    ui.tokenWrap = ui.modal.querySelector('#dqtokenWrap');
    ui.tokenInputText = ui.modal.querySelector('#dqtokenText');
    ui.tokenInputPass = ui.modal.querySelector('#dqtokenPass');
    const maskCb = ui.modal.querySelector('#dqmasktoken');
    const applyMask = () => {
      ui.tokenWrap.classList.toggle('masked', !!maskCb.checked);
    };
    maskCb.onchange = applyMask;
    applyMask();

    const maybeAutoPopulate = reason => {
      const tok = getToken(false);
      if (!tok) return;
      if (ui.list.querySelector('.dq-guild')) return;
      logLine(`Auto-refreshing list (${reason})…`);
      handleRefresh();
    };

    const savedTok = getToken(false);
    if (savedTok) {
      ui.tokenInputText.value = savedTok;
      ui.tokenInputPass.value = savedTok;
    }
    const syncTokenInputs = val => {
      ui.tokenInputText.value = val;
      ui.tokenInputPass.value = val;
    };
    ui.tokenInputText.addEventListener('input', () => {
      const v = ui.tokenInputText.value;
      ui.tokenInputPass.value = v;
      manualToken = v;
    });
    ui.tokenInputPass.addEventListener('input', () => {
      const v = ui.tokenInputPass.value;
      ui.tokenInputText.value = v;
      manualToken = v;
    });
    ui.modal.querySelector('#dqgettoken').onclick = () => {
      try {
        const t = fillToken();
        if (!t) {
          logLine('Could not get token automatically.');
          return;
        }
        syncTokenInputs(t);
        manualToken = t;
        try {
          sessionStorage.setItem(TOKEN_KEY, t);
        } catch {}
        logLine('Token filled using Undiscord method.');
        maybeAutoPopulate('token detected');
      } catch (e) {
        logLine(`Failed to get token: ${e.message}`);
      }
    };
    ui.modal.querySelector('#dqsettoken').onclick = () => {
      const val = (manualToken || ui.tokenInputText.value || ui.tokenInputPass.value).trim();
      if (!val) {
        logLine('Token empty.');
        return;
      }
      manualToken = val;
      syncTokenInputs(val);
      try {
        sessionStorage.setItem(TOKEN_KEY, val);
      } catch {}
      logLine('Token set for this tab.');
      maybeAutoPopulate('token set');
    };

    const autoLoad = () => {
      let tries = 0;
      const tick = () => {
        tries++;
        const tok = getToken(false);
        if (tok && !ui.tokenInputText.value && !ui.tokenInputPass.value) {
          ui.tokenInputText.value = tok;
          ui.tokenInputPass.value = tok;
        }
        const already = ui.list.querySelector('.dq-guild');
        if (tok && !already) {
          maybeAutoPopulate(`startup #${tries}`);
          return;
        }
        if (already) return;
        if (tries >= 12) return;
        setTimeout(tick, 500);
      };
      setTimeout(tick, 250);
    };
    autoLoad();

    const root = document.querySelector('#app-mount') || document.body;
    let obsThrottle = 0;
    const obs = new MutationObserver(() => {
      if (obsThrottle) return;
      obsThrottle = window.setTimeout(() => {
        obsThrottle = 0;
        const helpBtn = document.querySelector('div[aria-label="Help"][role="button"]');
        const helpAnchor = helpBtn?.closest('a') || null;
        const trailing =
          helpAnchor?.parentElement ||
          document.querySelector('div[class^="bar_"] div[class^="trailing_"]') ||
          document.querySelector('div[class*="bar_"] div[class*="trailing_"]') ||
          null;
        if (trailing && ui.btn.parentElement !== trailing) {
          if (helpAnchor && helpAnchor.parentElement === trailing) trailing.insertBefore(ui.btn, helpAnchor);
          else trailing.appendChild(ui.btn);
        }
      }, 1000);
    });
    obs.observe(root, { childList: true, subtree: true });
  };

  const waitForApp = setInterval(() => {
    const app = document.querySelector('#app-mount');
    if (app) {
      clearInterval(waitForApp);
      buildUI();
    }
  }, 1000);
})();

