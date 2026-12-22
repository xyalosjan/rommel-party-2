export default{
  id:'treasure',name:'Skattesøk',desc:'Grav etter skatten i et 5×5-felt. Tre forsøk – varmt eller kaldt!',
  play(stage){
    return new Promise(res=>{
      const T=Math.floor(Math.random()*25);let tries=3,best=99;
      stage.innerHTML='<div id="h" class="mg-small">3 forsøk igjen</div><div class="grid5" id="g"></div>';
      const h=stage.querySelector('#h'),g=stage.querySelector('#g');
      const dist=i=>Math.abs((i%5)-(T%5))+Math.abs(Math.floor(i/5)-Math.floor(T/5));
      for(let i=0;i<25;i++){const b=document.createElement('button');b.className='btn';b.textContent='❓';
        b.onclick=()=>{if(!tries||b.disabled)return;b.disabled=true;tries--;const d=dist(i);best=Math.min(best,d);
          if(d===0){b.textContent='💎';tries=0;return res({score:100,detail:'Fant skatten!'})}
          b.textContent=d<=1?'🔥':d<=3?'🌡️':'🧊';h.textContent=tries+' forsøk igjen';
          if(!tries)res({score:Math.max(0,60-best*10),detail:'Nærmest: '+best+' ruter unna'})};
        g.append(b)}
    });
  },
  bot(skill,rng){const f=rng()<.12+skill*.28;return f?{score:100,detail:'Fant skatten!'}:{score:Math.max(0,60-Math.round(rng()*5+(1-skill)*3)*10),detail:'Ikke funnet'}}
};
