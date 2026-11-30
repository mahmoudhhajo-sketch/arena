import {ATLAS_IMAGE} from '../constants/mambennaAtlas';
import {Race} from '../types';
export type MapPlace={id:string;name:string;race:Race;x:number;y:number;mapSource?:string};
/** The cartography already contains the names and shields. Links are transparent hit areas,
 * not another layer of labels or club crests. */
export function WorldMap({places,selected,onSelect,image=ATLAS_IMAGE,onMove}:{places:MapPlace[];selected?:string;onSelect?:(p:MapPlace)=>void;image?:string;onMove?:(x:number,y:number)=>void}){
 return <div className="atlas-scroll"><div className="atlas-map" onClick={e=>{if(onMove&&e.shiftKey){const r=e.currentTarget.getBoundingClientRect();onMove(Math.round((e.clientX-r.left)/r.width*10000)/100,Math.round((e.clientY-r.top)/r.height*10000)/100)}}}>
  <img src={image} alt="Mambenna: skogar, berg, floder och kuststäder" draggable={false}/>
  {places.map(p=><a key={p.id} className={'atlas-town '+(selected===p.id?'selected':'')} style={{left:p.x+'%',top:p.y+'%'}} href={'#/place/'+encodeURIComponent(p.id)} aria-label={'Visa '+p.name} title={p.name} data-race={p.race} onClick={e=>{if(onSelect&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();onSelect(p)}}}/>) }
 </div></div>
}
