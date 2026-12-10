import {db} from '../db';
import {worldState} from '../db/schema';
import {sql} from 'drizzle-orm';
import {weatherFor} from '../engine/weather';
/** The season's actual league dates anchor one shared annual cycle for every town and match. */
export async function seasonWeather(place:string,now=new Date(),tx:any=db){
 const [world]=await tx.select().from(worldState);
 const result=await tx.execute(sql`SELECT min(payload->>'date') AS first, max(payload->>'date') AS last FROM game_records WHERE kind='fixture' AND COALESCE((payload->>'season')::int,1)=${world?.season||1}`);
 const row=(result.rows||result)[0];
 const cycle=row?.first&&row?.last?{start:row.first,end:new Date(Date.parse(row.last)+10*86400000).toISOString()}:undefined;
 return weatherFor(place,now,cycle);
}
