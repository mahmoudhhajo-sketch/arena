import {strength} from '../engine/strength';
import {formRoll} from './formRoll';
import {inactive} from './forfeits';
import {seasonWeather} from './seasonWeather';
import {matchPresentation} from './matchPresentation';
import {scoutTrainingPotential} from '../engine/trainingPotential';
import {SCOUT_PLACES,WAARP,scoutNeighbors,discoversWaarp} from '../constants/hiddenPlaces';
import {scoutTalent,scoutPotentialCost} from '../engine/scoutTalent';
import {advanceCup,settleCupMatch} from './cup';
import {cupDecision} from '../engine/cup';
import {divisionTier} from '../constants/cup';
import {clearExpiredFixtureMagic} from './expiredMagic';
import {fixtureScenario} from './fixtureScenario';
import {record as readScoutRecord,put as writeScoutRecord} from './records';
import {restoreFriendlyMagic} from './restoreFriendlyMagic';
import {friendlyNotice} from './friendlies';
import {prepareLaunch} from './launch';
import {matchParticipation,accumulatedMatchInjury} from '../engine/matchParticipation';
import {replenishArtifacts} from './artifactSupply';
import {transitionSeason} from './seasonTransition';
import {liveMatchView} from './liveMatch';
import {botLineup,variedBotLineup} from '../engine/botLineup';
export {botLineup} from '../engine/botLineup';
import {clubMorale} from './revision13';
import {assertBidCapacity} from './solvency';
import {activeMaxBids,placeProxyBid} from './proxyBidding';
import {overdueEffects} from './loanConsequences';
import {statistics,teamNews,replaceTeamNews} from './newsStatistics';
import {SeededRNG} from '../engine/matchEngine';
import {playerMatchRating} from '../engine/matchRating';
import {matchMerit,postMatchForm} from '../engine/matchEngine';
import {progressEconomy,releaseMarketPlayers,awardSeason} from './progression';
import {weatherFor,matchWeatherPlace} from '../engine/weather';
import {dailyUpdates} from '../engine/calendar';
import {activeSpells,consumeFixtureSpells,artifactsForFixture} from '../constants/spells';
import {ARTIFACTS} from '../constants/market';
import {advanceImperialGames} from './officialGames';
import {sendContact} from './contactMail';
import {settleTips} from './tipsSettlement';
import {fixtureVenue} from '../constants/venues';
import {finishArtifactAuction} from './artifactMarket';
import {advanceCalendar} from './calendar';
import {fixtureDates,roundRobin} from '../engine/schedule';
import {Express} from 'express';
import {db,localClient,createPool} from '../db';
import {clubs,players,matches,worldState,gameRecords} from '../db/schema';
import {eq,sql,inArray,or} from 'drizzle-orm';
import {records,record,put} from './records';
import {DIVISION_NAMES,LEGACY_DIVISIONS} from '../constants/leagues';
import {canonicalTown} from '../constants/townNames';
import {PLACES,nearbyPlaces} from '../constants/geography';
import {generateStarterSquad,generateSinglePlayer,calculateWage} from '../engine/playerGenerator';
import {generateProceduralBotClubName} from '../constants/mambenna';
import {simulateMatchAsync} from './matchSimulation';
import {activeIds} from '../engine/lineup';
import {completeReserves} from '../engine/testLineup';
import {shouldAutofillInactiveLineup} from './inactiveLineups';
import {Race,PlayerAttributes} from '../types';
import {randomUUID} from 'node:crypto';
import {refreshDivisionPositions} from './standings';
import {fixtureLockKey,runPartitionedBatch} from './partitionedBatch';
import {acquisitionMoralePenalty} from '../engine/economy';

const races:Race[]=['human','elf','dwarf','orc'];
const defaultLineup={slots:{},underlag:'Gräs',intrade:4,tactics:{uppspel:'Normal',spelvag:'Normal',skytte:'Normal'}};
const training={snabbhet:1,kondition:1,markering:1,passning:1,teknik:1,speluppfattning:1,skott:0,malvakt:0,tuffhet:0};
function playerRow(p:any,clubId:string|null){const {id,positionRatingsWithForm,positionRatingsWithoutForm,...row}=p;return {...row,clubId};}
function publicPlayer(p:any){const {attributes,positionRatingsWithForm,positionRatingsWithoutForm,...rest}=p;return rest;}

export async function initializeExpansion(){
 if(await record('revision-original-v2'))return;
 await db.transaction(async(tx:any)=>{
  for(const [old,name] of Object.entries(LEGACY_DIVISIONS))await tx.update(clubs).set({division:name}).where(eq(clubs.division,old));
  const existing=await tx.select().from(clubs);
  for(const c of existing){
   const correction:any={};
   if(c.isBot&&!c.name.endsWith(' (C)'))correction.name=c.name+' (C)';
   if(c.presentation.startsWith('Välkommen till ')||c.presentation.includes('är ett fäste grundat inför'))correction.presentation='';
   if(Object.values(c.trainingPoints as any).reduce((a:number,b:any)=>a+Number(b),0)===7 && !(c.coach as any))correction.trainingPoints=training;
   if(Object.keys(correction).length)await tx.update(clubs).set(correction).where(eq(clubs.id,c.id));
  }
  // Rebalance only untouched starters; preserve identity and all played history.
  const oldPlayers=await tx.select().from(players);
  for(const p of oldPlayers){if(p.matches!==0||p.totalInjury!==0)continue;const attrs={...p.attributes} as PlayerAttributes;for(const key of Object.keys(attrs) as Array<keyof PlayerAttributes>)attrs[key]=Math.round(Math.min(7.4,attrs[key]*0.67)*100)/100;
   await tx.update(players).set({attributes:attrs,wage:calculateWage(attrs),nominalPosition:[1,18].includes(p.shirtNumber)?'Målvakt':p.nominalPosition}).where(eq(players.id,p.id));
  }
  let index=existing.length;
  for(const division of DIVISION_NAMES){
   const here=existing.filter((c:any)=>c.division===division);
   for(let n=here.length;n<10;n++){
    const race=races[index%4],place=PLACES.filter(s=>s.race===race)[index%PLACES.filter(s=>s.race===race).length],names=generateProceduralBotClubName(race,index);
    const id='computer-'+randomUUID();index++;
    await tx.insert(clubs).values({id,name:names.name+' (C)',shortName:names.shortName,race,hometown:place.name,division,position:n+1,gold:200000,ownerName:'Datorn',isBot:true,presentation:'',trainingPoints:training,lineup:defaultLineup,doctorInvestment:2500});
    const squad=await tx.insert(players).values(generateStarterSquad(race,id,place.name).map(p=>playerRow(p,id))).returning();
    await tx.update(clubs).set({lineup:botLineup(squad)}).where(eq(clubs.id,id));
   }
  }
  for(const c of existing.filter((c:any)=>c.isBot)){const squad=await tx.select().from(players).where(eq(players.clubId,c.id));await tx.update(clubs).set({lineup:botLineup(squad)}).where(eq(clubs.id,c.id));}
  const all=await tx.select().from(clubs),dates=fixtureDates();
  const fixtureRows:any[]=[];
  for(const division of DIVISION_NAMES){const ids=all.filter((c:any)=>c.division===division).slice(0,10).map((c:any)=>c.id);
   roundRobin(ids).forEach((pairs,r)=>pairs.forEach(([homeId,awayId])=>fixtureRows.push({id:'fixture-'+randomUUID(),kind:'fixture',payload:{division,round:r+1,homeId,awayId,date:dates[r],played:false}})));
  }
  for(let i=0;i<fixtureRows.length;i+=100)await tx.insert(gameRecords).values(fixtureRows.slice(i,i+100));
  for(let i=0;i<12;i++){const race=races[i%4],place=PLACES.find(s=>s.race===race)!;
   const p=generateSinglePlayer(0,race,'',place.name,1);
   const [row]=await tx.insert(players).values(playerRow(p,null)).returning();
   await put('auction','auction-'+randomUUID(),{playerId:row.id,sellerId:null,price:Math.round(p.wage*5),bidderId:null,endsAt:new Date(Date.now()+7*86400000).toISOString(),closed:false},tx);
  }
  await put('system','revision-original-v2',{createdAt:new Date().toISOString()},tx);
 });
}

let stressPlayed=0;let busy=false;
export async function tickWorld(now=new Date()){
 if(busy)return;busy=true;
 let worker:any;
 try{
 if(!localClient){worker=await createPool().connect();const lock=await worker.query('SELECT pg_try_advisory_lock(719202) AS acquired');if(!lock.rows[0].acquired)return;}
 await restoreFriendlyMagic();
 const matchesStarted=await prepareLaunch(now);
 if(!await record('calendar-clock'))await advanceCalendar(now);
 await advanceCup();
 const due=[...(await records('artifact-auction')).filter(a=>!a.closed&&new Date(a.endsAt)<=now).map(item=>({type:'artifact',date:item.endsAt,item})),...(await records('auction')).filter(a=>!a.closed&&new Date(a.endsAt)<=now).map(item=>({type:'auction',date:item.endsAt,item})),...(await records('scout')).filter(s=>s.destination&&new Date(s.returnsAt)<=now).map(item=>({type:'scout',date:item.returnsAt,item})),...[...(await records('fixture')),...(await records('friendly-fixture')),...(await records('cup-fixture'))].filter(f=>matchesStarted&&!f.played&&new Date(f.date)<=now).map(item=>({type:'fixture',date:item.date,item}))].sort((a,b)=>a.date.localeCompare(b.date));
 const handledFixtures=new Set<string>();
 for(const event of due){
  if(event.type==='fixture'&&handledFixtures.has(event.item.id))continue;
  await advanceCalendar(new Date(event.date));
  if(event.type==='artifact'){await finishArtifactAuction(event.item.id,event.date);}
  else if(event.type==='fixture'){
  // A whole round can contain 200 matches at the same kickoff. Processing them
  // one by one made the last divisions appear live minutes after the first.
  // Different divisions are independent, while matches inside one division are
  // kept ordered because finalization recalculates their shared table.
  const round=[...due.filter(candidate=>candidate.type==='fixture'&&candidate.date===event.date&&!handledFixtures.has(candidate.item.id))];
  round.forEach(candidate=>handledFixtures.add(candidate.item.id));
  await runPartitionedBatch(round,candidate=>candidate.item.division,async candidate=>{
   await playFixture(candidate.item,now);
   if(process.env.ARENA_STRESS_LOG==='1'&&++stressPlayed%25===0)console.log('Provspelade matcher: '+stressPlayed);
  },4);
 }else if(event.type==='auction'){const auction=event.item;
  await db.transaction(async(tx:any)=>{await tx.execute(sql`SELECT pg_advisory_xact_lock(719084)`);const a=await record(auction.id,tx);if(a.closed||+new Date(a.endsAt)>+now)return;
   if(a.bidderId){if(a.unreserved)await tx.update(clubs).set({gold:sql`${clubs.gold}-${a.price}`}).where(eq(clubs.id,a.bidderId));const squad=await tx.select().from(players).where(eq(players.clubId,a.bidderId));const nums=new Set(squad.map((p:any)=>p.shirtNumber));let number=1;while(nums.has(number))number++;
    if(!await record('origin-'+a.playerId,tx))await put('player-origin','origin-'+a.playerId,{clubId:a.sellerId||null},tx);await tx.update(players).set({clubId:a.bidderId,shirtNumber:number}).where(eq(players.id,a.playerId));
    for(const item of (await records('artifact-item',tx)).filter(i=>i.playerId===a.playerId))await put('artifact-item',item.id,{...item,clubId:a.bidderId},tx);
    if(a.sellerId){await tx.update(clubs).set({gold:sql`${clubs.gold}+${a.price}`}).where(eq(clubs.id,a.sellerId));await put('ledger','sale-'+a.id,{clubId:a.sellerId,category:'Spelarförsäljningar',amount:a.price,date:event.date},tx);}
    const bought=(await tx.select().from(players).where(eq(players.id,a.playerId)))[0],buyer=(await tx.select().from(clubs).where(eq(clubs.id,a.bidderId)))[0];await put('morale-change','morale-'+a.id,{clubId:a.bidderId,date:event.date,penalty:acquisitionMoralePenalty(buyer.race,bought.race,squad)},tx);await put('ledger','purchase-'+a.id,{clubId:a.bidderId,category:'Spelarköp',amount:-a.price,date:event.date},tx);await teamNews(tx,a.bidderId,'auction-won-'+a.id,'Du har vunnit en spelarauktion',bought.name+' har anslutit till laget för '+a.price.toLocaleString('sv-SE')+' guld.',{kind:'player',id:String(a.playerId),name:bought.name});
   }
   if(!a.bidderId){
    const source=await record('consignment-'+a.id,tx);
    if(source&&source.playerId===a.playerId)await tx.update(players).set({clubId:source.clubId,shirtNumber:source.shirtNumber}).where(sql`${players.id}=${a.playerId} AND ${players.clubId} IS NULL`);
   }
   const [world]=await tx.select().from(worldState);await put('auction',a.id,{...a,closed:true,season:a.season||world?.season||1},tx);
  });
 }else if(event.type==='scout'){const scout=event.item;
  await db.transaction(async(tx:any)=>{await tx.execute(sql`SELECT pg_advisory_xact_lock(719114)`);const s=await record(scout.id,tx);if(!s.destination||+new Date(s.returnsAt)>+now)return;const [club]=await tx.select().from(clubs).where(eq(clubs.id,s.clubId));const place=SCOUT_PLACES.find(p=>p.id===s.destination)!;
   const squad=await tx.select().from(players).where(eq(players.clubId,club.id));
   if(squad.length>=99){await put('scout',s.id,{...s,destination:null,message:'Truppen är full. Talangscouten återvände utan en spelare.'},tx);return;}
   const nums=new Set(squad.map((p:any)=>p.shirtNumber));let n=1;while(nums.has(n))n++;
   const talentRng=new SeededRNG(+new Date(event.date)+club.id.split('').reduce((a:number,c:string)=>a+c.charCodeAt(0),0));
   const discovered=discoversWaarp(place.name,!!s.discoveredWaarp,()=>talentRng.next());
   if(discovered)await teamNews(tx,club.id,'waarp-discovery','Talangscouten har funnit en dold by','Bland branta stenpassager vid Diazek fann scouten en dold väg från Gluom till trollbyn Waarp. Vägen finns nu bland scoutens resmål.');
   const talentRace:Race=place.name==='Berunia'?races[Math.floor(talentRng.next()*races.length)]:place.race;
   const [currentWorld]=await tx.select().from(worldState),wageSeason=currentWorld?.season||1;
   const p=generateSinglePlayer(0,talentRace,club.id,place.name,n,'general',false,wageSeason);
   const potential=(await record('potential-'+place.id,tx))?.value??place.potential;
   p.attributes=scoutTalent(p.attributes,potential,s.searchMode==='deep',()=>talentRng.next());
   p.wage=calculateWage(p.attributes,wageSeason);
   const [created]=await tx.insert(players).values({...playerRow(p,null),shirtNumber:0,createdAt:new Date(event.date)}).returning();
   await put('training-potential','training-potential-'+created.id,{playerId:created.id,value:scoutTrainingPotential(()=>talentRng.next()),source:'scout',date:event.date},tx);
   await teamNews(tx,club.id,'scout-'+created.id,'Talangscouten har hittat en spelare',created.name+' väntar på ditt beslut i '+place.name+'.',{kind:'player',id:created.id});
   await put('scout',s.id,{...s,discoveredWaarp:!!s.discoveredWaarp||discovered,destination:null,completedSearchMode:s.searchMode||'travel',searchMode:null,locationId:place.id,returnsAt:null,message:'Talangscouten hittade '+created.name+' i '+place.name+'. Granska spelaren och välj om du vill värva honom.',candidatePlayerId:created.id,lastPlayerId:null},tx);
  });
 }
 }
 await clearExpiredFixtureMagic();
 await advanceCalendar(now);
 await settleTips();
 await advanceCup();
 if(matchesStarted){await advanceImperialGames(now);await awardSeason(now);await transitionSeason(now);}
 await progressEconomy(now);
 await releaseMarketPlayers(now);
 await replenishArtifacts(now);
 }finally{if(worker){try{await worker.query('SELECT pg_advisory_unlock(719202)')}finally{worker.release();}}busy=false;}
}

function route(app:Express,method:'get'|'post',path:string,fn:(req:any)=>Promise<any>){app[method](path,async(req,res)=>{try{res.json(await fn(req))}catch(e:any){res.status(400).json({error:e.message})}});}
export function registerExpansion(app:Express){
 route(app,'get','/api/match/:id',async(req)=>{const [m]=await db.select().from(matches).where(eq(matches.id,req.params.id));if(!m){const f=await record(req.params.id);if(f?.homeId&&!f.played){const live=await record('live-'+f.id);if(live)return matchPresentation(liveMatchView(live.report,new Date()));return {upcoming:true,id:f.id};}if(f?.friendly)return matchPresentation((await record('friendly-report-'+f.id))||f);throw Error('Matchen saknas.');}return matchPresentation(m.matchReport);});
 route(app,'get','/api/series',async()=>DIVISION_NAMES);
 route(app,'get','/api/fixtures',async(req)=>{
  const all=await db.select({id:clubs.id,name:clubs.name}).from(clubs);const [world]=await db.select().from(worldState);
  const fixtures=[...(await records('fixture')),...(req.query.clubId&&!req.query.division?[...await records('friendly-fixture'),...await records('cup-fixture')]:[])].filter(f=>(f.season||1)===Number(req.query.season||world.season)).filter(f=>(!req.query.division||f.division===req.query.division)&&(!req.query.clubId||f.homeId===req.query.clubId||f.awayId===req.query.clubId)).sort((a,b)=>a.date.localeCompare(b.date));
  const liveIds=fixtures.filter(f=>!f.played&&+new Date(f.date)<=Date.now()).map(f=>'live-'+f.id);
  const live=liveIds.length?(await db.select().from(gameRecords).where(inArray(gameRecords.id,liveIds))).map(r=>({id:r.id,...r.payload as any})):[];
  return fixtures.map(f=>{const running=live.find(x=>x.id==='live-'+f.id);const view=running?liveMatchView(running.report,new Date()):null;return {...f,homeName:all.find(c=>c.id===f.homeId)?.name,awayName:all.find(c=>c.id===f.awayId)?.name,...(view?.live?{live:true,liveScore:view.finalScore,elapsedMinute:view.elapsedMinute}:{})}});
 });
 route(app,'get','/api/search',async(req)=>{const q=String(req.query.q||'').trim().toLocaleLowerCase('sv');if(q.length<2)return{players:[],clubs:[],managers:[]};
 const all=await db.select().from(clubs),ps=await db.select().from(players);
 return{players:ps.filter(p=>p.name.toLowerCase().includes(q)||String(p.id)===q).slice(0,50).map(p=>({...publicPlayer(p),clubName:all.find(c=>c.id===p.clubId)?.name||'Inget lag'})),clubs:all.filter(c=>c.name.toLowerCase().includes(q)).map(c=>({id:c.id,name:c.name,division:c.division,race:c.race})).slice(0,50),managers:all.filter(c=>!c.isBot&&c.ownerName.toLowerCase().includes(q)).map(c=>({name:c.ownerName,clubName:c.name}))};});
 route(app,'get','/api/places',async(req)=>{const potentials=await records('potential'),team=(await db.select().from(clubs)).find(c=>c.userId===req.arenaUser.userId),known=team&&(await record('scout-'+team.id))?.discoveredWaarp;return (known?SCOUT_PLACES:PLACES).map(p=>({...p,potential:potentials.find(v=>v.id==='potential-'+p.id)?.value??p.potential}));});
 route(app,'get','/api/market',async(req)=>{const ps=await db.select().from(players),all=await db.select().from(clubs),maxBids=await records('max-bid'),bids=await records('bid'),clubId=String(req.query.clubId||'');const active=clubId?await activeMaxBids(db,clubId):[];return {activeMaxBids:active.length,maxBidLimit:3,auctions:(await records('auction')).filter(a=>!a.closed).map(a=>{const hasBid=!!clubId&&bids.some((b:any)=>b.auctionId===a.id&&b.clubId===clubId);return {...a,player:ps.find(p=>p.id===a.playerId),bidderName:all.find(c=>c.id===a.bidderId)?.name||'Inga bud',sellerName:a.sellerId?(all.find(c=>c.id===a.sellerId)?.name||'Inget lag'):'Kejsaren',yourMaxBid:maxBids.find((b:any)=>b.auctionId===a.id&&b.clubId===clubId)?.maxAmount||null,yourBidStatus:hasBid?(a.bidderId===clubId?'Ledande':'Överbjuden'):null}})};});
 route(app,'get','/api/market/:id/history',async(req)=>{const auction=await record(req.params.id);if(!auction?.playerId)throw Error('Auktionen saknas.');const teams=await db.select().from(clubs);return {auctionId:auction.id,bids:(await records('bid')).filter((bid:any)=>bid.auctionId===auction.id).sort((a:any,b:any)=>+new Date(a.date)-+new Date(b.date)).map((bid:any)=>({id:bid.id,date:bid.date,bidderId:bid.clubId,bidderName:teams.find(team=>team.id===bid.clubId)?.name||'Okänt lag',bidType:bid.bidType||'single',offeredAmount:bid.bidType==='max'?null:bid.amount,displayedPrice:bid.displayedPrice??bid.amount}))};});
 route(app,'post','/api/market/:id/bid',async(req)=>db.transaction(async(tx:any)=>{
  await tx.execute(sql`SELECT pg_advisory_xact_lock(719084)`);const a=await record(req.params.id,tx),[club]=await tx.select().from(clubs).where(eq(clubs.id,req.body.clubId));
  if(!a||a.closed||new Date(a.endsAt)<=new Date())throw Error('Budgivningen är avslutad.');
  if(!club||club.isBot||club.id===a.sellerId)throw Error('Ogiltig budgivare.');
  const amount=Number(req.body.amount),mode=req.body.mode==='max'?'max':'single';
  if(mode==='single')await assertBidCapacity(tx,club,amount,a.id);
  const squad=await tx.select().from(players).where(eq(players.clubId,club.id));
  const pending=(await records('auction',tx)).filter(x=>!x.closed&&x.bidderId===club.id&&x.id!==a.id).length;
  if(squad.length+pending>=99)throw Error('Truppen har inte plats för fler spelare.');
  const result=await placeProxyBid({tx,auction:a,club,amount,mode,auctionKind:'auction'});
  const endsAt=+new Date(a.endsAt)-Date.now()<600000?new Date(+new Date(a.endsAt)+60000).toISOString():a.endsAt;
  await put('auction',a.id,{...result.auction,endsAt,unreserved:true},tx);
  if(result.previousBidderId&&result.auction.bidderId!==result.previousBidderId)await replaceTeamNews(tx,result.previousBidderId,'overbid-'+a.id,'Du har blivit överbjuden','Högsta budet på spelaren är nu '+result.auction.price+' guld. Inga pengar har dragits för ditt bud.',{kind:'player',id:a.playerId});if(a.sellerId)await teamNews(tx,a.sellerId,a.id+'-'+result.auction.price,'Din spelare har fått ett bud','Högsta budet är nu '+result.auction.price+' guld.',{kind:'player',id:a.playerId});
  await put('bid','bid-'+randomUUID(),{auctionId:a.id,playerId:a.playerId,clubId:club.id,amount,bidType:mode,displayedPrice:result.auction.price,date:new Date().toISOString()},tx);
  return{success:true,leading:result.leading,price:result.auction.price,replacedOwnMax:result.replacedOwnMax};
 }));
 route(app,'get','/api/bids/:clubId',async(req)=>{const auctions=[...(await records('auction')),...(await records('artifact-auction'))],ps=await db.select().from(players),teams=await db.select().from(clubs),maxBids=await records('max-bid'),active=await activeMaxBids(db,req.params.clubId),retired=await records('retired');const listings=auctions.filter(a=>a.sellerId===req.params.clubId&&!a.closed&&!a.cancelled).map(a=>({
   id:a.id,playerId:a.playerId,kind:a.artifactId?'Artefakt':'Spelare',
   name:a.artifactId?ARTIFACTS.find(x=>x.id===a.artifactId)?.name:ps.find(p=>p.id===a.playerId)?.name||a.playerName,
   price:a.price,bidderId:a.bidderId,bidderName:teams.find(t=>t.id===a.bidderId)?.name,endsAt:a.endsAt
  }));
  return {listings,activeMaxBids:active.length,maxBidLimit:3,bids:[...(await records('bid')),...(await records('artifact-bid'))].filter(b=>b.clubId===req.params.clubId).sort((a,b)=>b.date.localeCompare(a.date)).filter((b,i,all)=>all.findIndex(x=>x.auctionId===b.auctionId)===i).map(b=>{const a=auctions.find(a=>a.id===b.auctionId),maxBid=maxBids.find((m:any)=>m.auctionId===b.auctionId&&m.clubId===b.clubId)?.maxAmount;return {...b,maxBid,kind:a?.artifactId?'Artefakt':'Spelare',playerName:a?.artifactId?ARTIFACTS.find(x=>x.id===a.artifactId)?.name:ps.find(p=>p.id===b.playerId)?.name||retired.find(p=>p.id==='retired-'+b.playerId)?.name||a?.playerName||a?.player?.name||b.playerName||'Spelare #'+b.playerId,highestBid:a?.price,bidderName:teams.find(c=>c.id===a?.bidderId)?.name||'Inga bud',status:!a?'Historiskt bud':a.cancelled?'Återbetalat':a.closed?(a.bidderId===b.clubId?'Vunnet':'Avslutat'):a.bidderId===b.clubId?'Ledande':'Överbjudet',endsAt:a?.endsAt||b.date}}).sort((a,b)=>b.date.localeCompare(a.date))};});
 route(app,'post','/api/market/list',async(req)=>db.transaction(async(tx:any)=>{
  const [p]=await tx.select().from(players).where(eq(players.id,Number(req.body.playerId)));
  if(!p||p.clubId!==req.body.clubId||p.isDeceased||p.isMercenary)throw Error('Spelaren kan inte säljas.');
  if((await records('auction',tx)).some(a=>a.playerId===p.id&&!a.closed))throw Error('Spelaren är redan till salu.');
  const price=Number(req.body.price);if(!Number.isInteger(price)||price<1)throw Error('Ange ett giltigt utgångspris.');
  await put('auction','auction-'+randomUUID(),{playerId:p.id,sellerId:p.clubId,price,bidderId:null,listedAt:new Date().toISOString(),endsAt:new Date(Date.now()+7*86400000).toISOString(),closed:false},tx);return{success:true};
 }));
 route(app,'get','/api/forum',async(req)=>{const posts=(await records('forum')).filter(p=>!p.removed&&p.category===(req.query.category||'Allmänt'));return posts.filter(p=>!p.threadId).map(p=>{const replies=posts.filter(r=>r.threadId===p.id),latest=[p,...replies].sort((a,b)=>b.date.localeCompare(a.date))[0];return {...p,replies:replies.length,lastDate:latest.date,latestAuthor:latest.author,latestText:latest.text};}).sort((a,b)=>b.lastDate.localeCompare(a.lastDate));});
 route(app,'get','/api/forum-overview',async()=>{const posts=(await records('forum')).filter(p=>!p.removed);return ['Allmänt','Spelfrågor','Transfer','Förslag',...DIVISION_NAMES].map(category=>{const roots=posts.filter(p=>p.category===category&&!p.threadId);const latest=roots.map(root=>{const activity=[root,...posts.filter(p=>p.threadId===root.id)].sort((a,b)=>b.date.localeCompare(a.date))[0];return {category,id:root.id,title:root.title||'Diskussion',author:activity.author,text:activity.text,date:activity.date};}).sort((a,b)=>b.date.localeCompare(a.date))[0];return latest||{category,id:null};});});
 route(app,'get','/api/forum-thread/:id',async(req)=>{const thread=await record(req.params.id);if(!thread?.category||thread.removed)throw Error('Tråden saknas.');return {thread,posts:[thread,...(await records('forum')).filter(p=>p.threadId===thread.id&&!p.removed).sort((a,b)=>a.date.localeCompare(b.date))]};});
 route(app,'post','/api/forum-edit/:id',async(req)=>db.transaction(async(tx:any)=>{
 await tx.execute(sql`SELECT pg_advisory_xact_lock(719146)`);
 const [storedPost]=await tx.select({kind:gameRecords.kind}).from(gameRecords).where(eq(gameRecords.id,req.params.id));const post=storedPost?.kind==='forum'?await record(req.params.id,tx):null;if(!post?.category||post.removed)throw Error('Inlägget saknas.');
 const [owner]=await tx.select().from(clubs).where(eq(clubs.id,post.clubId));
 if(!owner||owner.userId!==req.arenaUser.userId)throw Error('Du får bara ändra dina egna inlägg.');
 const parent=post.threadId?await record(post.threadId,tx):post;
 if(!parent||parent.removed||parent.locked)throw Error('Tråden är stängd.');
 if(req.body.action==='remove'){await put('forum',post.id,{...post,removed:true,removedAt:new Date().toISOString()},tx);return {removed:true,threadRemoved:!post.threadId};}
 if(req.body.action!=='edit')throw Error('Okänd åtgärd.');
 const text=String(req.body.text||'').trim(),title=String(req.body.title||post.title||'').trim();
 if(!text||text.length>5000||!title||title.length>120)throw Error('Kontrollera rubrik och text.');
 await put('forum',post.id,{...post,text,title:post.threadId?post.title:title,editedAt:new Date().toISOString()},tx);return {success:true};
 }));
 route(app,'post','/api/forum',async(req)=>{const {clubId,category,text,title,threadId}=req.body;const [club]=await db.select().from(clubs).where(eq(clubs.id,clubId));const parent=threadId?await record(threadId):null;if(!club||!String(text||'').trim()||String(text).length>5000||![...DIVISION_NAMES,'Allmänt','Spelfrågor','Transfer','Förslag'].includes(category)||threadId&&(!parent||parent.threadId||parent.category!==category||parent.locked||parent.removed)||!threadId&&!String(title||'').trim())throw Error('Kontrollera rubrik, kategori och meddelande.');const id='post-'+randomUUID();await put('forum',id,{category,threadId:threadId||null,text:String(text).trim(),title:parent?.title||String(title).slice(0,120),author:club.ownerName,clubId:club.id,date:new Date().toISOString()});return{id:threadId||id};});
 route(app,'post','/api/contact',async(req)=>{const {subject,message,clubId}=req.body;if(!String(subject||'').trim()||!String(message||'').trim()||String(message).length>10000)throw Error('Fyll i ämne och meddelande.');const id='SL-'+randomUUID().slice(0,8);await put('contact',id,{subject,message,clubId,date:new Date().toISOString(),status:'Mottaget lokalt'});const emailed=await sendContact(id,String(subject).slice(0,150),String(message),String(clubId));if(emailed)await put('contact',id,{subject,message,clubId,date:new Date().toISOString(),status:'Skickat till spelledningen'});return{id,emailed};});
 route(app,'get','/api/scout/:clubId',async(req)=>{const scout=await record('scout-'+req.params.clubId)||{hired:false};const [candidate]=scout.candidatePlayerId?await db.select().from(players).where(eq(players.id,Number(scout.candidatePlayerId))):[];return {...scout,candidate};});
 route(app,'post','/api/scout/:clubId',async(req)=>db.transaction(async(tx:any)=>{await tx.execute(sql`SELECT pg_advisory_xact_lock(719114)`);const db=tx,record=(id:string,connection:any=tx)=>readScoutRecord(id,connection),put=(kind:string,id:string,payload:any,connection:any=tx)=>writeScoutRecord(kind,id,payload,connection);const id='scout-'+req.params.clubId;const [club]=await db.select().from(clubs).where(eq(clubs.id,req.params.clubId));if(!club||club.userId!==req.arenaUser.userId)throw Error('Du kan bara ändra din egen talangscout.');
 const current=await record(id);
 if(req.body.action==='hire'){
  if(current?.hired)return current;
  const hometown=canonicalTown(club.hometown.trim());
  const home=SCOUT_PLACES.find(p=>p.name.localeCompare(hometown,'sv',{sensitivity:'accent'})===0);
  if(!home)throw Error('Lagets hemort saknas på kartan. Kontakta spelledningen.');
  await put('scout',id,{clubId:club.id,hired:true,wage:3000,locationId:home.id,discoveredWaarp:!!current?.discoveredWaarp,destination:null,searchMode:null,returnsAt:null,candidatePlayerId:null,message:''});
 }
 else if(req.body.action==='dismiss'){if(!current?.hired)throw Error('Du har ingen anställd talangscout.');if(current.candidatePlayerId){const [candidate]=await db.select().from(players).where(eq(players.id,Number(current.candidatePlayerId)));if(candidate&&!candidate.clubId)await db.delete(players).where(eq(players.id,candidate.id));}await put('scout',id,{...current,hired:false,wage:0,locationId:null,destination:null,searchMode:null,returnsAt:null,candidatePlayerId:null,message:'Talangscouten har sagts upp.'});}
 else if(req.body.action==='recruit'||req.body.action==='decline'){if(!current?.candidatePlayerId)throw Error('Det finns ingen talang att ta ställning till.');await db.transaction(async(tx:any)=>{await tx.execute(sql`SELECT pg_advisory_xact_lock(719114)`);const fresh=await record(id,tx);const [candidate]=await tx.select().from(players).where(eq(players.id,Number(fresh?.candidatePlayerId))).for('update');if(!fresh?.candidatePlayerId||!candidate||candidate.clubId)throw Error('Talangen är inte längre tillgänglig.');if(req.body.action==='recruit'){const squad=await tx.select().from(players).where(eq(players.clubId,club.id));if(squad.length>=99)throw Error('Truppen är full.');const nums=new Set(squad.map((p:any)=>p.shirtNumber));let number=1;while(nums.has(number))number++;await tx.update(players).set({clubId:club.id,shirtNumber:number}).where(eq(players.id,candidate.id));const place=SCOUT_PLACES.find(p=>p.name===candidate.hometown);if(place){const potential=(await record('potential-'+place.id,tx))?.value??place.potential;await put('potential','potential-'+place.id,{value:Math.max(0,potential-scoutPotentialCost(fresh.completedSearchMode==='deep')),date:new Date().toISOString()},tx);}await put('scout',id,{...fresh,candidatePlayerId:null,lastPlayerId:candidate.id,message:candidate.name+' har värvats till laget.'},tx);}else{await tx.delete(players).where(eq(players.id,candidate.id));await put('scout',id,{...fresh,candidatePlayerId:null,lastPlayerId:null,message:'Du avstod från '+candidate.name+'. Ortens talangpotential är oförändrad.'},tx);}});}
 else if(req.body.action==='cancel'){if(!current?.destination)throw Error('Scouten är inte på resa.');await put('scout',id,{...current,destination:null,searchMode:null,returnsAt:null,message:'Resan avbröts. Scouten stannar på sin senaste ort.'});}
 else if(req.body.action==='search'||req.body.action==='deep-search'){if(!current?.hired||current.destination||current.candidatePlayerId)throw Error('Talangscouten är inte redo.');const home=SCOUT_PLACES.find(p=>p.id===current.locationId)||PLACES.find(p=>p.name===club.hometown)||PLACES[0];const days=req.body.action==='deep-search'?7:3;await put('scout',id,{...current,destination:home.id,searchMode:req.body.action==='deep-search'?'deep':'local',returnsAt:dailyUpdates(new Date(),new Date(Date.now()+(days+2)*86400000))[days-1].toISOString(),message:''});}
 else if(req.body.action==='send'){if(!current?.hired||current.destination||current.candidatePlayerId)throw Error('Ta först ställning till talangen som scoutats fram.');const dest=SCOUT_PLACES.find(p=>p.id===req.body.destination);if(!dest)throw Error('Välj en ort.');const home=SCOUT_PLACES.find(p=>p.id===current.locationId)||PLACES.find(p=>p.name===club.hometown)||PLACES[0];const neighbor=scoutNeighbors(home.id,!!current.discoveredWaarp).find(p=>p.id===dest.id);if(!neighbor)throw Error('Scouten kan bara resa till en närliggande ort. Res vidare i etapper.');const days=neighbor.days;await put('scout',id,{...current,destination:dest.id,searchMode:'travel',returnsAt:dailyUpdates(new Date(),new Date(Date.now()+(days+2)*86400000))[days-1].toISOString(),message:''});}
 else throw Error('Okänd åtgärd.');return await record(id);
 }));
 route(app,'post','/api/magic/:clubId',async(req)=>{const cost=Number(req.body.cost);if(!Number.isInteger(cost)||cost<0||cost>100000)throw Error('Ogiltig magikostnad.');await db.update(clubs).set({magicInvestment:cost}).where(eq(clubs.id,req.params.clubId));return{success:true};});
 route(app,'get','/api/economy/:clubId',async(req)=>({ledger:(await records('ledger')).filter(r=>r.clubId===req.params.clubId),scout:await record('scout-'+req.params.clubId),reserved:[...(await records('auction')),...(await records('artifact-auction'))].filter(a=>!a.closed&&a.bidderId===req.params.clubId).reduce((s,a)=>s+a.price,0)}));
 let strengthCache:{until:number;rows:any[]}|undefined;
 route(app,'get','/api/statistics/strength',async()=>{
  if(strengthCache&&strengthCache.until>Date.now())return strengthCache.rows;
  const [teams,roster,bans]=await Promise.all([db.select().from(clubs),db.select({clubId:players.clubId,attributes:players.attributes,artifacts:players.artifacts,isMercenary:players.isMercenary,isDeceased:players.isDeceased}).from(players),records('moderation-account')]);
  const banned=new Set(bans.filter(b=>b.banned).map(b=>b.id));
  const squads=new Map<string,any[]>();
  for(const p of roster)if(p.clubId){if(!squads.has(p.clubId))squads.set(p.clubId,[]);squads.get(p.clubId)!.push({...p,form:8});}
  const rows=teams.map(c=>({id:c.id,name:c.name,division:c.division,bot:c.isBot,inactive:banned.has('moderation-account-'+c.userId),...strength(squads.get(c.id)||[])})).sort((a,b)=>b.index-a.index||b.first-a.first||a.name.localeCompare(b.name,'sv'));
  strengthCache={until:Date.now()+60000,rows};
  return rows;
 });
 route(app,'get','/api/statistics',async(req)=>statistics(req.query.division as string,String(req.query.season||"total"),undefined,undefined,req.query.includeBots!=="false",String(req.query.competition||"all")));
 route(app,'get','/api/completed-transfers',async(req)=>{const teams=await db.select().from(clubs),ps=await db.select().from(players),division=String(req.query.division||''),season=String(req.query.season||'total');return (await records('auction')).filter(a=>a.closed&&!a.cancelled&&a.bidderId&&(season==='total'||Number(a.season||1)===Number(season))&&(!division||[a.sellerId,a.bidderId].some(id=>teams.find(c=>c.id===id)?.division===division))).map(a=>{const p=ps.find(p=>p.id===a.playerId);return {...a,season:a.season||1,date:a.endsAt,name:p?.name||'Tidigare spelare',race:p?.race||'human',fromName:teams.find(c=>c.id===a.sellerId)?.name||'Kejsardömets marknad',toName:teams.find(c=>c.id===a.bidderId)?.name||'Okänt lag'};}).sort((a,b)=>+new Date(b.date)-+new Date(a.date));});
}


function friendlyDuration(report:any){const end=report.events.find((e:any)=>e.type==='MATCH_END'&&/WO|walkover/i.test(e.text));return end?Math.max(0,Math.min(75,end.minute)):75;}
export async function playFixture(fixture:any,now:Date,early=false){
await db.transaction(async(tx:any)=>{
   // Lock only this fixture. A single global match lock forced an otherwise
   // parallel round back into the same several-minute queue.
   await tx.execute(sql`SELECT pg_advisory_xact_lock(719086, ${fixtureLockKey(fixture.id)})`);const stored=await record(fixture.id,tx);if(!stored||stored.played)return;const pending=await record('live-'+stored.id,tx);if(!early&&pending&&+now<+new Date(stored.date)+(stored.cup?(pending.report.durationMinutes??75):stored.friendly?friendlyDuration(pending.report):75)*60000)return;const f=early?{...stored,scheduledDate:stored.date,date:now.toISOString()}:stored;
   const [home]=await tx.select().from(clubs).where(eq(clubs.id,f.homeId)),[away]=await tx.select().from(clubs).where(eq(clubs.id,f.awayId));
   const hs=await tx.select().from(players).where(pending?.homeIds?.length?inArray(players.id,pending.homeIds):eq(players.clubId,home.id)),as=await tx.select().from(players).where(pending?.awayIds?.length?inArray(players.id,pending.awayIds):eq(players.clubId,away.id));
   if(f.friendly)for(const p of [...hs,...as])p.currentInjury=0;
   const originalSpells=new Map<number,string[]>(pending?.originalSpells||[...hs,...as].map(p=>[p.id,p.artifacts]));const currentArtifacts=new Map([...hs,...as].map(p=>[p.id,[...p.artifacts]]));
   const ih=await inactive(home,tx),ia=await inactive(away,tx),forced=ih||ia;
   let report=forced?null:pending?.report;
   if(!report){
   const homeSaved=await record('match-lineup-'+f.id+'-'+home.id,tx),awaySaved=await record('match-lineup-'+f.id+'-'+away.id,tx),homePreset=(await record('presets-'+home.id,tx))?.presets?.[0]?.lineup,awayPreset=(await record('presets-'+away.id,tx))?.presets?.[0]?.lineup;
   home.lineup=homeSaved&&!homeSaved.automatic?homeSaved.lineup:homePreset||homeSaved?.lineup||home.lineup;
   away.lineup=awaySaved&&!awaySaved.automatic?awaySaved.lineup:awayPreset||awaySaved?.lineup||away.lineup;
   if(f.ticketPrice!==undefined)home.lineup={...home.lineup,intrade:f.ticketPrice};
   if(!Object.values(home.lineup?.slots||{}).some((slot:any)=>activeIds(slot).length))home.lineup=botLineup(hs);
   if(!Object.values(away.lineup?.slots||{}).some((slot:any)=>activeIds(slot).length))away.lineup=botLineup(as);
   if(home.isBot&&!await record('match-lineup-'+f.id+'-'+home.id,tx))home.lineup=variedBotLineup(hs,f.id+home.id,home.lineup);if(away.isBot&&!await record('match-lineup-'+f.id+'-'+away.id,tx))away.lineup=variedBotLineup(as,f.id+away.id,away.lineup);
   const loginEvents=(await records('login-event',tx)).filter(e=>e.userId===home.userId||e.userId===away.userId),playedMatches=await tx.select({homeClubId:matches.homeClubId,awayClubId:matches.awayClubId,homeScore:matches.homeScore,awayScore:matches.awayScore,playedAt:matches.playedAt}).from(matches).where(or(inArray(matches.homeClubId,[home.id,away.id]),inArray(matches.awayClubId,[home.id,away.id])));
   if(shouldAutofillInactiveLineup(home,f,loginEvents,playedMatches))home.lineup=completeReserves(home.lineup,hs);
   if(shouldAutofillInactiveLineup(away,f,loginEvents,playedMatches))away.lineup=completeReserves(away.lineup,as);
   const recent=playedMatches;for(const c of [home,away]){const past=recent.filter((m:any)=>m.homeClubId===c.id||m.awayClubId===c.id).sort((a:any,b:any)=>+new Date(b.playedAt)-+new Date(a.playedAt)).slice(0,5);(c as any).recentForm=past.length?past.reduce((n:number,m:any)=>{const h=m.homeClubId===c.id;const a=h?m.homeScore:m.awayScore,b=h?m.awayScore:m.homeScore;return n+(a>b?1:a===b?.5:0)},0)/past.length:.5;}(home as any).morale=await clubMorale(home.id,tx,+new Date(f.date));(away as any).morale=await clubMorale(away.id,tx,+new Date(f.date));home.arena=fixtureVenue(f,await tx.select().from(clubs));
   home.lineup={...home.lineup,underlag:home.arena.underlag==='Nimonimbus'?home.lineup.underlag:home.arena.underlag};
   const prepared=(await records('match-weather',tx)).filter(s=>s.fixtureId===f.id),ward=prepared.find(s=>s.effect==='ward');
   for(const p of [...hs,...as]){p.artifacts=artifactsForFixture(p.artifacts,f);if(ward)p.artifacts=p.artifacts.filter((a:string)=>!a.startsWith('magic:')&&!a.startsWith('spell:'));}
   const weather:any=await seasonWeather(matchWeatherPlace(home.arena as any,home.hometown),new Date(f.date),tx);
   if(forced)weather.administrativeWO={home:ih,away:ia};weather.magicCasters=ward?[ward]:prepared;weather.preparedMagic=ward?[]:prepared;weather.spells=ward?[ward.spellId]:prepared.map(s=>s.spellId);
   (weather as any).friendly=!!f.friendly;
   if(f.cup){(weather as any).cup=true;(weather as any).neutral=!!f.neutral;if(f.neutral)home.lineup.underlag='Nimonimbus';const interest=divisionTier(home.division)<=divisionTier(away.division)?home:away;(weather as any).attendanceClub={division:interest.division,merit:interest.merit,recentForm:(interest as any).recentForm};}
   report=await simulateMatchAsync(home,away,hs,as,Number(new Date(f.date))+(home.id+away.id).split('').reduce((a,c)=>a+c.charCodeAt(0),0),home.lineup.underlag,weather,overdueEffects(await records('loan',tx),home.id,new Date(f.date)),fixtureScenario(f));
   }
   report.id=f.id;report.date=f.date;if(f.cup){report.cup=true;report.neutral=!!f.neutral;report.division='Kejsarcupen';report.durationMinutes??=report.events.find((e:any)=>e.type==='MATCH_END'&&/WO|walkover/i.test(e.text))?.minute??75;report.cupResult??=cupDecision(report,()=>new SeededRNG(+new Date(f.date)).next());if(f.round===9){const decision=report.events.find((e:any)=>e.id==='cup-decision');if(decision)decision.text=report[report.cupResult.side==='home'?'homeClub':'awayClub'].name+' är Kejsarcupmästare efter '+report.cupResult.method+'.';}}if(f.friendly){report.friendly=true;report.division='Vänskapsmatch';report.attendance=0;report.ticketPrice=0;}
   if(!forced&&!early&&+now<+new Date(f.date)+(f.cup?(report.durationMinutes??75):f.friendly?friendlyDuration(report):75)*60000){await put('live-match','live-'+f.id,{report,homeIds:hs.map(p=>p.id),awayIds:as.map(p=>p.id),originalSpells:[...originalSpells]},tx);return;}
   if(f.friendly){
    for(const [side,squad] of [['home',hs],['away',as]] as any[]){
     const credit=matchParticipation(report,side);if(!credit.started)continue;
     for(const p of squad){if(!credit.slots.has(p.id)||p.isDeceased)continue;
      const original=originalSpells.get(p.id)||p.artifacts;
      await tx.update(players).set({artifacts:[...consumeFixtureSpells(original,f),...(currentArtifacts.get(p.id)||[]).filter((a:string)=>!original.includes(a))]}).where(eq(players.id,p.id));
     }
    }
    // Friendlies never consume a mercenary's next competitive match.
    await put('friendly-report','friendly-report-'+f.id,{...report,magicFixtureVersion:2},tx);
    await put('friendly-fixture',f.id,{...f,played:true,homeScore:report.finalScore.home,awayScore:report.finalScore.away},tx);
    await tx.delete(gameRecords).where(eq(gameRecords.id,'live-'+f.id));
    for(const club of [home,away])await friendlyNotice(tx,club,f.id+'-result','Vänskapsmatchen är färdig',home.name+' – '+away.name+': '+report.finalScore.home+'–'+report.finalScore.away+'. Resultatet påverkar inte serien eller spelarstatistiken.',{matchId:f.id},false);
    return;
   }
   await tx.insert(matches).values({id:f.id,round:f.round,division:f.division,homeClubId:home.id,awayClubId:away.id,homeScore:report.finalScore.home,awayScore:report.finalScore.away,matchReport:report,season:f.season||1,playedAt:new Date(f.date)});
   for(const [c,scored,conceded] of [[home,report.finalScore.home,report.finalScore.away],[away,report.finalScore.away,report.finalScore.home]] as any[]){
    const wins=c.wins+(scored>conceded?1:0),draws=c.draws+(scored===conceded&&!forced?1:0),losses=c.losses+(scored<conceded||ih&&ia?1:0);
    const income=c.id===home.id&&!f.neutral?report.attendance*report.ticketPrice:0;
    if(f.cup){if(income)await tx.update(clubs).set({gold:sql`${clubs.gold}+${income}`}).where(eq(clubs.id,c.id));}else
    await tx.update(clubs).set({wins,draws,losses,goalsFor:c.goalsFor+scored,goalsAgainst:c.goalsAgainst+conceded,recordString:wins+'/'+draws+'/'+losses,gold:c.gold+income,merit:Math.round((c.merit+(ih&&ia?0:matchMerit(c.division,scored,conceded)))*1000000)/1000000}).where(eq(clubs.id,c.id));
    if(income)await put('ledger','income-'+f.id,{clubId:c.id,amount:income,category:f.cup?'Publikintäkter · Kejsarcupen':'Matchintäkter',date:f.date},tx);
   }
   if(f.cup)await settleCupMatch(tx,f,report);else await refreshDivisionPositions(tx,f.division);
   for(const [side,squad,club] of [['home',hs,home],['away',as,away]] as any[]){
    const participationCredit=matchParticipation(report,side);
    for(const p of squad){if(!participationCredit.slots.has(p.id)||p.isDeceased||p.currentInjury>0)continue;
     const participation=await record('participation-'+p.id,tx),slots=[...participationCredit.slots.get(p.id)!];
     if(!p.isMercenary)await put('participation','participation-'+p.id,{playerId:p.id,dates:[...(participation?.dates||[]).filter((d:string)=>+new Date(d)>+new Date(f.date)-14*86400000),f.date],appearances:[...(participation?.appearances||[]).filter((a:any)=>+new Date(a.date)>+new Date(f.date)-14*86400000),{date:f.date,slots,fixtureId:f.id,competition:f.cup?'cup':'series'}]},tx);
     if(!participationCredit.started)continue;
     const auraProtected=activeSpells(p.artifacts).some(s=>s.id==='aura');
     const injury=report.injuries[side].find((i:any)=>i.playerId===p.id);
     const goals=report.events.filter(e=>e.playerId===p.id&&e.type==='GOAL_NORMAL').length,baskets=report.events.filter(e=>e.playerId===p.id&&e.type==='GOAL_BASKET').length;
     await tx.update(players).set({form:postMatchForm(p.form,f.cup?report.cupResult.winnerId===club.id:side==='home'?report.finalScore.home>report.finalScore.away:report.finalScore.away>report.finalScore.home,!!injury,formRoll(p.id,f.id),playerMatchRating(report,p.id)??6),assists:p.assists+report.events.filter((e:any)=>e.assistPlayerId===p.id).length,seasonAssists:p.seasonAssists+report.events.filter((e:any)=>e.assistPlayerId===p.id).length,artifacts:[...consumeFixtureSpells(originalSpells.get(p.id)||p.artifacts,f),...(currentArtifacts.get(p.id)||[]).filter((a:string)=>!(originalSpells.get(p.id)||p.artifacts).includes(a))],matches:p.matches+1,seasonMatches:p.seasonMatches+1,goals:p.goals+goals,seasonGoals:p.seasonGoals+goals,basketGoals:p.basketGoals+baskets,seasonBasketGoals:p.seasonBasketGoals+baskets,currentInjury:injury?injury.severity:p.currentInjury,totalInjury:(auraProtected?p.totalInjury:accumulatedMatchInjury(p.totalInjury,participationCredit.started,!!injury,p.attributes.tuffhet)),isDeceased:(auraProtected?p.totalInjury:accumulatedMatchInjury(p.totalInjury,participationCredit.started,!!injury,p.attributes.tuffhet))>=9}).where(eq(players.id,p.id));
    }
   }
   for(const contract of (await records('mercenary-contract',tx)).filter(c=>[home.id,away.id].includes(c.clubId)&&!c.completed&&+new Date(c.hiredAt)<=+new Date(f.date))){await tx.update(players).set({clubId:null}).where(eq(players.id,contract.playerId));await put('mercenary-contract',contract.id,{...contract,completed:true},tx);}
   await put(f.cup?'cup-fixture':'fixture',f.id,{...f,...(forced?{administrativeWO:true}:{}),played:true,homeScore:report.finalScore.home,awayScore:report.finalScore.away,...(f.cup?{winnerId:report.cupResult.winnerId,decision:report.cupResult.method}: {})},tx);await tx.delete(gameRecords).where(eq(gameRecords.id,'live-'+f.id));
   await tx.update(worldState).set({...(!f.cup?{round:f.round}:{}),totalMatchesPlayed:sql`${worldState.totalMatchesPlayed}+1`,updatedAt:now});
  });
}
