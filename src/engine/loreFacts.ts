/** Public squad/arena facts only: never expose money in the bank or hired mercenaries. */
export function currentClubFacts(teams:any[],players:any[]){
 const human=teams.filter(t=>!t.isBot),squads=new Map(human.map(t=>[t.id,players.filter(p=>p.clubId===t.id&&!p.isDeceased&&!p.isMercenary)]));
 const facts:any[]=[];
 const add=(category:string,before:string,rows:any[],after:(r:any)=>string)=>{const row=rows.sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id))[0];if(row?.value>0)facts.push({category,before,label:row.name,entity:{kind:'club',id:row.id},after:after(row)});};
 const rows=(fn:(s:any[],t:any)=>number)=>human.map(t=>({...t,value:fn(squads.get(t.id)!,t)}));
 const n=(v:number)=>v.toLocaleString('sv-SE',{maximumFractionDigits:0});
 add('Truppkuriosa','Högst sammanlagd veckolön för ordinarie spelare har ',rows(s=>s.reduce((sum,p)=>sum+Number(p.wage||0),0)),r=>': '+n(r.value)+' guld.');
 add('Truppkuriosa','Flest levande ordinarie spelare i truppen har ',rows(s=>s.length),r=>': '+r.value+' spelare.');
 add('Truppkuriosa','Flest olika raser i den ordinarie truppen har ',rows(s=>new Set(s.map(p=>p.race)).size),r=>': '+r.value+' raser.');
 add('Truppkuriosa','Högst genomsnittsform i en trupp med minst tio ordinarie spelare har ',rows(s=>s.length>=10?s.reduce((sum,p)=>sum+Number(p.form||0),0)/s.length:0),()=>'.');
 add('Arenakuriosa','Den största managerägda arenan tillhör ',rows((s,t)=>Number(t.arena?.capacity||0)),r=>': '+n(r.value)+' platser.');
 add('Arenakuriosa','Högst ära på sin egen arena har ',rows((s,t)=>Number(t.arena?.ara||0)),r=>': '+n(r.value)+'.');
 add('Arenakuriosa','Högst skräck på sin egen arena har ',rows((s,t)=>Number(t.arena?.skrack||0)),r=>': '+n(r.value)+'.');
 return facts;
}
