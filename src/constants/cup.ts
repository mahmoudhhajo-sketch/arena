import {swedishDay} from './friendlies';
export const CUP_NAME='Kejsarcupen';
export const CUP_FIRST_SEASON=2;
export const CUP_ROUNDS=['Kvalomgång','Omgång 1','Omgång 2','Omgång 3','Sextondelsfinal','Åttondelsfinal','Kvartsfinal','Semifinal','Final'];
export const CUP_MATCH_COUNTS=[144,128,64,32,16,8,4,2,1];
export function cupDates(firstLeagueMatch:string){
 const day=new Date(swedishDay(firstLeagueMatch)+'T12:00:00Z');day.setUTCDate(day.getUTCDate()+(7-day.getUTCDay())%7);
 return Array.from({length:9},(_,i)=>{const d=new Date(+day+i*7*86400000),hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Stockholm',hour:'2-digit',hourCycle:'h23'}).format(d));return new Date(+d+(19-hour)*3600000).toISOString();});
}
export const CUP_FINAL_VENUE={id:'cup-imperial-final',name:'Kejsararenan',hometown:'Berunia',landscape:'Kejsarens neutrala finalarena',underlag:'Nimonimbus' as const,capacity:120000,typeDescription:'Neutral cupfinalarena',ara:0,skrack:0,cost:0,weeklyRent:0,bookingFee:0,neutral:true};
export const CUP_SEMI_VENUE={...CUP_FINAL_VENUE,id:'cup-neutral-semi',name:'Kejsarens neutrala cupvall',capacity:60000,typeDescription:'Neutral semifinalarena'};
export type CupEntry={id:string;name:string;tier:number;division:string;merit:number;isBot:boolean};
export const divisionTier=(division:string)=>division==='Kejsarserien'?0:Number(division.match(/^Division ([123]) /)?.[1]??NaN);
