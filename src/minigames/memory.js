const SY=['🍕','🐟','🥛','🥊'];
export default{
  id:'memory',name:'Minne-meny',desc:'Se sekvensen og gjenta den i riktig rekkefølge.',
  play(stage){
    return new Promise(res=>{
      const seq=Array.from({length:5},()=>SY[Math.floor(Math.random()*SY.length)]);
      stage.innerHTML='<div class="mg-big" id="s"></div><div class="row" id="r"></div>';
      const s=stage.querySelector('#s');let i=0;
      const show=()=>{if(i<seq.length){s.textContent=seq[i++];setTimeout(()=>{s.textContent='';setTimeout(show,180)},650)}else input()};
      const input=()=>{
        s.textContent='Din tur: 0 / '+seq.length;let k=0,done=false;
        for(const sym of SY){const b=document.createElement('button');b.className='btn big';b.textContent=sym;
          b.onclick=()=>{if(done)return;if(sym===seq[k]){k++;s.textContent='Din tur: '+k+' / '+seq.length;if(k===seq.length){done=true;res({score:100,detail:'Perfekt!'})}}else{done=true;res({score:k*20,detail:k+' riktige'})}};
          stage.querySelector('#r').append(b)}
      };
      setTimeout(show,500);
    });
  },
  bot(skill,rng){const k=Math.min(5,Math.round(2+skill*3*rng()+rng()*1.2));return{score:k*20,detail:k+' riktige'}}
};
