import {useData} from './WorldViews';
import {Entity} from './FeatureViews';
import {EntityLink} from './EntityLink';
import {ArtifactHistoryLink} from './ArtifactHistory';
import {GameText} from './GameText';
export function LoreBox({onOpen,onMatch}:{onOpen?:(e:Entity)=>void;onMatch?:(id:string)=>void}){const {data}=useData('/lore',null);return <div className="lorebox">{data?<><small>{data.category}</small><br/><GameText text={data.before||''}/>{data.entity?.kind==='artifact'?<ArtifactHistoryLink id={String(data.entity.id)} name={data.label}/>:data.entity?.kind==='club'||data.entity?.kind==='player'?<EntityLink kind={data.entity.kind} id={data.entity.id} showNumber={false}>{data.label}</EntityLink>:<GameText text={data.label}/>}<GameText text={data.after||''}/>{data.entity?.kind==='match'&&<> <a href={'#/match/'+encodeURIComponent(data.entity.id)} className="text-link" onClick={e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();onMatch?.(data.entity.id)}}>Visa matchen →</a></>}</>:<>Yaraaz Vigil i kejsardömet Mambenna.</>}</div>}
