import './VenueChoice.css';
import {EditableText} from './PageTextEditor';
import {useEffect,useState} from 'react';import {Club,Player} from '../types';import {useData,Message} from './WorldViews';import {api} from '../lib/api';import {LineupView} from './LineupView';
export function MatchPlanningView({id,club,players,onBack}:{id:string;club:Club;players:Player[];onBack:()=>void}){const {data,load,error}=useData('/match-plan/'+id+'?clubId='+club.id,null),[venue,setVenue]=useState(''),[ticket,setTicket]=useState(8),[status,setStatus]=useState('');useEffect(()=>{setVenue(data?.venue.id||'');setTicket(data?.lineup?.intrade??8)},[data]);const saveTicket=async()=>{try{await api('/match-plan/'+id,{clubId:club.id,ticket});load();setStatus('Inträdet är sparat för matchen.')}catch(e:any){setStatus(e.message)}};return <section><button className="text-link" onClick={onBack}>← Tillbaka till matcher</button><Message error={error}/>{data&&<><h2>{data.homeName} – {data.awayName}</h2><p>{new Date(data.fixture.date).toLocaleString('sv-SE',{})} · {data.fixture.division}</p><div className="notice"><b>Uppställningen görs för den här matchen.</b><br/>Standard 1 läses in automatiskt tills du sparar en särskild uppställning för matchen.{data.lineupSource==='match'&&<><br/><b>Den här matchen har en egen sparad uppställning.</b></>}</div><h3 className="section-bar">{data.fixture.friendly?"Vänskapsarena":"Arena och inträde"}</h3>{data.fixture.friendly&&<p><EditableText id="copy-4751cbec3b558800"/></p>}{data.fixture.cup?<p className="notice">Cupmatchen spelas på {data.fixture.neutral?'neutral arena utan hemmafördel eller publikintäkter':'hemmalagets egen arena eller den allmänna arenan'}. Arenan är fastställd.</p>:<p className="notice"><b>Arenavalet låses en timme före avkast.</b> Sista ändring: {new Date(data.arenaLocksAt).toLocaleString('sv-SE')}.{!data.canChangeArena&&data.canBook?' Arenavalet är nu låst.':''}</p>}<p><b>Matcharena</b> · {data.venue.name}{!data.canBook&&<VenueFacts v={data.venue} clubId={club.id}/>}</p>{data.canBook&&<><form className="form-row" onSubmit={async e=>{e.preventDefault();try{await api('/match-plan/'+id,{clubId:club.id,venueId:venue});load();setStatus('Arenan är bokad.')}catch(e:any){setStatus(e.message)}}}><VenuePicker venues={data.venues} clubId={club.id} value={venue} change={setVenue} locked={!data.canChangeArena}/><small><EditableText id="copy-041c53f6583376f3"/></small></form></>}{data.canSetTicket&&!data.fixture.friendly&&<div className="ticket-setting"><b>Inträde för denna hemmamatch</b><p><EditableText id="copy-1ee621ea9224fe4f"/></p><label>Guld per åskådare <input aria-label="Inträde för matchen" type="number" min={0} max={100} value={ticket} onChange={e=>setTicket(+e.target.value)}/></label> <button type="button" onClick={saveTicket}>Spara inträde</button></div>}<p role="status">{status}</p>{data.canEdit&&<LineupView playedThisWeek={data.playedThisWeek} canManageVenue={data.canChangeArena} showTicketControl={false} key={id+'-'+data.venue.id} club={{...club,lineup:{...data.lineup,intrade:ticket},arena:data.venue}} players={players} onSaveLineup={lineup=>api('/match-plan/'+id,{clubId:club.id,lineup})}/>}</>}</section>}

const fee=(v:any,id:string)=>v.id==='club-'+id?0:Number(v.bookingFee||0);
function VenueFacts({v,clubId}:{v:any;clubId:string}){
 return <span style={{display:'flex',flexWrap:'wrap',gap:'4px 16px',padding:'8px 0'}}>
  <b>{fee(v,clubId)?fee(v,clubId).toLocaleString('sv-SE')+' guld':'Kostnadsfri'}</b>
  <span>{v.capacity.toLocaleString('sv-SE')} platser</span><span>{v.underlag}</span><span>Ära {v.ara}</span><span>Skräck {v.skrack}</span>
 </span>
}
function VenuePicker({venues,clubId,value,change,locked}:{venues:any[];clubId:string;value:string;change:(id:string)=>void;locked:boolean}){
 const selected=venues.find(v=>v.id===value);
 const groups=new Map<string,any[]>();
 for(const v of [...venues].sort((a,b)=>fee(a,clubId)-fee(b,clubId)||a.name.localeCompare(b.name,'sv'))){
  const key=v.booked?'Uppbokade':!fee(v,clubId)?'Kostnadsfria':v.underlag;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key)!.push(v);
 }
 const rank=(k:string)=>k==='Kostnadsfria'?0:k==='Uppbokade'?2:1;
 return <div className="venue-choice">
  <details>
   <summary>{selected?.name||'Välj arena'} · {locked?'Visa arenor':'Jämför arenor'}</summary>
   <div className="vc-scroll" role="radiogroup" aria-label="Matcharena">
    <div className="vc-grid vc-head" aria-hidden="true"><span>Arena</span><span>Underlag</span><span>Platser</span><span>Ära</span><span>Skräck</span><span>Guld</span></div>
    {[...groups].sort(([a],[b])=>rank(a)-rank(b)||a.localeCompare(b,'sv')).map(([label,list])=><div key={label}>
     <div className="vc-group">{label}</div>
     {list.map(v=><label key={v.id} className={'vc-grid vc-row'+(value===v.id?' vc-selected':'')+(v.booked||locked?' vc-disabled':'')}>
      <span><input type="radio" name="match-venue" checked={value===v.id} disabled={locked||v.booked} onChange={()=>change(v.id)}/>{v.name}{v.booked&&' (uppbokad)'}</span>
      <span>{v.underlag}</span><span>{v.capacity.toLocaleString('sv-SE')}<small> platser</small></span>
      <span><small>Ära </small>{v.ara}</span><span><small>Skräck </small>{v.skrack}</span>
      <span>{fee(v,clubId).toLocaleString('sv-SE')}<small> guld</small></span>
     </label>)}
    </div>)}
   </div>
  </details>
  <div aria-live="polite">{selected&&<VenueFacts v={selected} clubId={clubId}/>}</div>
  <button type="submit" disabled={locked||!selected||selected.booked}>Boka arena</button>
 </div>
}
