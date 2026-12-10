import {useMemo} from 'react';
import {ARTIFACTS} from '../constants/market';
import {EntityLink,useClubNames} from './EntityLink';
import {ArtifactHistoryLink} from './ArtifactHistory';

let cachedClubs:unknown;let cachedIndex:{names:Map<string,{kind:'club'|'artifact';id:string;name:string}>;pattern:RegExp}|undefined;

/** Link names in plain prose without interpreting HTML or altering existing links. */
export function GameText({text}:{text:string}){
 const clubs=useClubNames();
 const index=useMemo(()=>{
  if(cachedClubs===clubs&&cachedIndex)return cachedIndex;
  const names=new Map<string,{kind:'club'|'artifact';id:string;name:string}>();
  for(const a of ARTIFACTS)names.set(a.name.toLocaleLowerCase('sv'),{kind:'artifact',id:a.id,name:a.name});
  const seen=new Set<string>(),ambiguous=new Set<string>();
  for(const c of clubs){const key=c.name.toLocaleLowerCase('sv');if(seen.has(key))ambiguous.add(key);seen.add(key);if(!names.has(key))names.set(key,{kind:'club',id:c.id,name:c.name});}
  for(const key of ambiguous)if(names.get(key)?.kind==='club')names.delete(key);
  const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const pattern=new RegExp('(?<![\\p{L}\\p{N}])('+[...names.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|')+')(?![\\p{L}\\p{N}])','giu');
  cachedClubs=clubs;return cachedIndex={names,pattern};
 },[clubs]);
 return <>{String(text||'').split(index.pattern).map((part,i)=>{const entry=index.names.get(part.toLocaleLowerCase('sv'));return !entry?part:entry.kind==='club'?<EntityLink key={i} kind="club" id={entry.id}>{part}</EntityLink>:<ArtifactHistoryLink key={i} id={entry.id} name={entry.name}>{part}</ArtifactHistoryLink>})}</>;
}
