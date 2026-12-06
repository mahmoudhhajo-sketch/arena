export const POTENTIAL_DESCRIPTIONS=[
 'Spelaren kommer knappast utvecklas mer',
 'Spelaren har sett sina bästa dagar.',
 'Spelaren är lite långsam på att lära sig nya saker nuförtiden.',
 'Spelaren kan fortfarande bli bättre.',
 'Spelaren tränar på och utvecklas bra.',
 'Spelaren har en lovande framtid.',
 'Spelaren bör det satsas på, riktigt lovande.',
 'Spelaren är ett underbarn!',
 'Spelaren är en världstalang utan dess like!!!'
] as const;
export const potentialValue=(level:number)=>.85+Math.max(0,Math.min(8,level))*.0375;
export function potentialDescription(value:number){return POTENTIAL_DESCRIPTIONS[Math.max(0,Math.min(8,Math.round((value-.85)/.0375)))];}
export function scoutTrainingPotential(random:()=>number){return potentialValue(random()<.75?5+Math.min(3,Math.floor(random()*4)):Math.min(4,Math.floor(random()*5)));}
