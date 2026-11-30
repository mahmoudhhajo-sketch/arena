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
function legacyBalancedSchedule(ids:string[],random:()=>number=Math.random){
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

/** Preserve the opening fixture and spread all return meetings at least eight rounds apart.
 * Three cross-colour rounds bridge the odd nine-round halves without a back-to-back return. */
export function balancedSeasonSchedule(ids:string[],random:()=>number=Math.random,opening?:Array<[string,string]>){
 if(ids.length!==10)return legacyBalancedSchedule(ids,random);
 if(new Set(ids).size!==10)throw Error('Lagen måste vara unika.');
 const shuffle=<T,>(a:T[])=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const initial=opening||roundRobin(shuffle(ids))[0];
 if(initial.length!==5||new Set(initial.flat()).size!==10||initial.flat().some(id=>!ids.includes(id)))throw Error('Ogiltig premiäromgång.');
 const home=new Set(initial.map(p=>p[0])),reverse=(r:Array<[string,string]>)=>r.map(([a,b])=>[b,a] as [string,string]);
 for(let attempt=0;attempt<10000;attempt++){
  const pairs=shuffle(initial),left=pairs.map(p=>p[0]),right=pairs.map(p=>p[1]);
  const A=initial,B=left.map((a,i)=>[right[(i+1)%5],a] as [string,string]),C=left.map((a,i)=>[a,right[(i+2)%5]] as [string,string]);
  const key=(a:string,b:string)=>[a,b].sort().join('>'),used=new Set([...A,...B,...C].map(([a,b])=>key(a,b)));
  const edges=new Set<string>();for(let i=0;i<10;i++)for(let j=i+1;j<10;j++)if(!used.has(key(ids[i],ids[j])))edges.add(key(ids[i],ids[j]));
  function factor(remaining:Set<string>,depth:number):Array<Array<[string,string]>>|null{
   if(depth===0)return [];
   function match(todo:string[],pairs:Array<[string,string]>):Array<Array<[string,string]>>|null{
    if(!todo.length){const next=new Set(remaining);for(const [a,b]of pairs)next.delete(key(a,b));const tail=factor(next,depth-1);return tail?[pairs,...tail]:null;}
    const a=[...todo].sort((a,b)=>todo.filter(x=>remaining.has(key(a,x))).length-todo.filter(x=>remaining.has(key(b,x))).length)[0];
    for(const b of shuffle(todo.filter(b=>b!==a&&remaining.has(key(a,b))))){const result=match(todo.filter(x=>x!==a&&x!==b),[...pairs,[a,b]]);if(result)return result;}return null;
   }return match(ids,[]);
  }
  const found=factor(edges,6);if(!found)continue;const rest=shuffle(found);
  const weeks:Array<Array<Array<[string,string]>>> = [];
  for(let i=0;i<6;i+=2){const adjacent=new Map(ids.map(id=>[id,[] as string[]]));for(const [a,b]of [...rest[i],...rest[i+1]]){adjacent.get(a)!.push(b);adjacent.get(b)!.push(a);}const colors=new Map<string,boolean>();for(const id of ids)if(!colors.has(id)){colors.set(id,random()<.5);const queue=[id];for(let j=0;j<queue.length;j++)for(const next of adjacent.get(queue[j])!)if(!colors.has(next)){colors.set(next,!colors.get(queue[j]));queue.push(next);}}weeks.push([rest[i],rest[i+1]].map((r,j)=>r.map(([a,b])=>colors.get(a)===(j===0)?[a,b]:[b,a]) as Array<[string,string]>));}
  return [A,B,...weeks.flat(),C,reverse(A),...weeks.flat().map(reverse),reverse(B),reverse(C)];
 }
 throw Error('Kunde inte skapa ett balanserat schema med bevarad premiär.');
}
