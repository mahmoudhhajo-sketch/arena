import {dailyUpdates} from './calendar';
export function magicThresholds(clubId:string,teams:Array<{id:string;magicInvestment:number}>){const others=teams.filter(c=>c.id!==clubId&&c.magicInvestment>0);const reference=others.length?others.reduce((n,c)=>n+c.magicInvestment,0)/others.length:1000;return {reference:Math.round(reference),level2:Math.ceil(reference*1.25/10)*10,level3:Math.ceil(reference*1.5/10)*10,contributors:others.length};}
export function earnedMagicLevel(budget:number,thresholds:{level2:number;level3:number},weeks:number){return budget<=0?0:budget>=thresholds.level3&&weeks>=6?3:budget>=thresholds.level2?2:1}


type Progress = {weeks?:number; graceUntil?:number|null; lastPayment?:string};
export function magicProgress(p:Progress|null|undefined,budget:number,minimum:number,at:number,action:'daily'|'change'|'paid'|'unpaid'='daily'){
 let weeks=p?.weeks||0, graceUntil=p?.graceUntil??null;
 const qualifies=budget>=minimum;
 if(graceUntil!==null && at>=graceUntil){
   weeks=0;
   graceUntil=null;
 }
 if(weeks>=6){
   graceUntil=qualifies?null:graceUntil??at+7*86400000;
 }
 if(action==='paid' && qualifies) weeks++;
 else if(graceUntil===null && (action==='unpaid'||(!qualifies && action!=='daily'))) weeks=0;
 return {...p,weeks,graceUntil};
}

export function manaPlan(budget:number,level:number,reference:number,now=Date.now()){
 const ratio=Math.max(0,budget)/Math.max(1,reference);
 const effective=ratio<=2?ratio:2+0.25*Math.log1p(ratio-2);
 const dailyGain=level<=0||budget<=0?0:[0,6,9,12][level]*effective;
 return {dailyGain:dailyGain*manaGrowthFactor(now)};
}

// Existing balances and income earned before this instant are preserved.
export const MANA_GROWTH_CHANGE_AT=Date.parse('2026-11-25T16:52:22.947Z');
export const MANA_GROWTH_120_AT=Date.parse('2026-12-06T04:04:21.550Z');
export const manaGrowthFactor=(at:number)=>at>=MANA_GROWTH_120_AT?.75:at>=MANA_GROWTH_CHANGE_AT?.5:1;
export function accrueMana(state:any,now=Date.now()){
 const previous=state?.version===2?state:null;
 const at=Math.max(now,Number(previous?.at||0));
 const baseGain=Number(previous?.dailyGain||0)/(previous?.growthRevision===120?manaGrowthFactor(Number(previous.at)):previous?.growthRevision===94&&Number(previous.at)>=MANA_GROWTH_CHANGE_AT?.5:1);
 const income=previous?dailyUpdates(new Date(previous.at),new Date(at)).reduce((sum,date)=>sum+baseGain*manaGrowthFactor(+date),0):0;
 return {...state,mana:Math.max(0,Number(state?.mana||0))+income,at,dailyGain:baseGain*manaGrowthFactor(at),version:2,growthRevision:120};
}

export function regenerateMana(state:any,budget:number,level:number,reference:number,now=Date.now()){
 const accrued=accrueMana(state,now);
 return {...accrued,...manaPlan(budget,level,reference,accrued.at),cooldowns:{}};
}
