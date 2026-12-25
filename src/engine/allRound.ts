// About one in ten newly generated players of each race is versatile.
export function allRoundAttributes(attrs:any,race:string,random=Math.random){
 const favored:Record<string,string>={elf:'snabbhet',orc:'skott',human:'markering',dwarf:'tuffhet',goblin:'snabbhet',troll:'tuffhet'};
 const out={...attrs};
 for(const k of Object.keys(attrs)){
  if(k==='aggressivitet')continue;
  out[k]=Math.round((5.5+random()*1.25+(k===favored[race] ? .55:0))*1000)/1000;
 }
 return out;
}
