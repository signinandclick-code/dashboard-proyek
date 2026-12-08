(() => {
  'use strict';

  const THEMES = [
    { id: 'obsidian', name: 'Obsidian', bg: '#080c12', swatches: ['#0b0f16', '#131c2b', '#1e3148', '#10b981', '#5eead4', '#ecfdf5'] },
    { id: 'paper', name: 'Warm Paper', bg: '#f6f4ef', swatches: ['#f4f1ea', '#ffffff', '#e3ece7', '#059669', '#34d399', '#064e3b'] },
    { id: 'glacier-blue', name: 'Glacier Blue', bg: '#051128', swatches: ['#0A1F44', '#0D3E7C', '#1579E6', '#5BAFF9', '#B9DEFF', '#EAF6FF'] },
    { id: 'cherry-cola', name: 'Cherry Cola', bg: '#1A0107', swatches: ['#2B010B', '#540012', '#8F001A', '#D4193C', '#FF6B7A', '#FFE7EA'] },
    { id: 'pistachio', name: 'Pistachio', bg: '#102410', swatches: ['#1B3B1A', '#2E5D2C', '#5B8F43', '#8FCF6A', '#C7E9A5', '#F3FBE6'] },
    { id: 'lavender', name: 'Lavender', bg: '#170C30', swatches: ['#4B2E83', '#6C44D9', '#9671F6', '#BCA6FF', '#DDD0FF', '#F5F2FF'] },
    { id: 'tropical-aqua', name: 'Tropical Aqua', bg: '#002121', swatches: ['#004D4D', '#007E7A', '#00B3A6', '#34DCC7', '#A6F4EA', '#E8FFFB'] },
    { id: 'ruby-red', name: 'Ruby Red', bg: '#220307', swatches: ['#5B0A14', '#8F0417', '#E11D3A', '#FF4757', '#FFA3AE', '#FFE8EB'] },
    { id: 'desert-sand', name: 'Desert Sand', bg: '#1B110C', swatches: ['#3E2A1F', '#6B4426', '#A0673A', '#D9A870', '#F4D9B6', '#FFF6E8'] },
    { id: 'electric-cyan', name: 'Electric Cyan', bg: '#00121C', swatches: ['#001F2E', '#003E5C', '#007EA7', '#00C2FF', '#7BEFFF', '#E6FCFF'] },
    { id: 'olive-luxe', name: 'Olive Luxe', bg: '#141C04', swatches: ['#2B3A0A', '#4D6B17', '#7A9F2A', '#B4D658', '#D9EC9A', '#F5FAE6'] },
    { id: 'peach-sorbet', name: 'Peach Sorbet', bg: '#260D08', swatches: ['#7A2E1E', '#C24D33', '#FF7A59', '#FFA98A', '#FFD6C2', '#FFF4EF'] },
  ];

  const STATUS_META = [
    { id: 'ide', label: 'Ide / Rencana' },
    { id: 'proses', label: 'Dikerjakan' },
    { id: 'menunggu', label: 'Menunggu' },
    { id: 'live', label: 'Live / Selesai' },
    { id: 'jeda', label: 'Jeda' },
  ];

  const PRIORITY_LABEL = { tinggi: 'Tinggi', sedang: 'Sedang', rendah: 'Rendah' };
  const PRIORITY_RANK = { tinggi: 1, sedang: 2, rendah: 3 };
  const PAY_LABEL = {
    belum_diisi: 'Isi nominal',
    belum_bayar: 'Belum bayar',
    dp: 'DP',
    lunas: 'Lunas',
    internal: 'Internal',
  };

  const ICON_EYE = '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>';
  const ICON_EYE_OFF = '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>';
  const ICON_CHECK_SM = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const ICON_X_SM = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

  const IS_GITHUB_PAGES = location.hostname.endsWith('.github.io');
  const API_BASE = IS_GITHUB_PAGES ? 'https://9router.tail15f841.ts.net:8443/dashboard-proyek/' : '';
  const TOKEN_KEY = 'dp_session_token';

  function getSavedToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
  }
  function saveToken(tok) {
    try {
      if (tok) localStorage.setItem(TOKEN_KEY, tok);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {}
  }

  const savedTheme = localStorage.getItem('dp_theme');
  const initialTheme = THEMES.some((t) => t.id === savedTheme) ? savedTheme : 'obsidian';

  const state = {
    projects: [],
    activity: [],
    categories: [],
    summary: {},
    category: 'all',
    search: '',
    priority: 'all',
    payment: 'all',
    sort: 'default',
    view: localStorage.getItem('dp_view') || 'kanban',
    privacyBlur: localStorage.getItem('dp_privacy') === '1',
    theme: initialTheme,
    activeProjectId: null,
    sseAbort: null,
    sseTimer: null,
    dragProjectId: null,
    pinConfigured: true,
  };

  const $ = (id) => document.getElementById(id);

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));
  }

  function formatRp(n) {
    const num = Math.max(0, Number(n) || 0);
    return 'Rp ' + num.toLocaleString('id-ID');
  }

  function formatDateShort(iso) {
    if (!iso) return '';
    const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function deadlineStatus(iso, projStatus) {
    if (!iso) return null;
    if (projStatus === 'live' || projStatus === 'jeda') {
      return { kind: 'normal', text: formatDateShort(iso) };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(iso + 'T00:00:00');
    if (Number.isNaN(target.getTime())) return null;
    const diffDays = Math.round((target - today) / 86400000);
    if (diffDays < 0) return { kind: 'overdue', text: `Lewat ${Math.abs(diffDays)} hr` };
    if (diffDays === 0) return { kind: 'soon', text: 'Hari ini' };
    if (diffDays <= 7) return { kind: 'soon', text: `${diffDays} hr lagi` };
    return { kind: 'normal', text: formatDateShort(iso) };
  }

  function timeAgo(iso) {
    if (!iso) return '';
    const t = new Date(iso);
    if (Number.isNaN(t.getTime())) return '';
    const s = Math.max(1, Math.floor((Date.now() - t.getTime()) / 1000));
    if (s < 60) return 'baru saja';
    if (s < 3600) return `${Math.floor(s / 60)} mnt lalu`;
    if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
    return `${Math.floor(s / 86400)} hr lalu`;
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  async function api(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    const tok = getSavedToken();
    if (tok) {
      headers['Authorization'] = `Bearer ${tok}`;
    }
    const res = await fetch(API_BASE + path, {
      credentials: IS_GITHUB_PAGES ? 'omit' : 'same-origin',
      ...options,
      headers,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && !path.includes('api/auth/')) {
      saveToken('');
      showLocked();
      throw new Error(data.error || 'Sesi terkunci');
    }
    if (!res.ok) {
      throw new Error(data.error || `Error ${res.status}`);
    }
    return data;
  }

  function renderThemePicker() {
    $('themeGrid').innerHTML = THEMES.map((t) => `
      <button type="button" class="theme-opt ${state.theme === t.id ? 'active' : ''}" data-pick-theme="${t.id}">
        <span class="theme-opt-name">
          <span>${esc(t.name)}</span>
          ${state.theme === t.id ? ICON_CHECK_SM : ''}
        </span>
        <span class="theme-swatches">${t.swatches.map((hex) => `<span style="background:${hex}"></span>`).join('')}</span>
      </button>
    `).join('');
  }

  function applyTheme() {
    const cur = THEMES.find((t) => t.id === state.theme) || THEMES[0];
    document.documentElement.setAttribute('data-theme', cur.id);
    const meta = $('metaThemeColor');
    if (meta) meta.setAttribute('content', cur.bg);
    const nameEl = $('activeThemeName');
    if (nameEl) nameEl.textContent = cur.name;
    localStorage.setItem('dp_theme', cur.id);
    renderThemePicker();
  }

  function applyPrivacy() {
    document.body.classList.toggle('privacy-blur', state.privacyBlur);
    $('privacyBtn').classList.toggle('active', state.privacyBlur);
    $('privacyBtn').setAttribute('aria-pressed', state.privacyBlur ? 'true' : 'false');
    $('privacyIconSvg').innerHTML = state.privacyBlur ? ICON_EYE_OFF : ICON_EYE;
    localStorage.setItem('dp_privacy', state.privacyBlur ? '1' : '0');
  }

  function showLocked(msg = '') {
    closeSSE();
    $('appShell').hidden = true;
    $('authGate').hidden = false;
    $('drawerBackdrop').hidden = true;
    const isSetup = !state.pinConfigured;
    $('setupConfirmWrap').hidden = !isSetup;
    $('pinConfirmInput').required = isSetup;
    $('pinLabel').textContent = isSetup ? 'Buat PIN Baru (4–32 karakter)' : 'PIN Akses';
    $('loginBtn').textContent = isSetup ? 'Simpan PIN & Buka Dashboard' : 'Buka Dashboard';
    $('authDesc').textContent = isSetup
      ? 'Kunci dashboard proyekmu dengan PIN pilihan sendiri (tersimpan terenkripsi di server). Setelah disimpan, hanya kamu yang bisa membuka data proyek & nominal order.'
      : 'Masukkan PIN akses untuk membuka daftar proyek, checklist tugas, dan status pembayaran yang tersinkron langsung dengan Pak Manager.';
    if (msg) {
      $('authError').textContent = msg;
      $('authError').hidden = false;
    } else {
      $('authError').hidden = true;
    }
    setTimeout(() => $('pinInput')?.focus(), 50);
  }

  function showApp() {
    $('authGate').hidden = true;
    $('appShell').hidden = false;
  }

  async function loadBootstrap(silent = false) {
    const data = await api('api/bootstrap', { method: 'GET' });
    state.projects = data.projects || [];
    state.activity = data.activity || [];
    state.categories = data.categories || [];
    state.summary = data.summary || {};
    renderAll();
    if (state.activeProjectId && !$('drawerBackdrop').hidden) {
      const fresh = state.projects.find((p) => p.id === state.activeProjectId);
      if (fresh) {
        if (!silent) renderDrawer(fresh);
        else renderDrawerTasksOnly(fresh);
      }
    }
  }

  function connectSSE() {
    closeSSE();
    setSyncState('connecting', 'Menyambung…');
    const ctrl = new AbortController();
    state.sseAbort = ctrl;

    const headers = { Accept: 'text/event-stream' };
    const tok = getSavedToken();
    if (tok) headers['Authorization'] = `Bearer ${tok}`;

    (async () => {
      try {
        const res = await fetch(API_BASE + 'api/events', {
          method: 'GET',
          headers,
          credentials: IS_GITHUB_PAGES ? 'omit' : 'same-origin',
          signal: ctrl.signal,
        });
        if (res.status === 401) {
          saveToken('');
          showLocked();
          return;
        }
        if (!res.ok || !res.body) throw new Error('SSE unavailable');
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = '';
        let eventName = 'message';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() || '';
          for (const rawLine of lines) {
            const line = rawLine.replace(/\r$/, '');
            if (!line) {
              eventName = 'message';
              continue;
            }
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              const payload = line.slice(5).trim();
              if (eventName === 'ready') {
                setSyncState('live', 'Sinkron Live');
              } else if (eventName === 'change') {
                let info = {};
                try { info = JSON.parse(payload || '{}'); } catch {}
                loadBootstrap(true)
                  .then(() => {
                    if (info.actor === 'chat') toast('Disinkronkan dari chat Pak Manager');
                  })
                  .catch(() => {});
              }
            }
          }
        }
      } catch (err) {
        if (ctrl.signal.aborted) return;
      }
      if (!ctrl.signal.aborted && !$('appShell').hidden) {
        setSyncState('connecting', 'Menyambung ulang…');
        state.sseTimer = setTimeout(connectSSE, 3500);
      }
    })();
  }

  function closeSSE() {
    if (state.sseTimer) {
      clearTimeout(state.sseTimer);
      state.sseTimer = null;
    }
    if (state.sseAbort) {
      state.sseAbort.abort();
      state.sseAbort = null;
    }
  }

  function setSyncState(cls, label) {
    const pill = $('syncPill');
    pill.className = `sync-pill ${cls}`;
    $('syncLabel').textContent = label;
  }

  function filteredProjects() {
    const q = state.search.trim().toLowerCase();
    let list = state.projects.filter((p) => {
      if (state.category !== 'all' && p.category !== state.category) return false;
      if (state.priority !== 'all' && p.priority !== state.priority) return false;
      if (state.payment !== 'all' && p.payment_status !== state.payment) return false;
      if (q) {
        const hay = `${p.name} ${p.client_name} ${p.category} ${p.stage} ${p.next_step} ${p.notes} ${p.owner}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === 'deadline') {
      list = [...list].sort((a, b) => {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      });
    } else if (state.sort === 'priority') {
      list = [...list].sort((a, b) => (PRIORITY_RANK[a.priority] || 9) - (PRIORITY_RANK[b.priority] || 9));
    } else if (state.sort === 'value') {
      list = [...list].sort((a, b) => (b.order_value || 0) - (a.order_value || 0));
    } else if (state.sort === 'progress') {
      list = [...list].sort((a, b) => (b.progress || 0) - (a.progress || 0));
    } else if (state.sort === 'updated') {
      list = [...list].sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
    }
    return list;
  }

  function renderKPIs() {
    const s = state.summary;
    $('kpiActive').textContent = String(s.active_count || 0);
    $('kpiActiveSub').textContent = `${s.waiting_count || 0} menunggu · ${s.live_count || 0} live · ${s.total_projects || 0} total`;

    const soonCount = state.projects.filter((p) => {
      const ds = deadlineStatus(p.deadline, p.status);
      return ds && (ds.kind === 'overdue' || ds.kind === 'soon');
    }).length;
    $('kpiFocus').textContent = String(s.high_priority_active || 0);
    $('kpiFocusSub').textContent = `prioritas tinggi aktif · ${soonCount} tenggat ≤7 hr`;

    $('kpiRevenue').innerHTML = `<span class="money-blur">${formatRp(s.total_order || 0)}</span>`;
    $('kpiRevenueSub').innerHTML = `Masuk <span class="money-blur">${formatRp(s.total_paid || 0)}</span> · Sisa <span class="money-blur">${formatRp(s.total_remaining || 0)}</span>`;

    const done = s.done_tasks || 0;
    const tot = s.total_tasks || 0;
    const pct = tot > 0 ? Math.round((done / tot) * 100) : 0;
    $('kpiTasks').textContent = `${done}/${tot}`;
    $('kpiTasksBar').style.width = `${pct}%`;
  }

  function renderCategories() {
    const counts = {};
    for (const p of state.projects) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    const tabs = [{ name: 'all', label: 'Semua', count: state.projects.length }];
    for (const cat of state.categories) {
      if (counts[cat]) tabs.push({ name: cat, label: cat, count: counts[cat] });
    }
    $('categoryTabs').innerHTML = tabs.map((t) => `
      <button type="button" class="cat-pill ${state.category === t.name ? 'active' : ''}" data-cat="${esc(t.name)}" role="tab" aria-selected="${state.category === t.name ? 'true' : 'false'}">
        <span>${esc(t.label)}</span><span class="cnt">${t.count}</span>
      </button>
    `).join('');

    $('categoryDatalist').innerHTML = state.categories.map((c) => `<option value="${esc(c)}">`).join('');
  }

  function renderPaymentChip(p) {
    const label = PAY_LABEL[p.payment_status] || p.payment_status;
    if (p.payment_status === 'internal') {
      return `<span class="badge pay-internal">Internal</span>`;
    }
    const hasVal = Number(p.order_value) > 0;
    const valHtml = hasVal ? `<span class="money-chip money money-blur">${formatRp(p.order_value)}</span>` : '';
    return `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
      <span class="badge pay-${esc(p.payment_status)}">${esc(label)}</span>${valHtml}
    </div>`;
  }

  function renderKanban(items) {
    const board = $('kanbanView');
    board.innerHTML = STATUS_META.map((col) => {
      const colItems = items.filter((p) => p.status === col.id);
      const cardsHtml = colItems.length
        ? colItems.map((p) => {
            const ds = deadlineStatus(p.deadline, p.status);
            const doneT = (p.tasks || []).filter((t) => t.done).length;
            const totT = (p.tasks || []).length;
            return `
              <article class="pcard" draggable="true" tabindex="0" data-id="${esc(p.id)}">
                <div class="pcard-top">
                  <span class="cat-tag" title="${esc(p.category)}">${esc(p.category)}</span>
                  <div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap">
                    <span class="badge prio-${esc(p.priority)}">${esc(PRIORITY_LABEL[p.priority] || p.priority)}</span>
                    ${ds ? `<span class="badge due-${ds.kind}">${esc(ds.text)}</span>` : ''}
                  </div>
                </div>
                <h3 class="pcard-title">${esc(p.name)}</h3>
                <div class="pcard-meta">${esc(p.client_name || p.owner)}${p.stage ? ' · ' + esc(p.stage) : ''}</div>
                ${p.next_step ? `<div class="pcard-next"><span class="clamp-2">${esc(p.next_step)}</span></div>` : ''}
                <div class="pcard-prog">
                  <span>${totT ? `${doneT}/${totT} tugas selesai` : 'Progres'}</span>
                  <strong>${p.progress}%</strong>
                </div>
                <div class="prog-track"><span style="width:${p.progress}%"></span></div>
                <div class="pcard-foot">
                  ${renderPaymentChip(p)}
                  <div class="card-links">
                    ${p.live_url ? `<a class="mini-link" href="${esc(p.live_url)}" target="_blank" rel="noopener" data-stop="1">Live ↗</a>` : ''}
                  </div>
                </div>
              </article>
            `;
          }).join('')
        : `<div class="kcol-empty">Belum ada proyek di kolom ini</div>`;

      return `
        <div class="kcol" data-status="${col.id}">
          <div class="kcol-head">
            <div class="kcol-title"><span class="kcol-dot ${col.id}" aria-hidden="true"></span>${esc(col.label)}</div>
            <span class="kcol-count">${colItems.length}</span>
          </div>
          <div class="kcol-cards">${cardsHtml}</div>
        </div>
      `;
    }).join('');
  }

  function renderListView(items) {
    const wrap = $('listView');
    if (!items.length) {
      wrap.innerHTML = `<div class="kcol-empty" style="padding:36px">Tidak ada proyek yang cocok dengan filter saat ini.</div>`;
      return;
    }
    const rows = items.map((p) => {
      const ds = deadlineStatus(p.deadline, p.status);
      const doneT = (p.tasks || []).filter((t) => t.done).length;
      const totT = (p.tasks || []).length;
      const remaining = Math.max(0, (p.order_value || 0) - (p.paid_amount || 0));
      return `
        <tr data-id="${esc(p.id)}">
          <td>
            <div style="font-weight:750">${esc(p.name)}</div>
            <div style="font-size:11.5px;color:var(--muted)">${esc(p.client_name || p.owner)}${p.next_step ? ' · ' + esc(p.next_step) : ''}</div>
          </td>
          <td><span class="cat-tag">${esc(p.category)}</span></td>
          <td>
            <select class="inline-select" data-inline-status="${esc(p.id)}" data-stop="1" aria-label="Status ${esc(p.name)}">
              ${STATUS_META.map((m) => `<option value="${m.id}" ${p.status === m.id ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}
            </select>
          </td>
          <td><span class="badge prio-${esc(p.priority)}">${esc(PRIORITY_LABEL[p.priority])}</span></td>
          <td>${ds ? `<span class="badge due-${ds.kind}">${esc(ds.text)}</span>` : '<span style="color:var(--muted)">—</span>'}</td>
          <td style="min-width:120px">
            <div class="pcard-prog" style="margin-bottom:4px"><span>${totT ? `${doneT}/${totT}` : '—'}</span><strong>${p.progress}%</strong></div>
            <div class="prog-track" style="margin:0"><span style="width:${p.progress}%"></span></div>
          </td>
          <td>
            ${renderPaymentChip(p)}
            ${p.payment_status === 'dp' && remaining > 0 ? `<div style="font-size:11px;color:var(--muted);margin-top:2px">Sisa <span class="money money-blur">${formatRp(remaining)}</span></div>` : ''}
          </td>
          <td>
            ${p.live_url ? `<a class="mini-link" href="${esc(p.live_url)}" target="_blank" rel="noopener" data-stop="1">Live ↗</a>` : '<span style="color:var(--muted)">—</span>'}
          </td>
        </tr>
      `;
    }).join('');

    wrap.innerHTML = `
      <div class="list-wrap">
        <table class="ptable">
          <thead>
            <tr>
              <th>Proyek</th>
              <th>Kategori</th>
              <th>Status</th>
              <th>Prioritas</th>
              <th>Deadline</th>
              <th>Progres</th>
              <th>Nilai &amp; Bayar</th>
              <th>Link</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function renderAll() {
    renderKPIs();
    renderCategories();
    const items = filteredProjects();
    document.querySelectorAll('.vbtn').forEach((b) => b.classList.toggle('active', b.dataset.view === state.view));
    $('kanbanView').hidden = state.view !== 'kanban';
    $('listView').hidden = state.view !== 'list';
    if (state.view === 'kanban') renderKanban(items);
    else renderListView(items);
  }

  /* Drawer */
  function openDrawer(projectId) {
    const p = state.projects.find((x) => x.id === projectId);
    if (!p) return;
    state.activeProjectId = p.id;
    renderDrawer(p);
    $('drawerBackdrop').hidden = false;
  }

  function closeDrawer() {
    $('drawerBackdrop').hidden = true;
    state.activeProjectId = null;
  }

  function updateFinanceCalc() {
    const payStatus = $('editPaymentStatus').value;
    const isInternal = payStatus === 'internal';
    $('orderValueWrap').hidden = isInternal;
    $('paidAmountWrap').hidden = isInternal;
    $('financeCalcBar').hidden = isInternal;
    if (isInternal) return;
    const order = Math.max(0, Number($('editOrderValue').value) || 0);
    const paid = Math.max(0, Number($('editPaidAmount').value) || 0);
    const rem = Math.max(0, order - paid);
    $('financeCalcText').textContent = order > 0
      ? (rem === 0 && paid >= order ? `Lunas (${formatRp(order)})` : `Sisa tagihan: ${formatRp(rem)}`)
      : 'Nominal order belum diisi';
    $('markPaidBtn').hidden = !(order > 0 && (payStatus !== 'lunas' || paid < order));
  }

  function syncUrlButton(inputId, btnId) {
    const val = $(inputId).value.trim();
    const btn = $(btnId);
    if (val.startsWith('http://') || val.startsWith('https://')) {
      btn.href = val;
      btn.hidden = false;
    } else {
      btn.hidden = true;
    }
  }

  function renderDrawerTasksOnly(p) {
    const tasks = p.tasks || [];
    const done = tasks.filter((t) => t.done).length;
    $('drawerTaskCount').textContent = tasks.length ? `(${done}/${tasks.length})` : '(kosong)';
    $('drawerProgressBadge').textContent = `${p.progress}%`;
    $('editProgress').value = p.progress;
    $('editProgressVal').textContent = String(p.progress);

    $('drawerTaskList').innerHTML = tasks.length
      ? tasks.map((t) => `
          <div class="task-item ${t.done ? 'done' : ''}" data-task-id="${esc(t.id)}">
            <input type="checkbox" ${t.done ? 'checked' : ''} data-toggle-task="${esc(t.id)}" aria-label="Tandai ${esc(t.title)} selesai">
            <span class="task-text">${esc(t.title)}</span>
            ${t.due_date ? `<span class="task-due">${esc(formatDateShort(t.due_date))}</span>` : ''}
            <button type="button" class="task-del" data-del-task="${esc(t.id)}" aria-label="Hapus tugas ${esc(t.title)}">${ICON_X_SM}</button>
          </div>
        `).join('')
      : `<div class="kcol-empty" style="padding:12px">Belum ada checklist. Tambah tugas di bawah biar progresnya otomatis terhitung.</div>`;
  }

  function renderDrawer(p) {
    $('drawerCategoryTag').textContent = p.category;
    $('drawerTitle').textContent = p.name;
    $('drawerStatusPills').innerHTML = STATUS_META.map((m) => `
      <button type="button" class="spill ${p.status === m.id ? 'active' : ''}" data-set-status="${m.id}">${esc(m.label)}</button>
    `).join('');

    renderDrawerTasksOnly(p);

    $('editId').value = p.id;
    $('editName').value = p.name;
    $('editCategory').value = p.category;
    $('editClient').value = p.client_name || '';
    $('editOwner').value = p.owner || '';
    $('editPriority').value = p.priority || 'sedang';
    $('editDeadline').value = p.deadline || '';
    $('editStage').value = p.stage || '';
    $('editNextStep').value = p.next_step || '';
    $('editPaymentStatus').value = p.payment_status || 'belum_diisi';
    $('editOrderValue').value = p.order_value || '';
    $('editPaidAmount').value = p.paid_amount || '';
    $('editLiveUrl').value = p.live_url || '';
    $('editExtraUrl').value = p.extra_url || '';
    $('editRepoUrl').value = p.repo_url || '';
    $('editNotes').value = p.notes || '';
    updateFinanceCalc();
    syncUrlButton('editLiveUrl', 'openLiveUrl');
    syncUrlButton('editExtraUrl', 'openExtraUrl');
    syncUrlButton('editRepoUrl', 'openRepoUrl');
  }

  function renderActivityModal() {
    $('activityList').innerHTML = state.activity.length
      ? state.activity.map((a) => `
          <div class="act-row">
            <div>
              <span class="act-actor ${a.actor === 'chat' ? 'chat' : 'browser'}">${a.actor === 'chat' ? 'Chat Pak Manager' : 'Browser'}</span>
              <span style="margin-left:6px">${esc(a.summary)}</span>
            </div>
            <span class="act-time">${esc(timeAgo(a.created_at))}</span>
          </div>
        `).join('')
      : `<div class="kcol-empty">Belum ada riwayat perubahan.</div>`;
  }

  /* Event Wiring */
  $('togglePinVis').addEventListener('click', () => {
    const inp = $('pinInput');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });

  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('authError');
    err.hidden = true;
    $('loginBtn').disabled = true;
    try {
      const pin = $('pinInput').value;
      if (!state.pinConfigured) {
        const confirm_pin = $('pinConfirmInput').value;
        if (pin !== confirm_pin) {
          throw new Error('Konfirmasi PIN tidak sama.');
        }
        const res = await api('api/auth/setup', {
          method: 'POST',
          body: JSON.stringify({ pin, confirm_pin }),
        });
        if (res.token) saveToken(res.token);
        state.pinConfigured = true;
      } else {
        const res = await api('api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ pin }),
        });
        if (res.token) saveToken(res.token);
      }
      $('pinInput').value = '';
      $('pinConfirmInput').value = '';
      showApp();
      await loadBootstrap();
      connectSSE();
    } catch (ex) {
      err.textContent = ex.message || 'Gagal membuka dashboard';
      err.hidden = false;
    } finally {
      $('loginBtn').disabled = false;
    }
  });

  $('privacyBtn').addEventListener('click', () => {
    state.privacyBlur = !state.privacyBlur;
    applyPrivacy();
  });

  // Theme Popover
  function toggleThemePopover(forceOpen) {
    const pop = $('themePopover');
    const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : pop.hidden;
    pop.hidden = !nextOpen;
    $('themePickerBtn').setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
  }

  $('themePickerBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    toggleThemePopover();
  });

  $('closeThemePopover').addEventListener('click', () => toggleThemePopover(false));

  $('themeGrid').addEventListener('click', (e) => {
    e.stopPropagation();
    const btn = e.target.closest('[data-pick-theme]');
    if (!btn) return;
    state.theme = btn.dataset.pickTheme;
    applyTheme();
    const cur = THEMES.find((t) => t.id === state.theme);
    toast(`Tema: ${cur ? cur.name : state.theme}`);
  });

  document.addEventListener('click', (e) => {
    const pop = $('themePopover');
    if (!pop.hidden && !pop.contains(e.target) && !$('themePickerBtn').contains(e.target)) {
      toggleThemePopover(false);
    }
  });

  $('activityBtn').addEventListener('click', () => {
    renderActivityModal();
    $('activityModal').hidden = false;
  });

  $('settingsBtn').addEventListener('click', () => {
    $('changePinForm').reset();
    $('pinMsg').hidden = true;
    $('settingsModal').hidden = false;
  });

  $('newProjectBtn').addEventListener('click', () => {
    $('createForm').reset();
    $('createModal').hidden = false;
    setTimeout(() => $('cName').focus(), 40);
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $(btn.dataset.closeModal).hidden = true;
    });
  });

  document.querySelectorAll('.modal').forEach((m) => {
    m.addEventListener('click', (e) => {
      if (e.target === m) m.hidden = true;
    });
  });

  $('categoryTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.dataset.cat;
    renderAll();
  });

  $('searchInput').addEventListener('input', (e) => { state.search = e.target.value; renderAll(); });
  $('priorityFilter').addEventListener('change', (e) => { state.priority = e.target.value; renderAll(); });
  $('paymentFilter').addEventListener('change', (e) => { state.payment = e.target.value; renderAll(); });
  $('sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; renderAll(); });

  document.querySelectorAll('.vbtn').forEach((b) => {
    b.addEventListener('click', () => {
      state.view = b.dataset.view;
      localStorage.setItem('dp_view', state.view);
      renderAll();
    });
  });

  // Kanban clicks, keyboard open & drag/drop
  $('kanbanView').addEventListener('click', (e) => {
    if (e.target.closest('[data-stop]')) return;
    const card = e.target.closest('.pcard');
    if (card) openDrawer(card.dataset.id);
  });

  $('kanbanView').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.pcard');
      if (card) {
        e.preventDefault();
        openDrawer(card.dataset.id);
      }
    }
  });

  $('kanbanView').addEventListener('dragstart', (e) => {
    const card = e.target.closest('.pcard');
    if (!card) return;
    state.dragProjectId = card.dataset.id;
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });

  $('kanbanView').addEventListener('dragend', (e) => {
    const card = e.target.closest('.pcard');
    if (card) card.classList.remove('dragging');
    document.querySelectorAll('.kcol.drag-over').forEach((c) => c.classList.remove('drag-over'));
  });

  $('kanbanView').addEventListener('dragover', (e) => {
    const col = e.target.closest('.kcol');
    if (!col) return;
    e.preventDefault();
    col.classList.add('drag-over');
  });

  $('kanbanView').addEventListener('dragleave', (e) => {
    const col = e.target.closest('.kcol');
    if (col && !col.contains(e.relatedTarget)) col.classList.remove('drag-over');
  });

  $('kanbanView').addEventListener('drop', async (e) => {
    const col = e.target.closest('.kcol');
    if (!col || !state.dragProjectId) return;
    e.preventDefault();
    col.classList.remove('drag-over');
    const pid = state.dragProjectId;
    const newStatus = col.dataset.status;
    state.dragProjectId = null;
    const p = state.projects.find((x) => x.id === pid);
    if (!p || p.status === newStatus) return;
    try {
      await api(`api/projects/${encodeURIComponent(pid)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      await loadBootstrap();
      toast('Status proyek diperbarui');
    } catch (ex) {
      toast(ex.message);
    }
  });

  // List clicks & inline status select
  $('listView').addEventListener('click', (e) => {
    if (e.target.closest('[data-stop]')) return;
    const tr = e.target.closest('tr[data-id]');
    if (tr) openDrawer(tr.dataset.id);
  });

  $('listView').addEventListener('change', async (e) => {
    const sel = e.target.closest('[data-inline-status]');
    if (!sel) return;
    const pid = sel.dataset.inlineStatus;
    try {
      await api(`api/projects/${encodeURIComponent(pid)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: sel.value }),
      });
      await loadBootstrap();
      toast('Status proyek diperbarui');
    } catch (ex) {
      toast(ex.message);
    }
  });

  // Drawer interactions
  $('closeDrawerBtn').addEventListener('click', closeDrawer);
  $('drawerBackdrop').addEventListener('click', (e) => {
    if (e.target === $('drawerBackdrop')) closeDrawer();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      toggleThemePopover(false);
      document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; });
    }
  });

  $('drawerStatusPills').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-set-status]');
    if (!btn || !state.activeProjectId) return;
    try {
      const res = await api(`api/projects/${encodeURIComponent(state.activeProjectId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: btn.dataset.setStatus }),
      });
      await loadBootstrap();
      if (res.project) renderDrawer(res.project);
      toast('Status diperbarui');
    } catch (ex) {
      toast(ex.message);
    }
  });

  $('drawerTaskList').addEventListener('change', async (e) => {
    const cb = e.target.closest('[data-toggle-task]');
    if (!cb) return;
    try {
      const res = await api(`api/tasks/${encodeURIComponent(cb.dataset.toggleTask)}`, {
        method: 'PATCH',
        body: JSON.stringify({ done: cb.checked }),
      });
      await loadBootstrap(true);
      if (res.project) renderDrawerTasksOnly(res.project);
    } catch (ex) {
      toast(ex.message);
    }
  });

  $('drawerTaskList').addEventListener('click', async (e) => {
    const del = e.target.closest('[data-del-task]');
    if (!del) return;
    try {
      await api(`api/tasks/${encodeURIComponent(del.dataset.delTask)}`, { method: 'DELETE' });
      await loadBootstrap(true);
      const fresh = state.projects.find((p) => p.id === state.activeProjectId);
      if (fresh) renderDrawerTasksOnly(fresh);
      toast('Tugas dihapus');
    } catch (ex) {
      toast(ex.message);
    }
  });

  $('addTaskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.activeProjectId) return;
    const title = $('newTaskTitle').value.trim();
    if (!title) return;
    try {
      const res = await api(`api/projects/${encodeURIComponent(state.activeProjectId)}/tasks`, {
        method: 'POST',
        body: JSON.stringify({ title, due_date: $('newTaskDue').value }),
      });
      $('newTaskTitle').value = '';
      $('newTaskDue').value = '';
      await loadBootstrap(true);
      if (res.project) renderDrawerTasksOnly(res.project);
      toast('Tugas ditambahkan');
    } catch (ex) {
      toast(ex.message);
    }
  });

  $('editPaymentStatus').addEventListener('change', updateFinanceCalc);
  $('editOrderValue').addEventListener('input', updateFinanceCalc);
  $('editPaidAmount').addEventListener('input', updateFinanceCalc);
  $('editProgress').addEventListener('input', () => {
    $('editProgressVal').textContent = $('editProgress').value;
    $('drawerProgressBadge').textContent = `${$('editProgress').value}%`;
  });
  $('editLiveUrl').addEventListener('input', () => syncUrlButton('editLiveUrl', 'openLiveUrl'));
  $('editExtraUrl').addEventListener('input', () => syncUrlButton('editExtraUrl', 'openExtraUrl'));
  $('editRepoUrl').addEventListener('input', () => syncUrlButton('editRepoUrl', 'openRepoUrl'));

  $('markPaidBtn').addEventListener('click', () => {
    $('editPaymentStatus').value = 'lunas';
    $('editPaidAmount').value = $('editOrderValue').value;
    updateFinanceCalc();
  });

  $('editProjectForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pid = $('editId').value;
    if (!pid) return;
    const payload = {
      name: $('editName').value.trim(),
      category: $('editCategory').value.trim() || 'Lainnya',
      client_name: $('editClient').value.trim(),
      owner: $('editOwner').value.trim() || 'Kevin',
      priority: $('editPriority').value,
      deadline: $('editDeadline').value,
      progress: Number($('editProgress').value),
      stage: $('editStage').value.trim(),
      next_step: $('editNextStep').value.trim(),
      payment_status: $('editPaymentStatus').value,
      order_value: Number($('editOrderValue').value) || 0,
      paid_amount: Number($('editPaidAmount').value) || 0,
      live_url: $('editLiveUrl').value.trim(),
      extra_url: $('editExtraUrl').value.trim(),
      repo_url: $('editRepoUrl').value.trim(),
      notes: $('editNotes').value.trim(),
    };
    try {
      const res = await api(`api/projects/${encodeURIComponent(pid)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      await loadBootstrap();
      if (res.project) renderDrawer(res.project);
      toast('Perubahan tersimpan');
    } catch (ex) {
      toast(ex.message);
    }
  });

  $('deleteProjectBtn').addEventListener('click', async () => {
    const pid = $('editId').value;
    if (!pid) return;
    if (!confirm('Hapus proyek ini beserta seluruh checklist tugasnya?')) return;
    try {
      await api(`api/projects/${encodeURIComponent(pid)}`, { method: 'DELETE' });
      closeDrawer();
      await loadBootstrap();
      toast('Proyek dihapus');
    } catch (ex) {
      toast(ex.message);
    }
  });

  // Create new project
  $('createForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const tasks = $('cTasks').value
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const payload = {
      name: $('cName').value.trim(),
      category: $('cCategory').value.trim() || 'Lainnya',
      client_name: $('cClient').value.trim(),
      status: $('cStatus').value,
      priority: $('cPriority').value,
      deadline: $('cDeadline').value,
      payment_status: $('cPaymentStatus').value,
      order_value: Number($('cOrderValue').value) || 0,
      paid_amount: Number($('cPaidAmount').value) || 0,
      next_step: $('cNextStep').value.trim(),
      tasks,
    };
    try {
      await api('api/projects', { method: 'POST', body: JSON.stringify(payload) });
      $('createModal').hidden = true;
      await loadBootstrap();
      toast('Proyek baru ditambahkan');
    } catch (ex) {
      toast(ex.message);
    }
  });

  // Security settings
  $('changePinForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('pinMsg');
    msg.hidden = true;
    const old_pin = $('oldPin').value;
    const new_pin = $('newPin').value;
    const confirm_pin = $('confirmPin').value;
    if (new_pin !== confirm_pin) {
      msg.textContent = 'Konfirmasi PIN baru tidak sama.';
      msg.hidden = false;
      return;
    }
    try {
      const res = await api('api/auth/change-pin', {
        method: 'POST',
        body: JSON.stringify({ old_pin, new_pin }),
      });
      if (res.token) saveToken(res.token);
      $('settingsModal').hidden = true;
      toast('PIN berhasil diperbarui');
    } catch (ex) {
      msg.textContent = ex.message;
      msg.hidden = false;
    }
  });

  $('logoutBtn').addEventListener('click', async () => {
    await api('api/auth/logout', { method: 'POST', body: '{}' }).catch(() => {});
    saveToken('');
    $('settingsModal').hidden = true;
    showLocked();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !$('appShell').hidden) {
      loadBootstrap(true).catch(() => {});
    }
  });

  // Boot
  async function init() {
    applyTheme();
    applyPrivacy();
    try {
      const status = await api('api/auth/status', { method: 'GET' });
      state.pinConfigured = Boolean(status.pin_configured);
      if (status.authenticated) {
        showApp();
        await loadBootstrap();
        connectSSE();
      } else {
        showLocked();
      }
    } catch {
      showLocked('Server dashboard belum merespons.');
    }
  }

  init();
})();
