import {canonicalTown,TOWN_ALIASES} from '../constants/townNames';
import {coachesForSeason} from '../constants/seasonCoaches';
import {worldState,gameRecords,matches} from '../db/schema';
import {db} from '../db';
import {clubs,players} from '../db/schema';
import {eq,sql} from 'drizzle-orm';
import {record,put,records} from './records';
import {equippedAttributes} from '../constants/market';
import {calculateSeasonWage} from '../engine/playerGenerator';
export async function initializeRevision105(){return db.transaction(async tx=>{
 await tx.execute(sql`SELECT pg_advisory_xact_lock(719305)`);if(await record('revision-105',tx))return;
 const moved:any[]=[],wages:any[]=[];
 for(const c of await tx.select().from(clubs)){
  const name=c.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if(/\blkab\b/.test(name)||name.includes('smalands husarer')){moved.push({clubId:c.id,from:c.hometown,to:'Vattne'});await tx.update(clubs).set({hometown:'Vattne'}).where(eq(clubs.id,c.id));}
  else if(canonicalTown(c.hometown)!==c.hometown)await tx.update(clubs).set({hometown:canonicalTown(c.hometown)}).where(eq(clubs.id,c.id));
 }
 for(const p of await tx.select().from(players)){
  const update:any={};if(p.race==='dwarf'&&p.hometown==='Clamklyte')update.hometown='Vattne';else if(canonicalTown(p.hometown)!==p.hometown)update.hometown=canonicalTown(p.hometown);
  const attrs=equippedAttributes({attributes:p.attributes as any,artifacts:p.artifacts as string[]});
  const next=calculateSeasonWage(attrs),previous=calculateSeasonWage(attrs,3);
  const wage=Math.max(300,p.wage-Math.max(0,previous-next));
  if(wage!==p.wage){update.wage=wage;wages.push({playerId:p.id,before:p.wage,after:wage});}
  if(Object.keys(update).length)await tx.update(players).set(update).where(eq(players.id,p.id));
 }
 const reference=(await tx.select().from(clubs)).find(c=>c.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()==='smalands husarer');if(reference)await put('system','registration-quality-105',{referenceClubId:reference.id,wages:(await tx.select().from(players).where(eq(players.clubId,reference.id))).filter(p=>!p.isMercenary&&!p.isDeceased).map(p=>p.wage)},tx);
 const names:Record<string,string>={...TOWN_ALIASES,'Division 2 Vattnaglod':'Division 2 Vattnaglöd','Division 3 Strandjorne':'Division 3 Strandjorme'};for(const [a,b]of Object.entries(TOWN_ALIASES))names[a.toLocaleLowerCase('sv').replaceAll(' ','-')]=b.toLocaleLowerCase('sv').replaceAll(' ','-');
 const rename=(v:any):any=>typeof v==='string'?(names[v]||v):Array.isArray(v)?v.map(rename):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[names[k]||k,rename(x)])):v;
 for(const r of await tx.select().from(gameRecords)){if(['system','forum-thread','forum-post','team-news','mail','official-news'].includes(r.kind))continue;const value=rename(r.payload);if(JSON.stringify(value)!==JSON.stringify(r.payload))await put(r.kind,r.id,value,tx);}
 for(const c of await tx.select().from(clubs)){const arena=rename(c.arena),division=names[c.division]||c.division;if(division!==c.division||JSON.stringify(arena)!==JSON.stringify(c.arena))await tx.update(clubs).set({division,arena}).where(eq(clubs.id,c.id));}
 for(const m of await tx.select({id:matches.id,division:matches.division}).from(matches)){if(names[m.division])await tx.update(matches).set({division:names[m.division]}).where(eq(matches.id,m.id));}
 const [world]=await tx.select().from(worldState),teams=await tx.select().from(clubs),hired=new Set(teams.map(c=>(c.coach as any)?.id));
 const free=coachesForSeason(world?.season||1).filter(c=>!hired.has(c.id)),races=[...new Set(free.map(c=>c.race))];
 const groups=new Map(races.map(r=>[r,free.filter(c=>c.race===r).sort((a,b)=>a.id.localeCompare(b.id))]));
 const profiles=[...free].sort((a,b)=>(b.trainingBonus+b.tacticsBonus)-(a.trainingBonus+a.tacticsBonus)||b.wage-a.wage);let index=0,round=0;
 while(index<profiles.length){for(const race of round%2?[...races].reverse():races){const coach=groups.get(race)!.shift();if(!coach)continue;const profile=profiles[index++];await put('coach-profile','coach-profile-'+coach.id,{coachId:coach.id,trainingBonus:profile.trainingBonus,tacticsBonus:profile.tacticsBonus,wage:profile.wage},tx);}round++;}
 for(const scout of await records('scout',tx)){const patch={...scout};let changed=false;for(const key of ['locationId','destination'])if(['lillkfiut','lillfiut'].includes(patch[key])){patch[key]='lillklint';changed=true;}if(changed)await put('scout',scout.id,patch,tx);}
 await put('system','revision-105',{date:new Date().toISOString(),moved,wages},tx);
});}
