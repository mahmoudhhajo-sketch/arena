import {randomUUID} from 'node:crypto';
import {ARTIFACTS} from '../constants/market';
import {potentialDescription} from '../engine/trainingPotential';
import {trainingPotential} from '../engine/calendar';
import {weeklyMagicThresholds} from './magicPrices';
import {magicProgress,earnedMagicLevel,regenerateMana} from '../engine/magicEconomy';
import {Express} from 'express';import {db} from '../db';import {clubs,players,worldState,gameRecords} from '../db/schema';import {eq} from 'drizzle-orm';import {record,put,records} from './records';import {spellFixtureError,SPELLS,activeSpells,spellAvailableToRace,TEMPORARY_FORGE_ITEMS,hasDragonBlood} from '../constants/spells';
async function hasStaff(id:string,tx:any=db){return (await records('artifact-item',tx)).some(i=>i.clubId===id&&i.artifactId==='moon-staff'&&!i.listed&&i.expiresAt&&+new Date(i.expiresAt)>Date.now())}
export function registerMagic(app:Express){
 const route=(m:'get'|'post',path:string,fn:(r:any)=>Promise<any>)=>app[m](path,async(req,res)=>{try{res.json(await fn(req))}catch(e:any){res.status(400).json({error:e.message})}});
 route('get','/api/magic-state/:clubId',async req=>db.transaction(async(tx:any)=>{
 const [club]=await tx.select().from(clubs).where(eq(clubs.id,req.params.clubId)).for('update');if(!club)throw Error('Laget saknas');
 const thresholds=await weeklyMagicThresholds(club.id,tx),{weeks:premiumWeeks,graceUntil}=magicProgress(await record('magic-progress-'+club.id,tx),club.magicInvestment,thresholds.level3,Date.now());
 const level=earnedMagicLevel(club.magicInvestment,thresholds,premiumWeeks),state=regenerateMana(await record('mana-'+club.id,tx),club.magicInvestment,level,thresholds.reference);
 await put('mana','mana-'+club.id,state,tx);
 const staff=await hasStaff(club.id,tx),[world]=await tx.select().from(worldState),squad=await tx.select().from(players).where(eq(players.clubId,club.id));
 const antimagicUsed=!!await record('antimagic-used-'+club.id+'-'+world.season,tx);
 const usedSpells=(await records('season-spell',tx)).filter(s=>s.clubId===club.id&&s.season===world.season).map(s=>s.spellId||'antimagic');
 const potentials=new Map((await records('training-potential',tx)).map(s=>[s.playerId,s.value]));const revealed=new Set((await records('potential-revealed',tx)).filter(s=>s.clubId===club.id).map(s=>s.playerId));const potentialStart=await record('training-potential-start',tx);
 const prepared=(await records('match-weather',tx)).filter(s=>s.clubId===club.id).map(s=>({fixtureId:s.fixtureId,spellId:s.spellId}));return {prepared,usedSpells,mana:state.mana,antimagicUsed,level,thresholds,premiumWeeks,graceUntil,staff,spells:SPELLS.filter(s=>spellAvailableToRace(s,club.race,staff)),players:squad.filter((p:any)=>!p.isDeceased).map((p:any)=>({id:p.id,name:p.name,shirtNumber:p.shirtNumber,race:p.race,dragonBlood:hasDragonBlood(p.artifacts),potential:revealed.has(p.id)?potentials.get(p.id)??trainingPotential(p.id,potentialStart?.lastExistingId??Number.MAX_SAFE_INTEGER,potentialStart?.nineLevelStart??Number.MAX_SAFE_INTEGER):null,effects:activeSpells(p.artifacts as string[]).map(s=>s.name)}))};
 }));
 route('post','/api/magic-cast/:clubId',async req=>db.transaction(async(tx:any)=>{
  const [club]=await tx.select().from(clubs).where(eq(clubs.id,req.params.clubId)).for('update');
  if(!club||club.isBot||(req.arenaUser&&club.userId!==req.arenaUser.userId))throw Error('Laget tillhör inte dig.');
  const thresholds=await weeklyMagicThresholds(club.id,tx),{weeks}=magicProgress(await record('magic-progress-'+club.id,tx),club.magicInvestment,thresholds.level3,Date.now());
  const level=earnedMagicLevel(club.magicInvestment,thresholds,weeks),state=regenerateMana(await record('mana-'+club.id,tx),club.magicInvestment,level,thresholds.reference);
  const spell=SPELLS.find(s=>s.id===req.body.spellId);if(!spell)throw Error('Besvärjelsen saknas.');
  if(spell.level>level)throw Error('Besvärjelsen kräver maginivå '+spell.level+'.');
  if(!spellAvailableToRace(spell,club.race,await hasStaff(club.id,tx)))throw Error('Besvärjelsen kräver en aktiv Sae Isums stav.');
  if(state.mana<spell.mana)throw Error('För lite mana.');
  const [world]=await tx.select().from(worldState),season=world?.season||1;
  const limitId=spell.id==='antimagic'?'antimagic-used-'+club.id+'-'+season:'season-spell-'+spell.id+'-'+club.id+'-'+season;
  if(spell.seasonLimit&&(await record(limitId,tx)||spell.id==='brew-dragon-blood'&&await record('crafted-dragon-'+club.id+'-'+season,tx)))throw Error('Besvärjelsen har redan använts denna säsong.');
  const now=new Date(),castId='spell-cast-'+randomUUID();let message=spell.name+' är förberedd för den valda matchen.';
  if(spell.craft){
   if(!ARTIFACTS.some(a=>a.id===spell.craft))throw Error('Artefakten saknas.');
   await put('artifact-item','crafted-'+randomUUID(),{artifactId:spell.craft,clubId:club.id,playerId:null,listed:false,acquiredAt:now.toISOString()},tx);
   message=spell.name+' har framställts och finns i förrådet.';
  }else if(spell.instant==='loan'){
   if(await record('loan-charm-'+club.id,tx))throw Error('Laget har redan en förberedelse för nästa lån.');
   await put('loan-charm','loan-charm-'+club.id,{clubId:club.id,discount:.15},tx);message='Nästa låns räntedel blir lägre.';
  }else{
   let fixture:any,storedFriendly=false;
   if(!spell.instant){const [stored]=await tx.select().from(gameRecords).where(eq(gameRecords.id,String(req.body.fixtureId)));storedFriendly=stored?.kind==='friendly-fixture';fixture=stored?{id:stored.id,...stored.payload as any}:null;if(!fixture||!['fixture','friendly-fixture','cup-fixture'].includes(stored.kind)||![fixture.homeId,fixture.awayId].includes(club.id)||fixture.played||!Number.isFinite(+new Date(fixture.date))||Date.now()>=+new Date(fixture.date))throw Error('Välj en kommande match som ditt lag deltar i.');}
   if(fixture){
    const reason=spellFixtureError(spell.id,club.id,{...fixture,friendly:fixture.friendly||storedFriendly});
    if(reason)throw Error(reason);
   }
   if(spell.matchEffect){
    const key=spell.id==='antimagic'?'ward-'+fixture.id:'match-magic-'+fixture.id+'-'+club.id+'-'+spell.id;
    if(await record(key,tx))throw Error('Besvärjelsen är redan förberedd för matchen.');
    await put('match-weather',key,{fixtureId:fixture.id,clubId:club.id,spellId:spell.id,effect:spell.matchEffect,date:now.toISOString()},tx);
   }else{
    const [p]=await tx.select().from(players).where(eq(players.id,Number(req.body.playerId))).for('update');
    if(!p||p.clubId!==club.id||p.isDeceased||p.isMercenary)throw Error('Välj en egen levande spelare.');
    if(spell.targetRace&&p.race!==spell.targetRace)throw Error('Besvärjelsen kräver en spelare av rätt ras.');
    if(spell.instant){
     const start=await record('training-potential-start',tx),base=trainingPotential(p.id,start?.lastExistingId??Number.MAX_SAFE_INTEGER,start?.nineLevelStart??Number.MAX_SAFE_INTEGER),saved=await record('training-potential-'+p.id,tx),potential=saved?.value??base;
     if(spell.instant==='heal'){if(p.currentInjury<=0)throw Error('Spelaren är inte skadad.');await tx.update(players).set({currentInjury:Math.max(0,p.currentInjury-1)}).where(eq(players.id,p.id));message=p.name+' har läkt ett aktuellt skadekors.';}
     if(spell.instant==='repair'){if(p.totalInjury<=0)throw Error('Spelaren har inget bestående slitage.');await tx.update(players).set({totalInjury:Math.max(0,Math.round((p.totalInjury-.2)*1000)/1000)}).where(eq(players.id,p.id));message=p.name+' känner att det gamla slitaget lindras.';}
     if(spell.instant==='potential'){if(potential>=1.2)throw Error('Spelaren har nått sin maxpotential. Det går inte att höja värdet mer.');await put('training-potential','training-potential-'+p.id,{playerId:p.id,value:Math.min(1.2,Math.round(potential*1.05*1000000)/1000000)},tx);message=p.name+' har förbättrat sin träningspotential.';}
     if(spell.instant==='reveal'){await put('potential-revealed','potential-revealed-'+club.id+'-'+p.id,{clubId:club.id,playerId:p.id},tx);message=p.name+': '+potentialDescription(potential);}
    }else{
     if(activeSpells(p.artifacts as string[]).some(s=>s.id===spell.id))throw Error('Besvärjelsen finns redan på spelaren.');
     if(spell.id==='aura'&&hasDragonBlood(p.artifacts as string[]))throw Error('Aura kan inte kombineras med drakblod.');
     const gear=spell.temporaryGear?String(req.body.gearId):'';
     if(spell.temporaryGear&&gear==='speed-boots'&&p.artifacts.includes('seven-mile-boots'))throw Error('Spelaren bär redan sjumilastövlar.');
     if(spell.temporaryGear&&!TEMPORARY_FORGE_ITEMS.includes(gear as any))throw Error('Välj vilken utrustning Smidesglöd ska efterlikna.');
     await tx.update(players).set({artifacts:[...p.artifacts,'magic:'+spell.id+':'+(spell.matches||1)+':'+fixture.id+(gear?':'+gear:'')]}).where(eq(players.id,p.id));
    }
   }
  }
  if(spell.seasonLimit)await put('season-spell',limitId,{clubId:club.id,spellId:spell.id,season,date:now.toISOString()},tx);
  await put('spell-cast',castId,{clubId:club.id,playerId:Number(req.body.playerId)||null,spellId:spell.id,fixtureId:!spell.instant&&!spell.craft?req.body.fixtureId:null,date:now.toISOString()},tx);
  await put('mana','mana-'+club.id,{...state,mana:state.mana-spell.mana},tx);return {success:true,message};
 }));
 route('post','/api/magic/:clubId',async req=>db.transaction(async(tx:any)=>{const [c]=await tx.select().from(clubs).where(eq(clubs.id,req.params.clubId)).for('update');const cost=Number(req.body.cost);if(!c||c.isBot||!Number.isInteger(cost)||cost<0||cost>100000)throw Error('Ange 0–100 000 guld.');const activation=0;if(activation>0&&c.gold<activation)throw Error('För lite guld för att höja satsningen.');if(activation)await put('ledger','magic-activation-'+c.id+'-'+Date.now(),{clubId:c.id,category:'Magisatsning – aktivering',amount:-activation,date:new Date().toISOString()},tx);const thresholds=await weeklyMagicThresholds(c.id,tx),now=Date.now();
 const progress=magicProgress(await record('magic-progress-'+c.id,tx),cost,thresholds.level3,now,'change');
 await put('magic-progress','magic-progress-'+c.id,progress,tx);
 await put('mana','mana-'+c.id,regenerateMana(await record('mana-'+c.id,tx),cost,earnedMagicLevel(cost,thresholds,progress.weeks),thresholds.reference,now),tx);
 await tx.update(clubs).set({magicInvestment:cost,gold:c.gold-activation}).where(eq(clubs.id,c.id));return {success:true};}));
}
