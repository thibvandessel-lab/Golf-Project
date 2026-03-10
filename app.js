/**
 * Golf Group — Main application
 */

(function () {
  let data = loadData();

  // --- Routing ---
  const pages = {};
  $$('.page').forEach(p => { pages[p.id.replace('page-', '')] = p; });
  $$('.nav-link').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const hash = a.getAttribute('href').slice(1);
      navigate(hash);
    });
  });

  function navigate(pageId) {
    const map = {
      profiles: 'profiles',
      history: 'history',
      formats: 'formats',
      'game-creator': 'game-creator',
      'year-competition': 'year-competition',
      training: 'training',
    };
    const id = map[pageId] || 'profiles';
    Object.values(pages).forEach(p => p.classList.remove('active'));
    if (pages[id]) pages[id].classList.add('active');
    $$('.nav-link').forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + pageId));
    document.getElementById('nav-toggle')?.classList.remove('open');
    document.getElementById('main-nav')?.classList.remove('open');

    if (id === 'profiles') renderProfiles();
    if (id === 'history') renderHistory();
    if (id === 'formats') renderFormats();
    if (id === 'game-creator') renderGameCreator();
    if (id === 'year-competition') renderYearCompetition();
    if (id === 'training') renderTraining();
  }

  function initRoute() {
    const hash = (location.hash || '#profiles').slice(1);
    navigate(hash);
  }

  window.addEventListener('hashchange', initRoute);
  initRoute();

  // --- Profiles ---
  function renderProfiles() {
    const list = $('#profiles-list');
    list.innerHTML = '';
    data.players.forEach(p => {
      const card = el('div', { className: 'profile-card' }, [
        el('div', { className: 'profile-avatar' }, ['⛳']),
        el('h3', {}, [p.name]),
        el('p', { className: 'profile-hcp' }, [`Handicap: ${p.handicap}`]),
      ]);
      list.appendChild(card);
    });
  }

  // --- History ---
  function renderHistory() {
    const yearlyList = $('#history-yearly-list');
    const weekendsList = $('#history-weekends-list');
    if (!yearlyList || !weekendsList) return;

    yearlyList.innerHTML = '';
    const yearly = (data.historyYearlyCompetition || []).slice().sort((a, b) => (b.year || 0) - (a.year || 0));
    yearly.forEach(y => {
      const card = el('div', { className: 'history-card history-yearly-card' });
      card.appendChild(el('h4', {}, [String(y.year)]));
      const ol = el('ol', { className: 'top3-list' });
      (y.top3 || []).sort((a, b) => (a.rank || 0) - (b.rank || 0)).forEach(t => {
        const p = data.players.find(x => x.id === t.playerId);
        ol.appendChild(el('li', {}, [p ? p.name : t.playerId || '—']));
      });
      card.appendChild(ol);
      const editBtn = el('button', { type: 'button', className: 'btn btn-sm btn-outline' });
      editBtn.textContent = 'Edit';
      editBtn.onclick = () => openYearlyModal(y);
      card.appendChild(editBtn);
      const rmBtn = el('button', { type: 'button', className: 'btn btn-sm btn-danger history-remove' });
      rmBtn.textContent = 'Remove';
      rmBtn.onclick = () => { if (confirm('Remove this entry?')) { data.historyYearlyCompetition = (data.historyYearlyCompetition || []).filter(x => x.year !== y.year); saveData(data); renderHistory(); } };
      card.appendChild(rmBtn);
      yearlyList.appendChild(card);
    });
    if (yearly.length === 0) yearlyList.innerHTML = '<p class="empty">No yearly competition entries yet. Add via Admin.</p>';

    weekendsList.innerHTML = '';
    const weekends = (data.historyGolfWeekends || []).slice().sort((a, b) => (b.year || 0) - (a.year || 0));
    weekends.forEach(w => {
      const card = el('div', { className: 'history-card history-weekend-card' });
      card.appendChild(el('h4', {}, [w.destination + ' ' + w.year]));
      card.appendChild(el('p', { className: 'history-matchup' }, [w.team1 + ' vs ' + w.team2]));
      card.appendChild(el('p', { className: 'history-winners' }, ['Winners: ' + w.winningTeam]));
      if (w.winningPlayers && w.winningPlayers.length) {
        const ul = el('ul', { className: 'winning-players-list' });
        w.winningPlayers.forEach(n => ul.appendChild(el('li', {}, [n])));
        card.appendChild(ul);
      }
      if (w.recap) card.appendChild(el('p', { className: 'history-recap' }, [w.recap]));
      const editBtn = el('button', { type: 'button', className: 'btn btn-sm btn-outline' });
      editBtn.textContent = 'Edit';
      editBtn.onclick = () => openWeekendModal(w);
      card.appendChild(editBtn);
      const rmBtn = el('button', { type: 'button', className: 'btn btn-sm btn-danger history-remove' });
      rmBtn.textContent = 'Remove';
      rmBtn.onclick = () => { if (confirm('Remove this golf weekend?')) { data.historyGolfWeekends = (data.historyGolfWeekends || []).filter(x => x.id !== w.id); saveData(data); renderHistory(); } };
      card.appendChild(rmBtn);
      weekendsList.appendChild(card);
    });
    if (weekends.length === 0) weekendsList.innerHTML = '<p class="empty">No golf weekends yet. Add via Admin.</p>';
  }

  function openYearlyModal(edit) {
    const y = edit || {};
    $('#yearly-year').value = y.year || new Date().getFullYear();
    const opts = '<option value="">—</option>' + data.players.map(p => '<option value="' + p.id + '">' + p.name + '</option>').join('');
    $('#yearly-1st').innerHTML = opts;
    $('#yearly-2nd').innerHTML = opts;
    $('#yearly-3rd').innerHTML = opts;
    const top3 = (y.top3 || []).sort((a, b) => (a.rank || 0) - (b.rank || 0));
    $('#yearly-1st').value = top3[0]?.playerId || '';
    $('#yearly-2nd').value = top3[1]?.playerId || '';
    $('#yearly-3rd').value = top3[2]?.playerId || '';
    $('#yearly-form').dataset.editYear = edit ? String(edit.year) : '';
    $('#yearly-modal').showModal();
  }

  $('#yearly-form').onsubmit = (e) => {
    e.preventDefault();
    const year = parseInt($('#yearly-year').value, 10);
    const editYear = $('#yearly-form').dataset.editYear;
    const top3 = [
      { rank: 1, playerId: $('#yearly-1st').value || null },
      { rank: 2, playerId: $('#yearly-2nd').value || null },
      { rank: 3, playerId: $('#yearly-3rd').value || null },
    ].filter(t => t.playerId);
    let list = data.historyYearlyCompetition || [];
    if (editYear) list = list.filter(x => x.year !== parseInt(editYear, 10));
    const idx = list.findIndex(x => x.year === year);
    const entry = { year, top3 };
    if (idx >= 0) list[idx] = entry;
    else list.push(entry);
    data.historyYearlyCompetition = list;
    saveData(data);
    $('#yearly-modal').close();
    renderHistory();
  };

  function openWeekendModal(edit) {
    const w = edit || {};
    $('#weekend-year').value = w.year || new Date().getFullYear();
    $('#weekend-destination').value = w.destination || '';
    $('#weekend-team1').value = w.team1 || '';
    $('#weekend-team2').value = w.team2 || '';
    $('#weekend-winning-team').value = w.winningTeam || '';
    $('#weekend-recap').value = w.recap || '';
    $('#weekend-winning-players').value = Array.isArray(w.winningPlayers) ? w.winningPlayers.join(', ') : '';
    $('#weekend-form').dataset.editId = edit?.id || '';
    $('#weekend-modal').showModal();
  }

  $('#weekend-form').onsubmit = (e) => {
    e.preventDefault();
    const raw = $('#weekend-winning-players').value.trim();
    const winningPlayers = raw ? raw.split(/[,\n]/).map(s => s.trim()).filter(Boolean) : [];
    const w = {
      id: $('#weekend-form').dataset.editId || generateId('gw'),
      year: parseInt($('#weekend-year').value, 10),
      destination: $('#weekend-destination').value.trim(),
      team1: $('#weekend-team1').value.trim(),
      team2: $('#weekend-team2').value.trim(),
      winningTeam: $('#weekend-winning-team').value.trim(),
      recap: $('#weekend-recap').value.trim(),
      winningPlayers,
    };
    const list = data.historyGolfWeekends || [];
    const idx = list.findIndex(x => x.id === w.id);
    if (idx >= 0) list[idx] = w;
    else list.push(w);
    data.historyGolfWeekends = list;
    saveData(data);
    $('#weekend-modal').close();
    renderHistory();
  };

  $('#add-yearly-btn').onclick = () => openYearlyModal(null);
  $('#add-weekend-btn').onclick = () => openWeekendModal(null);

  // --- Formats ---
  function renderFormats() {
    const list = $('#formats-list');
    list.innerHTML = '';
    GOLF_FORMATS.forEach(f => {
      const card = el('div', { className: 'format-card' }, [
        el('h4', {}, [f.name]),
        el('span', { className: 'format-badge' }, [f.type]),
        el('p', {}, [f.desc]),
      ]);
      list.appendChild(card);
    });
  }

  // --- Game Creator ---
  let selectedPlayers = [];
  let gameGroups = [[], []]; // exactly 2 teams: Group 1 vs Group 2
  let gameMatches = []; // { id, type, format, points, handicapPct, g1: [ids], g2: [ids], winner: '1'|'2'|'' }
  let gameCourseId = '';
  let playerTees = {};
  let matchEditId = null;

  function getMaxPerTeam() {
    const r = document.querySelector('input[name="max-per-team"]:checked');
    return parseInt(r?.value || '6', 10);
  }

  function renderGameCreator() {
    const container = $('#game-player-select');
    container.innerHTML = '';
    data.players.forEach(p => {
      const label = el('label', { className: 'player-chip' }, [
        el('input', { type: 'checkbox', value: p.id, dataset: { playerId: p.id } }),
        el('span', {}, [p.name + ' (HCP ' + p.handicap + ')']),
      ]);
      label.querySelector('input').addEventListener('change', e => {
        if (e.target.checked) selectedPlayers.push(p.id);
        else selectedPlayers = selectedPlayers.filter(x => x !== p.id);
        renderGameGroups();
      });
      container.appendChild(label);
    });

    $('#game-select-all').onclick = () => {
      selectedPlayers = data.players.map(p => p.id);
      $$('#game-player-select input[type="checkbox"]').forEach(cb => { cb.checked = true; });
      renderGameGroups();
    };

    $$('input[name="max-per-team"]').forEach(r => r.onchange = () => renderGameGroups());

    $('#auto-divide').onclick = () => {
      const ids = [...selectedPlayers];
      const mid = Math.ceil(ids.length / 2);
      gameGroups = [ids.slice(0, mid), ids.slice(mid)];
      renderGameGroups();
      renderTeesAndStrokes();
      renderMatchesList();
    };

    $('#has-ntp').onchange = () => toggleWrap('ntp');
    $('#has-ld').onchange = () => toggleWrap('ld');

    function toggleWrap(which) {
      const wrap = $('#' + which + '-points-wrap');
      const edit = $('#' + which + '-winner-edit');
      const checked = $('#' + 'has-' + which).checked;
      wrap?.classList.toggle('hidden', !checked);
      edit?.classList.toggle('hidden', !checked);
      if (checked) populateWinnerSelect(which);
      renderPointsDisplay();
    }

    function populateWinnerSelect(which) {
      const sel = $('#' + which + '-winner');
      if (!sel) return;
      sel.innerHTML = '<option value="">— Select —</option>';
      const allInGame = [...new Set(gameGroups.flat())];
      allInGame.forEach(id => {
        const p = data.players.find(x => x.id === id);
        if (p) sel.appendChild(el('option', { value: p.id }, [p.name]));
      });
    }

    $('#save-game').onclick = saveGame;
    $('#add-match-btn').onclick = () => openMatchModal(null);
    $('#game-course').innerHTML = '<option value="">— Select course —</option>' + data.courses.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    $('#game-course').value = gameCourseId;
    $('#game-course').onchange = () => { gameCourseId = $('#game-course').value; renderTeesAndStrokes(); };
    $('#' + 'ntp-winner')?.addEventListener('change', () => renderPointsDisplay());
    $('#' + 'ld-winner')?.addEventListener('change', () => renderPointsDisplay());
    renderGameGroups();
    renderTeesAndStrokes();
    renderMatchesList();
    renderPointsDisplay();
  }

  function renderGameGroups() {
    const container = $('#game-groups');
    container.innerHTML = '';
    const max = getMaxPerTeam();
    [0, 1].forEach(gi => {
      if (!gameGroups[gi]) gameGroups[gi] = [];
      const card = el('div', { className: 'team-card' });
      card.innerHTML = '<h4>Group ' + (gi + 1) + '</h4><p class="text-muted">Max ' + max + ' players</p>';
      const playersDiv = el('div', { className: 'team-players' });
      gameGroups[gi].slice(0, max).forEach(pid => {
        const p = data.players.find(x => x.id === pid);
        if (p) {
          const chip = el('span', { className: 'player-chip small' }, [
            p.name,
            el('button', { type: 'button', className: 'chip-remove', textContent: '×', onclick: () => {
              gameGroups[gi] = gameGroups[gi].filter(x => x !== pid);
              renderGameGroups();
              renderTeesAndStrokes();
              renderMatchesList();
            } }),
          ]);
          playersDiv.appendChild(chip);
        }
      });
      const addSelect = el('select', { className: 'team-add-select' });
      addSelect.innerHTML = '<option value="">+ Add</option>';
      selectedPlayers.filter(id => !gameGroups.flat().includes(id)).forEach(id => {
        const p = data.players.find(x => x.id === id);
        if (p) addSelect.appendChild(el('option', { value: p.id }, [p.name]));
      });
      addSelect.onchange = () => {
        const v = addSelect.value;
        if (v && gameGroups[gi].length < max) { gameGroups[gi].push(v); renderGameGroups(); renderTeesAndStrokes(); renderMatchesList(); }
      };
      card.appendChild(playersDiv);
      card.appendChild(addSelect);
      container.appendChild(card);
    });
  }

  function renderTeesAndStrokes() {
    const container = $('#game-tees-strokes');
    if (!container) return;
    container.innerHTML = '';
    const course = data.courses.find(c => c.id === gameCourseId);
    const allPlayers = [...new Set(gameGroups.flat())];
    if (!course || allPlayers.length === 0) {
      container.innerHTML = '<p class="text-muted">Select a course and add players to groups.</p>';
      return;
    }
    const tees = course.tees || { white: { rating: 72, slope: 113 }, yellow: { rating: 70, slope: 113 }, black: { rating: 74, slope: 113 } };
    const hcpPct = (gameMatches[0]?.handicapPct ?? 100) / 100;
    const table = el('table', { className: 'data-table strokes-preview-table' });
    const thead = el('thead', {}, [el('tr', {}, [el('th', {}, ['Player']), el('th', {}, ['Tee']), el('th', {}, ['Course HCP']), el('th', {}, ['Strokes'])])]);
    const tbody = el('tbody', {});
    allPlayers.forEach(pid => {
      const p = data.players.find(x => x.id === pid);
      if (!p) return;
      const teeKey = playerTees[pid] || 'white';
      const teeData = tees[teeKey] || tees.white || { slope: 113 };
      const slope = teeData.slope || 113;
      const courseHcp = courseHandicap(p.handicap, slope);
      const playingHcp = Math.round(courseHcp * hcpPct);
      const strokesTotal = course.holes ? course.holes.reduce((sum, idx) => sum + strokesOnHole(playingHcp, idx, 100), 0) : playingHcp;
      const row = el('tr', {});
      const teeSel = el('select', { className: 'tee-select', dataset: { playerId: pid } });
      ['white', 'yellow', 'black'].forEach(key => {
        const opt = el('option', { value: key }, [key.charAt(0).toUpperCase() + key.slice(1)]);
        if (key === teeKey) opt.selected = true;
        teeSel.appendChild(opt);
      });
      teeSel.onchange = () => { playerTees[pid] = teeSel.value; renderTeesAndStrokes(); };
      row.appendChild(el('td', {}, [p.name]));
      row.appendChild(el('td', {}, []));
      row.querySelector('td:nth-child(2)').appendChild(teeSel);
      row.appendChild(el('td', {}, [String(courseHcp)]));
      row.appendChild(el('td', {}, [String(strokesTotal)]));
      tbody.appendChild(row);
    });
    table.appendChild(thead);
    table.appendChild(tbody);
    container.appendChild(table);
  }

  function renderMatchesList() {
    const container = $('#matches-list');
    if (!container) return;
    container.innerHTML = '';
    gameMatches.forEach((m, i) => {
      const fmt = GOLF_FORMATS.find(f => f.id === m.format);
      const g1Names = (m.g1 || []).map(id => data.players.find(p => p.id === id)?.name).filter(Boolean).join(' & ') || '—';
      const g2Names = (m.g2 || []).map(id => data.players.find(p => p.id === id)?.name).filter(Boolean).join(' & ') || '—';
      const winnerText = m.winner === '1' ? 'Group 1' : m.winner === '2' ? 'Group 2' : '—';
      const card = el('div', { className: 'match-card' });
      card.innerHTML = '<strong>Match ' + (i + 1) + '</strong> ' + g1Names + ' <span class="vs">vs</span> ' + g2Names + ' | ' + (fmt?.name || m.format) + ' | ' + m.points + ' pts | Winner: ' + winnerText;
      const editBtn = el('button', { type: 'button', className: 'btn btn-sm btn-outline' });
      editBtn.textContent = 'Edit';
      editBtn.onclick = () => openMatchModal(m);
      const delBtn = el('button', { type: 'button', className: 'btn btn-sm btn-danger' });
      delBtn.textContent = 'Remove';
      delBtn.onclick = () => { gameMatches.splice(i, 1); renderMatchesList(); renderPointsDisplay(); };
      card.appendChild(editBtn);
      card.appendChild(delBtn);
      container.appendChild(card);
    });
  }

  function openMatchModal(edit) {
    matchEditId = edit?.id || null;
    const typeSel = $('#match-type');
    const formatSel = $('#match-format');
    formatSel.innerHTML = GOLF_FORMATS.map(f => '<option value="' + f.id + '">' + f.name + '</option>').join('');
    if (edit) {
      typeSel.value = edit.type || 'singles';
      formatSel.value = edit.format || 'stroke-play';
      $('#match-points').value = edit.points ?? 1;
      $('#match-hcp-pct').value = edit.handicapPct ?? 100;
      $('#match-winner').value = edit.winner || '';
      populateMatchPlayerSelects(edit);
    } else {
      typeSel.value = 'singles';
      formatSel.value = 'stroke-play';
      $('#match-points').value = 1;
      $('#match-hcp-pct').value = 100;
      $('#match-winner').value = '';
      populateMatchPlayerSelects({ type: 'singles', g1: [], g2: [] });
    }
    typeSel.onchange = () => { updateMatchTypeUI(); populateMatchPlayerSelects(edit || {}); };
    updateMatchTypeUI();
    $('#match-modal').showModal();
  }

  function updateMatchTypeUI() {
    const t = $('#match-type').value;
    const s1 = $('#match-g1-singles');
    const s2 = $('#match-g2-singles');
    const d1 = $('#match-g1-doubles');
    const d2 = $('#match-g2-doubles');
    if (t === 'singles') {
      s1?.classList.remove('hidden'); s2?.classList.remove('hidden');
      d1?.classList.add('hidden'); d2?.classList.add('hidden');
    } else {
      s1?.classList.add('hidden'); s2?.classList.add('hidden');
      d1?.classList.remove('hidden'); d2?.classList.remove('hidden');
    }
  }

  function populateMatchPlayerSelects(edit) {
    const t = $('#match-type').value || 'singles';
    const g1 = edit.g1 || [];
    const g2 = edit.g2 || [];
    if (t === 'singles') {
      const s1 = $('#match-g1-singles');
      const s2 = $('#match-g2-singles');
      if (s1) { s1.innerHTML = ''; const sel = el('select', { id: 'm-g1-p1' }); sel.innerHTML = '<option value="">—</option>' + (gameGroups[0] || []).map(pid => { const p = data.players.find(x => x.id === pid); return '<option value="' + pid + '">' + (p?.name || pid) + '</option>'; }).join(''); sel.value = g1[0] || ''; s1.appendChild(el('label', {}, ['Player: '])); s1.appendChild(sel); }
      if (s2) { s2.innerHTML = ''; const sel = el('select', { id: 'm-g2-p1' }); sel.innerHTML = '<option value="">—</option>' + (gameGroups[1] || []).map(pid => { const p = data.players.find(x => x.id === pid); return '<option value="' + pid + '">' + (p?.name || pid) + '</option>'; }).join(''); sel.value = g2[0] || ''; s2.appendChild(el('label', {}, ['Player: '])); s2.appendChild(sel); }
    } else {
      const d1 = $('#match-g1-doubles');
      const d2 = $('#match-g2-doubles');
      if (d1) { d1.innerHTML = ''; ['m-g1-d1', 'm-g1-d2'].forEach((id, i) => { const sel = el('select', { id }); sel.innerHTML = '<option value="">—</option>' + (gameGroups[0] || []).map(pid => { const p = data.players.find(x => x.id === pid); return '<option value="' + pid + '">' + (p?.name || pid) + '</option>'; }).join(''); sel.value = g1[i] || ''; d1.appendChild(el('label', {}, ['P' + (i + 1) + ': '])); d1.appendChild(sel); }); }
      if (d2) { d2.innerHTML = ''; ['m-g2-d1', 'm-g2-d2'].forEach((id, i) => { const sel = el('select', { id }); sel.innerHTML = '<option value="">—</option>' + (gameGroups[1] || []).map(pid => { const p = data.players.find(x => x.id === pid); return '<option value="' + pid + '">' + (p?.name || pid) + '</option>'; }).join(''); sel.value = g2[i] || ''; d2.appendChild(el('label', {}, ['P' + (i + 1) + ': '])); d2.appendChild(sel); }); }
    }
  }

  $('#match-form').onsubmit = (e) => {
    e.preventDefault();
    const t = $('#match-type').value;
    let g1 = [], g2 = [];
    if (t === 'singles') {
      g1 = [$('#m-g1-p1')?.value].filter(Boolean);
      g2 = [$('#m-g2-p1')?.value].filter(Boolean);
    } else {
      g1 = [$('#m-g1-d1')?.value, $('#m-g1-d2')?.value].filter(Boolean);
      g2 = [$('#m-g2-d1')?.value, $('#m-g2-d2')?.value].filter(Boolean);
    }
    const m = {
      id: matchEditId || generateId('m'),
      type: t,
      format: $('#match-format').value,
      points: parseInt($('#match-points').value, 10) || 1,
      handicapPct: parseInt($('#match-hcp-pct').value, 10) || 100,
      g1, g2,
      winner: $('#match-winner').value || '',
    };
    const idx = gameMatches.findIndex(x => x.id === m.id);
    if (idx >= 0) gameMatches[idx] = m;
    else gameMatches.push(m);
    $('#match-modal').close();
    renderMatchesList();
    renderPointsDisplay();
  };

  function renderPointsDisplay() {
    const container = $('#points-display');
    if (!container) return;
    let g1Match = 0, g2Match = 0, g1Extras = 0, g2Extras = 0;
    gameMatches.forEach(m => {
      if (m.winner === '1') g1Match += m.points || 0;
      else if (m.winner === '2') g2Match += m.points || 0;
    });
    const ntpWinner = $('#ntp-winner')?.value;
    const ldWinner = $('#ld-winner')?.value;
    const ntpPts = $('#has-ntp')?.checked ? (parseInt($('#ntp-points')?.value, 10) || 1) : 0;
    const ldPts = $('#has-ld')?.checked ? (parseInt($('#ld-points')?.value, 10) || 1) : 0;
    if (ntpWinner) {
      if ((gameGroups[0] || []).includes(ntpWinner)) g1Extras += ntpPts;
      else if ((gameGroups[1] || []).includes(ntpWinner)) g2Extras += ntpPts;
    }
    if (ldWinner) {
      if ((gameGroups[0] || []).includes(ldWinner)) g1Extras += ldPts;
      else if ((gameGroups[1] || []).includes(ldWinner)) g2Extras += ldPts;
    }
    container.innerHTML = '<div class="team-score team1"><strong>Group 1</strong><br><span class="score-num">' + (g1Match + g1Extras) + '</span> pts total<br><small>Matches: ' + g1Match + ' | Extras: ' + g1Extras + '</small></div>' +
      '<div class="team-score team2"><strong>Group 2</strong><br><span class="score-num">' + (g2Match + g2Extras) + '</span> pts total<br><small>Matches: ' + g2Match + ' | Extras: ' + g2Extras + '</small></div>';
  }

  function saveGame() {
    const game = {
      id: generateId('game'),
      createdAt: new Date().toISOString().slice(0, 10),
      name: 'Game ' + new Date().toLocaleDateString(),
      courseId: gameCourseId,
      playerTees: { ...playerTees },
      groups: gameGroups.map(g => ({ players: g })),
      matches: gameMatches.map(m => ({ ...m })),
      hasNTP: $('#has-ntp').checked,
      ntpPoints: $('#has-ntp').checked ? (parseInt($('#ntp-points').value, 10) || 1) : 0,
      ntpWinner: $('#ntp-winner')?.value || null,
      hasLD: $('#has-ld').checked,
      ldPoints: $('#has-ld').checked ? (parseInt($('#ld-points').value, 10) || 1) : 0,
      ldWinner: $('#ld-winner')?.value || null,
    };
    data.games = data.games || [];
    data.games.push(game);
    data.history = data.history || [];
    data.history.push({ ...game, title: game.name });
    saveData(data);
    alert('Game saved!');
    navigate('history');
  }

  // --- Year Competition ---
  $$('.year-tab').forEach(btn => {
    btn.onclick = () => {
      $$('.year-tab').forEach(b => b.classList.remove('active'));
      $$('.year-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      $('#year-' + tab).classList.add('active');
      if (tab === 'rankings') renderYearRankings();
    };
  });

  function renderYearCompetition() {
    const list = $('#playing-days-list');
    list.innerHTML = '';
    (data.yearCompetition?.playingDays || []).forEach(pd => {
      const card = el('div', { className: 'playing-day-card' });
      card.innerHTML = '';
      card.appendChild(el('h4', {}, [pd.date]));
      card.appendChild(el('p', {}, [pd.formatName || pd.format || '-']));
      card.appendChild(el('p', {}, ['Course: ' + (pd.courseName || '-')]));
      const editBtn = el('button', { type: 'button', className: 'btn btn-sm btn-outline' });
      editBtn.textContent = 'Edit';
      editBtn.onclick = () => openPlayingDayModal(pd);
      card.appendChild(editBtn);
      const resultsBtn = el('button', { type: 'button', className: 'btn btn-sm btn-primary' });
      resultsBtn.textContent = 'Enter Results';
      resultsBtn.onclick = () => openResultsModal(pd);
      card.appendChild(resultsBtn);
      const rmBtn = el('button', { type: 'button', className: 'btn btn-sm btn-danger' });
      rmBtn.textContent = 'Remove';
      rmBtn.onclick = () => {
        if (confirm('Remove this playing day and all its results?')) {
          if (!data.yearCompetition) data.yearCompetition = {};
          data.yearCompetition.playingDays = (data.yearCompetition.playingDays || []).filter(d => d.id !== pd.id);
          saveData(data);
          renderYearCompetition();
          if ($('#year-rankings').classList.contains('active')) renderYearRankings();
        }
      };
      card.appendChild(rmBtn);
      list.appendChild(card);
    });
  }

  function renderYearRankings() {
    const breakdown = computeYearPointsBreakdown();
    const tbody = $('#year-rankings-table tbody');
    tbody.innerHTML = '';
    const sorted = Object.entries(breakdown).sort((a, b) => (b[1].total || 0) - (a[1].total || 0));
    sorted.forEach(([pid, b], i) => {
      const p = data.players.find(x => x.id === pid);
      if (p) tbody.appendChild(el('tr', {}, [
        el('td', {}, [String(i + 1)]),
        el('td', {}, [p.name]),
        el('td', {}, [String(b.playing || 0)]),
        el('td', {}, [String(b.training || 0)]),
        el('td', {}, [String(b.handicap || 0)]),
        el('td', {}, [String(b.total || 0)]),
      ]));
    });
    const totalsForChart = {};
    Object.entries(breakdown).forEach(([pid, b]) => { totalsForChart[pid] = b.total; });
    drawYearChart(totalsForChart);
    renderPointsPerRankEditor();
  }

  function computeYearPointsBreakdown() {
    const b = {};
    data.players.forEach(p => { b[p.id] = { playing: 0, training: 0, handicap: 0, total: 0 }; });
    const pd = data.yearCompetition?.playingDays || [];
    const tbl = data.yearCompetition?.pointsPerRanking || { 1: 50, 2: 40, 3: 35 };
    pd.forEach(day => {
      (day.results || []).forEach((r, i) => {
        const rank = i + 1;
        const add = tbl[rank] ?? 10;
        if (r.playerId) b[r.playerId].playing = (b[r.playerId].playing || 0) + add;
      });
    });
    const hi = data.yearCompetition?.handicapImprovement || {};
    Object.entries(hi).forEach(([pid, amt]) => { b[pid] = b[pid] || {}; b[pid].handicap = amt || 0; });
    (data.trainingRounds || []).forEach(r => {
      b[r.playerId] = b[r.playerId] || {};
      b[r.playerId].training = (b[r.playerId].training || 0) + (r.points || 0);
    });
    Object.keys(b).forEach(pid => {
      const x = b[pid];
      x.total = (x.playing || 0) + (x.training || 0) + (x.handicap || 0);
    });
    return b;
  }

  function renderPointsPerRankEditor() {
    const container = $('#points-per-rank-editor');
    if (!container) return;
    container.innerHTML = '';
    const tbl = data.yearCompetition?.pointsPerRanking || { 1: 50, 2: 40, 3: 35, 4: 30, 5: 25, 6: 20, 7: 15, 8: 10 };
    if (!data.yearCompetition) data.yearCompetition = {};
    if (!data.yearCompetition.pointsPerRanking) data.yearCompetition.pointsPerRanking = tbl;
    for (let r = 1; r <= 12; r++) {
      const row = el('div', { className: 'rank-editor-row' });
      const val = tbl[r] ?? (r <= 8 ? 10 : 5);
      const inp = el('input', { type: 'number', min: 0, value: val });
      inp.onchange = () => {
        data.yearCompetition.pointsPerRanking[r] = parseInt(inp.value, 10) || 0;
        saveData(data);
      };
      row.appendChild(el('span', {}, ['Rank ' + r + ':']));
      row.appendChild(inp);
      row.appendChild(el('span', {}, [' pts']));
      container.appendChild(row);
    }
    renderHandicapImprovementEditor();
  }

  function renderHandicapImprovementEditor() {
    const container = $('#handicap-improvement-editor');
    if (!container) return;
    container.innerHTML = '';
    if (!data.yearCompetition.handicapImprovement) data.yearCompetition.handicapImprovement = {};
    const hi = data.yearCompetition.handicapImprovement;
    data.players.forEach(p => {
      const row = el('div', { className: 'rank-editor-row' });
      const inp = el('input', { type: 'number', min: 0 });
      inp.value = hi[p.id] || 0;
      inp.onchange = () => {
        hi[p.id] = parseInt(inp.value, 10) || 0;
        saveData(data);
      };
      row.appendChild(el('span', {}, [p.name + ':']));
      row.appendChild(inp);
      row.appendChild(el('span', {}, [' pts']));
      container.appendChild(row);
    });
  }


  function drawYearChart(points) {
    const canvas = $('#year-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width = canvas.offsetWidth;
    const h = canvas.height = 120;
    ctx.clearRect(0, 0, w, h);
    const entries = Object.entries(points).sort((a, b) => b[1] - a[1]).slice(0, 10);
    if (entries.length === 0) return;
    const max = Math.max(...entries.map(e => e[1]), 1);
    const barH = Math.max(12, (h - 30) / entries.length - 4);
    entries.forEach(([pid, pts], i) => {
      const p = data.players.find(x => x.id === pid);
      const name = p ? p.name : pid;
      const barW = (pts / max) * (w - 100);
      const y = 20 + i * (barH + 4);
      ctx.fillStyle = '#2d5a45';
      ctx.fillRect(80, y, barW, barH);
      ctx.fillStyle = '#2c2c2c';
      ctx.font = '11px DM Sans, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(name.slice(0, 12), 75, y + barH / 2 + 4);
      ctx.textAlign = 'left';
      ctx.fillText(pts, 85 + barW, y + barH / 2 + 4);
    });
  }

  $('#add-playing-day').onclick = () => openPlayingDayModal(null);

  function openPlayingDayModal(edit) {
    const modal = $('#playing-day-modal');
    $('#pd-format').innerHTML = GOLF_FORMATS.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
    $('#pd-course').innerHTML = '<option value="">—</option>' + data.courses.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    if (edit) {
      $('#pd-date').value = edit.date;
      $('#pd-format').value = edit.format || 'stroke-play';
      $('#pd-course').value = edit.courseId || '';
      $('#pd-stroke-pct').value = edit.strokePct ?? 100;
    } else {
      $('#pd-date').value = new Date().toISOString().slice(0, 10);
      $('#pd-format').value = 'stroke-play';
      $('#pd-course').value = data.courses[0]?.id || '';
      $('#pd-stroke-pct').value = 100;
    }
    $('#playing-day-form').dataset.editId = edit?.id || '';
    modal.showModal();
  }

  function openResultsModal(pd) {
    $('#results-day-info').textContent = pd.date + ' — ' + (pd.formatName || pd.format) + ' at ' + (pd.courseName || '');
    const container = $('#results-score-inputs');
    container.innerHTML = '<p class="text-muted">Enter scores to determine ranking (lower is better for stroke play).</p>';
    const scores = pd.results || [];
    data.players.forEach(p => {
      const row = el('div', { className: 'result-row' });
      const existing = scores.find(r => r.playerId === p.id);
      const inp = el('input', { type: 'number', placeholder: 'Score', min: 50, max: 150, dataset: { playerId: p.id } });
      if (existing && existing.score) inp.value = existing.score;
      row.appendChild(el('label', {}, [p.name + ': ']));
      row.appendChild(inp);
      container.appendChild(row);
    });
    $('#results-modal').showModal();
    $('#results-form').dataset.pdId = pd.id;
  }

  $('#results-form').onsubmit = (e) => {
    e.preventDefault();
    const pdId = $('#results-form').dataset.pdId;
    const inputs = $$('#results-score-inputs input[data-player-id]');
    const results = [];
    inputs.forEach(inp => {
      const score = parseInt(inp.value, 10);
      if (!isNaN(score) && score > 0) results.push({ playerId: inp.dataset.playerId, score });
    });
    results.sort((a, b) => a.score - b.score); // best first
    const days = data.yearCompetition?.playingDays || [];
    const idx = days.findIndex(d => d.id === pdId);
    if (idx >= 0) {
      days[idx].results = results;
      saveData(data);
      $('#results-modal').close();
      renderYearCompetition();
      if ($('#year-rankings').classList.contains('active')) renderYearRankings();
    }
  };

  $('#playing-day-form').onsubmit = (e) => {
    e.preventDefault();
    const id = $('#playing-day-form').dataset.editId || generateId('pd');
    const fmt = GOLF_FORMATS.find(f => f.id === $('#pd-format').value);
    const course = data.courses.find(c => c.id === $('#pd-course').value);
    const pd = {
      id,
      date: $('#pd-date').value,
      format: $('#pd-format').value,
      formatName: fmt?.name,
      courseId: $('#pd-course').value,
      courseName: course?.name,
      strokePct: parseInt($('#pd-stroke-pct').value, 10) || 100,
      results: [], // would be filled when scoring
    };
    const days = data.yearCompetition?.playingDays || [];
    const idx = days.findIndex(d => d.id === id);
    if (idx >= 0) days[idx] = pd;
    else days.push(pd);
    data.yearCompetition = data.yearCompetition || {};
    data.yearCompetition.playingDays = days;
    saveData(data);
    $('#playing-day-modal').close();
    renderYearCompetition();
  };

  // --- Training ---
  $$('.training-tab').forEach(btn => {
    btn.onclick = () => {
      $$('.training-tab').forEach(b => b.classList.remove('active'));
      $$('.training-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      $('#training-' + tab).classList.add('active');
      if (tab === 'rounds') renderTrainingRounds();
      if (tab === 'points') renderTrainingPointsTable();
      if (tab === 'evolution') renderTrainingCharts();
    };
  });

  $('#log-player').innerHTML = data.players.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
  $('#log-course').innerHTML = data.courses.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  $('#log-date').value = new Date().toISOString().slice(0, 10);

  $('#log-round-form').onsubmit = (e) => {
    e.preventDefault();
    const pt = data.trainingPoints || {};
    const base = pt.perRound ?? 2;
    const bonus = pt.officialBonus ?? 5;
    const official = $('#log-official').checked;
    const round = {
      id: generateId('tr'),
      playerId: $('#log-player').value,
      courseId: $('#log-course').value,
      date: $('#log-date').value,
      score: parseInt($('#log-score').value, 10),
      official,
      points: base + (official ? bonus : 0),
    };
    data.trainingRounds = data.trainingRounds || [];
    data.trainingRounds.push(round);
    saveData(data);
    $('#log-round-form').reset();
    $('#log-date').value = new Date().toISOString().slice(0, 10);
    alert('Round logged! +' + round.points + ' points.');
    if ($('#training-rounds').classList.contains('active')) renderTrainingRounds();
  };

  function renderTrainingRounds() {
    const tbody = $('#training-rounds-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const rounds = (data.trainingRounds || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    rounds.forEach(r => {
      const p = data.players.find(x => x.id === r.playerId);
      const c = data.courses.find(x => x.id === r.courseId);
      const row = el('tr', {});
      row.appendChild(el('td', {}, [p ? p.name : r.playerId]));
      row.appendChild(el('td', {}, [r.date || '—']));
      row.appendChild(el('td', {}, [c ? c.name : r.courseId || '—']));
      row.appendChild(el('td', {}, [r.score != null ? String(r.score) : '—']));
      row.appendChild(el('td', {}, [r.official ? 'Yes' : 'No']));
      row.appendChild(el('td', {}, [String(r.points || 0)]));
      const rmBtn = el('button', { type: 'button', className: 'btn btn-sm btn-danger' });
      rmBtn.textContent = 'Remove';
      rmBtn.onclick = () => {
        if (confirm('Remove this round?')) {
          data.trainingRounds = data.trainingRounds.filter(x => x.id !== r.id);
          saveData(data);
          renderTrainingRounds();
          renderTrainingPointsTable();
          renderTrainingCharts();
        }
      };
      const td = el('td', {}, []);
      td.appendChild(rmBtn);
      row.appendChild(td);
      tbody.appendChild(row);
    });
  }

  function renderTrainingPointsTable() {
    const container = $('#training-points-table');
    container.innerHTML = '';
    const pt = data.trainingPoints || { perRound: 2, officialBonus: 5 };
    const table = el('table', { className: 'data-table editable' }, [
      el('thead', {}, [el('tr', {}, [el('th', {}, ['Setting']), el('th', {}, ['Points'])])]),
      el('tbody', {}, [
        el('tr', {}, [
          el('td', {}, ['Per round played']),
          el('td', {}, [(() => { const inp = el('input', { type: 'number', min: 0 }); inp.value = pt.perRound; inp.onchange = () => { if (!data.trainingPoints) data.trainingPoints = {}; data.trainingPoints.perRound = parseInt(inp.value, 10); saveData(data); }; return inp; })()]),
        ]),
        el('tr', {}, [
          el('td', {}, ['Official score (EDS) bonus']),
          el('td', {}, [(() => { const inp = el('input', { type: 'number', min: 0 }); inp.value = pt.officialBonus; inp.onchange = () => { if (!data.trainingPoints) data.trainingPoints = {}; data.trainingPoints.officialBonus = parseInt(inp.value, 10); saveData(data); }; return inp; })()]),
        ]),
      ]),
    ]);
    container.appendChild(table);

    const byPlayer = {};
    (data.trainingRounds || []).forEach(r => {
      byPlayer[r.playerId] = byPlayer[r.playerId] || { count: 0, points: 0 };
      byPlayer[r.playerId].count++;
      byPlayer[r.playerId].points += r.points;
    });
    const t2 = el('table', { className: 'data-table' }, [
      el('thead', {}, [el('tr', {}, [el('th', {}, ['Player']), el('th', {}, ['Rounds']), el('th', {}, ['Points'])])]),
      el('tbody', {}),
    ]);
    Object.entries(byPlayer).forEach(([pid, v]) => {
      const p = data.players.find(x => x.id === pid);
      t2.querySelector('tbody').appendChild(el('tr', {}, [
        el('td', {}, [p ? p.name : pid]),
        el('td', {}, [v.count]),
        el('td', {}, [v.points]),
      ]));
    });
    container.appendChild(el('h4', {}, ['By Player']));
    container.appendChild(t2);
  }

  function renderTrainingCharts() {
    const rounds = data.trainingRounds || [];
    const byPlayerByDate = {};
    rounds.forEach(r => {
      if (!byPlayerByDate[r.playerId]) byPlayerByDate[r.playerId] = {};
      const d = r.date;
      byPlayerByDate[r.playerId][d] = (byPlayerByDate[r.playerId][d] || 0) + r.points;
    });
    const dates = [...new Set(rounds.map(r => r.date))].sort();
    const cumulative = {};
    data.players.forEach(p => { cumulative[p.id] = []; let sum = 0; dates.forEach(d => { sum += (byPlayerByDate[p.id]?.[d] || 0); cumulative[p.id].push(sum); }); });
    const canvas = $('#training-evolution-chart');
    if (canvas && dates.length) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width = canvas.offsetWidth;
      const h = canvas.height = 150;
      ctx.clearRect(0, 0, w, h);
      const max = Math.max(...data.players.map(p => cumulative[p.id]?.slice(-1)[0] || 0), 1);
      const colors = ['#2d5a45', '#4a7c59', '#6b9b6b', '#8fbc8f'];
      data.players.forEach((p, i) => {
        const pts = cumulative[p.id] || [];
        if (pts.length === 0) return;
        ctx.strokeStyle = colors[i % colors.length];
        ctx.lineWidth = 2;
        ctx.beginPath();
        pts.forEach((val, j) => {
          const x = 40 + (j / (pts.length - 1 || 1)) * (w - 60);
          const y = h - 20 - (val / max) * (h - 40);
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      });
    }
    const distCanvas = $('#training-distribution-chart');
    if (distCanvas) {
      const bySource = { playing: 0, training: 0, handicap: 0 };
      (data.yearCompetition?.playingDays || []).forEach(() => { bySource.playing += 50; }); // simplified
      rounds.forEach(r => { bySource.training += r.points; });
      const ctx = distCanvas.getContext('2d');
      const w = distCanvas.width = distCanvas.offsetWidth;
      const h = distCanvas.height = 120;
      ctx.clearRect(0, 0, w, h);
      const total = bySource.playing + bySource.training + bySource.handicap || 1;
      const colors = ['#2d5a45', '#6b9b6b', '#8fbc8f'];
      let x = 0;
      ['playing', 'training', 'handicap'].forEach((k, i) => {
        const pct = (bySource[k] || 0) / total;
        ctx.fillStyle = colors[i];
        ctx.fillRect(x, 20, w * pct - 2, h - 40);
        x += w * pct;
      });
    }
  }

  // --- Admin ---
  $('#admin-toggle').onclick = () => document.getElementById('admin-panel').classList.add('open');
  $('#admin-close').onclick = () => document.getElementById('admin-panel').classList.remove('open');
  $('#admin-overlay').onclick = () => document.getElementById('admin-panel').classList.remove('open');

  function renderAdminPlayers() {
    const list = $('#admin-players-list');
    list.innerHTML = '';
    data.players.forEach(p => {
      const row = el('div', { className: 'admin-row' }, [
        el('span', {}, [p.name + ' (HCP ' + p.handicap + ')']),
        el('button', { type: 'button', className: 'btn btn-sm btn-danger', textContent: 'Remove', onclick: () => {
          data.players = data.players.filter(x => x.id !== p.id);
          saveData(data);
          renderAdminPlayers();
        } }),
      ]);
      list.appendChild(row);
    });
  }

  $('#add-player-form').onsubmit = (e) => {
    e.preventDefault();
    const name = $('#new-player-name').value.trim();
    const hcp = parseFloat($('#new-player-hcp').value) || 0;
    data.players.push({ id: generateId('p'), name, handicap: hcp });
    saveData(data);
    $('#new-player-name').value = '';
    $('#new-player-hcp').value = '';
    renderAdminPlayers();
  };

  function renderAdminCourses() {
    const list = $('#admin-courses-list');
    list.innerHTML = '';
    data.courses.forEach(c => {
      const row = el('div', { className: 'admin-row' }, [
        el('span', {}, [c.name]),
        el('button', { type: 'button', className: 'btn btn-sm btn-danger', textContent: 'Remove', onclick: () => {
          data.courses = data.courses.filter(x => x.id !== c.id);
          saveData(data);
          renderAdminCourses();
        } }),
      ]);
      list.appendChild(row);
    });
  }

  $('#add-course-btn').onclick = () => {
    $('#course-name').value = '';
    $('#tee-white-rating').value = '72';
    $('#tee-white-slope').value = '128';
    $('#tee-yellow-rating').value = '70.5';
    $('#tee-yellow-slope').value = '122';
    $('#tee-black-rating').value = '74.2';
    $('#tee-black-slope').value = '135';
    for (let i = 1; i <= 18; i++) {
      const inp = document.getElementById('hole-' + i);
      if (inp) inp.value = i;
    }
    setupHoleInputs();
    $('#course-modal').showModal();
  };

  function setupHoleInputs() {
    const container = $('#hole-index-inputs');
    container.innerHTML = '';
    for (let i = 1; i <= 18; i++) {
      const wrap = el('div', { className: 'hole-input-wrap' }, [
        el('label', { htmlFor: 'hole-' + i }, [i]),
        el('input', { type: 'number', id: 'hole-' + i, min: 1, max: 18, value: i }),
      ]);
      container.appendChild(wrap);
    }
  }

  $('#course-form').onsubmit = (e) => {
    e.preventDefault();
    const name = $('#course-name').value.trim();
    const holes = [];
    for (let i = 1; i <= 18; i++) {
      const v = parseInt(document.getElementById('hole-' + i)?.value, 10);
      if (v >= 1 && v <= 18) holes.push(v);
    }
    const tees = {
      white: { rating: parseFloat($('#tee-white-rating')?.value) || 72, slope: parseInt($('#tee-white-slope')?.value, 10) || 113 },
      yellow: { rating: parseFloat($('#tee-yellow-rating')?.value) || 70.5, slope: parseInt($('#tee-yellow-slope')?.value, 10) || 113 },
      black: { rating: parseFloat($('#tee-black-rating')?.value) || 74, slope: parseInt($('#tee-black-slope')?.value, 10) || 113 },
    };
    if (holes.length === 18 && new Set(holes).size === 18) {
      data.courses.push({ id: generateId('c'), name, holes, tees });
      saveData(data);
      renderAdminCourses();
      $('#course-modal').close();
    }
  };

  $$('[data-close]').forEach(b => b.onclick = () => b.closest('dialog')?.close());

  $('#export-data').onclick = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'golf-group-data.json';
    a.click();
  };

  $('#import-data').onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        data = mergeDefaults(JSON.parse(r.result));
        saveData(data);
        renderAdminPlayers();
        renderAdminCourses();
        alert('Data imported.');
        location.reload();
      } catch (err) {
        alert('Invalid JSON.');
      }
    };
    r.readAsText(f);
  };

  // --- Nav toggle (mobile) ---
  $('#nav-toggle').onclick = () => {
    $('#nav-toggle').classList.toggle('open');
    $('#main-nav').classList.toggle('open');
  };

  renderAdminPlayers();
  renderAdminCourses();
})();
