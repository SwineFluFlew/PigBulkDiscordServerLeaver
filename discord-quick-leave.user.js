// ==UserScript==
// @name         Discord Quick Leave Servers
// @namespace    https://example.com
// @version      0.1.0
// @description  List, multi-select, and leave Discord servers quickly
// @match        https://*.discord.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  const UI_ID = 'dqleave-modal';
  const BTN_ID = 'dqleave-btn';

  const styles = `
    #${BTN_ID} {
      width: 32px;
      height: 32px;
      min-width: 32px;
      min-height: 32px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 0;
      border-radius: 6px;
      padding: 0;
      background: transparent;
      color: var(--interactive-normal, #b9bbbe);
      cursor: pointer;
      user-select: none;
    }
    #${BTN_ID}:hover {
      background: var(--background-modifier-hover, rgba(79,84,92,0.16));
      color: var(--interactive-hover, #dcddde);
    }
    #${BTN_ID}.active {
      color: var(--interactive-active, #fff);
      background: var(--background-modifier-active, rgba(79,84,92,0.24));
    }
    #${BTN_ID} svg { width: 20px; height: 20px; }
    #${UI_ID} {
      position: fixed; top: 60px; right: 20px; width: 320px; max-height: 70vh;
      background: var(--background-primary, #2f3136); color: var(--text-normal, #fff);
      border: 1px solid #202225; border-radius: 8px; padding: 12px;
      box-shadow: 0 12px 32px rgba(0,0,0,0.35); z-index: 10000; display: none;
      overflow: hidden; font-size: 13px;
    }
    #${UI_ID} header { display: flex; align-items: center; margin-bottom: 8px; gap: 8px; }
    #${UI_ID} header h3 { margin: 0; font-size: 14px; }
    #${UI_ID} .actions { display: flex; gap: 6px; margin: 8px 0; flex-wrap: wrap; align-items: center; }
    #${UI_ID} .actions .spacer { flex: 1; }
    #${UI_ID} .mask-toggle { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
    #${UI_ID} button { cursor: pointer; border: 1px solid #555; border-radius: 6px; padding: 6px 10px; background: #3a3d42; color: #fff; }
    #${UI_ID} button.primary { background: #5865f2; border-color: #5865f2; }
    #${UI_ID} button.danger { background: #d83c3e; border-color: #d83c3e; }
    /* Make the window larger by default */
    #${UI_ID} { width: 920px; max-width: calc(100vw - 40px); max-height: 80vh; }

    /* Guild grid */
    #${UI_ID} #dqlist {
      margin: 0; padding: 0;
      max-height: 56vh;
      overflow: auto;
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 8px;
      align-content: start;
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
      justify-content: flex-start;
      gap: 6px;
      user-select: none;
    }
    #${UI_ID} .dq-guild:hover {
      background: rgba(255,255,255,0.06);
      transform: translate(-1px, -1px);
    }
    #${UI_ID} .dq-guild:active {
      transform: translate(1px, 1px);
      border-right-width: 3px;
      border-bottom-width: 3px;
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
    #${UI_ID} .log { margin-top: 8px; max-height: 100px; overflow: auto; background: rgba(0,0,0,0.25); padding: 6px; border-radius: 6px; font-family: monospace; font-size: 12px; }
  `;

  const addStyles = () => {
    if (document.getElementById('dqleave-style')) return;
    const s = document.createElement('style');
    s.id = 'dqleave-style';
    s.textContent = styles;
    document.head.appendChild(s);
  };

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

  const fetchGuildById = async guildId => {
    const resp = await apiFetch(`/guilds/${guildId}`);
    const g = await resp.json();
    return { id: g.id, name: g.name, icon: g.icon };
  };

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
      if (missing.length) {
        logLine(`Found ${missing.length} servers only in folders; fetching…`);
      }
      for (const id of missing) {
        try {
          const g = await fetchGuildById(id);
          if (g?.id) byId.set(g.id, g);
        } catch (e) {
          logLine(`Failed to load guild ${id}: ${e.message}`);
        }
        await new Promise(r => setTimeout(r, 250));
      }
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
  };

  const logLine = msg => {
    if (!ui.log) return;
    const line = document.createElement('div');
    line.textContent = msg;
    ui.log.appendChild(line);
    ui.log.scrollTop = ui.log.scrollHeight;
  };

  const toggleModal = () => {
    const open = ui.modal.style.display === 'none';
    ui.modal.style.display = open ? 'block' : 'none';
    ui.btn.classList.toggle('active', open);
  };

  const setLoading = loading => {
    ui.btn.disabled = loading;
    ui.modal.querySelectorAll('button').forEach(b => {
      b.disabled = loading;
    });
  };

  const renderList = guilds => {
    ui.list.innerHTML = '';
    guilds.forEach(g => {
      const item = document.createElement('label');
      item.className = 'dq-guild';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = g.id;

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
    setLoading(true);
    ui.list.textContent = 'Loading…';
    try {
      const guilds = await fetchAllGuilds();
      renderList(guilds);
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

    ui.btn = document.createElement('button');
    ui.btn.id = BTN_ID;
    ui.btn.type = 'button';
    ui.btn.setAttribute('aria-label', 'Leave servers');
    ui.btn.title = 'Leave servers';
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
      <header><h3>Leave servers</h3><span style="flex:1"></span><button id="dqclose">×</button></header>
      <div class="actions">
        <button class="primary" id="dqrefresh">Refresh list</button>
        <button id="dqselectall">Select all</button>
        <button class="danger" id="dqleave">Leave selected</button>
      </div>
      <div class="actions">
        <input id="dqtoken" type="password" style="flex:1; min-width: 140px;" placeholder="Paste token manually" />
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

    ui.modal.querySelector('#dqclose').onclick = toggleModal;
    ui.modal.querySelector('#dqrefresh').onclick = handleRefresh;
    ui.modal.querySelector('#dqleave').onclick = handleLeaveSelected;
    ui.modal.querySelector('#dqselectall').onclick = () => {
      const boxes = ui.list.querySelectorAll('input[type=checkbox]');
      const allChecked = Array.from(boxes).every(cb => cb.checked);
      boxes.forEach(cb => (cb.checked = !allChecked));
    };
    const tokenInput = ui.modal.querySelector('#dqtoken');
    const maskCb = ui.modal.querySelector('#dqmasktoken');
    const applyMask = () => {
      tokenInput.type = maskCb.checked ? 'password' : 'text';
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
    if (savedTok) tokenInput.value = savedTok;
    ui.modal.querySelector('#dqgettoken').onclick = () => {
      try {
        const t = fillToken();
        if (!t) {
          logLine('Could not get token automatically.');
          return;
        }
        tokenInput.value = t;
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
      const val = tokenInput.value.trim();
      if (!val) {
        logLine('Token empty.');
        return;
      }
      manualToken = val;
      try {
        sessionStorage.setItem(TOKEN_KEY, val);
      } catch {}
      logLine('Token set for this tab.');
      maybeAutoPopulate('token set');
    };

    setTimeout(() => maybeAutoPopulate('startup'), 50);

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

