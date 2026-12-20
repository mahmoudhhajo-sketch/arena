import {luckCommentary,spellCommentary} from './magicCommentary';
import {applyPreparedMagic,heavyBallFactor,PreparedMagic} from './preparedMagic';
import {flightProbability,dragonFearStrength} from './fear';
import {arenaFearCommentary} from './arenaAtmosphere';
import {cupDecision} from './cup';
import {cantaniringRetaliation,cantaniringCommentary} from './cantaniring';

// Keep decisive interventions at their existing rate; ordinary ball actions get half that chance.
export function luckAmuletProbability(reason: string): number {
  return ['avslut', 'skott', 'duell', 'skada'].includes(reason) ? .35 : .175;
}

import {weatherEffects} from './weather';
import {attendanceDemand,arenaConfidence} from './economy';
import {describeEvent} from './commentary';
import {activeSpells,SPELLS,spellById,consumeSpellProtection,temporaryMatchEquipment} from '../constants/spells';
import {effectiveAttributes} from '../constants/market';
import {
  Club,
  DetailedCategoryStats,
  DetailedFightStats,
  FieldSlotAssignment,
  MatchEvent,
  MatchPeriodResult,
  MatchReport,
  PitchUnderlag,
  Player,
  TacticsConfig,
  TeamMatchStats,
} from '../types';

import {activeIds, reserveIds} from './lineup';
import {chainBlocksPass} from './tacticalMagic';

// Simple seeded PRNG for deterministic simulation
export class SeededRNG {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed % 2147483647;
    if (this.seed <= 0) this.seed += 2147483646;
  }

  next(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(min + this.next() * (max - min + 1));
  }
}

export interface ActivePlayerState {
  player: Player;
  slotKey: string;
  fieldRow: number; // -1 for goalBox, 0 = attack, 1 = midfield, 2 = defense
  fieldCol: number; // 0 = left, 1 = center, 2 = right
  currentInjury: number;
}

function emptyCategoryStats(): DetailedCategoryStats {
  return { antal: 0, lyckade: 0, lyckadeProcent: 0, viktat: 0 };
}

function emptyFightStats(): DetailedFightStats {
  return { antal: 0, startade: 0, vunna: 0, vunnaProcent: 0, viktat: 0 };
}

function emptyTeamStats(): TeamMatchStats {
  return {
    lopningar: emptyCategoryStats(),
    brytningar: emptyCategoryStats(),
    passningar: emptyCategoryStats(),
    mottagningar: emptyCategoryStats(),
    skott: emptyCategoryStats(),
    korgskott: emptyCategoryStats(),
    uppkast: { antal: 0, vunna: 0, vunnaProcent: 0, viktat: 0 },
    raddningar: emptyCategoryStats(),
    korgraddningar: emptyCategoryStats(),
    slagsmal: emptyFightStats(),
  };
}

function finalizeCategory(cat: DetailedCategoryStats) {
  cat.lyckadeProcent = cat.antal > 0 ? Math.round((cat.lyckade / cat.antal) * 1000) / 10 : 0;
}

export function cellStrength(values:number[]):number {
 const [best=0,second=0]=values.slice().sort((a,b)=>b-a);
 // The second player contributes 50–80% of their own strength; equal skill gives the best coordination.
 return best + second*(.5+.3*(best>0?second/best:0));
}
// Smooth, unbounded skill comparison: a huge mismatch is not flattened to 75/95%.
export function contestProbability(a:number,b:number){const x=Math.pow(Math.max(0,a)+.35,1.7),y=Math.pow(Math.max(0,b)+.35,1.7);return x/(x+y)}
export function surfaceRaceFactor(race:string,underlag:PitchUnderlag){
 if(underlag==='Nimonimbus'||race==='human'||race==='goblin'||race==='troll')return 1;
 const preferred=race==='elf'?'Gräs':race==='dwarf'?'Sten':race==='orc'?'Jord':null;
 return underlag===preferred?1.04:.98;
}
export function simulateMatch(
  homeClub: Club,
  awayClub: Club,
  homePlayers: Player[],
  awayPlayers: Player[],
  seed = Date.now(),
  underlag: PitchUnderlag = 'Gräs',
  weatherInput?: { temp: number; condition: string; wind: number; cloudiness?:number; precipitation?:number; cup?:boolean;neutral?:boolean;attendanceClub?:any;basketsBlocked?:boolean;chainsBlocked?:boolean;spells?:string[];magicCasters?:PreparedMagic[];preparedMagic?:PreparedMagic[] },
  crowdEffects:{portSurcharge:number;fanFactor:number}={portSurcharge:0,fanFactor:1},
  fixtureAdjustment?: {losingSide: "home"|"away";stopMinute:number}
): MatchReport {
  const rng = new SeededRNG(seed);
  const magicProtectionUsed=new Map<string,number>();

  const weather:NonNullable<typeof weatherInput> = weatherInput ? structuredClone(weatherInput) : {
    temp: 6 + rng.nextInt(-3, 14),
    condition: rng.next() > 0.6 ? 'Regn' : rng.next() > 0.3 ? 'Molnigt' : 'Klart',
    wind: rng.nextInt(1, 8),
  };

  // All spell mutations live inside detached match inputs, never in stored player skills.
  homeClub=structuredClone(homeClub);awayClub=structuredClone(awayClub);homePlayers=structuredClone(homePlayers);awayPlayers=structuredClone(awayPlayers);
  for(const p of [...homePlayers,...awayPlayers])p.artifacts=temporaryMatchEquipment(p.artifacts);
  const appliedMagic=applyPreparedMagic(homeClub,awayClub,homePlayers,awayPlayers,weather,underlag,weatherInput?.preparedMagic||[],()=>rng.next());underlag=appliedMagic.surface as PitchUnderlag;
  const attendance=Math.min(homeClub.arena?.capacity||30000,(weather as any)?.friendly?0:Math.round(calculateAttendance(weatherInput?.attendanceClub?{...homeClub,...weatherInput.attendanceClub}:homeClub,awayClub,(homeClub.lineup?.intrade??8)+crowdEffects.portSurcharge,homeClub.arena?.capacity||30000,rng.next())*crowdEffects.fanFactor*((weather as any).crowdMagic?1.15:1)));
  // Build active field squads (Starters & Reserves)
  function buildSquad(
    club: Club,
    allPlayers: Player[],
    side: 'home' | 'away'
  ): {
    active: ActivePlayerState[];
    reservesBySlot: Map<string, Player[]>;
    walkover: boolean;
  } {
    const active: ActivePlayerState[] = [];
    const reservesBySlot = new Map<string, Player[]>();
    const usedIds = new Set<number>();
    const allActiveIds=new Set(Object.values(club.lineup?.slots||{}).flatMap(activeIds));
    const morale=1;

    // The manager's formation is authoritative. Never auto-fill empty slots.
    // Each cell can contain two active players plus two ordered reserves.
    const slots = club.lineup?.slots || {};
    for (const [slotKey, assignment] of Object.entries(slots)) {
      if (!assignment) continue;

      for (const starterId of activeIds(assignment)) {
        const candidates=[starterId,...reserveIds(assignment)];
        const p=candidates.map(id=>allPlayers.find(pl=>pl.id===id&&!usedIds.has(id)&&pl.currentInjury===0&&!pl.isDeceased)).find(Boolean);
        if (p) {
          let fieldRow = 1;
          let fieldCol = 1;
          if (slotKey === 'goal') {
            fieldRow = side === 'home' ? 2 : 0;
            fieldCol = 1;
          } else {
            const [row, col] = slotKey.split('-').map(Number);
            fieldRow = Number.isFinite(row) ? (side==='away'?2-row:row) : 1;
            fieldCol = Number.isFinite(col) ? (side==='away'?2-col:col) : 1;
          }

          active.push({
            player: { ...p, form:Math.min(16,p.form+activeSpells(p.artifacts).reduce((a,s)=>a+(s.form||0),0)), attributes:Object.fromEntries(Object.entries(effectiveAttributes(p)).map(([k,v])=>[k,v*morale])) as any },
            slotKey,
            fieldRow,
            fieldCol,
            currentInjury: 0,
          });
          usedIds.add(p.id);
        }
      }

      for (const reserveId of reserveIds(assignment)) {
        const reserve = allPlayers.find(
          (pl) => pl.id === reserveId && pl.currentInjury === 0 && !pl.isDeceased
        );
        if (reserve && !allActiveIds.has(reserve.id) && !usedIds.has(reserve.id)) {
          reservesBySlot.set(slotKey, [...(reservesBySlot.get(slotKey)||[]),reserve]);

        }
      }
    }

    const walkover = active.length < 6;
    return { active, reservesBySlot, walkover };
  }

  const homeSquad = buildSquad(homeClub, homePlayers, 'home');
  const awaySquad = buildSquad(awayClub, awayPlayers, 'away');

  const initialLineups={home:homeSquad.active.map(a=>({id:a.player.id,number:a.player.shirtNumber,name:a.player.name,slot:a.slotKey,position:a.player.nominalPosition})),away:awaySquad.active.map(a=>({id:a.player.id,number:a.player.shirtNumber,name:a.player.name,slot:a.slotKey,position:a.player.nominalPosition}))};
  const individualStats:Record<number,any>={};
  for(const [side,squad] of [['home',homePlayers],['away',awayPlayers]] as const)for(const p of squad)individualStats[p.id]={id:p.id,name:p.name,race:p.race,number:p.shirtNumber,side,stats:emptyTeamStats()};
  const inc=(p:ActivePlayerState,k:string,field='antal')=>{individualStats[p.player.id].stats[k][field]++};
  const fatigue=new Map<number,number>();
  const climate=weatherEffects(weather,underlag);
  let activePeriod=0;
  const homeMorale=(homeClub as any).morale??100,awayMorale=(awayClub as any).morale??100;
  const moraleWinner=homeMorale>awayMorale?'home':awayMorale>homeMorale?'away':null;
  const clubFor=(p:ActivePlayerState)=>homeSquad.active.includes(p)?homeClub:awayClub;
  const focused=(club:Club)=>Object.values(club.lineup?.tactics||{}).filter(t=>t!=='Normal').length;
  const tacticalFactor=(p:ActivePlayerState)=>{const own=clubFor(p),opponent=own===homeClub?awayClub:homeClub;return 1+Math.max(0,own.coach?.tacticsBonus||0)*.012+focused(opponent)*.015;};
  const effort=(p:ActivePlayerState,cost:number)=>fatigue.set(p.player.id,(fatigue.get(p.player.id)||0)+cost*(10/Math.max(1,(homeSquad.active.some(a=>a.player.id===p.player.id)?homeSquad:awaySquad).active.length))*climate.fatigueFactor/(1+p.player.attributes.kondition*.14));
  const computerFactor=(p:ActivePlayerState,k:string)=>{const own=clubFor(p),other=own===homeClub?awayClub:homeClub;return own.isBot===true&&other.isBot===false&&!['tuffhet','aggressivitet','kondition'].includes(k)?.85:1;};
  const skill=(p:ActivePlayerState,k:string)=>Math.max(0,Number((p.player.attributes as any)[k]))*(.75+p.player.form/64)*Math.max(.55,1-(fatigue.get(p.player.id)||0))*(weatherInput?.neutral||k==='aggressivitet'||k==='tuffhet'?1:arenaConfidence(p.player.attributes.tuffhet,homeClub.arena?.ara||0,homeClub.arena?.skrack||0,attendance,homeSquad.active.includes(p)).multiplier)*surfaceRaceFactor(p.player.race,underlag)*(activePeriod===5&&moraleWinner===(homeSquad.active.includes(p)?'home':'away')?1.10:1)*(k==='markering'?tacticalFactor(p):1)*computerFactor(p,k);
  const local=(squad:ActivePlayerState[],row:number,col:number)=>squad.filter(p=>p.slotKey!=='goal'&&p.fieldRow===row&&p.fieldCol===col);
  const pickWeighted=(pool:ActivePlayerState[],weights:number[])=>{let roll=rng.next()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++){roll-=weights[i];if(roll<=0)return pool[i]}return pool[pool.length-1]};
  // Missing players make every non-violent ball contest harder. Local marking and
  // support still matter separately, so a superior player can overcome the odds.
  const playerSide=(p:ActivePlayerState):'home'|'away'=>homeSquad.active.includes(p)?'home':'away';
  const numberFactor=(side:'home'|'away')=>{const own=(side==='home'?homeSquad:awaySquad).active.length,other=(side==='home'?awaySquad:homeSquad).active.length;return Math.max(.76,Math.min(1.18,1+(own-other)*.045))};
  const distance=(p:ActivePlayerState,row:number,col:number)=>Math.abs(p.fieldRow-row)+Math.abs(p.fieldCol-col);
  const choose=(squad:ActivePlayerState[],row:number,col:number)=>{const out=squad.filter(p=>p.slotKey!=='goal'),pool=out.length?out:squad;return pickWeighted(pool,pool.map(p=>(.3+(p.slotKey.startsWith('0-')&&!p.slotKey.endsWith('-1')?skill(p,'snabbhet')*.32+skill(p,'speluppfattning')*.08:skill(p,'speluppfattning')*(p.slotKey.endsWith('-1')?.4:.08))+skill(p,'teknik')*.3+skill(p,'snabbhet')*.3)/Math.pow(1+distance(p,row,col),3)))};
  const support=(squad:ActivePlayerState[],actor:ActivePlayerState,k:string)=>Math.max(0,cellStrength(local(squad,actor.fieldRow,actor.fieldCol).map(p=>skill(p,k)))-skill(actor,k));
  const markingPressure=(p:ActivePlayerState,row:number,col:number)=>(skill(p,'markering')+.3*skill(p,'snabbhet')+.15*skill(p,'speluppfattning'))/Math.pow(1+distance(p,row,col),2.7);
  const pressure=(squad:ActivePlayerState[],row:number,col:number)=>cellStrength(squad.filter(p=>p.slotKey!=='goal').map(p=>markingPressure(p,row,col)));
  const primaryMarker=(squad:ActivePlayerState[],row:number,col:number)=>{const out=squad.filter(p=>p.slotKey!=='goal'),pool=out.length?out:squad;return pickWeighted(pool,pool.map(p=>.01+markingPressure(p,row,col)))};
  const lane=(side:'home'|'away',row:number)=>{const tactic=(side==='home'?homeClub:awayClub).lineup?.tactics?.spelvag;const defenders=side==='home'?awaySquad.active:homeSquad.active;const attackers=side==='home'?homeSquad.active:awaySquad.active;const weights=[0,1,2].map(col=>(attackers.some(p=>p.fieldCol===col&&Math.abs(p.fieldRow-row)<=1)?1:.35)*(tactic==='Kant'?(col===1?.75:1.7):tactic==='Mitten'?(col===1?2.4:.9):1)/(1+pressure(defenders,row,col)*.05));let roll=rng.next()*weights.reduce((a,b)=>a+b,0);for(let col=0;col<3;col++){roll-=weights[col];if(roll<=0)return col}return 2;};
  const chance=(a:number,b:number)=>rng.next()<contestProbability(a,b);
  const weighted=(p:ActivePlayerState,key:string,a:number,b:number,other?:ActivePlayerState,otherKey?:string)=>{if(key!=='slagsmal'){const side=playerSide(p);a*=numberFactor(side);b*=numberFactor(other?playerSide(other):side==='home'?'away':'home')}const probability=contestProbability(a,b);let success=rng.next()<probability;if(success&&other&&luck(other,['skott','korgskott'].includes(key)?'skott':key==='slagsmal'?'duell':'brytning'))success=false;else if(!success&&luck(p,['skott','korgskott'].includes(key)?'avslut':key==='slagsmal'?'duell':'boll'))success=true;individualStats[p.player.id].stats[key].viktat+=(Number(success)-probability)*100;if(other&&otherKey)individualStats[other.player.id].stats[otherKey].viktat+=(Number(!success)-(1-probability))*100;return success;};
  const unavailable=new Set<number>();
  const homeStats = emptyTeamStats();
  const awayStats = emptyTeamStats();
  const events: MatchEvent[] = [];
  let luckPeriod=0,luckMinute=0;
  const luckUses=new Map<number,number>();
  // Same average heat (.95), much less match-wide amplification of violence.
  const matchHeat=.8+.3*rng.next();
  const luck=(p:ActivePlayerState,reason:string)=>{
   const side=homeSquad.active.includes(p)?'home':'away';
   if(!p.player.artifacts.includes('luck-amulet')||(luckUses.get(p.player.id)||0)>=2||rng.next()>=luckAmuletProbability(reason))return false;
   luckUses.set(p.player.id,(luckUses.get(p.player.id)||0)+1);
   events.push({id:'luck-'+p.player.id+'-'+luckUses.get(p.player.id),period:luckPeriod,minute:luckMinute,type:'LUCK',teamSide:side,playerId:p.player.id,playerName:p.player.name,text:luckCommentary(p.player.name,reason,[p.player.id,luckPeriod,luckMinute,luckUses.get(p.player.id),reason].join(':')),important:true} as any);
   return true;
  };
  let ballHolder:number|undefined,lastPossession:string|undefined;
  let lastPass:{id:number;receiver:number;side:string;minute:number;weighted:number}|null=null;
  const assist=(shooter:ActivePlayerState,side:string,minute:number)=>{
    if(!lastPass||lastPass.side!==side||lastPass.receiver!==shooter.player.id||minute-lastPass.minute>1.5||lastPass.id===shooter.player.id)return {};
    const p=individualStats[lastPass.id];p.assists=(p.assists||0)+1;p.assistWeighted=(p.assistWeighted||0)+lastPass.weighted;
    return {assistPlayerId:p.id,assistPlayerName:p.name};
  };
  const periodScores: MatchPeriodResult[] = [];
  const homeInjuries: Array<{ playerName: string; severity: number; playerId?: number }> = [];
  const awayInjuries: Array<{ playerName: string; severity: number; playerId?: number }> = [];

  for(const [side,club,ps] of [['home',homeClub,homePlayers],['away',awayClub,awayPlayers]] as const)for(const p of ps.filter(p=>p.isMercenary&&!p.isDeceased))events.push({id:'mercenary-'+side+'-'+p.id,period:0,minute:0,type:'PREMATCH',teamSide:side,playerId:p.id,playerName:p.name,text:club.name+' låter täckelset falla: '+p.name+' har hyrts in som fribrytare för kvällens drabbning.',important:true} as any);
  for(const [side,ps] of [['home',homePlayers],['away',awayPlayers]] as const)for(const p of ps.filter(p=>!p.isDeceased))for(const spell of activeSpells(p.artifacts))events.push({id:'magic-'+side+'-'+p.id+'-'+spell.id,period:0,minute:0,type:'PREMATCH',teamSide:(weatherInput?.magicCasters||weatherInput?.preparedMagic||[]).find(c=>c.spellId===spell.id)?.clubId===homeClub.id?'home':(weatherInput?.magicCasters||weatherInput?.preparedMagic||[]).find(c=>c.spellId===spell.id)?.clubId===awayClub.id?'away':side,playerId:p.id,playerName:p.name,text:spellCommentary(spell,p.name),important:true} as any);
  for(const [side,squad] of [['home',homeSquad],['away',awaySquad]] as const){const eligible=new Set([...squad.active.map(p=>p.player.id),...Array.from(squad.reservesBySlot.values()).flat().map(p=>p.id)]);for(const p of (side==='home'?homePlayers:awayPlayers).filter(p=>eligible.has(p.id)))if(p.artifacts.some(a=>a.startsWith('effect:dragon-blood:')&&Number(a.split(':')[2])>Date.now()))events.push({id:'dragon-'+p.id,period:0,minute:0,type:'PREMATCH',teamSide:side,playerId:p.id,playerName:p.name,text:p.name+' bär ännu drakblodets hetta i ådrorna. Brygdens kraft följer spelaren in i matchen.',important:true} as any);}
  events.push(...appliedMagic.notices);
  for(const [index,cast] of (weatherInput?.magicCasters||weatherInput?.preparedMagic||[]).entries()){if(!(weatherInput?.spells||[]).includes(cast.spellId))continue;const side=cast.clubId===homeClub.id?'home':cast.clubId===awayClub.id?'away':null;if(!side)continue;events.push({id:'magic-arena-'+cast.spellId+'-'+index,period:0,minute:0,type:'PREMATCH',teamSide:side,text:spellCommentary(spellById(cast.spellId)||{id:cast.spellId,name:cast.spellId,description:''}),important:true} as any);}
  if(crowdEffects.portSurcharge>0)events.push({id:'imperial-gates',period:0,minute:0,type:'PREMATCH',teamSide:'neutral',text:'Kejsarens män väntar vid arenans portar. Deras extra avgift får en del av supportrarna att vända hem innan avkast.',important:true} as any);
  // Check walkover condition (Section 12 & 53)
  const adminWO=(weather as any)?.administrativeWO;
  if (adminWO || homeSquad.walkover || awaySquad.walkover) {
    const homeWon = adminWO ? !adminWO.home : awaySquad.walkover;
    const finalScore = adminWO?.home && adminWO?.away ? {home:0,away:0} : homeWon ? { home: 5, away: 0 } : { home: 0, away: 5 };
    events.push({
      id: 'walkover',
      period: 1,
      minute: 0,
      type: 'MATCH_END',
      teamSide: homeWon ? 'home' : 'away',
      text: adminWO ? (adminWO.home&&adminWO.away?"Båda lagen lämnar WO. Inga seriepoäng delas ut.":(homeWon?awayClub:homeClub).name+" är inaktivt och lämnar WO. "+(homeWon?homeClub:awayClub).name+" vinner med 5–0.") : homeWon
        ? `${awayClub.name} kunde inte ställa upp med minst 6 spelare och förlorar på walkover (5-0)!`
        : `${homeClub.name} kunde inte ställa upp med minst 6 spelare och förlorar på walkover (0-5)!`,
      scoreAfter: finalScore,
    });


    return {
      engineVersion:41,id: `match-${seed}`,
      date: new Date().toISOString().replace('T', ' ').substring(0, 19),
      division: homeClub.division || 'Kejsarserien',
      arenaName: homeClub.arena?.name || 'Mintrion',
      weather,
      attendance,portSurcharge:crowdEffects.portSurcharge,
      ticketPrice: homeClub.lineup?.intrade ?? 8,
      homeClub: { id: homeClub.id, name: homeClub.name, race: homeClub.race },
      awayClub: { id: awayClub.id, name: awayClub.name, race: awayClub.race },
      periodScores,
      finalScore,
      events,
      homeStats,
      awayStats,
      tactics: {
        home: homeClub.lineup?.tactics || { uppspel: 'Normal', spelvag: 'Normal', skytte: 'Normal' },
        away: awayClub.lineup?.tactics || { uppspel: 'Normal', spelvag: 'Normal', skytte: 'Normal' },
      },
      injuries: { home: [], away: [] },
      ballDistribution: [
        [10, 15, 10],
        [10, 20, 10],
        [10, 10, 5],
      ],
      startingLineups: {
        home: initialLineups.home,
        away: initialLineups.away,
      },
    };
  }

  // Ball distribution counters (3x3 grid)
  const cellTouches = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];

  let totalHomeMatchPoints = 0;
  let totalAwayMatchPoints = 0;

  // 5 PERIODS SIMULATION (Section 14 & 53)
  let forfeit:'home'|'away'|null=null;
  // Optional administrator scenario, supplied only by the server for one fixture.
  // No option means exactly the ordinary engine path, including RNG consumption.
  const adjustmentSquad=fixtureAdjustment?.losingSide==='away'?awaySquad:homeSquad;
  const adjustmentPlan:Array<{id:number;minute:number}>=[];
  if(fixtureAdjustment){
    const active=adjustmentSquad.active.map(p=>({id:p.player.id,slot:p.slotKey})),queues=new Map([...adjustmentSquad.reservesBySlot].map(([k,v])=>[k,v.map(p=>p.id)])),out=new Set<number>();
    while(active.length>5){
      const i=Math.floor(rng.next()*active.length),target=active[i];adjustmentPlan.push({id:target.id,minute:0});out.add(target.id);
      const queue=queues.get(target.slot)||[];let replacement:number|undefined;
      while(queue.length&&replacement===undefined){const id=queue.shift()!;if(!out.has(id)&&!active.some(p=>p.id===id))replacement=id;}
      if(replacement!==undefined)target.id=replacement;else active.splice(i,1);
    }
    adjustmentPlan.forEach((p,i)=>p.minute=adjustmentPlan.length===1?fixtureAdjustment.stopMinute:Math.round(2+(fixtureAdjustment.stopMinute-2)*i/(adjustmentPlan.length-1)));
  }
  let adjustmentIndex=0;

  for (let period = 1; period <= (weatherInput?.cup?6:5); period++) {
    if(period===6){const raw=periodScores.reduce((n,p)=>n+p.homeRawPoints-p.awayRawPoints,0);if(totalHomeMatchPoints!==totalAwayMatchPoints||raw!==0)break;events.push({id:'cup-extra',period:6,minute:75,type:'PREMATCH',teamSide:'neutral',text:'Lika i perioder och lika i poäng. Kejsarcupen avgörs i en extra period på femton minuter.',important:true} as any);}
    activePeriod=period;
    if(period===5){
      for(const [side,squad,club,players] of [['home',homeSquad,homeClub,homePlayers],['away',awaySquad,awayClub,awayPlayers]] as const){
        for(const outgoing of [...squad.active]){
          if(!activeSpells(outgoing.player.artifacts).some(s=>s.id==='shadow-substitution'))continue;
          const reserveId=reserveIds(club.lineup.slots[outgoing.slotKey])[0];
          const sub=players.find(p=>p.id===reserveId&&!p.isDeceased&&p.currentInjury===0&&!unavailable.has(p.id)&&!squad.active.some(a=>a.player.id===p.id));
          if(!sub){events.push({id:'shadow-missed-'+outgoing.player.id,period,minute:60,type:'PREMATCH',teamSide:side,playerId:outgoing.player.id,playerName:outgoing.player.name,text:outgoing.player.name+' väntar vid skuggornas rand, men den utsedda förstareserven är inte tillgänglig. Skuggbytet uteblir.',important:true} as any);continue;}
          const old=outgoing.player;unavailable.add(old.id);
          const morale=1;
          outgoing.player={...sub,form:Math.min(16,sub.form+activeSpells(sub.artifacts).reduce((a,s)=>a+(s.form||0),0)),attributes:Object.fromEntries(Object.entries(effectiveAttributes(sub)).map(([k,v])=>[k,v*morale])) as any};
          events.push({id:'shadow-sub-'+old.id,period,minute:60,type:'SUBSTITUTION',teamSide:side,playerId:sub.id,playerName:sub.name,opponentPlayerId:old.id,opponentPlayerName:old.name,slot:outgoing.slotKey,shirtNumber:sub.shirtNumber,text:'Inför sista perioden drar en slöja av lövskuggor över planen. '+old.name+' kliver ur skenet och '+sub.name+' tar spelarens plats genom Skuggbyte.',important:true} as any);
        }
      }
    }
    for(const [id,value] of fatigue)fatigue.set(id,value*.75);
    let homeRaw = 0;
    let awayRaw = 0;

    // Basket ownership resets each period (Section 13 & 53)
    let leftBasketOwner: 'home' | 'away' | null = null;
    let rightBasketOwner: 'home' | 'away' | null = null;

    events.push({
      id: `p${period}-start`,
      period,
      minute: (period - 1) * 15,
      type: 'PERIOD_START',
      teamSide: 'neutral',
      text: `Period ${period} blåses igång av domaren.`,
    });

    const resetPositions=()=>{for(const [side,squad] of [['home',homeSquad],['away',awaySquad]] as const)for(const a of squad.active){const [row,col]=a.slotKey==='goal'?[2,1]:a.slotKey.split('-').map(Number);a.fieldRow=side==='away'?2-row:row;a.fieldCol=side==='away'?2-col:col;}};
    // Helper: Execute Uppkast (jump ball)
    function doUppkast(min: number): 'home' | 'away' {
      luckPeriod=period;luckMinute=min;
      resetPositions();ballHolder=undefined;lastPass=null;lastPossession=undefined;
      homeStats.uppkast.antal++;
      awayStats.uppkast.antal++;

      const central=(squad:ActivePlayerState[])=>{const mids=squad.filter(p=>p.slotKey==='1-1');const pool=mids.length?mids:squad.filter(p=>p.slotKey!=='goal');return (pool.length?pool:squad).sort((a,b)=>(skill(b,'teknik')*.65+skill(b,'speluppfattning')*.35)-(skill(a,'teknik')*.65+skill(a,'speluppfattning')*.35)).slice(0,mids.length?2:1)};
      const hMids=central(homeSquad.active),aMids=central(awaySquad.active),hCandidate=pickWeighted(hMids,hMids.map(p=>skill(p,'teknik')*.65+skill(p,'speluppfattning')*.35+.01)),aCandidate=pickWeighted(aMids,aMids.map(p=>skill(p,'teknik')*.65+skill(p,'speluppfattning')*.35+.01));
      const jump=(m:ActivePlayerState[])=>cellStrength(m.map(p=>(skill(p,'teknik')*.65+skill(p,'speluppfattning')*.35)*(p.slotKey==='1-1'?1:.45)));
      const homeWins=weighted(hCandidate,'uppkast',jump(hMids),jump(aMids),aCandidate,'uppkast');
      for(const p of [...hMids,...aMids])inc(p,'uppkast');inc(homeWins?hCandidate:aCandidate,'uppkast','vunna');
      const winner=homeWins?'home':'away';
      if (winner === 'home') {
        homeStats.uppkast.vunna++;
        events.push({
          id: `uppkast-${period}-${min}-${rng.nextInt(1, 9999)}`,
          period,
          minute: min,
          type: 'UPPKAST',
          teamSide: 'home',
          playerId: hCandidate.player.id,
          playerName: hCandidate.player.name,
          text: `${hCandidate.player.name} vinner uppkastet med en elegant teknisk manöver!`,
        });
      } else {
        awayStats.uppkast.vunna++;
        events.push({
          id: `uppkast-${period}-${min}-${rng.nextInt(1, 9999)}`,
          period,
          minute: min,
          type: 'UPPKAST',
          teamSide: 'away',
          playerId: aCandidate.player.id,
          playerName: aCandidate.player.name,
          text: `${aCandidate.player.name} kastar sig upp och sliter åt sig den kedjade bollen i uppkastet!`,
        });
      }
      return winner;
    }

    // Start with Uppkast
    let possession: 'home'|'away' = homeSquad.active.length&&awaySquad.active.length?doUppkast((period - 1) * 15):homeSquad.active.length?'home':'away';
    let ballRow = 1;
    let ballCol = lane(possession,1);

    // More ball-playing phases within the same fifteen minutes. Violence stays time-normalized.
    const phasesPerPeriod=36;
    for (let phase = 1; phase <= phasesPerPeriod; phase++) {
      const currentMinute = (period - 1) * 15 + Math.min(15, Math.floor((phase / phasesPerPeriod) * 15));
      luckPeriod=period;luckMinute=currentMinute;
      if(homeSquad.active.length<6||awaySquad.active.length<6){forfeit=forfeit??(homeSquad.active.length<6?'away':'home');events.push({id:'walkover-during',period,minute:currentMinute,type:'MATCH_END',teamSide:'neutral',text:`Domaren avbryter matchen: ${forfeit==='home'?awayClub.name:homeClub.name} har färre än sex spelbara spelare. ${forfeit==='home'?homeClub.name:awayClub.name} vinner på WO med 5–0.`,important:true} as any);break;}
      if(phase>1&&rng.next()<.09){possession=possession==='home'?'away':'home';ballHolder=undefined;lastPass=null;ballRow=1;ballCol=rng.nextInt(0,2);if(phase%3===0)events.push({id:'restart-'+period+'-'+phase,period,minute:currentMinute,type:'RESTART',teamSide:'neutral',text:'Bollen slits ur trängseln och studsar tillbaka mot mittzonen. Motståndarna kastar sig fram och tar hand om den lösa kedjan.',important:true} as any);}
      if(!weatherInput?.neutral&&(phase===8||phase===22)){const side=possession,squad=side==='home'?homeSquad:awaySquad;const p=squad.active[rng.nextInt(0,squad.active.length-1)];const mood=arenaConfidence(p.player.attributes.tuffhet,homeClub.arena?.ara||0,homeClub.arena?.skrack||0,attendance,side==='home');if(rng.next()<mood.fear){fatigue.set(p.player.id,(fatigue.get(p.player.id)||0)+.015);events.push({id:'fear-'+period+'-'+phase,period,minute:currentMinute,type:'ATMOSPHERE',teamSide:side,playerId:p.player.id,playerName:p.player.name,text:arenaFearCommentary(p.player.name,period,phase,p.player.id),important:true} as any)}else if(rng.next()<mood.courage+mood.support){events.push({id:'courage-'+period+'-'+phase,period,minute:currentMinute,type:'ATMOSPHERE',teamSide:side,playerId:p.player.id,playerName:p.player.name,text:p.player.name+' rätar på ryggen under arenans segerbaner. Med nytt mod vågar spelaren söka en öppning i motståndarnas uppställning.',important:true} as any)}}
      if(phase===8||phase===22){
        for(const [side,squad,opponents] of [['home',homeSquad,awaySquad],['away',awaySquad,homeSquad]] as const){
          if(squad.active.length<6||opponents.active.length<6)break;
          const arenaPressure=(side==='away'&&!weatherInput?.neutral?(homeClub.arena?.skrack||0)*.4:0)+((weather as any).magicFear?.[side]||0);
          const sources=opponents.active.map(p=>({p,power:Math.max(dragonFearStrength(p.player.artifacts,Date.now())*p.player.attributes.tuffhet,p.player.artifacts.includes('siicus-tattoos')?5:0)})).filter(x=>x.power>0);
          if(!arenaPressure&&!sources.length)continue;
          const target=squad.active[rng.nextInt(0,squad.active.length-1)];
          const dragons=sources.filter(x=>Math.abs(x.p.fieldCol-target.fieldCol)<=1&&Math.abs(x.p.fieldRow-target.fieldRow)<=1).sort((a,b)=>b.power-a.power);
          const dragon=dragons[0],pressure=Math.max(arenaPressure,dragon?.power||0);
          if(pressure<=0||rng.next()>=flightProbability(target.player.attributes.tuffhet,pressure))continue;
          const old=target.player,slot=target.slotKey;unavailable.add(old.id);
          const fromDragon=(dragon?.power||0)>arenaPressure;const tattoo=fromDragon&&dragon.p.player.artifacts.includes('siicus-tattoos')&&!dragonFearStrength(dragon.p.player.artifacts,Date.now());
          events.push({id:'flee-'+period+'-'+phase+'-'+side,period,minute:currentMinute,type:'FLEE',teamSide:side,playerId:old.id,playerName:old.name,opponentPlayerId:fromDragon?dragon.p.player.id:undefined,opponentPlayerName:fromDragon?dragon.p.player.name:undefined,slot,text:tattoo?old.name+' ser Siicus tatueringar röra sig över '+dragon.p.player.name+' och flyr undan de blåvita mönstren.':fromDragon?old.name+' möter '+dragon.p.player.name+' och känner drakblodets glöd slå emot sig. Modet brister; med darrande händer släpper spelaren kedjan och flyr genom sidogrinden.':old.name+' stirrar mot arenans mörka valv. Läktarnas dån växer till ett hot som inte går att stänga ute. Till sist viker modet och spelaren lämnar planen, trots lagkamraternas rop.',important:true});
          const queue=squad.reservesBySlot.get(slot)||[];let sub:Player|undefined;
          while(queue.length&&!sub){const candidate=queue.shift()!;if(!unavailable.has(candidate.id)&&!squad.active.some(p=>p.player.id===candidate.id))sub=candidate;}
          if(sub){target.player={...sub,form:Math.min(16,sub.form+activeSpells(sub.artifacts).reduce((n,s)=>n+(s.form||0),0)),attributes:effectiveAttributes(sub)};
            events.push({id:'fear-sub-'+period+'-'+phase+'-'+side,period,minute:currentMinute,type:'SUBSTITUTION',teamSide:side,playerId:sub.id,playerName:sub.name,opponentPlayerId:old.id,opponentPlayerName:old.name,slot,shirtNumber:sub.shirtNumber,reason:'fear',text:sub.name+' tar ett djupt andetag och springer in på '+old.name+'s plats.',important:true} as any);
          }else squad.active.splice(squad.active.indexOf(target),1);
          if(ballHolder===old.id){ballHolder=undefined;lastPass=null;}
        }
        if(homeSquad.active.length<6||awaySquad.active.length<6){forfeit=homeSquad.active.length<6?'away':'home';events.push({id:'walkover-fear',period,minute:currentMinute,type:'MATCH_END',teamSide:'neutral',text:(forfeit==='home'?awayClub.name:homeClub.name)+' har färre än sex spelare kvar. Matchen avgörs på WO med 5–0.',important:true});break;}
      }
      cellTouches[ballRow][ballCol]++;

      const attackSquad = possession === 'home' ? homeSquad : awaySquad;
      const defendSquad = possession === 'home' ? awaySquad : homeSquad;
      const attackStats = possession === 'home' ? homeStats : awayStats;
      const defendStats = possession === 'home' ? awayStats : homeStats;
      const tactics = possession === 'home' ? homeClub.lineup?.tactics : awayClub.lineup?.tactics;

        const protect=(target:ActivePlayerState,side:'home'|'away')=>{const name=consumeSpellProtection(target.player.artifacts,magicProtectionUsed,target.player.id);if(!name)return false;events.push({id:'magic-shield-'+target.player.id+'-'+period+'-'+phase,period,minute:currentMinute,type:'ARTIFACT',teamSide:side,playerId:target.player.id,playerName:target.player.name,text:name+' flammar upp kring '+target.player.name+'. Slaget som skulle ha skadat spelaren hejdas av skenet.',important:true});return true;};
        const wound=(target:ActivePlayerState,squad:typeof homeSquad,side:'home'|'away',severity:number,suffix:string)=>{
          if(suffix&&protect(target,side))return;
          severity=Math.min(7,severity+((weather as any).injuryBoost?.[side]||0));
          const old=target.player,slot=target.slotKey;unavailable.add(old.id);
          (side==='home'?homeInjuries:awayInjuries).push({playerId:old.id,playerName:old.name,severity});
          const queue=squad.reservesBySlot.get(slot)||[];let sub:Player|undefined;
          while(queue.length&&!sub){const candidate=queue.shift()!;if(!unavailable.has(candidate.id)&&!squad.active.some(p=>p.player.id===candidate.id))sub=candidate}
          if(sub){const reserveMorale=1;target.player={...sub,form:Math.min(16,sub.form+activeSpells(sub.artifacts).reduce((a,s)=>a+(s.form||0),0)),attributes:Object.fromEntries(Object.entries(effectiveAttributes(sub)).map(([k,v])=>[k,v*reserveMorale])) as any};
            events.push({id:'sub-'+period+'-'+phase+suffix,period,minute:currentMinute,type:'SUBSTITUTION',teamSide:side,playerId:sub.id,playerName:sub.name,opponentPlayerId:old.id,opponentPlayerName:old.name,text:`${sub.name} sprang in när ${old.name} lämnade planen.`,slot,shirtNumber:sub.shirtNumber} as any);
          }else{squad.active.splice(squad.active.indexOf(target),1);events.push({id:'inj-'+period+'-'+phase+suffix,period,minute:currentMinute,type:'INJURY',teamSide:side,playerId:old.id,playerName:old.name,text:`${old.name} lämnade planen skadad. Laget fortsätter med en spelare mindre.`,slot} as any)}
          // Resolve simultaneous ring retaliation by the first team to lose its sixth player.
          if(squad.active.length<6&&!forfeit)forfeit=side==='home'?'away':'home';
        };

      // Either side can initiate violence, including a team without possession.
      const fightSide=rng.next()<.5?'home':'away',fightSquad=fightSide==='home'?homeSquad:awaySquad,opponentSquad=fightSide==='home'?awaySquad:homeSquad;
      const fightStats=fightSide==='home'?homeStats:awayStats,opponentStats=fightSide==='home'?awayStats:homeStats;
      const fighterCandidate = fightSquad.active[rng.nextInt(0,fightSquad.active.length-1)];
      if(fighterCandidate&&opponentSquad.active.length&&rng.next()<fightInitiationProbability(fighterCandidate.player.attributes.aggressivitet,matchHeat)*30/phasesPerPeriod){
        const defender=choose(opponentSquad.active,fighterCandidate.fieldRow,fighterCandidate.fieldCol);
        if(!(activeSpells(defender.player.artifacts).some(s=>s.id==='living-beard')&&rng.next()<.65)){
        inc(fighterCandidate,'slagsmal');inc(defender,'slagsmal');inc(fighterCandidate,'slagsmal','startade');
        fightStats.slagsmal.antal++;opponentStats.slagsmal.antal++;fightStats.slagsmal.startade++;
        effort(fighterCandidate,.025);effort(defender,.02);
        const ap=skill(fighterCandidate,'tuffhet')*.85+skill(fighterCandidate,'aggressivitet')*.15;
        const dp=skill(defender,'tuffhet')*.85+skill(defender,'aggressivitet')*.15;
        const attackingWins=weighted(fighterCandidate,'slagsmal',ap,dp,defender,'slagsmal');
        const winner=attackingWins?fighterCandidate:defender,loser=attackingWins?defender:fighterCandidate;
        const loserSquad=attackingWins?opponentSquad:fightSquad,winnerSide=attackingWins?fightSide:fightSide==='home'?'away':'home',loserSide=winnerSide==='home'?'away':'home';
        inc(winner,'slagsmal','vunna');(attackingWins?fightStats:opponentStats).slagsmal.vunna++;
        const injuryChance=injuryProbability(skill(winner,'tuffhet'),skill(loser,'tuffhet'));
        const injured=(!fixtureAdjustment||(loserSide!==fixtureAdjustment.losingSide&&(loserSquad.active.length>6||(loserSquad.reservesBySlot.get(loser.slotKey)||[]).some(p=>!unavailable.has(p.id)&&!loserSquad.active.some(a=>a.player.id===p.id)))))&&rng.next()<injuryChance&&!luck(loser,'skada')&&!protect(loser,loserSide);
        events.push({id:'fight-'+period+'-'+phase,period,minute:currentMinute,type:'FIGHT_RESULT',initiatorPlayerId:fighterCandidate.player.id,teamSide:winnerSide,playerName:winner.player.name,playerId:winner.player.id,opponentPlayerName:loser.player.name,opponentPlayerId:loser.player.id,text:injured?`${winner.player.name} vann närkampen. ${loser.player.name} blev liggande och behövde hjälp av bårbärarna.`:`${winner.player.name} fick övertaget mot ${loser.player.name}, men båda kunde fortsätta.`,important:injured} as any);
        const bearer=loser.player,retaliation=cantaniringRetaliation(bearer.artifacts,attackingWins,injured);
        if(injured)wound(loser,loserSquad,loserSide,injurySeverity(skill(winner,'tuffhet'),skill(loser,'tuffhet'),rng.next()),'');
        if(retaliation&&(!fixtureAdjustment||(winnerSide!==fixtureAdjustment.losingSide&&((attackingWins?fightSquad:opponentSquad).active.length>6)))){
          events.push({id:'cantaniring-'+period+'-'+phase,period,minute:currentMinute,type:'ARTIFACT',teamSide:loserSide,playerId:bearer.id,playerName:bearer.name,opponentPlayerId:winner.player.id,opponentPlayerName:winner.player.name,text:cantaniringCommentary(bearer.name,winner.player.name,period*31+phase+bearer.id),important:true});
          wound(winner,attackingWins?fightSquad:opponentSquad,winnerSide,retaliation,'-cantaniring');
        }
      }}
      if(fixtureAdjustment){
        const side=fixtureAdjustment.losingSide,squad=side==='home'?homeSquad:awaySquad,opponents=side==='home'?awaySquad:homeSquad,winnerSide=side==='home'?'away':'home';
        const due=adjustmentPlan[adjustmentIndex];
        if((due&&currentMinute>=due.minute)||currentMinute>=fixtureAdjustment.stopMinute){
          let budget=currentMinute>=fixtureAdjustment.stopMinute?100:1;
          while(budget-->0&&squad.active.length>5){
            const planned=adjustmentPlan[adjustmentIndex];
            const canReplace=(p:ActivePlayerState)=>(squad.reservesBySlot.get(p.slotKey)||[]).some(r=>!unavailable.has(r.id)&&!squad.active.some(a=>a.player.id===r.id));
            let target=squad.active.find(p=>p.player.id===planned?.id)||squad.active[rng.nextInt(0,squad.active.length-1)];
            if(squad.active.length===6&&currentMinute<fixtureAdjustment.stopMinute&&!canReplace(target)){
              const eligible=squad.active.filter(canReplace);if(!eligible.length)break;target=eligible[rng.nextInt(0,eligible.length-1)];
            }
            const fighter=choose(opponents.active,target.fieldRow,target.fieldCol);
            const ownStats=side==='home'?homeStats:awayStats,opponentStats=side==='home'?awayStats:homeStats;
            inc(target,'slagsmal');inc(fighter,'slagsmal');inc(fighter,'slagsmal','vunna');ownStats.slagsmal.antal++;opponentStats.slagsmal.antal++;opponentStats.slagsmal.vunna++;
            const initiator=target.player.artifacts.includes('cantaniring')?target:fighter;inc(initiator,'slagsmal','startade');(initiator===target?ownStats:opponentStats).slagsmal.startade++;
            const probability=contestProbability(skill(fighter,'tuffhet')*.85+skill(fighter,'aggressivitet')*.15,skill(target,'tuffhet')*.85+skill(target,'aggressivitet')*.15);
            individualStats[fighter.player.id].stats.slagsmal.viktat+=(1-probability)*100;individualStats[target.player.id].stats.slagsmal.viktat-=(1-probability)*100;
            effort(target,.02);effort(fighter,.025);
            events.push({id:'fight-'+period+'-'+phase+'-'+adjustmentIndex,period,minute:currentMinute,type:'FIGHT_RESULT',initiatorPlayerId:initiator.player.id,teamSide:winnerSide,playerId:fighter.player.id,playerName:fighter.player.name,opponentPlayerId:target.player.id,opponentPlayerName:target.player.name,text:fighter.player.name+' vann närkampen.',important:true} as any);
            wound(target,squad,side,injurySeverity(skill(fighter,'tuffhet'),skill(target,'tuffhet'),rng.next()),'-'+adjustmentIndex++);
          }
        }
      }
      if(homeSquad.active.length<6||awaySquad.active.length<6){forfeit=forfeit??(homeSquad.active.length<6?'away':'home');events.push({id:'walkover-during',period,minute:currentMinute,type:'MATCH_END',teamSide:'neutral',text:`Domaren avbryter matchen: ${forfeit==='home'?awayClub.name:homeClub.name} har färre än sex spelbara spelare. ${forfeit==='home'?homeClub.name:awayClub.name} vinner på WO med 5–0.`,important:true} as any);break;}

      // Action: Run, Pass, or Shoot based on field position and tactics
      if(lastPossession!==possession){ballHolder=undefined;lastPass=null;}lastPossession=possession;
      if(!attackSquad.active.some(p=>p.player.id===ballHolder)){
        const claimant=choose(attackSquad.active,ballRow,ballCol),reach=distance(claimant,ballRow,ballCol);
        if(reach>0){
          inc(claimant,'mottagningar');attackStats.mottagningar.antal++;
          if(rng.next()>contestProbability(skill(claimant,'snabbhet')/(1+reach),pressure(defendSquad.active,ballRow,ballCol))){possession=possession==='home'?'away':'home';ballHolder=undefined;continue}
          inc(claimant,'mottagningar','lyckade');attackStats.mottagningar.lyckade++;
        }
        ballHolder=claimant.player.id;claimant.fieldRow=ballRow;claimant.fieldCol=ballCol;effort(claimant,.014*reach);
      }
      const inAttackingThird = (possession === 'home' && ballRow === 0) || (possession === 'away' && ballRow === 2);
      const isMidfield = ballRow === 1;

      // Shooting Decision (Goal or Basket). Formation roles guide the decision,
      // but never forbid an improvised finish from midfield or defence.
      const decisionHolder=attackSquad.active.find(p=>p.player.id===ballHolder)||choose(attackSquad.active,ballRow,ballCol);
      const formationRow=decisionHolder.slotKey==='goal'?3:Number(decisionHolder.slotKey[0]);
      const formationCol=decisionHolder.slotKey==='goal'?1:Number(decisionHolder.slotKey[2]);
      const basketBias=tactics?.skytte==='Korg'?.62:tactics?.skytte==='Mål'?.38:isMidfield?.56:.44;
      // Restore basket attempts throughout open play. Requiring the ball to be
      // inside an outer midfield cell removed most attempts, even with basket tactics.
      // Field position and formation still govern shootingChance and the nearer basket.
      const wantsBasket = !(weather as any).basketsBlocked && rng.next() < basketBias;
      // Normal goals are chiefly finished by attackers. Backs instead take a
      // larger share of basket attempts, especially from their outer lanes.
      // Inner and outer attackers use the same factor for the large goal.
      const basketPositionFactor=formationRow===2?(formationCol===1?1.75:2.55):[1.2,.82,0,.08][formationRow];
      // Normal goals belong chiefly to the attacking line. Backs instead get
      // their larger attacking contribution through the nearby side baskets.
      const positionFactor=wantsBasket?basketPositionFactor:[1.55,.62,.16,.03][formationRow];
      const ballCarrier=decisionHolder;
      const availableFinisher=attackSquad.active.filter(p=>p!==ballCarrier&&p.slotKey[0]==='0'&&distance(p,ballRow,ballCol)<=1&&!chainBlocksPass(!!weather.chainsBlocked,period,possession,ballRow,ballCol,p.fieldRow,p.fieldCol))
        .reduce((best,p)=>Math.max(best,(skill(p,'skott')+.35)/(1+pressure(defendSquad.active,p.fieldRow,p.fieldCol)*.08)),0);
      const ownFinish=(skill(ballCarrier,'skott')+.35)/(1+pressure(defendSquad.active,ballRow,ballCol)*.08);
      // A midfielder can still finish, but usually serves an equally good, nearby forward.
      const serviceFactor=!wantsBasket&&formationRow!==0&&availableFinisher>0?Math.max(.35,.65-.25*Math.min(1.15,availableFinisher/ownFinish)):1;
      // A forward can beat the marker inside the attacking cell. This is a real
      // contest (and stamina cost), not a fictitious movement or a free statistic.
      let breakthrough=false;
      if(inAttackingThird&&formationRow===0&&rng.next()<(tactics?.uppspel==='Löpning'?.45:.3)){
        const marker=primaryMarker(defendSquad.active,ballRow,ballCol);
        inc(decisionHolder,'lopningar');attackStats.lopningar.antal++;
        inc(marker,'brytningar');defendStats.brytningar.antal++;
        effort(decisionHolder,underlag==='Jord'?.042:underlag==='Sten'?.037:.035);
        breakthrough=weighted(decisionHolder,'lopningar',skill(decisionHolder,'snabbhet')*climate.runFactor*tacticalFactor(decisionHolder)+skill(decisionHolder,'teknik')*.5+support(attackSquad.active,decisionHolder,'teknik'),pressure(defendSquad.active,ballRow,ballCol),marker,'brytningar');
        if(breakthrough){
          inc(decisionHolder,'lopningar','lyckade');attackStats.lopningar.lyckade++;
          events.push({id:`breakthrough-${period}-${phase}`,period,minute:currentMinute,type:'RUN_SUCCESS',teamSide:possession,playerId:decisionHolder.player.id,playerName:decisionHolder.player.name,text:`${decisionHolder.player.name} vek undan från sin bevakare och bröt fram mot målet inne i anfallsrutan.`});
        }else{
          inc(marker,'brytningar','lyckade');defendStats.brytningar.lyckade++;
          // Stopping the run does not always mean winning the ball. The forward
          // may protect it, shoot from the original spot or look for a pass.
          if(rng.next()<.4){possession=possession==='home'?'away':'home';ballHolder=undefined;lastPass=null;continue;}
        }
      }
      const shootingChance=Math.min(wantsBasket?.96:.9,(inAttackingThird?.8:isMidfield?.38:.06)*positionFactor+(breakthrough?.12:0))*serviceFactor;
      if ((wantsBasket||inAttackingThird||(isMidfield&&climate.longShotsAllowed))&&rng.next() < shootingChance) {

        if (wantsBasket) {
          // Basket shot (Korgskott)
          attackStats.korgskott.antal++;
          const shooter = attackSquad.active.find(p=>p.player.id===ballHolder)||choose(attackSquad.active,ballRow,ballCol);
          // Sidokorgen väljs efter läget på planen. Vem som för tillfället äger
          // korgarna påverkar varken spelarens skottbeslut eller valet av sida.
          const nearerBasket=ballCol===0?0:ballCol===2?2:rng.next()<.5?0:2;
          const sideBasketCol=nearerBasket;
          // Defender is wing midfielder on that side
          const basketDefenders = local(defendSquad.active,1,sideBasketCol);
          const basketRating=(p:ActivePlayerState)=>skill(p,'malvakt')*.7+skill(p,'snabbhet')*.3;
          const basketResponsibility=(p:ActivePlayerState)=>.1+skill(p,'malvakt');
          const directDefender = basketDefenders.length>1?pickWeighted(basketDefenders,basketDefenders.map(basketResponsibility)):basketDefenders[0];
          const defender = directDefender || choose(defendSquad.active,1,sideBasketCol);
          const basketReach=distance(defender,1,sideBasketCol);

          const shotSkill = ((weather as any).lowBaskets&&shooter.player.race==='dwarf'?2:0)+skill(shooter,'skott') * .7 - weather.wind*.08 + skill(shooter,'snabbhet') * 0.3 + rng.next() * 5;
          const saveSkill = ((basketDefenders.length?cellStrength(basketDefenders.map(basketRating)):basketRating(defender)) + rng.next() * 5)/(1+basketReach*.45);

          inc(shooter,'korgskott');effort(shooter,.012);
          const previousSaveWeight=individualStats[defender.player.id].stats.korgraddningar.viktat;
          if (weighted(shooter,'korgskott',Math.max(.1,shotSkill+support(attackSquad.active,shooter,'speluppfattning')-pressure(defendSquad.active,ballRow,ballCol)*.2),saveSkill*.55+.7+(activeSpells(defender.player.artifacts).some(s=>s.matchEffect==='baskets')?80:0),defender,'korgraddningar')) {
            inc(defender,'korgraddningar');defendStats.korgraddningar.antal++;
            inc(shooter,'korgskott','lyckade');
            attackStats.korgskott.lyckade++;
            if (possession === 'home') {
              homeRaw += 1;
              if (sideBasketCol === 0) leftBasketOwner = 'home';
              else rightBasketOwner = 'home';
            } else {
              awayRaw += 1;
              if (sideBasketCol === 0) leftBasketOwner = 'away';
              else rightBasketOwner = 'away';
            }

            shooter.player.basketGoals = (shooter.player.basketGoals || 0) + 1;

            events.push({
              id: `basket-${period}-${currentMinute}`,
              period,
              minute: currentMinute,
              shotRow:ballRow,shotCol:ballCol,type: 'GOAL_BASKET', ...assist(shooter,possession,currentMinute),
              teamSide: possession,
              playerId: shooter.player.id,
              playerName: shooter.player.name,
              text: `${shooter.player.name} kastar med grym precision den kedjade bollen rakt i sidokorgen! (1 poäng och korginnehav)`,
              scoreAfter: { home: homeRaw, away: awayRaw },
              basketsAfter: { leftOwner: leftBasketOwner, rightOwner: rightBasketOwner },
            });

            // Score always triggers Uppkast (Section 13 & 53)
            lastPass=null;ballHolder=undefined;possession = doUppkast(currentMinute);
            ballRow = 1;
            ballCol = lane(possession,1);
            continue;
          } else {
            // Split unsuccessful shots into genuine saves and off-target misses.
            // A separate deterministic draw preserves the match's scoring/random stream.
            let missHash=0;for(const ch of seed+'|'+period+'|'+phase+'|'+shooter.player.id)missHash=(Math.imul(missHash,31)+ch.charCodeAt(0))>>>0;
            const missShare=Math.max(.12,Math.min(.4,.30+weather.wind*.008-(skill(shooter,'skott')+skill(shooter,'teknik'))*.004));
            if((missHash%10000)/10000<missShare){
              individualStats[defender.player.id].stats.korgraddningar.viktat=previousSaveWeight;
              events.push({id:'basket-miss-'+period+'-'+phase,period,minute:currentMinute,type:'SHOT_BASKET',teamSide:possession,playerId:shooter.player.id,playerName:shooter.player.name,shotRow:ballRow,shotCol:ballCol,text:shooter.player.name+' skickade bollen förbi sidokorgen utan att någon försvarare rörde den.'} as any);
              possession=possession==='home'?'away':'home';continue;
            }
            inc(defender,'korgraddningar');defendStats.korgraddningar.antal++;
            inc(defender,'korgraddningar','lyckade');
            defendStats.korgraddningar.lyckade++;
            events.push({
              id: `basket-save-${period}-${currentMinute}`,
              period,
              minute: currentMinute,
              type: 'SAVE_BASKET',
              teamSide: possession === 'home' ? 'away' : 'home',
              playerName: defender.player.name, playerId: defender.player.id,
              text: `${defender.player.name} slänger sig heroiskt vid sidokorgen och blockerar korgskottet från ${shooter.player.name}!`,
            });
            possession = possession === 'home' ? 'away' : 'home';
            continue;
          }
        } else {
          // Normal Goal shot (Skott på mål)
          attackStats.skott.antal++;

          const shooter = attackSquad.active.find(p=>p.player.id===ballHolder)||choose(attackSquad.active,ballRow,ballCol);
          const keepers=defendSquad.active.filter(a=>a.slotKey==='goal');
          const keeperPresent=keepers.length>0;
          const keeperRating=(p:ActivePlayerState)=>skill(p,'malvakt')*.8+skill(p,'passning')*.2;
          const goalkeeper = keepers.length>1?pickWeighted(keepers,keepers.map(p=>.1+keeperRating(p))):keepers[0]||defendSquad.active[0];

          const shooterFormationRow=shooter.slotKey==='goal'?3:Number(shooter.slotKey[0]);
          const visionWeight=shooterFormationRow===0?.15:shooter.slotKey.endsWith('-1')?.25:.04;
          const shotRating = skill(shooter,'skott') * (inAttackingThird?.8:.5) * (weather.condition==='Dimma'||(weather as any).magicalDarkness?.75:1) - weather.wind*.06 + skill(shooter,'speluppfattning') * visionWeight;
          const saveRating = cellStrength(keepers.map(keeperRating));

          inc(shooter,'skott');if(keeperPresent){inc(goalkeeper,'raddningar');defendStats.raddningar.antal++;}effort(shooter,.012);
          if (weighted(shooter,'skott',Math.max(.1,shotRating+support(attackSquad.active,shooter,'speluppfattning')-pressure(defendSquad.active,ballRow,ballCol)*(breakthrough?.06:.2)),saveRating*1.05+(keeperPresent?(inAttackingThird?1:4.5):.2),keeperPresent?goalkeeper:undefined,'raddningar')) {
            inc(shooter,'skott','lyckade');
            attackStats.skott.lyckade++;

            // Normal goal scoring rules (Section 13 & 53):
            // 0 baskets owned: 3 pts
            // 1 basket owned: 4 pts
            // 2 baskets owned: 5 pts
            let basketsOwned = 0;
            if (possession === 'home') {
              if (leftBasketOwner === 'home') basketsOwned++;
              if (rightBasketOwner === 'home') basketsOwned++;
            } else {
              if (leftBasketOwner === 'away') basketsOwned++;
              if (rightBasketOwner === 'away') basketsOwned++;
            }

            const goalPoints = 3 + basketsOwned; // 3, 4, or 5 points!
            if (possession === 'home') homeRaw += goalPoints;
            else awayRaw += goalPoints;

            shooter.player.goals = (shooter.player.goals || 0) + 1;

            const bonusText =
              basketsOwned === 2
                ? `(5 poäng! Full korgbonus!)`
                : basketsOwned === 1
                ? `(4 poäng med 1 korgbonus!)`
                : `(3 poäng)`;

            events.push({
              id: `goal-${period}-${currentMinute}`,
              period,
              minute: currentMinute,
              longShot:!inAttackingThird,shotRow:ballRow,shotCol:ballCol,type: 'GOAL_NORMAL', ...assist(shooter,possession,currentMinute),
              teamSide: possession,
              playerId: shooter.player.id,
              playerName: shooter.player.name,
              opponentPlayerName: goalkeeper.player.name,
              text: `Bollens kedjor ven högljutt genom luften när ${shooter.player.name} dunkade bollen i mål bakom ${goalkeeper.player.name}! ${goalPoints} poäng ${bonusText}`,
              scoreAfter: { home: homeRaw, away: awayRaw },
              basketsAfter: { leftOwner: leftBasketOwner, rightOwner: rightBasketOwner },
            });

            // Score triggers Uppkast (Section 13 & 53)
            lastPass=null;ballHolder=undefined;possession = doUppkast(currentMinute);
            ballRow = 1;
            ballCol = lane(possession,1);
            continue;
          } else {
            if(keeperPresent){inc(goalkeeper,'raddningar','lyckade');defendStats.raddningar.lyckade++;}
            events.push({
              id: `save-${period}-${currentMinute}`,
              period,
              minute: currentMinute,
              longShot:!inAttackingThird,shotRow:ballRow,shotCol:ballCol,type: keeperPresent?'SAVE_NORMAL':'SHOT_NORMAL',
              teamSide: keeperPresent?(possession === 'home' ? 'away' : 'home'):possession,
              playerName: keeperPresent?goalkeeper.player.name:shooter.player.name, playerId: keeperPresent?goalkeeper.player.id:shooter.player.id,
              opponentPlayerName: keeperPresent?shooter.player.name:undefined,
              text: !keeperPresent?`${shooter.player.name} hade ett öppet mål framför sig, men avslutet for utanför. Ett förtvivlat rop hördes från bänken.`:`Målvakten ${goalkeeper.player.name} svarade för en sagolik räddning när ${shooter.player.name} drog på sitt kanonskott!`,
            });
            possession = possession === 'home' ? 'away' : 'home';
            continue;
          }
        }
      }

      // Ball progression: Run or Pass
      const actor=attackSquad.active.find(p=>p.player.id===ballHolder)||choose(attackSquad.active,ballRow,ballCol);
      const runBias=tactics?.uppspel==='Löpning'?.66:tactics?.uppspel==='Passning'?.34:.5;
      // At the end line, look for a forward instead of repeatedly running into the boundary.
      const forwardOutlet=(inAttackingThird||isMidfield)&&actor.slotKey[0]!=='0'&&attackSquad.active.some(p=>p!==actor&&p.slotKey[0]==='0'&&distance(p,ballRow,ballCol)<=1&&!chainBlocksPass(!!weather.chainsBlocked,period,possession,ballRow,ballCol,p.fieldRow,p.fieldCol));
      const prefersRun = rng.next()<Math.max(.2,Math.min(.8,runBias+(skill(actor,'snabbhet')-skill(actor,'passning'))*.015-pressure(defendSquad.active,ballRow,ballCol)*.008))*(forwardOutlet?.45:1);
      if (prefersRun) {
        // Run action (Löpning)
        attackStats.lopningar.antal++;
        const runner = actor;
        const marker = primaryMarker(defendSquad.active,ballRow,ballCol);

        inc(runner,'lopningar');inc(marker,'brytningar');defendStats.brytningar.antal++;effort(runner,underlag==='Jord'?.042:underlag==='Sten'?.037:.035);
        const runSuccess=weighted(runner,'lopningar',skill(runner,'snabbhet')*climate.runFactor*tacticalFactor(runner)+skill(runner,'teknik')*.5+support(attackSquad.active,runner,'teknik'),pressure(defendSquad.active,ballRow,ballCol),marker,'brytningar');

        if (runSuccess) {
          inc(runner,'lopningar','lyckade');
          attackStats.lopningar.lyckade++;
          ballHolder=runner.player.id;
          // Advance ball
          const direction=possession==='home'?-1:1,move=rng.next();
          if(move<.76){if(ballRow+direction>=0&&ballRow+direction<=2)ballRow+=direction;} // At the goal line, a forward run stays inside the attacking box.
          else if(move<.95)ballCol+=ballCol===0?1:ballCol===2?-1:rng.next()<.5?-1:1;
          else ballRow+=ballRow-direction>=0&&ballRow-direction<=2?-direction:direction;
          runner.fieldRow=ballRow;runner.fieldCol=ballCol;

          if (rng.next() > 0.25) {
            events.push({
              id: `run-${period}-${currentMinute}`,
              period,
              minute: currentMinute,
              type: 'RUN_SUCCESS',
              teamSide: possession,
              playerName: runner.player.name, playerId: runner.player.id,
              text: `${runner.player.name} tråcklade sig elegant förbi försvaret och avancerade framåt med bollen.`,
            });
          }
        } else {
          // Intercepted / tackled
          inc(marker,'brytningar','lyckade');defendStats.brytningar.lyckade++;
          possession = possession === 'home' ? 'away' : 'home';
          if (rng.next() > 0.35) {
            events.push({
              id: `tackle-${period}-${currentMinute}`,
              period,
              minute: currentMinute,
              type: 'INTERCEPTION',
              teamSide: possession,
              playerName: marker.player.name, playerId: marker.player.id,
              text: `${marker.player.name} satte in en resolut tackling och bröt framstöten!`,
            });
          }
        }
      } else {
        // Pass action (Passning)
        attackStats.passningar.antal++;
        const passer = actor;
        const desiredCol=lane(possession,ballRow),allReceivers=attackSquad.active.filter(p=>p!==passer&&!chainBlocksPass(!!weather.chainsBlocked,period,possession,ballRow,ballCol,p.fieldRow,p.fieldCol));
        const near=allReceivers.filter(p=>distance(p,ballRow,ballCol)<=1||(isMidfield&&p.slotKey.startsWith('0-')&&distance(p,ballRow,ballCol)<=2)),pool=near.length&&rng.next()<.88?near:allReceivers;
        const passerFormationRow=passer.slotKey==='goal'?3:Number(passer.slotKey[0]);
        const receiver=pool.length?pickWeighted(pool,pool.map(p=>{
          const receiverFormationRow=p.slotKey==='goal'?3:Number(p.slotKey[0]);
          const finisherBonus=passerFormationRow!==0&&receiverFormationRow===0&&(inAttackingThird||isMidfield)?4:1;
          // Wide forwards offer pace and finishing; central players offer vision.
          // Selection only creates a pass attempt: delivery and reception still have to succeed.
          const receivingQuality=.5+skill(p,'teknik')+skill(p,'speluppfattning')*(p.slotKey.endsWith('-1')?1:.15)+(receiverFormationRow===0&&!p.slotKey.endsWith('-1')?skill(p,'snabbhet')*.85:0)+(receiverFormationRow===0?skill(p,'skott')*.5+skill(p,'snabbhet')*.25:0);
          // Wide forwards have fewer adjacent passing lanes; compensate their availability, not shot accuracy.
          const forwardAvailability=receiverFormationRow===0&&!p.slotKey.endsWith('-1')?1.5:1;
          // An occupied basket lane remains a useful passing outlet even with a goal-focused tactic.
          const basketOutlet=p.fieldRow===1&&p.fieldCol!==1&&!weather.basketsBlocked?(tactics?.skytte==='Korg'?3.5:2.5):1;
          return receivingQuality*forwardAvailability*basketOutlet*(p.fieldCol===desiredCol?1.8:1)*(p.fieldRow===(ballRow+(possession==='home'?-1:1))?4.5:p.fieldRow===ballRow?1:.6)*finisherBonus/Math.pow(1+distance(p,ballRow,ballCol),2);
        })):passer;
        const passDistance=distance(receiver,ballRow,ballCol),diagonal=receiver.fieldRow!==ballRow&&receiver.fieldCol!==ballCol;
        const interceptor = primaryMarker(defendSquad.active,receiver.fieldRow,receiver.fieldCol);

        inc(passer,'passningar');inc(interceptor,'brytningar');defendStats.brytningar.antal++;effort(passer,.009);
        const passA=skill(passer,'passning')*climate.passFactor*((weather as any).heavyBall?heavyBallFactor(skill(passer,'tuffhet')):1)*tacticalFactor(passer)+skill(passer,'speluppfattning')*(passer.slotKey.endsWith('-1')?.4:.08)+support(attackSquad.active,passer,'passning');
        const passB=pressure(defendSquad.active,ballRow,ballCol)*.62*(diagonal?1.2:1)+Math.max(0,passDistance-1)*1.8,catchA=skill(receiver,'teknik')+skill(receiver,'speluppfattning')*(receiver.slotKey.endsWith('-1')?.5:.1)+(receiver.slotKey.startsWith('0-')&&!receiver.slotKey.endsWith('-1')?skill(receiver,'snabbhet')*.4:0)+3,catchB=pressure(defendSquad.active,receiver.fieldRow,receiver.fieldCol)*.38;
        const prob=(a:number,b:number)=>contestProbability(a,b);
        const deliveredProbability=prob(passA,passB),receiveProbability=prob(catchA,catchB),receivedProbability=deliveredProbability*receiveProbability;
        let delivered=rng.next()<deliveredProbability;
        if(delivered&&luck(interceptor,'brytning'))delivered=false;
        else if(!delivered&&luck(passer,'boll'))delivered=true;
        let received=false;
        if(delivered){inc(receiver,'mottagningar');attackStats.mottagningar.antal++;received=weighted(receiver,'mottagningar',catchA,catchB);}
        individualStats[passer.player.id].stats.passningar.viktat+=(Number(received)-receivedProbability)*100;
        individualStats[interceptor.player.id].stats.brytningar.viktat+=(Number(!received)-(1-receivedProbability))*100;
        if (received) {
          inc(passer,'passningar','lyckade');inc(receiver,'mottagningar','lyckade');
          ballHolder=receiver.player.id;lastPass={id:passer.player.id,receiver:receiver.player.id,side:possession,minute:currentMinute,weighted:100*(1-contestProbability(skill(passer,'passning'),pressure(defendSquad.active,ballRow,ballCol)))};
          ballRow=receiver.fieldRow;
          attackStats.passningar.lyckade++;
          attackStats.mottagningar.lyckade++;

          // Shift ball column based on tactics
          ballCol = receiver.fieldCol;

          if (true) {
            events.push({
              id: `pass-${period}-${currentMinute}`,
              period,
              minute: currentMinute,
              type: 'PASS_SUCCESS',
              teamSide: possession,
              playerName: passer.player.name, playerId: passer.player.id,
              opponentPlayerName: receiver.player.name, opponentPlayerId: receiver.player.id,
              text: `${passer.player.name} slog en läcker passning som ${receiver.player.name} säkert tog emot.`,
            });
          }
        } else {
          inc(interceptor,'brytningar','lyckade');defendStats.brytningar.lyckade++;
          possession = possession === 'home' ? 'away' : 'home';
          if (rng.next() > 0.8) {
            events.push({
              id: `intercept-${period}-${currentMinute}`,
              period,
              minute: currentMinute,
              type: 'INTERCEPTION',
              teamSide: possession,
              playerName: interceptor.player.name,
              text: `${interceptor.player.name} läste spelet perfekt och fångade upp passningen i luften.`,
            });
          }
        }
      }
    }



    // Period point determination (Section 14 & 53)
    // Period winner receives ONE match point; tied period awards 0 points to both.
    let homePeriodPt = 0;
    let awayPeriodPt = 0;
    if (homeRaw > awayRaw) {
      homePeriodPt = 1;
      totalHomeMatchPoints += 1;
    } else if (awayRaw > homeRaw) {
      awayPeriodPt = 1;
      totalAwayMatchPoints += 1;
    }

    periodScores.push({
      period,
      homeRawPoints: homeRaw,
      awayRawPoints: awayRaw,
      homePeriodPoint: fixtureAdjustment&&forfeit?0:homePeriodPt,
      awayPeriodPoint: fixtureAdjustment&&forfeit?0:awayPeriodPt,
    });

    if(!forfeit)events.push({
      id: `p${period}-end`,
      period,
      minute: period * 15,
      type: 'PERIOD_END',
      teamSide: 'neutral',
      text: `Period ${period} avslutas. Poäng i perioden: ${homeRaw} - ${awayRaw}. (Matchställning: ${totalHomeMatchPoints} - ${totalAwayMatchPoints})`,
      scoreAfter: { home: totalHomeMatchPoints, away: totalAwayMatchPoints },
    });
    if(forfeit)break;
  }

  // Finalize stats percentages
  finalizeCategory(homeStats.lopningar);
  finalizeCategory(homeStats.brytningar);
  finalizeCategory(homeStats.passningar);
  finalizeCategory(homeStats.mottagningar);
  finalizeCategory(homeStats.skott);
  finalizeCategory(homeStats.korgskott);
  finalizeCategory(homeStats.raddningar);
  finalizeCategory(homeStats.korgraddningar);

  finalizeCategory(awayStats.lopningar);
  finalizeCategory(awayStats.brytningar);
  finalizeCategory(awayStats.passningar);
  finalizeCategory(awayStats.mottagningar);
  finalizeCategory(awayStats.skott);
  finalizeCategory(awayStats.korgskott);
  finalizeCategory(awayStats.raddningar);
  finalizeCategory(awayStats.korgraddningar);

  homeStats.uppkast.vunnaProcent = homeStats.uppkast.antal > 0 ? Math.round((homeStats.uppkast.vunna / homeStats.uppkast.antal) * 1000) / 10 : 0;
  awayStats.uppkast.vunnaProcent = awayStats.uppkast.antal > 0 ? Math.round((awayStats.uppkast.vunna / awayStats.uppkast.antal) * 1000) / 10 : 0;

  homeStats.slagsmal.vunnaProcent = homeStats.slagsmal.antal > 0 ? Math.round((homeStats.slagsmal.vunna / homeStats.slagsmal.antal) * 1000) / 10 : 0;
  awayStats.slagsmal.vunnaProcent = awayStats.slagsmal.antal > 0 ? Math.round((awayStats.slagsmal.vunna / awayStats.slagsmal.antal) * 1000) / 10 : 0;

  for(const side of ['home','away'] as const){const stats=side==='home'?homeStats:awayStats;for(const key of Object.keys(stats)){(stats as any)[key].viktat=Math.round(Object.values(individualStats).filter(p=>p.side===side).reduce((sum,p)=>sum+p.stats[key].viktat,0));} }
  for(const p of Object.values(individualStats))for(const stat of Object.values(p.stats) as any[])stat.viktat=Math.round(stat.viktat);
  // Calculate ball distribution percentages
  const totalTouches = cellTouches.flat().reduce((a, b) => a + b, 0) || 1;
  const ballDist: number[][] = cellTouches.map((row) =>
    row.map((val) => Math.round((val / totalTouches) * 100))
  );

  // Attendance calculation based on Section 34

  const ticketP = homeClub.lineup?.intrade ?? 8;


  const report:MatchReport = {
    engineVersion:41,id: `match-${seed}`,
    date: new Date().toISOString().replace('T', ' ').substring(0, 19),
    division: homeClub.division || 'Kejsarserien',
    arenaName: homeClub.arena?.name || 'Mintrion',
    weather,
    attendance,portSurcharge:crowdEffects.portSurcharge,
    ticketPrice: ticketP,
    homeClub: { id: homeClub.id, name: homeClub.name, race: homeClub.race },
    awayClub: { id: awayClub.id, name: awayClub.name, race: awayClub.race },
    periodScores,
    finalScore: forfeit?{home:forfeit==='home'?5:0,away:forfeit==='away'?5:0}:{ home: totalHomeMatchPoints, away: totalAwayMatchPoints },
    underlag, individualStats:Object.values(individualStats),
    events:events.map((e,i)=>({...e,playerId:e.playerId||(e.teamSide==='home'?homePlayers:awayPlayers).find(p=>p.name===e.playerName)?.id,opponentPlayerId:e.opponentPlayerId||(e.type==='PASS_SUCCESS'?(e.teamSide==='home'?homePlayers:awayPlayers):(e.teamSide==='home'?awayPlayers:homePlayers)).find(p=>p.name===e.opponentPlayerName)?.id,id:e.id+'-'+i,text:((e as any).important&&!['FIGHT_RESULT','ATMOSPHERE','RESTART','INJURY','SUBSTITUTION'].includes(e.type))||e.id.startsWith('shadow-sub-')||e.id==='morale-final'?e.text:describeEvent(e,i)+(e.longShot?' Avslutet kom som ett långskott från mittfältet.':'')+((e as any).assistPlayerName?' Framspelningen kom från '+(e as any).assistPlayerName+'.':''),reported:reportEvent(e,i,seed)})),
    homeStats,
    awayStats,
    tactics: {
      home: homeClub.lineup?.tactics || { uppspel: 'Normal', spelvag: 'Normal', skytte: 'Normal' },
      away: awayClub.lineup?.tactics || { uppspel: 'Normal', spelvag: 'Normal', skytte: 'Normal' },
    },
    injuries: {
      home: homeInjuries,
      away: awayInjuries,
    },
    ballDistribution: ballDist,
    startingLineups: {
      home: initialLineups.home,
      away: initialLineups.away,
    },
  };
  if(weatherInput?.cup){
    report.cup=true;report.neutral=!!weatherInput.neutral;
    report.durationMinutes=forfeit?report.events.find(e=>e.type==='MATCH_END')?.minute||0:report.periodScores.length*15;
    report.cupResult=cupDecision(report,()=>rng.next());
    report.events.push({id:'cup-decision',period:Math.max(1,report.periodScores.length),minute:report.durationMinutes,type:'MATCH_END',teamSide:'neutral',text:report[report.cupResult.side==='home'?'homeClub':'awayClub'].name+' går vidare i Kejsarcupen efter '+report.cupResult.method+'.',important:true,reported:true} as any);
  }
  return report;

}

// Ordinary aggression keeps the existing rate. Above eight, escalating
// aggression creates sustained pressure; toughness still decides the duels.
export function fightInitiationProbability(aggression:number,heat=1){
  const a=Math.max(0,aggression),excess=Math.max(0,a-8);
  return .8*Math.min(.85,heat*(.025+a*.012+excess*excess*.003));

}
export function injuryProbability(attack:number,defense:number){const ratio=(Math.max(0,attack)+.5)/(Math.max(0,defense)+.5);return .8*Math.min(.94,.7*Math.pow(ratio,4.7));}
export function injurySeverity(attack:number,defense:number,roll:number){const ratio=(Math.max(0,attack)+.5)/(Math.max(0,defense)+.5),force=Math.min(1.75,Math.max(.55,Math.pow(ratio,.35))),impact=-Math.log(Math.max(1e-9,1-Math.min(.999999,Math.max(0,roll))))*force;return impact>=6.5?7:impact>=4.8?6:impact>=3.5?5:impact>=2.5?4:impact>=1.6?3:impact>=.8?2:1;}
function reportEvent(e:any,index:number,seed:number){if(['GOAL_NORMAL','INJURY','SUBSTITUTION','PERIOD_START','PERIOD_END','MATCH_END'].includes(e.type)||e.important)return true;const probability:Record<string,number>={SHOT_NORMAL:.08,GOAL_BASKET:.65,FIGHT_RESULT:.15,SAVE_NORMAL:.10,SAVE_BASKET:.06,UPPKAST:.02,PASS_SUCCESS:.04,RUN_SUCCESS:.07,INTERCEPTION:.06};return new SeededRNG(seed+index*7919).next()<(probability[e.type]??0)}

export function calculateAttendance(home:any,away:any,ticket:number,capacity:number,variation=.5){
    return Math.max(0,Math.min(capacity,attendanceDemand(home,away,ticket,variation)));
}
export function matchMerit(division:string,scored:number,conceded:number){const tier=division==='Kejsarserien'?0:Number(division.match(/Division (\d)/)?.[1]||3);return scored<conceded?0:.2/2**tier*(scored===conceded?.5:1)}
export function postMatchForm(form:number,_won:boolean,injured:boolean,random:number,performance=6){
 // Symmetric baseline at 9. Only exceptional repeat performances sustain elite form.
 const rating=Math.max(0,Math.min(10,performance));
 const target=9+Math.max(-7,Math.min(7,(rating-6)*2.1))-(injured?.35:0);
 const drift=Math.max(-.9,Math.min(.9,(target-form)*.20));
 const up=.12+Math.max(0,drift),down=.12+Math.max(0,-drift);
 return Math.max(0,Math.min(16,form+(random<up?1:random>1-down?-1:0)));
}
