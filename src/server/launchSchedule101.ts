import {clubs,worldState} from '../db/schema';
import {DIVISION_NAMES} from '../constants/leagues';
import {balancedSeasonSchedule,fixtureDates} from '../engine/schedule';
import {record,records,put} from './records';
/** Covers the old server completing rollover between Tvekamp and deployment. */
export async function migrateLaunchSchedule101(tx:any,now=new Date()){
 const key='launch-schedule-101';if(await record(key,tx))return false;
 const [world]=await tx.select().from(worldState);if(world?.season!==2)return false;
 const transition=await record('season-transition-1',tx);if(!transition)return false;
 if(transition.scheduleRevision===101){await put('system',key,{date:now.toISOString(),alreadyCurrent:true},tx);return false;}
 const fixtures=(await records('fixture',tx)).filter(f=>f.season===2),dates=fixtureDates(new Date(transition.date));
 if(fixtures.some(f=>f.played)||+new Date(dates[0])<=+now)throw Error('Säsong 2 har redan börjat spelas; schemat måste granskas innan lanseringsflytten kan köras.');
 const teams=await tx.select().from(clubs),before=fixtures.map(f=>({id:f.id,date:f.date,round:f.round}));let count=0;
 for(const division of DIVISION_NAMES){const local=fixtures.filter(f=>f.division===division),ids=teams.filter((c:any)=>c.division===division).map((c:any)=>c.id),pairs=new Map(local.map(f=>[f.homeId+'>'+f.awayId,f]));
  if(ids.length!==10||local.length!==90||pairs.size!==90)throw Error('Ofullständigt premiärschema: '+division);
  const schedule=balancedSeasonSchedule(ids);
  for(let r=0;r<schedule.length;r++)for(const [home,away] of schedule[r]){const f=pairs.get(home+'>'+away);if(!f)throw Error('Matchpar saknas i '+division);await put('fixture',f.id,{...f,date:dates[r],round:r+1},tx);count++;}
 }
 await put('system','season-transition-1',{...transition,firstMatch:dates[0],scheduleRevision:101},tx);
 await put('system',key,{date:now.toISOString(),count,firstMatch:dates[0],before},tx);return true;
}
