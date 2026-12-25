import {comparePlayerNumbers} from '../lib/playerOrder';
import {EditableText} from './PageTextEditor';
import {InjuryMark} from './InjuryMark';
import {Fragment,useState} from 'react';import {Player} from '../types';import {EntityLink} from './EntityLink';import {RACE_DISPLAY_NAMES,ATTRIBUTE_NAMES_SV,getQualitativeLabel,getCurrentInjurySymbol} from '../constants/attributes';
export function PlayersListView({players,grouped=false,showTotalWage=false}:{players:(Player & {forSale?:boolean})[];grouped?:boolean;showTotalWage?:boolean;onSelectPlayer?:(id:number)=>void;onNavigateTab?:(tab:string)=>void}){const [sort,setSort]=useState('shirtNumber'),[dir,setDir]=useState(1);const rows=[...players].sort((a:any,b:any)=>dir*(sort==='shirtNumber'?comparePlayerNumbers(a,b):typeof a[sort]==='string'?a[sort].localeCompare(b[sort],'sv'):a[sort]-b[sort]));const role=(p:Player)=>p.nominalPosition?.toLowerCase().includes('mål')?'Målvakter':p.nominalPosition?.toLowerCase().includes('back')?'Backar':p.nominalPosition?.toLowerCase().match(/mitt|fält/)?'Mittfältare':p.nominalPosition?.toLowerCase().match(/anfall|attack/)?'Anfallare':'Övriga spelare';const groups=['Målvakter','Backar','Mittfältare','Anfallare','Övriga spelare'];if(grouped)rows.sort((a,b)=>groups.indexOf(role(a))-groups.indexOf(role(b)));return <section><h2><EditableText id="copy-39a2bff90ee80c48"/></h2><p>{players.length} spelare. Klicka på en rubrik för att sortera.{players.some(p=>p.forSale)&&<> <SaleCoins/> Till salu</>}</p><div className="squad-table-scroll"><table className="retro-table"><thead><tr>{[['shirtNumber','Nr'],['name','Namn'],['race','Ras'],['nominalPosition','Position'],['wage','Lön'],['form','Form'],['currentInjury','Skada']].map(([k,n])=><th key={k}><button className="text-link" onClick={()=>{setSort(k);setDir(k===sort?-dir:1)}}>{n}{sort===k?(dir===1?' ↑':' ↓'):''}</button></th>)}</tr></thead><tbody>{rows.map((p,i)=><Fragment key={p.id}>{grouped&&(i===0||role(rows[i-1])!==role(p))&&<tr className="squad-group"><th colSpan={7}>{role(p)}</th></tr>}<tr><td>{p.shirtNumber}</td><td><EntityLink kind="player" id={p.id} showNumber={false}>{p.name}{p.isDeceased?' †':''}</EntityLink>{p.forSale&&<SaleCoins/>}</td><td>{RACE_DISPLAY_NAMES[p.race]}</td><td>{p.nominalPosition}</td><td>{p.wage.toLocaleString('sv-SE')}</td><td>{getQualitativeLabel(p.form)}</td><td>{p.isDeceased?'Avliden':<InjuryMark value={p.currentInjury}/>}</td></tr></Fragment>)}</tbody>{showTotalWage&&<tfoot><tr><th colSpan={4}>Truppens sammanlagda veckolön</th><td colSpan={3}>{players.filter(p=>!p.isDeceased&&!p.isMercenary).reduce((sum,p)=>sum+p.wage,0).toLocaleString('sv-SE')} guld</td></tr></tfoot>}</table></div></section>}

function SaleCoins(){
 return <svg width="21" height="16" viewBox="0 0 24 18" style={{display:'inline-block',verticalAlign:'middle',marginLeft:4}} role="img" aria-label="Till salu">
  <title>Till salu</title>
  <g stroke="#865515" strokeWidth="1.1">
   {[10,7,4].map(y=><g key={y} transform={'translate(1 '+y+')'}>
    <path d="M0 0v3a7 2.6 0 0 0 14 0V0" fill="#d6992e"/>
    <ellipse cx="7" cy="0" rx="7" ry="2.6" fill="#ffda67"/>
    <path d="M3 0q3-1.6 7-.8" stroke="#fff4b7" fill="none"/>
   </g>)}
   <circle cx="17" cy="11" r="5.8" fill="#ffcf4d"/>
   <path d="M13 11a4 4 0 0 1 4-4" stroke="#fff3ac" fill="none"/>
   <path d="m17 8 2 3-2 3-2-3Z" fill="#b87719" stroke="none"/>
  </g>
 </svg>
}
