import {record,put} from './records';
import {laboratoryArtifact} from '../engine/arenaFacilities';
import {teamNews} from './newsStatistics';
/** Called inside the calendar transaction: one delivery per owned lab and week. */
export async function deliverLaboratory(club:any,at:Date,tx:any){
 const artifactId=laboratoryArtifact(club.arena,Math.floor(+at/(7*86400000)));if(!artifactId)return false;
 const id='laboratory-'+club.id+'-'+at.toISOString().slice(0,10);if(await record(id,tx))return false;
 await put('artifact-item',id,{artifactId,clubId:club.id,playerId:null,listed:false,acquiredAt:at.toISOString(),source:'alchemy-lab'},tx);
 await teamNews(tx,club.id,id,'Alkemisterna har levererat en brygd',(artifactId==='herbal-brew'?'En Örtbrygd':'En Svartbrygd')+' från arenans laboratorium finns nu i ditt förråd.');return true;
}
