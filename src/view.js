import {TILES} from './board.js';
const TW=76,TH=38;
export class BoardView{
  constructor(canvas){
    this.c=canvas;this.x=canvas.getContext('2d');this.G=null;this.pos=new Map();this.floats=[];
    this.cam={x:0,y:0};this.focus=null;this.shake=0;this.t=0;
    addEventListener('resize',()=>this.resize());this.resize();
    requestAnimationFrame(t=>this.loop(t));
  }
  resize(){
    const d=Math.min(devicePixelRatio||1,2);this.d=d;
    this.c.width=Math.round(innerWidth*d);this.c.height=Math.round(innerHeight*d);
    this.scale=Math.max(.5,Math.min(1.25,Math.min(innerWidth/900,innerHeight/600)));
  }
  iso(x,y){return[(x-y)*TW/2,(x+y)*TH/2]}
  setGame(G){this.G=G;this.pos.clear();for(const p of G.players)this.snap(p)}
  nodeXY(i){const n=this.G.board.node(i);return{x:n.x,y:n.y}}
  snap(p){this.pos.set(p.id,this.nodeXY(p.node))}
  move(p,to,ms=240){
    const a={...this.pos.get(p.id)},b=this.nodeXY(to);
    return new Promise(res=>{
      const t0=performance.now();
      const f=()=>{
        const k=Math.min(1,(performance.now()-t0)/ms),e=k*(2-k);
        this.pos.set(p.id,{x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,h:Math.sin(k*Math.PI)*14});
        if(k<1)requestAnimationFrame(f);else{this.pos.set(p.id,{...b});res()}
      };f();
    });
  }
  float(where,text,color='#fff'){
    const q=typeof where==='number'?this.nodeXY(where):this.pos.get(where.id)||this.nodeXY(where.node);
    this.floats.push({x:q.x,y:q.y,text,color,t:0});
  }
  loop(now){
    const dt=Math.min(.05,(now-(this.t||now))/1000);this.t=now;
    try{this.draw(now,dt)}catch(e){console.error(e)}
    requestAnimationFrame(t=>this.loop(t));
  }
  draw(now,dt){
    const x=this.x,G=this.G,s=this.scale*this.d,W=this.c.width,H=this.c.height;
    x.setTransform(1,0,0,1,0,0);
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f0b878');g.addColorStop(.55,'#d9a566');g.addColorStop(1,'#9a6a3a');
    x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#ffe3a8';x.beginPath();x.arc(W*.8,H*.18,40*this.d,0,7);x.fill();
    if(!G)return;
    const fp=(this.focus!=null&&G.players[this.focus]&&this.pos.get(G.players[this.focus].id))||{x:6,y:4};
    const [fx,fy]=this.iso(fp.x,fp.y);
    this.cam.x+=(fx-this.cam.x)*Math.min(1,dt*4);this.cam.y+=(fy-this.cam.y)*Math.min(1,dt*4);
    this.shake=Math.max(0,this.shake-dt*30);
    const sx=(Math.random()-.5)*this.shake,sy=(Math.random()-.5)*this.shake;
    x.setTransform(s,0,0,s,W/2-this.cam.x*s+sx,H/2-this.cam.y*s+sy);
    x.lineCap='round';x.lineWidth=10;x.strokeStyle='#6b4a2e55';
    for(const n of G.board.nodes)for(const m of n.next){
      const a=this.iso(n.x,n.y),b=this.iso(G.board.node(m).x,G.board.node(m).y);
      x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
    }
    const nodes=[...G.board.nodes].sort((a,b)=>(a.x+a.y)-(b.x+b.y));
    x.font='18px system-ui,sans-serif';x.textAlign='center';
    for(const n of nodes){
      const [cx,cy]=this.iso(n.x,n.y),T=TILES[n.t];
      x.fillStyle='#00000040';this.diamond(cx,cy+8);x.fill();
      x.fillStyle=T.c;this.diamond(cx,cy);x.fill();
      x.strokeStyle='#00000055';x.lineWidth=2;x.stroke();
      if(T.i){x.fillStyle='#000';x.fillText(T.i,cx,cy+6)}
      if(n.id===G.goblet){
        x.strokeStyle='#ffd54a';x.lineWidth=4;this.diamond(cx,cy);x.stroke();
      }
    }
    const ents=[];
    const gp=G.board.node(G.goblet);ents.push({d:gp.x+gp.y+.2,f:()=>{const [cx,cy]=this.iso(gp.x,gp.y);x.font='34px system-ui';x.fillText('🏆',cx,cy-12+Math.sin(now/300)*3)}});
    for(const t of G.traps){const n=G.board.node(t.node);ents.push({d:n.x+n.y+.1,f:()=>{const [cx,cy]=this.iso(n.x,n.y);x.font='20px system-ui';x.fillText('🐝',cx-14,cy-4)}})}
    for(const m of G.monsters){const n=G.board.node(m.node);ents.push({d:n.x+n.y+.3,f:()=>{const [cx,cy]=this.iso(n.x,n.y);x.font='28px system-ui';x.fillText('👹',cx+10,cy-8+Math.sin(now/200)*3)}})}
    const crowd={};
    for(const p of G.players){
      const q=this.pos.get(p.id)||this.nodeXY(p.node);
      const key=p.node,k=crowd[key]=(crowd[key]||0)+1;
      ents.push({d:q.x+q.y+.5,f:()=>this.player(p,q,k-1,now)});
    }
    ents.sort((a,b)=>a.d-b.d).forEach(e=>e.f());
    x.font='bold 18px system-ui';
    this.floats=this.floats.filter(f=>(f.t+=dt)<1.3);
    for(const f of this.floats){
      const [cx,cy]=this.iso(f.x,f.y);x.globalAlpha=Math.max(0,1.3-f.t);x.fillStyle=f.color;x.strokeStyle='#000';x.lineWidth=3;
      x.strokeText(f.text,cx,cy-40-f.t*40);x.fillText(f.text,cx,cy-40-f.t*40);x.globalAlpha=1;
    }
  }
  diamond(cx,cy){const x=this.x;x.beginPath();x.moveTo(cx,cy-TH/2);x.lineTo(cx+TW/2,cy);x.lineTo(cx,cy+TH/2);x.lineTo(cx-TW/2,cy);x.closePath()}
  player(p,q,k,now){
    const x=this.x,[cx0,cy0]=this.iso(q.x,q.y),cx=cx0+(k%2?14:-14)*(k>0?1:0),cy=cy0-(q.h||0)-(k>1?6:0);
    x.fillStyle='#0004';x.beginPath();x.ellipse(cx,cy+4,13,6,0,0,7);x.fill();
    x.fillStyle=p.color;x.strokeStyle='#000';x.lineWidth=2;
    x.beginPath();(x.roundRect||x.rect).call(x,cx-9,cy-26,18,26,6);x.fill();x.stroke();
    x.fillStyle='#f1d4b0';x.beginPath();x.arc(cx,cy-34,9,0,7);x.fill();x.stroke();
    x.fillStyle='#111';x.fillRect(cx-4,cy-36,2,3);x.fillRect(cx+2,cy-36,2,3);
    x.font='bold 12px system-ui';x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=3;x.strokeText(p.name,cx,cy-52);x.fillText(p.name,cx,cy-52);
    x.fillStyle='#000a';x.fillRect(cx-16,cy-49,32,4);x.fillStyle=p.hp>50?'#6ee06e':p.hp>25?'#ffb02e':'#ff4f6d';x.fillRect(cx-16,cy-49,32*p.hp/p.maxHp,4);
    if(p.cactus){x.font='16px system-ui';x.fillText('🌵',cx+16,cy-20)}
    if(p.waste>0){x.font='14px system-ui';x.fillText('☢️',cx-18,cy-20)}
  }
}
