import {activeSpells,hasDragonBlood} from './spells';

import {PlayerAttributes} from '../types';

export const ARTIFACTS=[
 {id:'siicus-tattoos',name:'Siicus tatueringar',price:45000,attribute:'tuffhet',bonus:0,rarity:'Sällsynt',supply:0,description:'Förtrollade tatueringar som kan få otuffa motståndare att tappa modet. Framställs genom magi'},
 {id:'quickroot',name:'Kvickrot',price:30000,attribute:'kondition',bonus:0,rarity:'Sällsynt',supply:2,description:'Läker lite aktuell skada hos lagets egna levande spelare, höjer deras form och stärker lagets moral. Förbrukas'},
 {id:'mana-stone',name:'Manasten',price:45000,attribute:'speluppfattning',bonus:0,rarity:'Sällsynt',supply:2,description:'Aktiveras i förrådet och ger sedan laget en extra mana varje dag i 20 veckor. Oaktiverade stenar kan sparas och säljas utan att tiden börjar räknas. Flera stenar verkar tillsammans. Försäljning startar inte om en aktiverad stens tid; till salu vilar kraften'},
 {id:'mana-cluster',name:'Manakluster',price:0,attribute:'speluppfattning',bonus:0,rarity:'Unik',supply:0,description:'Kejsarens gåva till vinnaren av Kejsarserien. Fördubblar lagets befintliga mana, med högst 300 mana i tillskott. Förbrukas. Kan säljas mellan lag men läggs aldrig ut av Kejsaren'},
 {id:'portal',name:'Portal',price:28000,attribute:'speluppfattning',bonus:0,rarity:'Sällsynt',supply:2,description:'Öppnar en väg till valfri ort i Mambenna för din talangscout. Resan sker omedelbart. Sökandet efter en ny talang tar fortfarande tid. Förbrukas vid användning'},

 {id:'speed-boots',name:'Gripstövlar',price:18000,attribute:'snabbhet',bonus:3,rarity:'Ovanlig',supply:10,description:'Förhäxade skor som ger bäraren snabbare steg. Kan inte kombineras med Sjumilastövlar'},

 {id:'mithril',name:'Mithrilrustning',price:24000,attribute:'tuffhet',bonus:3,rarity:'Sällsynt',supply:5,description:'Lätt rustning som gör bäraren tåligare'},

 {id:'keeper-gloves',name:'Silverhandske',price:18000,attribute:'malvakt',bonus:3,rarity:'Vanlig',supply:18,description:'Säkrare grepp och bättre räckvidd i målet'},

 {id:'seven-mile-boots',name:'Sjumilastövlar',price:45000,attribute:'kondition',bonus:4,rarity:'Legendarisk',supply:2,description:'Ökar konditionen och förhindrar veckans konditionsförlust vid utebliven konditionsträning. Kan inte kombineras med Gripstövlar'},

 {id:'herbal-brew',name:'Örtbrygd',price:5000,attribute:'kondition',bonus:0,rarity:'Vanlig',supply:24,description:'Läker hela den aktuella skadan, men inte permanent slitage. Förbrukas vid användning'},

 {id:'black-brew',name:'Svartbrygd',price:9000,attribute:'kondition',bonus:0,rarity:'Ovanlig',supply:12,description:'Ökar formen. Förbrukas vid användning'},

 {id:'dragon-blood',name:'Drakblod',price:60000,attribute:'tuffhet',bonus:0,rarity:'Legendarisk',supply:2,description:'Stärker alla egenskaper med en kraft som avtar under åtta dagar, men skadar kroppen permanent. Kan inte staplas. Förbrukas'},

 {id:'moon-staff',name:'Sae Isums stav',price:48000,attribute:'speluppfattning',bonus:0,rarity:'Sällsynt',supply:1,description:'Verkar i 20 veckor från den första förvärvningen. Öppnar andra rasers besvärjelser för laget när staven finns i klubbens förråd. Magin kräver fortfarande rätt nivå och mana'},

 {id:'luck-amulet',name:'Turamuletten',price:34000,attribute:'teknik',bonus:0,rarity:'Sällsynt',supply:5,description:'Kan låta lyckan vända en svår situation till bärarens fördel eller avvärja en skada. Lyckan kan ingripa högst två gånger per bärare och match'},

 {id:'falcon-ring',name:'Falkögats ring',price:20000,attribute:'speluppfattning',bonus:0,rarity:'Ovanlig',supply:8,description:'Skärper spelarens blick för medspelare och öppningar'},

 {id:'thorn-bracer',name:'Törnearmband',price:18000,attribute:'markering',bonus:1.5,rarity:'Ovanlig',supply:8,description:'Hjälper bäraren att följa motståndarnas rörelser'},

 {id:'silk-wraps',name:'Skymningslindor',price:14000,attribute:'passning',bonus:0,rarity:'Vanlig',supply:12,description:'Ger säkrare och mer precisa passningar'},

 {id:'cantaniring',name:'Cantaniring',price:42000,attribute:'tuffhet',bonus:0,rarity:'Sällsynt',supply:3,description:'Om en motståndare startar ett slagsmål mot ringens bärare och skadar bäraren, skadas även motståndaren av ringen. Ringen har ingen effekt om bäraren klarar sig oskadd eller själv startar slagsmålet.'},
 {id:'warlords-oath',name:'Krigsherrarnas Ed',price:65000,attribute:'tuffhet',bonus:0,rarity:'Legendarisk',supply:1,description:'När Mambennas sex raser hotades av en gemensam fiende svor sex krigsherrar en blodsed att lägga sina uråldriga motsättningar åt sidan. Eden lever ännu kvar på stentavlor och förenar även de bittraste fiender i strid. Upphäver alla negativa effekter av rasblandning när tavlan finns i lagets förråd'},
] as const;

export const ARTIFACT_MARKET_CAP=33;
/** Relative imperial-market frequency. Consumables are common; permanent boosts are scarce. */
// Keep the expected absolute weekly brew supply 10% below the former 16-item
// batch, even though the new total batch is 21. The other kinds share 31 weights.
const brewShare=.9*16/21*65/92;
const brewWeightScale=31*brewShare/(1-brewShare)/65;
export const ARTIFACT_MARKET_WEIGHTS:Record<string,number>={
 'herbal-brew':38*brewWeightScale,'black-brew':27*brewWeightScale,'luck-amulet':7,'keeper-gloves':5,
 'speed-boots':4,'thorn-bracer':4,'mithril':3,'seven-mile-boots':2,
 'quickroot':2,'mana-stone':2,'portal':2,'dragon-blood':1,'moon-staff':1,'cantaniring':3,'warlords-oath':1
};
export const MARKET_ARTIFACTS=ARTIFACTS.filter(a=>ARTIFACT_MARKET_WEIGHTS[a.id]>0);

export function effectiveAttributes(p:{attributes:PlayerAttributes;artifacts?:string[]}):PlayerAttributes{const attrs={...p.attributes};for(const a of ARTIFACTS)if(p.artifacts?.includes(a.id))attrs[a.attribute]+=a.bonus;for(const effect of p.artifacts||[]){const [tag,id,end]=effect.split(":");if(tag!=="effect"||Number(end)<=Date.now())continue;if(id==="dragon-blood"){const strength=Math.min(1,Math.max(0,(Number(end)-Date.now())/(8*86400000))),multiplier=1+.7*strength;for(const k of Object.keys(attrs) as Array<keyof PlayerAttributes>)attrs[k]*=multiplier;}}for(const spell of activeSpells(p.artifacts)){
 if(spell.id==='aura'&&hasDragonBlood(p.artifacts||[]))continue;
 for(const [key,bonus] of Object.entries(spell.bonus))attrs[key as keyof PlayerAttributes]=Math.max(0,attrs[key as keyof PlayerAttributes]+Number(bonus));
 }
 for(const tag of p.artifacts||[])if(tag.startsWith('magic:forge-glow:')&&Number(tag.split(':')[2])>0){const gear=ARTIFACTS.find(a=>a.id===tag.split(':')[4]);if(gear&&!p.artifacts?.includes(gear.id))attrs[gear.attribute]+=gear.bonus;}
 if(activeSpells(p.artifacts).some(s=>s.id==='oggmorph')){for(const k of Object.keys(attrs) as Array<keyof PlayerAttributes>)attrs[k]=Math.max(0,attrs[k]-3);Object.assign(attrs,{aggressivitet:16,tuffhet:0,snabbhet:16});}
 return attrs;}

/** Permanent equipment bonuses, without temporary magic or Drakblod. */
export function equippedAttributes(p:{attributes:PlayerAttributes;artifacts?:string[]}):PlayerAttributes{return effectiveAttributes({...p,artifacts:(p.artifacts||[]).filter(id=>!id.includes(':'))});}

const ORIGINAL_COACHES=[

 {id:'coach-elf',name:'Aiarion',race:'elf',wage:1200,trainingBonus:2,tacticsBonus:2},

 {id:'coach-human',name:'Roderik',race:'human',wage:2500,trainingBonus:4,tacticsBonus:3},

 {id:'coach-dwarf',name:'Grornugh',race:'dwarf',wage:5000,trainingBonus:7,tacticsBonus:6},

 {id:'coach-orc',name:'Zagruk',race:'orc',wage:2000,trainingBonus:3,tacticsBonus:4},

];

const coachNames=[['Aia','riel','elf'],['Glor','dil','elf'],['Tor','vald','human'],['Roder','rik','human'],['Grorn','ugh','dwarf'],['Brom','gar','dwarf'],['Zag','ruk','orc'],['Ghor','bag','orc'],['Nip','nik','goblin'],['Gru','mog','troll']];

const COACH_BASE=[...ORIGINAL_COACHES,...Array.from({length:80},(_,i)=>{const [first,last,race]=coachNames[i%coachNames.length];const trainingBonus=1+i%7,tacticsBonus=1+Math.floor(i/7)%6;return {id:'trainer-'+i,name:first+['a','e','o','i'][Math.floor(i/10)%4]+last+['','ar','en','ir','or','un','el','in'][Math.floor(i/10)],race,trainingBonus,tacticsBonus,wage:300+trainingBonus*trainingBonus*75+tacticsBonus*120};})];


const ADDITIONAL_COACHES=Array.from({length:42},(_,i)=>{const c=COACH_BASE[(i*2+3)%COACH_BASE.length];return {...c,id:"trainer-expansion-"+i,name:["Eld","Tor","Val","Grom","Skarn","Brann"][i%6]+["arin","grim","old","ak","und","or","iel"][Math.floor(i/6)]};});
export const COACHES=[...COACH_BASE,...ADDITIONAL_COACHES].map(c=>({...c,wage:Math.round(700+80*c.trainingBonus**3+65*c.tacticsBonus**3)}));

export function dragonBloodAttributes(p:{attributes:PlayerAttributes;artifacts?:string[]},now=Date.now()):PlayerAttributes {const until=Math.max(0,...(p.artifacts||[]).filter(a=>a.startsWith("effect:dragon-blood:")).map(a=>Number(a.split(":")[2])||0));const strength=Math.min(1,Math.max(0,(until-now)/(8*86400000))),multiplier=1+.7*strength;return Object.fromEntries(Object.entries(p.attributes).map(([k,v])=>[k,Number(v)*multiplier])) as unknown as PlayerAttributes;}

export function conflictingBoots(artifacts:readonly string[],artifactId:string):boolean{return artifactId==='speed-boots'?artifacts.includes('seven-mile-boots'):artifactId==='seven-mile-boots'?artifacts.includes('speed-boots'):false;}
