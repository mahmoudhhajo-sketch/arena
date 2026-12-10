import {CupEntry,CUP_MATCH_COUNTS,CUP_NAME,divisionTier} from '../constants/cup';
export function shuffleCup<T>(items:T[],random:()=>number){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function seedCup(teams:any[],random:()=>number){
 if(teams.length!==400||new Set(teams.map(t=>t.id)).size!==400)throw Error('Kejsarcupen kräver exakt 400 unika lag.');
 const entrants:CupEntry[]=teams.map(t=>({id:t.id,name:t.name,division:t.division,tier:divisionTier(t.division),merit:Number(t.merit)||0,isBot:!!t.isBot}));
 for(const [tier,count]of [[0,10],[1,30],[2,90],[3,270]])if(entrants.filter(t=>t.tier===tier).length!==count)throw Error('Fel antal lag på divisionsnivå '+tier);
 const division2=shuffleCup(entrants.filter(t=>t.tier===2),random).sort((a,b)=>Number(a.isBot)-Number(b.isBot)||b.merit-a.merit);
 return {entrants,directIds:[...entrants.filter(t=>t.tier<2),...division2.slice(0,72)].map(t=>t.id),qualifyingIds:[...entrants.filter(t=>t.tier===3),...division2.slice(72)].map(t=>t.id)};
}
export function cupHome(a:CupEntry,b:CupEntry,random:()=>number){return a.tier!==b.tier?(a.tier>b.tier?a:b):a.merit!==b.merit?(a.merit<b.merit?a:b):random()<.5?a:b;}
export function drawCupRound(season:number,round:number,ids:string[],entries:CupEntry[],date:string,random:()=>number,fixedBracket=false){
 if(ids.length!==CUP_MATCH_COUNTS[round-1]*2||new Set(ids).size!==ids.length)throw Error('Ogiltigt deltagarantal i cupomgång '+round);
 const byId=new Map(entries.map(t=>[t.id,t]));
 const entrants=shuffleCup(ids,random).map(id=>{const entry=byId.get(id);if(!entry)throw Error('Cuplag saknas i seedningen');return entry;});
 const managers=entrants.filter(t=>!t.isBot),bots=entrants.filter(t=>t.isBot),pairs:CupEntry[][]=[];
 const mixed=Math.min(managers.length,bots.length);
 for(let i=0;i<mixed;i++)pairs.push([managers[i],bots[i]]);
 const rest=[...managers.slice(mixed),...bots.slice(mixed)];
 for(let i=0;i<rest.length;i+=2)pairs.push([rest[i],rest[i+1]]);
 const shuffled=fixedBracket?ids:shuffleCup(pairs,random).flat().map(t=>t.id),fixtures:any[]=[];
 for(let i=0;i<shuffled.length;i+=2){const a=byId.get(shuffled[i]),b=byId.get(shuffled[i+1]);if(!a||!b)throw Error('Cuplag saknas i seedningen');const home=round>=8?(random()<.5?a:b):cupHome(a,b,random),away=home===a?b:a;
 fixtures.push({id:`cup-${season}-${round}-${i/2+1}`,cup:true,competition:'cup',division:CUP_NAME,season,round,date,homeId:home.id,awayId:away.id,neutral:round>=8,played:false});}
 return fixtures;
}
export function cupDecision(report:any,random:()=>number){
 const h=report.finalScore.home,a=report.finalScore.away,raw=report.periodScores.reduce((s:any,p:any)=>({home:s.home+p.homeRawPoints,away:s.away+p.awayRawPoints}),{home:0,away:0});
 const side:'home'|'away'=h!==a?(h>a?'home':'away'):raw.home!==raw.away?(raw.home>raw.away?'home':'away'):random()<.5?'home':'away';
 return {winnerId:report[side+'Club'].id,loserId:report[side==='home'?'awayClub':'homeClub'].id,side,method:report.events?.some((e:any)=>e.type==='MATCH_END'&&/WO|walkover/i.test(e.text))?'walkover':h!==a?'perioder':raw.home!==raw.away?'poängskillnad':'lottning',raw,extraPeriod:report.periodScores.length>5};
}
export function cupPrize(round:number,won:boolean){return round===9?(won?1000000:500000):round===8&&!won?250000:0;}
