import {useEffect,useState} from 'react';
import {api} from '../lib/api';
import {LexiconEntry} from '../constants/lexicon';
import {parseLexiconText} from '../constants/lexiconEditing';
let values:Record<string,{body:string;notice:string}>={},loaded=false;
const listeners=new Set<()=>void>();
export async function reloadLexicon(){const rows=await api('/lexicon-content');values=Object.fromEntries(rows.filter((r:any)=>r.active).map((r:any)=>[r.title,r]));loaded=true;listeners.forEach(f=>f());}
export function useLexiconOverrides(){const [,render]=useState(0);useEffect(()=>{const refresh=()=>render(n=>n+1);listeners.add(refresh);if(!loaded)void reloadLexicon().catch(()=>{});return()=>{listeners.delete(refresh)}},[]);return (entry:LexiconEntry):LexiconEntry=>values[entry.title]?{...entry,paragraphs:parseLexiconText(values[entry.title].body),notice:values[entry.title].notice}:entry;}
