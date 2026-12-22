export default{
  id:'reaction',name:'Rømmel-reaksjon',desc:'Vent på grønt – trykk fortest mulig! For tidlig gir 0 poeng.',
  play(stage){
    return new Promise(res=>{
      stage.innerHTML='<div class="mg-big" id="rt" style="color:#ffb02e">VENT...</div><button class="btn big" id="rb">TRYKK</button>';
      let ready=false,t0=0,done=false;
      const to=setTimeout(()=>{ready=true;t0=performance.now();const e=stage.querySelector('#rt');e.textContent='TRYKK NÅ!';e.style.color='#6ee06e'},1300+Math.random()*2200);
      stage.querySelector('#rb').onclick=()=>{
        if(done)return;done=true;clearTimeout(to);
        if(!ready)return res({score:0,detail:'For tidlig!'});
        const ms=Math.round(performance.now()-t0);res({score:Math.max(0,1000-ms),detail:ms+' ms'});
      };
    });
  },
  bot(skill,rng){const ms=Math.round(700-skill*420+rng()*260);return{score:Math.max(0,1000-ms),detail:ms+' ms'}}
};
