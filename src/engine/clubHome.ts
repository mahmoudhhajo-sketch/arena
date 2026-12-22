import {PLACES} from '../constants/geography';
import type {Race} from '../types';

// Relative sizes for club placement, independent of scouting potential.
const major=new Set(['Strandjorme','Hillgrunby','Skeppsvye','Västlycke','Skogskymning','Skogsmunte','Vattnaglöd','Stormråde','Vattne']);
const cities=new Set(['Bortomgårda','Miltrand','Låghiske','Vasklake','Kaldio','Shraknek','Stryxlya','Tijanga','Laijmladå','Vemjelsen','Nail','Lilombina','Nordstorme','Gluom','Djupsdal','Grium Långhåle']);
const remote=new Set(['Uddtrappe','Amonu','Oylyom','Vindpine','Lillklint','Namchuk','Sydsnärte','Ino','Poppe','Grimmon','Skuggmjöde','Sydpig']);
type Team={hometown:string;isBot:boolean};
export function homeOptions(race:Race,teams:Team[],previous?:string){
 const counts=new Map<string,number>();
 for(const t of teams)if(!t.isBot)counts.set(t.hometown,(counts.get(t.hometown)||0)+1);
 return PLACES.filter(p=>p.id!=='waarp'&&p.name!==previous&&(p.race===race||p.name==='Berunia')).map(place=>{
  const n=place.name;
  const size=n==='Berunia'?2.5:('capital' in place && place.capital)?2:major.has(n)?1.6:cities.has(n)?1.3:remote.has(n)?.7:1;
  return {place,weight:size/(1+.15*(counts.get(n)||0))};
 });
}
export function drawClubHome(race:Race,teams:Team[],previous?:string,random=Math.random){
 const options=homeOptions(race,teams,previous);
 if(!options.length)throw Error('Ingen giltig hemort för laget.');
 let roll=random()*options.reduce((sum,o)=>sum+o.weight,0);
 for(const o of options)if((roll-=o.weight)<0)return o.place;
 return options[options.length-1].place;
}
