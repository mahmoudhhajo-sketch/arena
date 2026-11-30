import {useEffect,useState} from 'react';
import {api} from '../lib/api';
import {LEXICON,LexiconEntry} from '../constants/lexicon';
import {parseLexiconText} from '../constants/lexiconEditing';
let values:Record<string,{body:string;notice:string}>={},loaded=false;
const listeners=new Set<()=>void>();
export async function reloadLexicon(){const rows=await api('/lexicon-content');values=Object.fromEntries(rows.filter((r:any)=>r.active).map((r:any)=>[r.title,r]));loaded=true;listeners.forEach(f=>f());}
export function useLexiconOverrides(){const [,render]=useState(0);useEffect(()=>{const refresh=()=>render(n=>n+1);listeners.add(refresh);if(!loaded)void reloadLexicon().catch(()=>{});return()=>{listeners.delete(refresh)}},[]);return (entry:LexiconEntry):LexiconEntry=>values[entry.title]?{...entry,paragraphs:parseLexiconText(values[entry.title].body),notice:values[entry.title].notice}:entry;}

export function useLexiconCatalog(){const override=useLexiconOverrides();return [...LEXICON.map(override),...Object.entries(values).filter(([title])=>!LEXICON.some(e=>e.title===title)).map(([title,row])=>({title,paragraphs:parseLexiconText(row.body),notice:row.notice}))].sort((a,b)=>a.title.localeCompare(b.title,'sv'));}
