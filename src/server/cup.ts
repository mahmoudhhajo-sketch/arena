import {Express} from 'express';
import {randomInt} from 'node:crypto';
import {eq,sql} from 'drizzle-orm';
import {db} from '../db';
import {clubs,worldState} from '../db/schema';
import {record,records,put} from './records';
import {seedCup,drawCupRound,cupPrize} from '../engine/cup';
import {SeededRNG} from '../engine/matchEngine';
import {CUP_NAME,CUP_FIRST_SEASON,CUP_ROUNDS,cupDates} from '../constants/cup';
import {fixtureVenue} from '../constants/venues';
import {liveMatchView} from './liveMatch';
import {teamNews} from './newsStatistics';
import {friendlyKickoff,swedishDay,hasFixtureOnDay} from '../constants/friendlies';
import {friendlyNotice} from './friendlies';


/** A newly drawn cup fixture takes precedence; keep already booked friendlies and their magic targets by moving their date. */
export async function reserveCupDate(tx:any,cupFixtures:any[]){
 await tx.execute(sql`SELECT pg_advisory_xact_lock(719143)`);
 const friendlies=await records('friendly-fixture',tx);
 const busy=[...await records('fixture',tx),...await records('cup-fixture',tx),...cupFixtures,...friendlies];
 const teams=await tx.select().from(clubs);
 for(const f of friendlies){
  if(f.played||!hasFixtureOnDay(cupFixtures,[f.homeId,f.awayId],f.date))continue;
  let date:string|undefined;
  for(let d=1;d<=366;d++){
   const day=new Date(Date.parse(swedishDay(f.date)+'T12:00:00Z')+d*86400000).toISOString().slice(0,10);
   try{const candidate=friendlyKickoff(day,new Date(f.date));if(!hasFixtureOnDay(busy.filter(x=>x.id!==f.id),[f.homeId,f.awayId],candidate)){date=candidate;break;}}catch{}
  }
  if(!date)throw Error('Kunde inte hitta en ledig dag för vänskapsmatchen.');
  const previousDate=f.date;f.date=date;await put('friendly-fixture',f.id,f,tx);
  for(const c of await records('friendly-challenge',tx))if(c.fixtureId===f.id)await put('friendly-challenge',c.id,{...c,date},tx);
  for(const id of [f.homeId,f.awayId]){const club=teams.find((c:any)=>c.id===id);if(club)await friendlyNotice(tx,club,'cup-reschedule-'+f.id,'Vänskapsmatch flyttad',`En cupmatch har lottats in den ${swedishDay(previousDate)}. Er vänskapsmatch spelas i stället ${swedishDay(date)} kl. 19.00 svensk tid. Uppställning och förberedd magi finns kvar.`,{matchId:f.id});}
 }
}

export async function createSeasonCup(tx:any,season:number,firstLeagueMatch:string){
 if(season<CUP_FIRST_SEASON||await record('cup-season-'+season,tx))return;
 const seed=randomInt(1,2147483647),rng=new SeededRNG(seed),teams=await tx.select().from(clubs),initial=seedCup(teams,()=>rng.next());
 const cup={season,seed,...initial,dates:cupDates(firstLeagueMatch),currentRound:1,championId:null,createdAt:new Date().toISOString()};
 const drawn=drawCupRound(season,1,initial.qualifyingIds,initial.entrants,cup.dates[0],()=>rng.next());await reserveCupDate(tx,drawn);for(const f of drawn)await put('cup-fixture',f.id,f,tx);
 await put('cup-season','cup-season-'+season,cup,tx);
}
export async function advanceCup(){
 await db.transaction(async(tx:any)=>{
  await tx.execute(sql`SELECT pg_advisory_xact_lock(719178)`);
  const [world]=await tx.select().from(worldState);if(!world||world.season<CUP_FIRST_SEASON)return;
  let cup=await record('cup-season-'+world.season,tx);
  if(!cup){const series=(await records('fixture',tx)).filter(f=>(f.season||1)===world.season).sort((a,b)=>a.date.localeCompare(b.date));if(!series.length)return;await createSeasonCup(tx,world.season,series[0].date);cup=await record('cup-season-'+world.season,tx);}
  if(!cup||cup.championId)return;
  const fixtures=(await records('cup-fixture',tx)).filter(f=>f.season===world.season),current=fixtures.filter(f=>f.round===cup.currentRound).sort((a,b)=>Number(a.id.split('-').at(-1))-Number(b.id.split('-').at(-1)));
  if(!current.length||current.some(f=>!f.played||!f.winnerId))return;
  if(cup.currentRound===9){const winnerId=current[0].winnerId;await put('cup-season',cup.id,{...cup,championId:winnerId,finishedAt:new Date().toISOString()},tx);const team=(await tx.select().from(clubs).where(eq(clubs.id,winnerId)))[0];await put('trophy','kejsarcup-'+world.season,{clubId:winnerId,season:world.season,name:'Kejsarcupen',date:new Date().toISOString(),clubName:team?.name},tx);return;}
  const round=cup.currentRound+1,ids=current.map(f=>f.winnerId).concat(round===2?cup.directIds:[]),rng=new SeededRNG(cup.seed+round*104729);
  const currentTeams=await tx.select().from(clubs),entries=cup.entrants.map((e:any)=>({...e,isBot:currentTeams.find((t:any)=>t.id===e.id)?.isBot??e.isBot,merit:currentTeams.find((t:any)=>t.id===e.id)?.merit??e.merit}));
  const drawn=drawCupRound(cup.season,round,ids,entries,cup.dates[round-1],()=>rng.next(),round>5);await reserveCupDate(tx,drawn);for(const f of drawn)await put('cup-fixture',f.id,f,tx);
  await put('cup-season',cup.id,{...cup,currentRound:round},tx);
 });
}
/** Called in the same transaction as the match result. No separate settlement race. */
export async function settleCupMatch(tx:any,f:any,report:any){
 const key='cup-settlement-'+f.id;if(await record(key,tx))return;
 const result=report.cupResult;if(!result?.winnerId||![f.homeId,f.awayId].includes(result.winnerId))throw Error('Cupmatchen saknar giltig vinnare.');
 for(const id of [f.homeId,f.awayId]){const won=id===result.winnerId,prize=cupPrize(f.round,won),merit=won?.1+(f.round===9?10:0):0;
  if(prize||merit)await tx.update(clubs).set({gold:sql`${clubs.gold}+${prize}`,merit:sql`${clubs.merit}+${merit}`}).where(eq(clubs.id,id));
  if(prize)await put('ledger','cup-prize-'+f.id+'-'+id,{clubId:id,amount:prize,category:f.round===9&&won?'Kejsarcupmästare':'Prispengar · Kejsarcupen',date:f.date,season:f.season},tx);
  await teamNews(tx,id,'cup-result-'+f.id,won?(f.round===9?'Kejsarcupmästare!':'Vidare i Kejsarcupen'):'Utslagna ur Kejsarcupen',CUP_ROUNDS[f.round-1]+': '+report.homeClub.name+' – '+report.awayClub.name+'. '+(won?'Seger':'Förlust')+' efter '+result.method+'.'+(prize?' Prispengar: '+prize.toLocaleString('sv-SE')+' guld.':''));
  const news=await record('news-cup-result-'+f.id+'-'+id,tx);await put('team-news',news.id,{...news,matchId:f.id},tx);
 }
 await put('cup-settlement',key,{fixtureId:f.id,winnerId:result.winnerId,season:f.season,round:f.round,date:f.date},tx);
}
export function registerCup(app:Express){app.get('/api/cup',async(req,res)=>{try{
 const [world]=await db.select().from(worldState),cups=(await records('cup-season')).sort((a,b)=>b.season-a.season),season=Number(req.query.season||world?.season||1),cup=cups.find(c=>c.season===season),teams=await db.select().from(clubs),index=new Map(teams.map(c=>[c.id,c]));
 const fixtures=(await records('cup-fixture')).filter(f=>f.season===season).sort((a,b)=>a.round-b.round||a.id.localeCompare(b.id)),running=new Map((await records('live-match')).map(l=>[l.id,l.report]));
 res.json({season,firstSeason:CUP_FIRST_SEASON,roundNames:CUP_ROUNDS,seasons:cups.map(c=>c.season),cup:cup?{season:cup.season,currentRound:cup.currentRound,dates:cup.dates,directIds:cup.directIds,entrantIds:cup.entrants.map((e:any)=>e.id),championId:cup.championId}:null,fixtures:fixtures.map(f=>{const live=running.get('live-'+f.id),view=live?liveMatchView(live,new Date()):null;return {...f,homeName:index.get(f.homeId)?.name,awayName:index.get(f.awayId)?.name,arena:fixtureVenue(f,teams).name,...(view?.live?{live:true,liveScore:view.finalScore}:{})}}),champions:cups.filter(c=>c.championId).map(c=>({season:c.season,id:c.championId,name:index.get(c.championId)?.name||c.entrants.find((e:any)=>e.id===c.championId)?.name}))});
 }catch(e:any){res.status(400).json({error:e.message})}});}
