(function () {
  'use strict';

  const STORAGE_KEY = 'figurinhas-brasileirao-2026-v1';
  const DATA_VERSION = 1;

  // Cada figurinha guarda um contador = quantidade que você tem: 0 = não tem
  // (vazio no álbum), 1 = tem e colou (verde), 2+ = tem + repetidas disponíveis
  // pra troca (âmbar, com o nº de repetidas extras no badge). Um clique soma 1.
  // `tradeLists` são listas nomeadas (uma por amigo/troca) com as figurinhas
  // já separadas e ainda não entregues: { id, name, createdAt, items: { key: {key, label, qty} } }.
  /** @type {{items: Object<string, number>, tradeLists: Object<string, {id:string,name:string,createdAt:number,items:Object<string,{key:string,label:string,qty:number}>}>}} */
  let state = { items: {}, tradeLists: {} };

  // Modo "separando": estado só de interação, não é salvo entre sessões.
  let separationMode = false;

  // ---------- Ícones (SVG inline, estilo Lucide/MIT — sem CDN, funciona offline) ----------

  const ICON_SHAPES = {
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
    chevronsUpDown: '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
    menu: '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    package: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/>',
    folder: '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
    download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
    upload: '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
    stop: '<rect width="18" height="18" x="3" y="3" rx="2"/>',
    trophy: '<path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"/><path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"/><path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"/>',
    search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    camera: '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',
    moon: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
  };

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'icon');
    svg.innerHTML = ICON_SHAPES[name] || '';
    return svg;
  }

  // Botões estáticos do HTML só marcam `data-icon="nome"` — o ícone entra
  // no início do elemento sem precisar duplicar SVG no markup.
  function injectStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      el.prepend(icon(el.dataset.icon));
    });
  }

  // Índice de toda figurinha/card válido no álbum (chave -> {label, teamName}),
  // construído uma vez a partir de data.js — usado pra validar o que foi
  // colado numa lista de texto, seja número solto (jogador/painel/card) ou
  // código+número (escudo, mascote, Abertura Institucional).
  const ALL_STICKERS = {};
  SECTIONS.forEach((section) => {
    section.teams.forEach((team) => {
      const meta = teamMeta(team);
      teamSlots(team, meta).forEach((slot) => {
        const { key, label, isShield } = stickerId(team, slot);
        ALL_STICKERS[key] = { label, teamName: team.name, isShield };
      });
    });
  });

  // Só valida FORMATO (contagens inteiras > 0, listas bem formadas), não se a
  // chave existe no álbum: se um dia o data.js renomear uma chave, o dado
  // antigo fica guardado em vez de ser descartado em silêncio.
  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object' || !raw.items || typeof raw.items !== 'object' || Array.isArray(raw.items)) {
      throw new Error('Formato inesperado');
    }
    const items = {};
    Object.keys(raw.items).forEach((key) => {
      const n = raw.items[key];
      if (Number.isInteger(n) && n > 0 && n < 1000) items[key] = n;
    });
    const tradeLists = {};
    const rawLists = raw.tradeLists && typeof raw.tradeLists === 'object' ? raw.tradeLists : {};
    Object.keys(rawLists).forEach((id) => {
      const l = rawLists[id];
      if (!l || typeof l !== 'object' || typeof l.name !== 'string' || !l.items || typeof l.items !== 'object') return;
      const listItems = {};
      Object.keys(l.items).forEach((key) => {
        const it = l.items[key];
        if (it && Number.isInteger(it.qty) && it.qty > 0 && it.qty < 1000) {
          listItems[key] = { key, label: typeof it.label === 'string' ? it.label : key, qty: it.qty };
        }
      });
      tradeLists[id] = { id, name: l.name, createdAt: Number.isFinite(l.createdAt) ? l.createdAt : 0, items: listItems };
    });
    return { items, tradeLists };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const clean = sanitizeState(JSON.parse(raw));
        state.items = clean.items;
        state.tradeLists = clean.tradeLists;
      }
    } catch (e) {
      console.warn('Falha ao carregar dados salvos, iniciando do zero.', e);
    }
  }

  function save() {
    state.version = DATA_VERSION;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Falha ao salvar no navegador.', e);
      showToast('Não consegui salvar (armazenamento cheio ou bloqueado).');
    }
  }

  function teamMeta(team) {
    if (team.playerStart !== undefined) {
      const n = team.playerCount || PLAYERS_PER_TEAM;
      return { stickerCount: n + (team.shieldNumber !== undefined ? 1 : 0) };
    }
    return { stickerCount: team.stickerCount || DEFAULT_STICKER_COUNT };
  }

  // ---------- Identidade de cada figurinha (chave de armazenamento + rótulo) ----------

  // `slot` percorre as células de um time/seção: 'shield' é o escudo holo-
  // gráfico do time (prefixo próprio "E", numeração cruzando as duas séries);
  // números 1..N são a numeração global contínua sem prefixo de quem tem
  // `playerStart`; os demais times usam 1..stickerCount no esquema
  // código+número (ex: CB2, MAS7).
  function teamSlots(team, meta) {
    if (team.playerStart !== undefined) {
      const n = team.playerCount || PLAYERS_PER_TEAM;
      const slots = [];
      if (team.shieldNumber !== undefined) slots.push('shield');
      for (let i = 1; i <= n; i++) slots.push(i);
      return slots;
    }
    const slots = [];
    for (let n = 1; n <= meta.stickerCount; n++) slots.push(n);
    return slots;
  }

  function stickerId(team, slot) {
    if (slot === 'shield') {
      const label = 'E' + team.shieldNumber;
      return { key: label, label, isShield: true };
    }
    if (team.playerStart !== undefined) {
      // `numberPrefix`, quando presente, prefixa a numeração contínua (ex:
      // "CB3") em vez de deixá-la solta — usado quando várias seções dividem
      // a MESMA contagem corrida sem reiniciar (ex: Abertura+São Eles!+
      // Jogão+Homens-Gol, todos sob "CB").
      const num = team.playerStart + slot - 1;
      const label = (team.numberPrefix || '') + num;
      return { key: label, label, isShield: false };
    }
    const num = team.padWidth ? String(slot).padStart(team.padWidth, '0') : slot;
    const label = team.code + num;
    // `keyNamespace` mantém a CHAVE de armazenamento única quando o prefixo
    // visível coincide com o de outra coisa (ex: cards "Estrela" usam "E",
    // igual ao prefixo do escudo — o rótulo mostrado continua limpo, só a
    // chave interna leva o namespace pra não colidir).
    const key = (team.keyNamespace ? team.keyNamespace + ':' : '') + label;
    return { key, label, isShield: slot === 1 && team.shield !== false };
  }

  function getCount(key) {
    return state.items[key] || 0;
  }

  function setCount(key, count) {
    if (count <= 0) {
      delete state.items[key];
    } else {
      state.items[key] = count;
    }
    reconcileAllocations(key);
    save();
  }

  // Repetidas disponíveis pra separar = contagem - 1 (a primeira fica no álbum).
  function availableDupes(key) {
    return Math.max(0, getCount(key) - 1) - allocatedQty(key);
  }

  // Se a contagem caiu abaixo do que estava separado, tira o excesso das
  // listas mais recentes — senão sobra "separada" que não existe mais.
  function reconcileAllocations(key) {
    let excess = -availableDupes(key);
    if (excess <= 0) return;
    listArray().reverse().forEach((list) => {
      const entry = list.items[key];
      if (!entry || excess <= 0) return;
      const cut = Math.min(entry.qty, excess);
      excess -= cut;
      if (entry.qty - cut <= 0) delete list.items[key];
      else entry.qty -= cut;
    });
  }

  function addOne(key) {
    setCount(key, getCount(key) + 1);
  }

  function removeOne(key) {
    setCount(key, Math.max(0, getCount(key) - 1));
  }

  // ---------- Trade lists (listas nomeadas de separadas) ----------

  function listArray() {
    return Object.values(state.tradeLists).sort((a, b) => a.createdAt - b.createdAt);
  }

  function findListByName(name) {
    const norm = name.trim().toLowerCase();
    return listArray().find((l) => l.name.trim().toLowerCase() === norm);
  }

  function generateId() {
    return 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function getOrCreateList(name) {
    const trimmed = name.trim() || `Lista ${listArray().length + 1}`;
    const existing = findListByName(trimmed);
    if (existing) return existing;
    const list = { id: generateId(), name: trimmed, createdAt: Date.now(), items: {} };
    state.tradeLists[list.id] = list;
    save();
    return list;
  }

  function allocatedQty(key) {
    let sum = 0;
    Object.values(state.tradeLists).forEach((l) => {
      if (l.items[key]) sum += l.items[key].qty;
    });
    return sum;
  }

  function addAllocation(listId, key, label, delta) {
    const list = state.tradeLists[listId];
    if (!list) return false;
    if (delta > 0 && availableDupes(key) < delta) return false;
    const current = list.items[key] ? list.items[key].qty : 0;
    const next = current + delta;
    if (next <= 0) {
      delete list.items[key];
    } else {
      list.items[key] = { key, label: label || (list.items[key] && list.items[key].label) || key, qty: next };
    }
    save();
    return true;
  }

  function deliverItem(listId, key) {
    const list = state.tradeLists[listId];
    if (!list || !list.items[key]) return;
    const entry = list.items[key];
    // Remove da lista antes de baixar a contagem, senão a reconciliação
    // poderia cortar a separação de outra lista em vez desta.
    delete list.items[key];
    setCount(key, Math.max(0, getCount(key) - entry.qty));
  }

  function deliverList(listId) {
    const list = state.tradeLists[listId];
    if (!list) return;
    Object.keys(list.items).forEach((key) => deliverItem(listId, key));
  }

  function deleteList(listId) {
    delete state.tradeLists[listId];
    save();
  }

  // Lista "ativa": enquanto definida, separar (no grid ou na tela de colar
  // lista) sempre soma direto nela, sem perguntar de novo a cada clique.
  let activeListId = null;

  function activeList() {
    return activeListId ? state.tradeLists[activeListId] : null;
  }

  const NO_FREE_DUPES_MSG = 'Todas as repetidas dessa já estão separadas.';

  function separateOneClick(key, label, teamName, onDone) {
    if (activeList()) {
      if (!addAllocation(activeListId, key, label, 1)) showToast(NO_FREE_DUPES_MSG);
      afterChange([key]);
      if (onDone) onDone();
      return;
    }
    openListPicker(`Separar ${label}${teamName ? ' (' + teamName + ')' : ''} pra qual lista?`, (listId) => {
      activeListId = listId;
      if (!addAllocation(listId, key, label, 1)) showToast(NO_FREE_DUPES_MSG);
      afterChange([key]);
      renderSeparationBanner();
      if (onDone) onDone();
    });
  }

  function unseparateOneClick(key) {
    if (!activeList()) return;
    addAllocation(activeListId, key, null, -1);
    afterChange([key]);
  }

  // Usado na tela de "Colar lista": sempre pergunta pra qual lista, mesmo
  // que já exista uma lista ativa do "Modo separando" — separar a partir de
  // uma lista colada é uma ação independente, não deve herdar a lista ativa
  // silenciosamente.
  function separateOneViaPicker(key, label, teamName, onDone) {
    openListPicker(`Separar ${label}${teamName ? ' (' + teamName + ')' : ''} pra qual lista?`, (listId) => {
      if (!addAllocation(listId, key, label, 1)) showToast(NO_FREE_DUPES_MSG);
      activeListId = listId;
      afterChange([key]);
      if (onDone) onDone();
    });
  }

  // ---------- Rendering ----------

  // Cards vêm nos envelopes mas não se colam no álbum — contam à parte no
  // progresso, junto com figurinhas nas métricas de repetidas/separadas
  // (que servem pra troca dos dois tipos de colecionável).
  const CARDS_TITLE = 'Cards';

  function computeSummary() {
    let ownedCodes = 0, totalCodes = 0, ownedCards = 0, totalCards = 0, dupeCodes = 0, dupeUnits = 0;
    const separatedKeys = new Set();
    listArray().forEach((l) => Object.keys(l.items).forEach((k) => separatedKeys.add(k)));
    SECTIONS.forEach((section) => {
      const isCards = section.title === CARDS_TITLE;
      section.teams.forEach((team) => {
        const meta = teamMeta(team);
        teamSlots(team, meta).forEach((slot) => {
          if (isCards) totalCards++; else totalCodes++;
          const { key } = stickerId(team, slot);
          const count = getCount(key);
          if (count > 0) { if (isCards) ownedCards++; else ownedCodes++; }
          if (count > 1) {
            dupeCodes++;
            dupeUnits += count - 1;
          }
        });
      });
    });
    return { ownedCodes, totalCodes, ownedCards, totalCards, dupeCodes, dupeUnits, separated: separatedKeys.size };
  }

  // Progresso do topo (álbum + cards), à direita do título. Os números dão um
  // "pulinho" leve quando mudam; a barra anima por transição de CSS.
  function setHeaderProgress(textId, fillId, owned, total) {
    const pct = total ? Math.round((100 * owned) / total) : 0;
    const text = document.getElementById(textId);
    const value = `${owned}/${total}`;
    if (text.textContent !== value) {
      const hadValue = text.textContent !== '';
      text.textContent = value;
      text.title = `${pct}%`;
      if (hadValue) {
        text.classList.remove('bump');
        void text.offsetWidth; // reinicia a animação
        text.classList.add('bump');
      }
    }
    // mínimo de 2% quando há alguma coisa, pra barra não parecer vazia
    document.getElementById(fillId).style.width = (owned > 0 ? Math.max(pct, 2) : 0) + '%';
  }

  function renderHeaderProgress() {
    const s = computeSummary();
    setHeaderProgress('albumProgressText', 'albumProgressFill', s.ownedCodes, s.totalCodes);
    setHeaderProgress('cardsProgressText', 'cardsProgressFill', s.ownedCards, s.totalCards);
  }

  // Estatísticas completas (repetidas/separadas) ficam no menu lateral.
  function renderDrawerStats() {
    const s = computeSummary();
    const albumPct = s.totalCodes ? Math.round((100 * s.ownedCodes) / s.totalCodes) : 0;
    const cardsPct = s.totalCards ? Math.round((100 * s.ownedCards) / s.totalCards) : 0;
    document.getElementById('drawerStats').innerHTML = `
      <div class="stat-row"><span>Álbum</span><b>${s.ownedCodes}/${s.totalCodes}</b><span class="stat-pct">${albumPct}%</span></div>
      <div class="stat-row"><span>Cards</span><b>${s.ownedCards}/${s.totalCards}</b><span class="stat-pct">${cardsPct}%</span></div>
      <div class="stat-row"><span>Repetidas</span><b>${s.dupeCodes}</b><span class="stat-pct">${s.dupeUnits} figurinha(s)</span></div>
      <div class="stat-row"><span>Separadas p/ troca</span><b>${s.separated}</b></div>
    `;
  }

  const LONG_PRESS_MS = 450;

  // chave -> <div class="sticker"> do DOM atual. Permite atualizar só a célula
  // tocada (e a barra do time) em vez de reconstruir o álbum inteiro a cada toque.
  const cellsByKey = new Map();

  function stickerCell(team, slot) {
    const { key, label, isShield } = stickerId(team, slot);
    const div = document.createElement('div');
    div.className = 'sticker' + (isShield ? ' sticker-shield' : '');
    div.dataset.key = key;
    div.dataset.label = label.toLowerCase();
    div.setAttribute('role', 'button');
    div.tabIndex = -1; // roving tabindex: só uma célula por time entra na ordem do Tab
    paintSticker(div);
    cellsByKey.set(key, div);
    return div;
  }

  // (Re)pinta uma célula a partir do estado atual. Os eventos ficam delegados
  // em #groups (ver initStickerEvents), então a célula não guarda listeners.
  function paintSticker(cell) {
    const key = cell.dataset.key;
    const meta = ALL_STICKERS[key];
    const count = getCount(key);
    const allocated = allocatedQty(key);
    const isOwned = count > 0;
    const isDupe = count > 1;
    cell.classList.toggle('st-0', !isOwned);
    cell.classList.toggle('st-1', count === 1);
    cell.classList.toggle('st-2', isDupe);
    cell.classList.toggle('separated', allocated > 0);

    // No modo separando, só as repetidas usam o toque pra separar/tirar da
    // lista ativa — figurinhas sem repetida continuam somando/removendo
    // normal, senão não dava pra tirar uma marcação errada de volta a zero
    // enquanto o modo estivesse ligado.
    const separateHere = separationMode && isDupe;
    cell.title = separateHere
      ? `${meta.label} — clique: separar (+1 na lista ativa) · segurar, shift+clique ou botão direito: tirar (-1)`
      : `${meta.label}${meta.isShield ? ' — escudo do time' : ''} — ${isDupe ? 'Tenho repetida' : (isOwned ? 'Tenho' : 'Não tenho')}\nClique: marcar/somar · Segurar, Shift+clique ou botão direito: remover`;

    cell.setAttribute('aria-label', `${meta.label}${meta.isShield ? ', escudo' : ''}: ${isDupe ? `tenho, ${count - 1} repetida(s)` : (isOwned ? 'tenho' : 'não tenho')}${allocated > 0 ? `, ${allocated} separada(s)` : ''}`);
    cell.textContent = meta.label;
    if (isDupe) {
      const extraBadge = document.createElement('span');
      extraBadge.className = 'extra-badge';
      extraBadge.textContent = count - 1;
      extraBadge.title = `${count - 1} repetida(s)`;
      cell.appendChild(extraBadge);
    }
    if (allocated > 0) {
      const badge = document.createElement('span');
      badge.className = 'sep-badge';
      badge.textContent = allocated;
      badge.title = `${allocated} separada(s)`;
      cell.appendChild(badge);
    }
  }

  // Depois de mudar contagens/separações de algumas chaves: atualiza só o que
  // foi afetado (célula, barra do time, filtro ativo, progresso do topo).
  function afterChange(keys) {
    const cards = new Set();
    keys.forEach((key) => {
      const cell = cellsByKey.get(key);
      if (!cell) return;
      paintSticker(cell);
      cards.add(cell.closest('.team-card'));
    });
    const f = filterState();
    cards.forEach((card) => {
      updateTeamBar(card);
      if (f.active) {
        applyFilterToCard(card, f);
        updateBlock(card.closest('.group-block'), f);
      }
    });
    if (f.active) refreshFilterUi(f);
    renderHeaderProgress();
    renderDrawerStats();
  }

  function tapSticker(key, shift) {
    const meta = ALL_STICKERS[key];
    if (!meta) return;
    if (separationMode && getCount(key) > 1) {
      if (shift) unseparateOneClick(key);
      else separateOneClick(key, meta.label, meta.teamName);
      return;
    }
    if (shift) removeOne(key);
    else {
      addOne(key);
      if (navigator.vibrate) navigator.vibrate(8);
    }
    afterChange([key]);
  }

  function untapSticker(key) {
    if (!ALL_STICKERS[key]) return;
    if (separationMode && getCount(key) > 1) {
      unseparateOneClick(key);
      return;
    }
    removeOne(key);
    afterChange([key]);
  }

  // Um único conjunto de listeners em #groups atende todas as células.
  // No toque não existe Shift nem botão direito confiável (iOS não dispara
  // `contextmenu`), então segurar o dedo faz o papel de "remover"; o `click`
  // que vem ao soltar é descartado via `longPressed`.
  function initStickerEvents() {
    const groups = document.getElementById('groups');
    let press = null;
    let longPressed = false;
    let touching = false;

    function cancelPress() {
      if (press) clearTimeout(press.timer);
      press = null;
    }
    function cellOf(ev) {
      return ev.target.closest ? ev.target.closest('.sticker') : null;
    }

    groups.addEventListener('pointerdown', (ev) => {
      const cell = cellOf(ev);
      if (!cell) return;
      touching = ev.pointerType !== 'mouse';
      if (!touching) return;
      longPressed = false;
      cancelPress();
      const key = cell.dataset.key;
      press = {
        x: ev.clientX,
        y: ev.clientY,
        timer: setTimeout(() => {
          press = null;
          longPressed = true;
          if (navigator.vibrate) navigator.vibrate(15);
          untapSticker(key);
        }, LONG_PRESS_MS),
      };
    });
    groups.addEventListener('pointermove', (ev) => {
      if (press && Math.hypot(ev.clientX - press.x, ev.clientY - press.y) > 10) cancelPress();
    });
    ['pointerup', 'pointercancel'].forEach((type) => groups.addEventListener(type, cancelPress));

    groups.addEventListener('click', (ev) => {
      const cell = cellOf(ev);
      if (!cell) return;
      if (longPressed) {
        longPressed = false;
        return;
      }
      tapSticker(cell.dataset.key, ev.shiftKey);
    });
    // Teclado: Enter/Espaço marca, Backspace/Delete tira, setas navegam na grade.
    groups.addEventListener('focusin', (ev) => {
      const cell = cellOf(ev);
      if (!cell) return;
      Array.from(cell.parentElement.children).forEach((c) => { c.tabIndex = c === cell ? 0 : -1; });
    });
    groups.addEventListener('keydown', (ev) => {
      const cell = cellOf(ev);
      if (!cell) return;
      const key = cell.dataset.key;
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        tapSticker(key, false);
      } else if (ev.key === 'Backspace' || ev.key === 'Delete') {
        ev.preventDefault();
        untapSticker(key);
      } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) {
        ev.preventDefault();
        const cells = Array.from(cell.parentElement.children).filter((c) => !c.classList.contains('cell-hidden'));
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -5, ArrowDown: 5 }[ev.key];
        const target = cells[cells.indexOf(cell) + step];
        if (target) target.focus();
      }
    });
    groups.addEventListener('contextmenu', (ev) => {
      const cell = cellOf(ev);
      if (!cell) return;
      ev.preventDefault();
      // No toque o menu de contexto nativo é só o "eco" do long-press, que já
      // foi tratado acima — não remover duas vezes.
      if (touching) return;
      untapSticker(cell.dataset.key);
    });
  }

  function teamProgress(team, meta) {
    let owned = 0, dupe = 0, separated = 0;
    teamSlots(team, meta).forEach((slot) => {
      const { key } = stickerId(team, slot);
      const count = getCount(key);
      if (count > 0) owned++;
      if (count > 1) dupe++;
      if (allocatedQty(key) > 0) separated++;
    });
    return { owned, dupe, separated };
  }

  // Escudo do time: se houver imagem em CRESTS (data.js), usa ela; senão um
  // escudo em SVG nas cores do time, com o código dentro.
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function crestEl(team) {
    const wrap = document.createElement('span');
    wrap.className = 'team-crest';
    const src = typeof CRESTS !== 'undefined' ? CRESTS[team.code] : null;
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      wrap.appendChild(img);
      return wrap;
    }
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 34 40');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M17 1.5 31.5 6v13.5c0 9.2-6.3 15.3-14.5 19-8.2-3.7-14.5-9.8-14.5-19V6z');
    path.setAttribute('fill', team.color);
    path.setAttribute('stroke', 'rgba(255,255,255,0.55)');
    path.setAttribute('stroke-width', '1.6');
    path.setAttribute('stroke-linejoin', 'round');
    const text = document.createElementNS(SVG_NS, 'text');
    text.setAttribute('x', '17');
    text.setAttribute('y', '24');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('class', 'crest-code');
    text.textContent = team.code;
    svg.append(path, text);
    wrap.appendChild(svg);
    return wrap;
  }

  // Times já "vistos" numa troca: recolhidos pelo botão do cabeçalho (nome e
  // escudo não recolhem, pra não recolher sem querer). Fica salvo no aparelho.
  const COLLAPSED_TEAMS_KEY = 'figurinhas-brasileirao-2026-teams-collapsed';
  const collapsedTeams = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(COLLAPSED_TEAMS_KEY) || '[]');
    if (Array.isArray(saved)) saved.forEach((c) => collapsedTeams.add(String(c)));
  } catch (e) { /* segue sem preferências salvas */ }

  function saveCollapsedTeams() {
    try {
      localStorage.setItem(COLLAPSED_TEAMS_KEY, JSON.stringify(Array.from(collapsedTeams)));
    } catch (e) { /* segue sem salvar */ }
  }

  function setTeamCollapsedUi(card, collapsed) {
    card.classList.toggle('collapsed', collapsed);
    const btn = card.querySelector('.collapse-btn');
    btn.setAttribute('aria-expanded', String(!collapsed));
    btn.setAttribute('aria-label', (collapsed ? 'Expandir ' : 'Recolher ') + card._team.name);
    btn.title = collapsed ? 'Expandir time' : 'Marcar como visto (recolher)';
  }

  function toggleTeamCollapsed(card) {
    const code = card._team.code;
    const collapsed = !collapsedTeams.has(code);
    if (collapsed) collapsedTeams.add(code);
    else collapsedTeams.delete(code);
    saveCollapsedTeams();
    setTeamCollapsedUi(card, collapsed);
  }

  function expandAllTeams() {
    collapsedTeams.clear();
    saveCollapsedTeams();
    document.querySelectorAll('.team-card.collapsed').forEach((card) => setTeamCollapsedUi(card, false));
    showToast('Todos os times expandidos.');
  }

  function updateTeamBar(card) {
    const team = card._team;
    const meta = teamMeta(team);
    const progress = teamProgress(team, meta);
    card.querySelector('.progress-fill-owned').style.width = (100 * (progress.owned - progress.separated) / meta.stickerCount) + '%';
    card.querySelector('.progress-fill-sep').style.width = (100 * progress.separated / meta.stickerCount) + '%';
    const count = card.querySelector('.team-code');
    count.textContent = `${progress.owned}/${meta.stickerCount}`;
    card.classList.toggle('complete', progress.owned === meta.stickerCount);
  }

  function teamCard(team) {
    const meta = teamMeta(team);
    const card = document.createElement('div');
    card.className = 'team-card';
    card.id = teamId(team);
    card._team = team;
    card.dataset.search = (team.name + ' ' + team.code).toLowerCase();

    const header = document.createElement('div');
    header.className = 'team-header';

    const badge = crestEl(team);

    const name = document.createElement('span');
    name.className = 'team-name';
    name.textContent = team.name;

    const code = document.createElement('span');
    code.className = 'team-code';
    code.title = team.code;

    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.appendChild(icon('copy'));
    copyBtn.title = 'Copiar repetidas desse time';
    copyBtn.setAttribute('aria-label', 'Copiar repetidas de ' + team.name);
    copyBtn.addEventListener('click', () => copyDupesForTeams([team]));

    const collapseBtn = document.createElement('button');
    collapseBtn.className = 'collapse-btn';
    collapseBtn.appendChild(icon('chevronDown'));
    collapseBtn.addEventListener('click', () => toggleTeamCollapsed(card));

    header.append(badge, name, code, copyBtn, collapseBtn);
    card.appendChild(header);

    const bar = document.createElement('div');
    bar.className = 'progress-bar';
    const ownedFill = document.createElement('div');
    ownedFill.className = 'progress-fill-owned';
    const sepFill = document.createElement('div');
    sepFill.className = 'progress-fill-sep';
    bar.append(ownedFill, sepFill);
    card.appendChild(bar);
    updateTeamBar(card);

    const grid = document.createElement('div');
    grid.className = 'sticker-grid';
    teamSlots(team, meta).forEach((slot) => grid.appendChild(stickerCell(team, slot)));
    if (grid.firstElementChild) grid.firstElementChild.tabIndex = 0;
    card.appendChild(grid);
    setTeamCollapsedUi(card, collapsedTeams.has(team.code));

    return card;
  }

  function sectionId(section) {
    return 'section-' + section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  function teamId(team) {
    return 'team-' + team.code;
  }

  // Barra de navegação rápida entre seções — em telas pequenas, rolar até o
  // fim de 51 grupos de times pra achar "Cards" é ruim; os chips resolvem.
  function renderSectionNav() {
    const nav = document.getElementById('sectionNav');
    nav.innerHTML = '';
    SECTIONS.forEach((section) => {
      const btn = document.createElement('button');
      btn.className = 'section-chip';
      btn.textContent = section.title;
      btn.addEventListener('click', () => {
        expandSection(section.title);
        document.getElementById(sectionId(section)).scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      nav.appendChild(btn);
    });
  }

  // Seletor no menu lateral pra pular direto pra um time específico, sem
  // precisar rolar ou saber em qual seção ele está.
  function renderTeamJump() {
    const select = document.getElementById('teamJumpSelect');
    SECTIONS.forEach((section) => {
      const group = document.createElement('optgroup');
      group.label = section.title;
      section.teams.forEach((team) => {
        const opt = document.createElement('option');
        opt.value = team.code;
        opt.textContent = team.name;
        group.appendChild(opt);
      });
      select.appendChild(group);
    });
    select.addEventListener('change', () => {
      const code = select.value;
      select.value = '';
      if (!code) return;
      let targetSection = null, targetTeam = null;
      SECTIONS.forEach((section) => {
        const found = section.teams.find((t) => t.code === code);
        if (found) { targetSection = section; targetTeam = found; }
      });
      if (!targetTeam) return;
      expandSection(targetSection.title);
      closeDrawer();
      requestAnimationFrame(() => {
        const el = document.getElementById(teamId(targetTeam));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ---------- Seções recolhíveis ----------

  const collapsedSections = new Set();

  function expandSection(title) {
    if (collapsedSections.delete(title)) renderGroups();
  }

  function toggleSection(title) {
    if (collapsedSections.has(title)) collapsedSections.delete(title);
    else collapsedSections.add(title);
    renderGroups();
    // renderGroups recria o cabeçalho: devolve o foco de teclado pra ele.
    const again = Array.from(document.querySelectorAll('.group-block')).find((b) => b.dataset.title === title);
    if (again && document.activeElement === document.body) again.querySelector('.group-title').focus();
  }

  function renderGroups() {
    const container = document.getElementById('groups');
    container.innerHTML = '';
    cellsByKey.clear();
    SECTIONS.forEach((section) => {
      const isCollapsed = collapsedSections.has(section.title);
      const block = document.createElement('section');
      block.className = 'group-block' + (isCollapsed ? ' collapsed' : '');
      block.id = sectionId(section);
      block.dataset.title = section.title;

      const h2 = document.createElement('h2');
      h2.className = 'group-title';
      const titleText = document.createElement('span');
      titleText.className = 'group-title-text';
      titleText.textContent = section.title;
      const count = document.createElement('span');
      count.className = 'group-count';
      count.textContent = section.teams.length;
      const chevron = icon('chevronDown');
      chevron.classList.add('group-chevron');
      h2.append(titleText, count, chevron);
      h2.setAttribute('role', 'button');
      h2.tabIndex = 0;
      h2.addEventListener('click', () => toggleSection(section.title));
      h2.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggleSection(section.title);
        }
      });
      block.appendChild(h2);

      const grid = document.createElement('div');
      grid.className = 'group-grid';
      section.teams.forEach((team) => grid.appendChild(teamCard(team)));
      block.appendChild(grid);

      container.appendChild(block);
    });
    applyFilter();
  }

  function renderAll() {
    renderGroups();
    renderHeaderProgress();
    renderDrawerStats();
  }

  // ---------- Busca e filtros ----------

  // `viewMode` esconde as figurinhas que não interessam pra troca: só as que
  // faltam, só as repetidas ou só as separadas. A busca casa com o nome/código
  // do time e, se for exatamente o rótulo de uma figurinha ("233", "E5",
  // "CB12"), destaca essa figurinha.
  let viewMode = 'all';

  function filterState() {
    const q = document.getElementById('filterInput').value.trim().toLowerCase();
    return { q, mode: viewMode, active: q !== '' || viewMode !== 'all' };
  }

  function cellPassesMode(key, mode) {
    if (mode === 'missing') return getCount(key) === 0;
    if (mode === 'dupes') return getCount(key) > 1;
    if (mode === 'separated') return allocatedQty(key) > 0;
    return true;
  }

  function applyFilterToCard(card, f) {
    const teamHit = !f.q || card.dataset.search.includes(f.q);
    let labelHit = false;
    let anyCell = false;
    card.querySelectorAll('.sticker').forEach((cell) => {
      const show = cellPassesMode(cell.dataset.key, f.mode);
      const hit = show && !!f.q && cell.dataset.label === f.q;
      cell.classList.toggle('cell-hidden', !show);
      cell.classList.toggle('found', hit);
      if (hit) labelHit = true;
      if (show) anyCell = true;
    });
    card.classList.toggle('hidden-by-filter', !((teamHit || labelHit) && anyCell));
  }

  // Filtrando, as seções recolhidas abrem sozinhas (senão o resultado ficaria
  // escondido); sem filtro voltam ao estado escolhido pelo usuário.
  function updateBlock(block, f) {
    const anyVisible = !!block.querySelector('.team-card:not(.hidden-by-filter)');
    block.style.display = anyVisible ? '' : 'none';
    const collapsed = collapsedSections.has(block.dataset.title) && !f.active;
    block.classList.toggle('collapsed', collapsed);
    block.querySelector('.group-title').setAttribute('aria-expanded', String(!collapsed));
  }

  function refreshFilterUi(f) {
    const anyCard = !!document.querySelector('.team-card:not(.hidden-by-filter)');
    document.getElementById('filterEmpty').classList.toggle('hidden', !f.active || anyCard);
    document.getElementById('searchToggleBtn').classList.toggle('active', f.active);
    // Buscando por texto, times recolhidos abrem pra mostrar o resultado.
    document.getElementById('groups').classList.toggle('is-searching', f.q !== '');
  }

  function applyFilter() {
    const f = filterState();
    document.querySelectorAll('.team-card').forEach((card) => applyFilterToCard(card, f));
    document.querySelectorAll('.group-block').forEach((block) => updateBlock(block, f));
    refreshFilterUi(f);
  }

  let scrollToFoundTimer = null;
  function scheduleScrollToFound() {
    clearTimeout(scrollToFoundTimer);
    scrollToFoundTimer = setTimeout(() => {
      const el = document.querySelector('.sticker.found');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 400);
  }

  function setViewMode(mode) {
    viewMode = mode;
    document.querySelectorAll('#filterChips [data-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode));
    });
    applyFilter();
  }

  // Em telas pequenas a busca fica recolhida atrás de um ícone pra não gastar
  // altura fixa do topo; fechar limpa o filtro (não fica filtro "escondido").
  function setSearchOpen(open) {
    const panel = document.getElementById('searchPanel');
    panel.classList.toggle('open', open);
    document.getElementById('searchToggleBtn').setAttribute('aria-expanded', String(open));
    if (open) {
      document.getElementById('filterInput').focus();
    } else {
      document.getElementById('filterInput').value = '';
      setViewMode('all');
    }
  }

  // ---------- Separation mode ----------

  function toggleSeparationMode() {
    if (separationMode) {
      setSeparationMode(false);
      return;
    }
    openListPicker('Escolher lista pra separar', (listId) => {
      activeListId = listId;
      setSeparationMode(true);
    });
  }

  function setSeparationMode(on) {
    separationMode = on;
    document.getElementById('separationModeBtn').classList.toggle('active', on);
    renderSeparationBanner();
    renderGroups();
  }

  function renderSeparationBanner() {
    const banner = document.getElementById('separationBanner');
    if (!separationMode) {
      banner.classList.add('hidden');
      return;
    }
    banner.classList.remove('hidden');
    banner.innerHTML = '';
    const list = activeList();
    const text = document.createElement('span');
    text.className = 'separation-banner-text';
    text.append(icon('package'), document.createTextNode(
      ` Modo separando ativo — lista: ${list ? list.name : '(nenhuma)'}. Toque numa repetida pra separar, segure pra tirar.`
    ));

    const switchBtn = document.createElement('button');
    switchBtn.className = 'btn btn-tiny';
    switchBtn.append(icon('shuffle'), document.createTextNode(' Trocar lista'));
    switchBtn.addEventListener('click', () => {
      openListPicker('Trocar pra qual lista?', (listId) => {
        activeListId = listId;
        renderSeparationBanner();
      });
    });

    const stopBtn = document.createElement('button');
    stopBtn.className = 'btn btn-tiny';
    stopBtn.append(icon('stop'), document.createTextNode(' Parar'));
    stopBtn.addEventListener('click', () => setSeparationMode(false));

    banner.append(text, switchBtn, stopBtn);
  }

  // ---------- List picker (escolher/criar lista ao separar) ----------

  let listPickerConfirm = null;

  function openListPicker(title, onConfirm) {
    rememberFocus();
    listPickerConfirm = onConfirm;
    document.getElementById('listPickerTitle').textContent = title;
    const existingEl = document.getElementById('listPickerExisting');
    existingEl.innerHTML = '';
    listArray().forEach((list) => {
      const btn = document.createElement('button');
      btn.className = 'btn list-picker-item';
      const count = Object.keys(list.items).length;
      btn.textContent = `${list.name} (${count} item${count === 1 ? '' : 's'})`;
      btn.addEventListener('click', () => {
        listPickerConfirm(list.id);
        closeListPicker();
      });
      existingEl.appendChild(btn);
    });
    document.getElementById('listPickerNewName').value = '';
    document.getElementById('listPickerOverlay').classList.remove('hidden');
    syncHistory();
    document.getElementById('listPickerNewName').focus();
  }

  function closeListPicker() {
    document.getElementById('listPickerOverlay').classList.add('hidden');
    listPickerConfirm = null;
    syncHistory();
  }

  function confirmNewListFromPicker() {
    const nameInput = document.getElementById('listPickerNewName');
    if (!nameInput.value.trim() || !listPickerConfirm) return;
    const list = getOrCreateList(nameInput.value);
    listPickerConfirm(list.id);
    closeListPicker();
  }

  // ---------- Minhas listas ----------

  function renderMyLists() {
    const content = document.getElementById('myListsContent');
    content.innerHTML = '';
    const lists = listArray();
    if (lists.length === 0) {
      content.innerHTML = '<p class="hint">Nenhuma lista ainda. Ative o "Modo separando" e clique numa repetida, ou separe direto pela tela de "Colar lista".</p>';
      return;
    }
    lists.forEach((list) => {
      const block = document.createElement('div');
      block.className = 'trade-list-block';

      const header = document.createElement('div');
      header.className = 'trade-list-header';
      const title = document.createElement('h3');
      const itemCount = Object.keys(list.items).length;
      title.textContent = `${list.name} — ${itemCount} pendente${itemCount === 1 ? '' : 's'}`;

      const copyBtn = document.createElement('button');
      copyBtn.className = 'btn';
      copyBtn.append(icon('copy'), document.createTextNode(' Copiar'));
      copyBtn.addEventListener('click', () => copyTradeList(list));

      const deliverAllBtn = document.createElement('button');
      deliverAllBtn.className = 'btn btn-owned';
      deliverAllBtn.append(icon('check'), document.createTextNode(' Marcar tudo como entregue'));
      deliverAllBtn.disabled = itemCount === 0;
      deliverAllBtn.addEventListener('click', () => {
        withUndo(`Lista "${list.name}" entregue!`, () => {
          deliverList(list.id);
          renderAll();
          renderMyLists();
        });
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn';
      deleteBtn.append(icon('trash'), document.createTextNode(' Excluir lista'));
      deleteBtn.disabled = itemCount > 0;
      deleteBtn.title = itemCount > 0 ? 'Entregue ou remova os itens antes de excluir' : 'Excluir lista vazia';
      deleteBtn.addEventListener('click', () => {
        deleteList(list.id);
        renderMyLists();
      });

      header.append(title, copyBtn, deliverAllBtn, deleteBtn);
      block.appendChild(header);

      const itemsWrap = document.createElement('div');
      itemsWrap.className = 'trade-list-items';
      Object.keys(list.items).forEach((key) => {
        const entry = list.items[key];
        const row = document.createElement('div');
        row.className = 'trade-list-row';

        const label = document.createElement('span');
        label.className = 'trade-list-label';
        label.textContent = `${entry.label} (x${entry.qty})`;

        const minusBtn = document.createElement('button');
        minusBtn.className = 'step-mini';
        minusBtn.appendChild(icon('minus'));
        minusBtn.title = 'Tirar 1 dessa lista (não entrega, só desmarca)';
        minusBtn.addEventListener('click', () => {
          addAllocation(list.id, entry.key, entry.label, -1);
          renderAll();
          renderMyLists();
        });

        const plusBtn = document.createElement('button');
        plusBtn.className = 'step-mini';
        plusBtn.appendChild(icon('plus'));
        plusBtn.title = 'Separar mais uma dessa figurinha pra essa lista';
        plusBtn.addEventListener('click', () => {
          if (!addAllocation(list.id, entry.key, entry.label, 1)) showToast(NO_FREE_DUPES_MSG);
          renderAll();
          renderMyLists();
        });

        const deliverBtn = document.createElement('button');
        deliverBtn.className = 'btn btn-owned btn-tiny';
        deliverBtn.append(icon('check'), document.createTextNode(' Entregue'));
        deliverBtn.addEventListener('click', () => {
          withUndo(`${entry.label} entregue.`, () => {
            deliverItem(list.id, key);
            renderAll();
            renderMyLists();
          });
        });

        row.append(label, minusBtn, plusBtn, deliverBtn);
        itemsWrap.appendChild(row);
      });
      if (itemCount === 0) {
        itemsWrap.innerHTML = '<p class="hint">Tudo entregue por aqui!</p>';
      }
      block.appendChild(itemsWrap);

      content.appendChild(block);
    });
  }

  function copyTradeList(list) {
    const items = Object.values(list.items);
    if (items.length === 0) {
      showToast('Essa lista não tem itens pendentes.');
      return;
    }
    const text = `${list.name}\n` + items.map((it) => `${it.label}${it.qty > 1 ? ' (x' + it.qty + ')' : ''}`).join(', ');
    copyText(text, 'Lista copiada!');
  }

  function openMyLists() {
    rememberFocus();
    renderMyLists();
    document.getElementById('myListsOverlay').classList.remove('hidden');
    syncHistory();
    document.getElementById('closeMyListsBtn').focus();
  }

  function closeMyLists() {
    document.getElementById('myListsOverlay').classList.add('hidden');
    syncHistory();
  }

  // ---------- Import / verificação ----------

  // Formato 1: códigos colados junto do número, ex. "E5", "M3" ou "CB3 (x1)".
  const TOKEN_RE = /\b([A-Za-z]{1,4})(\d{1,3})\b/g;
  // Formato 2: código (+ nome) seguido de ":" e números soltos, ex. "CB: 2, 3".
  // A lista de números fica na MESMA linha (sem \n): senão engolia os números
  // soltos das linhas seguintes como se fossem do código.
  const LINE_COLON_RE = /\b([A-Za-z]{1,4})\b[^\n:]{0,24}:[ \t]*([\d,; \t]+)/g;
  // Formato 3: números soltos de jogador/painel/card (sem prefixo), separados
  // por vírgula/ponto-e-vírgula/quebra de linha, ex. "45, 102, 233".
  const BARE_NUM_RE = /(?:^|[,;\n])\s*(\d{1,3})\s*(?=[,;\n]|$)/g;

  function codeKnown(code) {
    return !!(ALL_STICKERS[code + '1'] || ALL_STICKERS['card:' + code + '01']);
  }

  // Acha a chave da figurinha pelo que foi escrito. Cards usam prefixo + 2
  // dígitos ("D01", "E05") e a chave interna leva "card:"; "E5" (sem zero) é o
  // escudo. Dentro da seção "Cards" de uma lista compartilhada o card vence.
  function resolveKey(code, digits, preferCard) {
    const n = parseInt(digits, 10);
    const plain = code + n;
    const card = 'card:' + code + String(n).padStart(2, '0');
    const written = digits.length >= 2 && digits[0] === '0';
    const order = preferCard || written ? [card, plain] : [plain, card];
    return order.find((k) => ALL_STICKERS[k]) || plain;
  }

  function parseTokens(text, preferCard) {
    const seen = new Set();
    const tokens = [];

    // Quantidades "233 (x2)" — o que o app escreve ao compartilhar repetidas.
    const qtyByRaw = {};
    text.replace(/([A-Za-z]{0,4}\d{1,3})\s*\(\s*x\s*(\d+)\s*\)/gi, (whole, raw, q) => {
      qtyByRaw[raw.toUpperCase()] = parseInt(q, 10);
      return whole;
    });

    function addToken(key, label, raw) {
      if (seen.has(key)) return;
      seen.add(key);
      const known = ALL_STICKERS[key];
      tokens.push({
        key,
        label: known ? known.label : label,
        exists: !!known,
        teamName: known ? known.teamName : null,
        qty: qtyByRaw[raw.toUpperCase()] || 1,
      });
    }

    function addCodeToken(code, digits) {
      addToken(resolveKey(code, digits, preferCard), code + digits, code + digits);
    }

    function addPlayerToken(digits) {
      addToken(String(parseInt(digits, 10)), String(parseInt(digits, 10)), digits);
    }

    // "(x2)" só indica quantidade; sem tirar, viraria o código "X2".
    let rest = text.replace(/\(\s*x\s*\d+\s*\)/gi, ' ');

    let m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(rest)) !== null) {
      addCodeToken(m[1].toUpperCase(), m[2]);
    }

    LINE_COLON_RE.lastIndex = 0;
    while ((m = LINE_COLON_RE.exec(rest)) !== null) {
      const code = m[1].toUpperCase();
      // só aceita se o código for de figurinha conhecida, pra não confundir
      // palavras curtas do texto com um código.
      if (!codeKnown(code)) continue;
      const nums = m[2].match(/\d{1,3}/g) || [];
      nums.forEach((digits) => addCodeToken(code, digits));
    }

    // Os números já consumidos pelo formato "CB: 2, 3" saem do texto antes do
    // formato de números soltos — senão o "3" também virava jogador nº 3.
    rest = rest.replace(LINE_COLON_RE, (whole, codeRaw) => (codeKnown(codeRaw.toUpperCase()) ? '\n' : whole));

    BARE_NUM_RE.lastIndex = 0;
    while ((m = BARE_NUM_RE.exec(rest)) !== null) {
      addPlayerToken(m[1]);
    }

    return tokens;
  }

  // Lista compartilhada pelo app: seções "REPETIDAS" e "FALTAM" (cada uma com
  // uma subseção "Cards"). Texto sem seção (uma lista simples colada) cai em
  // `other`.
  const SECTION_HEADER_RE = /^[^\p{L}\p{N}]*(repetidas?|faltam|faltantes|cards?)[\s:()\d·—–-]*$/iu;

  function parseShare(text) {
    const groups = { other: [], dupes: [], missing: [] };
    let section = 'other';
    let cards = false;
    let buf = [];
    function flush() {
      if (buf.length) groups[section].push(...parseTokens(buf.join('\n'), cards));
      buf = [];
    }
    text.split(/\r?\n/).forEach((line) => {
      const h = line.match(SECTION_HEADER_RE);
      if (!h) {
        buf.push(line);
        return;
      }
      flush();
      const word = h[1].toLowerCase();
      if (word.startsWith('card')) {
        cards = true;
      } else {
        section = word.startsWith('repet') ? 'dupes' : 'missing';
        cards = false;
      }
    });
    flush();
    const uniq = (list) => {
      const seen = new Set();
      return list.filter((t) => !seen.has(t.key) && seen.add(t.key));
    };
    return { other: uniq(groups.other), dupes: uniq(groups.dupes), missing: uniq(groups.missing) };
  }

  // O que a pessoa procura (lista solta + FALTAM) e o que ela tem de repetida.
  let currentTokens = [];
  let theirDupes = [];
  let parsedShare = null;

  function openImport() {
    rememberFocus();
    document.getElementById('importOverlay').classList.remove('hidden');
    document.getElementById('importStep1').classList.remove('hidden');
    document.getElementById('importStep2').classList.add('hidden');
    syncHistory();
    document.getElementById('importText').focus();
  }

  function closeImport() {
    document.getElementById('importOverlay').classList.add('hidden');
    syncHistory();
  }

  function currentMatches() {
    return currentTokens.filter((t) => t.exists && getCount(t.key) > 1);
  }

  function separateAllMatches() {
    const matches = currentMatches();
    if (matches.length === 0) return;
    // Sempre pergunta a lista aqui, mesmo com uma lista ativa do "Modo
    // separando" — essa ação é independente daquele modo.
    openListPicker('Separar essa lista inteira pra qual lista?', (listId) => {
      let done = 0;
      withUndo(() => (done > 0
        ? `${done} figurinha(s) separada(s) em "${state.tradeLists[listId].name}"`
        : 'Todas essas repetidas já estavam separadas.'), () => {
        matches.forEach((t) => { if (addAllocation(listId, t.key, t.label, 1)) done++; });
        activeListId = listId;
        renderAll();
        renderImportMatches();
      });
    });
  }

  function copyMatches() {
    const matches = currentMatches();
    if (matches.length === 0) return;
    copyText(matches.map((t) => t.label).join(', '), 'Lista do que você tem copiada!');
  }

  function renderImportMatches() {
    const wrap = document.getElementById('importMatches');
    const matchSummary = document.getElementById('importMatchSummary');
    const separateAllBtn = document.getElementById('separateAllBtn');
    const copyMatchesBtn = document.getElementById('copyMatchesBtn');
    wrap.innerHTML = '';

    const matches = currentMatches();

    if (matches.length === 0) {
      matchSummary.textContent = currentTokens.length > 0
        ? 'Você não tem nenhuma dessas como repetida no momento.'
        : '';
      matchSummary.classList.toggle('hidden', currentTokens.length === 0);
      matchSummary.classList.remove('has-matches');
      separateAllBtn.classList.add('hidden');
      copyMatchesBtn.classList.add('hidden');
      return;
    }

    matchSummary.textContent = `Você tem ${matches.length} dessas repetida(s) — dá pra oferecer em troca!`;
    matchSummary.classList.remove('hidden');
    matchSummary.classList.add('has-matches');
    separateAllBtn.classList.remove('hidden');
    copyMatchesBtn.classList.remove('hidden');

    matches.forEach((t) => {
      const count = getCount(t.key);
      const allocated = allocatedQty(t.key);

      const row = document.createElement('div');
      row.className = 'match-row';

      const label = document.createElement('span');
      label.className = 'match-label';
      label.textContent = `${t.label} — ${count - 1} repetida${count - 1 === 1 ? '' : 's'}${allocated > 0 ? `, ${allocated} já separada(s)` : ''}`;

      const sepBtn = document.createElement('button');
      sepBtn.className = 'btn btn-dupe btn-tiny';
      sepBtn.append(icon('package'), document.createTextNode(' Separar'));
      sepBtn.addEventListener('click', () => {
        separateOneViaPicker(t.key, t.label, t.teamName, renderImportMatches);
      });

      row.append(label, sepBtn);
      wrap.appendChild(row);
    });
  }

  function previewRow(t, statusText, isMatch) {
    const row = document.createElement('div');
    row.className = 'preview-row' + (t.exists ? '' : ' unknown') + (isMatch ? ' match' : '');
    const codeEl = document.createElement('span');
    codeEl.className = 'preview-code';
    codeEl.textContent = t.label;
    const statusEl = document.createElement('span');
    statusEl.className = 'preview-status';
    statusEl.textContent = t.exists ? statusText : 'Código não reconhecido no álbum — será ignorado';
    row.append(codeEl, statusEl);
    return row;
  }

  const PREVIEW_LIMIT = 300;

  function analyzeImport() {
    parsedShare = parseShare(document.getElementById('importText').value);
    const seen = new Set();
    currentTokens = [...parsedShare.other, ...parsedShare.missing].filter((t) => !seen.has(t.key) && seen.add(t.key));
    theirDupes = parsedShare.dupes;

    const preview = document.getElementById('importPreview');
    preview.innerHTML = '';

    if (currentTokens.length + theirDupes.length === 0) {
      preview.innerHTML = '<div class="preview-row unknown"><span class="preview-status">Nenhum código reconhecido (ex.: E5, "CB: 2, 3", D01 ou um número solto de jogador) foi encontrado no texto.</span></div>';
    }

    let shown = 0;
    currentTokens.forEach((t) => {
      if (shown++ >= PREVIEW_LIMIT) return;
      const count = t.exists ? getCount(t.key) : 0;
      const isMatch = t.exists && count > 1;
      preview.appendChild(previewRow(t, isMatch
        ? `${t.teamName} — você TEM repetida (${count - 1}x), pode oferecer!`
        : `${t.teamName} — você não tem repetida dessa`, isMatch));
    });
    theirDupes.forEach((t) => {
      if (shown++ >= PREVIEW_LIMIT) return;
      const lacking = t.exists && getCount(t.key) === 0;
      preview.appendChild(previewRow(t, lacking
        ? `${t.teamName} — ele tem repetida${t.qty > 1 ? ' (' + t.qty + 'x)' : ''} e você NÃO tem, dá pra pedir!`
        : `${t.teamName} — ele tem repetida, você já tem`, lacking));
    });
    if (shown > PREVIEW_LIMIT) {
      const more = document.createElement('div');
      more.className = 'preview-row';
      more.innerHTML = '<span class="preview-status"></span>';
      more.firstChild.textContent = `… e mais ${shown - PREVIEW_LIMIT} (a lista completa é usada normalmente)`;
      preview.appendChild(more);
    }

    // Lista solta = "isso eu tenho" (pode marcar). Lista compartilhada com
    // seções = a pessoa diz o que FALTA e o que sobra, então marcar tudo como
    // "tenho" não faz sentido; se for a minha própria lista, dá pra restaurar.
    const hasSections = parsedShare.missing.length > 0 || parsedShare.dupes.length > 0;
    document.getElementById('applyDupeBtn').classList.toggle('hidden', hasSections);
    document.getElementById('restoreBtn').classList.toggle('hidden', parsedShare.missing.length === 0);

    renderImportMatches();
    renderImportNeeds();

    document.getElementById('importStep1').classList.add('hidden');
    document.getElementById('importStep2').classList.remove('hidden');
  }

  function currentNeeds() {
    return theirDupes.filter((t) => t.exists && getCount(t.key) === 0);
  }

  function renderImportNeeds() {
    const block = document.getElementById('importNeedsBlock');
    const wrap = document.getElementById('importNeeds');
    const summary = document.getElementById('importNeedsSummary');
    wrap.innerHTML = '';
    block.classList.toggle('hidden', theirDupes.length === 0);
    if (theirDupes.length === 0) return;
    const needs = currentNeeds();
    summary.textContent = needs.length > 0
      ? `Ele tem ${needs.length} que você ainda não tem — dá pra pedir!`
      : 'Você já tem todas as repetidas dele.';
    summary.classList.toggle('has-matches', needs.length > 0);
    document.getElementById('applyNeedsBtn').classList.toggle('hidden', needs.length === 0);
    needs.forEach((t) => {
      const row = document.createElement('div');
      row.className = 'match-row';
      const label = document.createElement('span');
      label.className = 'match-label';
      label.textContent = `${t.label} — ${t.teamName}${t.qty > 1 ? ` (ele tem ${t.qty})` : ''}`;
      row.appendChild(label);
      wrap.appendChild(row);
    });
  }

  function applyNeedsAsOwned() {
    const needs = currentNeeds();
    if (needs.length === 0) return;
    withUndo(`${needs.length} figurinha(s) marcada(s) como recebida(s).`, () => {
      needs.forEach((t) => setCount(t.key, 1));
      renderAll();
    });
    renderImportNeeds();
    renderImportMatches();
  }

  function applyImportAsDupe() {
    // Marca como "tenho" (mínimo 1) sem somar: colar a mesma lista de novo, ou
    // uma que inclua o que já se tem, não pode virar repetida.
    let added = 0, already = 0;
    const fresh = currentTokens.filter((t) => t.exists && getCount(t.key) === 0);
    already = currentTokens.filter((t) => t.exists).length - fresh.length;
    withUndo(already > 0
      ? `${fresh.length} nova(s) marcada(s); ${already} você já tinha.`
      : `${fresh.length} figurinha(s) marcada(s).`, () => {
      fresh.forEach((t) => { setCount(t.key, 1); added++; });
      renderAll();
    });
    closeImport();
  }

  // A lista colada é a MINHA (gerada por "Compartilhar minha lista"): tudo o
  // que não está em FALTAM eu tenho, e REPETIDAS traz as sobras.
  // Completa a coleção com a lista colada (a sua, gerada em "Compartilhar
  // minha lista"), sem apagar nada: cada figurinha fica com a MAIOR contagem
  // entre o aparelho e a lista — mesma regra do "Importar dados".
  function restoreFromShare() {
    if (!parsedShare || parsedShare.missing.length === 0) return;
    const missing = new Set(parsedShare.missing.filter((t) => t.exists).map((t) => t.key));
    const extra = {};
    parsedShare.dupes.forEach((t) => { if (t.exists) extra[t.key] = t.qty; });
    const items = {};
    Object.keys(ALL_STICKERS).forEach((key) => {
      if (!missing.has(key)) items[key] = 1 + (extra[key] || 0);
    });
    const snap = takeSnapshot();
    const message = importSummary(mergeImportedState({ items, tradeLists: {} }));
    closeImport();
    if (!message) {
      showToast('Nada novo: tudo da lista já estava marcado aqui.');
      return;
    }
    save();
    renderAll();
    showUndoToast(message, snap);
  }

  // ---------- Export / copiar ----------

  // Copiar: Clipboard API, com fallback pra execCommand (contexto sem HTTPS /
  // navegadores antigos) e por último o prompt.
  function copyText(text, okMsg) {
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* cai no prompt */ }
      ta.remove();
      if (ok) showToast(okMsg);
      else window.prompt('Copie manualmente (Ctrl+C):', text);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(fallback);
    } else {
      fallback();
    }
  }

  // Compartilhar: folha de compartilhamento do sistema (WhatsApp etc.) no
  // celular; sem ela, abre o WhatsApp Web; texto grande demais pra URL é copiado.
  function shareText(text) {
    if (navigator.share) {
      navigator.share({ text }).catch((e) => {
        if (e && e.name !== 'AbortError') copyText(text, 'Lista copiada — cole onde quiser!');
      });
      return;
    }
    if (text.length < 4000) {
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
      return;
    }
    copyText(text, 'Lista copiada — cole no WhatsApp!');
  }

  // Um bloco por time: "CÓDIGO\n a, b, c" (6 por linha). `labelOf` decide o
  // que entra (ou null pra pular).
  function listBlocks(teams, labelOf) {
    const blocks = [];
    teams.forEach((team) => {
      const labels = [];
      teamSlots(team, teamMeta(team)).forEach((slot) => {
        const { key, label } = stickerId(team, slot);
        const out = labelOf(getCount(key), label);
        if (out) labels.push(out);
      });
      if (labels.length === 0) return;
      const lines = [];
      for (let i = 0; i < labels.length; i += 6) {
        lines.push(labels.slice(i, i + 6).join(', '));
      }
      blocks.push(team.code + '\n' + lines.join('\n'));
    });
    return blocks;
  }

  const dupeLabel = (c, l) => (c > 1 ? (c > 2 ? `${l} (x${c - 1})` : l) : null);
  const missingLabel = (c, l) => (c === 0 ? l : null);

  function albumTeams() {
    return SECTIONS.filter((s) => s.title !== CARDS_TITLE).flatMap((s) => s.teams);
  }

  function cardTeams() {
    return SECTIONS.filter((s) => s.title === CARDS_TITLE).flatMap((s) => s.teams);
  }

  function copyForTeams(teams, labelOf, emptyMsg, okMsg) {
    const blocks = listBlocks(teams, labelOf);
    if (blocks.length === 0) {
      showToast(emptyMsg);
      return;
    }
    copyText(blocks.join('\n\n'), okMsg);
  }

  function copyDupesForTeams(teams) {
    copyForTeams(teams, dupeLabel, 'Nenhuma figurinha repetida para copiar.', 'Lista de repetidas copiada!');
  }

  function copyAllDupes() {
    copyDupesForTeams(albumTeams().concat(cardTeams()));
  }

  function copyAllMissing() {
    copyForTeams(albumTeams().concat(cardTeams()), missingLabel, 'Não falta nenhuma figurinha. Álbum completo!', 'Lista de faltantes copiada!');
  }

  // Lista completa (repetidas + faltam) — dá pra colar de volta no app, aqui
  // ou em outro aparelho, e ele reconhece as seções.
  function buildShareText() {
    const s = computeSummary();
    const head = `Brasileirão 2026 — álbum ${s.ownedCodes}/${s.totalCodes} · cards ${s.ownedCards}/${s.totalCards}`;
    function section(title, labelOf) {
      const album = listBlocks(albumTeams(), labelOf);
      const cards = listBlocks(cardTeams(), labelOf);
      if (album.length + cards.length === 0) return '';
      return [title, album.join('\n\n'), cards.length ? 'Cards\n' + cards.join('\n\n') : ''].filter(Boolean).join('\n');
    }
    return [head, section('REPETIDAS', dupeLabel), section('FALTAM', missingLabel)].filter(Boolean).join('\n\n');
  }

  // ---------- Exportar / importar dados (backup e transporte entre navegadores) ----------

  function exportData() {
    const payload = {
      app: 'figurinhas-brasileirao-2026',
      version: DATA_VERSION,
      exportedAt: new Date().toISOString(),
      state: { items: state.items, tradeLists: state.tradeLists },
    };
    const json = JSON.stringify(payload, null, 2);
    const baseName = `figurinhas-brasileirao-2026-${new Date().toISOString().slice(0, 10)}`;

    // Download normal. O revoke fica pra depois: no celular o download começa
    // de forma assíncrona e revogar logo após o click() cancelava tudo em
    // silêncio ("não acontece nada").
    function download() {
      try {
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = baseName + '.json';
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        showToast('Dados exportados!');
      } catch (e) {
        console.warn('Download do backup falhou, copiando o texto.', e);
        copyText(json, 'Backup copiado — cole num lugar seguro (ex: WhatsApp pra você mesmo).');
      }
    }

    // No celular, a folha de compartilhar deixa mandar o backup pro WhatsApp,
    // Drive etc. O Chrome do Android não aceita compartilhar .json, então
    // tenta o mesmo conteúdo como .txt (o "Importar dados" lê os dois).
    if (window.matchMedia('(pointer: coarse)').matches && window.File && navigator.canShare && navigator.share) {
      const candidates = [
        new File([json], baseName + '.json', { type: 'application/json' }),
        new File([json], baseName + '.txt', { type: 'text/plain' }),
      ];
      const file = candidates.find((f) => {
        try { return navigator.canShare({ files: [f] }); } catch (e) { return false; }
      });
      if (file) {
        navigator.share({ files: [file], title: 'Backup Figurinhas Brasileirão 2026' }).catch((e) => {
          if (!e || e.name !== 'AbortError') download();
        });
        return;
      }
    }
    download();
  }

  // Importar NÃO substitui: compara com o que já está no aparelho e só
  // completa. Pra cada figurinha fica a MAIOR contagem entre os dois (assim
  // importar o mesmo backup duas vezes não duplica nada, e o que você marcou
  // depois do backup não se perde). Listas de separadas com o mesmo nome são
  // juntadas do mesmo jeito; as que não existem aqui são criadas.
  function mergeImportedState(incoming) {
    const stats = { added: 0, increased: 0, lists: 0, listItems: 0 };
    Object.keys(incoming.items).forEach((key) => {
      const theirs = incoming.items[key];
      const mine = getCount(key);
      if (theirs <= mine) return;
      if (mine === 0) stats.added++;
      else stats.increased++;
      state.items[key] = theirs;
    });

    const before = JSON.parse(JSON.stringify(state.tradeLists));
    const touched = new Set();
    Object.values(incoming.tradeLists).forEach((theirList) => {
      let list = findListByName(theirList.name);
      if (!list) {
        const id = state.tradeLists[theirList.id] ? generateId() : theirList.id;
        list = { id, name: theirList.name.trim() || 'Lista importada', createdAt: theirList.createdAt || Date.now(), items: {} };
        state.tradeLists[id] = list;
        stats.lists++;
      }
      Object.values(theirList.items).forEach((it) => {
        const cur = list.items[it.key];
        if (cur && cur.qty >= it.qty) return;
        list.items[it.key] = { key: it.key, label: it.label, qty: it.qty };
        touched.add(it.key);
      });
    });
    // Separada nunca passa do nº de repetidas que existe de verdade.
    touched.forEach((key) => reconcileAllocations(key));
    // Conta só o que mudou de fato depois desse corte (reimportar o mesmo
    // arquivo não deve dizer que atualizou nada).
    Object.values(state.tradeLists).forEach((list) => {
      Object.keys(list.items).forEach((key) => {
        const old = before[list.id] && before[list.id].items[key] ? before[list.id].items[key].qty : 0;
        if (list.items[key].qty > old) stats.listItems++;
      });
    });
    return stats;
  }

  function importSummary(stats) {
    const parts = [];
    if (stats.added) parts.push(`${stats.added} nova${stats.added === 1 ? '' : 's'}`);
    if (stats.increased) parts.push(`${stats.increased} com mais repetidas`);
    if (stats.lists) parts.push(`${stats.lists} lista${stats.lists === 1 ? '' : 's'} nova${stats.lists === 1 ? '' : 's'}`);
    else if (stats.listItems) parts.push('listas atualizadas');
    return parts.length ? 'Importado: ' + parts.join(', ') + '.' : '';
  }

  function importDataFromFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      let incoming;
      try {
        const parsed = JSON.parse(reader.result);
        incoming = sanitizeState(parsed && parsed.state ? parsed.state : parsed);
      } catch (e) {
        console.warn('Falha ao ler arquivo de importação.', e);
        showToast('Arquivo inválido, não foi possível importar.');
        return;
      }
      const snap = takeSnapshot();
      const message = importSummary(mergeImportedState(incoming));
      if (!message) {
        showToast('Nada novo: tudo do arquivo já estava marcado aqui.');
        return;
      }
      save();
      renderAll();
      renderSeparationBanner();
      showUndoToast(message, snap);
    };
    reader.readAsText(file);
  }

  // ---------- Scanner (câmera + OCR do número no verso) ----------
  //
  // O verso de toda figurinha numerada tem o número grande num quadro branco.
  // A câmera mostra uma moldura; só o recorte dela vai pro OCR (Tesseract.js,
  // baixado do CDN só quando o scanner abre pela primeira vez). Cada leitura
  // válida precisa se repetir SCAN_STABLE_READS vezes seguidas pra contar, e
  // a mesma figurinha parada na frente não conta de novo: o número só volta a
  // valer depois de SCAN_REARM_MS sem ser lido (a figurinha saiu da frente)
  // ou quando outro número é contado.

  const OCR_SRC = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  const SCAN_INTERVAL_MS = 250;
  const SCAN_MIN_CONF = 75;
  const SCAN_STABLE_READS = 2;
  const SCAN_REARM_MS = 2000;
  const SCAN_CROP_HEIGHT = 160;
  const SCAN_DIGIT_HEIGHT = 64;
  const SCAN_HISTORY_MAX = 30;

  let ocrWorkerPromise = null;
  const scan = {
    active: false,
    stream: null,
    timer: null,
    candidate: null,
    candidateHits: 0,
    lastCounted: null,
    lastSeenAt: 0,
    history: [],
    newCount: 0,
    dupeCount: 0,
    torchOn: false,
    canvas: null,
    workCanvas: null,
    audio: null,
    resultTimer: null,
  };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src;
      el.async = true;
      el.crossOrigin = 'anonymous';
      el.onload = resolve;
      el.onerror = () => { el.remove(); reject(new Error('Falha ao baixar ' + src)); };
      document.head.appendChild(el);
    });
  }

  function loadOcr() {
    if (!ocrWorkerPromise) {
      ocrWorkerPromise = (window.Tesseract ? Promise.resolve() : loadScript(OCR_SRC))
        .then(() => window.Tesseract.createWorker('eng', 1))
        .then((worker) => worker.setParameters({
          tessedit_char_whitelist: '0123456789',
          tessedit_pageseg_mode: '7', // uma linha só
          user_defined_dpi: '300',
        }).then(() => worker))
        .catch((e) => {
          ocrWorkerPromise = null; // deixa tentar de novo na próxima abertura
          throw e;
        });
    }
    return ocrWorkerPromise;
  }

  function setScanStatus(msg) {
    const el = document.getElementById('scanStatus');
    el.textContent = msg;
    el.classList.toggle('hidden', !msg);
  }

  function stopCamera() {
    clearTimeout(scan.timer);
    scan.timer = null;
    if (scan.stream) scan.stream.getTracks().forEach((t) => t.stop());
    scan.stream = null;
    scan.torchOn = false;
    const video = document.getElementById('scanVideo');
    video.srcObject = null;
    const torchBtn = document.getElementById('scanTorchBtn');
    torchBtn.classList.add('hidden');
    torchBtn.setAttribute('aria-pressed', 'false');
  }

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setScanStatus('Câmera indisponível neste navegador. Digite o número no campo abaixo.');
      return;
    }
    setScanStatus('Abrindo câmera…');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      });
    } catch (e) {
      if (!scan.active) return;
      const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
      setScanStatus(denied
        ? 'Sem permissão pra câmera. Libere nas configurações do navegador ou digite o número abaixo.'
        : 'Não consegui abrir a câmera. Digite o número no campo abaixo.');
      return;
    }
    if (!scan.active || document.hidden) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    stopCamera();
    scan.stream = stream;
    const video = document.getElementById('scanVideo');
    video.srcObject = stream;
    video.play().catch(() => { /* autoplay já cuida */ });
    setupTorch(stream);

    setScanStatus('Carregando leitor… (só a primeira vez demora)');
    try {
      await loadOcr();
    } catch (e) {
      console.warn('Falha ao carregar o OCR.', e);
      if (scan.active) setScanStatus('Não consegui baixar o leitor (sem internet?). Digite o número abaixo.');
      return;
    }
    if (!scan.active || scan.stream !== stream) return;
    setScanStatus('Procurando número…');
    scheduleScan();
  }

  function setupTorch(stream) {
    const track = stream.getVideoTracks()[0];
    const caps = track && track.getCapabilities ? track.getCapabilities() : {};
    document.getElementById('scanTorchBtn').classList.toggle('hidden', !caps.torch);
  }

  function toggleTorch() {
    const track = scan.stream && scan.stream.getVideoTracks()[0];
    if (!track) return;
    const next = !scan.torchOn;
    track.applyConstraints({ advanced: [{ torch: next }] }).then(() => {
      scan.torchOn = next;
      document.getElementById('scanTorchBtn').setAttribute('aria-pressed', String(next));
    }).catch(() => showToast('Não deu pra ligar a lanterna.'));
  }

  function openScanner() {
    rememberFocus();
    scan.active = true;
    scan.candidate = null;
    scan.candidateHits = 0;
    scan.lastCounted = null;
    scan.history = [];
    scan.newCount = 0;
    scan.dupeCount = 0;
    document.getElementById('scanResult').classList.add('hidden');
    document.getElementById('scanOverlay').classList.remove('hidden');
    document.body.classList.add('scan-open');
    renderScanSession();
    // O áudio precisa nascer num gesto do usuário (iOS), então cria aqui.
    if (!scan.audio && (window.AudioContext || window.webkitAudioContext)) {
      try { scan.audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* sem bip */ }
    }
    if (scan.audio && scan.audio.state === 'suspended') scan.audio.resume().catch(() => {});
    syncHistory();
    document.getElementById('closeScanBtn').focus();
    startCamera();
  }

  function closeScanner() {
    scan.active = false;
    stopCamera();
    clearTimeout(scan.resultTimer);
    document.getElementById('scanOverlay').classList.add('hidden');
    document.body.classList.remove('scan-open');
    syncHistory();
    renderAll();
  }

  function scheduleScan() {
    clearTimeout(scan.timer);
    scan.timer = setTimeout(scanTick, SCAN_INTERVAL_MS);
  }

  async function scanTick() {
    scan.timer = null;
    if (!scan.active || !scan.stream) return;
    const video = document.getElementById('scanVideo');
    if (video.readyState >= 2 && video.videoWidth > 0) {
      try {
        const worker = await loadOcr();
        const canvas = grabGuideRegion(video);
        if (!canvas) handleRead(null);
        else {
          const { data } = await worker.recognize(canvas);
          if (scan.active) handleRead(parseRead(data));
        }
      } catch (e) {
        console.warn('Falha numa leitura do scanner.', e);
      }
    }
    if (scan.active && scan.stream) scheduleScan();
  }

  // Recorta do vídeo exatamente o que aparece dentro da moldura (o vídeo usa
  // object-fit: cover, então desconta o corte/escala) e entrega ao OCR só o
  // número: preto-e-branco, sem o que encosta na borda do recorte (a borda
  // do quadro branco e o fundo cinza do verso), recortado justo e redimensionado
  // pra uma altura fixa. Testado com fotos reais do verso: lê de ~75% a 110%
  // do tamanho da moldura. Devolve null quando não há nada parecido com texto.
  function grabGuideRegion(video) {
    const vr = video.getBoundingClientRect();
    const gr = document.querySelector('#scanOverlay .scan-guide').getBoundingClientRect();
    const iw = video.videoWidth;
    const ih = video.videoHeight;
    if (!vr.width || !vr.height || !gr.width) return null;
    const scale = Math.max(vr.width / iw, vr.height / ih);
    const offX = (vr.width - iw * scale) / 2;
    const offY = (vr.height - ih * scale) / 2;
    const inset = 0.04;
    let sx = (gr.left - vr.left - offX) / scale + (gr.width / scale) * inset;
    let sy = (gr.top - vr.top - offY) / scale + (gr.height / scale) * inset;
    let sw = (gr.width / scale) * (1 - 2 * inset);
    let sh = (gr.height / scale) * (1 - 2 * inset);
    sx = Math.max(0, sx);
    sy = Math.max(0, sy);
    sw = Math.min(sw, iw - sx);
    sh = Math.min(sh, ih - sy);
    if (sw < 8 || sh < 8) return null;

    if (!scan.canvas) {
      scan.canvas = document.createElement('canvas');
      scan.workCanvas = document.createElement('canvas');
    }
    const work = scan.workCanvas;
    work.height = SCAN_CROP_HEIGHT;
    work.width = Math.round(sw * (SCAN_CROP_HEIGHT / sh));
    const wctx = work.getContext('2d', { willReadFrequently: true });
    wctx.imageSmoothingQuality = 'high';
    wctx.drawImage(video, sx, sy, sw, sh, 0, 0, work.width, work.height);
    return isolateDigits(wctx, work.width, work.height, scan.canvas);
  }

  function isolateDigits(ctx, W, H, out) {
    const img = ctx.getImageData(0, 0, W, H);
    const px = img.data;
    const n = W * H;
    const ink = new Uint8Array(n);
    const gray = new Uint8Array(n);
    const hist = new Uint32Array(256);
    for (let i = 0; i < n; i++) {
      const g = (px[i * 4] * 299 + px[i * 4 + 1] * 587 + px[i * 4 + 2] * 114) / 1000 | 0;
      gray[i] = g;
      hist[g]++;
    }
    // Limiar de Otsu. O número é sempre escuro sobre o quadro branco, então
    // não inverte (inverter fazia o quadro inteiro virar "tinta").
    let sum = 0;
    for (let t = 0; t < 256; t++) sum += t * hist[t];
    let sumB = 0;
    let wB = 0;
    let best = 0;
    let threshold = 127;
    for (let t = 0; t < 256; t++) {
      wB += hist[t];
      if (wB === 0) continue;
      const wF = n - wB;
      if (wF === 0) break;
      sumB += t * hist[t];
      const mB = sumB / wB;
      const mF = (sum - sumB) / wF;
      const between = wB * wF * (mB - mF) * (mB - mF);
      if (between > best) {
        best = between;
        threshold = t;
      }
    }
    for (let i = 0; i < n; i++) ink[i] = gray[i] <= threshold ? 1 : 0;

    // Apaga toda mancha que encosta na borda do recorte.
    const stack = [];
    for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
    for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
    while (stack.length) {
      const p = stack.pop();
      if (!ink[p]) continue;
      ink[p] = 0;
      const x = p % W;
      if (x > 0) stack.push(p - 1);
      if (x < W - 1) stack.push(p + 1);
      if (p >= W) stack.push(p - W);
      if (p < n - W) stack.push(p + W);
    }

    let x0 = W;
    let y0 = H;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!ink[y * W + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;
    if (x1 < 0 || bh < 12) return null;

    // Pinta a tinta isolada de volta no próprio canvas de trabalho e copia o
    // retângulo do número, na altura fixa, com margem branca.
    for (let i = 0; i < n; i++) {
      const v = ink[i] ? 0 : 255;
      px[i * 4] = v;
      px[i * 4 + 1] = v;
      px[i * 4 + 2] = v;
      px[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const k = SCAN_DIGIT_HEIGHT / bh;
    const pad = Math.round(SCAN_DIGIT_HEIGHT / 2);
    const outW = Math.max(1, Math.round(bw * k));
    out.width = outW + pad * 2;
    out.height = SCAN_DIGIT_HEIGHT + pad * 2;
    const octx = out.getContext('2d');
    octx.fillStyle = '#fff';
    octx.fillRect(0, 0, out.width, out.height);
    octx.drawImage(ctx.canvas, x0, y0, bw, bh, pad, pad, outW, SCAN_DIGIT_HEIGHT);
    return out;
  }

  // Leitura válida = só 1 a 3 dígitos, confiança boa e número que existe no
  // álbum. Devolve a chave da figurinha ou null.
  function parseRead(data) {
    const text = (data && data.text ? data.text : '').replace(/\s+/g, '');
    if (!/^\d{1,3}$/.test(text)) return null;
    if (!(data.confidence >= SCAN_MIN_CONF)) return null;
    const key = String(parseInt(text, 10));
    return ALL_STICKERS[key] ? key : null;
  }

  function handleRead(key) {
    const now = Date.now();
    if (!key) {
      scan.candidate = null;
      scan.candidateHits = 0;
      if (scan.lastCounted && now - scan.lastSeenAt > SCAN_REARM_MS) {
        scan.lastCounted = null;
        setScanStatus('Procurando número…');
      }
      return;
    }
    if (key === scan.lastCounted) {
      scan.lastSeenAt = now;
      scan.candidate = null;
      scan.candidateHits = 0;
      setScanStatus(`Já contei a ${ALL_STICKERS[key].label}. Tire da frente pra contar outra igual.`);
      return;
    }
    if (key === scan.candidate) scan.candidateHits++;
    else {
      scan.candidate = key;
      scan.candidateHits = 1;
    }
    if (scan.candidateHits < SCAN_STABLE_READS) {
      setScanStatus(`Lendo ${ALL_STICKERS[key].label}…`);
      return;
    }
    scan.candidate = null;
    scan.candidateHits = 0;
    scan.lastCounted = key;
    scan.lastSeenAt = now;
    registerScanHit(key);
  }

  function registerScanHit(key) {
    const before = getCount(key);
    addOne(key);
    const isNew = before === 0;
    if (isNew) scan.newCount++;
    else scan.dupeCount++;
    scan.history.unshift({ key, isNew });
    if (scan.history.length > SCAN_HISTORY_MAX) scan.history.length = SCAN_HISTORY_MAX;
    showScanResult(key, isNew, before + 1);
    scanFeedback(isNew);
    renderScanSession();
  }

  function showScanResult(key, isNew, total) {
    const meta = ALL_STICKERS[key];
    const el = document.getElementById('scanResult');
    el.textContent = '';
    el.className = 'scan-result ' + (isNew ? 'is-new' : 'is-dupe');
    const tag = document.createElement('div');
    tag.className = 'scan-result-tag';
    tag.textContent = isNew ? 'NOVA!' : 'REPETIDA';
    const line = document.createElement('div');
    line.className = 'scan-result-line';
    line.textContent = `${meta.label}${meta.isShield ? ' (escudo)' : ''} · ${meta.teamName}`;
    const sub = document.createElement('div');
    sub.className = 'scan-result-sub';
    sub.textContent = isNew ? 'Vai pro álbum' : `Agora você tem ${total} (${total - 1} pra troca)`;
    el.append(tag, line, sub);
    void el.offsetWidth; // reinicia a animação mesmo se o banner já estava visível
    el.classList.add('pop');
    clearTimeout(scan.resultTimer);
    scan.resultTimer = setTimeout(() => el.classList.add('hidden'), 2400);
    setScanStatus('Próxima!');
  }

  function scanFeedback(isNew) {
    if (navigator.vibrate) navigator.vibrate(isNew ? [60] : [40, 70, 40]);
    const ac = scan.audio;
    if (!ac) return;
    const tones = isNew ? [[880, 0], [1320, 0.11]] : [[392, 0], [392, 0.16]];
    tones.forEach(([freq, at]) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = ac.currentTime + at;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.1);
      osc.connect(gain).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + 0.12);
    });
  }

  function renderScanSession() {
    const tally = document.getElementById('scanTally');
    const total = scan.newCount + scan.dupeCount;
    tally.textContent = total === 0
      ? 'Aponte a câmera para o verso da figurinha.'
      : `${scan.newCount} nova${scan.newCount === 1 ? '' : 's'} · ${scan.dupeCount} repetida${scan.dupeCount === 1 ? '' : 's'}`;
    document.getElementById('scanUndoBtn').disabled = scan.history.length === 0;
    const hist = document.getElementById('scanHistory');
    hist.textContent = '';
    scan.history.forEach((h) => {
      const chip = document.createElement('span');
      chip.className = 'scan-chip ' + (h.isNew ? 'is-new' : 'is-dupe');
      chip.textContent = `${ALL_STICKERS[h.key] ? ALL_STICKERS[h.key].label : h.key} ${h.isNew ? 'nova' : 'rep.'}`;
      hist.appendChild(chip);
    });
  }

  function undoLastScan() {
    const last = scan.history.shift();
    if (!last) return;
    removeOne(last.key);
    if (last.isNew) scan.newCount--;
    else scan.dupeCount--;
    // `lastCounted` continua o mesmo: se foi leitura errada com a figurinha
    // ainda na frente, ela não deve contar de novo sozinha.
    document.getElementById('scanResult').classList.add('hidden');
    renderScanSession();
    showToast(`Desfeito: ${ALL_STICKERS[last.key] ? ALL_STICKERS[last.key].label : last.key}`);
  }

  function submitManualScan(ev) {
    ev.preventDefault();
    const input = document.getElementById('scanManualInput');
    const tokens = parseTokens(input.value, false).filter((t) => t.exists);
    if (tokens.length === 0) {
      showToast('Não achei essa figurinha no álbum.');
      return;
    }
    tokens.forEach((t) => registerScanHit(t.key));
    input.value = '';
  }

  // Câmera desligada quando o app vai pro fundo; volta ao reabrir.
  document.addEventListener('visibilitychange', () => {
    if (!scan.active) return;
    if (document.hidden) stopCamera();
    else if (!scan.stream) startCamera();
  });

  // ---------- Tema claro/escuro ----------

  const THEME_KEY = 'figurinhas-brasileirao-2026-theme';

  // Sem escolha salva, segue o tema do sistema (claro/escuro).
  function systemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function getTheme() {
    try {
      return localStorage.getItem(THEME_KEY) || systemTheme();
    } catch (e) {
      return systemTheme();
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#ffffff' : '#1a2432');
    const btn = document.getElementById('themeToggleBtn');
    if (!btn) return;
    btn.innerHTML = '';
    btn.append(
      icon(theme === 'light' ? 'moon' : 'sun'),
      document.createTextNode(theme === 'light' ? ' Tema escuro' : ' Tema claro')
    );
  }

  function toggleTheme() {
    const next = getTheme() === 'light' ? 'dark' : 'light';
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* segue sem salvar a preferência */ }
    applyTheme(next);
  }

  // ---------- Camadas (drawer + modais) e botão "voltar" ----------

  let lastFocus = null;
  function rememberFocus() {
    if (!anyLayerOpen()) lastFocus = document.activeElement;
  }

  function openDrawer() {
    rememberFocus();
    document.getElementById('drawerOverlay').classList.add('open');
    syncHistory();
    // o painel ainda está `visibility: hidden` neste instante; foca no próximo quadro
    setTimeout(() => document.getElementById('closeDrawerBtn').focus(), 60);
  }

  function closeDrawer() {
    document.getElementById('drawerOverlay').classList.remove('open');
    syncHistory();
  }

  function isOpen(id) {
    const el = document.getElementById(id);
    return id === 'drawerOverlay' ? el.classList.contains('open') : !el.classList.contains('hidden');
  }

  function anyLayerOpen() {
    return ['listPickerOverlay', 'drawerOverlay', 'importOverlay', 'myListsOverlay', 'scanOverlay'].some(isOpen);
  }

  // Fecha só a camada de cima (o seletor de lista pode estar sobre as outras).
  function closeTopLayer() {
    if (isOpen('listPickerOverlay')) closeListPicker();
    else if (isOpen('drawerOverlay')) closeDrawer();
    else if (isOpen('importOverlay')) closeImport();
    else if (isOpen('myListsOverlay')) closeMyLists();
    else if (isOpen('scanOverlay')) closeScanner();
  }

  // Enquanto houver drawer/modal aberto existe UMA entrada extra no histórico,
  // então o "voltar" do Android fecha a camada em vez de sair do app. A
  // sincronização é adiada pra fim do tick: fechar um e abrir outro no mesmo
  // clique (ex: botão do menu que abre um modal) vira no-op em vez de
  // empilhar/desempilhar entradas fora de ordem.
  let historyArmed = false;
  let syncQueued = false;
  let ignoreNextPop = false;

  function syncHistory() {
    if (syncQueued) return;
    syncQueued = true;
    setTimeout(() => {
      syncQueued = false;
      const want = anyLayerOpen();
      if (!want && lastFocus) {
        if (document.contains(lastFocus)) lastFocus.focus();
        lastFocus = null;
      }
      if (want && !historyArmed) {
        history.pushState({ layer: true }, '');
        historyArmed = true;
      } else if (!want && historyArmed) {
        historyArmed = false;
        ignoreNextPop = true;
        history.back();
      }
    }, 0);
  }

  window.addEventListener('popstate', () => {
    if (ignoreNextPop) {
      ignoreNextPop = false;
      return;
    }
    historyArmed = false;
    closeTopLayer();
    if (anyLayerOpen()) syncHistory();
  });

  function topLayerEl() {
    if (isOpen('listPickerOverlay')) return document.querySelector('#listPickerOverlay .modal');
    if (isOpen('drawerOverlay')) return document.querySelector('#drawerOverlay .drawer');
    if (isOpen('importOverlay')) return document.querySelector('#importOverlay .modal');
    if (isOpen('myListsOverlay')) return document.querySelector('#myListsOverlay .modal');
    if (isOpen('scanOverlay')) return document.querySelector('#scanOverlay .scan-panel');
    return null;
  }

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      closeTopLayer();
    } else if (ev.key === 'Tab') {
      // Foco preso na camada aberta (drawer/modal).
      const layer = topLayerEl();
      if (!layer) return;
      const focusables = Array.from(layer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter((el) => !el.disabled && el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!layer.contains(document.activeElement)) {
        ev.preventDefault();
        first.focus();
      } else if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    }
  });

  // ---------- Toast ----------

  let toastTimer = null;
  function showToast(msg, opts) {
    const el = document.getElementById('toast');
    el.textContent = '';
    const text = document.createElement('span');
    text.textContent = msg;
    el.appendChild(text);
    const withAction = opts && opts.actionLabel;
    if (withAction) {
      const btn = document.createElement('button');
      btn.className = 'toast-action';
      btn.textContent = opts.actionLabel;
      btn.addEventListener('click', () => {
        clearTimeout(toastTimer);
        el.classList.add('hidden');
        opts.onAction();
      });
      el.appendChild(btn);
    }
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), withAction ? 6500 : 2600);
  }

  // Ações grandes (entregar lista, importar, restaurar) ganham "Desfazer" por
  // alguns segundos: guarda uma foto do estado e devolve se o usuário pedir.
  function takeSnapshot() {
    return JSON.stringify({ items: state.items, tradeLists: state.tradeLists });
  }

  function showUndoToast(message, snap) {
    showToast(message, {
      actionLabel: 'Desfazer',
      onAction: () => {
        const clean = sanitizeState(JSON.parse(snap));
        state.items = clean.items;
        state.tradeLists = clean.tradeLists;
        if (activeListId && !state.tradeLists[activeListId]) activeListId = null;
        save();
        renderAll();
        renderSeparationBanner();
        if (isOpen('myListsOverlay')) renderMyLists();
        showToast('Desfeito.');
      },
    });
  }

  function withUndo(message, mutate) {
    const snap = takeSnapshot();
    mutate();
    showUndoToast(typeof message === 'function' ? message() : message, snap);
  }

  // ---------- Acessibilidade dos diálogos + onboarding ----------

  function initDialogsA11y() {
    const drawer = document.querySelector('.drawer');
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Menu');
    document.querySelectorAll('.modal').forEach((modal, i) => {
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      const h = modal.querySelector('h2');
      if (h) {
        if (!h.id) h.id = 'dialogTitle' + i;
        modal.setAttribute('aria-labelledby', h.id);
      }
    });
  }

  const ONBOARDING_KEY = 'figurinhas-brasileirao-2026-onboarded';

  // Dica de primeira vez (só pra quem ainda não marcou nada): como marcar,
  // repetir e tirar. Some com "Entendi" e não volta.
  function initOnboarding() {
    const box = document.getElementById('onboarding');
    let seen = false;
    try { seen = !!localStorage.getItem(ONBOARDING_KEY); } catch (e) { /* mostra sempre */ }
    if (seen || Object.keys(state.items).length > 0) return;
    box.classList.remove('hidden');
    document.getElementById('onboardingClose').addEventListener('click', () => {
      box.classList.add('hidden');
      try { localStorage.setItem(ONBOARDING_KEY, '1'); } catch (e) { /* ignora */ }
    });
  }

  // ---------- Wiring ----------

  function init() {
    load();
    injectStaticIcons();
    applyTheme(getTheme());
    renderSectionNav();
    renderTeamJump();
    renderAll();

    initStickerEvents();
    initDialogsA11y();
    initOnboarding();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    document.getElementById('titleLink').addEventListener('click', (ev) => {
      ev.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.getElementById('filterInput').addEventListener('input', () => {
      applyFilter();
      scheduleScrollToFound();
    });
    document.getElementById('searchToggleBtn').addEventListener('click', () => {
      setSearchOpen(!document.getElementById('searchPanel').classList.contains('open'));
    });
    document.querySelectorAll('#filterChips [data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setViewMode(btn.dataset.mode));
    });
    document.getElementById('openImportBtn').addEventListener('click', openImport);
    document.getElementById('closeImportBtn').addEventListener('click', closeImport);
    document.getElementById('analyzeBtn').addEventListener('click', analyzeImport);
    document.getElementById('backBtn').addEventListener('click', () => {
      document.getElementById('importStep2').classList.add('hidden');
      document.getElementById('importStep1').classList.remove('hidden');
    });
    document.getElementById('applyDupeBtn').addEventListener('click', applyImportAsDupe);
    document.getElementById('separateAllBtn').addEventListener('click', separateAllMatches);
    document.getElementById('copyMatchesBtn').addEventListener('click', copyMatches);
    document.getElementById('copyAllBtn').addEventListener('click', copyAllDupes);
    document.getElementById('copyMissingBtn').addEventListener('click', copyAllMissing);
    document.getElementById('shareListBtn').addEventListener('click', () => shareText(buildShareText()));
    document.getElementById('copyFullListBtn').addEventListener('click', () => copyText(buildShareText(), 'Lista completa copiada!'));
    document.getElementById('expandTeamsBtn').addEventListener('click', expandAllTeams);
    document.getElementById('restoreBtn').addEventListener('click', restoreFromShare);
    document.getElementById('applyNeedsBtn').addEventListener('click', applyNeedsAsOwned);
    document.getElementById('separationModeBtn').addEventListener('click', toggleSeparationMode);
    document.getElementById('importOverlay').addEventListener('click', (ev) => {
      if (ev.target.id === 'importOverlay') closeImport();
    });

    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);

    document.getElementById('scanOpenBtn').addEventListener('click', openScanner);
    document.getElementById('scanDrawerBtn').addEventListener('click', openScanner);
    document.getElementById('closeScanBtn').addEventListener('click', closeScanner);
    document.getElementById('scanTorchBtn').addEventListener('click', toggleTorch);
    document.getElementById('scanUndoBtn').addEventListener('click', undoLastScan);
    document.getElementById('scanManualForm').addEventListener('submit', submitManualScan);

    document.getElementById('exportJsonBtn').addEventListener('click', exportData);
    document.getElementById('importJsonBtn').addEventListener('click', () => document.getElementById('importJsonFile').click());
    document.getElementById('importJsonFile').addEventListener('change', (ev) => {
      const file = ev.target.files[0];
      if (file) importDataFromFile(file);
      ev.target.value = '';
    });

    document.getElementById('myListsBtn').addEventListener('click', openMyLists);
    document.getElementById('closeMyListsBtn').addEventListener('click', closeMyLists);
    document.getElementById('myListsOverlay').addEventListener('click', (ev) => {
      if (ev.target.id === 'myListsOverlay') closeMyLists();
    });

    document.getElementById('closeListPickerBtn').addEventListener('click', closeListPicker);
    document.getElementById('listPickerCreateBtn').addEventListener('click', confirmNewListFromPicker);
    document.getElementById('listPickerNewName').addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') confirmNewListFromPicker();
    });
    document.getElementById('listPickerOverlay').addEventListener('click', (ev) => {
      if (ev.target.id === 'listPickerOverlay') closeListPicker();
    });

    const drawerOverlay = document.getElementById('drawerOverlay');
    document.getElementById('menuFab').addEventListener('click', openDrawer);
    document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
    drawerOverlay.addEventListener('click', (ev) => {
      if (ev.target.id === 'drawerOverlay') closeDrawer();
    });
    document.querySelectorAll('.drawer-actions .btn').forEach((btn) => {
      btn.addEventListener('click', closeDrawer);
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch((e) => {
        console.warn('Falha ao registrar o service worker (PWA offline não vai funcionar).', e);
      });
    });
  }
})();
