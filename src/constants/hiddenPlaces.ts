import {PLACES,nearbyPlaces} from './geography';
import {townStory} from './lexicon';
/** A concealed passage at Diazek's northwestern foot, approached only from Gluom. */
export const WAARP={id:'waarp',name:'Waarp',race:'troll' as const,x:21.4,y:60.8,potential:14,capital:false,mapSource:'hidden',description:townStory('Waarp')};
export const SCOUT_PLACES=[...PLACES,WAARP];
export const PORTAL_DESTINATIONS=PLACES.filter(p=>p.id!==WAARP.id && p.name!=='Waarp');
export function scoutNeighbors(id:string,discovered=false){if(id===WAARP.id)return [{...PLACES.find(p=>p.name==='Gluom')!,days:8}];const ordinary=nearbyPlaces(id);return discovered&&PLACES.find(p=>p.id===id)?.name==='Gluom'?[...ordinary,{...WAARP,days:8}]:ordinary;}
export function discoversWaarp(place:string,known:boolean,random:()=>number){return !known&&place==='Gluom'&&random()<.12;}
