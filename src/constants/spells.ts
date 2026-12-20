import {Race,PlayerAttributes} from '../types';
export interface Spell {id:string;name:string;race:Race|'all';level:number;mana:number;hours:number;cooldown:number;matches?:number;description:string;bonus:Partial<PlayerAttributes>;form?:number;immune?:boolean;craft?:string;matchEffect?:string;instant?:'heal'|'repair'|'potential'|'reveal'|'loan';allowedRaces?:Race[];seasonLimit?:boolean;targetRace?:Race;attributeSet?:Partial<PlayerAttributes>;temporaryGear?:boolean;immuneCharges?:number}
export const SPELLS:Spell[]=[
{"id": "cold-snap", "name": "Djardjos köldknäpp", "race": "elf", "level": 1, "mana": 5, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Kallar kyla över den valda matchen.", "matchEffect": "cold"},
{"id": "delirium", "name": "Delirium", "race": "elf", "level": 2, "mana": 100, "hours": 0, "cooldown": 0, "bonus": {}, "description": "En slumpmässig motståndare bland utespelarna flyttas till en annan ruta under den valda matchen. Förvirringen avslöjas inför avkast.", "matchEffect": "delirium"},
{"id": "brew-herbs", "name": "Örtbrygd", "race": "elf", "level": 2, "mana": 40, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Framställer en örtbrygd i klubbens förråd.", "craft": "herbal-brew"},
{"id": "druid-song", "name": "Druidens sång", "race": "elf", "level": 3, "mana": 100, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Låter gräs växa över planen under den valda matchen. Nimonimbus kan inte förändras.", "matchEffect": "grass"},
{"id": "herbal-cure", "name": "Niilimbuurs Örtkur", "race": "elf", "level": 3, "mana": 170, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Lindrar en egen spelares bestående matchslitage något.", "instant": "repair"},
{"id": "public-favor", "name": "Folkets gunst", "race": "human", "level": 1, "mana": 25, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Lockar fler åskådare till en hemmamatch i serien eller cupen. Kan inte användas på neutral plan eller i vänskapsmatcher.", "matchEffect": "crowd"},
{"id": "loan-charm", "name": "Lånehaj", "race": "human", "level": 2, "mana": 60, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Minskar räntedelen av lagets nästa lån. Själva lånebeloppet ändras inte.", "instant": "loan"},
{"id": "focus", "name": "Fokus", "race": "human", "level": 2, "mana": 50, "hours": 0, "cooldown": 0, "bonus": {"malvakt": 2, "speluppfattning": 1}, "description": "Skärper en spelares målvaktsspel och speluppfattning under den valda matchen."},
{"id": "commander", "name": "Fältherre", "race": "human", "level": 2, "mana": 38, "hours": 0, "cooldown": 0, "bonus": {"passning": 1, "markering": 1}, "description": "Stärker passningar och markering under den valda matchen."},
{"id": "national-hero", "name": "Nationens hjälte", "race": "human", "level": 3, "mana": 80, "hours": 0, "cooldown": 0, "bonus": {"skott": 1, "teknik": 1}, "description": "Stärker form, skott och teknik under den valda matchen.", "form": 1},
{"id": "grow-potential", "name": "Öka träningspotential", "race": "human", "level": 3, "mana": 170, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Ökar en egen spelares nuvarande träningspotential.", "instant": "potential"},
{"id": "craft-luck", "name": "Turamulett", "race": "human", "level": 3, "mana": 170, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Framställer en turamulett i klubbens förråd.", "craft": "luck-amulet"},
{"id": "iron-chain", "name": "Järnkedja", "race": "dwarf", "level": 1, "mana": 30, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Tynger bollens kedjor under den valda matchen. Passningar blir svårare, särskilt för otuffa spelare.", "matchEffect": "heavy-ball"},
{"id": "living-beard", "name": "Levande skägg", "race": "dwarf", "level": 1, "mana": 20, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Ett levande skägg avskräcker motståndare från att börja slagsmål med bäraren under den valda matchen.", "targetRace": "dwarf"},
{"id": "forge-glow", "name": "Smidesglöd", "race": "dwarf", "level": 2, "mana": 60, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Lånar en spelare kraften hos en vald rustning, ett törnearmband, gripstövlar eller en silverhandske under den valda matchen.", "temporaryGear": true},
{"id": "berserk", "name": "Bärsärkraseri", "race": "dwarf", "level": 2, "mana": 40, "hours": 0, "cooldown": 0, "bonus": {"aggressivitet": 4, "tuffhet": 2, "snabbhet": 2, "speluppfattning": -3, "teknik": -1}, "description": "Ger raseri, tålighet och fart under den valda matchen, på bekostnad av spelförståelse och teknik."},
{"id": "low-baskets", "name": "Sänkta korgar", "race": "dwarf", "level": 3, "mana": 100, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Sänker sidokorgarna under den valda matchen och hjälper dvärgar i båda lagen att nå dem.", "matchEffect": "low-baskets"},
{"id": "war-smith", "name": "Krigssmed", "race": "dwarf", "level": 3, "mana": 170, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Smider en mithrilrustning till förrådet. Kan utföras en gång per säsong.", "craft": "mithril", "seasonLimit": true},
{"id": "restless-spirits", "name": "Osaliga andar", "race": "orc", "level": 1, "mana": 20, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Arenans skräck +1 mot motståndarlaget under den valda matchen. Osaliga andar får motståndarna att tappa modet.", "matchEffect": "fear"},
{"id": "herab-heat", "name": "Herabs hetta", "race": "orc", "level": 1, "mana": 5, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Höjer hettan under den valda matchen.", "matchEffect": "heat"},
{"id": "doom-curse", "name": "Undergångens förbannelse", "race": "orc", "level": 2, "mana": 40, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Gör motståndarnas nya matchskador allvarligare under den valda matchen.", "matchEffect": "enemy-injuries"},
{"id": "brew-black", "name": "Svartbrygd", "race": "orc", "level": 2, "mana": 55, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Framställer en svartbrygd till klubbens förråd.", "craft": "black-brew"},
{"id": "ghorbutzz-curse", "name": "Ghorbutzz förbannelse", "race": "orc", "level": 3, "mana": 50, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Förvärrar nya skador hos båda lagen under den valda matchen.", "matchEffect": "all-injuries"},
{"id": "siicus-tattoos", "name": "Siicus tatueringar", "race": "orc", "level": 3, "mana": 170, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Framställer förtrollade tatueringar som kan skrämma otuffa motståndare.", "craft": "siicus-tattoos"},
{"id": "heal", "name": "Hela", "race": "elf", "level": 3, "mana": 15, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Läker ett aktuellt skadekors hos en egen spelare. Bestående slitage påverkas inte.", "instant": "heal"},
{"id": "reveal-potential", "name": "Visa Träningspotential", "race": "human", "level": 3, "mana": 20, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Avslöjar en egen spelares träningspotential för lagets ägare.", "instant": "reveal"},
{"id": "metal-armor", "name": "Metallbrynja", "race": "dwarf", "level": 3, "mana": 35, "hours": 0, "cooldown": 0, "bonus": {"tuffhet": 2}, "description": "Ger en spelare ökad tuffhet under den valda matchen."},
{"id": "oggmorph", "name": "Oggmorph", "race": "elf", "level": 3, "mana": 90, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Förvandlar en slumpmässig motståndare under den valda matchen: raseri och snabbhet väcks medan tålighet och andra färdigheter försvagas.", "matchEffect": "oggmorph", "attributeSet": {"aggressivitet": 16, "tuffhet": 0, "snabbhet": 16}},
{"id": "bloodlust", "name": "Blodlust", "race": "orc", "level": 2, "mana": 30, "hours": 0, "cooldown": 0, "bonus": {"aggressivitet": 4}, "description": "Väcker en spelares aggressivitet under den valda matchen."},
{"id": "dambrand-sight", "name": "Dambrands Sikte", "race": "dwarf", "level": 2, "mana": 32, "hours": 0, "cooldown": 0, "bonus": {"skott": 2}, "description": "Skärper en spelares skott under den valda matchen."},
{"id": "dedjim-wind", "name": "Dedjims Vind", "race": "human", "level": 1, "mana": 20, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Ökar vinden under den valda matchen.", "matchEffect": "wind-up"},
{"id": "lamliou-calm", "name": "Lamlious Lugn", "race": "dwarf", "level": 1, "mana": 15, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Dämpar vinden under den valda matchen.", "matchEffect": "wind-down"},
{"id": "mannberh-elixir", "name": "Mannberhs Elixir", "race": "elf", "level": 1, "mana": 20, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Lyfter en spelares form under den valda matchen.", "form": 1},
{"id": "monsoon", "name": "Monsun", "race": "human", "level": 2, "mana": 40, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Täcker matchen med täta moln, kraftigt regn och vind.", "matchEffect": "monsoon"},
{"id": "desert-storm", "name": "Ökenstorm", "race": "orc", "level": 2, "mana": 40, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Kallar hetta och stark vind över den valda matchen.", "matchEffect": "desert"},
{"id": "qimmic-night", "name": "Qimmics Natt", "race": "elf", "level": 2, "mana": 38, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Mörker gör långskotten svårare för båda lagen under den valda matchen.", "matchEffect": "night"},
{"id": "shaakram-whip", "name": "Shaakrams Piska", "race": "orc", "level": 3, "mana": 75, "hours": 0, "cooldown": 0, "bonus": {"kondition": 2}, "description": "Stärker hela lagets kondition under den valda matchen, även inkommande reserver.", "matchEffect": "team-stamina"},
{"id": "snowstorm", "name": "Snöstorm", "race": "dwarf", "level": 2, "mana": 40, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Kallar kyla, snö och stark vind över den valda matchen.", "matchEffect": "snow"},
{"id": "mushroom-incense", "name": "Svamprökelse", "race": "orc", "level": 2, "mana": 35, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Stärker lagandan under den valda matchen.", "matchEffect": "morale"},
 {id:'shadow-substitution',name:'Skuggbyte',race:'elf',level:2,mana:38,hours:24,cooldown:0,description:'Välj spelaren som ska lämna planen. Inför sista perioden ersätts spelaren av reserv 1 i samma ruta. Bytet uteblir om spelaren redan lämnat planen eller reserven inte är spelbar och tillgänglig.',bonus:{}},
 {id:'chain-prison',name:'Kedjefängelse',race:'dwarf',level:2,mana:38,hours:24,cooldown:0,description:'Under hela matchen spärrar runkedjor passningsvägarna från innermitt till båda ytteranfallen, för båda lagen. Andra passningar och löpningar är fortfarande möjliga.',bonus:{},matchEffect:'chains'},
 {id:'antimagic',name:'Antimagi',race:'all',level:3,mana:125,seasonLimit:true,hours:24,cooldown:0,description:'Bryter båda lagens besvärjelser under en match. Tillgänglig för alla raser. Artefakter påverkas inte.',bonus:{},matchEffect:'ward'},
 {id:'brew-dragon-blood',name:'Drakblodets rit',race:'orc',level:3,mana:170,seasonLimit:true,hours:0,cooldown:0,description:'Brygger ett drakblod till klubbens förråd. Kan utföras en gång per säsong.',bonus:{},craft:'dragon-blood'},
 {id:'sealed-baskets',name:'Niibrahms blockad',race:'dwarf',level:3,mana:170,seasonLimit:true,hours:24,cooldown:0,description:'Stänger sidokorgarna med runjärn under en match. Båda lagen måste söka andra vägar till poäng.',bonus:{},matchEffect:'baskets'},
 {id:'rage',name:'Blodsvrål',race:'orc',level:1,mana:10,hours:24,cooldown:0,description:'Väcker en spelares aggressivitet under en match. Fler strider betyder också större risker.',bonus:{"aggressivitet": 1}},
 {id:'raincall',name:'Regnkall',race:'elf',level:1,mana:16,hours:24,cooldown:48,description:'Kallar regn över en kommande match. Det hala underlaget försvårar löpningar för båda lagen.',bonus:{},matchEffect:'rain'},
 {id:'mistveil',name:'Dimslöja',race:'elf',level:2,mana:38,hours:24,cooldown:72,description:'Täcker planen med dimma och gör långa skott svårare för båda lagen.',bonus:{},matchEffect:'fog'},
 {id:'sunbreak',name:'Solbräck',race:'human',level:1,mana:16,hours:24,cooldown:48,description:'Skingrar oväder inför en match och ger klart väder.',bonus:{},matchEffect:'clear'},
 {id:'leafwind',name:'Lövvind',race:'elf',level:1,mana:12,hours:24,cooldown:24,description:'En lätt vind ger en spelare snabbare steg under nästa match.',bonus:{"snabbhet": 1}},
 {id:'clear-sight',name:'Klarblick',race:'elf',level:1,mana:14,hours:24,cooldown:24,description:'Skärper en spelares spelförståelse under den valda matchen.',bonus:{"speluppfattning": 1}},
 {id:'barkskin',name:'Barkhud',race:'elf',level:2,mana:35,hours:24,cooldown:48,description:'Gör en spelare tåligare och säkrare i markeringen.',bonus:{tuffhet:1.2,markering:.7}},
 {id:'moon-song',name:'Månsång',race:'elf',level:2,mana:40,hours:24,cooldown:48,description:'Stärker en spelares form och teknik tillfälligt.',bonus:{"teknik": 1},form:1},
 {id:'aura',matches:2,name:'Aura',race:'elf',level:3,mana:80,hours:24,cooldown:168,description:'Stärker en spelares form och egenskaper, särskilt konditionen, och skyddar mot alla nya skador under matchen. Verkar under två spelade seriematcher och även i vänskaps- och cupmatcher däremellan. Dessa förbrukar inte varaktigheten. Kan inte kombineras med drakblod.',bonus:{snabbhet:1,kondition:2,markering:1,passning:1,teknik:1,speluppfattning:1,skott:1,malvakt:1,aggressivitet:1,tuffhet:1},form:1,immune:true},
 {id:'courage',name:'Lejonmod',race:'human',level:1,mana:14,hours:24,cooldown:24,description:'Stärker en spelares tuffhet under den valda matchen.',bonus:{"tuffhet": 1}},
 {id:'banner',name:'Solbaner',race:'human',level:2,mana:40,hours:24,cooldown:48,description:'Höjer form och spelförståelse tillfälligt.',bonus:{"speluppfattning": 1},form:1},
 {id:'oath',name:'Kejsared',race:'human',level:3,mana:80,hours:24,cooldown:120,description:'Ger en spelare säkrare skott, passningar och teknik.',bonus:{skott:1,passning:1,teknik:1}},
 {id:'stone',name:'Stenfot',race:'dwarf',level:1,mana:12,hours:24,cooldown:24,description:'Ger fastare fotfäste i försvarsspelet.',bonus:{"markering": 1}},
 {id:'rune',name:'Järnruna',race:'dwarf',level:2,mana:40,hours:24,cooldown:48,description:'Stärker tålighet och målvaktskonst.',bonus:{"tuffhet": 1, "malvakt": 1}},
 {id:'mountain',name:'Bergets hjärta',race:'dwarf',level:3,mana:85,hours:24,cooldown:120,description:'Ger en spelare bergets uthållighet och hårdhet.',bonus:{kondition:1.3,tuffhet:1.3,markering:.8}},
 {id:'warcry',name:'Stridsrop',race:'orc',level:1,mana:12,hours:24,cooldown:24,description:'Ger en spelare kraft i skotten under den valda matchen.',bonus:{"skott": 1}},
 {id:'blood-moon',name:'Blodmåne',race:'orc',level:2,mana:35,hours:24,cooldown:48,description:'Väcker en spelares stridsvilja.',bonus:{tuffhet:1,aggressivitet:1}},
 {id:'red-storm',name:'Röd storm',race:'orc',level:3,mana:80,hours:24,cooldown:120,description:'Ger en spelare explosiv fart och skottkraft.',bonus:{"snabbhet": 2, "skott": 1}},
];
export function magicCapacity(budget:number){return budget<=0?0:Math.min(140,20+Math.floor(Math.sqrt(Math.max(0,budget))*1.2))}
export function magicLevel(budget:number){return budget<=0?0:budget>=10000?3:budget>=3000?2:1}
export function activeSpells(artifacts:string[]=[],now=Date.now()){return artifacts.filter(x=>x.startsWith('magic:')&&Number(x.split(':')[2])>0||x.startsWith('spell:')&&Number(x.split(':')[2])>now).map(x=>spellById(x.split(':')[1])).filter((s):s is Spell=>!!s&&!(s.id==='aura'&&hasDragonBlood(artifacts,now)))}

export function consumeMatchSpells(artifacts:string[]){return artifacts.flatMap(a=>{if(!a.startsWith('magic:'))return [a];const [tag,id,count]=a.split(':');return Number(count)>1?[tag+':'+id+':'+(Number(count)-1)]:[]})}

// Honour spells already paid for and keep old reports readable.
const retiredSpells:Spell[]=[
{"id": "rain-dance", "name": "Regndans", "race": "human", "level": 1, "mana": 5, "hours": 0, "cooldown": 0, "bonus": {}, "description": "Kallar regn över den valda matchen.", "matchEffect": "rain", "allowedRaces": ["human", "dwarf"]},
 {id:'stillwind',name:'Vindstilla',race:'dwarf',level:1,mana:16,hours:24,cooldown:48,description:'Lägger vinden över den kommande matchen. Bollbanorna blir mer förutsägbara.',bonus:{},matchEffect:'wind'},
 {id:'stormcall',name:'Stormrop',race:'orc',level:2,mana:38,hours:24,cooldown:72,description:'Piskar upp hård vind. Båda lagens skott påverkas av kastvindarna.',bonus:{},matchEffect:'wind'},
];
export function spellById(id:string){return retiredSpells.find(s=>s.id===id)??SPELLS.find(s=>s.id===(/^antimagic-(human|elf|dwarf|orc|goblin|troll)$/.test(id)?'antimagic':id));}

// Unbound legacy magic belongs to competitive matches. A newly cast spell starts
// at its selected fixture. Multi-match spells then span series and friendlies;
// only competitive appearances consume their remaining duration.
export function spellAppliesToFixture(a:string,f:{id:string;friendly?:boolean;cup?:boolean}){
 if(!a.startsWith('magic:')&&!a.startsWith('spell:'))return true;
 const [,id,count,target]=a.split(':');
 if(a.startsWith('magic:')&&(spellById(id)?.matches||1)>1&&Number(count)>0&&(!target||target==='series'||target==='friendly'))return true;
 return target===f.id||target===(f.friendly?'friendly':f.cup?'cup':'series')||(!target&&!f.friendly&&!f.cup);
}
export function artifactsForFixture(artifacts:string[],f:{id:string;friendly?:boolean;cup?:boolean}){return artifacts.filter(a=>spellAppliesToFixture(a,f));}
export function consumeFixtureSpells(artifacts:string[],f:{id:string;friendly?:boolean;cup?:boolean}){
 return artifacts.flatMap(a=>{if(!a.startsWith('magic:')||!spellAppliesToFixture(a,f))return [a];const [,id,count]=a.split(':');const remaining=Math.min(Number(count),spellById(id)?.matches||1);
  if((spellById(id)?.matches||1)>1&&(f.friendly||f.cup))return ['magic:'+id+':'+remaining+':series'];
  return remaining>1?['magic:'+id+':'+(remaining-1)+':'+(f.friendly?'friendly':'series')]:[];});
}

// A single-fixture spell expires with that fixture, even if its bearer stayed on the bench.
// Multi-match magic retains unused appearances and can continue in later fixtures.
export function clearFinishedFixtureSpells(artifacts:string[],finished:ReadonlySet<string>){
 return artifacts.flatMap(a=>{
  if(!a.startsWith('magic:'))return [a];
  const [,id,count,target]=a.split(':');
  if(!target||!finished.has(target))return [a];
  return (spellById(id)?.matches||1)>1?['magic:'+id+':'+count+':series']:[];
 });
}

export function spellAvailableToRace(s:Spell,race:Race,staff=false){return staff||s.race==='all'||s.race===race||!!s.allowedRaces?.includes(race)}
export const TEMPORARY_FORGE_ITEMS=['mithril','thorn-bracer','speed-boots','keeper-gloves'] as const;
export function hasDragonBlood(artifacts:string[],now=Date.now()){return artifacts.some(a=>a.startsWith('effect:dragon-blood:')&&Number(a.split(':')[2])>now)}

/** Match-local protection only: the caller owns usage, so it cannot leak into another match. */
export function consumeSpellProtection(artifacts:string[],used:Map<string,number>,playerId:number){
 for(const spell of activeSpells(artifacts)){const key=playerId+':'+spell.id,spent=used.get(key)||0;if(spell.immune||spent<(spell.immuneCharges||0)){used.set(key,spent+1);return spell.name;}}
 return null;
}

export function temporaryMatchEquipment(artifacts:string[]){
 const result=[...artifacts];for(const token of artifacts){const [tag,id,count,,gear]=token.split(':');if(tag==='magic'&&id==='forge-glow'&&Number(count)>0&&TEMPORARY_FORGE_ITEMS.includes(gear as any)&&!result.includes(gear))result.push(gear);}
 return result;
}

export function spellFixtureError(id:string,clubId:string,f:{homeId:string;neutral?:boolean;friendly?:boolean}){
 if(id!=='public-favor')return '';
 if(f.friendly)return 'Vänskapsmatcher spelas utan publik.';
 if(f.neutral||f.homeId!==clubId)return 'Folkets gunst kräver en hemmamatch i serien eller cupen.';
 return '';
}
