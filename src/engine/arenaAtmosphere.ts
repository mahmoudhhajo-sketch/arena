const fearLines=[
 '{name} lyfter blicken mot de mörka portarna. För ett ögonblick tycks stenansiktena över läktaren följa varje steg, och modet viker.',
 'Ett dovt dån rullar genom arenans valv. {name} stannar upp och kastar en blick över axeln innan han vågar söka sig framåt igen.',
 '{name} kommer ut ur skuggan med spända axlar. De hotfulla utsmyckningarna har satt sig i tankarna; besluten kommer inte lika självklart.',
 'Facklorna fladdrar över arenans mörka ingång. {name} sväljer hårt och kortar stegen, alltför medveten om väggarna som tornar upp sig omkring planen.',
 'Från läktarnas djup stiger ett vrål som får {name} att tappa fattningen. Han samlar sig, men tvekan har redan slagit rot.',
 '{name} försöker skaka av sig arenans hotfulla intryck. Ändå dröjer blicken kvar vid portarna och rörelserna förlorar en del av sin självklarhet.',
 'Skuggorna ligger täta under valven. {name} håller blicken lågt och spelar med en försiktighet som inte fanns när laget steg ut på planen.',
 'Arenans mörka silhuetter tycks tränga närmare. {name} tar ett extra andetag och letar efter modet att fortsätta lika beslutsamt som förut.'
];
export function arenaFearCommentary(name:string,period:number,phase:number,playerId:number){return fearLines[Math.abs(period*31+phase*7+playerId)%fearLines.length].replace('{name}',name);}
