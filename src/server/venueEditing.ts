import {PLACES} from '../constants/geography';
import {setVenueOverrides} from '../constants/venues';
import {records} from './records';
export async function refreshVenueEdits(){setVenueOverrides((await records('venue-edit')).map(v=>({...v,id:v.venueId})));}
export function validateVenueEdit(input:any){
 const text=(key:string,min:number,max:number)=>{const v=String(input[key]??'').trim();if(v.length<min||v.length>max)throw Error('Kontrollera '+key+'.');return v;};
 const number=(key:string,max:number)=>{const v=Number(input[key]);if(input[key]===''||!Number.isSafeInteger(v)||v<0||v>max)throw Error('Ogiltigt värde för '+key+'.');return v;};
 const hometown=text('hometown',1,120);if(!PLACES.some(p=>p.name===hometown))throw Error('Välj en befintlig ort.');
 const underlag=text('underlag',1,30);if(!['Gräs','Sten','Jord','Nimonimbus'].includes(underlag))throw Error('Ogiltigt underlag.');
 const capacity=number('capacity',140000);if(capacity<1)throw Error('Arenan behöver minst en plats.');
 return {name:text('name',2,120),hometown,underlag,landscape:text('landscape',0,2000),typeDescription:text('typeDescription',0,4000),capacity,ara:number('ara',1000000),skrack:number('skrack',1000000),bookingPrice:number('bookingPrice',100000000)};
}
