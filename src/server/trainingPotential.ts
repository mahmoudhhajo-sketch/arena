import {db} from '../db';
import {players} from '../db/schema';
import {sql} from 'drizzle-orm';
import {record,put} from './records';
/** Freeze the old ID boundary; never reroll existing players on deployment or restart. */
export async function initializePotential120(){await db.transaction(async(tx:any)=>{
 await tx.execute(sql`SELECT pg_advisory_xact_lock(719120)`);
 const start=await record('training-potential-start',tx);if(start?.nineLevelStart!==undefined)return;
 const ids=await tx.select({id:players.id}).from(players);
 await put('system','training-potential-start',{...start,lastExistingId:start?.lastExistingId??Math.max(0,...ids.map((p:any)=>p.id)),nineLevelStart:Math.max(0,...ids.map((p:any)=>p.id)),nineLevelDate:new Date().toISOString()},tx);
});}
