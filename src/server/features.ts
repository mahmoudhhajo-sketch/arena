import {inactive} from './forfeits';
import {initializePotential120} from './trainingPotential';
import {SCOUT_PLACES,scoutNeighbors} from '../constants/hiddenPlaces';
import {coachCatalog} from './coachCatalog';
import {publicMercenaryAppearance} from './mercenaryVisibility';
import {teamMatchRating} from '../engine/matchRating';
import {initializeRules52,coachContract} from './coachContracts';
import {trainingStepGains} from '../engine/calendar';
import {clubEras,belongsToManager} from './clubOwnership';
import {or as eitherClub} from 'drizzle-orm';
import {clubMorale} from './revision13';
import {marketProfile,mercenaryFee} from '../engine/marketProfiles';
import {generatePlayerName} from '../engine/names';
import {initializeArtifactMarket} from './artifactMarket';
import {SeededRNG} from '../engine/matchEngine';
import {Express} from 'express';
import {db} from '../db';import {clubs,players,matches,worldState} from '../db/schema';import {eq,sql} from 'drizzle-orm';
import {record,records,put} from './records';import {PLACES,nearbyPlaces} from '../constants/geography';import {ARTIFACTS,COACHES} from '../constants/market';
import {generateSinglePlayer,calculateWage} from '../engine/playerGenerator';import {randomUUID} from 'node:crypto';
import {rankedClubs} from './standings';
import {ATTRIBUTE_NAMES_SV} from '../constants/attributes';
import {acquisitionMoralePenalty} from '../engine/economy';
function visible(p:any,reveal=false,revealSpells=false){const {attributes,...rest}=p;return {...rest,artifacts:(rest.artifacts||[]).filter((id:string)=>revealSpells||!id.startsWith('magic:')&&!id.startsWith('spell:')),...((p.isMercenary||reveal)?{attributes:Object.fromEntries(Object.entries(attributes).map(([k,v])=>[k,Math.round(Number(v)*1000)/1000]))}:{})};}
export async function initializeFeatures(){
 await initializeRules52();
 await initializePotential120();
 if(!await record('recruitment-v4'))await db.transaction(async(tx:any)=>{
  if(await record('recruitment-v4',tx))return;
  const existing=(await tx.select().from(players)).filter((p:any)=>p.isMercenary).length;
  const races=['human','elf','dwarf','orc','goblin','troll'] as const;
  for(let i=existing;i<144;i++){const race=races[i%6],home=PLACES.find(p=>p.race===race)!;const p=generateSinglePlayer(0,race,'',home.name,1);const rng=new SeededRNG(i*157+731),tier=Math.floor(i/6)%4;
   for(const key of Object.keys(p.attributes) as Array<keyof typeof p.attributes>)p.attributes[key]=Math.round(([1,4,8,12][tier]+rng.next()*3.5)*100)/100;
   const primary=['malvakt','markering','passning','snabbhet','skott','tuffhet'][Math.floor(i/24)%6] as keyof typeof p.attributes;p.attributes[primary]+=2;
   p.wage=calculateWage(p.attributes);p.nominalPosition=primary==='malvakt'?'Målvakt':'Fribrytare';
   const {id,positionRatingsWithForm,positionRatingsWithoutForm,...row}=p;await tx.insert(players).values({...row,clubId:null,isMercenary:true});
  }
  await put('system','recruitment-v4',{date:new Date().toISOString()},tx);
 });
 if(!await record('recruitment-v5'))await db.transaction(async(tx:any)=>{
  const all=await tx.select().from(players),free=all.filter((p:any)=>p.isMercenary&&!p.clubId).sort((a:any,b:any)=>a.id-b.id);
  for(let i=0;i<free.length;i++){const p=free[i],attributes=marketProfile(i,true);await tx.update(players).set({attributes,wage:calculateWage(attributes),nominalPosition:i%6===0?'Målvakt':'Fribrytare',name:generatePlayerName(p.race)}).where(eq(players.id,p.id));}
  const auctions=(await records('auction',tx)).filter(a=>!a.closed&&!a.sellerId&&!a.bidderId);let n=0;for(const auction of auctions){const p=all.find((p:any)=>p.id===auction.playerId);if(!p||p.clubId)continue;const attributes=marketProfile(n++,false);await tx.update(players).set({attributes,wage:calculateWage(attributes),name:generatePlayerName(p.race)}).where(eq(players.id,p.id));}
  // Preserve human rosters and names; remove duplicated generated bot names.
  const teams=await tx.select().from(clubs),botIds=new Set(teams.filter((c:any)=>c.isBot).map((c:any)=>c.id)),seen=new Set<string>();
  for(const p of all){if(seen.has(p.name)&&botIds.has(p.clubId)){let name;do{name=generatePlayerName(p.race)}while(seen.has(name));await tx.update(players).set({name}).where(eq(players.id,p.id));seen.add(name)}else seen.add(p.name);}
  for(const c of teams)if(c.coach){const coach=COACHES.find(x=>x.id===c.coach.id);if(coach)await tx.update(clubs).set({coach}).where(eq(clubs.id,c.id));}
  await put('system','recruitment-v5',{date:new Date().toISOString()},tx);
 });
 if(!await record('balance-v6'))await db.transaction(async(tx:any)=>{
  const all=await tx.select().from(players),seen=new Set(all.filter((p:any)=>p.clubId&&!p.name.includes(' ')).map((p:any)=>p.name));let n=0;
  for(const p of all){const change:any={};if(p.isMercenary&&!p.clubId){const index=n++;change.attributes=marketProfile(index,true);change.nominalPosition=['Målvakt','Back','Innermittfält','Yttermittfält','Anfall','Back'][(Math.floor(index/6)+index)%6];const homes=PLACES.filter(x=>x.race===p.race);change.hometown=homes[Math.floor(index/6)%homes.length].name;}
   change.wage=calculateWage(change.attributes||p.attributes);
   if(p.name.includes(' ')){let name;do{name=generatePlayerName(p.race)}while(seen.has(name));change.name=name;seen.add(name)}
   await tx.update(players).set(change).where(eq(players.id,p.id));
  }for(const a of (await records('artifact-auction',tx)).filter(a=>!a.closed&&['falcon-ring','silk-wraps'].includes(a.artifactId))){if(a.bidderId)await tx.update(clubs).set({gold:sql`${clubs.gold}+${a.price}`}).where(eq(clubs.id,a.bidderId));await put('artifact-auction',a.id,{...a,closed:true,cancelled:true},tx);const item=await record(a.itemId,tx);if(item)await put('artifact-item',item.id,{...item,listed:false,retired:true},tx);}
  await put('system','balance-v6',{date:new Date().toISOString()},tx);
 });
 if(!await record('precision-v7'))await db.transaction(async(tx:any)=>{const all=await tx.select().from(players);for(const p of all){const rng=new SeededRNG(p.id*271+977);const attributes=Object.fromEntries(Object.entries(p.attributes).map(([k,v])=>[k,Math.round((Number(v)+rng.next()*.008+.001)*1000)/1000]));await tx.update(players).set({attributes}).where(eq(players.id,p.id));}await put('system','precision-v7',{date:new Date().toISOString()},tx);});
 await initializeArtifactMarket();
}
export function registerFeatures(app:Express){
 const route=(method:'get'|'post',path:string,fn:(req:any)=>Promise<any>)=>app[method](path,async(req,res)=>{try{res.json(await fn(req));}catch(e:any){res.status(400).json({error:e.message});}});
 route('get','/api/search',async req=>{
  const q=String(req.query.q||'').trim().toLocaleLowerCase('sv'),all=await db.select().from(clubs),ps=await db.select().from(players);
  const min=(key:string,fallback:number)=>req.query[key]!==undefined&&req.query[key]!==''?Number(req.query[key]):fallback;
  const wageMin=min('wageMin',0),wageMax=min('wageMax',Infinity),levelMin=min('levelMin',0),levelMax=min('levelMax',Infinity);
  if([wageMin,wageMax,levelMin,levelMax].some(n=>Number.isNaN(n))||wageMin>wageMax||levelMin>levelMax)throw Error('Kontrollera intervallen.');
  const transferIds=new Set((await records('auction')).filter(a=>!a.closed&&+new Date(a.endsAt)>Date.now()).map(a=>a.playerId));const ownedIds=new Set(all.filter(c=>c.userId===req.arenaUser.userId).map(c=>c.id));const canSee=(p:any)=>!p.isMercenary||!p.clubId||ownedIds.has(p.clubId),canView=(p:any)=>(p.isMercenary&&!p.clubId)||transferIds.has(p.id)||ownedIds.has(p.clubId);
  const home=String(req.query.hometown||''),race=String(req.query.race||''),attr=String(req.query.attribute||'');
  const hit=(s:string)=>s.toLocaleLowerCase('sv').includes(q),allowed=(p:any)=>(!home||p.hometown===home)&&(!race||p.race===race);
  const filtered=ps.filter(p=>canSee(p)&&(!q||hit(p.name)||String(p.id)===q)&&allowed(p)&&p.wage>=wageMin&&p.wage<=wageMax&&(!attr||(canView(p)&&attr in (p.attributes as any)&&(p.attributes as any)[attr]>=levelMin&&(p.attributes as any)[attr]<=levelMax)));
  const sortKey=['name','clubName','hometown','wage'].includes(String(req.query.sort))?String(req.query.sort):'name',direction=req.query.direction==='-1'?-1:1;const order=(a:any,b:any)=>direction*(sortKey==='wage'?(a.wage||0)-(b.wage||0):String(sortKey==='clubName'?(a.clubName||a.division||all.find(c=>c.id===a.clubId)?.name||''):a[sortKey]||'').localeCompare(String(sortKey==='clubName'?(b.clubName||b.division||all.find(c=>c.id===b.clubId)?.name||''):b[sortKey]||''),'sv'));filtered.sort(order);
  return {players:filtered.slice(0,150).map(p=>({...visible(p,canView(p),ownedIds.has(p.clubId)),clubName:all.find(c=>c.id===p.clubId)?.name||'Inget lag'})),clubs:all.filter(c=>hit(c.name)&&allowed(c)).sort(order).slice(0,100).map(c=>({id:c.id,name:c.name,division:c.division,race:c.race,hometown:c.hometown})),managers:all.filter(c=>!c.isBot&&hit(c.ownerName)&&allowed(c)).map(c=>({id:c.id,name:c.ownerName,clubName:c.name,hometown:c.hometown})).sort(order).slice(0,100),playerCount:filtered.length};
 });
 route('get','/api/player-detail/:id',async req=>{const [p]=await db.select().from(players).where(eq(players.id,Number(req.params.id)));if(!p)throw Error('Spelaren saknas.');const [c]=p.clubId?await db.select().from(clubs).where(eq(clubs.id,p.clubId)):[];if(p.isMercenary&&p.clubId&&c?.userId!==req.arenaUser.userId&&!await publicMercenaryAppearance(p))throw Error('Spelaren saknas.');const awaitAuction=(await records('auction')).find(a=>a.playerId===p.id&&!a.closed);const listed=(await records('auction')).some(a=>a.playerId===p.id&&!a.closed&&+new Date(a.endsAt)>Date.now()),owned=!!c&&c.userId===req.arenaUser.userId;const [viewerClub]=await db.select().from(clubs).where(eq(clubs.userId,req.arenaUser.userId));const scouted=!!viewerClub&&(await record('scout-'+viewerClub.id))?.candidatePlayerId===p.id;return {...visible(p,p.isMercenary||listed||owned||scouted,owned),presentation:(await record('player-presentation-'+p.id))?.text||'',bidderName:(await db.select().from(clubs)).find(t=>t.id===(awaitAuction?.bidderId))?.name,clubName:c?.name||'Inget lag',owned,listed,auction:(await records('auction')).find(a=>a.playerId===p.id&&!a.closed&&+new Date(a.endsAt)>Date.now())||null};});
 route('get','/api/club-detail/:id',async req=>{const [c]=await db.select().from(clubs).where(eq(clubs.id,req.params.id));if(!c)throw Error('Laget saknas.');const currentPosition=rankedClubs(await db.select().from(clubs).where(eq(clubs.division,c.division))).findIndex(team=>team.id===c.id)+1;const {id,name,shortName,race,hometown,division,merit,marathonPoints,wins,draws,losses,goalsFor,goalsAgainst,recordString,presentation,ownerName,isBot,arena,coach}=c;const publicClub={id,name,shortName,race,hometown,division,position:currentPosition||c.position,merit,marathonPoints,wins,draws,losses,goalsFor,goalsAgainst,recordString,presentation,ownerName,isBot,arena:arena?{name:(arena as any).name,capacity:(arena as any).capacity}:null,coach:coach?{name:(coach as any).name}:null};const squad=(await db.select().from(players).where(eq(players.clubId,c.id))).filter((p:any)=>!p.isMercenary||c.userId===req.arenaUser.userId),owned=c.userId===req.arenaUser.userId;
 const sales=await db.execute(sql`select payload->>'playerId' as pid from game_records
  where kind='auction' and payload->>'sellerId'=${c.id}
  and coalesce(payload->>'closed','false')='false' and coalesce(payload->>'cancelled','false')='false'
  and payload->>'endsAt'>${new Date().toISOString()}`);
 const forSale=new Set(sales.rows.map(row=>Number(row.pid)));
 return {...publicClub,inactiveWO:await inactive(c),bankruptcy:await record('bankruptcy-'+c.id),morale:Math.round(await clubMorale(c.id)*10)/10,players:squad.map(p=>({...visible(p,false,owned),forSale:forSale.has(p.id)}))};});
 route('get','/api/club-statistics/:id',async req=>{const era=(await clubEras()).get(req.params.id);if(req.query.summary==='true'){const games=(await db.select({homeClubId:matches.homeClubId,awayClubId:matches.awayClubId,homeScore:matches.homeScore,awayScore:matches.awayScore,playedAt:matches.playedAt}).from(matches).where(eitherClub(eq(matches.homeClubId,req.params.id),eq(matches.awayClubId,req.params.id)))).filter(g=>era?.isBot||belongsToManager(era,g.playedAt));let wins=0,draws=0,losses=0;for(const g of games){const a=g.homeClubId===req.params.id?g.homeScore:g.awayScore,b=g.homeClubId===req.params.id?g.awayScore:g.homeScore;if(a>b)wins++;else if(a===b)draws++;else losses++;}return {clubId:req.params.id,recordString:wins+'/'+draws+'/'+losses,matches:games.length};}const games=(await db.select().from(matches).where(eitherClub(eq(matches.homeClubId,req.params.id),eq(matches.awayClubId,req.params.id)))).filter(g=>era?.isBot||belongsToManager(era,g.playedAt));const [world]=await db.select().from(worldState);const seasons=[...new Set([world?.season||1,...games.map(g=>g.season)])].sort((a,b)=>b-a);const chosen=req.query.season&&req.query.season!=='total'?games.filter(g=>g.season===Number(req.query.season)):games;let wins=0,draws=0,losses=0,forPoints=0,against=0,attendance=0;let ratingTotal=0,ratedMatches=0;const totals:Record<string,number>={};for(const g of chosen){const home=g.homeClubId===req.params.id,a=home?g.homeScore:g.awayScore,b=home?g.awayScore:g.homeScore;wins+=Number(a>b);draws+=Number(a===b);losses+=Number(a<b);forPoints+=a;against+=b;const report:any=g.matchReport;const rating=teamMatchRating(report,home?'home':'away');if(rating!==null){ratingTotal+=rating;ratedMatches++;}attendance+=home?report.attendance:0;totals.assists=(totals.assists||0)+(report.individualStats||[]).filter((p:any)=>p.side===(home?'home':'away')).reduce((sum:number,p:any)=>sum+(p.assists||0),0);for(const [key,val] of Object.entries(report[home?'homeStats':'awayStats']||{}))totals[key]=(totals[key]||0)+Number((val as any).antal||0);}return {rating:ratedMatches?Math.round(ratingTotal/ratedMatches*10)/10:null,seasons,matches:chosen.length,wins,draws,losses,forPoints,against,attendance:Math.round(attendance/Math.max(1,chosen.filter(g=>g.homeClubId===req.params.id).length)),totals};});
 route('get','/api/training-gains/:clubId',async req=>{
  const clubId=req.params.clubId,cutoff=Date.now()-7*86400000;
  const saved=(await records('training-gain')).filter(g=>g.clubId===clubId&&+new Date(g.date)>cutoff);
  if(req.query.report==='1'){
   const date=saved.map(g=>g.date).sort().pop();
   const squad=await db.select({id:players.id,name:players.name,shirtNumber:players.shirtNumber}).from(players).where(eq(players.clubId,clubId));
   return saved.filter(g=>g.date===date&&g.before&&g.after).map(g=>{
    const player=squad.find(p=>p.id===Number(g.playerId));
    const trained=Object.keys(ATTRIBUTE_NAMES_SV).filter(k=>g.after[k]>g.before[k]);
    return {...player,playerId:g.playerId,date,trained,raised:trainingStepGains(g.before,g.after)};
   }).filter(g=>g.trained.length).sort((a,b)=>(a.shirtNumber||999)-(b.shirtNumber||999));
  }
  const merged=new Map<number,{playerId:number;clubId:string;date:string;attributes:string[]}>();
  for(const gain of saved){const playerId=Number(gain.playerId),attributes=[...new Set<string>((gain.before&&gain.after?trainingStepGains(gain.before,gain.after):gain.attributes||[]) as string[])];merged.set(playerId,{playerId,clubId,date:gain.date,attributes});}
  const report=(await records('team-news')).filter(n=>n.clubId===clubId&&n.title==='Veckans träning är genomförd'&&+new Date(n.date)>cutoff).sort((a,b)=>+new Date(b.date)-+new Date(a.date))[0];
  if(report){
   const squad=await db.select().from(players).where(eq(players.clubId,clubId));
   for(const line of String(report.body||'').split('\n').map(line=>line.trim()).filter(Boolean)){
    const player=squad.find(p=>line.startsWith(p.name+':'));if(!player)continue;
    const detail=line.slice(player.name.length+1).trim();if(/Sagolik\s*→\s*Sagolik/i.test(detail))continue;const attribute=Object.entries(ATTRIBUTE_NAMES_SV).find(([,label])=>detail.startsWith(label+' '))?.[0];if(!attribute)continue;
    const current=merged.get(player.id)||{playerId:player.id,clubId,date:report.date,attributes:[]};
    if(!current.attributes.includes(attribute))current.attributes.push(attribute);merged.set(player.id,current);
   }
  }
  return [...merged.values()].filter(g=>g.attributes.length);
 });
 route('get','/api/recruitment',async()=>{const [world]=await db.select().from(worldState);const teams=await db.select().from(clubs);return ({coaches:(await coachCatalog(world?.season||1)).map(c=>({...c,hiredBy:teams.find(t=>(t.coach as any)?.id===c.id)?{id:teams.find(t=>(t.coach as any)?.id===c.id)!.id,name:teams.find(t=>(t.coach as any)?.id===c.id)!.name}:null})),artifacts:ARTIFACTS,mercenaries:(await db.select().from(players)).filter(p=>p.isMercenary&&!p.clubId&&!p.isDeceased).map(p=>({...visible(p),fee:mercenaryFee(p.attributes as any)}))});});
 route('post','/api/recruitment/:kind',async req=>db.transaction(async(tx:any)=>{
  const [club]=await tx.select().from(clubs).where(eq(clubs.id,req.body.clubId)).for('update');if(!club||club.isBot)throw Error('Laget saknas.');
  if(req.params.kind==='coach'){await tx.execute(sql`SELECT pg_advisory_xact_lock(719090)`);if((await tx.select().from(clubs)).some((c:any)=>c.coach?.id===req.body.id&&c.id!==club.id))throw Error('Tränaren har redan avtal med ett annat lag.');const [world]=await tx.select().from(worldState);const coach=(await coachCatalog(world?.season||1,tx)).find(c=>c.id===req.body.id);if(!coach)throw Error('Tränaren saknas.');const allocated=Object.values(club.trainingPoints).reduce((s:number,n:any)=>s+Number(n),0);if(Number(allocated)>6+coach.trainingBonus)throw Error('Minska träningsfördelningen före tränarbytet.');if(club.coach?.id===coach.id)throw Error('Tränaren har redan ett kontrakt med ditt lag.');await tx.update(clubs).set({coach:{...coach,...coachContract(new Date().toISOString())}}).where(eq(clubs.id,club.id));return {success:true};}
  let price=0,category='';
  if(req.params.kind==='mercenary'){const [p]=await tx.select().from(players).where(eq(players.id,Number(req.body.id))).for('update');if(!p?.isMercenary||p.clubId||p.isDeceased)throw Error('Fribrytaren är inte ledig.');const squad=await tx.select().from(players).where(eq(players.clubId,club.id));if(squad.length>=99)throw Error('Truppen är full.');price=mercenaryFee(p.attributes as any);category='Fribrytare';await put('morale-change','morale-mercenary-'+p.id+'-'+Date.now(),{clubId:club.id,date:new Date().toISOString(),penalty:acquisitionMoralePenalty(club.race,p.race,squad)},tx);const used=new Set(squad.map((p:any)=>p.shirtNumber));let n=1;while(used.has(n))n++;await tx.update(players).set({clubId:club.id,shirtNumber:n}).where(eq(players.id,p.id));await put('mercenary-contract','contract-'+p.id,{playerId:p.id,clubId:club.id,hiredAt:new Date().toISOString()},tx);}
  else if(req.params.kind==='artifact')throw Error('Artefakter köps genom budgivning på artefaktmarknaden.');
  else throw Error('Okänd kategori.');if(club.gold<price)throw Error('Du har inte tillräckligt med guld.');await tx.update(clubs).set({gold:club.gold-price}).where(eq(clubs.id,club.id));await put('ledger','recruit-'+randomUUID(),{clubId:club.id,category,amount:-price,date:new Date().toISOString()},tx);return {success:true};
 }));
 route('get','/api/scout-routes/:clubId',async req=>{const [c]=await db.select().from(clubs).where(eq(clubs.id,req.params.clubId));if(!c)throw Error('Laget saknas.');const s=await record('scout-'+c.id);const potentials=await records('potential');const enrich=(p:any)=>({...p,potential:potentials.find(v=>v.id==='potential-'+p.id)?.value??p.potential});const location=SCOUT_PLACES.find(p=>p.id===s?.locationId)||PLACES.find(p=>p.name===c.hometown)||PLACES[0];return {location:enrich(location),neighbors:scoutNeighbors(location.id,!!s?.discoveredWaarp).map(enrich)};});
 route('get','/api/doctor-stats',async()=>{const teams=(await db.select().from(clubs)).filter((c:any)=>!c.isBot);const values=teams.map(c=>c.doctorInvestment).filter(Number.isFinite);return {average:values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length):0,clubs:values.length};});
 route('get','/api/club-history/:id',async req=>{const [club]=await db.select().from(clubs).where(eq(clubs.id,req.params.id));if(!club)throw Error('Laget saknas.');const [world]=await db.select().from(worldState);const era=(await clubEras()).get(club.id),ownGames=(await db.select().from(matches).where(eitherClub(eq(matches.homeClubId,club.id),eq(matches.awayClubId,club.id)))).filter(g=>club.isBot||belongsToManager(era,g.playedAt));const histories=(await records('season-history')).filter(h=>club.isBot||belongsToManager(era,h.date)).sort((a,b)=>a.season-b.season);const seasons=histories.flatMap(h=>Object.entries(h.tables||{}).flatMap(([division,rows]:any)=>{const index=rows.findIndex((c:any)=>c.id===club.id);return index<0?[]:[{season:h.season,division,position:index+1}]}));if(!seasons.some(s=>s.season===world.season)){const peers=(await db.select().from(clubs)).filter(c=>c.division===club.division).sort((a,b)=>(b.wins*3+b.draws)-(a.wins*3+a.draws)||(b.goalsFor-b.goalsAgainst)-(a.goalsFor-a.goalsAgainst));seasons.push({season:world.season,division:club.division,position:Math.max(1,peers.findIndex(c=>c.id===club.id)+1)});}const ledger=(await records('ledger')).filter(l=>l.clubId===club.id&&l.category==='Spelarköp'&&(club.isBot||belongsToManager(era,l.date))).sort((a,b)=>a.amount-b.amount),allPlayers=await db.select().from(players);let recordPurchase=null;if(ledger[0]){const auction=await record(String(ledger[0].id).replace(/^purchase-/,''));const player=allPlayers.find(p=>p.id===auction?.playerId);recordPurchase={price:Math.abs(ledger[0].amount),date:ledger[0].date,playerId:player?.id||auction?.playerId,name:player?.name||'Okänd spelare'};}const legends=(await records('legend')).filter(l=>{const history=histories.find(h=>h.season===l.season);const stat=history?.playerStats?.find((p:any)=>p.id===l.playerId);return stat?.clubId===club.id||allPlayers.find(p=>p.id===l.playerId)?.clubId===club.id&&l.season===world.season;});const squad=allPlayers.filter(p=>p.clubId===club.id);const exceptional=[...squad].sort((a,b)=>(b.goals+b.basketGoals+b.assists)-(a.goals+a.basketGoals+a.assists)||b.matches-a.matches).filter(p=>p.matches>=5||p.goals+p.basketGoals+p.assists>=5).slice(0,3).map(p=>({id:p.id,name:p.name,matches:p.matches,goals:p.goals,baskets:p.basketGoals,assists:p.assists}));return {founded:era?.startedAt||club.createdAt,seasons,directives:{matches:ownGames.length,wins:ownGames.filter(g=>g.homeClubId===club.id?g.homeScore>g.awayScore:g.awayScore>g.homeScore).length},recordPurchase,legends,exceptional};});
 async function tipsData(clubId:string,tx:any=db){const [world]=await tx.select().from(worldState);const season=world?.season||1;const fixtures=(await records('fixture',tx)).filter(f=>f.division==='Kejsarserien'&&(f.season||1)===season).sort((a,b)=>a.date.localeCompare(b.date));const round=fixtures.find(f=>!f.played)?.round??fixtures.at(-1)?.round??1;const games=fixtures.filter(f=>f.round===round),all=await tx.select().from(clubs),coupons=(await records('tips-coupon',tx)).filter(c=>(c.season||1)===season);const deadline=games[0]?.date;return {season,round,deadline,stake:15000,pot:coupons.filter(c=>c.round===round).reduce((s,c)=>s+(c.stake||0),0),paid:!!coupons.find(c=>c.round===round&&c.clubId===clubId&&c.stake>0),open:!!deadline&&Date.now()<+new Date(deadline),games:games.map(g=>({...g,homeName:all.find(c=>c.id===g.homeId)?.name,awayName:all.find(c=>c.id===g.awayId)?.name})),picks:coupons.find(c=>c.clubId===clubId&&c.round===round)?.picks||{},top:coupons.filter(c=>fixtures.some(f=>f.round===c.round&&f.played)).map(c=>({name:all.find(x=>x.id===c.clubId)?.name,round:c.round,points:fixtures.filter(f=>f.round===c.round&&f.played&&c.picks[f.id]===(f.homeScore>f.awayScore?'1':f.homeScore===f.awayScore?'X':'2')).length})).sort((a,b)=>b.points-a.points)};}
 route('get','/api/tips/:clubId',async req=>tipsData(req.params.clubId));
 route('post','/api/tips/:clubId',async req=>db.transaction(async(tx:any)=>{const data=await tipsData(req.params.clubId,tx);const [c]=await tx.select().from(clubs).where(eq(clubs.id,req.params.clubId)).for('update');if(!c||c.isBot||!data.open)throw Error('Tipsomgången är stängd.');if(data.games.some(g=>!['1','X','2'].includes(req.body.picks?.[g.id])))throw Error('Tippa alla matcherna.');const id='tips-'+(data.season===1?'':data.season+'-')+data.round+'-'+c.id,previous=await record(id,tx),stake=previous?.stake>0?previous.stake:15000;if(!(previous?.stake>0)){if(c.gold<stake)throw Error('Insatsen är 15 000 guld.');await tx.update(clubs).set({gold:c.gold-stake}).where(eq(clubs.id,c.id));await put('ledger','tips-entry-'+id,{clubId:c.id,amount:-stake,category:'Tipsinsats',date:new Date().toISOString()},tx);}const picks=Object.fromEntries(data.games.map(g=>[g.id,req.body.picks[g.id]]));await put('tips-coupon',id,{clubId:c.id,season:data.season,round:data.round,picks,stake,date:new Date().toISOString()},tx);return {success:true};}));
}

