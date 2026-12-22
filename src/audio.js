import {state} from './save.js';
let ctx=null,musicTimer=null,step=0;
const SFX={
  click:[[660,.05,'square']],step:[[330,.04,'triangle']],dice:[[300,.05,'square'],[420,.05,'square',.06],[540,.05,'square',.12]],
  hit:[[160,.14,'sawtooth'],[90,.18,'sawtooth',.05]],boom:[[110,.3,'sawtooth'],[60,.4,'square',.05]],whoosh:[[500,.12,'triangle'],[300,.12,'triangle',.08]],
  heal:[[523,.1,'sine'],[659,.1,'sine',.1],[784,.16,'sine',.2]],buzz:[[220,.25,'sawtooth']],zap:[[900,.08,'square'],[600,.08,'square',.08]],
  warp:[[200,.1,'sine'],[800,.2,'sine',.1]],crash:[[80,.4,'sawtooth']],rocket:[[150,.4,'sawtooth'],[300,.3,'sawtooth',.2]],shield:[[440,.1,'triangle'],[880,.1,'triangle',.1]],
  reveal:[[392,.1,'triangle'],[523,.1,'triangle',.12],[659,.2,'triangle',.24]],summon:[[100,.5,'sawtooth'],[70,.5,'square',.2]],laser:[[1200,.5,'sawtooth'],[200,.4,'square',.4]],
  goo:[[180,.2,'sine'],[140,.2,'sine',.15]],arcade:[[880,.06,'square'],[660,.06,'square',.07],[990,.1,'square',.14]],
  win:[[523,.15,'square'],[659,.15,'square',.15],[784,.15,'square',.3],[1047,.35,'square',.45]],key:[[880,.08,'triangle'],[1175,.12,'triangle',.08]],
  goblet:[[523,.12,'square'],[784,.12,'square',.12],[1047,.3,'square',.24]],die:[[300,.2,'sawtooth'],[200,.2,'sawtooth',.2],[100,.4,'sawtooth',.4]],
  countdown:[[440,.12,'square']],go:[[880,.25,'square']]
};
const ac=()=>ctx||(ctx=new (window.AudioContext||window.webkitAudioContext)());
function tone(f,d,type='square',at=0,vol=1){
  const c=ac(),o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;
  o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.18*vol*state.settings.volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02);
}
export function sfx(name){
  if(!state.settings.sfx)return;
  const s=SFX[name];if(!s)return;
  try{for(const [f,d,t,at] of s)tone(f,d,t,at||0)}catch{}
}
const SCALE=[0,3,5,7,10,12,10,7];
export function music(on){
  clearInterval(musicTimer);musicTimer=null;
  if(!on||!state.settings.music)return;
  musicTimer=setInterval(()=>{try{tone(220*Math.pow(2,SCALE[step++%SCALE.length]/12),.28,'triangle',0,.5)}catch{}},320);
}
