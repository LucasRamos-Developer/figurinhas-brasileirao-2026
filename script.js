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
    filter: '<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>',
    pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    keyboard: '<path d="M10 8h.01"/><path d="M12 12h.01"/><path d="M14 8h.01"/><path d="M16 12h.01"/><path d="M18 8h.01"/><path d="M6 8h.01"/><path d="M7 16h10"/><path d="M8 12h.01"/><rect width="20" height="16" x="2" y="4" rx="2"/>',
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
    const blocks = new Set();
    cards.forEach((card) => {
      updateTeamBar(card);
      blocks.add(card.closest('.group-block'));
      if (f.active) {
        applyFilterToCard(card, f);
        updateBlock(card.closest('.group-block'), f);
      }
    });
    blocks.forEach(updateSectionProgress);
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

  // Botão de filtro no cabeçalho do time: liga "só as que faltam" só pra ele
  // (o filtro global fica na barra de cima). A classe/Set seguem com o nome
  // "collapsed" pra manter a preferência já salva no aparelho.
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
    btn.setAttribute('aria-pressed', String(collapsed));
    btn.setAttribute('aria-label', (collapsed ? 'Mostrar todas de ' : 'Mostrar só as que faltam de ') + card._team.name);
    btn.title = collapsed ? 'Mostrar todas' : 'Mostrar só as que faltam';
  }

  function toggleTeamCollapsed(card) {
    const code = card._team.code;
    const collapsed = !collapsedTeams.has(code);
    if (collapsed) collapsedTeams.add(code);
    else collapsedTeams.delete(code);
    saveCollapsedTeams();
    setTeamCollapsedUi(card, collapsed);
    const f = filterState();
    applyFilterToCard(card, f);
    updateBlock(card.closest('.group-block'), f);
    refreshFilterUi(f);
  }

  // Volta tudo ao normal: tira o "só as que faltam" de todos os times e o
  // filtro global.
  function expandAllTeams() {
    collapsedTeams.clear();
    saveCollapsedTeams();
    document.querySelectorAll('.team-card.collapsed').forEach((card) => setTeamCollapsedUi(card, false));
    Object.keys(teamFoldPrefs).forEach((c) => delete teamFoldPrefs[c]);
    document.querySelectorAll('.team-card').forEach((card) => { teamFoldPrefs[card._team.code] = false; });
    saveTeamFoldPrefs();
    setHideComplete(false);
    setViewMode('all');
    showToast('Mostrando todas as figurinhas.');
  }

  // Seta de recolher em todo time ("já conferi esse"): fechado fica só o
  // cabeçalho + barra. Sem escolha salva, time completo começa fechado e o
  // resto aberto; o que o usuário abre/fecha fica salvo no aparelho.
  const TEAM_FOLD_KEY = 'figurinhas-brasileirao-2026-teams-folded';
  const teamFoldPrefs = {};
  try {
    const saved = JSON.parse(localStorage.getItem(TEAM_FOLD_KEY) || '{}');
    if (saved && typeof saved === 'object') {
      Object.keys(saved).forEach((c) => { if (typeof saved[c] === 'boolean') teamFoldPrefs[c] = saved[c]; });
    }
  } catch (e) { /* segue sem preferências salvas */ }
  // Completou agora, marcando na tela: fica aberto até recarregar, pra não
  // fechar debaixo do dedo.
  const justCompletedTeams = new Set();

  function saveTeamFoldPrefs() {
    try { localStorage.setItem(TEAM_FOLD_KEY, JSON.stringify(teamFoldPrefs)); } catch (e) { /* segue sem salvar */ }
  }

  function teamWantsFold(card) {
    const code = card._team.code;
    if (code in teamFoldPrefs) return teamFoldPrefs[code];
    return card.classList.contains('complete') && !justCompletedTeams.has(code);
  }

  function syncTeamFold(card, f) {
    // Com busca/filtro ligado o time abre sozinho, senão esconderia as
    // repetidas/separadas dele ou a figurinha buscada.
    const folded = teamWantsFold(card) && !(f || filterState()).active;
    card.classList.toggle('folded', folded);
    const btn = card.querySelector('.fold-btn');
    btn.setAttribute('aria-expanded', String(!folded));
    btn.setAttribute('aria-label', (folded ? 'Abrir ' : 'Recolher ') + card._team.name);
    btn.title = folded ? 'Abrir' : 'Recolher';
  }

  function toggleTeamFold(card) {
    teamFoldPrefs[card._team.code] = !card.classList.contains('folded');
    saveTeamFoldPrefs();
    syncTeamFold(card);
  }

  function updateTeamBar(card) {
    const team = card._team;
    const meta = teamMeta(team);
    const progress = teamProgress(team, meta);
    card.querySelector('.progress-fill-owned').style.width = (100 * (progress.owned - progress.separated) / meta.stickerCount) + '%';
    card.querySelector('.progress-fill-sep').style.width = (100 * progress.separated / meta.stickerCount) + '%';
    const count = card.querySelector('.team-code');
    count.textContent = `${progress.owned}/${meta.stickerCount}`;
    const complete = progress.owned === meta.stickerCount;
    // Completou agora, marcando na tela: não fecha debaixo do dedo.
    if (complete && card.isConnected && !card.classList.contains('complete')) justCompletedTeams.add(team.code);
    if (!complete) justCompletedTeams.delete(team.code);
    card.classList.toggle('complete', complete);
    syncTeamFold(card);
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

    const doneBadge = document.createElement('span');
    doneBadge.className = 'team-complete-badge';
    doneBadge.title = 'Time completo';
    const doneText = document.createElement('span');
    doneText.className = 'badge-text';
    doneText.textContent = 'Completo ';
    doneBadge.append(doneText, '✓');

    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.appendChild(icon('copy'));
    copyBtn.title = 'Copiar repetidas desse time';
    copyBtn.setAttribute('aria-label', 'Copiar repetidas de ' + team.name);
    copyBtn.addEventListener('click', () => copyDupesForTeams([team]));

    const collapseBtn = document.createElement('button');
    collapseBtn.className = 'collapse-btn';
    collapseBtn.appendChild(icon('filter'));
    collapseBtn.addEventListener('click', () => toggleTeamCollapsed(card));

    const foldBtn = document.createElement('button');
    foldBtn.className = 'fold-btn';
    foldBtn.appendChild(icon('chevronDown'));
    foldBtn.addEventListener('click', () => toggleTeamFold(card));

    // Tocar no escudo/nome também abre/recolhe (alvo grande no celular).
    header.addEventListener('click', (ev) => {
      if (ev.target.closest('button')) return;
      toggleTeamFold(card);
    });

    header.append(foldBtn, badge, name, doneBadge, code, copyBtn, collapseBtn);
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
    const done = document.createElement('p');
    done.className = 'team-done';
    done.textContent = 'Nenhuma faltando neste time ✓';
    card.appendChild(done);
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
    const missing = document.createElement('button');
    missing.id = 'navMissingToggle';
    missing.className = 'section-chip nav-toggle';
    missing.appendChild(icon('filter'));
    missing.appendChild(document.createTextNode(' Só as que faltam'));
    missing.addEventListener('click', () => setViewMode(viewMode === 'missing' ? 'all' : 'missing'));
    const complete = document.createElement('button');
    complete.id = 'navHideCompleteToggle';
    complete.className = 'section-chip nav-toggle';
    complete.textContent = 'Esconder completos';
    complete.addEventListener('click', () => setHideComplete(!hideComplete));
    const sep = document.createElement('span');
    sep.className = 'section-nav-sep';
    sep.setAttribute('aria-hidden', 'true');
    nav.append(missing, complete, sep);
    syncGlobalToggles();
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
      const chevron = icon('chevronDown');
      chevron.classList.add('group-chevron');
      const titleText = document.createElement('span');
      titleText.className = 'group-title-text';
      titleText.textContent = section.title;
      const progress = document.createElement('span');
      progress.className = 'group-progress';
      h2.append(chevron, titleText, progress);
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
      updateSectionProgress(block);
    });
    applyFilter();
  }

  function sectionProgress(section) {
    let owned = 0;
    let total = 0;
    section.teams.forEach((team) => {
      const meta = teamMeta(team);
      total += meta.stickerCount;
      owned += teamProgress(team, meta).owned;
    });
    return { owned, total };
  }

  function updateSectionProgress(block) {
    const section = SECTIONS.find((s) => s.title === block.dataset.title);
    if (!section) return;
    const { owned, total } = sectionProgress(section);
    const el = block.querySelector('.group-progress');
    el.textContent = owned === total ? `${owned}/${total} · completo ✓` : `${owned}/${total} · faltam ${total - owned}`;
    block.classList.toggle('complete', owned === total);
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

  // "Esconder completos": some com os times que já têm todas. Salvo no aparelho.
  const HIDE_COMPLETE_KEY = 'figurinhas-brasileirao-2026-hide-complete';
  let hideComplete = false;
  try { hideComplete = localStorage.getItem(HIDE_COMPLETE_KEY) === '1'; } catch (e) { /* padrão */ }

  function filterState() {
    const q = document.getElementById('filterInput').value.trim().toLowerCase();
    return { q, mode: viewMode, hideComplete, active: q !== '' || viewMode !== 'all' };
  }

  function cellPassesMode(key, mode) {
    if (mode === 'missing') return getCount(key) === 0;
    if (mode === 'dupes') return getCount(key) > 1;
    if (mode === 'separated') return allocatedQty(key) > 0;
    return true;
  }

  // Time com o botão de filtro ligado mostra só as que faltam dele, além do
  // que o filtro global já pede. Time completo nesse estado mostra um aviso
  // em vez de sumir (só some quando há filtro global ou "esconder completos").
  function applyFilterToCard(card, f) {
    const teamHit = !f.q || card.dataset.search.includes(f.q);
    // Buscando por texto, o filtro do time sai da frente pra achar o resultado.
    // Em time completo esse botão some, então a preferência antiga não vale.
    const onlyMissing = card.classList.contains('collapsed') && !card.classList.contains('complete') && !f.q;
    let labelHit = false;
    let anyCell = false;
    card.querySelectorAll('.sticker').forEach((cell) => {
      const key = cell.dataset.key;
      const show = cellPassesMode(key, f.mode) && (!onlyMissing || getCount(key) === 0);
      const hit = show && !!f.q && cell.dataset.label === f.q;
      cell.classList.toggle('cell-hidden', !show);
      cell.classList.toggle('found', hit);
      if (hit) labelHit = true;
      if (show) anyCell = true;
    });
    card.classList.toggle('all-done', !anyCell);
    const hiddenComplete = f.hideComplete && card.classList.contains('complete');
    card.classList.toggle('hidden-by-filter', !(teamHit || labelHit) || (!anyCell && f.active) || hiddenComplete);
    syncTeamFold(card, f);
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
    syncGlobalToggles();
    applyFilter();
  }

  function setHideComplete(on) {
    hideComplete = on;
    try { localStorage.setItem(HIDE_COMPLETE_KEY, on ? '1' : '0'); } catch (e) { /* ignora */ }
    syncGlobalToggles();
    applyFilter();
  }

  // Botões globais sempre visíveis na barra das séries (no celular os
  // filtros do topo ficam escondidos atrás da lupa).
  function syncGlobalToggles() {
    const missing = document.getElementById('navMissingToggle');
    if (missing) missing.setAttribute('aria-pressed', String(viewMode === 'missing'));
    const complete = document.getElementById('navHideCompleteToggle');
    if (complete) complete.setAttribute('aria-pressed', String(hideComplete));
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

  // O que a pessoa procura (FALTAM + lista solta no modo "o que ele quer") e
  // o que ela tem de repetida (REPETIDAS + lista solta no modo "o que eu
  // quero"). `importMode` diz como ler a parte sem cabeçalho.
  let currentTokens = [];
  let theirDupes = [];
  let parsedShare = null;
  let importMode = 'wants';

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

  // Ordem do álbum (pra o texto copiado sair agrupado por time, na ordem das
  // páginas, e não na ordem em que a pessoa escreveu).
  const ALBUM_ORDER = {};
  Object.keys(ALL_STICKERS).forEach((key, i) => { ALBUM_ORDER[key] = i; });

  // "Flamengo: 4, 6, 8" — uma linha por time.
  function tokensByTeamText(tokens) {
    const lines = [];
    let team = null;
    let labels = [];
    tokens.slice().sort((a, b) => ALBUM_ORDER[a.key] - ALBUM_ORDER[b.key]).forEach((t) => {
      if (t.teamName !== team) {
        if (labels.length) lines.push(`${team}: ${labels.join(', ')}`);
        team = t.teamName;
        labels = [];
      }
      labels.push(t.label);
    });
    if (labels.length) lines.push(`${team}: ${labels.join(', ')}`);
    return lines.join('\n');
  }

  function matchesSectionText() {
    const matches = currentMatches();
    return `Tenho pra te dar (${matches.length}):\n` + (matches.length ? tokensByTeamText(matches) : 'nenhuma');
  }

  function needsSectionText() {
    const needs = currentNeeds();
    return `Quero de você (${needs.length}):\n` + (needs.length ? tokensByTeamText(needs) : 'nenhuma');
  }

  function copyMatches() {
    copyText(matchesSectionText(), 'Copiado: o que você tem pra dar!');
  }

  function copyNeeds() {
    copyText(needsSectionText(), 'Copiado: o que você quer dele!');
  }

  // Junta as análises que estão na tela (uma ou as duas).
  function copyImportResult() {
    const parts = [];
    if (currentTokens.length > 0) parts.push(matchesSectionText());
    if (theirDupes.length > 0) parts.push(needsSectionText());
    if (parts.length === 0) {
      showToast('Nenhuma figurinha reconhecida pra copiar.');
      return;
    }
    copyText('Troca Brasileirão 2026\n\n' + parts.join('\n\n'), 'Resultado copiado!');
  }

  function renderImportMatches() {
    const block = document.getElementById('importMatchesBlock');
    const wrap = document.getElementById('importMatches');
    const matchSummary = document.getElementById('importMatchSummary');
    const separateAllBtn = document.getElementById('separateAllBtn');
    wrap.innerHTML = '';
    block.classList.toggle('hidden', currentTokens.length === 0);
    if (currentTokens.length === 0) return;

    const matches = currentMatches();

    if (matches.length === 0) {
      matchSummary.textContent = 'Você não tem nenhuma dessas como repetida no momento.';
      matchSummary.classList.remove('has-matches');
      separateAllBtn.classList.add('hidden');
      return;
    }

    matchSummary.textContent = `Você tem ${matches.length} dessas repetida(s) — dá pra oferecer em troca!`;
    matchSummary.classList.add('has-matches');
    separateAllBtn.classList.remove('hidden');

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

  function analyzeImport(mode) {
    importMode = mode;
    document.querySelectorAll('#importOverlay [data-import-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.importMode === mode));
    });
    parsedShare = parseShare(document.getElementById('importText').value);
    const uniq = (list) => {
      const seen = new Set();
      return list.filter((t) => !seen.has(t.key) && seen.add(t.key));
    };
    currentTokens = uniq([...(mode === 'wants' ? parsedShare.other : []), ...parsedShare.missing]);
    theirDupes = uniq([...parsedShare.dupes, ...(mode === 'gives' ? parsedShare.other : [])]);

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
    document.getElementById('applyDupeBtn').classList.toggle('hidden', hasSections || mode !== 'wants');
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

  function openExport() {
    rememberFocus();
    document.getElementById('exportOverlay').classList.remove('hidden');
    syncHistory();
    document.querySelector('#exportOverlay [data-export-format]').focus();
  }

  function closeExport() {
    document.getElementById('exportOverlay').classList.add('hidden');
    syncHistory();
  }

  // ---- ZIP mínimo (sem compressão) ----
  // O backup tem poucos KB, então "store" basta. E precisa ser síncrono: o
  // share() do celular só funciona colado no toque do usuário, e esperar um
  // CompressionStream fazia o Safari recusar o compartilhamento.
  let crcTable = null;
  function crc32(bytes) {
    if (!crcTable) {
      crcTable = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        crcTable[n] = c >>> 0;
      }
    }
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  function buildZip(fileName, text) {
    const enc = new TextEncoder();
    const name = enc.encode(fileName);
    const data = enc.encode(text);
    const crc = crc32(data);
    const d = new Date();
    const dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);       // versão necessária
    local.setUint16(6, 0x0800, true);   // nome em UTF-8
    local.setUint16(8, 0, true);        // store
    local.setUint16(10, dosTime, true);
    local.setUint16(12, dosDate, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    local.setUint16(28, 0, true);

    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    central.setUint16(6, 20, true);
    central.setUint16(8, 0x0800, true);
    central.setUint16(10, 0, true);
    central.setUint16(12, dosTime, true);
    central.setUint16(14, dosDate, true);
    central.setUint32(16, crc, true);
    central.setUint32(20, data.length, true);
    central.setUint32(24, data.length, true);
    central.setUint16(28, name.length, true);
    central.setUint32(42, 0, true);     // offset do header local

    const cdOffset = 30 + name.length + data.length;
    const cdSize = 46 + name.length;
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, 1, true);
    end.setUint16(10, 1, true);
    end.setUint32(12, cdSize, true);
    end.setUint32(16, cdOffset, true);

    return new Blob([local, name, data, central, name, end], { type: 'application/zip' });
  }

  // Lê o primeiro .json/.txt de dentro do zip (store ou deflate — zips feitos
  // pelo celular/computador costumam vir com deflate).
  async function readZipText(buffer) {
    const view = new DataView(buffer);
    let eocd = -1;
    for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 22 - 65535); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('zip sem diretório central');
    const count = view.getUint16(eocd + 10, true);
    let p = view.getUint32(eocd + 16, true);
    const dec = new TextDecoder();
    for (let n = 0; n < count; n++) {
      if (view.getUint32(p, true) !== 0x02014b50) break;
      const method = view.getUint16(p + 10, true);
      const compSize = view.getUint32(p + 20, true);
      const nameLen = view.getUint16(p + 28, true);
      const extraLen = view.getUint16(p + 30, true);
      const commentLen = view.getUint16(p + 32, true);
      const localOffset = view.getUint32(p + 42, true);
      const name = dec.decode(new Uint8Array(buffer, p + 46, nameLen));
      p += 46 + nameLen + extraLen + commentLen;
      if (!/\.(json|txt)$/i.test(name) || /(^|\/)(__MACOSX|\.)/.test(name)) continue;
      const start = localOffset + 30 + view.getUint16(localOffset + 26, true) + view.getUint16(localOffset + 28, true);
      const raw = new Uint8Array(buffer, start, compSize);
      if (method === 0) return dec.decode(raw);
      if (method === 8 && window.DecompressionStream) {
        const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return await new Response(stream).text();
      }
      throw new Error('compressão do zip não suportada: ' + method);
    }
    throw new Error('nenhum .json/.txt dentro do zip');
  }

  function exportData(format) {
    const payload = {
      app: 'figurinhas-brasileirao-2026',
      version: DATA_VERSION,
      exportedAt: new Date().toISOString(),
      state: { items: state.items, tradeLists: state.tradeLists },
    };
    const json = JSON.stringify(payload, null, 2);
    const baseName = `figurinhas-brasileirao-2026-${new Date().toISOString().slice(0, 10)}`;

    let file;
    if (format === 'zip') {
      file = new File([buildZip(baseName + '.json', json)], baseName + '.zip', { type: 'application/zip' });
    } else if (format === 'txt') {
      file = new File([json], baseName + '.txt', { type: 'text/plain' });
    } else {
      file = new File([json], baseName + '.json', { type: 'application/json' });
    }

    // Download normal. O revoke fica pra depois: no celular o download começa
    // de forma assíncrona e revogar logo após o click() cancelava tudo em
    // silêncio ("não acontece nada").
    function download(note) {
      try {
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        showToast(note || 'Dados exportados!');
      } catch (e) {
        console.warn('Download do backup falhou, copiando o texto.', e);
        copyText(json, 'Backup copiado — cole num lugar seguro (ex: WhatsApp pra você mesmo).');
      }
    }

    // No celular, a folha de compartilhar manda o arquivo direto pro WhatsApp,
    // Drive etc. Se o navegador não deixa compartilhar esse formato (o Chrome
    // do Android só aceita .txt dos três), baixa e avisa como mandar.
    if (window.matchMedia('(pointer: coarse)').matches && navigator.share) {
      let ok = false;
      try { ok = !!navigator.canShare && navigator.canShare({ files: [file] }); } catch (e) { ok = false; }
      if (ok) {
        navigator.share({ files: [file], title: 'Backup Figurinhas Brasileirão 2026' }).catch((e) => {
          if (!e || e.name !== 'AbortError') download();
        });
        return;
      }
      download(`Arquivo .${format} baixado. No WhatsApp: clipe › Documento. (Pra mandar direto pelo compartilhar, use TXT.)`);
      return;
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

  // Aceita .json, .txt e .zip (reconhece o zip pelos bytes "PK", não pelo
  // nome: o WhatsApp às vezes renomeia o arquivo ao baixar).
  async function readImportFile(file) {
    const buffer = await file.arrayBuffer();
    const head = new Uint8Array(buffer, 0, Math.min(2, buffer.byteLength));
    if (head[0] === 0x50 && head[1] === 0x4b) return readZipText(buffer);
    return new TextDecoder().decode(buffer);
  }

  function importDataFromFile(file) {
    readImportFile(file).then((text) => {
      let incoming;
      try {
        const parsed = JSON.parse(text.replace(/^﻿/, ''));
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
    }).catch((e) => {
      console.warn('Falha ao abrir arquivo de importação.', e);
      showToast('Não consegui abrir esse arquivo. Use o .json, .txt ou .zip exportado pelo app.');
    });
  }

  // ---------- Lista compacta de faltantes ----------
  // Só os números que faltam, por série e time — pra conferir na banca,
  // mandar pra alguém ou imprimir. Mesmo formato do "Copiar as que faltam".

  function missingBySection() {
    return SECTIONS.map((section) => ({ title: section.title, blocks: listBlocks(section.teams, missingLabel) }))
      .filter((s) => s.blocks.length > 0);
  }

  function buildMissingText() {
    const s = computeSummary();
    const head = `Brasileirão 2026 — faltam ${s.totalCodes - s.ownedCodes} figurinhas e ${s.totalCards - s.ownedCards} cards`;
    return [head].concat(missingBySection().map((sec) => sec.title.toUpperCase() + '\n' + sec.blocks.join('\n\n'))).join('\n\n');
  }

  function renderMissingList() {
    const s = computeSummary();
    document.getElementById('missingSummary').textContent =
      `Faltam ${s.totalCodes - s.ownedCodes} de ${s.totalCodes} figurinhas · ${s.totalCards - s.ownedCards} de ${s.totalCards} cards`;
    const content = document.getElementById('missingContent');
    content.textContent = '';
    const sections = missingBySection();
    if (sections.length === 0) {
      const p = document.createElement('p');
      p.className = 'hint';
      p.textContent = 'Não falta nada. Álbum completo!';
      content.appendChild(p);
      return;
    }
    sections.forEach((sec) => {
      const h3 = document.createElement('h3');
      h3.className = 'missing-section';
      h3.textContent = sec.title;
      content.appendChild(h3);
      const dl = document.createElement('dl');
      dl.className = 'missing-grid';
      sec.blocks.forEach((b) => {
        const [code, ...lines] = b.split('\n');
        const dt = document.createElement('dt');
        dt.textContent = code;
        const dd = document.createElement('dd');
        dd.textContent = lines.join(', ');
        dl.append(dt, dd);
      });
      content.appendChild(dl);
    });
  }

  function openMissingList() {
    rememberFocus();
    renderMissingList();
    document.getElementById('missingOverlay').classList.remove('hidden');
    syncHistory();
    document.getElementById('closeMissingBtn').focus();
  }

  function closeMissingList() {
    document.getElementById('missingOverlay').classList.add('hidden');
    syncHistory();
  }

  function printMissingList() {
    document.body.classList.add('print-missing');
    window.print();
    document.body.classList.remove('print-missing');
  }

  // ---------- Scanner (câmera + OCR do número no verso) ----------
  //
  // O verso de toda figurinha numerada tem o número grande num quadro branco
  // sobre um fundo cinza. A cada quadro do vídeo: recorta a área da mira,
  // ACHA o quadro branco ali dentro (não precisa encher a mira — numa foto
  // normal de celular o quadro ocupa só ~1/3 da largura), isola os dígitos e
  // passa pro OCR (Tesseract.js, baixado do CDN só na primeira abertura).
  // Uma leitura vale quando se repete SCAN_STABLE_READS vezes seguidas; a
  // mesma figurinha parada não conta de novo até sair da frente por
  // SCAN_REARM_MS (ou outro número ser contado).
  //
  // Lê número solto (jogador) ou com prefixo: CB (especiais), M (mascotes)
  // e E (escudos). Se a leitura não firma em SCAN_SUGGEST_AFTER_MS, mostra
  // botões com os palpites mais prováveis pra tocar no certo.
  //
  // Modos: "coleção" soma no álbum (NOVA/REPETIDA); "troca" só confere se você
  // precisa (PRECISO/JÁ TENHO) — pra olhar o monte do amigo sem mexer em nada.

  const OCR_SRC = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  const SCAN_INTERVAL_MS = 200;
  // Marcar sozinho só com leitura muito firme: errar (ex. 359 no lugar de
  // 357) é pior que pedir um toque nos palpites.
  const SCAN_MIN_CONF_BOX = 85; // quadro branco localizado: leitura mais confiável
  const SCAN_MIN_CONF = 90;
  const SCAN_MIN_SYMBOL_CONF = 75; // cada dígito também precisa estar firme
  const SCAN_CONFLICT_CONF = 55; // leitura diferente acima disso = dúvida, não marca sozinho
  const SCAN_STABLE_READS = 3;
  const SCAN_REARM_MS = 2000;
  const SCAN_DETECT_MAX = 360; // lado maior da imagem usada pra achar o quadro
  const SCAN_CROP_HEIGHT = 160;
  const SCAN_DIGIT_HEIGHT = 64;
  const SCAN_LOG_KEY = 'figurinhas-brasileirao-2026-scanlog';
  const SCAN_MODE_KEY = 'figurinhas-brasileirao-2026-scanmode';
  const SCAN_LOG_MAX = 300;
  const SCAN_SUGGEST_AFTER_MS = 900; // sem leitura firme por esse tempo: mostra palpites
  const SCAN_SUGGEST_WINDOW_MS = 4000; // leituras recentes que entram nos palpites
  const SCAN_SUGGEST_MAX = 6;
  const SCAN_SUGGEST_SWAP = 1.5; // novo palpite só substitui se tiver 1,5x a força do pior
  const SCAN_FIX_MS = 6000; // quanto tempo fica o "Não é essa?" depois de marcar sozinho
  const SCAN_GONE_MS = 1000; // sem nada na mira por esse tempo = figurinha saiu
  const SCAN_PREFIXES = ['CB', 'M', 'E'];

  let ocrWorkerPromise = null;
  const scan = {
    active: false,
    stream: null,
    timer: null,
    candidate: null,
    candidateHits: 0,
    lastCounted: null,
    lastSeenAt: 0,
    mode: 'colecao',
    sessionStart: 0,
    need: [], // modo troca: chaves que você precisa, na ordem em que apareceram
    torchOn: false,
    zoomLevels: null, // [1, 2] quando a câmera tem zoom
    zoomIndex: 0,
    canvas: null,
    workCanvas: null,
    detectCanvas: null,
    audio: null,
    resultTimer: null,
    debug: false,
    tooClose: false,
    clearArmed: false,
    guesses: [], // [{ at, list: [[key, peso], ...] }] das leituras recentes
    viewStart: 0, // quando apareceu algo na mira (0 = nada)
    lastShotAt: 0,
    suggestSlots: [], // palpites na tela, na ordem dos botões
    seenOther: new Set(), // figurinhas lidas desde que esta apareceu na mira
    fix: null, // { key } enquanto mostra "Não é essa?"
    fixTimer: null,
    confirmKey: null, // leitura em andamento que dá pra confirmar com um toque
    typing: false, // campo de digitar aberto: câmera pausada
    typePrefix: '',
  };

  // ---- Histórico persistente ----

  let scanLog = null;

  function getScanLog() {
    if (scanLog) return scanLog;
    scanLog = [];
    try {
      const raw = JSON.parse(localStorage.getItem(SCAN_LOG_KEY) || '[]');
      if (Array.isArray(raw)) {
        scanLog = raw.filter((e) => e && typeof e.key === 'string' && Number.isFinite(e.at) && typeof e.result === 'string');
      }
    } catch (e) { /* começa vazio */ }
    return scanLog;
  }

  function saveScanLog() {
    try {
      localStorage.setItem(SCAN_LOG_KEY, JSON.stringify(getScanLog().slice(0, SCAN_LOG_MAX)));
    } catch (e) { /* segue sem salvar */ }
  }

  function logScan(key, result) {
    const log = getScanLog();
    log.unshift({ key, at: Date.now(), mode: scan.mode, result });
    if (log.length > SCAN_LOG_MAX) log.length = SCAN_LOG_MAX;
    saveScanLog();
  }

  // ---- OCR ----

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
          tessedit_char_whitelist: '0123456789' + [...new Set(SCAN_PREFIXES.join(''))].join(''),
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

  // ---- Câmera ----

  function setScanStatus(msg) {
    const el = document.getElementById('scanStatus');
    el.textContent = msg;
    el.classList.toggle('hidden', !msg);
  }

  function videoTrack() {
    return scan.stream ? scan.stream.getVideoTracks()[0] : null;
  }

  function stopCamera() {
    clearTimeout(scan.timer);
    scan.timer = null;
    if (scan.stream) scan.stream.getTracks().forEach((t) => t.stop());
    scan.stream = null;
    scan.torchOn = false;
    scan.zoomLevels = null;
    document.getElementById('scanVideo').srcObject = null;
    const torchBtn = document.getElementById('scanTorchBtn');
    torchBtn.classList.add('hidden');
    torchBtn.setAttribute('aria-pressed', 'false');
    document.getElementById('scanZoomBtn').classList.add('hidden');
  }

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setScanStatus('Câmera indisponível neste navegador.');
      return;
    }
    setScanStatus('Abrindo câmera…');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
    } catch (e) {
      if (!scan.active) return;
      const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
      setScanStatus(denied
        ? 'Sem permissão pra câmera. Libere nas configurações do navegador.'
        : 'Não consegui abrir a câmera.');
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
    setupCameraControls();

    setScanStatus('Carregando leitor… (só a primeira vez demora)');
    try {
      await loadOcr();
    } catch (e) {
      console.warn('Falha ao carregar o OCR.', e);
      if (scan.active) setScanStatus('Não consegui baixar o leitor (sem internet?).');
      return;
    }
    if (!scan.active || scan.stream !== stream) return;
    setScanStatus('Procurando número…');
    scheduleScan();
  }

  // Foco contínuo, lanterna e zoom quando a câmera oferece. Com zoom 2× dá
  // pra segurar a figurinha mais longe, onde o celular consegue focar.
  function setupCameraControls() {
    const track = videoTrack();
    const caps = track && track.getCapabilities ? track.getCapabilities() : {};
    if (Array.isArray(caps.focusMode) && caps.focusMode.includes('continuous')) {
      track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
    }
    document.getElementById('scanTorchBtn').classList.toggle('hidden', !caps.torch);
    if (caps.zoom && caps.zoom.max >= 1.5) {
      const min = caps.zoom.min || 1;
      scan.zoomLevels = [Math.max(min, 1), Math.min(caps.zoom.max, 2)];
      scan.zoomIndex = 1;
      applyZoom();
      document.getElementById('scanZoomBtn').classList.remove('hidden');
    }
  }

  function applyZoom() {
    const track = videoTrack();
    if (!track || !scan.zoomLevels) return;
    const level = scan.zoomLevels[scan.zoomIndex];
    track.applyConstraints({ advanced: [{ zoom: level }] }).catch(() => {});
    // O botão mostra pra qual zoom ele vai trocar.
    const other = scan.zoomLevels[1 - scan.zoomIndex];
    document.getElementById('scanZoomBtn').textContent = (Math.round(other * 10) / 10) + '×';
  }

  function toggleZoom() {
    if (!scan.zoomLevels) return;
    scan.zoomIndex = 1 - scan.zoomIndex;
    applyZoom();
  }

  function toggleTorch() {
    const track = videoTrack();
    if (!track) return;
    const next = !scan.torchOn;
    track.applyConstraints({ advanced: [{ torch: next }] }).then(() => {
      scan.torchOn = next;
      document.getElementById('scanTorchBtn').setAttribute('aria-pressed', String(next));
    }).catch(() => showToast('Não deu pra ligar a lanterna.'));
  }

  // ---- Abrir / fechar / modo ----

  function setScanMode(mode) {
    scan.mode = mode === 'troca' ? 'troca' : 'colecao';
    try { localStorage.setItem(SCAN_MODE_KEY, scan.mode); } catch (e) { /* ignora */ }
    document.querySelectorAll('#scanOverlay [data-scan-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.scanMode === scan.mode));
    });
    document.getElementById('scanOverlay').classList.toggle('mode-troca', scan.mode === 'troca');
    // Trocar de modo libera a figurinha que está na frente pra ser lida de novo.
    scan.lastCounted = null;
    document.getElementById('scanResult').classList.add('hidden');
    renderScanSession();
  }

  function openScanner() {
    rememberFocus();
    scan.active = true;
    scan.candidate = null;
    scan.candidateHits = 0;
    scan.lastCounted = null;
    endFix();
    clearSuggest();
    scan.sessionStart = Date.now();
    scan.need = [];
    let savedMode = 'colecao';
    try { savedMode = localStorage.getItem(SCAN_MODE_KEY) || 'colecao'; } catch (e) { /* padrão */ }
    document.getElementById('scanResult').classList.add('hidden');
    document.getElementById('scanOverlay').classList.remove('hidden');
    document.body.classList.add('scan-open');
    setScanMode(savedMode);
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
    endFix();
    clearSuggest();
    closeTypeBar();
    hideConfirm();
    document.getElementById('scanOverlay').classList.add('hidden');
    document.body.classList.remove('scan-open');
    syncHistory();
    renderAll();
  }

  // ---- Leitura ----

  function scheduleScan() {
    clearTimeout(scan.timer);
    scan.timer = setTimeout(scanTick, SCAN_INTERVAL_MS);
  }

  async function scanTick() {
    scan.timer = null;
    if (!scan.active || !scan.stream) return;
    const video = document.getElementById('scanVideo');
    // Digitando: a câmera não lê (nem marca) até fechar o campo.
    if (!scan.typing && video.readyState >= 2 && video.videoWidth > 0) {
      try {
        const worker = await loadOcr();
        const shot = grabNumber(video);
        if (!shot) {
          showScanDebug(null, scan.tooClose ? 'perto demais' : 'sem número na mira');
          noteNothing();
          handleRead(null);
          if (scan.tooClose && !scan.lastCounted) setScanStatus('Afaste um pouco a figurinha');
        } else {
          const { data } = await worker.recognize(shot.canvas);
          const text = (data && data.text ? data.text : '').replace(/\s+/g, '');
          showScanDebug(shot.canvas, `Li "${text}" · ${Math.round(data.confidence || 0)}% · quadro ${shot.boxFound ? 'achado' : 'não achado'}`);
          if (!scan.lastCounted && document.getElementById('scanStatus').textContent.startsWith('Afaste')) {
            setScanStatus('Procurando número…');
          }
          if (scan.active) {
            noteGuesses(text, data);
            handleRead(parseRead(text, data, shot.boxFound));
          }
        }
      } catch (e) {
        console.warn('Falha numa leitura do scanner.', e);
      }
    }
    if (scan.active && scan.stream) scheduleScan();
  }

  // Área do vídeo (em pixels do vídeo) por trás da mira, com folga em volta —
  // o vídeo usa object-fit: cover, então desconta o corte e a escala.
  function guideSourceRect(video) {
    const vr = video.getBoundingClientRect();
    const gr = document.querySelector('#scanOverlay .scan-guide').getBoundingClientRect();
    const iw = video.videoWidth;
    const ih = video.videoHeight;
    if (!vr.width || !vr.height || !gr.width) return null;
    const scale = Math.max(vr.width / iw, vr.height / ih);
    const offX = (vr.width - iw * scale) / 2;
    const offY = (vr.height - ih * scale) / 2;
    const slack = 0.2;
    const gw = gr.width / scale;
    const gh = gr.height / scale;
    let x = (gr.left - vr.left - offX) / scale - gw * slack;
    let y = (gr.top - vr.top - offY) / scale - gh * slack;
    let w = gw * (1 + 2 * slack);
    let h = gh * (1 + 2 * slack);
    x = Math.max(0, x);
    y = Math.max(0, y);
    w = Math.min(w, iw - x);
    h = Math.min(h, ih - y);
    if (w < 16 || h < 16) return null;
    return { x, y, w, h };
  }

  // Devolve { canvas, boxFound } com os dígitos prontos pro OCR, ou null.
  function grabNumber(video) {
    const area = guideSourceRect(video);
    if (!area) return null;
    if (!scan.canvas) {
      scan.canvas = document.createElement('canvas');
      scan.workCanvas = document.createElement('canvas');
      scan.detectCanvas = document.createElement('canvas');
    }
    const box = findWhiteBox(video, area);
    // Dentro do quadro achado, tira uma beirada pra não pegar a borda dele;
    // sem quadro, usa a mira inteira (o isolateDigits apaga o que encosta na
    // borda do recorte).
    const src = box
      ? { x: box.x + box.w * 0.06, y: box.y + box.h * 0.08, w: box.w * 0.88, h: box.h * 0.84 }
      : area;
    const work = scan.workCanvas;
    work.height = SCAN_CROP_HEIGHT;
    work.width = Math.max(8, Math.round(src.w * (SCAN_CROP_HEIGHT / src.h)));
    const wctx = work.getContext('2d', { willReadFrequently: true });
    wctx.imageSmoothingQuality = 'high';
    wctx.drawImage(video, src.x, src.y, src.w, src.h, 0, 0, work.width, work.height);
    const canvas = isolateDigits(wctx, work.width, work.height, scan.canvas);
    return canvas ? { canvas, boxFound: !!box } : null;
  }

  function toGray(px, n) {
    const gray = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      gray[i] = (px[i * 4] * 299 + px[i * 4 + 1] * 587 + px[i * 4 + 2] * 114) / 1000 | 0;
    }
    return gray;
  }

  function otsuThreshold(gray) {
    const hist = new Uint32Array(256);
    for (let i = 0; i < gray.length; i++) hist[gray[i]]++;
    const n = gray.length;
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
    return threshold;
  }

  // Acha o quadro branco do número: a maior mancha CLARA e "cheia" (não um
  // anel como a margem branca da figurinha), com formato de retângulo
  // deitado. Trabalha numa versão reduzida da área e devolve o retângulo em
  // pixels do vídeo, ou null.
  function findWhiteBox(video, area) {
    const k = Math.min(1, SCAN_DETECT_MAX / Math.max(area.w, area.h));
    const W = Math.max(8, Math.round(area.w * k));
    const H = Math.max(8, Math.round(area.h * k));
    const c = scan.detectCanvas;
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(video, area.x, area.y, area.w, area.h, 0, 0, W, H);
    const n = W * H;
    const gray = toGray(ctx.getImageData(0, 0, W, H).data, n);

    // Limiar do "claro": entre a mediana e o topo do histograma. Se quase
    // tudo é claro (quadro maior que a mira), não há o que localizar.
    const sorted = Array.from(gray).sort((a, b) => a - b);
    const p50 = sorted[n >> 1];
    const p95 = sorted[Math.floor(n * 0.95)];
    // Quase tudo claro = o quadro branco é maior que a mira (perto demais).
    scan.tooClose = p95 - p50 < 40 && p50 > 150;
    if (p95 - p50 < 40) return null;
    const bright = (p50 + p95) / 2;

    const label = new Int32Array(n);
    let bestBox = null;
    let bestCount = 0;
    const stack = [];
    let next = 0;
    for (let start = 0; start < n; start++) {
      if (label[start] || gray[start] < bright) continue;
      next++;
      label[start] = next;
      stack.push(start);
      let count = 0;
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      while (stack.length) {
        const p = stack.pop();
        count++;
        const x = p % W;
        const y = (p / W) | 0;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        const nb = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1];
        for (let j = 0; j < 4; j++) {
          const q = nb[j];
          if (q >= 0 && !label[q] && gray[q] >= bright) {
            label[q] = next;
            stack.push(q);
          }
        }
      }
      const bw = x1 - x0 + 1;
      const bh = y1 - y0 + 1;
      // Os dígitos são buracos dentro do quadro, então a mancha não é 100%
      // cheia; a margem da figurinha (um anel) fica bem abaixo disso.
      const fill = count / (bw * bh);
      const aspect = bw / bh;
      if (count < n * 0.02 || fill < 0.55 || aspect < 0.8 || aspect > 2.6) continue;
      if (bw >= W - 2 && bh >= H - 2) continue; // é a área inteira, não um quadro
      if (count > bestCount) {
        bestCount = count;
        bestBox = { x: x0, y: y0, w: bw, h: bh };
      }
    }
    if (!bestBox) return null;
    return {
      x: area.x + bestBox.x / k,
      y: area.y + bestBox.y / k,
      w: bestBox.w / k,
      h: bestBox.h / k,
    };
  }

  // Deixa só os dígitos: preto-e-branco (o número é sempre escuro no quadro
  // branco), apaga o que encosta na borda do recorte, recorta justo e
  // redimensiona pra uma altura fixa com margem branca. null = nada de texto.
  function isolateDigits(ctx, W, H, out) {
    const img = ctx.getImageData(0, 0, W, H);
    const px = img.data;
    const n = W * H;
    const gray = toGray(px, n);
    const threshold = otsuThreshold(gray);
    const ink = new Uint8Array(n);
    for (let i = 0; i < n; i++) ink[i] = gray[i] <= threshold ? 1 : 0;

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

  // Chave da figurinha pra prefixo ('' / CB / M / E) + número, se existir no
  // álbum (CB2, M6, E5, 45). Cards usam chave "card:…", então não colidem.
  function scanKey(prefix, num) {
    const key = (prefix || '') + parseInt(num, 10);
    return ALL_STICKERS[key] ? key : null;
  }

  // Leitura válida = número de 1 a 3 dígitos, com ou sem prefixo exato,
  // confiança boa e figurinha que existe no álbum. Devolve a chave ou null.
  function literalKey(text) {
    const m = /^(CB|M|E)?(\d{1,3})$/.exec(text);
    return m ? scanKey(m[1], m[2]) : null;
  }

  // Símbolos do Tesseract (com as alternativas de cada um), quando batem
  // com o texto lido; senão [].
  function readSymbols(text, data) {
    const syms = data && Array.isArray(data.symbols) ? data.symbols : [];
    return syms.map((sy) => sy.text).join('').replace(/\s+/g, '') === text ? syms : [];
  }

  function parseRead(text, data, boxFound) {
    const key = literalKey(text);
    if (!key) return null;
    if (!((data.confidence || 0) >= (boxFound ? SCAN_MIN_CONF_BOX : SCAN_MIN_CONF))) return null;
    const syms = readSymbols(text, data);
    if (syms.some((sy) => !((sy.confidence || 0) >= SCAN_MIN_SYMBOL_CONF))) return null;
    return key;
  }

  // Teve leitura de OUTRA figurinha desde que esta apareceu na mira? Então
  // há dúvida (ex. 357 x 359) e quem decide é você, nos palpites.
  function hasConflict(key) {
    return [...scan.seenOther].some((k) => k !== key);
  }

  // ---- Palpites quando a leitura não firma ----
  //
  // Cada leitura (mesmo de confiança baixa) gera chaves possíveis com peso:
  // a leitura literal pesa mais; trocas comuns do OCR (C/B lidos como 8 ou
  // 0, prefixo perdido, lixo antes do número) pesam menos. Os pesos das
  // leituras recentes se somam e os mais fortes viram botões.

  const SCAN_PREFIX_FIX = { C: 'CB', B: 'CB', C8: 'CB', '0B': 'CB', '08': 'CB', CC: 'CB', BB: 'CB', CBB: 'CB', CCB: 'CB', MM: 'M', EE: 'E' };

  // Dígitos que o OCR costuma confundir, do mais pro menos provável.
  const SCAN_DIGIT_LOOKALIKE = {
    0: '869', 1: '74', 2: '7', 3: '85', 4: '91',
    5: '63', 6: '58', 7: '192', 8: '3609', 9: '8704',
  };
  const SCAN_LOOKALIKE_W = [0.2, 0.14, 0.1, 0.07];

  function guessKeys(text, syms) {
    const t = text.toUpperCase().replace(/[^0-9A-Z]/g, '');
    const m = /^([A-Z0-9]*?)(\d{1,3})$/.exec(t);
    if (!m) return [];
    const prefix = m[1];
    const digits = m[2];
    const out = new Map();
    const add = (key, w) => {
      if (key && !(out.get(key) >= w)) out.set(key, w);
    };
    if (prefix === '' || SCAN_PREFIXES.includes(prefix)) add(scanKey(prefix, digits), 1);
    if (SCAN_PREFIX_FIX[prefix]) add(scanKey(SCAN_PREFIX_FIX[prefix], digits), 0.6);
    add(scanKey('', digits), 0.3); // o prefixo era sujeira
    if ((prefix === 'C' || prefix === '0') && digits.length >= 2 && digits[0] === '8') {
      add(scanKey('CB', digits.slice(1)), 0.6); // "C" + "B" lido como 8
    }
    if (prefix === '' && digits.length >= 2) {
      const rest = digits.slice(1);
      if (digits[0] === '8') add(scanKey('CB', rest), 0.4); // "B" lido como 8
      if (digits[0] === '3') add(scanKey('E', rest), 0.25); // "E" lido como 3
      if (digits.startsWith('08') && digits.length >= 3) add(scanKey('CB', digits.slice(2)), 0.5);
    }
    if (prefix === '') SCAN_PREFIXES.forEach((p) => add(scanKey(p, digits), 0.15)); // prefixo sumiu
    // Um dígito trocado por outro parecido (357 lido como 359): usa as
    // alternativas que o próprio Tesseract considerou e a tabela acima.
    const okPrefix = prefix === '' || SCAN_PREFIXES.includes(prefix) ? prefix : SCAN_PREFIX_FIX[prefix];
    if (okPrefix !== undefined) {
      const symOk = syms && syms.length === t.length;
      for (let i = 0; i < digits.length; i++) {
        const swap = (d, w) => {
          if (d === digits[i] || !/^\d$/.test(d)) return;
          add(scanKey(okPrefix, digits.slice(0, i) + d + digits.slice(i + 1)), w);
        };
        if (symOk) {
          (syms[prefix.length + i].choices || []).forEach((c) => {
            if ((c.confidence || 0) >= 10) swap(String(c.text).trim(), 0.5 * c.confidence / 100);
          });
        }
        (SCAN_DIGIT_LOOKALIKE[digits[i]] || '').split('').forEach((d, j) => swap(d, SCAN_LOOKALIKE_W[j] || 0.05));
      }
    }
    return [...out];
  }

  function noteGuesses(text, data) {
    const now = Date.now();
    if (scan.fix && scan.fix.gone) endFix();
    if (!scan.viewStart) scan.viewStart = now;
    scan.lastShotAt = now;
    const conf = (data && data.confidence) || 0;
    const k = Math.max(0.2, Math.min(1, conf / 100));
    const list = guessKeys(text, readSymbols(text, data)).map(([key, w]) => [key, w * k]);
    if (list.length) scan.guesses.push({ at: now, list });
    const literal = literalKey(text);
    if (literal && conf >= SCAN_CONFLICT_CONF) scan.seenOther.add(literal);
    scan.guesses = scan.guesses.filter((g) => now - g.at <= SCAN_SUGGEST_WINDOW_MS);
    renderSuggest(now);
  }

  function noteNothing() {
    if (Date.now() - scan.lastShotAt <= SCAN_GONE_MS) return;
    // A figurinha saiu: o "Não é essa?" continua na tela, mas some quando a
    // próxima aparecer (pra um toque não desfazer a figurinha errada).
    if (scan.fix) scan.fix.gone = true;
    if (scan.viewStart) clearSuggest();
    hideConfirm(); // a figurinha saiu da frente
  }

  // Recomeça a contagem de "está demorando" (figurinha saiu ou foi contada).
  // Não mexe na faixa "Não é essa?" de uma marcação recente.
  function clearSuggest() {
    scan.guesses = [];
    scan.viewStart = 0;
    scan.seenOther = new Set();
    if (scan.fix) return;
    scan.suggestSlots = [];
    const el = document.getElementById('scanSuggest');
    if (el) el.classList.add('hidden');
  }

  function guessScoreMap() {
    const scores = new Map();
    scan.guesses.forEach((g) => g.list.forEach(([key, w]) => scores.set(key, (scores.get(key) || 0) + w)));
    return scores;
  }

  function guessScores() {
    return [...guessScoreMap()].sort((a, b) => b[1] - a[1]).map(([key]) => key);
  }

  function suggestBtn(key) {
    const meta = ALL_STICKERS[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'scan-suggest-btn';
    btn.dataset.key = key;
    const b = document.createElement('b');
    b.textContent = meta.label;
    const span = document.createElement('span');
    span.textContent = meta.isShield ? 'Escudo · ' + meta.teamName : meta.teamName;
    btn.append(b, span);
    btn.setAttribute('aria-label', `${meta.label}, ${span.textContent}`);
    return btn;
  }

  function fillSuggest(title, keys) {
    document.getElementById('scanSuggestTitle').textContent = title;
    const list = document.getElementById('scanSuggestList');
    list.textContent = '';
    keys.forEach((key) => list.appendChild(suggestBtn(key)));
    scan.suggestSlots = keys.slice();
    document.getElementById('scanSuggest').classList.remove('hidden');
  }

  // Os palpites ficam PARADOS no lugar: um novo só entra se for bem mais
  // provável (SCAN_SUGGEST_SWAP) que o pior da tela, e ocupa a vaga dele.
  // Nada é reordenado — assim o botão não foge do dedo.
  function updateSlots(scores) {
    const slots = scan.suggestSlots.slice();
    const score = (k) => scores.get(k) || 0;
    const ranked = [...scores].sort((a, b) => b[1] - a[1]).map(([k]) => k);
    ranked.forEach((k) => {
      if (slots.includes(k)) return;
      if (slots.length < SCAN_SUGGEST_MAX) {
        slots.push(k);
        return;
      }
      let worst = 0;
      for (let i = 1; i < slots.length; i++) if (score(slots[i]) < score(slots[worst])) worst = i;
      if (score(k) > score(slots[worst]) * SCAN_SUGGEST_SWAP + 0.05) slots[worst] = k;
    });
    return slots;
  }

  function renderSuggest(now) {
    if (scan.fix) return; // a faixa "Não é essa?" fica parada até sumir
    const el = document.getElementById('scanSuggest');
    const scores = guessScoreMap();
    let top = null;
    scores.forEach((w, k) => { if (!top || w > scores.get(top)) top = k; });
    // Só aparece depois de um tempo sem leitura firme, com pelo menos duas
    // leituras aproveitáveis, e se a mais provável não é a que acabou de ser
    // contada (a figurinha contada continua parada na frente).
    const showing = !el.classList.contains('hidden');
    const show = top !== null
      && now - scan.viewStart >= SCAN_SUGGEST_AFTER_MS
      && scan.guesses.length >= 2
      && (showing || top !== scan.lastCounted);
    if (!show) {
      el.classList.add('hidden');
      scan.suggestSlots = [];
      return;
    }
    if (!showing) {
      fillSuggest('Não consegui ter certeza. É qual?', updateSlots(scores));
      return;
    }
    // Já na tela: troca só o botão da vaga que mudou.
    const slots = updateSlots(scores);
    const list = document.getElementById('scanSuggestList');
    slots.forEach((k, i) => {
      if (scan.suggestSlots[i] === k) return;
      const old = list.children[i];
      if (old) old.replaceWith(suggestBtn(k));
      else list.appendChild(suggestBtn(k));
    });
    scan.suggestSlots = slots;
  }

  // Depois de marcar sozinho, oferece os parecidos por alguns segundos: se o
  // leitor errou (357 virou 359), um toque troca uma pela outra.
  function offerFix(key, scores) {
    const alts = [];
    const push = (k) => { if (k && k !== key && !alts.includes(k)) alts.push(k); };
    scores.forEach(push);
    guessKeys(ALL_STICKERS[key].label, []).forEach(([k]) => push(k));
    clearTimeout(scan.fixTimer);
    if (alts.length === 0) return;
    scan.fix = { key };
    scan.suggestSlots = [];
    fillSuggest(`Marquei ${ALL_STICKERS[key].label}. Não é essa? Toque na certa:`, alts.slice(0, SCAN_SUGGEST_MAX));
    scan.fixTimer = setTimeout(endFix, SCAN_FIX_MS);
  }

  function endFix() {
    clearTimeout(scan.fixTimer);
    scan.fix = null;
    scan.suggestSlots = [];
    document.getElementById('scanSuggest').classList.add('hidden');
  }

  // Desfaz a marcação errada (última do histórico com essa chave).
  function undoWrongHit(key) {
    const log = getScanLog();
    const i = log.findIndex((e) => !e.undone && e.at >= scan.sessionStart);
    const e = log[i];
    if (!e || e.key !== key) return;
    if (e.mode === 'colecao') {
      removeOne(e.key);
      afterChange([e.key]);
    } else if (e.result === 'preciso') {
      scan.need = scan.need.filter((k) => k !== e.key);
    }
    e.undone = true;
    saveScanLog();
  }

  // ---- Botão "É a 327" (embaixo, perto do dedão) ----
  //
  // Enquanto lê ("Lendo 327…"), dá pra confirmar na hora em vez de esperar
  // as leituras repetidas.

  function showConfirm(key) {
    if (scan.typing || key === scan.confirmKey) return;
    scan.confirmKey = key;
    const meta = ALL_STICKERS[key];
    const btn = document.getElementById('scanConfirmBtn');
    btn.textContent = '';
    const b = document.createElement('span');
    b.textContent = `É a ${meta.label}`;
    const small = document.createElement('small');
    small.textContent = meta.isShield ? 'Escudo · ' + meta.teamName : meta.teamName;
    btn.append(icon('check'), b, small);
    btn.setAttribute('aria-label', `Confirmar ${meta.label}, ${small.textContent}`);
    document.getElementById('scanConfirmRow').classList.remove('hidden');
  }

  function hideConfirm() {
    scan.confirmKey = null;
    document.getElementById('scanConfirmRow').classList.add('hidden');
  }

  // "Editar": abre o campo de digitar já com o número lido, pra corrigir.
  function editReading() {
    const key = scan.confirmKey;
    if (!key || !ALL_STICKERS[key]) return;
    const m = /^(CB|M|E)?(\d+)$/.exec(ALL_STICKERS[key].label);
    openTypeBar();
    if (!m) return;
    setTypePrefix(m[1] || '');
    const input = document.getElementById('scanTypeInput');
    input.value = m[2];
    input.select();
  }

  function confirmReading() {
    const key = scan.confirmKey;
    if (!key || !ALL_STICKERS[key]) return;
    scan.candidate = null;
    scan.candidateHits = 0;
    scan.lastCounted = key;
    scan.lastSeenAt = Date.now();
    registerScanHit(key);
  }

  // ---- Digitar o número (quando a câmera não consegue ler) ----

  function setTypePrefix(prefix) {
    scan.typePrefix = prefix;
    document.querySelectorAll('#scanTypeForm .scan-type-prefix').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.prefix === prefix));
    });
    document.getElementById('scanTypeInput').placeholder = prefix ? prefix + '1' : '357';
  }

  function openTypeBar() {
    scan.typing = true;
    hideConfirm();
    endFix();
    clearSuggest();
    document.getElementById('scanTypeForm').classList.remove('hidden');
    document.getElementById('scanTypeBtn').classList.add('hidden');
    document.getElementById('scanTypeBtn').setAttribute('aria-expanded', 'true');
    document.getElementById('scanTypeMsg').textContent = '';
    setScanStatus('Leitura pausada enquanto você digita');
    document.getElementById('scanTypeInput').focus();
  }

  function closeTypeBar() {
    scan.typing = false;
    const input = document.getElementById('scanTypeInput');
    input.value = '';
    input.blur();
    setTypePrefix('');
    document.getElementById('scanTypeForm').classList.add('hidden');
    const btn = document.getElementById('scanTypeBtn');
    btn.classList.remove('hidden');
    btn.setAttribute('aria-expanded', 'false');
    if (scan.active && scan.stream) setScanStatus('Procurando número…');
  }

  // Aceita "357", ou com prefixo escolhido nos botões, ou digitado junto
  // ("CB12", "m3", "e5") quando o teclado deixa.
  function submitTyped(e) {
    e.preventDefault();
    const input = document.getElementById('scanTypeInput');
    const raw = input.value.toUpperCase().replace(/[^0-9A-Z]/g, '');
    const m = /^(CB|M|E)?(\d{1,3})$/.exec(raw);
    const key = m ? scanKey(m[1] || scan.typePrefix || '', m[2]) : null;
    const msg = document.getElementById('scanTypeMsg');
    if (!key) {
      msg.textContent = raw ? `Não existe a figurinha ${(scan.typePrefix || '') + raw}.` : 'Digite o número.';
      input.select();
      return;
    }
    // A câmera não conta de novo a mesma figurinha se ela ainda estiver na frente.
    scan.candidate = null;
    scan.candidateHits = 0;
    scan.lastCounted = key;
    scan.lastSeenAt = Date.now();
    closeTypeBar();
    registerScanHit(key);
  }

  function pickSuggestion(e) {
    const btn = e.target.closest('.scan-suggest-btn');
    if (!btn || !ALL_STICKERS[btn.dataset.key]) return;
    const key = btn.dataset.key;
    if (scan.fix) {
      undoWrongHit(scan.fix.key);
      endFix();
    }
    scan.candidate = null;
    scan.candidateHits = 0;
    scan.lastCounted = key;
    scan.lastSeenAt = Date.now();
    registerScanHit(key);
  }

  function showScanDebug(canvas, text) {
    if (!scan.debug) return;
    const dc = document.getElementById('scanDebugCanvas');
    const dctx = dc.getContext('2d');
    dctx.fillStyle = '#fff';
    dctx.fillRect(0, 0, dc.width, dc.height);
    if (canvas) {
      const k = Math.min(dc.width / canvas.width, dc.height / canvas.height);
      const w = canvas.width * k;
      const h = canvas.height * k;
      dctx.drawImage(canvas, (dc.width - w) / 2, (dc.height - h) / 2, w, h);
    }
    document.getElementById('scanDebugText').textContent = text;
  }

  function toggleScanDebug() {
    scan.debug = !scan.debug;
    document.getElementById('scanDebug').classList.toggle('hidden', !scan.debug);
    document.getElementById('scanDebugBtn').setAttribute('aria-pressed', String(scan.debug));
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
      setScanStatus(`Já li a ${ALL_STICKERS[key].label}. Tire da frente pra ler outra igual.`);
      return;
    }
    if (key === scan.candidate) scan.candidateHits++;
    else {
      scan.candidate = key;
      scan.candidateHits = 1;
    }
    if (scan.candidateHits < SCAN_STABLE_READS) {
      setScanStatus(`Lendo ${ALL_STICKERS[key].label}…`);
      showConfirm(key);
      return;
    }
    if (hasConflict(key)) {
      setScanStatus('Não tenho certeza do número. Toque no certo aqui embaixo.');
      showConfirm(key);
      return;
    }
    scan.candidate = null;
    scan.candidateHits = 0;
    scan.lastCounted = key;
    scan.lastSeenAt = now;
    const scores = guessScores(); // registerScanHit limpa as leituras
    registerScanHit(key);
    offerFix(key, scores);
  }

  function registerScanHit(key) {
    hideConfirm();
    endFix();
    clearSuggest();
    const have = getCount(key);
    let result;
    if (scan.mode === 'troca') {
      result = have === 0 ? 'preciso' : 'tenho';
      if (result === 'preciso' && !scan.need.includes(key)) scan.need.push(key);
    } else {
      addOne(key);
      afterChange([key]);
      result = have === 0 ? 'nova' : 'repetida';
    }
    logScan(key, result);
    showScanResult(key, result, scan.mode === 'troca' ? have : have + 1);
    scanFeedback(result);
    renderScanSession();
  }

  const SCAN_RESULT_TEXT = {
    nova: { tag: 'NOVA!', sub: () => 'Vai pro álbum' },
    repetida: { tag: 'REPETIDA', sub: (n) => `Agora você tem ${n} (${n - 1} pra troca)` },
    preciso: { tag: 'PRECISO!', sub: () => 'Você não tem — pede essa' },
    tenho: { tag: 'JÁ TENHO', sub: (n) => `Você tem ${n}` },
  };

  function showScanResult(key, result, n) {
    const meta = ALL_STICKERS[key];
    const el = document.getElementById('scanResult');
    el.textContent = '';
    el.className = 'scan-result is-' + result;
    const tag = document.createElement('div');
    tag.className = 'scan-result-tag';
    tag.textContent = SCAN_RESULT_TEXT[result].tag;
    const line = document.createElement('div');
    line.className = 'scan-result-line';
    line.textContent = `${meta.label}${meta.isShield ? ' (escudo)' : ''} · ${meta.teamName}`;
    const sub = document.createElement('div');
    sub.className = 'scan-result-sub';
    sub.textContent = SCAN_RESULT_TEXT[result].sub(n);
    el.append(tag, line, sub);
    void el.offsetWidth; // reinicia a animação mesmo se o banner já estava visível
    el.classList.add('pop');
    clearTimeout(scan.resultTimer);
    scan.resultTimer = setTimeout(() => el.classList.add('hidden'), 2400);
    setScanStatus('Próxima!');
  }

  function scanFeedback(result) {
    const good = result === 'nova' || result === 'preciso';
    if (navigator.vibrate) navigator.vibrate(good ? [60] : [40, 70, 40]);
    const ac = scan.audio;
    if (!ac) return;
    const tones = good ? [[880, 0], [1320, 0.11]] : [[392, 0], [392, 0.16]];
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

  // ---- Placar da sessão, faixa "preciso de" e histórico ----

  const SCAN_TAG_LABEL = { nova: 'nova', repetida: 'repetida', preciso: 'preciso', tenho: 'já tenho' };

  function stickerLabel(key) {
    return ALL_STICKERS[key] ? ALL_STICKERS[key].label : key;
  }

  function renderScanSession() {
    const session = getScanLog().filter((e) => e.at >= scan.sessionStart && !e.undone);
    const count = (r) => session.filter((e) => e.result === r).length;
    const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
    const tally = document.getElementById('scanTally');
    if (session.length === 0) {
      tally.textContent = scan.mode === 'troca'
        ? 'Modo troca: passe as figurinhas do amigo pra ver quais você precisa.'
        : 'Aponte a câmera para o verso da figurinha.';
    } else if (scan.mode === 'troca') {
      tally.textContent = `${plural(count('preciso'), 'que você precisa', 'que você precisa')} · ${plural(count('tenho'), 'que já tem', 'que já tem')}`;
    } else {
      tally.textContent = `${plural(count('nova'), 'nova', 'novas')} · ${plural(count('repetida'), 'repetida', 'repetidas')}`;
    }

    const needBox = document.getElementById('scanNeed');
    const showNeed = scan.mode === 'troca' && scan.need.length > 0;
    needBox.classList.toggle('hidden', !showNeed);
    if (showNeed) {
      document.getElementById('scanNeedText').textContent =
        `Preciso de (${scan.need.length}): ` + scan.need.map(stickerLabel).join(', ');
    }
    renderScanLog();
  }

  function renderScanLog() {
    const list = document.getElementById('scanLog');
    list.textContent = '';
    const log = getScanLog();
    if (log.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'scan-log-empty';
      empty.textContent = 'Nenhuma leitura ainda.';
      list.appendChild(empty);
      return;
    }
    // Só a leitura mais recente (não desfeita) de cada figurinha no modo
    // coleção pode ser desfeita — desfazer uma antiga bagunçaria a contagem.
    const undoable = new Set();
    const seen = new Set();
    log.forEach((e, i) => {
      if (e.mode !== 'colecao' || e.undone || seen.has(e.key)) return;
      seen.add(e.key);
      undoable.add(i);
    });
    log.forEach((e, i) => {
      const li = document.createElement('li');
      li.className = 'scan-log-row' + (e.undone ? ' is-undone' : '');
      const time = document.createElement('span');
      time.className = 'scan-log-time';
      time.textContent = new Date(e.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const what = document.createElement('span');
      what.className = 'scan-log-what';
      const meta = ALL_STICKERS[e.key];
      what.textContent = `${stickerLabel(e.key)}${meta ? ' · ' + meta.teamName : ''}`;
      const tag = document.createElement('span');
      tag.className = 'scan-log-tag is-' + e.result;
      tag.textContent = e.undone ? 'desfeita' : SCAN_TAG_LABEL[e.result] || e.result;
      li.append(time, what, tag);
      if (undoable.has(i)) {
        const btn = document.createElement('button');
        btn.className = 'scan-log-undo';
        btn.textContent = 'Desfazer';
        btn.setAttribute('aria-label', `Desfazer leitura da ${stickerLabel(e.key)}`);
        btn.addEventListener('click', () => undoScanEntry(i));
        li.appendChild(btn);
      }
      list.appendChild(li);
    });
  }

  function undoScanEntry(index) {
    const e = getScanLog()[index];
    if (!e || e.undone || e.mode !== 'colecao') return;
    removeOne(e.key);
    afterChange([e.key]);
    e.undone = true;
    saveScanLog();
    // Se foi leitura errada com a figurinha ainda na frente, ela não deve
    // contar de novo sozinha: `lastCounted` continua como está.
    document.getElementById('scanResult').classList.add('hidden');
    renderScanSession();
    showToast(`Desfeito: ${stickerLabel(e.key)}`);
  }

  function clearScanLog() {
    const btn = document.getElementById('scanLogClearBtn');
    if (!scan.clearArmed) {
      scan.clearArmed = true;
      btn.textContent = 'Toque de novo pra limpar';
      setTimeout(() => {
        scan.clearArmed = false;
        btn.textContent = 'Limpar';
      }, 3000);
      return;
    }
    scan.clearArmed = false;
    btn.textContent = 'Limpar';
    scanLog = [];
    saveScanLog();
    renderScanSession();
  }

  function copyScanNeed() {
    if (scan.need.length === 0) return;
    copyText(scan.need.map(stickerLabel).join(', '), 'Lista do que você precisa copiada!');
  }

  function receiveScanNeed() {
    const keys = scan.need.slice();
    if (keys.length === 0) return;
    withUndo(`${keys.length} marcada${keys.length === 1 ? '' : 's'} como recebida${keys.length === 1 ? '' : 's'}.`, () => {
      keys.forEach((key) => addOne(key));
      afterChange(keys);
    });
    scan.need = [];
    renderScanSession();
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
    return ['listPickerOverlay', 'drawerOverlay', 'exportOverlay', 'importOverlay', 'myListsOverlay', 'scanOverlay', 'missingOverlay'].some(isOpen);
  }

  // Fecha só a camada de cima (o seletor de lista pode estar sobre as outras).
  function closeTopLayer() {
    if (isOpen('listPickerOverlay')) closeListPicker();
    else if (isOpen('drawerOverlay')) closeDrawer();
    else if (isOpen('exportOverlay')) closeExport();
    else if (isOpen('importOverlay')) closeImport();
    else if (isOpen('myListsOverlay')) closeMyLists();
    else if (isOpen('scanOverlay')) closeScanner();
    else if (isOpen('missingOverlay')) closeMissingList();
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
    if (isOpen('exportOverlay')) return document.querySelector('#exportOverlay .modal');
    if (isOpen('importOverlay')) return document.querySelector('#importOverlay .modal');
    if (isOpen('myListsOverlay')) return document.querySelector('#myListsOverlay .modal');
    if (isOpen('scanOverlay')) return document.querySelector('#scanOverlay .scan-panel');
    if (isOpen('missingOverlay')) return document.querySelector('#missingOverlay .modal');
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
    document.querySelectorAll('#importOverlay [data-import-mode]').forEach((btn) => {
      btn.addEventListener('click', () => analyzeImport(btn.dataset.importMode));
    });
    document.getElementById('copyNeedsBtn').addEventListener('click', copyNeeds);
    document.getElementById('copyResultBtn').addEventListener('click', copyImportResult);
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

    document.getElementById('missingListBtn').addEventListener('click', openMissingList);
    document.getElementById('closeMissingBtn').addEventListener('click', closeMissingList);
    document.getElementById('missingCopyBtn').addEventListener('click', () => copyText(buildMissingText(), 'Lista de faltantes copiada!'));
    document.getElementById('missingShareBtn').addEventListener('click', () => shareText(buildMissingText()));
    document.getElementById('missingPrintBtn').addEventListener('click', printMissingList);
    document.getElementById('missingOverlay').addEventListener('click', (ev) => {
      if (ev.target.id === 'missingOverlay') closeMissingList();
    });
    document.getElementById('scanOpenBtn').addEventListener('click', openScanner);
    document.getElementById('scanDrawerBtn').addEventListener('click', openScanner);
    document.getElementById('closeScanBtn').addEventListener('click', closeScanner);
    document.getElementById('scanTorchBtn').addEventListener('click', toggleTorch);
    document.getElementById('scanZoomBtn').addEventListener('click', toggleZoom);
    document.getElementById('scanDebugBtn').addEventListener('click', toggleScanDebug);
    document.getElementById('scanSuggestList').addEventListener('click', pickSuggestion);
    document.getElementById('scanTypeBtn').addEventListener('click', openTypeBar);
    document.getElementById('scanConfirmBtn').addEventListener('click', confirmReading);
    document.getElementById('scanEditBtn').addEventListener('click', editReading);
    document.getElementById('scanTypeCancel').addEventListener('click', closeTypeBar);
    document.getElementById('scanTypeForm').addEventListener('submit', submitTyped);
    document.getElementById('scanTypeForm').addEventListener('click', (e) => {
      const b = e.target.closest('.scan-type-prefix');
      if (!b) return;
      setTypePrefix(b.dataset.prefix);
      document.getElementById('scanTypeInput').focus();
    });
    document.getElementById('scanTypeInput').addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation(); // fecha só o campo, não o scanner
        closeTypeBar();
      }
    });
    document.getElementById('scanLogClearBtn').addEventListener('click', clearScanLog);
    document.getElementById('scanNeedCopyBtn').addEventListener('click', copyScanNeed);
    document.getElementById('scanNeedReceiveBtn').addEventListener('click', receiveScanNeed);
    document.querySelectorAll('#scanOverlay [data-scan-mode]').forEach((btn) => {
      btn.addEventListener('click', () => setScanMode(btn.dataset.scanMode));
    });

    document.getElementById('exportJsonBtn').addEventListener('click', openExport);
    document.getElementById('closeExportBtn').addEventListener('click', closeExport);
    document.getElementById('exportOverlay').addEventListener('click', (ev) => {
      if (ev.target.id === 'exportOverlay') closeExport();
    });
    document.querySelectorAll('#exportOverlay [data-export-format]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeExport();
        exportData(btn.dataset.exportFormat);
      });
    });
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
