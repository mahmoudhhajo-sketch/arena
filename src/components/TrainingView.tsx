import {useData} from './WorldViews';
import {EditableText} from './PageTextEditor';
import {useState} from 'react';import {Club,TrainableAttribute} from '../types';import {TRAINABLE_ATTRIBUTES,ATTRIBUTE_NAMES_SV} from '../constants/attributes';import {localWeeklyTimeFromSweden} from '../lib/localTime';
export function TrainingView({club,onSaveTraining}:{club:Club;onSaveTraining:(p:Record<TrainableAttribute,number>)=>Promise<void>}){const [points,setPoints]=useState(club.trainingPoints),[message,setMessage]=useState(''),[error,setError]=useState('');const total=Object.values(points).reduce((a,b)=>a+b,0),max=6+(club.coach?.trainingBonus||0);return <section className="center-page"><h2><EditableText id="copy-75e047cdd1e6eb84"/></h2><table className="retro-table" style={{marginTop:16}}><thead><tr><th/><th><div style={{display:'flex',justifyContent:'space-around'}}>{Array.from({length:10},(_,i)=><span key={i}>{i+1}</span>)}</div></th><th>Ändra</th></tr></thead><tbody>{TRAINABLE_ATTRIBUTES.map(k=><tr key={k}><th>{ATTRIBUTE_NAMES_SV[k]}</th><td style={{width:'55%',padding:0,borderBottom:'1px solid #45483a'}}><div style={{height:25,width:points[k]*10+'%',background:'#ed321a'}}/></td><td><select aria-label={'Träna '+ATTRIBUTE_NAMES_SV[k]} value={points[k]} onChange={e=>setPoints({...points,[k]:Number(e.target.value)})}>{Array.from({length:11},(_,i)=><option key={i}>{i}</option>)}</select></td></tr>)}</tbody></table><div className="form-row"><span><b>Tränare:</b> {club.coach?.name||'Ingen'}{club.coach?.expiresAt&&<small style={{display:'block'}}>Kontrakt till {new Date(club.coach.expiresAt).toLocaleDateString('sv-SE')}</small>}<br/><b>Antal:</b> {total}/{max}</span><button disabled={total>max} onClick={async()=>{try{await onSaveTraining(points);setMessage('Träningen är sparad.');setError('')}catch(e:any){setError(e.message)}}}>Skicka</button><span role="status">{message}</span></div><p>Träningen uppdateras {localWeeklyTimeFromSweden(0,6)} lokal tid. En spelad match ger 100 % av positionens träning. Två matcher ger totalt 150 % (75 % per match). Två seriematcher och en cupmatch ger totalt 200 %, jämnt fördelat på de tre matcherna. Söndagens cupmatch räknas vid nästa söndags träning.</p>{error&&<p className="error">{error}</p>}<TrainingReport clubId={club.id}/></section>}


function TrainingReport({clubId}:{clubId:string}){
 const {data,error}=useData('/training-gains/'+clubId+'?report=1',null);
 const [skill,setSkill]=useState('');
 const [onlyRaised,setOnlyRaised]=useState(false);
 if(error)return <p role="alert">Träningsrapporten kunde inte hämtas.</p>;
 if(!data)return <p>Hämtar träningsrapport…</p>;
 if(!data.length)return <p>Inga registrerade träningsframsteg de senaste sju dagarna.</p>;
 const rows=data.filter((p:any)=>(!skill||p.trained.includes(skill))&&(!onlyRaised||(skill?p.raised.includes(skill):p.raised.length)));
 return <section style={{borderTop:'2px solid #87977d',marginTop:22,textAlign:'left'}}>
 <h3>Senaste träningspasset</h3>
 <p>{new Date(data[0].date).toLocaleDateString('sv-SE',{day:'numeric',month:'long'})} · <b>{data.length}</b> spelare gjorde framsteg · <b>{data.filter((p:any)=>p.raised.length).length}</b> nådde en ny nivå</p>
 <div style={{display:'flex',flexWrap:'wrap',gap:12,alignItems:'center',marginBottom:10}}>
 <select aria-label="Filtrera träning" value={skill} onChange={e=>setSkill(e.target.value)}><option value="">Alla egenskaper</option>{TRAINABLE_ATTRIBUTES.map(k=><option key={k} value={k}>{ATTRIBUTE_NAMES_SV[k]}</option>)}</select>
 <label><input type="checkbox" checked={onlyRaised} onChange={e=>setOnlyRaised(e.target.checked)}/> Bara nivåhöjningar</label></div>
 <table className="retro-table"><thead><tr><th>Spelare</th><th>Tränade egenskaper · ↑ Ny nivå</th></tr></thead><tbody>
 {rows.map((p:any)=><tr key={p.playerId}><td>{p.name?<a href={'#/player/'+p.playerId}>{p.shirtNumber} · {p.name}</a>:'Tidigare spelare'}</td><td><div style={{display:'flex',gap:4,flexWrap:'wrap'}}>{TRAINABLE_ATTRIBUTES.filter(k=>p.trained.includes(k)).map(k=>{
 const up=p.raised.includes(k);return <span key={k} style={{padding:'3px 6px',borderRadius:4,background:up?'#f7ded4':'#e0e8da',color:up?'#902a19':'#28452e',fontWeight:up?700:400}}>{up?'↑ ':''}{ATTRIBUTE_NAMES_SV[k]}</span>})}</div></td></tr>)}
 </tbody></table>{!rows.length&&<p>Ingen spelare matchar urvalet.</p>}</section>
}
