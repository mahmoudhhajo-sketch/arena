import {SPELLS} from '../constants/spells';
import {spellCommentary} from '../engine/magicCommentary';
/** Presentation only: historical results, random draws and stored reports remain untouched. */
export function matchPresentation(report:any){if(!report?.events)return report;return {...report,events:report.events.filter((e:any)=>!String(e.id).startsWith('morale-final')).map((e:any)=>{
 if(e.type!=='PREMATCH'||!String(e.id).startsWith('magic-'))return e;
 const spell=SPELLS.find(s=>String(e.text).includes(s.name+':')||String(e.id).startsWith('magic-arena-'+s.id+'-')||String(e.id).startsWith('magic-'+e.teamSide+'-'+e.playerId+'-'+s.id+'-'));
 if(!spell)return e;
 let side=e.teamSide;
 if(String(e.id).startsWith('magic-arena-')){const casts=(report.weather?.magicCasters||report.weather?.preparedMagic||[]).filter((c:any)=>c.spellId===spell.id);if(casts.length===1)side=casts[0].clubId===report.homeClub.id?'home':casts[0].clubId===report.awayClub.id?'away':side;}
 return {...e,teamSide:side,text:spellCommentary(spell,e.playerName)};
 })};}
