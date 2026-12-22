export default{
  id:'timing',name:'Pizzakast',desc:'Stopp markøren så nær midten som mulig.',
  play(stage){
    return new Promise(res=>{
      stage.innerHTML='<div class="mg-bar"><div class="mg-marker" id="m"></div></div><button class="btn big" id="b">STOPP</button>';
      let x=0,d=1,on=true;const m=stage.querySelector('#m');
      (function f(){if(!on)return;x+=d*2.6;if(x>=100||x<=0){x=Math.max(0,Math.min(100,x));d=-d}m.style.left=x+'%';requestAnimationFrame(f)})();
      stage.querySelector('#b').onclick=()=>{on=false;const s=Math.max(0,Math.round(100-Math.abs(x-50)*2));res({score:s,detail:s+'/100'})};
    });
  },
  bot(skill,rng){const s=Math.max(0,Math.round(100-(1-skill)*60*rng()-rng()*25));return{score:s,detail:s+'/100'}}
};
