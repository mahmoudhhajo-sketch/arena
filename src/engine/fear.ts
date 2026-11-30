/** Per encounter, not per minute. Toughness continuously resists fear. */
export function flightProbability(toughness:number,pressure:number){
 if(pressure<=0)return 0;
 return Math.min(.35,.08*pressure/(pressure+10)*(pressure/(Math.max(0,toughness)+4))**2);
}
export function dragonFearStrength(artifacts:readonly string[],now:number){
 const until=Math.max(0,...artifacts.filter(a=>a.startsWith('effect:dragon-blood:')).map(a=>Number(a.split(':')[2])||0));
 return Math.min(1,Math.max(0,(until-now)/(8*86400000)));
}
