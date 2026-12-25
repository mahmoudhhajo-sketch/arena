import {calculatePlayerPositionRatings} from './positionRatings';
import type {Player} from '../types';

// Maximum-weight assignment. Rows are ten distinct field slots and five
// bench places. Dummy players keep missing places at zero.
export function strength(players:Player[]){
 const scores=players.filter(p=>!p.isMercenary&&!p.isDeceased).map(p=>{
  const r=calculatePlayerPositionRatings(p,false);
  const a=[r.goalBox,...r.matrix.flat()];
  return [...a,...Array(5).fill(Math.max(...a)/2)];
 });
 const n=Math.max(15,scores.length);
 const zeros=()=>Array<number>(n+1).fill(0);
 const u=zeros(),v=zeros(),owner=zeros(),path=zeros();
 for(let i=1;i<=15;i++){
  owner[0]=i;
  const min=zeros().fill(Infinity),used=zeros();
  let j=0;
  do{
   used[j]=1;
   const row=owner[j];
   let delta=Infinity,next=0;
   for(let k=1;k<=n;k++)if(!used[k]){
    const cost=-(scores[k-1]?.[row-1]??0)-u[row]-v[k];
    if(cost<min[k]){min[k]=cost;path[k]=j;}
    if(min[k]<delta){delta=min[k];next=k;}
   }
   for(let k=0;k<=n;k++){
    if(used[k]){u[owner[k]]+=delta;v[k]-=delta;}
    else min[k]-=delta;
   }
   j=next;
  }while(owner[j]);
  do{const prev=path[j];owner[j]=owner[prev];j=prev;}while(j);
 }
 let first=0,bench=0;
 for(let j=1;j<=scores.length;j++){
  const slot=owner[j];
  if(slot>10)bench+=scores[j-1][slot-1]*2;
  else if(slot)first+=scores[j-1][slot-1];
 }
 return {first:first/10,bench:bench/5,index:Math.round((first+bench/2)*.8*10)/10};
}
