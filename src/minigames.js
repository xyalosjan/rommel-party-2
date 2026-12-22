export async function loadMinigames(data){
  const list=[];
  for(const m of data.minigames){
    try{const mod=await import(m.module);list.push({...m,...mod.default})}
    catch(e){console.error('Minispill feilet å laste:',m.id,e)}
  }
  if(!list.length)throw new Error('Ingen minispill kunne lastes.');
  return list;
}
const shuffle=(a,rng)=>a.map(v=>[rng(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
export function createRunner({list,ui,rng=Math.random,getSkill=()=>.6}){
  let last=null;
  return{
    list,
    async run(players,{mode='round',id=null}={}){
      const pool=id?list.filter(m=>m.id===id):list.filter(m=>m.id!==last);
      const mg=shuffle(pool.length?pool:list,rng)[0];last=mg.id;
      await ui.mgIntro(mg,players,mode);
      const out=[];
      for(const p of players){
        let r;
        if(p.kind==='human'){const stage=await ui.mgReady(mg,p);r=await mg.play(stage,p);await ui.mgShow(r)}
        else r=mg.bot(getSkill(),rng);
        out.push({player:p,score:r.score,detail:r.detail});
      }
      out.sort((a,b)=>b.score-a.score);
      await ui.mgResults(mg,out);
      return out;
    }
  };
}
