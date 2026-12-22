import {eq,and,inArray,sql} from 'drizzle-orm';
import {db} from '../db';
import {clubs,players} from '../db/schema';
import {drawClubHome} from '../engine/clubHome';
import {put,record} from './records';
import type {Race} from '../types';

const batch='club-home-20261222';
export async function redistributeRecentClubs(){
 if(await record(batch))return;
 await db.transaction(async tx=>{
  await tx.execute(sql`SELECT pg_advisory_xact_lock(719092)`);
  if(await record(batch,tx))return;
  const fresh=await tx.execute(sql`select payload->>'userId' uid from game_records where kind='account'
   and (payload->>'createdAt')::timestamptz between '2026-12-19T06:27:48Z' and '2026-12-22T06:27:48Z'
   order by payload->>'createdAt'`);
  const teams=await tx.select({id:clubs.id,userId:clubs.userId,race:clubs.race,hometown:clubs.hometown,isBot:clubs.isBot}).from(clubs).where(eq(clubs.isBot,false)).for('update');
  const ids=new Set(fresh.rows.map(r=>r.uid));
  const settled=teams.filter(c=>!ids.has(c.userId));
  const moves=[];
  for(const c of teams.filter(c=>ids.has(c.userId)).sort((a,b)=>a.id.localeCompare(b.id))){
   const home=drawClubHome(c.race as Race,settled,c.hometown);
   const owned=and(eq(players.clubId,c.id),eq(players.isMercenary,false));
   const squad=await tx.select({id:players.id,hometown:players.hometown}).from(players).where(owned).for('update');
   moves.push({id:c.id,from:c.hometown,to:home.name,squad});
   settled.push({...c,hometown:home.name});
  }
  await put('club-home-history',batch,{moves,date:new Date().toISOString()},tx);
  for(const m of moves){
   await tx.update(clubs).set({hometown:m.to}).where(eq(clubs.id,m.id));
   if(m.squad.length)await tx.update(players).set({hometown:m.to}).where(inArray(players.id,m.squad.map(p=>p.id)));
  }
 });
}
