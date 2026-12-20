import {NEWS_SENDERS} from '../constants/newsSenders';
import {registerDeviceAudit} from './deviceAudit';
import {registerAccessAudit} from './accessAudit';
import {venueCatalog} from '../constants/venues';
import {validateVenueEdit,refreshVenueEdits} from './venueEditing';
import {lexiconEntry} from '../constants/lexicon';
import {parseLexiconText} from '../constants/lexiconEditing';
import {latestActivity,rememberActivity} from './userActivity';
import {SITE_COPY} from '../constants/siteCopy';
import {Express} from 'express';
import {eq,desc,sql} from 'drizzle-orm';
import {db} from '../db';
import {clubs,players,gameRecords,shoutboxMessages,worldState} from '../db/schema';
import {record,records,put} from './records';
import {teamNews} from './newsStatistics';
import {ARTIFACTS} from '../constants/market';
import {PLACES} from '../constants/geography';
import {generateNewClubSquad} from '../engine/newClubSquad';
import {botLineup} from '../engine/botLineup';

function boundedText(value:any,min:number,max:number){const v=String(value??'').trim();if(v.length<min||v.length>max)throw Error(`Ange ${min}–${max} tecken.`);return v;}
async function lockedRecord(id:string,kind:string,tx:any){const [r]=await tx.select().from(gameRecords).where(eq(gameRecords.id,id)).for('update');if(!r||r.kind!==kind)throw Error('Posten saknas.');return {id:r.id,...r.payload};}
export function registerAdministration(app:Express){
 app.get('/api/manual-content',async(_req,res)=>{try{res.json(await records('content-page'))}catch{res.status(500).json({error:'Texterna kunde inte hämtas.'})}});
 app.get('/api/lexicon-content',async(_req,res)=>{try{res.json(await records('lexicon-content'))}catch{res.status(500).json({error:'Lexikonet kunde inte hämtas.'})}});
 app.get('/api/site-texts',async(_req,res)=>{try{res.json(Object.fromEntries((await records('site-text')).filter(x=>x.active&&Object.hasOwn(SITE_COPY,x.key)).map(x=>[x.key,x.body])))}catch{res.status(500).json({error:'Texterna kunde inte hämtas.'})}});
 app.use('/api/administration',(req:any,res,next)=>{if(!req.arenaUser?.admin)return res.status(403).json({error:'Administratörsbehörighet krävs.'});next();});
 registerAccessAudit(app);registerDeviceAudit(app);
 app.get('/api/administration',async(_req,res)=>{try{
  const teams=await db.select().from(clubs),accounts=await records('account'),bans=await records('moderation-account'),roles=await records('admin-role'),loginEvents=await records('login-event'),sessions=await records('session'),activity=await records('user-activity'),now=Date.now();
  for(const a of accounts){const last=latestActivity(a.userId,sessions,loginEvents,activity);if(last&&last>Number(activity.find(x=>x.userId===a.userId)?.lastSeen||0))await rememberActivity(a.userId,last);}
  const ps=await db.select({id:players.id,name:players.name}).from(players);
  const auctions=[...(await records('auction')).map(a=>({...a,kind:'auction',name:ps.find(p=>p.id===a.playerId)?.name||'Spelare #'+a.playerId})),...(await records('artifact-auction')).map(a=>({...a,kind:'artifact-auction',name:ARTIFACTS.find(i=>i.id===a.artifactId)?.name||a.artifactId}))];
  const loginStats=accounts.map(a=>{const events=loginEvents.filter(e=>e.userId===a.userId).sort((x,y)=>String(y.date).localeCompare(String(x.date))),online=sessions.some(s=>s.userId===a.userId&&!s.guest&&s.expires>now&&Number(s.lastSeen||0)>=now-5*60000);return {userId:a.userId,name:a.name,managerName:a.managerName||a.name,clubName:teams.find(c=>c.userId===a.userId)?.name||'Inget lag',lastSeen:latestActivity(a.userId,sessions,loginEvents,activity),lastLogin:events[0]?.date||null,total:events.length,online};}).sort((a,b)=>Number(b.online)-Number(a.online)||(b.lastSeen||0)-(a.lastSeen||0));
  const today=new Date(now);today.setHours(0,0,0,0);const week=now-7*86400000;
  res.json({venues:venueCatalog(teams),siteTexts:await records('site-text'),clubs:teams.map(c=>({id:c.id,name:c.name,shortName:c.shortName,race:c.race,hometown:c.hometown,ownerName:c.ownerName,isBot:c.isBot,gold:c.gold,division:c.division})),accounts:accounts.map(a=>({userId:a.userId,name:a.name,managerName:a.managerName||a.name,clubName:teams.find(c=>c.userId===a.userId)?.name,admin:roles.some(r=>r.userId===a.userId&&r.enabled),banned:bans.find(b=>b.userId===a.userId)?.banned||false})),loginStats,loginSummary:{online:loginStats.filter(x=>x.online).length,today:loginEvents.filter(e=>+new Date(e.date)>=+today).length,week:loginEvents.filter(e=>+new Date(e.date)>=week).length,total:loginEvents.length},forum:(await records('forum')).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,500),chat:await db.select().from(shoutboxMessages).orderBy(desc(shoutboxMessages.createdAt)).limit(100),auctions:auctions.filter(a=>!a.closed).map(a=>({...a,sellerName:teams.find(c=>c.id===a.sellerId)?.name||'Kejsaren',bidderName:teams.find(c=>c.id===a.bidderId)?.name||'Inget bud'})),content:await records('content-page'),contentVersions:(await records('content-version')).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,100),audit:(await records('admin-audit')).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,100)});
 }catch{res.status(500).json({error:'Administrationen kunde inte hämtas.'})}});
 app.post('/api/administration/action',async(req:any,res)=>{try{
  const reason=boundedText(req.body.reason,5,500),requestId=String(req.body.requestId||'');
  if(!/^[a-zA-Z0-9-]{16,80}$/.test(requestId))throw Error('Ogiltigt åtgärds-ID.');
  const result=await db.transaction(async(tx:any)=>{
   await tx.execute(sql`SELECT pg_advisory_xact_lock(719230)`);
   // Check again inside the transaction; roles are never supplied by the browser.
   if(!(await record('admin-role-'+req.arenaUser.userId,tx))?.enabled||(await record('moderation-account-'+req.arenaUser.userId,tx))?.banned)throw Error('Administratörsbehörighet saknas.');
   const auditId='admin-audit-'+requestId,existing=await record(auditId,tx);if(existing){if(existing.actor!==req.arenaUser.userId)throw Error('Åtgärds-ID används redan.');return {success:true,repeated:true};}
   const {action,target}=req.body;let before:any,after:any;
   if(action==='venue-save'){
    const teams=await tx.select().from(clubs),venue=venueCatalog(teams).find(v=>v.id===String(target));if(!venue)throw Error('Arenan saknas.');
    const values=validateVenueEdit(req.body.values);before=venue;after={...values,venueId:venue.id};
    if(venue.id.startsWith('club-')){const clubId=venue.id.slice(5);const [owner]=await tx.select().from(clubs).where(eq(clubs.id,clubId)).for('update');if(!owner?.arena)throw Error('Arenan saknas.');if(values.hometown!==owner.hometown)throw Error('Klubbens arena måste ligga i lagets hemort.');await tx.update(clubs).set({arena:{...owner.arena,...values,typeDescription:owner.arena.typeDescription,landscape:owner.arena.landscape,loreDescription:values.typeDescription,loreLandscape:values.landscape,bookingPrice:undefined,rentalPrice:values.bookingPrice} as any}).where(eq(clubs.id,clubId));}
    else await put('venue-edit','venue-edit-'+venue.id,after,tx);
   }else if(action==='news-publish'){
    const sender=req.body.sender===undefined?NEWS_SENDERS[0]:req.body.sender;
    if(!NEWS_SENDERS.includes(sender))throw Error('Välj en giltig avsändare.');
    const title=boundedText(req.body.title,3,160),body=boundedText(req.body.body,10,20000);const [world]=await tx.select().from(worldState);
    after={title,body:body.split(/\n\s*\n/),sender,season:world.season,date:new Date().toISOString(),authorId:req.arenaUser.userId};
    await put('official-news','official-admin-'+requestId,after,tx);
   }else if(action==='club-name'||action==='club-gold'||action==='club-rebuild'){
    const [c]=await tx.select().from(clubs).where(eq(clubs.id,String(target))).for('update');if(!c)throw Error('Laget saknas.');
    if(action==='club-name'){
     const name=boundedText(req.body.name,3,50),shortName=boundedText(req.body.shortName,1,25);
     if((await tx.select().from(clubs)).some((other:any)=>other.id!==c.id&&other.name.toLocaleLowerCase('sv')===name.toLocaleLowerCase('sv')))throw Error('Lagnamnet används redan.');
     before={name:c.name,shortName:c.shortName};after={name,shortName};await tx.update(clubs).set(after).where(eq(clubs.id,c.id));
    }else if(action==='club-gold'){
     const amount=Number(req.body.amount);if(!Number.isSafeInteger(amount)||amount===0||Math.abs(amount)>10000000)throw Error('Ange en justering på högst 10 000 000 guld.');
     before={gold:c.gold};after={gold:c.gold+amount};await tx.update(clubs).set(after).where(eq(clubs.id,c.id));await put('ledger',auditId,{clubId:c.id,amount,category:'Spelledningen: '+reason,date:new Date().toISOString()},tx);
    }else{
     const race=String(req.body.race||''),hometown=String(req.body.hometown||'');
     if(!['human','elf','dwarf','orc'].includes(race)||!PLACES.some(p=>p.name===hometown))throw Error('Välj en giltig ras och hemort.');
     if(req.body.rebuildSquad!==true){
      before={race:c.race,hometown:c.hometown};after={race,hometown,rebuildSquad:false};await tx.update(clubs).set({race,hometown}).where(eq(clubs.id,c.id));
     }else{
     const former=await tx.select().from(players).where(eq(players.clubId,c.id)).for('update');
     await tx.update(players).set({clubId:null}).where(eq(players.clubId,c.id));
     const [currentWorld]=await tx.select().from(worldState);
     const rows=generateNewClubSquad(race as any,c.id,hometown,currentWorld?.season||1).map((p:any)=>{const {id,positionRatingsWithForm,positionRatingsWithoutForm,...row}=p;return {...row,clubId:c.id};});
     const squad=await tx.insert(players).values(rows).returning(),lineup=botLineup(squad);
     await tx.update(clubs).set({race,hometown,lineup}).where(eq(clubs.id,c.id));
     before={race:c.race,hometown:c.hometown,squadSize:former.length};after={race,hometown,rebuildSquad:true,squadSize:squad.length,newPlayers:squad.map((p:any)=>p.name)};
     }
    }
    await teamNews(tx,c.id,requestId,'Spelledningen har gjort en justering',reason);
   }else if(action==='account-ban'||action==='account-unban'){
    const account=(await records('account',tx)).find(a=>a.userId===target);if(!account)throw Error('Kontot saknas.');
    if(target===req.arenaUser.userId||(await record('admin-role-'+target,tx))?.enabled)throw Error('Administratörskonton kan inte stängas av här.');
    before={banned:!!(await record('moderation-account-'+target,tx))?.banned};after={userId:target,banned:action==='account-ban',reason};await put('moderation-account','moderation-account-'+target,after,tx);
    if(after.banned)for(const session of (await records('session',tx)).filter(s=>s.userId===target))await put('session',session.id,{expires:0},tx);
   }else if(['forum-hide','forum-restore','forum-lock','forum-unlock'].includes(action)){
    const p=await lockedRecord(String(target),'forum',tx);before=p;after={...p};
    if(action==='forum-hide'){if(p.removed)throw Error('Inlägget är redan borttaget.');await put('moderation-backup','moderation-backup-'+p.id,{post:p},tx);after={...p,text:'Inlägget har tagits bort av spelledningen.',title:p.threadId?p.title:'Borttagen tråd',removed:true,locked:!p.threadId||p.locked};}
    if(action==='forum-restore'){const saved=await record('moderation-backup-'+p.id,tx);if(!p.removed||!saved)throw Error('Ingen borttagen version finns.');after={...saved.post,id:p.id,removed:false};}
    if(action==='forum-lock'||action==='forum-unlock'){if(p.threadId)throw Error('Välj trådens första inlägg.');if(p.removed)throw Error('Återställ tråden först.');after.locked=action==='forum-lock';}
    await put('forum',p.id,after,tx);
   }else if(action==='lexicon-save'||action==='lexicon-reset'||action==='lexicon-create'){
    const requested=boundedText(target,1,120).normalize('NFC');if(/[\r\n\u0000-\u001f]/.test(requested))throw Error('Ogiltig rubrik.');
    const saved=(await records('lexicon-content',tx)).find(e=>e.title.toLocaleLowerCase('sv')===requested.toLocaleLowerCase('sv'));
    const original=lexiconEntry(requested),entry=original||saved;
    if(action==='lexicon-create'&&entry)throw Error('Ett kapitel med den rubriken finns redan.');
    if(action!=='lexicon-create'&&!entry)throw Error('Uppslagsordet saknas.');
    const title=entry?.title||requested;before=saved||null;
    const body=action!=='lexicon-reset'?boundedText(req.body.body,1,30000):'';parseLexiconText(body);
    after={title,custom:!original,body,notice:boundedText(req.body.notice||'',0,2000),active:action!=='lexicon-reset',updatedAt:new Date().toISOString(),updatedBy:req.arenaUser.name};
    await put('lexicon-content','lexicon-'+title,after,tx);await put('content-version','content-version-'+requestId,{target:title,section:'lexicon',before,after,date:after.updatedAt,actor:req.arenaUser.name},tx);
   }else if(action==='site-text-save'||action==='site-text-reset'){
    if(!Object.hasOwn(SITE_COPY,String(target)))throw Error('Textavsnittet saknas.');
    before=await record('site-text-'+target,tx)||null;
    after={key:String(target),body:action==='site-text-save'?boundedText(req.body.body,1,10000):SITE_COPY[String(target)],active:action==='site-text-save',updatedAt:new Date().toISOString(),updatedBy:req.arenaUser.name};
    await put('site-text','site-text-'+target,after,tx);
    await put('content-version','content-version-'+requestId,{target,action,body:after.body,active:after.active,date:after.updatedAt,actor:req.arenaUser.name,reason},tx);
   }else if(action==='content-save'||action==='content-reset'){
    if(!/^(guide|rules)-\d+$/.test(String(target)))throw Error('Textavsnittet saknas.');
    const current=await record('content-'+target,tx);before=current||null;
    if(action==='content-save'){
     const title=boundedText(req.body.title,2,120),body=boundedText(req.body.body,1,30000);
     after={section:String(target).split('-')[0],index:Number(String(target).split('-')[1]),title,body,active:true,updatedAt:new Date().toISOString(),updatedBy:req.arenaUser.name};
    }else after={...(current||{}),active:false,updatedAt:new Date().toISOString(),updatedBy:req.arenaUser.name};
    await put('content-page','content-'+target,after,tx);
    await put('content-version','content-version-'+requestId,{target,action,title:after.title,body:after.body,active:after.active,date:after.updatedAt,actor:req.arenaUser.name,reason},tx);
   }else if(action==='chat-hide'){
    const [p]=await tx.select().from(shoutboxMessages).where(eq(shoutboxMessages.id,Number(target))).for('update');if(!p)throw Error('Meddelandet saknas.');before=p;after={content:'Meddelandet har tagits bort av spelledningen.'};await tx.update(shoutboxMessages).set(after).where(eq(shoutboxMessages.id,p.id));
   }else if(action==='auction-cancel'||action==='auction-edit'){
    const kind=req.body.kind;if(!['auction','artifact-auction'].includes(kind))throw Error('Välj auktionstyp.');
    // Player settlement takes this advisory lock; artifact bids and settlement lock the same row.
    if(kind==='auction')await tx.execute(sql`SELECT pg_advisory_xact_lock(719084)`);
    const a=await lockedRecord(String(target),kind,tx);if(a.closed||+new Date(a.endsAt)<=Date.now())throw Error('Auktionen är avslutad eller håller på att avslutas.');before=a;after={...a};
    if(action==='auction-cancel'){
     after.closed=true;after.cancelled=true;
     if(a.bidderId&&!a.unreserved){await tx.update(clubs).set({gold:sql`${clubs.gold}+${a.price}`}).where(eq(clubs.id,a.bidderId));await put('ledger','refund-'+requestId,{clubId:a.bidderId,amount:a.price,category:'Återbetalat reserverat bud',date:new Date().toISOString()},tx);}
     if(kind==='artifact-auction'){const item=await lockedRecord(a.itemId,'artifact-item',tx);await put('artifact-item',item.id,{...item,listed:false},tx);}
    }else{
     const price=Number(req.body.price),endsAt=+new Date(req.body.endsAt);
     if(!Number.isSafeInteger(price)||price<1||price>100000000)throw Error('Ogiltigt utgångspris.');
     if(a.bidderId&&price!==a.price)throw Error('Priset kan inte ändras när bud finns. Avbryt auktionen vid felaktig budgivning.');
     if(!Number.isFinite(endsAt)||endsAt<Date.now()+600000||endsAt>Date.now()+30*86400000)throw Error('Sluttiden ska ligga mellan tio minuter och 30 dagar framåt.');
     after.price=price;after.endsAt=new Date(endsAt).toISOString();
    }
    await put(kind,a.id,after,tx);
    for(const clubId of new Set([a.sellerId,a.bidderId].filter(Boolean)))await teamNews(tx,String(clubId),requestId,'Spelledningen har ändrat en auktion',reason,a.playerId?{kind:'player',id:a.playerId}:undefined);
   }else throw Error('Okänd administrationsåtgärd.');
   await put('admin-audit',auditId,{actor:req.arenaUser.userId,actorName:req.arenaUser.name,action,target,reason,before,after,date:new Date().toISOString()},tx);return {success:true};
  });if(req.body.action==='venue-save')await refreshVenueEdits();res.json(result);
 }catch(e:any){res.status(400).json({error:e.message})}});
}
