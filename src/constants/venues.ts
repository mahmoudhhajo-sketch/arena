import {CUP_FINAL_VENUE,CUP_SEMI_VENUE} from './cup';
import {FRIENDLY_VENUES} from './friendlies';
import {ArenaConfig,Club} from '../types';
import {PLACES} from './geography';
// Local atlas release: stable arena IDs preserve bookings and historical references.
const venuePlaces=[
 ['Berunia','Kejsararenan'],['Berunia','Gryningsportens arena'],['Berunia','Kronans gård'],['Berunia','Vita murarnas vall'],
 ['Alymoon','Alymoons lövkrans'],['Alymoon','Månportens lund'],['Tvillingstäderna','Tvillingstädernas örnnäste'],['Tvillingstäderna','Tvillingvallen'],
 ['Larutappe','Larutappes järnport'],['Larutappe','Gillesgården'],['Clamklyte','Clamklytes klanvall'],['Clamklyte','Krigstrummornas gård'],
 ['Skeppsvye','Skeppsvyes saltvall'],['Skeppsvye','Hamnhuggets arena'],['Miltrand','Miltrands havsvall'],['Bortomgårda','Bortomgårdas kronvall'],
 ['Strandjorme','Strandjormes örngård'],['Låghiske','Låghiskes nätvall'],['Hillgrunby','Hillgrunbys stridsgård'],['Vemjelsen','Vemjelsens skogsgård'],
 ['Nätarhamn','Nätarhamns kajgård'],['Nordstorme','Nordstormes granitgård'],['Skogskymning','Skymningslunden'],['Stormråde','Stormrådes hammarring'],
 ['Vattnaglöd','Vattnaglöds grönvalv'],['Skogsmunte','Skogsmunte lövvalv'],['Gloume','Gloumes stengård'],['Björkebo','Björkebos björkvall'],
 ['Rödmossen','Rödmossens jordvall'],['Skrothåla','Skrothålas skrotring']
];
export const IMPERIAL_VENUES=venuePlaces.map(([town,name],i)=>{
 const race=PLACES.find(p=>p.name===town)?.race;
 const preferred=race==='elf'?'Gräs':race==='dwarf'?'Sten':race==='orc'?'Jord':['Gräs','Jord','Sten'][i%3];
 const underlag=i===0?'Nimonimbus':i===5?'Sten':i===19?'Jord':i===21?'Jord':preferred;
 return {id:'imperial-'+i,name,hometown:town,landscape:'Kejsardömets mark',underlag:underlag as ArenaConfig['underlag'],capacity:i===0?120000:i<=10?30000:i<=20?40000:50000+(i-21)*5000,typeDescription:'Kejsarens arena',ara:i===0?20:1+i%8,skrack:i===0?20:(i*3)%9,cost:0,weeklyRent:0};
});
export const CAPITAL_VENUES=[
 {id:'capital-alymoon',name:'Månkronans lund',ownerName:'Alymoons råd',hometown:'Alymoon',landscape:'Levande alvskog',underlag:'Gräs' as const,capacity:100000,typeDescription:'Alvernas huvudarena',ara:17,skrack:4,cost:0,weeklyRent:0},
 {id:'capital-skeppsvye',name:'Tvillingkronans valv',ownerName:'Tvillingstädernas råd',hometown:'Tvillingstäderna',landscape:'Tvillingstädernas arenaområde',underlag:'Nimonimbus' as const,capacity:100000,typeDescription:'Människornas huvudarena',ara:12,skrack:11,cost:0,weeklyRent:0},
 {id:'capital-larutappe',name:'Hammarsalen',ownerName:'Larutappes gillen',hometown:'Larutappe',landscape:'Bergshall',underlag:'Sten' as const,capacity:100000,typeDescription:'Dvärgarnas huvudarena',ara:12,skrack:12,cost:0,weeklyRent:0},
 {id:'capital-shraknek',name:'Klanernas käft',ownerName:'Clamklytes klanråd',hometown:'Clamklyte',landscape:'Östra bergens sluttningar',underlag:'Jord' as const,capacity:100000,typeDescription:'Orchernas huvudarena',ara:5,skrack:18,cost:0,weeklyRent:0},
];
export function standardVenue(f:{id:string}){const hash=[...f.id].reduce((a,c)=>a+c.charCodeAt(0),0);return {id:'standard-'+f.id,name:'Allmänna arenan '+(hash%900+100),landscape:'Allmän mark',underlag:['Gräs','Jord','Sten'][hash%3] as ArenaConfig['underlag'],capacity:30000,typeDescription:'Allmän matcharena',ara:hash%3,skrack:(hash+1)%3,cost:0,weeklyRent:0};}
let venueOverrides:Record<string,any>={};
export function setVenueOverrides(values:any[]){venueOverrides=Object.fromEntries(values.map(v=>[v.id,v]));}
export function bookingFee(v:any){if(Number.isSafeInteger(v.bookingPrice)&&v.bookingPrice>=0)return v.bookingPrice;return v.id?.startsWith('club-')&&Number.isInteger(v.rentalPrice)?v.rentalPrice:v.id?.startsWith('standard-')?0:Math.round((v.capacity*.2+(v.ara||0)**2*500+(v.skrack||0)**2*300)/100)*100}
export function venueCatalog(teams:any[]){return [...IMPERIAL_VENUES,...CAPITAL_VENUES,...teams.filter(c=>c.arena).map(c=>({...c.arena,id:'club-'+c.id,ownerName:c.name,ownerClubId:c.id,managerOwned:!c.isBot,hometown:c.hometown}))].map(v=>({...v,...venueOverrides[v.id]})).map(v=>({...v,bookingFee:bookingFee(v)}))}
export function fixtureVenue(f:any,teams:any[]){if(f.cup){if(f.round===9)return CUP_FINAL_VENUE;if(f.round===8)return CUP_SEMI_VENUE;const home=teams.find(c=>c.id===f.homeId);return home?.arena?{...home.arena,id:'club-'+home.id,hometown:home.hometown}:standardVenue(f);}if(f.friendly)return FRIENDLY_VENUES.find(v=>v.id===f.venueId)||FRIENDLY_VENUES[0];return venueCatalog(teams).find(a=>a.id===(f.venueId||'club-'+f.homeId))||standardVenue(f)}
