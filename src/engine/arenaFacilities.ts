export function arenaTrainingFactor(arena:any){return arena?.additions?.includes('training-ground')?1.05:1;}
export function laboratoryArtifact(arena:any,week:number){if(!arena?.additions?.includes('alchemy-lab'))return null;return week%2===0?'herbal-brew':'black-brew';}
