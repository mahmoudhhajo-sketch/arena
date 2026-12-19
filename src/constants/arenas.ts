import {ArenaConfig} from '../types';
export const LANDSCAPES=[{name:'På en grässlätt',ara:0,skrack:0,cost:101000,rent:100},{name:'I en djup sänka i marken',ara:0,skrack:0,cost:141000,rent:300},{name:'I en grotta',ara:0,skrack:2,cost:504000,rent:2800},{name:'På en kulle',ara:0,skrack:0,cost:121000,rent:300},{name:'Träskmark',ara:0,skrack:0,cost:81000,rent:300},{name:'I tät skog',ara:0,skrack:0,cost:101000,rent:300}];
export const SURFACES=[{name:'Gräs',ara:1,skrack:0,cost:121000,rent:1500},{name:'Jord',ara:0,skrack:0,cost:81000,rent:300},{name:'Sten',ara:0,skrack:0,cost:121000,rent:300},{name:'Nimonimbus',ara:0,skrack:2,cost:403000,rent:3500}];
export const ARENA_TYPES=[{name:'Endast långsidor, 1 våning utan läktartak',capacity:30000,ara:0,skrack:0,cost:161000,rent:1000},{name:'Endast långsidor, 1 våning med läktartak',capacity:40000,ara:0,skrack:0,cost:222000,rent:1000},{name:'Hel arena, 1 våning utan läktartak',capacity:60000,ara:0,skrack:0,cost:302000,rent:2000},{name:'Hel arena, 1 våning med läktartak',capacity:75000,ara:1,skrack:0,cost:454000,rent:2000},{name:'Två våningar',capacity:100000,ara:2,skrack:1,cost:780000,rent:4000},{name:'Kejsarstorlek',capacity:120000,ara:3,skrack:3,cost:1200000,rent:6500},{name:'Rikets underverk',capacity:140000,ara:3,skrack:3,cost:2400000,rent:13000}];
export const ARENA_ADDITIONS=[{id:'training-ground',name:'Träningsanläggning',ara:0,skrack:0,cost:350000},{id:'alchemy-lab',name:'Alkemistlaboratorium',ara:0,skrack:0,cost:480000},{id:'heroes-hall',name:'Hjältarnas odödliga salar',ara:8,skrack:0,cost:1800000},{id:'abyss',name:'Avgrundsportens väktare',ara:0,skrack:8,cost:1800000},{id:'statues',name:'Hjältarnas statyallé',ara:3,skrack:0,cost:350000},{id:'banners',name:'Segerbaner i siden',ara:2,skrack:0,cost:160000},{id:'marble',name:'Marmorgallerier',ara:4,skrack:0,cost:600000},{id:'skulls',name:'Skallporten',ara:0,skrack:3,cost:300000},{id:'flames',name:'Eviga eldfat',ara:1,skrack:2,cost:280000},{id:'echo',name:'Dånande underjordiska valv',ara:0,skrack:4,cost:650000},{id:'dragons',name:'Drakarnas bronstorn',ara:3,skrack:3,cost:900000}];
export const MIN_ARENA_SEATS=15000;
export function arenaConfig(name:string,land:string,surface:string,type:string,seats?:number,extras:string[]=[]){
  if(seats!==undefined && seats<MIN_ARENA_SEATS) throw Error('Arenan måste ha minst 15 000 platser.');
  return priceArena(name,land,surface,type,seats,extras);
}

// Older arenas may have fewer seats and still count towards the upgrade.
export function existingArenaValue(a:ArenaConfig){
  return priceArena(a.name,a.landscape,a.underlag,a.typeDescription,a.capacity,a.additions).cost;
}
function priceArena(name:string,land:string,surface:string,type:string,seats?:number,extras:string[]=[]):ArenaConfig{const a=LANDSCAPES.find(v=>v.name===land),b=SURFACES.find(v=>v.name===surface),c=ARENA_TYPES.find(v=>v.name===type);if(!a||!b||!c)throw Error('Ogiltigt arenaval.');const capacity=seats??c.capacity;if(!Number.isInteger(capacity)||capacity<1000||capacity>c.capacity)throw Error('Välj mellan 1 000 och '+c.capacity+' platser.');if(!Array.isArray(extras)||new Set(extras).size!==extras.length||extras.some(id=>!ARENA_ADDITIONS.some(x=>x.id===id)))throw Error('Ogiltigt tillägg.');const additions=ARENA_ADDITIONS.filter(x=>extras.includes(x.id)),baseCost=a.cost+b.cost+c.cost*(.45+.55*capacity/c.capacity),sum=additions.reduce((s,x)=>s+x.cost,0);const prestige=c.capacity===140000?2*(a.cost+b.cost+1200000*(.45+.55*capacity/140000)+sum):baseCost+sum;return {name:name.trim(),landscape:a.name,underlag:b.name as any,capacity,typeDescription:c.name,additions:extras,ara:a.ara+b.ara+c.ara+additions.reduce((s,x)=>s+x.ara,0),skrack:a.skrack+b.skrack+c.skrack+additions.reduce((s,x)=>s+x.skrack,0),cost:Math.round(prestige),weeklyRent:arenaWeeklyCost({capacity,cost:prestige})};}

export function arenaWeeklyCost(a:{capacity:number;cost?:number}){return Math.round(2000+a.capacity*.35+Math.max(0,a.cost||0)*.005)}

export function arenaBuildCharge(current:ArenaConfig|null|undefined, next:ArenaConfig){
  // Price both designs at today's rates. Removing features never pays out gold.
  if(!current) return next.cost;
  return Math.max(0,next.cost-existingArenaValue(current));
}
