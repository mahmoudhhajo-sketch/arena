import {createHash} from 'node:crypto';
// Independent, repeatable draws for adjacent player IDs and retried transactions.
export function formRoll(playerId:number,event:string){
 return createHash('sha256').update('form:'+event+':'+playerId).digest().readUInt32BE(0)/4294967296;
}
