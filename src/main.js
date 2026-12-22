import {state,persist,recordMatch} from './save.js';
import {sfx,music} from './audio.js';
import * as ui from './ui.js';
import {Game} from './game.js';
import {setItems} from './items.js';
import {Board} from './board.js';
import {BoardView} from './view.js';
import {loadMinigames,createRunner} from './minigames.js';
import {Net,hasChannel} from './network.js';

let BOARDS=[],MGS=[],runner=null,view=null,G=null;
const net=new Net();
const say=t=>{ui.log(t);if(net.role==='host')net.send({t:'log',text:t})};
function broadcast(){if(net.role==='host'&&G)net.send({t:'snap',snap:{...G.snapshot(),currentId:G.currentId}})}

const FX={
  async think(){await ui.sleep(420)},
  async matchStart(){say('Kampen starter!')},
  async round({round,final}){await ui.banner(final?'🔥 SISTE RUNDE!':`Runde ${round}`,final?1400:800)},
  async turn({p}){G.currentId=p.id;view.focus=p.id;if(p.kind!=='bot')await ui.banner(`${p.name} sin tur`,650)},
  async skip({p}){say(`${p.name} hopper over turen.`)},
  async dice({p,n}){sfx('dice');say(`${p.name} kastet ${n}.`);await ui.dice(n)},
  async step({p,to}){sfx('step');await view.move(p,to,210)},
  async key({p,n}){sfx('key');view.float(p,`+${n}🔑`,'#ffd54a');say(`${p.name} fikk ${n} nøkkel(er).`)},
  async gain({p,item}){sfx('reveal');view.float(p,item.icon);say(`${p.name} fikk ${item.icon} ${item.name}.`)},
  async full({p}){say(`${p.name} har fullt item-lager.`)},
  async damage({p,n,why}){sfx('hit');view.shake=10;view.float(p,`-${n}`,'#ff4f6d');say(`${p.name} tok ${n} skade (${why}).`);await ui.sleep(350)},
  async block({p,why}){sfx('shield');view.float(p,'🌵 BLOKKERT','#6ee06e');say(`${p.name} blokkerte ${why}!`);await ui.sleep(450)},
  async die({p}){sfx('die');say(`💀 ${p.name} døde og starter på nytt.`);await ui.banner(`💀 ${p.name}`,800);view.snap(p)},
  async heal({p,n}){sfx('heal');view.float(p,`+${n}💚`,'#6ee06e');say(`${p.name} fikk ${n} liv.`)},
  async goblet({p,stolen}){sfx('goblet');view.float(p,'🏆','#ffd54a');say(`🏆 ${p.name} ${stolen?'stjal':'kjøpte'} en pokal!`);await ui.banner(`🏆 ${p.name} tok pokalen!`,1300)},
  async item({p,item}){sfx(item.sfx);say(`${p.name} bruker ${item.icon} ${item.name}.`);await ui.banner(`${item.icon} ${item.name}`,900)},
  async projectile({item}){sfx(item.sfx);await ui.sleep(300)},
  async miss(){say('Bom! Ingen ble truffet.')},
  async trap({node}){view.float(node,'🐝','#ffd54a')},
  async trapHit(){sfx('buzz')},
  async beam(){sfx('zap')},
  async steal({p,t,what}){say(`${p.name} stjal ${what} fra ${t.name}.`);view.float(t,'🧲')},
  async egg({node}){sfx('step');view.float(node,'🍆');await ui.sleep(200)},
  async explode({node}){sfx('boom');view.shake=22;view.float(node,'💥','#ffb02e');await ui.sleep(450)},
  async portal({p,t}){sfx('warp');say(`${p.name} åpner et portal mot ${t.name}.`)},
  async warp({p}){view.snap(p);view.float(p,'🌀','#4fb3ff');await ui.sleep(250)},
  async drop({t}){sfx('crash');view.shake=18;view.float(t,'⚫');await ui.sleep(450)},
  async rocket(){sfx('rocket')},
  async shield({p}){sfx('shield');view.float(p,'🌵','#6ee06e')},
  async reveal({p,text}){sfx('reveal');await ui.banner('🎁 '+text,1600);say(`Presang til ${p.name}: ${text}`)},
  async summon({p}){sfx('summon');say(`${p.name} tilkaller et monster!`);await ui.banner('👹 Monster tilkalt',900)},
  async monster(){await ui.sleep(250)},
  async laserWarn({p,t}){sfx('laser');say(`⚠️ ${p.name} lader Giga-laser mot ${t.name}!`);await ui.banner(`⚠️ GIGA-LASER LADER – MÅL: ${t.name}`,1800)},
  async laserFire({t}){sfx('laser');view.shake=26;view.float(t,'⚡');await ui.sleep(600)},
  async goo({t}){sfx('goo');say(`${t.name} fikk oppblåste hender i 3 turer.`);view.float(t,'☢️')},
  async arcade({p,t}){sfx('arcade');say(`${p.name} utfordrer ${t.name} til arkade-duell!`)},
  async duel({p,o}){say(`${p.name} og ${o.name} duellerer i et minispill.`)},
  async chest({p}){sfx('reveal');say(`${p.name} åpner en kiste...`)},
  async shopClosed({p}){say(`${p.name}: butikken er stengt (trenger 1🔑 og plass).`)}
};
const io={
  async fx(type,d){const f=FX[type];if(f)await f(d);ui.hud(G);broadcast()},
  ask(p,kind,title,options,meta){
    if(p.kind==='remote')return net.ask(p.remoteId,{title,options,kind,name:p.name,color:p.color});
    return ui.choose(p,title,options,{kind});
  }
};

function toMenu(){
  net.close();net.role=null;G=null;view.G=null;ui.hud(null);music(false);
  ui.menu({board:setupBoard,local:setupLocal,minigame:setupMinigame,online:onlineMenu,
    settings:()=>ui.settings(state,persist,()=>music(false),toMenu),howto:()=>ui.howto(toMenu)});
}
function setupBoard(){
  ui.setup({title:'Brettmodus',min:2,max:8,count:4,humans:1,rounds:state.settings.rounds,onStart:startBoard,onBack:toMenu});
}
function setupLocal(){
  ui.setup({title:'Lokal flerspiller (samme skjerm)',min:2,max:8,count:3,humans:3,rounds:state.settings.rounds,onStart:startBoard,onBack:toMenu,
    extra:'<p class="sub">Send enheten rundt: hver menneskespiller tar sin tur.</p>'});
}
async function startBoard(cfg){
  G=new Game({board:BOARDS[0],players:cfg.players,rounds:cfg.rounds,io,minigames:runner,skill:state.settings.botSkill});
  G.currentId=0;
  ui.hideScreen();view.setGame(G);view.focus=0;ui.hud(G);music(true);
  let res;
  try{res=await G.run()}catch(e){console.error(e);music(false);ui.error('Noe gikk galt under spillet',ui.esc(e.message));return}
  music(false);recordMatch(res[0].player.name);
  if(net.role==='host')net.send({t:'end',rank:res.map(r=>({rank:r.rank,player:{name:r.player.name,color:r.player.color},goblets:r.goblets,keys:r.keys,damage:r.damage,mini:r.mini,kills:r.kills}))});
  ui.results(res,{onAgain:()=>startBoard(cfg),onMenu:toMenu});
}
function setupMinigame(){
  ui.setup({title:'Minispill-modus',min:1,max:8,count:2,humans:1,rounds_on:false,rounds:0,onBack:toMenu,
    onStart:cfg=>ui.pickMinigame(MGS,id=>playMg(cfg,id),()=>setupMinigame())});
}
async function playMg(cfg,id){
  ui.hideScreen();
  const players=cfg.players.map((p,i)=>({...p,id:i,color:['#ff4f6d','#4fb3ff','#6ee06e','#ffb02e','#c58bff','#ffe24a','#2dd4bf','#ff7ac6'][i]}));
  await runner.run(players,{mode:'solo',id});
  ui.hideScreen();
  const s=document.getElementById('screen');s.hidden=false;
  s.innerHTML='<div class="panel"><h2>Ferdig!</h2><div class="row"><button class="btn big" id="a">Spill igjen</button><button class="btn" id="m">Meny</button></div></div>';
  document.getElementById('a').onclick=()=>playMg(cfg,id);document.getElementById('m').onclick=toMenu;
}

/* Online (BroadcastChannel – samme nettleser, flere faner) */
function onlineMenu(){
  const s=ui.screen(`<h2>🌐 Online flerspiller</h2><p class="sub">Denne versjonen kobler spillere via <b>BroadcastChannel</b>: åpne spillet i flere faner eller vinduer i samme nettleser. Ekte internett-spill krever PeerJS (se README).</p>
  ${hasChannel?'':'<p class="err">Nettleseren støtter ikke BroadcastChannel.</p>'}
  <div class="menu"><button class="btn big" id="h">Opprett rom</button>
  <div class="row"><input id="code" placeholder="Romkode" maxlength="4"><input id="nm" placeholder="Navn" maxlength="12" value="Gjest"><button class="btn big" id="j">Bli med</button></div>
  <button class="btn" id="b">Tilbake</button></div>`);
  s.querySelector('#b').onclick=toMenu;
  s.querySelector('#h').onclick=hostLobby;
  s.querySelector('#j').onclick=()=>joinLobby(s.querySelector('#code').value.trim(),s.querySelector('#nm').value.trim()||'Gjest');
}
function hostLobby(){
  const code=net.host();
  const draw=()=>{
    const peers=[...net.peers.entries()];
    const s=ui.screen(`<h2>Rom: <span class="code">${code}</span></h2><p>Åpne spillet i en annen fane, velg «Bli med» og skriv inn koden.</p>
      <div class="res">${['Du (vert)',...peers.map(([,p])=>p.name+' 🌐')].map(n=>`<div class="rr"><span>${ui.esc(n)}</span></div>`).join('')}</div>
      <div class="row"><label>Bots <select id="bots">${Array.from({length:Math.max(0,8-1-peers.length)+1},(_,i)=>i).map(i=>`<option ${i===Math.min(3,7-peers.length)?'selected':''}>${i}</option>`).join('')}</select></label>
      <label>Runder <select id="r">${[6,8,10,12,15].map(v=>`<option ${v===state.settings.rounds?'selected':''}>${v}</option>`).join('')}</select></label></div>
      <div class="row"><button class="btn" id="b">Avbryt</button><button class="btn big" id="go">Start</button></div>`);
    s.querySelector('#b').onclick=toMenu;
    s.querySelector('#go').onclick=()=>{
      const bots=+s.querySelector('#bots').value;
      const players=[{name:'Vert',kind:'human'},...peers.map(([id,p])=>({name:p.name,kind:'remote',remoteId:id}))];
      for(let i=0;i<bots&&players.length<8;i++)players.push({name:ui.NAMES[(players.length)%8]+'🤖',kind:'bot'});
      if(players.length<2){ui.log('Trenger minst to spillere.');return}
      net.send({t:'start',boardId:BOARDS[0].id,rounds:+s.querySelector('#r').value});
      startBoard({players,rounds:+s.querySelector('#r').value});
    };
  };
  net.on(m=>{if(m.t==='peers')draw()});
  draw();
}
function joinLobby(code,name){
  if(code.length<4)return ui.log('Skriv inn romkoden (4 tegn).');
  let stop=null,pseudo=null;
  ui.screen(`<h2>Kobler til ${ui.esc(code.toUpperCase())}…</h2><p>Venter på at verten starter spillet.</p><button class="btn" id="b">Avbryt</button>`);
  document.getElementById('b').onclick=()=>{stop&&stop();toMenu()};
  stop=net.join(code,name);
  net.on(async m=>{
    if(m.t==='welcome')ui.screen(`<h2>✅ Tilkoblet</h2><p>Venter på at verten starter…</p>`);
    else if(m.t==='start'){stop&&stop();ui.hideScreen();pseudo={board:new Board(BOARDS.find(b=>b.id===m.boardId)),players:[],goblet:0,traps:[],monsters:[],round:0,rounds:m.rounds,finalRound:false,currentId:0}}
    else if(m.t==='snap'&&pseudo){
      const first=!pseudo.players.length;
      const old=new Map(pseudo.players.map(p=>[p.id,p]));
      Object.assign(pseudo,m.snap);
      if(first){view.setGame(pseudo)}
      else for(const p of pseudo.players){const o=old.get(p.id);if(o&&o.node!==p.node)view.move(p,p.node,200);else if(!view.pos.has(p.id))view.snap(p)}
      view.focus=pseudo.currentId;ui.hud(pseudo);
    }
    else if(m.t==='log')ui.log(m.text);
    else if(m.t==='ask'){const v=await ui.choose({color:m.payload.color,name:m.payload.name},m.payload.title,m.payload.options,{kind:m.payload.kind});net.reply(m.from,m.q,v)}
    else if(m.t==='end'){view.G=null;ui.hud(null);ui.results(m.rank,{onAgain:toMenu,onMenu:toMenu})}
  });
}

async function boot(){
  try{
    const get=n=>fetch(`./data/${n}.json`).then(r=>{if(!r.ok)throw new Error(`${n}.json: HTTP ${r.status}`);return r.json()});
    const [items,boards,mgs]=await Promise.all([get('items'),get('boards'),get('minigames')]);
    setItems(items.items);BOARDS=boards.boards;MGS=await loadMinigames(mgs);
    view=new BoardView(document.getElementById('board'));
    runner=createRunner({list:MGS,ui,getSkill:()=>state.settings.botSkill});
    window.rp2={startBoard,playMg,get game(){return G},fx:FX};
    window.__rp2Boot=true;
    toMenu();
  }catch(e){
    console.error(e);window.__rp2Boot=true;
    ui.error('Kunne ikke laste spillet',`${ui.esc(e.message)}<br><br>Spillet må kjøres via en nettserver (GitHub Pages eller <code>python -m http.server</code>). Åpner du <code>index.html</code> direkte fra disk blokkerer nettleseren moduler og datafiler.`);
  }
}
addEventListener('error',e=>{if(window.__rp2Boot)console.error(e.message)});
boot();
