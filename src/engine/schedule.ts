export function fixtureDates(after=new Date(),count=18):string[]{
 const dates:string[]=[];const d=new Date(after);d.setUTCHours(12,0,0,0);
 while(dates.length<count){const day=d.getUTCDay();if(day===2||day===5){
 const localHour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Stockholm',hour:'2-digit',hour12:false}).format(d));
 const kick=new Date(d);kick.setUTCHours(19-(localHour-12),0,0,0);if(kick>after)dates.push(kick.toISOString());}d.setUTCDate(d.getUTCDate()+1);}
 return dates;
}
export function roundRobin(ids:string[]){let rotation=[...ids];const rounds:Array<Array<[string,string]>>=[];for(let r=0;r<ids.length-1;r++){const pairs:Array<[string,string]>=[];for(let i=0;i<ids.length/2;i++){const a=rotation[i],b=rotation[ids.length-1-i];const flip=i===0?r%2===1:r%2===0;pairs.push(flip?[b,a]:[a,b]);}rounds.push(pairs);rotation=[rotation[0],rotation[rotation.length-1],...rotation.slice(1,-1)];}return [...rounds,...rounds.map(r=>r.map(([a,b])=>[b,a] as [string,string]))];}

/** Random double round robin: every Tuesday/Friday pair gives each club one
 * home and one away match. Pairing two rounds yields disjoint even cycles;
 * a two-colouring gives opposite venues to every club in that week. */
export function balancedSeasonSchedule(ids:string[],random:()=>number=Math.random){
 if(ids.length<2||ids.length%2||new Set(ids).size!==ids.length)throw Error('Serien måste ha ett jämnt antal unika lag.');
 const shuffled=[...ids];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
 const first=roundRobin(shuffled).slice(0,ids.length-1);
 for(let i=first.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[first[i],first[j]]=[first[j],first[i]];}
 const result:Array<Array<[string,string]>>=[],returns:Array<Array<[string,string]>>=[];
 for(let r=0;r+1<first.length;r+=2){
  const adjacent=new Map(ids.map(id=>[id,[] as string[]]));
  for(const [a,b] of [...first[r],...first[r+1]]){adjacent.get(a)!.push(b);adjacent.get(b)!.push(a);}
  const color=new Map<string,boolean>();
  for(const id of shuffled)if(!color.has(id)){
   color.set(id,random()<.5);const queue=[id];
   for(let k=0;k<queue.length;k++)for(const neighbor of adjacent.get(queue[k])!){
    if(!color.has(neighbor)){color.set(neighbor,!color.get(queue[k]));queue.push(neighbor);}
    else if(color.get(neighbor)===color.get(queue[k]))throw Error('Ogiltig veckoparning.');
   }
  }
  const week=first.slice(r,r+2).map((pairs,index)=>pairs.map(([a,b])=>(color.get(a)===(index===0)?[a,b]:[b,a]) as [string,string]));
  result.push(...week);returns.push(...week.map(pairs=>pairs.map(([a,b])=>[b,a] as [string,string])));
 }
 const last=first[first.length-1].map(([a,b])=>(random()<.5?[a,b]:[b,a]) as [string,string]);
 return [...result,last,last.map(([a,b])=>[b,a] as [string,string]),...returns];
}
