import {PLACES} from '../constants/geography';
export function weatherFor(placeName:string,now=new Date(),cycle?:{start:string;end:string}){
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm'}).format(now),dayNumber=Math.floor(Date.parse(day+'T12:00:00Z')/86400000);
 const hash=(n:number)=>{let x=Math.imul(n^0x45d9f3b,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;};
 const p=PLACES.find(p=>p.name===placeName)||PLACES[0],coast=p.x<20||p.x>84||p.y>80,desert=p.x>58&&p.x<77&&p.y<22,mountain=p.y<22&&!desert;
 const segment=Math.floor(dayNumber/5),blend=(dayNumber%5)/5,cloudBase=(hash(segment)%81+10)*(1-blend)+(hash(segment+1)%81+10)*blend;
 const cloudiness=Math.round(Math.max(0,Math.min(100,cloudBase+(coast?5:desert?-7:0))));
 const month=Number(day.slice(5,7)),progress=cycle?Math.max(0,Math.min(.999999,(Date.parse(day+'T12:00:00Z')-Date.parse(cycle.start))/(Date.parse(cycle.end)-Date.parse(cycle.start)))):((month+9)%12)/12;
 const seasonName=['Vår','Sommar','Höst','Vinter'][Math.floor(progress*4)],season=7+20*Math.sin(2*Math.PI*(progress-.125)),front=(hash(dayNumber)%7)-3;
 const temp=Math.round(season+front+(desert?3:mountain?-2:0)+(hash(Math.floor(p.x/20)+Math.floor(p.y/20)*7)%3-1));
 const wet=(hash(dayNumber+991)%100)<Math.max(0,cloudiness-25),wind=Math.max(0,2+hash(dayNumber+31)%7+(coast?1:0));
 const precipitation=wet?(cloudiness>88?3:cloudiness>65?2:1):0;
 return {season:seasonName,precipitation,cloudiness,date:day,place:p.name,temp,wind,condition:wet?(temp<1?'Snö':precipitation===3?'Kraftigt regn':'Regn'):cloudiness>80?'Mulet':cloudiness>35?'Molnigt':'Klart',region:desert?'Ökenrand':coast?'Kust':mountain?'Högland':'Inland'};
}

export type MatchWeather={temp:number;wind:number;condition:string;cloudiness?:number;precipitation?:number};
export function weatherEffects(weather:MatchWeather,surface:string){
 const wet=/regn|snö|nederbörd/i.test(weather.condition);
 const precipitation=wet?(/kraftig/i.test(weather.condition)?3:Math.max(1,weather.precipitation??2)):0;
 const cloudiness=weather.cloudiness??(/klart|sol/i.test(weather.condition)?10:85);
 const sunny=!wet&&cloudiness<=30,mud=surface==='Jord'&&wet,dust=surface==='Jord'&&sunny&&weather.temp>20;
 return {precipitation,cloudiness,mud,dust,longShotsAllowed:precipitation<3&&!dust,
 passFactor:Math.max(.90,1-Math.max(0,weather.wind)*.008),
 runFactor:Math.max(.88,1-precipitation*(surface==='Jord'?.04:surface==='Sten'?.025:.02)),
 fatigueFactor:Math.min(1.15,1+Math.max(0,weather.temp-20)*.008*(sunny?1.25:1)+(mud?.05:0)),
 description:[weather.condition+', '+weather.temp+' °C, vind '+weather.wind+' m/s.',weather.wind>=7?'Vindbyarna sliter i kedjebollen; passningarna kräver större precision.':'',mud?'Jorden har blivit tung lera. Löparna sjunker ned och måste hushålla med krafterna.':wet?'Nederbörden gör fästet osäkert under spelarnas fötter.':'',dust?'Solen bakar jordplanen till damm. Inga långskott kan tas genom dammolnen.':precipitation>=3?'Nederbörden ligger som en ridå över planen och omöjliggör långskott.':'',weather.temp>20?'Värmen tär på orken'+(sunny?' under den stekande solen.':'.'):''].filter(Boolean).join(' ')};
}

export function skyDescription(weather:MatchWeather){const effects=weatherEffects(weather,'Gräs');return (effects.cloudiness<=30?'Klart':effects.cloudiness<80?'Växlande molnighet':'Mulet')+' · '+(['Ingen nederbörd','Lätt nederbörd','Nederbörd','Kraftig nederbörd'][effects.precipitation]||'Nederbörd');}

export function matchWeatherPlace(venue:{hometown?:string;id?:string}|null|undefined,homeTown:string){return venue?.id?.startsWith('standard-')||venue?.id?.startsWith('friendly-')?homeTown:venue?.hometown||homeTown;}
