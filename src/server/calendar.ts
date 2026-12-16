import {correctAermirLegend92} from './legendNameCorrection92';
import {initializeManaStoneLifetimes} from './manaStoneLifetime';
import {manaStoneIncome} from '../engine/manaArtifacts';
import {arenaTrainingFactor} from '../engine/arenaFacilities';
import {deliverLaboratory} from './arenaFacilities';
import {expireCoaches} from './coachContracts';
import {weeklyMagicThresholds,refreshMagicPrices} from './magicPrices';
import {magicProgress,earnedMagicLevel,regenerateMana} from '../engine/magicEconomy';
import {db} from '../db';
import {clubs,players,worldState} from '../db/schema';
import {eq,sql} from 'drizzle-orm';
import {records,record,put} from './records';
import {dailyUpdates,healingProgress,weeklyPositionTraining,trainingStepGains,trainingScaleAt,trainingPotential} from '../engine/calendar';
import {PLACES} from '../constants/geography';
import {ATTRIBUTE_NAMES_SV,QUALITATIVE_ATTRIBUTE_LABELS} from '../constants/attributes';
import {teamNews} from './newsStatistics';

export async function advanceCalendar(until:Date){
 await correctAermirLegend92();
 await db.transaction((tx:any)=>initializeManaStoneLifetimes(tx,until));
 const clock=await record('calendar-clock');
 // Installing this feature never retroactively charges the user's existing club.
 if(!clock){await put('system','calendar-clock',{last:until.toISOString()});return;}
 for(const at of dailyUpdates(new Date(clock.last),until)){
  await db.transaction(async(tx:any)=>{
   const latest=await record('calendar-clock',tx);if(new Date(latest.last)>=at)return;
   await expireCoaches(at,tx);
   const potentialStart=await record('training-potential-start',tx);const magicPotentials=new Map((await records('training-potential',tx)).map(r=>[r.playerId,r.value]));
   const all=await tx.select().from(clubs),squad=await tx.select().from(players);
   const managed=all.filter((c:any)=>!c.isBot),average=managed.reduce((sum:number,c:any)=>sum+c.doctorInvestment,0)/Math.max(1,managed.length);
   const recovery=new Map((await records('recovery',tx)).map(r=>[r.playerId,r]));
   const trainingCarry=new Map((await records('training-remainder',tx)).map(r=>[r.playerId,r.remainders]));
   const participation=new Map((await records('participation',tx)).map(r=>[r.playerId,r]));
   const sunday=at.getUTCDay()===0,monday=at.getUTCDay()===1,weekStart=at.getTime()-7*86400000;
   const trainingReports=new Map<string,string[]>();
   if(sunday)await refreshMagicPrices(all,at,tx);
   const byClub=new Map(all.map((c:any)=>[c.id,c]));
   for(const p of squad){
    if(p.isDeceased||p.createdAt>at)continue;
    const c:any=byClub.get(p.clubId),update:any={};
    if(p.currentInjury>0){
     const credit=(recovery.get(p.id)?.credit||0)+healingProgress(c?.doctorInvestment||0,average);
     const healed=credit>=1-1e-8?1:0;
     update.currentInjury=Math.max(0,p.currentInjury-healed);
     await put('recovery','recovery-'+p.id,{playerId:p.id,credit:update.currentInjury?credit-healed:0},tx);
    }
    if(sunday&&c&&!p.isMercenary){
     const dates=(participation.get(p.id)?.dates||[]).filter((d:string)=>+new Date(d)>weekStart&&+new Date(d)<=+at);
     const appearances=participation.get(p.id)?.appearances||[];
     const trained=weeklyPositionTraining(p.attributes,c.trainingPoints,appearances,+at,weekStart,trainingCarry.get(p.id)||{},arenaTrainingFactor(c.arena)*trainingScaleAt(at)*(magicPotentials.get(p.id)??trainingPotential(p.id,potentialStart?.lastExistingId??Number.MAX_SAFE_INTEGER,potentialStart?.nineLevelStart??Number.MAX_SAFE_INTEGER)));
     update.attributes=trained.attributes;
     await put('training-remainder','training-remainder-'+p.id,{playerId:p.id,remainders:trained.remainders},tx);
     if(p.artifacts?.includes('seven-mile-boots')&&c.trainingPoints.kondition===0)update.attributes.kondition=p.attributes.kondition;
     const gains=trainingStepGains(p.attributes,update.attributes);
     await put('training-gain','gain-'+p.id,{playerId:p.id,clubId:p.clubId,date:at.toISOString(),attributes:gains,before:p.attributes,after:update.attributes},tx);
     for(const key of gains){const from=Math.min(16,Math.round(p.attributes[key])),to=Math.min(16,Math.round(update.attributes[key]));if(from!==to){const rows=trainingReports.get(p.clubId)||[];rows.push(`${p.name}: ${ATTRIBUTE_NAMES_SV[key]} ${QUALITATIVE_ATTRIBUTE_LABELS[from]} → ${QUALITATIVE_ATTRIBUTE_LABELS[to]}`);trainingReports.set(p.clubId,rows)}}
     // Match participation and performance now adjust form immediately after
     // each match. Inactive players settle toward ordinary form, never endlessly down.
     update.form=Math.min(16,Math.max(0,p.form+(dates.length===0?Math.sign(9-p.form):0)));
     await put('participation','participation-'+p.id,{playerId:p.id,dates:[],appearances:[]},tx);
    }
    if(Object.keys(update).length)await tx.update(players).set(update).where(eq(players.id,p.id));
   }
   if(monday){
    const scouts=new Map((await records('scout',tx)).map(s=>[s.clubId,s]));
    for(const c of all){
     if(c.createdAt>at)continue;
     const billing=await record('magic-billing-'+c.id,tx),magicCost=Math.round(Number(billing?.accrued||0));
     const costs:Array<[string,number]>=[['Spelarlöner',squad.filter((p:any)=>p.clubId===c.id&&!p.isDeceased&&!p.isMercenary&&p.createdAt<=at).reduce((s:number,p:any)=>s+p.wage,0)],['Tränare',c.coach?.wage||0],['Läkare',c.doctorInvestment],['Talangscout',scouts.get(c.id)?.hired?3000:0],['Arenadrift',c.arena?.weeklyRent||0],['Magi',magicCost]];
     const total=costs.reduce((s,[,v])=>s+v,0),thresholds=await weeklyMagicThresholds(c.id,tx),progress=await record('magic-progress-'+c.id,tx),qualified=c.magicInvestment>=thresholds.level3&&c.gold>=total;
     // A deployment immediately after the old Sunday debit may move the same
     // bill to Monday. Do not count that paid premium week twice.
     const alreadyCounted=progress?.lastPayment&&+at-+new Date(progress.lastPayment)<2*86400000;
     await put('magic-progress','magic-progress-'+c.id,{...magicProgress(progress,c.magicInvestment,thresholds.level3,+at,alreadyCounted?'daily':qualified?'paid':'unpaid'),lastPayment:at.toISOString(),premium:thresholds.level3,paid:c.magicInvestment},tx);
     await tx.update(clubs).set({gold:sql`${clubs.gold}-${total}`}).where(eq(clubs.id,c.id));
     for(const [category,amount] of costs)if(amount)await put('ledger','week-'+at.toISOString()+'-'+c.id+'-'+category,{clubId:c.id,category,amount:-amount,date:at.toISOString()},tx);
     await put('magic-billing','magic-billing-'+c.id,{clubId:c.id,accrued:0,updatedAt:at.toISOString(),lastPaid:magicCost},tx);
    }
   }
   // Credit mana and remember the daily share of the budget that produced it.
   // A later budget change therefore cannot erase an already earned charge.
   const manaArtifacts=await records('artifact-item',tx);
   for(const snapshot of all){
    const [c]=await tx.select().from(clubs).where(eq(clubs.id,snapshot.id)).for('update');
    if(c.createdAt>at)continue;
    const thresholds=await weeklyMagicThresholds(c.id,tx),saved=await record('magic-progress-'+c.id,tx);
    const progress=magicProgress(saved,c.magicInvestment,thresholds.level3,+at);
    if((saved?.graceUntil??null)!==progress.graceUntil)await put('magic-progress','magic-progress-'+c.id,progress,tx);
    const state=regenerateMana(await record('mana-'+c.id,tx),c.magicInvestment,earnedMagicLevel(c.magicInvestment,thresholds,progress?.weeks||0),thresholds.reference,+at);
    state.mana+=manaStoneIncome(manaArtifacts,c.id,+at);
    await put('mana','mana-'+c.id,state,tx);
    const prior=await record('magic-billing-'+c.id,tx),accrued=Number(prior?.accrued||0)+Number(c.magicInvestment||0)/7;
    await put('magic-billing','magic-billing-'+c.id,{clubId:c.id,accrued,updatedAt:at.toISOString()},tx);
   }
   if(sunday){
    for(const c of all){
     if(c.createdAt>at)continue;
     await deliverLaboratory(c,at,tx);
     if(!c.isBot){const changes=trainingReports.get(c.id)||[];await teamNews(tx,c.id,'training-'+at.toISOString(),'Veckans träning är genomförd',changes.length?'Följande synliga egenskapsnivåer ökade:\n\n'+changes.join('\n'):'Träningen är genomförd. Ingen spelare passerade en ny synlig egenskapsnivå denna vecka.');}
    }
   }
   // Recover one potential point every seven full days since the last scout visit/recovery.
   for(const p of await records('potential',tx)){
    const place=PLACES.find(x=>'potential-'+x.id===p.id),recoveryDays=(place as any)?.capital?5:7;
    if(place&&+at-+new Date(p.date)>=recoveryDays*86400000)await put('potential',p.id,{...p,value:Math.min(20,p.value+1),date:at.toISOString()},tx);
   }
   await tx.update(worldState).set({day:sql`${worldState.day}+1`,updatedAt:at});
   await put('system','calendar-clock',{last:at.toISOString()},tx);
  });
 }
}
