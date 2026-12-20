import data from './lexiconData.json';
export type LexiconSpan={text:string;term?:string;href?:string};
export type LexiconEntry={title:string;paragraphs:LexiconSpan[][];notice?:string;image?:string};
export const LEXICON:LexiconEntry[]=[...data].sort((a,b)=>a.title.localeCompare(b.title,'sv'));
export const LEXICON_ALIASES:Record<string,string>={'Djardos Köldknäpp':'Djardjos köldknäpp','Siicus tatuering':'Siicus tatueringar','Perteshabs Regndans':'Regnkall','Regndans':'Regnkall','Bärsärkargång':'Bärsärkraseri','Dimma':'Dimslöja','Soligt':'Solbräck','Larvtappe':'Larutappe','Östpass':'Larutappe','Mångrenens stav':'Sae Isums stav','Sae Isums Stav':'Sae Isums stav','Yaraaz Viigil':'Yaraaz Vigil','Kejsarens Tävlingar':'Kejsarspelen','Amulett':'Turamuletten','Alhaiden':'Alaiden','Lågfiske':'Låghiske','Norrglome':'Norrglime','Trollfästet':'Trolldiset','Skogsdukle':'Skogsdunkle','Goblon':'Goblom','Dagafjord':'Daggfjord','Ratmon':'Ratmom','Naij':'Nail','Videl':'Vide','Lillfjorn':'Lilljorm','Lillkfiut':'Lillklint','Strandjorne':'Strandjorme','Olyfom':'Oylyom','Ayuelyn':'Ayvelyn','Vattnaglod':'Vattnaglöd'};
export function lexiconEntry(term:string){const title=LEXICON_ALIASES[term]||term;return LEXICON.find(e=>e.title.toLocaleLowerCase('sv')===title.toLocaleLowerCase('sv'));}
export const lexiconHref=(term:string)=>'#/tab/lexikon?term='+encodeURIComponent(lexiconEntry(term)?.title||term);
export function townStory(name:string,fallback=''){return lexiconEntry(name)?.paragraphs.map(p=>p.map(s=>s.text).join('')).join('\n\n')||fallback;}
