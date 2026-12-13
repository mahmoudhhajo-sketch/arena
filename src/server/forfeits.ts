import {eq,sql} from 'drizzle-orm';
import {db} from '../db';
import {clubs,gameRecords,worldState} from '../db/schema';
import {record,records,put} from './records';
import {refreshDivisionPositions} from './standings';
import {resolveProxyPrice} from '../engine/proxyBid';
const names=['hälsingarna','wineriver warriors','winstons yvk','linkans ligister','alvars alver','trolls troyce'];
export async function inactive(c:any,tx:any=db){
 const r=await record('inactive-wo-'+c.id,tx);
 return !!r&&r.userId===c.userId&&!!(await record('moderation-account-'+c.userId,tx))?.banned;
}
export function replay(a:any,bids:any[],removed:Set<string>){
 const ordered=[...bids].sort((a,b)=>a.date.localeCompare(b.date));
 let state:any={price:ordered[0]?.displayedPrice??a.price,bidderId:null};
 const caps=new Map();
 for(const b of ordered){
  if(removed.has(b.clubId))continue;
  const mode=b.bidType==='max'?'max':'single';
  if(mode==='max')caps.set(b.clubId,b.amount);
  else if(b.amount>caps.get(b.clubId))caps.delete(b.clubId);
  state=resolveProxyPrice(state,b.clubId,b.amount,mode,caps.get(state.bidderId));
 }
 return {...a,...state};
}
export async function applyForfeits(){
 await db.transaction(async(tx:any)=>{
 await tx.execute(sql`SELECT pg_advisory_xact_lock(719140)`);
 if(await record('wo-action-140',tx))return;
 const [w]=await tx.select().from(worldState);
 if(w.season!==2)return;
 const all=await tx.select().from(clubs),removed=new Set<string>();
 for(const c of all){
  if(c.isBot||!names.includes(c.name.trim().toLowerCase())||!(await record('moderation-account-'+c.userId,tx))?.banned)continue;
  removed.add(c.id);await put('inactive-wo','inactive-wo-'+c.id,{userId:c.userId},tx);
 }
 if(!removed.size)return;
 const fixtures=(await records('fixture',tx)).filter(f=>f.season===w.season&&f.played);
 const affected=new Set<string>(),backup:any[]=[];
 for(const f of fixtures){
  const h=removed.has(f.homeId),a=removed.has(f.awayId);
  if(!h&&!a)continue;
  affected.add(f.homeId);affected.add(f.awayId);
  backup.push(f);f.originalScore={home:f.homeScore,away:f.awayScore};
  f.homeScore=h?0:5;f.awayScore=a?0:5;f.administrativeWO=true;
  await put('fixture',f.id,f,tx);
 }
 const divisions=new Set<string>();
 for(const c of all.filter((c:any)=>affected.has(c.id)||removed.has(c.id))){
  let wins=0,draws=0,losses=0,goalsFor=0,goalsAgainst=0;
  for(const f of fixtures.filter(f=>f.homeId===c.id||f.awayId===c.id)){
   const h=f.homeId===c.id,x=h?f.homeScore:f.awayScore,y=h?f.awayScore:f.homeScore;
   goalsFor+=x;goalsAgainst+=y;
   if(removed.has(c.id)||x<y)losses++;else if(x===y)draws++;else wins++;
  }
  await tx.update(clubs).set({wins,draws,losses,goalsFor,goalsAgainst,recordString:[wins,draws,losses].join('/')}).where(eq(clubs.id,c.id));divisions.add(c.division);
 }
 for(const d of divisions)await refreshDivisionPositions(tx,d);
 const caps=await records('max-bid',tx),changed=[];
 for(const [kind,bidKind] of [['auction','bid'],['artifact-auction','artifact-bid']]){
  const bids=await records(bidKind,tx);
  for(const a of (await records(kind,tx)).filter(a=>!a.closed)){
   const history=bids.filter(b=>b.auctionId===a.id),drop=[...history,...caps.filter(b=>b.auctionId===a.id)].filter(b=>removed.has(b.clubId));
   if(!drop.length&&!removed.has(a.bidderId))continue;
   changed.push({auction:a,drop});
   for(const b of drop)await tx.delete(gameRecords).where(eq(gameRecords.id,b.id));
   if(removed.has(a.bidderId)||history.some(b=>removed.has(b.clubId)))await put(kind,a.id,replay(a,history,removed),tx);
  }
 }
 await put('system','wo-action-140',{clubs:[...removed],changed,fixtures:backup.map(f=>({id:f.id,score:f.originalScore}))},tx);
 console.log('Administrative WO',removed.size,backup.length,changed.length);
 });
}
