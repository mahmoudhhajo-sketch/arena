import {db} from '../db';
import {clubs} from '../db/schema';
import {records} from './records';
import {venueCatalog,standardVenue,fixtureVenue,bookingFee} from '../constants/venues';
import {CUP_FINAL_VENUE,CUP_SEMI_VENUE} from '../constants/cup';
import {FRIENDLY_VENUES} from '../constants/friendlies';
export async function venueDetails(id:string,userId?:string){
 const teams=await db.select().from(clubs),fixtures=[...await records('fixture'),...await records('cup-fixture'),...await records('friendly-fixture')];
 const venue:any=[...venueCatalog(teams),CUP_FINAL_VENUE,CUP_SEMI_VENUE,...FRIENDLY_VENUES,...fixtures.map(f=>standardVenue(f))].find(v=>v.id===id||v.name===id);
 if(!venue)throw Error('Arenan saknas.');
 const names=new Map(teams.map(t=>[t.id,t.name]));
 const bookings=fixtures.filter(f=>!f.cancelled&&(f.venueId?f.venueId===venue.id:!f.played&&fixtureVenue(f,teams).id===venue.id)).map(f=>({id:f.id,date:f.date,season:f.season||1,round:f.round,homeId:f.homeId,awayId:f.awayId,homeName:names.get(f.homeId)||'Tidigare lag',awayName:names.get(f.awayId)||'Tidigare lag',played:!!f.played,homeScore:f.played?f.homeScore:null,awayScore:f.played?f.awayScore:null,competition:f.friendly?'Vänskapsmatch':f.cup?'Kejsarcupen':f.division||'Seriematch'}));
 const owner=teams.find(t=>'club-'+t.id===venue.id),owned=!!owner&&owner.userId===userId;
 const ledger=owned?(await records('ledger')).filter(l=>l.clubId===owner!.id&&/uthyrning|återbetald arenahyra/i.test(l.category)):[];
 return {...venue,bookingFee:bookingFee(venue),bookings,owned,...(owned?{rentalIncome:ledger.reduce((sum,l)=>sum+Number(l.amount||0),0),rentalIncomeMonth:ledger.filter(l=>+new Date(l.date)>=Date.now()-30*86400000).reduce((sum,l)=>sum+Number(l.amount||0),0)}:{})};
}
