// Commentary must not consume the match random stream.
export function luckCommentary(name:string,reason:string,key:string):string {
 const action:Record<string,string>={skada:'Slaget som nyss såg oundvikligt ut träffar tom luft.',skott:'Bollen som var på väg in tar en osannolik studs och styrs undan.',duell:'Motståndarens säkra grepp slinter och närkampen vänder.',brytning:'En oväntad studs undanröjer motståndarens övertag.',boll:'Bollen följer med genom en lucka som knappast fanns ett ögonblick tidigare.',avslut:'Avslutet får en osannolik medstuds och hittar rätt.'};
 const variants=[`${name}s turamulett blir plötsligt varm mot bröstet.`, `Ett tunt klingande hörs från turamuletten som ${name} bär.`, `Turamulettens ristningar lyser till på ${name}s bröst.`, `${name} känner ett ryck i turamulettens kedja, som om någon drog i ödets trådar.`, `En gyllene skugga passerar över ${name}s turamulett.`, `Turamuletten vrider sig av egen kraft mot ${name}s bröst.`, `För ett hjärtslag skimrar turamuletten hos ${name} som en liten stjärna.`, `${name}s turamulett ger ifrån sig ett mjukt knäpp. Ödet tycks tveka.`];
 let hash=0;for(const c of key)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
 return variants[hash%variants.length]+' '+(action[reason]||action.avslut);
}

export const SPELL_SCENES:Record<string,string>={
 'cold-snap':'Rimfrost kryper över planens kanter; varje andetag blir vitt i Djardjos plötsliga kyla.',
 delirium:'Planens linjer tycks byta plats inför förvirrade ögon. Deliriums villospår lockar en motståndare ur position.',
 'druid-song':'En djup druidmelodi får späda grässtrån att bryta genom underlaget och breda ut en levande matta.',
 'public-favor':'Ett förtrollat jubel vandrar genom stadens gränder och lockar folk mot arenans portar.',
 'rain-dance':'Rytmen från osynliga steg tilltar tills regnet börjar trumma mot läktarnas tak.',
 focus:'Oväsendet sjunker undan. Blicken följer bollens tänkta bana med orubblig koncentration.',
 commander:'En osynlig fältherres hand tycks rita spelvägar i luften; blicken söker öppningar mellan motståndarna.',
 'national-hero':'Ett avlägset segertåg hörs som ett eko och hållningen rätas under en hjältes lånade glans.',
 'iron-chain':'Bollens kedjor mörknar och faller tungt mot marken med ett klirr som får händerna att darra.',
 'living-beard':'Skägget ringlar fram över bröstet som en vaken varelse, redo att möta den som kommer för nära.',
 'forge-glow':'Smidesgnistor dansar kring kroppen och formar konturerna av förtrollad utrustning.',
 berserk:'Käkarna låses och andningen blir ett hest rytande. Bärsärkens vrede tränger undan eftertanken.',
 'low-baskets':'Sidokorgarnas fästen knakar. Med ett utdraget gnissel sänks båda ringarna närmare planen.',
 'restless-spirits':'Genom portarna driver osaliga andar; deras tomma blickar följer motståndarna och väcker arenans skräck.',
 'herab-heat':'Herabs hetta dallrar över planen och luften blir torr och tung att andas.',
 'doom-curse':'En mörk förbannelse lägger sig kring motståndarnas leder, som om varje kommande slag bar en extra tyngd.',
 'ghorbutzz-curse':'Ghorbutzz namn ekar mellan läktarna. En olycksbådande kyla griper om båda lagen.',
 'metal-armor':'Tunna metallfjäll sluter sig kring kroppen med ett klingande ljud och bildar en magisk brynja.',
 oggmorph:'Lemmarna rycker till under Oggmorphs förvridning; våldsam fart och ursinne bryter fram i en plötsligt bräcklig kropp.',
 bloodlust:'Pulsen bultar som en stridstrumma. Blicken söker redan någon att kasta sig över.',
 'dambrand-sight':'En glödande siktlinje tycks löpa från ögonen till målet innan den försvinner igen.',
 'dedjim-wind':'Dedjims vind sliter tag i baneren och driver hastiga kast över planen.',
 'lamliou-calm':'Lamlious lugn sänker sig över läktarna; flaggornas vilda slag mattas till stilla fladder.',
 'mannberh-elixir':'En droppe av Mannberhs elixir glöder på läppen. Tröttheten lämnar ansiktet och stegen får nytt liv.',
 monsoon:'Täta moln sluter sig över arenan. Monsunregnet vräker ned i sneda, vinddrivna stråk.',
 'desert-storm':'En het ökenvind sveper genom portarna och river i kläder och baner.',
 'qimmic-night':'Qimmics natt släcker dagsljusets skärpa; det bortre målet sjunker in i ett förrädiskt dunkel.',
 'shaakram-whip':'Shaakrams osynliga piska smäller över laget. Andningen djupnar och benen fylls av ny uthållighet.',
 snowstorm:'Snö virvlar in över planen och fastnar på axlarna medan den bitande vinden tilltar.',
 'mushroom-incense':'Söt svamprökelse ringlar mellan lagkamraterna och får deras tveksamma blickar att mötas med förnyad tillit.',
 'shadow-substitution':'Skuggan dröjer kvar ett ögonblick när spelaren rör sig, som om den väntade på någon annan att följa.',
 'chain-prison':'Runkedjor spänns genom luften mellan mittens uppspel och ytteranfallen. Passningsvägarna sluts med ett järnklang.',
 antimagic:'Ett torrt dån rullar över planen. Besvärjelsernas sken brister och löses upp i bleka trådar.',
 'sealed-baskets':'Runjärn växer över båda sidokorgarna. Niibrahms sigill sluter öppningarna med ett tungt slag.',
 rage:'Ett blodsvrål stiger ur strupen och lämnar kvar en darrande, otålig stridslust.',
 raincall:'En låg kallelse når molnen. Tunga droppar börjar slå mot marken och gör ytan blank.',
 mistveil:'En silvergrå dimslöja rullar in vid spelarnas fötter och suddar ut de långa siktlinjerna.',
 sunbreak:'Ett gyllene brott öppnar sig i molnen. Solbräck driver undan ovädret och lyser upp planen.',
 stillwind:'Vinden tystnar tvärt, som om arenan höll andan; baneren hänger stilla.',
 stormcall:'Ett stormrop besvaras av ylande kastvindar som sliter i arenans baner.',
 leafwind:'En virvel av löv följer hälarna och skänker stegen en onaturlig lätthet.',
 'clear-sight':'En klar glans tänds i ögonen; rörelserna på planen tycks få en tydligare ordning.',
 barkskin:'Huden får barkens sträva mönster och kroppen står stadigare inför den väntande kampen.',
 'moon-song':'En tunn månsång följer andningen. Fötterna finner rytmen och bollberöringarna blir mjukare.',
 aura:'Ett blått öga öppnas i ett svagt ljussken. En skyddande aura sluter sig tätt kring bäraren.',
 courage:'Ett avlägset lejonvrål fyller bröstet; axlarna sjunker till ro och hållningen blir orädd.',
 banner:'Ett solbelyst baner skymtar bakom axeln och skänker blicken ny stadga.',
 oath:'En kejsared viskas över bollen. Händer och fötter rör sig med högtidlig säkerhet.',
 stone:'Fotsulorna möter marken med stenens tyngd; varje steg finner ett fast fäste.',
 rune:'En järnruna glöder över handflatorna och låter armarna vila med förtrollad stadga.',
 mountain:'Bergets hjärta slår som ett dovt eko i bröstet och ger kroppen en klippas uthållighet.',
 warcry:'Ett stridsrop river genom luften; kraften samlas i benet som snart ska möta bollen.',
 'blood-moon':'En blodröd månskära speglas i ögonen och väcker en hårdnackad stridsvilja.',
 'red-storm':'Röda vindstråk löper kring benen och samlar explosiv kraft inför rusningar och avslut.'
};
export function spellCommentary(spell:{id:string;name:string;description:string},playerName?:string):string {
 return (playerName?playerName+' · ':'')+spell.name+': '+(SPELL_SCENES[spell.id]||spell.description);
}
