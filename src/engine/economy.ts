import {dailyUpdates} from './calendar';
// Home demand is bounded by the club's support, never by the number of rented seats.
export function attendanceDemand(home:any,away:any,ticket:number,variation=.5){
 const tier=home.division==='Kejsarserien'?0:Number(home.division?.match(/Division (\d)/)?.[1]||3);
 const base=[62000,41000,29000,20000,15000,11500][Math.min(5,tier)];
 const merit=1+.08*(1-Math.exp(-Math.max(0,home.merit||0)/15));
 const form=1+Math.max(-.03,Math.min(.03,((home.recentForm??.5)-.5)*.06));
 const history=1+Math.min(.04,(home.wins+home.draws+home.losses||0)*.0015);
 const visiting=1.05+.02*(1-Math.exp(-Math.max(0,away.merit||0)/15));
 const derby=home.hometown&&away.hometown&&home.hometown===away.hometown?1.13:1;
 return Math.round(base*(tier>=1&&tier<=3?1.1:1)*merit*form*history*visiting*derby*Math.exp(-.13*(Math.max(0,ticket)-3))*(.94+variation*.12));
}
export function arenaConfidence(toughness:number,glory:number,dread:number,homeFans:number,isHome:boolean){
 const courage=isHome?.10*(1-Math.exp(-Math.max(0,glory)/20)):0;
 const fear=isHome?0:.24*(1-Math.exp(-Math.max(0,dread)/(8+Math.max(0,toughness)*2)));
 const support=isHome?.08*(1-Math.exp(-Math.max(0,homeFans)/35000)):0;
 return {courage,fear,support,multiplier:1+courage+support-fear};
}
export function acquisitionMorale(events:{date:string;penalty:number;bonus?:number}[],now=Date.now()){
 const changes=events.filter(e=>Number.isFinite(+new Date(e.date))&&+new Date(e.date)<=now).sort((a,b)=>+new Date(a.date)-+new Date(b.date));
 let morale=100,at=changes.length?+new Date(changes[0].date):now;
 const recover=(until:number)=>{morale=Math.min(100,morale+2*dailyUpdates(new Date(at),new Date(until)).filter(d=>d.getUTCDay()===0).length);at=until;};
 for(const e of changes){recover(+new Date(e.date));morale=Math.min(100,Math.max(0,morale-Math.max(0,e.penalty)+Math.max(0,e.bonus||0)));}
 recover(now);return morale;
}
// Morale is deliberately the lightest broad match factor: the complete range
// changes effective abilities by five percent, while ordinary weekly movement
// produces a much smaller adjustment.
export function moraleFactor(morale=100){return .95+.05*Math.max(0,Math.min(100,morale))/100;}

// A club always accepts players of its founding race. If another people has
// become a strict majority of the current squad, that race is established in
// the dressing room as well and no longer causes an integration penalty.
export function acquisitionMoralePenalty(clubRace:string,newRace:string,squad:{race:string;isDeceased?:boolean}[]){
 if(newRace===clubRace)return 1;
 const living=squad.filter(player=>!player.isDeceased),count=living.filter(player=>player.race===newRace).length;
 return living.length>0&&count>living.length/2?1:6;
}
