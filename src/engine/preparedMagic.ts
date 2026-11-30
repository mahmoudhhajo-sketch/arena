import {activeIds,SLOT_KEYS} from './lineup';
import {spellById} from '../constants/spells';
export type PreparedMagic={spellId:string;clubId:string;date?:string};
/** Mutates only the simulation's detached clubs, squads and weather. Never persisted. */
export function applyPreparedMagic(home:any,away:any,hp:any[],ap:any[],weather:any,surface:string,prepared:PreparedMagic[],random:()=>number){
 const notices:any[]=[];weather.injuryBoost={home:0,away:0};weather.magicFear={home:0,away:0};
 for(const cast of [...prepared].sort((a,b)=>(a.date||'').localeCompare(b.date||'')||a.spellId.localeCompare(b.spellId))){
  const spell=spellById(cast.spellId);if(!spell||![home.id,away.id].includes(cast.clubId))continue;
  const own=cast.clubId===home.id?home:away,enemy=cast.clubId===home.id?away:home,ownPlayers=cast.clubId===home.id?hp:ap,enemyPlayers=cast.clubId===home.id?ap:hp,side=cast.clubId===home.id?'home':'away',other=side==='home'?'away':'home';
  switch(spell.matchEffect){
   case 'rain':Object.assign(weather,{condition:'Regn',precipitation:2,cloudiness:95});break;
   case 'clear':Object.assign(weather,{condition:'Klart',precipitation:0,cloudiness:10,wind:2});break;
   case 'fog':weather.condition='Dimma';weather.cloudiness=95;break;
   case 'wind':weather.wind=spell.id==='stormcall'?14:0;break;
   case 'wind-up':weather.wind=Math.max(10,weather.wind+5);break;
   case 'wind-down':weather.wind=1;break;
   case 'cold':weather.temp-=8;break;
   case 'heat':weather.temp+=10;break;
   case 'monsoon':Object.assign(weather,{condition:'Kraftigt regn',precipitation:3,cloudiness:100,wind:14});break;
   case 'desert':Object.assign(weather,{condition:'Klart',precipitation:0,cloudiness:0,wind:14,temp:Math.max(30,weather.temp+10)});break;
   case 'snow':Object.assign(weather,{condition:'Snö',precipitation:3,cloudiness:100,wind:14,temp:Math.min(-5,weather.temp-10)});break;
   case 'night':weather.magicalDarkness=true;break;
   case 'grass':if(surface!=='Nimonimbus')surface='Gräs';break;
   case 'baskets':weather.basketsBlocked=true;break;
   case 'chains':weather.chainsBlocked=true;break;
   case 'heavy-ball':weather.heavyBall=true;break;
   case 'low-baskets':weather.lowBaskets=true;break;
   case 'fear':weather.magicFear[other]+=1;break;
   case 'crowd':weather.crowdMagic=true;break;
   case 'enemy-injuries':weather.injuryBoost[other]=Math.max(weather.injuryBoost[other],1+Math.floor(random()*2));break;
   case 'all-injuries':weather.injuryBoost.home=Math.max(weather.injuryBoost.home,2);weather.injuryBoost.away=Math.max(weather.injuryBoost.away,2);break;
   case 'morale':own.morale=Math.min(100,(own.morale??100)+20);break;
   case 'team-stamina':for(const p of ownPlayers)p.artifacts=[...p.artifacts,'magic:shaakram-whip:1'];break;
   case 'oggmorph':case 'delirium':{
    const starters=new Set(Object.entries(enemy.lineup.slots).filter(([slot])=>spell.matchEffect!=='delirium'||slot!=='goal').flatMap(([,assignment])=>activeIds(assignment)));const eligible=enemyPlayers.filter(p=>starters.has(p.id)&&!p.isDeceased&&p.currentInjury===0);if(!eligible.length)break;
    const target=eligible[Math.floor(random()*eligible.length)];let text='';
    if(spell.matchEffect==='oggmorph'){target.artifacts=[...target.artifacts,'magic:oggmorph:1'];text=target.name+' rycker till när Oggmorph drar genom kroppen. Rörelserna blir vilda och blixtsnabba, men den gamla stadgan är borta.';}
    else {const origin=SLOT_KEYS.find(k=>activeIds(enemy.lineup.slots[k]).includes(target.id))!;const options=SLOT_KEYS.filter(k=>k!==origin&&k!=='goal'&&activeIds(enemy.lineup.slots[k]).length<2);if(!options.length)break;const destination=options[Math.floor(random()*options.length)];enemy.lineup.slots[origin]={...enemy.lineup.slots[origin],activePlayerIds:activeIds(enemy.lineup.slots[origin]).filter(id=>id!==target.id)};enemy.lineup.slots[destination]={...enemy.lineup.slots[destination],slotKey:destination,activePlayerIds:[...activeIds(enemy.lineup.slots[destination]),target.id]};const names:Record<string,string>={'goal':'målrutan','0-0':'ytteranfallet','0-1':'inneranfallet','0-2':'ytteranfallet','1-0':'yttermittfältet','1-1':'innermittfältet','1-2':'yttermittfältet','2-0':'ytterförsvaret','2-1':'innerförsvaret','2-2':'ytterförsvaret'};text=target.name+' hör Deliriums viskningar och vandrar bort från '+names[origin]+' till '+names[destination]+'. Lagkamraternas rop når inte fram före avkast.';}
    notices.push({id:'magic-target-'+cast.clubId+'-'+spell.id,period:0,minute:0,type:'PREMATCH',teamSide:other,playerId:target.id,playerName:target.name,text,important:true});break;
   }
  }
 }
 return {surface,notices};
}
export function heavyBallFactor(toughness:number){return .65+.35*Math.min(1,Math.max(0,toughness)/16)}
