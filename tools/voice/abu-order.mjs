// Puts the lines in the order they matter (game night first) with the acting note each kind gets, for eleven.py.
import { readFileSync, writeFileSync } from 'node:fs';
const noop=()=>{};Object.assign(globalThis,{window:globalThis,matchMedia:()=>({matches:false,addEventListener:noop}),addEventListener:noop,localStorage:{getItem:()=>null,setItem:noop}});
const R='../../';
const {HOW,GAME_HOW,MIDNIGHT_LINES,SHOWDOWN}=await import(R+'js/narrator.js');const {ROUNDS}=await import(R+'js/shared.js');const {allThemeLines}=await import(R+'js/mafia-themes.js');const {SPELL,spellLine}=await import(R+'js/content-spell.js');
const L=JSON.parse(readFileSync(new URL('./lines.json',import.meta.url))).map(x=>x.text);const g={};const has=(a)=>new Set(a.map(t=>t.trim()));
const night=has([...Object.values(SHOWDOWN),...MIDNIGHT_LINES,GAME_HOW.night,...Object.keys(ROUNDS).filter(t=>!ROUNDS[t].off).map(t=>`${ROUNDS[t].name}. ${HOW[t]||''}`),'Hello! I will be your narrator tonight.','Narrator is on. I will explain each game before it starts.']);
const maf=has(allThemeLines()),sp=has(SPELL.flatMap(([w,d,s])=>[spellLine(w),d,s])),party=has(Object.values(GAME_HOW));
const off=has(Object.keys(ROUNDS).filter(t=>ROUNDS[t].off).map(t=>`${ROUNDS[t].name}. ${HOW[t]||''}`));
for(const t of L){const k=night.has(t)?'1night':party.has(t)?'2party':maf.has(t)?'3mafia':off.has(t)?'9off':sp.has(t)?'5spell':'4conquest';(g[k]||=[]).push(t)}
const NOTE = { '1night': '[dramatic, low] ', '2party': '[dramatic, low] ', '3mafia': '[dramatic, low] ', '4conquest': '[dramatic, low] ', '5spell': '' }; // spelling words stay plain, so they are clear
const out = Object.keys(NOTE).flatMap(k => (g[k] || []).map(text => ({ text, note: NOTE[k], group: k })));
writeFileSync(new URL('./abu-lines.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(out.length, 'lines,', out.reduce((a, x) => a + x.text.length + x.note.length, 0), 'credits');
