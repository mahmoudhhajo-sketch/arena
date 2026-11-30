import {Race} from '../types';
/** Local review draft, aligned to the user's original map. Coordinates are percentages. */
export const ORIGINAL_ATLAS:Array<[string,Race,number,number]>=[
 ['Berunia','human',58.2,33.5],['Tvillingstäderna','human',54.1,25.8],['Bortomgårda','human',46.8,34.0],['Hillgrunby','orc',86.4,47.1],['Skeppsvye','orc',55.9,85.5],['Västlycke','orc',19.6,86.3],['Alymoon','elf',47.5,54.1],['Skogskymning','elf',28.1,47.0],['Vemjelsen','elf',74.5,42.4],['Larutappe','dwarf',50.2,14.4],['Clamklyte','orc',67.2,20.1],['Nordstorme','dwarf',64.8,6.1],['Shraknek','orc',42.8,27.2],['Stormråde','dwarf',5.0,21.8],['Stryxlya','orc',90.9,43.9],['Miltrand','human',37.7,87.5],
 ['Vattnaglod','elf',26.5,14.5],['Glibra','orc',71.3,15.1],['Gloume','dwarf',73.4,22.0],['Diacomb','orc',83.5,54.1],['Skogsmunte','elf',78.8,75.9],
 ['Grium Långhåle','dwarf',24.6,5.2],['Glimmerby','orc',24.2,7.7],['Norrglome','dwarf',37.7,7.2],['Trollfästet','troll',47.8,4.2],['Riskhöge','troll',49.5,8.4],['Skogsdukle','elf',33.8,13.3],['Västpass','dwarf',45.3,12.6],['Goblon','goblin',17.4,15.9],['Laijmladå','orc',27.7,20.2],['Bergsskällan','dwarf',42.7,19.7],['Skuggmjöde','dwarf',51.7,21.1],['Liam','dwarf',72.5,8.8],['Undanhåle','human',70.3,17.6],['Driam','dwarf',79.3,16.2],['Vattne','dwarf',89.4,16.7],['Vasklake','human',85.3,19.2],['Dagafjord','orc',86.7,24.0],['Tijanga','orc',79.0,31.2],['Lågkulle','elf',78.6,39.0],['Grimmon','dwarf',96.6,41.6],
 ['Dammbrygge','human',16.0,24.2],['Lågfiske','human',13.3,28.8],['Alhaiden','elf',31.1,32.1],['Västby','human',9.8,41.1],['Aman','orc',16.5,43.1],['Ratmon','dwarf',22.4,43.7],['Uddtrappe','human',4.0,46.5],['Naij','elf',23.3,47.7],['Nilby','elf',35.1,49.2],['Alviam','elf',41.3,52.2],['Videl','orc',22.1,54.9],['Grönkulle','elf',28.5,56.3],['Gluom','dwarf',20.8,58.3],['Sydpig','dwarf',28.9,63.8],['Lillfjorn','elf',6.8,64.0],['Lillkfiut','orc',22.4,71.0],['Ödeby','goblin',33.7,72.3],['Vindpine','orc',7.7,74.0],
 ['Strandjorne','human',60.2,55.0],['Kaldio','human',56.2,61.2],['Ytterride','human',74.9,59.3],['Olyfom','human',87.1,59.9],['Poppe','elf',59.1,65.4],['Gyome','orc',50.2,68.1],['Korsväge','orc',50.4,73.8],['Djupsdal','dwarf',61.1,72.2],['Polpye','orc',62.1,78.2],['Vium','human',46.2,87.6],['Namchuk','orc',62.2,87.8],['Tenarien','human',73.8,84.9],['Dagsrese','elf',76.3,77.0],['Lilombina','elf',87.6,71.9],['Ino','elf',89.0,67.0],['Amonu','human',94.5,66.4],['Ayuelyn','elf',87.0,83.5],['Sydsnärte','elf',85.1,90.9]
];
export const ADDED_ATLAS:Record<string,[number,number]>={
 'Björkebo':[21.978,34.5], 'Nätarhamn':[49.001,86.0], 'Skrothåla':[39.1109,29.45], 'Rödmossen':[74.4256,46.25]
};
/** Only the supplied map plus the four explicitly retained additions belong in the new world. */
export const isAtlasTown=(name:string)=>ORIGINAL_ATLAS.some(p=>p[0]===name)||Object.hasOwn(ADDED_ATLAS,name);
export const ATLAS_IMAGE='/mambenna-review-v76.webp';
export const atlasEntry=(name:string)=>ORIGINAL_ATLAS.find(p=>p[0]===name);
