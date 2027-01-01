// Who is still in, who is out, and who put them there, drawn for the TV:
// the tournament ladder (Table Tennis), the funnel of a survival game (Crowded Floor, The Clock Is Watching),
// the teams after someone is knocked out, and the road of the whole night on the leaderboard.
import { esc, badge, ROUNDS } from './shared.js';
import { ic } from './icons.js';
import { buddy } from './juice.js';

// ---------- the draw ----------
// list: the sides still in, each a list of player ids. same(a, b): are two sides on the same team (they never meet).
// The first round has just enough matches to leave 2, 4, 8 or 16 sides, so later rounds come out even. Whoever has no match moves on.
export function drawRound(list, same = () => false, first = false) {
  const rest = list.map((u, i) => ({ u, i })), out = [];
  while (rest.length > 1) {
    // a team with more than half of the sides left has to be in every match, or its players would be left with each other
    const big = rest.find(x => rest.filter(y => x === y || same(x.u, y.u)).length * 2 >= rest.length), x = rest[0], inBig = big && (x === big || same(x.u, big.u));
    let k = rest.findIndex((y, j) => j && !same(x.u, y.u) && (!big || inBig || y === big || same(y.u, big.u)));
    if (k < 0) { out.push({ i: x.i, a: x.u, b: null }); rest.shift(); continue; }
    out.push({ i: x.i, a: x.u, b: rest[k].u, j: rest[k].i }); rest.splice(k, 1); rest.shift();
  }
  if (rest.length) out.push({ i: rest[0].i, a: rest[0].u, b: null });
  if (first) {
    let p = 1; while (p * 2 < list.length) p *= 2;
    const pairs = out.filter(e => e.b), m = Math.min(pairs.length, list.length - p), keep = new Set(Array.from({ length: m }, (_, k) => pairs[Math.floor(k * pairs.length / m)]));
    return out.sort((a, b) => a.i - b.i).flatMap(e => e.b && !keep.has(e) ? [{ a: e.a, b: null }, { a: e.b, b: null }] : [{ a: e.a, b: e.b }]);
  }
  return out.sort((a, b) => a.i - b.i).map(e => ({ a: e.a, b: e.b }));
}
export const winnerOf = e => !e.b ? e.a : e.w === 0 ? e.a : e.w === 1 ? e.b : null;
export const roundName = n => n <= 2 ? 'The final' : n <= 4 ? 'Semifinal' : n <= 8 ? 'Quarterfinal' : 'Knockout';
const colName = (n, r) => n <= 1 ? 'Champion' : n === 2 ? 'Final' : n <= 4 ? 'Semifinals' : n <= 8 ? 'Quarterfinals' : `Round ${r + 1}`;
const sidesIn = round => round.reduce((n, e) => n + (e.b ? 2 : 1), 0);

// ---------- where everything goes, in percent of the board ----------
// L: { rounds: [[{ a, b, w, pts }]], champ }. Up to 8 sides run left to right; a bigger field comes in from both ends and meets in the middle.
export function ladderPlan(L, two) {
  const R = L.rounds.length, cols = [], lines = [], mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const sizes = L.rounds.map(sidesIn); for (let k = L.rounds[R - 1].length; ; k = Math.ceil(k / 2)) { sizes.push(L.champ && sizes.length === R ? 1 : k); if (sizes[sizes.length - 1] === 1) break; }
  const T = sizes.length, half = (i, n) => two && n > 1 && i >= n / 2 ? 1 : 0;
  // the first column sets the heights
  const first = L.rounds[0], load = [0, 0], at = [0, 0]; first.forEach((e, i) => load[half(i, first.length)] += e.b ? 2 : 1);
  let feed = first.map((e, i) => { const s = half(i, first.length), ys = (e.b ? [0, 1] : [0]).map(() => (++at[s] - .5) / load[s] * 100); return { y: mean(ys), ys, s }; });
  const rowH = 100 / Math.max(...load), cw = 100 / (two ? 2 * T - 1 : T), X = (r, s) => s ? 100 - (r + 1) * cw : r * cw;
  const box = (r, s, y, u, x = {}) => ({ r, s, x: X(r, s), y, u, ...x });
  cols[0] = first.flatMap((e, i) => e.b ? [e.a, e.b].map((u, k) => box(0, feed[i].s, feed[i].ys[k], u, { e, k, i })) : []);
  for (let r = 1; r < T; r++) {
    const prev = L.rounds[r - 1], round = L.rounds[r], n = prev ? prev.length : sizes[r], done = L.champ && r === T - 1;
    let list = done ? [{ y: two ? 50 : mean(feed.map(f => f.y)), s: 0, u: L.champ, from: feed.map((_, i) => i) }]
      : prev ? prev.map((e, i) => ({ y: feed[i].y, s: two && n > 1 ? half(i, n) : 0, u: winnerOf(e), from: [i] }))
      : Array.from({ length: n }, (_, i) => { const f = [i * 2, i * 2 + 1].filter(j => feed[j]); return { y: mean(f.map(j => feed[j].y)), s: half(i, n), u: null, from: f }; });
    // never let two boxes sit on top of each other
    for (const s of [0, 1]) { const q = list.filter(x => x.s === s).sort((a, b) => a.y - b.y); if (q.some((x, i) => i && x.y - q[i - 1].y < rowH * .98)) q.forEach((x, i) => x.y = (i + .5) / q.length * 100); }
    cols[r] = list.map((x, i) => { const e = round?.find(m => m.a === x.u || m.b === x.u || (x.u && (m.a[0] === x.u[0] || m.b?.[0] === x.u[0]))), k = e && e.a[0] !== x.u[0] ? 1 : 0; return box(r, x.s, x.y, x.u, { e: e?.b ? e : null, k, i, from: x.from }); });
    // a line from every box to the place it plays for
    for (const t of cols[r]) for (const f of t.from) {
      const E = prev?.[f], src = E ? cols[r - 1].filter(b => b.e === E || (!E.b && b.u?.[0] === E.a[0])) : cols[r - 1].filter((b, i) => i === f);
      for (const b of src) lines.push({ b, t, won: !!(E && winnerOf(E)?.[0] === b.u?.[0]), lost: !!(E?.b && winnerOf(E) && winnerOf(E)[0] !== b.u?.[0]), E });
    }
    feed = round ? round.map(e => { const m = cols[r].filter(b => b.u && (b.u[0] === e.a[0] || b.u[0] === e.b?.[0])); return { y: mean(m.map(b => b.y)) }; }) : cols[r].map(b => ({ y: b.y }));
  }
  return { cols, lines, sizes, T, cw, rowH, two };
}

// ---------- the ladder on the TV ----------
// who: { name(id), player(id), color(id), team(id) }. hot: the match that was just played. next: the one that comes now
export function ladderHTML(L, who, { hot = null, next = null } = {}) {
  const n = sidesIn(L.rounds[0]), teams = !!who.team(L.rounds[0][0].a[0]), two = !teams && n > 8, P = ladderPlan(L, two), { cw } = P;
  const names = u => u.map(who.name).join(u.length > 2 ? ', ' : ' and '), pad = cw * .07, W = cw * (two ? .86 : .8), H = Math.min(P.rowH * .84, 13);
  const edge = (b, out) => (b.s === 1) === out ? b.x + pad : b.x + pad + W;
  const path = l => { const x1 = edge(l.b, true), x2 = l.t.r === P.T - 1 && two ? (l.b.s ? l.t.x + pad + W : l.t.x + pad) : edge(l.t, false), m = (x1 + x2) / 2; return `M${x1} ${l.b.y}H${m}V${l.t.y}H${x2}`; };
  const hotW = hot && winnerOf(hot), now = L.champ ? P.T - 1 : L.rounds.length - 1;
  const boxes = P.cols.flat().map(b => {
    const last = b.r === P.T - 1, played = b.e && winnerOf(b.e), went = !last && b.u && !b.e && L.left?.length && b.u.every(id => L.left.includes(id)) && !L.rounds[b.r + 1]?.some(e => e.a === b.u || e.b === b.u), lost = went || (played && played[0] !== b.u[0]), fresh = hotW && b.u && b.u[0] === hotW[0] && !(b.e === hot) && P.lines.some(l => l.t === b && l.E === hot);
    const src = fresh && P.cols[b.r - 1]?.find(x => x.e === hot && x.u[0] === hotW[0]);
    const cls = ['ldb', !b.u && 'open', lost && 'lost', played && !lost && 'won', b.e && b.e === next && 'next', b.e === hot && hot && (lost ? 'hotl' : 'hotw'), fresh && 'fly', last && 'champ', b.u?.length > 1 && 'many', b.u?.length === 3 && 'trio'].filter(Boolean).join(' ');
    const team = last && b.u && who.team(b.u[0]), label = last && b.u && team && b.u.length > 3 ? team : b.u ? names(b.u) : '';
    const word = Math.max(3, ...label.split(' ').map(x => x.length)), f = two && !last ? `--f:${Math.min(1.7, (W - Math.min(2.5, H * .45) - 1) / (word * .62)).toFixed(2)}cqw;` : !last && b.u?.length === 1 ? `--f:${Math.max(1.3, Math.min(2, (W - 7.6) / (label.length * .62))).toFixed(2)}cqw;` : '';
    return `<div class="${cls}" style="${f}left:${b.x + pad}%;top:${b.y}%;width:${W}%;--h:${last ? Math.min(34, Math.max(H * 1.5, 20)) : H};--tc:${b.u ? who.color(b.u[0]) : 'transparent'};${src ? `--dx:${src.x - b.x}cqw;--dy:${src.y - b.y}cqh` : ''}">${last ? `<em class="ldcup">${ic(b.u ? 'crown' : 'trophy')}</em>` : ''}${b.u ? `<span class="ldf">${b.u.slice(0, last ? 6 : 3).map(id => buddy(who.player(id), lost ? 'sad' : last ? 'happy' : '')).join('')}</span><b>${esc(label)}</b>${b.e?.pts && played ? `<i>${b.e.pts[b.k]}</i>` : went || (b.e?.walk && lost) ? '<i class="went">Left</i>' : ''}` : ''}</div>`;
  }).join('');
  const heads = P.sizes.flatMap((k, r) => (two && r < P.T - 1 ? [0, 1] : [0]).filter(s => P.cols[r].some(b => b.s === s)).map(s => `<span class="${r === now ? 'on' : r < now ? 'past' : ''}" style="left:${s ? 100 - (r + 1) * cw : r * cw}%;width:${cw * .94}%">${colName(r === P.T - 1 ? 1 : k, r)}</span>`)).join('');
  return `<div class="ladder ${two ? 'two' : ''}"><div class="ldheads">${heads}</div><div class="ldboard"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[...P.lines].sort((a, b) => a.won - b.won).map(l => `<path pathLength="1" class="${l.won ? 'won' : l.lost ? 'lost' : ''} ${l.won && hot && l.E === hot ? 'hot' : ''}" style="--tc:${l.won && l.b.u ? who.color(l.b.u[0]) : ''}" d="${path(l)}"/>`).join('')}</svg>${boxes}</div></div>`;
}
// the whole screen between two matches: what just happened, the ladder, what comes next
export function ladderStage(L, who, { hot, next, label = 'Table Tennis' } = {}) {
  const names = u => esc(u.map(who.name).join(u.length > 2 ? ', ' : ' and ')), tint = u => `<span style="color:${who.color(u[0])}">${names(u)}</span>`, many = u => u.length > 1;
  const faces = (u, m) => `<span class="ldhf">${u.slice(0, 3).map(id => buddy(who.player(id), m)).join('')}</span>`, w = hot && winnerOf(hot), l = hot && (hot.w ? hot.a : hot.b);
  let head;
  if (L.champ) { const t = who.team(L.champ[0]), teamWin = t && L.champ.length > 3; head = `<small>${label}</small><h1>${ic('crown')}${teamWin ? `<span style="color:${who.color(L.champ[0])}">${esc(t)}</span> win the table` : `${tint(L.champ)} ${many(L.champ) ? 'are the champions' : 'is the champion'}`}</h1>`; }
  else if (hot) head = `<small>${hot.pts ? `${Math.max(...hot.pts)} to ${Math.min(...hot.pts)}` : label}</small><h1>${faces(w, 'happy')}${tint(w)} ${many(w) ? 'knock' : 'knocks'} out ${tint(l)}${faces(l, 'sad')}</h1>`;
  else head = `<small>${label}</small><h1>Lose once and you're out</h1>`;
  return `<div class="ldstage ${L.champ ? 'end' : ''}"><header>${head}</header>${ladderHTML(L, who, { hot, next })}<footer>${next ? `<small>Up next</small>${faces(next.a, '')}<b>${tint(next.a)} against ${tint(next.b)}</b>${faces(next.b, '')}` : ''}</footer></div>`;
}

// ---------- a survival game, round by round ----------
// stages: [[label, [ids that fell]]], alive: who made it
export function funnelHTML(stages, alive, P) {
  const total = alive.length + stages.reduce((n, s) => n + s[1].length, 0) || 1; let left = total;
  const face = (id, m) => `<span class="fnp ${m}">${buddy(P(id), m === 'gone' ? 'sad' : 'happy')}<small>${esc(P(id)?.name || '')}</small></span>`, big = n => n > 9 ? 'tiny' : n > 4 ? 'mid' : '';
  return `<div class="funnel">${stages.map(([t, ids], i) => { const a = left; left -= ids.length; return `<div class="fncol" style="--i:${i};--a:${a / total};--b:${left / total}"><p><b>${esc(t)}</b><small>${ids.length ? `${ids.length} of ${a} out` : 'Nobody out'}</small></p><div class="fnband ${big(ids.length)}">${ids.map(id => face(id, 'gone')).join('')}</div></div>`; }).join('')}
    <div class="fncol end" style="--i:${stages.length};--a:${left / total};--b:${left / total}"><p><b>Still standing</b><small>${alive.length} of ${total}</small></p><div class="fnband ${big(alive.length)}">${alive.map(id => face(id, 'in')).join('') || '<em>Nobody</em>'}</div></div></div>`;
}

// ---------- who is still in, after someone was knocked out ----------
// S.sdko remembers how each player went out: { how, by }
export const koText = (S, id) => { const k = S.sdko?.[id]; return !k ? 'Knocked out' : k.by && k.by !== id && S.players[k.by] ? `${k.how} by ${S.players[k.by].name}` : k.how; };
export function standHTML(S, fresh = []) {
  const ps = Object.values(S.players).filter(p => !p.left), rows = S.teams.map(t => [t, ps.filter(p => p.team === t.id)]).filter(x => x[1].length), all = rows.flatMap(x => x[1]), inn = all.filter(p => !p.out).length;
  return `<p class="kicker">${all.length - inn} knocked out so far</p><h1 class="mega">${inn} of ${all.length} still in</h1><div class="still" style="--n:${rows.length}">${rows.map(([t, m], i) => {
    const a = m.filter(p => !p.out), o = m.filter(p => p.out);
    return `<div class="strow" style="--tc:${t.color};--i:${i}"><div class="stn"><b>${esc(t.name)}</b><small>${a.length} still in</small></div><div class="stin">${a.map(p => `<span>${buddy(p, 'happy')}<small>${esc(p.name)}${t.cap === p.id ? ic('crown') : ''}</small></span>`).join('')}</div><div class="stout">${o.map(p => `<span class="${fresh.includes(p.id) ? 'new' : ''}">${buddy(p, 'sad')}<small>${esc(p.name)}<em>${esc(koText(S, p.id))}</em></small></span>`).join('')}</div></div>`; }).join('')}</div><p class="lede">Nobody is gone for good. They can win their way back in.</p>`;
}
// one line on the leaderboard
export function outStrip(S, more = true) {
  const o = S.mode === 'teams' ? Object.values(S.players).filter(p => p.out) : []; if (!o.length) return '';
  return `<div class="outstrip"><b>${ic('scissors')}Knocked out</b>${o.slice(0, 8).map(p => `<span style="--tc:${S.teams.find(t => t.id === p.team)?.color || '#888'}">${buddy(p, 'sad')}<i>${esc(p.name)}<small>${esc(koText(S, p.id))}</small></i></span>`).join('')}${o.length > 8 ? `<em>+${o.length - 8}</em>` : ''}${more ? '<small class="outway">They can win their way back in the next game</small>' : ''}</div>`;
}

// ---------- the road of the night ----------
// S.road: [{ k: 'round' | 'twist', t, ri, win }], win is the team or player that gained the most
const scoresOf = st => Object.fromEntries(st.map(x => [x.id, x.score]));
export function roadStart(S, st) { if (S.roadAt?.ri !== S.ri) S.roadAt = { ri: S.ri, s: scoresOf(st) }; }
export function roadEnd(S, st) {
  S.road ||= []; if (S.ri < 0 || !S.plan[S.ri] || S.road.some(x => x.k === 'round' && x.ri === S.ri)) return;
  const was = S.roadAt?.ri === S.ri ? S.roadAt.s : {}, g = st.map(x => [x.id, x.score - (was[x.id] || 0)]).sort((a, b) => b[1] - a[1])[0];
  S.road.push({ k: 'round', t: S.plan[S.ri].type, ri: S.ri, win: g?.[1] > 0 ? g[0] : null, pts: g?.[1] || 0 });
}
export function roadTwist(S, t, gains = []) {
  const g = {}; gains.forEach(([id, x]) => g[id] = (g[id] || 0) + x); const top = Object.entries(g).sort((a, b) => b[1] - a[1])[0];
  (S.road ||= []).push({ k: 'twist', t, ri: S.ri, win: top?.[1] > 0 ? top[0] : null, pts: top?.[1] || 0 });
}
export function roadHTML(S, twists) {
  const done = S.road || [], ahead = S.plan.slice(S.ri + 1).map(r => ({ k: 'round', t: r.type })); for (let i = S.tp ? S.tp.i : 0; S.tp && i < S.tp.total; i++) ahead.push({ k: 'round', t: null });
  const last = done.map(x => x.k).lastIndexOf('round'), nodes = [...done, ...ahead]; if (nodes.length < 2) return '';
  const winner = x => { if (!x.win) return '<small>&nbsp;</small>'; const t = S.mode === 'teams' && S.teams.find(y => y.id === x.win), p = S.players[x.win]; return t ? `<small class="rdt" style="--tc:${t.color}">${esc(t.name)}</small>` : p ? `<small class="rdp">${buddy(p, 'happy')}${esc(p.name)}</small>` : '<small>&nbsp;</small>'; };
  return `<div class="road ${nodes.length > 12 ? 'long' : ''}" style="--n:${nodes.length + 1}" aria-label="The night so far">${nodes.map((x, i) => `<div class="rdn ${x.k} ${i < done.length ? 'done' : ''} ${i === last ? 'now' : ''} ${i === done.length ? 'nextup' : ''}" title="${esc(x.k === 'twist' ? twists[x.t]?.name || 'All In' : ROUNDS[x.t]?.name || 'To be picked')}"><span class="rdi">${x.k === 'twist' ? ic(twists[x.t]?.icon || 'flame') : x.t ? badge(x.t, 44) : '<b>?</b>'}</span><em>${esc(x.k === 'twist' ? twists[x.t]?.name || 'All In' : ROUNDS[x.t]?.name || 'Your pick')}</em>${i < done.length ? winner(x) : `<small>${i === done.length ? 'Up next' : '&nbsp;'}</small>`}</div>`).join('')}<div class="rdn cup"><span class="rdi">${ic('trophy')}</span><em>The winner</em><small>&nbsp;</small></div></div>`;
}
