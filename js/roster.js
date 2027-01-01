// Players and teams, at any point in the night: take out someone who went home, bring them back, move people between teams.
// Points a team already has stay with the team. Two things keep a running game safe:
// - in the middle of a question or a twist, a move waits (S.moves) until the next question or screen
// - where a game keeps its own list of players (KEEP), someone who leaves is first marked p.left, and only dropped when that part is over
import { $, $$, esc, fmt } from './shared.js';
import { ic } from './icons.js';
import { buddy } from './juice.js';

const KEEP = ['reveal', 'final', 'sd', 'party', 'mafia', 'conquest'], BIG = ['party', 'mafia', 'conquest'], BUSY = ['q', 'reveal', 'sd', ...BIG];

export function createRoster(ctx) {
  const S = () => ctx.S(), all = () => Object.values(S().players).filter(p => !p.left), teams = () => S().mode === 'teams';
  const quiet = p => !p.manual && Date.now() - (p.seen || 0) > 45000; // the same 45 seconds after which a phone counts as gone
  const teamAt = p => S().moves?.[p.id] || p.team, on = tid => all().filter(p => teamAt(p) === tid), tname = tid => S().teams.find(t => t.id === tid)?.name || '';
  const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;
  const picking = () => S().phase === 'sd' && S().sd?.kind === 'caps'; // the captains are choosing teams right now
  let back = null, sel = null, dirty = false;

  // every team that had a captain keeps one: the best player who is still here takes over
  function fixCaps() {
    if (!teams()) return [];
    const led = S().teams.some(t => t.cap), out = [];
    if (led) for (const t of S().teams) {
      const c = S().players[t.cap]; if (c && !c.left && c.team === t.id) continue;
      const next = all().filter(p => p.team === t.id).sort((a, b) => !!a.out - !!b.out || !!a.manual - !!b.manual || quiet(a) - quiet(b) || b.score - a.score)[0];
      if (next) { t.cap = next.id; out.push(`${next.name} now leads ${t.name}`); } else delete t.cap;
    }
    return out;
  }
  const forget = id => { const p = S().players[id]; if (!p) return; const { left, ...rest } = p; (S().left ||= {})[id] = rest; delete S().players[id]; };

  function remove(ids) {
    const s = S(), gone = ids.map(id => s.players[id]).filter(p => p && !p.left); if (!gone.length) return;
    for (const p of gone) { if (KEEP.includes(s.phase)) p.left = 1; else forget(p.id); if (s.moves) delete s.moves[p.id]; if (sel === p.id) sel = null; }
    const caps = s.phase === 'sd' && s.sd?.kind === 'caps' ? [] : fixCaps(); back = null; dirty = true;
    for (const p of gone) { ctx.bye(p.id); ctx.leave(p.id); }
    ctx.changed(); ctx.toast([`${list(gone.map(p => p.name))} left the game`, ...caps].join('. '));
  }
  // the host brings someone back, or they tap Rejoin on their phone
  function restore(id) {
    const s = S(), here = s.players[id], p = here?.left ? here : s.left?.[id]; if (!p) return;
    delete p.left; if (s.left) delete s.left[id]; s.players[id] = p;
    if (!here) { p.av = ctx.freeCast(id, p.av); if (teams() && !s.teams.some(t => t.id === p.team)) p.team = ctx.smallest(); }
    ctx.rejoin(id); dirty = true; ctx.changed();
  }
  const isLeft = id => !!(S().players[id]?.left || (S().left?.[id] && !S().players[id]));

  // a new screen is coming up: do what was waiting. next: a new question is about to start
  function settle(next) {
    const s = S(); if (!s) return;
    if (next || !KEEP.includes(s.phase)) Object.values(s.players).filter(p => p.left).forEach(p => forget(p.id));
    if (next || !BUSY.includes(s.phase)) {
      for (const [id, tid] of Object.entries(s.moves || {})) if (s.players[id] && teams() && s.teams.some(t => t.id === tid)) s.players[id].team = tid;
      s.moves = {}; if (s.phase !== 'lobby') fixCaps();
    }
  }
  function put(id, tid) {
    const s = S(), p = s.players[id]; if (!p || !s.teams.some(t => t.id === tid)) return;
    if (BUSY.includes(s.phase)) { s.moves ||= {}; if (p.team === tid) delete s.moves[id]; else s.moves[id] = tid; } else p.team = tid;
  }
  const snap = () => ({ team: Object.fromEntries(all().map(p => [p.id, teamAt(p)])), cap: S().teams.map(t => [t.id, t.cap]) });
  function move(id, tid) { const p = S().players[id]; if (!p || teamAt(p) === tid) return; back = snap(); put(id, tid); const c = BUSY.includes(S().phase) ? [] : fixCaps(); dirty = true; ctx.changed(); say([`${p.name} moves to ${tname(tid)}`, ...c]); }
  // as few moves as possible: whoever joined a big team last goes to the smallest one. Captains stay. Phones that went quiet don't count
  function plan() {
    const at = {}, T = S().teams.filter(t => t.id !== 'fallen' || on(t.id).length), out = []; T.forEach(t => at[t.id] = on(t.id).filter(p => !quiet(p)));
    for (let i = 0; i < 60 && T.length > 1; i++) {
      const by = T.slice().sort((a, b) => at[b.id].length - at[a.id].length), big = by[0], small = by.at(-1); if (at[big.id].length - at[small.id].length <= 1) break;
      const p = at[big.id].filter(x => x.id !== big.cap).at(-1); if (!p) break;
      at[big.id] = at[big.id].filter(x => x !== p); at[small.id].push(p); const o = out.find(x => x[0] === p.id); o ? o[1] = small.id : out.push([p.id, small.id]);
    }
    return out;
  }
  function even() { const todo = plan(); if (!todo.length) return; back = snap(); todo.forEach(([id, t]) => put(id, t)); const c = BUSY.includes(S().phase) ? [] : fixCaps(); dirty = true; ctx.changed(); say([...todo.map(([id, t]) => `${S().players[id].name} moves to ${tname(t)}`), ...c]); }
  function undo() { if (!back) return; for (const [id, t] of Object.entries(back.team)) put(id, t); back.cap.forEach(([id, c]) => { const t = S().teams.find(t => t.id === id); if (t) t.cap = c; }); back = null; note = ''; ctx.changed(); }
  let note = ''; const say = a => { note = a.join('. ') + '.'; };

  // ---------- the window on the TV ----------
  function chip(p) {
    const cap = S().teams.some(t => t.cap === p.id), wait = S().moves?.[p.id];
    return `<div class="rchip ${quiet(p) ? 'away' : ''} ${sel === p.id ? 'sel' : ''}" data-rp="${esc(p.id)}"><button class="rname" data-rsel="${esc(p.id)}" aria-pressed="${sel === p.id}"><span class="av bdy">${buddy(p)}</span><span class="nm">${esc(p.name)}</span>${teams() && cap ? ic('crown') : ''}${wait ? '<small>next</small>' : quiet(p) ? '<small>quiet</small>' : ''}</button><button class="rx" data-rx="${esc(p.id)}" aria-label="Remove ${esc(p.name)}" title="Remove ${esc(p.name)}">×</button></div>`;
  }
  const canMove = () => teams() && !picking() && !BIG.includes(S().phase);
  function html() {
    const s = S(), q = all().filter(quiet), out = [...Object.values(s.left || {}), ...Object.values(s.players).filter(p => p.left)], mv = canMove(), n = mv ? plan().length : 0, sp = mv && s.players[sel];
    const help = !teams() ? 'Press × to remove someone who left.' : mv ? sp ? `Now tap the team ${esc(sp.name)} should join.` : 'Drag a player to another team, or tap the player and then the team. Press × to remove someone.' : picking() ? 'The captains are picking teams right now. You can move people after that.' : 'Press × to remove someone who left. Teams can change after this game.';
    return `<p class="rhelp">${help}</p>
      ${q.length ? `<div class="rquiet"><p><b>${q.length === 1 ? '1 phone has' : `${q.length} phones have`} gone quiet:</b> ${esc(list(q.map(p => p.name)))}</p><button class="btn small" data-r="quiet">Remove ${q.length === 1 ? esc(q[0].name) : `all ${q.length}`}</button></div>` : ''}
      ${teams() ? `<div class="rteams">${s.teams.map(t => { const m = on(t.id); return `<section class="rteam ${sp && teamAt(sp) !== t.id ? 'aim' : ''}" data-rt="${esc(t.id)}" style="--tc:${t.color}"><header><b>${esc(t.name)}</b><span>${m.length} ${m.length === 1 ? 'player' : 'players'}${s.phase === 'lobby' ? '' : ` · ${fmt(s.teamPts[t.id] || 0)} points`}</span></header>${m.map(chip).join('') || '<p class="rnone">Nobody here</p>'}</section>`; }).join('')}</div>` : `<div class="rsolo">${all().map(chip).join('') || '<p class="rnone">Nobody has joined yet</p>'}</div>`}
      ${mv ? `<div class="rfoot"><button class="btn" data-r="even" ${n ? '' : 'disabled'}>${ic('shuffle')}${n ? 'Even out the teams' : 'Teams are even'}</button>${back ? `<button class="btn ghost" data-r="undo">${ic('undo-2')}Undo</button>` : ''}<p>${note ? esc(note) : 'Points stay with the team.'}${Object.keys(s.moves || {}).length ? ' Moves start with the next question.' : ''}</p></div>` : ''}
      ${out.length ? `<div class="rout"><p>Removed</p>${out.map(p => `<button class="btn small ghost" data-rback="${esc(p.id)}">${ic('undo-2')}Bring back ${esc(p.name)}</button>`).join('')}</div>` : ''}`;
  }
  function open() {
    sel = null; back = null; note = ''; dirty = false;
    const dlg = ctx.openDialog('Players and teams', '<div id="roster"></div>'), box = $('#roster', dlg); dlg.classList.add('rosterdlg');
    let was = '', drag = null, quietClick = 0, old = S().phase;
    const draw = () => { const h = html(); if (drag || h === was) return; was = h; box.innerHTML = h; };
    box.onclick = e => {
      if (Date.now() < quietClick) return; const b = e.target.closest('button'), d = b?.dataset || {}, t = e.target.closest('[data-rt]')?.dataset.rt;
      if (d.rx) remove([d.rx]); else if (d.rback) restore(d.rback);
      else if (d.r === 'quiet') remove(all().filter(quiet).map(p => p.id)); else if (d.r === 'even') even(); else if (d.r === 'undo') undo();
      else if (canMove()) { const sp = S().players[sel]; if (sp && t && t !== teamAt(sp)) { move(sel, t); sel = null; } else if (d.rsel) sel = sel === d.rsel ? null : d.rsel; }
      draw();
    };
    box.onpointerdown = e => {
      const el = e.target.closest('[data-rsel]')?.parentElement; if (!el || e.button > 0 || !canMove()) return;
      const x0 = e.clientX, y0 = e.clientY, id = el.dataset.rp; let ghost = null, over = null;
      const mv = ev => {
        if (!ghost) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return; drag = id; ghost = el.cloneNode(true); ghost.classList.add('rghost'); ghost.style.width = el.offsetWidth + 'px'; document.body.append(ghost); el.classList.add('held'); }
        ghost.style.transform = `translate(${ev.clientX - 30}px,${ev.clientY - 22}px)`;
        const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-rt]'); if (t !== over) { over?.classList.remove('over'); t?.classList.add('over'); over = t; }
      };
      const up = ev => {
        for (const [k, f] of [['pointermove', mv], ['pointerup', up], ['pointercancel', up]]) window.removeEventListener(k, f);
        if (!ghost) return; ghost.remove(); drag = null; quietClick = Date.now() + 80; was = ''; sel = null; if (ev.type === 'pointerup' && over) move(id, over.dataset.rt); draw();
      };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    };
    draw();
    const iv = setInterval(() => { if (dlg.isConnected) return draw(); clearInterval(iv); if (dirty && S().phase === old && ['board', 'pick'].includes(old)) ctx.render(); }, 400);
  }
  return { open, remove, restore, settle, move, even, isLeft };
}
