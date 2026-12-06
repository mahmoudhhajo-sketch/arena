// Commentary must not consume the match random stream.
export function luckCommentary(name:string,reason:string,key:string):string {
 const action:Record<string,string>={skada:'Slaget som nyss såg oundvikligt ut träffar tom luft.',skott:'Bollen som var på väg in tar en osannolik studs och styrs undan.',duell:'Motståndarens säkra grepp slinter och närkampen vänder.',brytning:'En oväntad studs undanröjer motståndarens övertag.',boll:'Bollen följer med genom en lucka som knappast fanns ett ögonblick tidigare.',avslut:'Avslutet får en osannolik medstuds och hittar rätt.'};
 const variants=[`${name}s turamulett blir plötsligt varm mot bröstet.`, `Ett tunt klingande hörs från turamuletten som ${name} bär.`, `Turamulettens ristningar lyser till på ${name}s bröst.`, `${name} känner ett ryck i turamulettens kedja, som om någon drog i ödets trådar.`, `En gyllene skugga passerar över ${name}s turamulett.`, `Turamuletten vrider sig av egen kraft mot ${name}s bröst.`, `För ett hjärtslag skimrar turamuletten hos ${name} som en liten stjärna.`, `${name}s turamulett ger ifrån sig ett mjukt knäpp. Ödet tycks tveka.`];
 let hash=0;for(const c of key)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
 return variants[hash%variants.length]+' '+(action[reason]||action.avslut);
}

export const SPELL_SCENES:Record<string,string>={
 "cold-snap":"Djardjos köldknäpp kryper som rimfrost över planens kanter; varje andetag blir vitt.",
 "delirium":"Planens linjer tycks byta plats inför förvirrade ögon. Deliriums villospår lockar en motståndare ur position.",
 "druid-song":"Den djupa melodin från Druidens sång får späda grässtrån att bryta genom underlaget och breda ut en levande matta.",
 "public-favor":"Folkets Gunst bär ett förtrollat jubel genom stadens gränder och lockar folk mot arenans portar.",
 "rain-dance":"Regndansens osynliga steg tilltar tills regnet börjar trumma mot läktarnas tak.",
 "focus":"{player} följer bollens tänkta bana med orubblig koncentration när {spell} stänger ute läktarnas oväsen.",
 "commander":"Inför {player}s blick ritar {spell} en osynlig fältherres spelvägar mellan motståndarna.",
 "national-hero":"{player} rätar på ryggen när {spell} låter ett avlägset segertåg eka i bröstet.",
 "iron-chain":"Under {spell} mörknar bollens kedjor och faller tungt mot marken med ett klirr som får händerna att darra.",
 "living-beard":"{player}s skägg ringlar fram över bröstet. {spell} har väckt det till liv, redo att möta den som kommer för nära.",
 "forge-glow":"Smidesgnistor dansar kring {player}; {spell} formar konturerna av förtrollad utrustning.",
 "berserk":"{player} låser käkarna och andas i hesa rytanden när {spell} tränger undan eftertanken.",
 "low-baskets":"Sidokorgarnas fästen knakar under {spell}. Med ett utdraget gnissel sänks båda ringarna närmare planen.",
 "restless-spirits":"Genom portarna driver Osaliga andar; deras tomma blickar följer motståndarna och väcker arenans skräck.",
 "herab-heat":"Herabs hetta dallrar över planen och luften blir torr och tung att andas.",
 "doom-curse":"{spell} lägger sig kring motståndarnas leder, som om varje kommande slag bar en extra tyngd.",
 "ghorbutzz-curse":"Ghorbutzz förbannelse ekar mellan läktarna. En olycksbådande kyla griper om båda lagen.",
 "metal-armor":"Klingande metallfjäll sluter sig kring {player}. Metallbrynjans skimmer följer varje rörelse.",
 "oggmorph":"Lemmarna rycker till under Oggmorphs förvridning; våldsam fart och ursinne bryter fram i en plötsligt bräcklig kropp.",
 "bloodlust":"{player}s puls bultar som en stridstrumma när {spell} väcker en hunger efter närkamp.",
 "dambrand-sight":"{spell} drar en glödande siktlinje från {player}s ögon till målet innan skenet försvinner igen.",
 "dedjim-wind":"Dedjims Vind sliter tag i baneren och driver hastiga kast över planen.",
 "lamliou-calm":"Lamlious lugn sänker sig över läktarna; flaggornas vilda slag mattas till stilla fladder.",
 "mannberh-elixir":"En droppe av Mannberhs elixir glöder på {player}s läpp. Tröttheten lämnar ansiktet och stegen får nytt liv.",
 "monsoon":"Täta moln sluter sig över arenan. Monsunregnet vräker ned i sneda, vinddrivna stråk.",
 "desert-storm":"Ökenstormens hetta sveper genom portarna och river i kläder och baner.",
 "qimmic-night":"Qimmics natt släcker dagsljusets skärpa; det bortre målet sjunker in i ett förrädiskt dunkel.",
 "shaakram-whip":"Shaakrams osynliga piska smäller över laget. Andningen djupnar och benen fylls av ny uthållighet.",
 "snowstorm":"Snöstormen virvlar in över planen och fastnar på axlarna medan den bitande vinden tilltar.",
 "mushroom-incense":"Svamprökelsens söta slingor söker sig mellan lagkamraterna och får deras tveksamma blickar att mötas med förnyad tillit.",
 "shadow-substitution":"{player}s skugga dröjer kvar när spelaren rör sig. Skuggbytet väntar på sin stund inför den sista perioden.",
 "chain-prison":"Kedjefängelsets runkedjor spänns genom luften mellan mittens uppspel och ytteranfallen. Passningsvägarna sluts med en järnklang.",
 "antimagic":"Antimagins torra dån rullar över planen. Besvärjelsernas sken brister och löses upp i bleka trådar.",
 "sealed-baskets":"Runjärn växer över båda sidokorgarna. {spell} sluter öppningarna med ett tungt slag.",
 "rage":"Ur {player}s strupe stiger {spell}, ett blodsvrål som lämnar kvar en darrande stridslust.",
 "raincall":"Regnkallet når molnen. Tunga droppar börjar slå mot marken och gör ytan blank.",
 "mistveil":"Dimslöjans silvergrå töcken rullar in vid spelarnas fötter och suddar ut det bortre målet.",
 sunbreak:'Ett gyllene brott öppnar sig i molnen. Solbräck driver undan ovädret och lyser upp planen.',
 stillwind:'Vinden tystnar tvärt, som om arenan höll andan; baneren hänger stilla.',
 stormcall:'Ett stormrop besvaras av ylande kastvindar som sliter i arenans baner.',
 leafwind:'{spell} följer {player}s hälar som en virvel av löv och skänker stegen en onaturlig lätthet.',
 'clear-sight':'{spell} tänds som en klar glans i {player}s ögon; rörelserna på planen får en tydligare ordning.',
 barkskin:'{player}s hud får barkens sträva mönster. Barkhuden håller kroppen stadig inför den väntande kampen.',
 'moon-song':'Månsången följer {player}s andning. Fötterna finner rytmen och bollberöringarna blir mjukare.',
 "aura":"Ett blått öga öppnas över {player}. Aurans skyddande sken sluter sig tätt kring kroppen.",
 "courage":"Ett avlägset lejonvrål fyller {player}s bröst. Lejonmodets kraft stillar darrningen och gör hållningen orädd.",
 "banner":"Bakom {player}s axel skymtar {spell}, ett solbelyst baner som skänker blicken ny stadga.",
 "oath":"{player} viskar {spell} över bollen. Händer och fötter rör sig med högtidlig säkerhet.",
 "stone":"{player} finner stenens tyngd i stegen när {spell} ger varje fotisättning ett fast fäste.",
 "rune":"Järnrunan glöder över {player}s handflator och låter armarna vila med förtrollad stadga.",
 "mountain":"Bergets hjärta slår som ett dovt eko i {player}s bröst och ger kroppen en klippas uthållighet.",
 "warcry":"{player} låter {spell} riva genom luften; kraften samlas i benet som snart ska möta bollen.",
 "blood-moon":"Blodmånens röda skära speglas i {player}s ögon och väcker en hårdnackad stridsvilja.",
 "red-storm":"{spell} löper i röda vindstråk kring {player}s ben och samlar kraft inför rusningar och avslut."
};
export function spellCommentary(spell:{id:string;name:string;description:string},playerName?:string):string {
 const scene=SPELL_SCENES[spell.id]||spell.description;
 return scene.replaceAll("{player}",playerName||"spelaren").replaceAll("{spell}",spell.name);
}
