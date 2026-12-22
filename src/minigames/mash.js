export default{
  id:'mash',name:'Knappekrig',desc:'Trykk så mange ganger du kan på 4 sekunder.',
  play(stage){
    return new Promise(res=>{
      stage.innerHTML='<div class="mg-big" id="c">0</div><button class="btn big" id="b">TRYKK!</button><div id="t">4.0 s</div>';
      let c=0,t=4,done=false;
      const b=stage.querySelector('#b');
      const hit=e=>{e.preventDefault();if(!done)stage.querySelector('#c').textContent=++c};
      b.addEventListener('pointerdown',hit);
      const kd=e=>{if(e.code==='Space'||e.key==='Enter')hit(e)};
      addEventListener('keydown',kd);
      const iv=setInterval(()=>{t-=.1;if(t<=0){clearInterval(iv);done=true;removeEventListener('keydown',kd);res({score:c,detail:c+' trykk'})}else stage.querySelector('#t').textContent=t.toFixed(1)+' s'},100);
    });
  },
  bot(skill,rng){const c=Math.round(14+skill*18+rng()*10);return{score:c,detail:c+' trykk'}}
};
