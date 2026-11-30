import {players} from '../db/schema';
import {eq} from 'drizzle-orm';
import {PLACES} from '../constants/geography';
import {put,record} from './records';
import {randomInt} from 'node:crypto';

export function replacementOrigin(hometown:string,race:string,pick:(max:number)=>number=randomInt){
 if(PLACES.some(p=>p.name===hometown||p.id===hometown))return null;
 const sameRace=PLACES.filter(p=>p.race===race),pool=sameRace.length?sameRace:PLACES;
 return pool[pick(pool.length)].name;
}
/** Release-only migration. Deliberately not registered in startup or the calendar. */
export async function migrateRemovedPlayerOrigins(tx:any,now:Date){
 const key='map-player-origins-v81';if(await record(key,tx))return 0;
 const changes=[];
 for(const p of await tx.select().from(players)){
  const hometown=replacementOrigin(p.hometown,p.race);if(!hometown)continue;
  await tx.update(players).set({hometown}).where(eq(players.id,p.id));
  changes.push({playerId:p.id,from:p.hometown,to:hometown});
 }
 await put('system',key,{date:now.toISOString(),changes},tx);return changes.length;
}
