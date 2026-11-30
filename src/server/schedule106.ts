import {db} from '../db';
import {clubs,worldState} from '../db/schema';
import {sql} from 'drizzle-orm';
import {record,records,put} from './records';
import {balancedSeasonSchedule} from '../engine/schedule';
export async function initializeSchedule106(){return db.transaction(async tx=>{
 await tx.execute(sql`SELECT pg_advisory_xact_lock(719306)`);
 if(await record('schedule-106',tx))return;
 const [world]=await tx.select().from(worldState);if(world?.season!==2)return;
 const fixtures=(await records('fixture',tx)).filter(f=>f.season===world.season),teams=await tx.select().from(clubs),before:any[]=[];
 if(!fixtures.length||fixtures.some(f=>f.played||+new Date(f.date)<=Date.now()))throw Error('Schemakorrigeringen kräver en ännu ospelad säsong.');
 for(const division of [...new Set(fixtures.map(f=>f.division))]){
  const local=fixtures.filter(f=>f.division===division),ids=teams.filter(c=>c.division===division).map(c=>c.id),byPair=new Map(local.map(f=>[f.homeId+'>'+f.awayId,f]));
  const opening=local.filter(f=>f.round===1).map(f=>[f.homeId,f.awayId] as [string,string]);
  const dates=Array.from({length:18},(_,r)=>{const date=new Set(local.filter(f=>f.round===r+1).map(f=>f.date));if(date.size!==1)throw Error('Otydligt matchdatum: '+division);return [...date][0];});
  if(ids.length!==10||local.length!==90||byPair.size!==90)throw Error('Ofullständig serie: '+division);
  const schedule=balancedSeasonSchedule(ids,Math.random,opening);
  for(let r=0;r<18;r++)for(const [home,away]of schedule[r]){const f=byPair.get(home+'>'+away);if(!f)throw Error('Match saknas');if(f.round!==r+1||f.date!==dates[r]){before.push({id:f.id,round:f.round,date:f.date});await put('fixture',f.id,{...f,round:r+1,date:dates[r]},tx);}}
 }
 await put('system','schedule-106',{date:new Date().toISOString(),season:world.season,before,minimumReturnRoundDistance:8},tx);
});}
