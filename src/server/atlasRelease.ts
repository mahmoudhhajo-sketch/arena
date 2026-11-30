import {migrateLaunchSchedule101} from './launchSchedule101';
import {db} from '../db';
import {clubs,players,matches,gameRecords} from '../db/schema';
import {eq,sql} from 'drizzle-orm';
import {PLACES} from '../constants/geography';
import {DIVISION_RENAMES} from '../constants/divisionAliases';
import {migrateRemovedPlayerOrigins,replacementOrigin} from './mapPlayerOrigins';
import {migrateLexiconLoanNames} from './lexiconLoanNames';
import {put,record} from './records';
/** Exact data references only: never replace words inside forum posts or commentary. */
export function renameDivisionReferences(value:any):any{
 if(typeof value==='string')return DIVISION_RENAMES[value]||value;
 if(Array.isArray(value))return value.map(renameDivisionReferences);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[DIVISION_RENAMES[k]||k,renameDivisionReferences(v)]));
 return value;
}
export async function migrateAtlasRelease(tx:any,now=new Date()){
 await tx.execute(sql`SELECT pg_advisory_xact_lock(719201)`);
 const key='atlas-release-101';if(await record(key,tx))return false;
 const moved:any[]=[];const all=await tx.select().from(clubs),byId=new Map<string,any>();
 for(const c of all){
  let hometown=c.hometown;
  if(/\blkab\b/i.test(c.name))hometown='Larutappe';
  else if(c.hometown==='Hillgrunby')hometown='Tvillingstäderna';
  else hometown=replacementOrigin(c.hometown,c.race)||c.hometown;
  const division=DIVISION_RENAMES[c.division]||c.division,arena:any=c.arena;
  const nextArena=arena&&(!arena.hometown||!PLACES.some(p=>p.name===arena.hometown))?{...arena,hometown}:arena;
  if(hometown!==c.hometown||division!==c.division||nextArena!==arena){await tx.update(clubs).set({hometown,division,...(nextArena?{arena:nextArena}:{})}).where(eq(clubs.id,c.id));moved.push({clubId:c.id,oldHometown:c.hometown,hometown,oldDivision:c.division,division});}
  byId.set(c.id,{...c,hometown,division});
 }
 const originCount=await migrateRemovedPlayerOrigins(tx,now);
 let references=0;
 for(const r of await tx.select().from(gameRecords)){
  // Keep migration audit records immutable.
  if(r.kind==='system')continue;
  const old:any=r.payload;let value:any=renameDivisionReferences(old);
  if(r.kind==='scout'){
   const club=byId.get(value.clubId||r.id.replace(/^scout-/,''));
   const home=PLACES.find(p=>p.name===club?.hometown)||PLACES[0];
   const exists=(id:string)=>PLACES.some(p=>p.id===id||p.name===id);
   if(value.locationId&&!exists(value.locationId))value.locationId=home.id;
   if(value.destination&&!exists(typeof value.destination==='string'?value.destination:value.destination.id)){
    value.destination=null;value.returnsAt=null;value.searchMode=null;value.locationId=home.id;
    value.message='Scouten har återvänt till '+home.name+' efter rikets nya kartläggning. Välj en ny resa.';
   }
  }
  if(JSON.stringify(value)!==JSON.stringify(old)){await tx.update(gameRecords).set({payload:value}).where(eq(gameRecords.id,r.id));references++;}
 }
 for(const m of await tx.select().from(matches)){
  const division=DIVISION_RENAMES[m.division]||m.division,report=renameDivisionReferences(m.matchReport);
  if(division!==m.division||JSON.stringify(report)!==JSON.stringify(m.matchReport))await tx.update(matches).set({division,matchReport:report}).where(eq(matches.id,m.id));
 }
 await migrateLexiconLoanNames(tx);
 await put('system',key,{date:now.toISOString(),moved,originCount,references,divisionAliases:DIVISION_RENAMES},tx);
 return true;
}
export async function initializeAtlasRelease(){return db.transaction(async tx=>{await migrateAtlasRelease(tx);await migrateLaunchSchedule101(tx);});}
