const id=()=>Math.random().toString(36).slice(2,8);
export const hasChannel=typeof BroadcastChannel!=='undefined';
export class Net{
  constructor(){this.me=id();this.ch=null;this.handlers=[];this.pending=new Map();this.peers=new Map();this.role=null;this.room=null}
  open(room,role){
    if(!hasChannel)throw new Error('BroadcastChannel støttes ikke i denne nettleseren.');
    this.close();this.room=room;this.role=role;
    this.ch=new BroadcastChannel('rommel2-'+room);
    this.ch.onmessage=e=>this.recv(e.data);
  }
  close(){if(this.ch)this.ch.close();this.ch=null;this.peers.clear();this.pending.clear();this.handlers.length=0}
  on(fn){this.handlers.push(fn)}
  send(m){if(this.ch)this.ch.postMessage({...m,from:this.me})}
  recv(m){
    if(!m||m.from===this.me)return;
    if(this.role==='host'){
      if(m.t==='join'&&!this.peers.has(m.from)){this.peers.set(m.from,{name:m.name});this.send({t:'welcome',to:m.from});this.handlers.forEach(h=>h({t:'peers'}))}
      if(m.t==='reply'&&m.to===this.me){const r=this.pending.get(m.q);if(r){this.pending.delete(m.q);r(m.value)}}
    }else if(m.to&&m.to!==this.me)return;
    this.handlers.forEach(h=>h(m));
  }
  ask(peer,payload){return new Promise(res=>{const q=id();this.pending.set(q,res);this.send({t:'ask',to:peer,q,payload})})}
  reply(host,q,value){this.send({t:'reply',to:host,q,value})}
  host(){const code=Math.random().toString(36).slice(2,6).toUpperCase();this.open(code,'host');return code}
  join(code,name){
    this.open(code.toUpperCase(),'client');
    const t=setInterval(()=>this.send({t:'join',name}),800);
    this.send({t:'join',name});
    return()=>clearInterval(t);
  }
}
