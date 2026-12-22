export default{
  id:'dodge',name:'Støv-sprint',desc:'Styr (←/→, A/D eller dra) unna fallende steiner i 10 sekunder.',
  play(stage){
    return new Promise(res=>{
      stage.innerHTML='<canvas width="360" height="240" class="mg-canvas"></canvas>';
      const c=stage.querySelector('canvas'),x=c.getContext('2d');
      let px=180,left=false,right=false,t=0,rocks=[],last=performance.now(),over=false;
      const kd=e=>{if(e.code==='ArrowLeft'||e.code==='KeyA')left=e.type==='keydown';if(e.code==='ArrowRight'||e.code==='KeyD')right=e.type==='keydown'};
      addEventListener('keydown',kd);addEventListener('keyup',kd);
      const pm=e=>{const r=c.getBoundingClientRect();px=Math.max(14,Math.min(346,(e.clientX-r.left)/r.width*360))};
      c.addEventListener('pointermove',pm);c.addEventListener('pointerdown',pm);
      const end=s=>{if(over)return;over=true;removeEventListener('keydown',kd);removeEventListener('keyup',kd);res({score:Math.round(s),detail:(s/10).toFixed(1)+' s'})};
      (function f(now){
        if(over)return;
        const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
        if(left)px-=240*dt;if(right)px+=240*dt;px=Math.max(14,Math.min(346,px));
        if(Math.random()<dt*(3+t*.5))rocks.push({x:Math.random()*340+10,y:-10,v:120+Math.random()*120+t*10,r:8+Math.random()*8});
        for(const r of rocks){r.y+=r.v*dt;if(Math.hypot(r.x-px,r.y-212)<r.r+12)return end(t*10)}
        rocks=rocks.filter(r=>r.y<260);
        x.fillStyle='#d9a566';x.fillRect(0,0,360,240);
        x.fillStyle='#8b6b4b';for(const r of rocks){x.beginPath();x.arc(r.x,r.y,r.r,0,7);x.fill()}
        x.fillStyle='#4fb3ff';x.fillRect(px-12,200,24,24);x.fillStyle='#fff';x.fillText((10-t).toFixed(1),8,16);
        if(t>=10)return end(100+10);
        requestAnimationFrame(f);
      })(performance.now());
    });
  },
  bot(skill,rng){const s=Math.min(110,Math.round((4+skill*5.5*rng()+rng()*2.5)*10));return{score:s,detail:(s/10).toFixed(1)+' s'}}
};
