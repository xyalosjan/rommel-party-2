import {sfx} from './audio.js';
import {animateDice} from './dice.js';
export const $=id=>document.getElementById(id);
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export const NAMES=['Jan','Kari','Ola','Nora','Per','Lise','Truls','Mia'];

export function screen(html,cls=''){const s=$('screen');s.innerHTML=`<div class="panel ${cls}">${html}</div>`;s.hidden=false;return s}
export function hideScreen(){const s=$('screen');s.hidden=true;s.innerHTML=''}
function bind(root,map){root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{sfx('click');map[b.dataset.a]&&map[b.dataset.a]()})}

export function menu(h){
  const s=screen(`<h1>Rømmel Party 2</h1><p class="sub">Norsk partykaos for 2–8 spillere</p><div class="menu">
    <button class="btn big" data-a="board">🎲 Brettmodus</button>
    <button class="btn big" data-a="minigame">🎮 Minispill-modus</button>
    <button class="btn big" data-a="online">🌐 Online flerspiller</button>
    <button class="btn big" data-a="local">👥 Lokal flerspiller</button>
    <button class="btn" data-a="settings">⚙️ Innstillinger</button>
    <button class="btn" data-a="howto">❓ Slik spiller du</button></div>`);
  bind(s,h);
}
export function error(title,detail){
  screen(`<h2>⚠️ ${esc(title)}</h2><p>${detail}</p><button class="btn" onclick="location.reload()">Last inn på nytt</button>`,'err');
}
export function howto(back){
  const s=screen(`<h2>Slik spiller du</h2><ul class="how">
  <li><b>Mål:</b> Flest 🏆 pokaler når siste runde er ferdig. Pokalen står på en gylden rute. Gå dit med 3 🔑 for å kjøpe den.</li>
  <li><b>Tur:</b> Bruk ett item (valgfritt), kast terningen og gå. Ved veiskille velger du retning.</li>
  <li><b>Ruter:</b> 🔑 nøkkel · 🎁 item · 📦 kiste · 🛒 butikk (1🔑) · ☠️ fare · 💚 helbred · 🎮 minispill-duell om nøkkel.</li>
  <li><b>Liv:</b> Null liv betyr tilbake til start, minus én nøkkel og 60 liv.</li>
  <li><b>Minispill:</b> Etter hver runde spiller alle. Vinneren får 2🔑, nummer to 1🔑.</li>
  <li><b>Kontroller:</b> Klikk/trykk på knappene, eller bruk tastene 1–9 og Mellomrom. Minispill har egne kontroller som vises underveis.</li></ul>
  <button class="btn" data-a="back">Tilbake</button>`);
  bind(s,{back});
}
export function settings(state,persist,onChange,back){
  const st=state.settings;
  const s=screen(`<h2>Innstillinger</h2><div class="form">
  <label><input type="checkbox" id="s-sfx" ${st.sfx?'checked':''}> Lydeffekter</label>
  <label><input type="checkbox" id="s-mus" ${st.music?'checked':''}> Musikk</label>
  <label>Volum <input type="range" id="s-vol" min="0" max="1" step=".05" value="${st.volume}"></label>
  <label>Bot-nivå <input type="range" id="s-bot" min="0.1" max="1" step=".1" value="${st.botSkill}"></label>
  <label>Runder i brettmodus <select id="s-rounds">${[6,8,10,12,15,20].map(n=>`<option ${n===st.rounds?'selected':''}>${n}</option>`).join('')}</select></label>
  <p class="sub">Statistikk: ${state.stats.matches} kamper spilt.</p></div>
  <button class="btn" data-a="back">Lagre og tilbake</button>`);
  const upd=()=>{st.sfx=$('s-sfx').checked;st.music=$('s-mus').checked;st.volume=+$('s-vol').value;st.botSkill=+$('s-bot').value;st.rounds=+$('s-rounds').value;persist();onChange()};
  s.querySelectorAll('input,select').forEach(e=>e.onchange=upd);
  bind(s,{back});
}
export function setup({title,min,max,count,humans,rounds,onStart,onBack,rounds_on=true,extra=''}){
  let n=count;
  const slots=Array.from({length:8},(_,i)=>({name:NAMES[i],kind:i<humans?'human':'bot'}));
  const render=()=>{
    const s=screen(`<h2>${esc(title)}</h2>${extra}
      <div class="row"><label>Antall spillere <select id="n">${Array.from({length:max-min+1},(_,i)=>min+i).map(v=>`<option ${v===n?'selected':''}>${v}</option>`).join('')}</select></label>
      ${rounds_on?`<label>Runder <select id="r">${[6,8,10,12,15,20].map(v=>`<option ${v===rounds?'selected':''}>${v}</option>`).join('')}</select></label>`:''}</div>
      <div class="slots">${slots.slice(0,n).map((p,i)=>`<div class="slot" style="border-color:${['#ff4f6d','#4fb3ff','#6ee06e','#ffb02e','#c58bff','#ffe24a','#2dd4bf','#ff7ac6'][i]}">
        <input data-n="${i}" value="${esc(p.name)}" maxlength="12"><select data-k="${i}"><option value="human" ${p.kind==='human'?'selected':''}>Menneske</option><option value="bot" ${p.kind==='bot'?'selected':''}>Bot</option></select></div>`).join('')}</div>
      <div class="row"><button class="btn" data-a="back">Tilbake</button><button class="btn big" data-a="go">Start</button></div>`);
    s.querySelector('#n').onchange=e=>{n=+e.target.value;render()};
    s.querySelectorAll('[data-n]').forEach(e=>e.oninput=()=>slots[+e.dataset.n].name=e.value.trim()||NAMES[+e.dataset.n]);
    s.querySelectorAll('[data-k]').forEach(e=>e.onchange=()=>slots[+e.dataset.k].kind=e.value);
    bind(s,{back:onBack,go:()=>{
      onStart({players:slots.slice(0,n).map(p=>({...p})),rounds:rounds_on?+s.querySelector('#r').value:rounds});
    }});
  };
  render();
}

export function hud(G){
  const h=$('hud');if(!G){h.hidden=true;return}
  h.hidden=false;
  const cur=G.currentId;
  $('round').textContent=G.finalRound?'🔥 SISTE RUNDE':`Runde ${Math.max(1,G.round)}/${G.rounds}`;
  $('players').innerHTML=G.players.map(p=>`<div class="pc ${p.id===cur?'on':''}" style="--c:${p.color}">
    <div class="pn">${esc(p.name)}${p.kind==='bot'?' 🤖':p.kind==='remote'?' 🌐':''}${p.cactus?' 🌵':''}${p.waste?' ☢️':''}</div>
    <div class="hp"><i style="width:${Math.max(0,p.hp)/p.maxHp*100}%"></i></div>
    <div class="st">🔑${p.keys} 🏆${p.goblets} 🎁${p.items.length}</div></div>`).join('');
}
export function log(t){
  const l=$('log');const d=document.createElement('div');d.textContent=t;l.append(d);
  while(l.children.length>6)l.firstChild.remove();
  setTimeout(()=>d.remove(),12000);
}
export async function banner(t,ms=900){const b=$('banner');b.textContent=t;b.hidden=false;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');await sleep(ms);b.hidden=true}
export async function dice(n){const d=$('dice');d.hidden=false;await animateDice(d,n);await sleep(350);d.hidden=true}

export function choose(p,title,options,{kind}={}){
  return new Promise(res=>{
    const a=$('ask');a.hidden=false;
    a.innerHTML=`<div class="ask-t" style="border-color:${p.color}"><b>${esc(title)}</b></div><div class="ask-o">${options.map((o,i)=>`<button class="btn opt" data-i="${i}" title="${esc(o.desc||'')}"><kbd>${i+1}</kbd> ${esc(o.label)}</button>`).join('')}</div><div class="ask-d" id="ask-d"></div>`;
    const done=i=>{removeEventListener('keydown',kd);a.hidden=true;a.innerHTML='';sfx('click');res(options[i].value)};
    const kd=e=>{if(e.target.tagName==='INPUT')return;const k=e.key==='0'?-1:parseInt(e.key,10)-1;if(k>=0&&k<options.length)done(k);else if(e.code==='Space'){e.preventDefault();done(0)}};
    addEventListener('keydown',kd);
    a.querySelectorAll('.opt').forEach(b=>{b.onclick=()=>done(+b.dataset.i);b.onmouseenter=()=>{$('ask-d').textContent=options[+b.dataset.i].desc||''}});
  });
}

const dots=ps=>ps.map(p=>`<span style="color:${p.color}">●</span> ${esc(p.name)}`).join(' &nbsp; ');
export async function mgIntro(mg,players,mode){
  const human=players.some(p=>p.kind==='human');
  const s=screen(`<div class="live">● LIVE KONKURRANSE</div><h2>${esc(mg.name)}</h2><p>${esc(mg.desc)}</p><p class="sub">${dots(players)}</p>${human?'<button class="btn big" data-a="go">Klar!</button>':''}`);
  sfx('arcade');
  if(!human){await sleep(900);return}
  await new Promise(r=>bind(s,{go:r}));
}
export async function mgReady(mg,p){
  const s=screen(`<h2>${esc(mg.name)}</h2><p style="color:${p.color}"><b>${esc(p.name)}</b> sin tur</p><div class="stage" id="stage"><button class="btn big" data-a="go">Jeg er klar</button></div>`);
  await new Promise(r=>bind(s,{go:r}));
  const st=$('stage');
  for(const n of [3,2,1]){st.innerHTML=`<div class="mg-big">${n}</div>`;sfx('countdown');await sleep(650)}
  sfx('go');st.innerHTML='';return st;
}
export async function mgShow(r){const st=$('stage');if(st)st.innerHTML=`<div class="mg-big">${r.score}</div><p>${esc(r.detail||'')}</p>`;await sleep(1100)}
export async function mgResults(mg,out){
  const human=out.some(o=>o.player.kind==='human');
  const s=screen(`<h2>${esc(mg.name)} – resultat</h2><div class="res">${out.map((o,i)=>`<div class="rr ${i?'':'f'}"><span>${i+1}. <span style="color:${o.player.color}">●</span> ${esc(o.player.name)}</span><span>${o.score} <small>${esc(o.detail||'')}</small></span></div>`).join('')}</div>${human?'<button class="btn big" data-a="go">Fortsett</button>':''}`);
  sfx(out[0]&&out[0].player.kind==='human'?'win':'key');
  if(!human){await sleep(1300);return}
  await new Promise(r=>bind(s,{go:r}));
}
export function results(rank,{onAgain,onMenu}){
  sfx('win');
  const s=screen(`<h2>🏆 ${esc(rank[0].player.name)} vinner!</h2><table class="tbl"><tr><th>#</th><th>Spiller</th><th>🏆</th><th>🔑</th><th>Skade</th><th>Minispill</th><th>Drap</th></tr>
  ${rank.map(r=>`<tr class="${r.rank===1?'f':''}"><td>${r.rank}</td><td style="color:${r.player.color}">${esc(r.player.name)}</td><td>${r.goblets}</td><td>${r.keys}</td><td>${r.damage}</td><td>${r.mini}</td><td>${r.kills}</td></tr>`).join('')}</table>
  <div class="row"><button class="btn big" data-a="again">Spill igjen</button><button class="btn" data-a="menu">Meny</button></div>`);
  bind(s,{again:onAgain,menu:onMenu});
}
export function pickMinigame(list,onPick,onBack){
  const s=screen(`<h2>Velg minispill</h2><div class="menu"><button class="btn big" data-a="r">🎲 Tilfeldig</button>${list.map(m=>`<button class="btn" data-m="${m.id}">${esc(m.name)}<br><small>${esc(m.desc)}</small></button>`).join('')}<button class="btn" data-a="back">Tilbake</button></div>`);
  bind(s,{r:()=>onPick(null),back:onBack});
  s.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{sfx('click');onPick(b.dataset.m)});
}
