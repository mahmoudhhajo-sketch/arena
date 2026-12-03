import {useState} from 'react';
import {api} from '../lib/api';
import './PlayerPresentation.css';

export function PlayerPresentation({player,onSaved}:{player:any;onSaved:()=>void}) {
 const [text,setText]=useState(String(player.presentation||''));
 const [editing,setEditing]=useState(false),[preview,setPreview]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const editable=player.owned&&!player.isMercenary;
 async function save(){setSaving(true);setError('');try{await api('/player-manage/'+player.id,{action:'presentation',text});setEditing(false);onSaved();}catch(e:any){setError(e.message)}finally{setSaving(false)}}
 if(!player.presentation&&!editable)return null;
 return <section className="player-presentation" aria-label="Spelarpresentation">
  <header><div><span className="player-presentation-kicker">Bakom namnet</span><h3>Spelarpresentation</h3></div>{editable&&!editing&&<button className="text-link" onClick={()=>{setText(player.presentation||'');setEditing(true);setPreview(false);setError('')}}>{player.presentation?'Redigera':'Skriv presentation'}</button>}</header>
  {editing?<><p className="player-presentation-hint">Berätta om spelarens bakgrund, personlighet eller största ögonblick. Presentationen kan läsas av alla.</p>{preview?<div className="player-presentation-copy">{text.trim()||'Ingen presentation skriven ännu.'}</div>:<><label className="sr-only" htmlFor={'presentation-'+player.id}>Presentation för {player.name}</label><textarea id={'presentation-'+player.id} value={text} onChange={e=>setText(e.target.value)} maxLength={3000} rows={7} disabled={saving}/></>}<div className="player-presentation-controls"><small>{text.length.toLocaleString('sv-SE')} / 3 000 tecken</small><button onClick={()=>setPreview(!preview)} disabled={saving}>{preview?'Fortsätt skriva':'Förhandsgranska'}</button><button onClick={save} disabled={saving}>{saving?'Sparar…':'Spara presentation'}</button><button onClick={()=>{setEditing(false);setError('')}} disabled={saving}>Avbryt</button></div>{error&&<p role="alert" className="player-presentation-error">{error}</p>}</>:player.presentation?<div className="player-presentation-copy">{player.presentation}</div>:<p className="player-presentation-hint">Vem är {player.name} utanför planen? Ge spelaren en egen historia.</p>}
 </section>;
}
