import {coachesForSeason} from '../constants/seasonCoaches';
import {records} from './records';
import {db} from '../db';
export async function coachCatalog(season:number,tx:any=db){const overrides=new Map((await records('coach-profile',tx)).map(c=>[c.coachId,c]));return coachesForSeason(season).map(c=>{const p=overrides.get(c.id);return p?{...c,trainingBonus:p.trainingBonus,tacticsBonus:p.tacticsBonus,wage:p.wage}:c;});}
