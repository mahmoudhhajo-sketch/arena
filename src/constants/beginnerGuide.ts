import {QUALITATIVE_ATTRIBUTE_LABELS,ATTRIBUTE_NAMES_SV} from './attributes';
import {positionTrainingWeights} from '../engine/calendar';
const trainingPositions=[['Målvakt','goal'],['Ytterback','2-0'],['Innerback','2-1'],['Yttermitt','1-0'],['Innermitt','1-1'],['Ytteranfall','0-0'],['Inneranfall','0-1']];
export const ATTRIBUTE_LEVEL_TABLE=['| Nivå | Benämning |','| --- | --- |',...Object.entries(QUALITATIVE_ATTRIBUTE_LABELS).map(([level,label])=>'| '+level+' | '+label+' |')].join('\n');
export const POSITION_TRAINING_TABLE=['| Egenskap | '+trainingPositions.map(([name])=>name).join(' | ')+' |','| --- | '+trainingPositions.map(()=> '---').join(' | ')+' |',...Object.entries(positionTrainingWeights).map(([key,weights])=>'| '+ATTRIBUTE_NAMES_SV[key as keyof typeof ATTRIBUTE_NAMES_SV]+' | '+trainingPositions.map(([,slot])=>{const weight=weights[slot]||0;return weight===1?'Full':weight>=.5?'Mindre':weight>0?'Liten':'Ingen';}).join(' | ')+' |')].join('\n');
/** IDs survive chapter reordering and are also used by the administration editor. */
export const BEGINNER_CHAPTERS = [
 {id:0,group:'Börja här',title:'Välkommen till Mambenna!',body:`Välkommen till Arenan! Du är manager för ett lag i Mambenna, ett fantasyrike där alver, människor, dvärgar och orcher möts i den våldsamma bollsporten Yaraaz Vigil. Här finns både stora mål, sidokorgar och magi. Din uppgift är att bygga ett lag som kan vinna matcher och samtidigt hålla klubben på fötter.

## Vad gör du som manager?
Du väljer vilka spelare som ska spela, var de ska stå och hur laget ska försöka anfalla. Mellan matcherna utvecklar du truppen genom träning och värvningar, sköter ekonomin och tar hand om skadade spelare. Matchen spelas av spelarna själva utifrån dina förberedelser; du styr inte deras rörelser med knappar under spelet.

Under Världen väljer du mellan Karta och Lexikon. Kartan visar orterna och deras resvägar; lexikonet är en bokstavsordnad uppslagsbok om Mambennas folk, platser och traditioner. Du kan slå upp ett begrepp när du stöter på det.

Du behöver inte kunna allt från början. Börja med att förstå poängen och planen i nästa kapitel. Sedan blir det mycket lättare att välja spelare och taktik.

## Din första stund i klubben
1. Öppna Spelare och lär känna din trupp. Alla spelare har olika styrkor.
2. Öppna nästa match under Matcher. Där väljer du tio spelare och reserver.
3. Spara Standard 1, så har laget en grunduppställning till matcher som du inte planerar särskilt.
4. Besök Träning och välj vad laget ska öva på.
5. Kontrollera veckokostnaderna under Ekonomi innan du börjar köpa eller anställa.

En ny klubb får en spelartrupp och en startkassa. Du behöver inte bygga en arena för att spela: hemmamatchen kan bokas på en befintlig arena. Ta en sak i taget och behåll guld till löner och oförutsedda utgifter.

## Målet med spelet
I seriespelet tävlar din klubb om tabellplaceringar och avancemang. Högst upp finns Kejsarserien och dess Kodudorfpokal. Enskilda spelare kan också bli legender genom Kejsarspelen, en separat tävling som förklaras längre fram. Men ditt första mål är enkelt: ställ upp ett spelklart lag och lär känna det under den första matchen.`},
 {id:1,group:'Börja här',title:'Så spelas Yaraaz Vigil',body:`Yaraaz Vigil är en bollsport där två lag försöker besegra varandra över fem perioder. En period är femton minuter lång. Det finns två sätt att göra poäng: skjuta i motståndarens stora mål eller i någon av de två sidokorgarna.

## Planen och bollen
Uppställningsbilden delar in utespelarnas plan i nio rutor: tre för backar, tre för mittfältare och tre för anfallare. Dessutom finns en målvaktsruta. Sidokorgarna står utanför de två yttermittsrutorna. Rutorna visar spelarnas utgångslägen och vilka ytor de främst ansvarar för.

Den som har bollen kan löpa, passa eller skjuta. En medspelare måste ta emot passningen, och motståndarna försöker bryta anfallet eller rädda avslutet. Spelarna kan röra sig från sina utgångslägen; de står inte fastspikade i rutorna.

## Först vinner du perioden – sedan matchen
Ett korgmål ger en poäng och gör att ditt lag äger den korgen. Ett mål i det stora målet ger tre poäng, plus en extra poäng för varje sidokorg ditt lag äger. Det stora målet kan alltså vara värt tre, fyra eller fem poäng.

När perioden slutar får laget med flest poäng en matchpoäng. Vid lika får inget lag en matchpoäng. Därefter börjar nästa period från noll, med tomma sidokorgar. Slutresultatet visar hur många perioder lagen har vunnit.

> Exempel: ditt lag vinner första perioden med 11–2 men förlorar nästa med 3–4. Matchen står då 1–1. En stor periodseger är inte mer värd än en knapp.

Nästa kapitel går igenom vad som händer från avkast till slutsignal, inklusive byten och walkover.`},
 {id:8,group:'Börja här',title:'Matchregler: från avkast till slutsignal',body:`## Tio spelare och fungerande reserver
Ett fullt lag har tio aktiva spelare. Högst två får stå i samma ruta. Du får använda två målvakter samtidigt, men de ingår i de tio: då återstår åtta utespelare. En utespelare får också ställas i mål; det är hans förmåga som avgör hur bra det fungerar.

## Uppkastet sätter igång spelet
Vid periodstart och efter mål sker ett uppkast. Innermittarna kämpar om bollen med hjälp av framför allt teknik och speluppfattning. Två bra innermittar kan hjälpas åt, men en mycket skicklig ensam spelare kan ändå besegra två svagare.

## Anfall och försvar
Laget med bollen försöker skapa ett skottläge genom löpningar och passningar. Löpningar kostar mer ork än passningar. Motståndarna kan stoppa bollföraren eller bryta en passning. Även spelare i närheten kan hjälpa till att försvara en tom ruta, men har sämre utgångsläge än någon som redan finns där.

En anfallare kan också göra en kort genombrottslöpning inom anfallsrutan för att ta sig förbi sin bevakare. Det räknas som en löpning även om spelaren inte byter ruta. Ett lyckat genombrott ger mer utrymme för avslut, men ett misslyckat försök kan kosta laget bollen. Anfallarna är lagets främsta avslutare; mittfältarna söker i första hand en tillgänglig anfallare men kan fortfarande ta egna lägen.

Två spelare i samma ruta ger understöd, inte automatiskt dubbel styrka. Du måste också väga stödet mot den yta som blir obemannad någon annanstans.

## Mål och sidokorgar
- Korgmål: en poäng och ägande av den träffade korgen.
- Stort mål: tre poäng, eller fyra respektive fem om laget äger en eller två korgar.
- En motståndare tar över en korg genom att göra korgmål i den.
- Det går att göra korgmål i en korg som laget redan äger. Korgens ägare bestämmer inte vilken korg spelarna försöker träffa.
- Både periodens poäng och korgägandet nollställs inför nästa period.

## Slagsmål och byten
Slagsmål är en del av sporten. Domaren blåser inte av för våld. Aggressiva spelare söker oftare strid; tuffa spelare har bättre möjligheter att klara duellen och skadorna.

När en spelare måste lämna planen försöker laget sätta in en spelklar reserv från den rutans reservkö. Saknas ersättare fortsätter laget med färre spelare. Reservsystemet förklaras i kapitlet Uppställning och reserver.

## Walkover – när laget inte kan fortsätta
WO är en förkortning för walkover. Om ett lag har färre än sex spelklara spelare vid avkast blir det WO direkt. Laget kan också förlora på WO om det under matchen blir för få spelare kvar. En WO-seger registreras som 5–0.

Vid WO före avkast får de spelklara startspelarna träningsunderlag för sina positioner, men ingen får permanent matchskada. Vid WO under pågående spel räknas de spelare som faktiskt deltagit, inklusive inhoppare, och matchens skador gäller. Oanvända reserver får inte träning som om de hade spelat.

## Följ matchen medan den pågår
Matchen pågår i fem gånger femton minuter, om den inte slutar tidigare med WO. Uppdatera matchsidan för att läsa nya händelser. Flera saker kan hända under samma minut, och vissa minuter saknar en särskild referattext. Periodresultatet fastställs när perioden avslutas.`},
 {id:4,group:'Lär känna laget',title:'Spelarnas egenskaper',body:`En egenskap beskriver vad en spelare är bra på. De visas med ord, till exempel Duktig och Utmärkt, i stället för exakta mätvärden. Ingen egenskap gör en spelare bra på allt: en träffsäker skytt kan ha svårt att ta emot bollen, och en stark slagskämpe kan vara långsam.

## Egenskapsnivåerna 0–16
Orden nedan används för spelarnas egenskaper. Tabellen visar ordskalan, inte spelarens exakta värde.

${ATTRIBUTE_LEVEL_TABLE}

## Flytta och behålla bollen
- Snabbhet hjälper spelaren att ta sig fram med bollen och reagera på kanterna.
- Kondition hjälper spelaren att orka. Den märks särskilt när spelaren måste arbeta och löpa mycket.
- Passning hjälper spelaren att nå en medspelare med bollen.
- Teknik hjälper vid bollkontroll, mottagningar, löpningar och uppkast.
- Speluppfattning hjälper spelaren att läsa spelet och utnyttja lägen. Den är särskilt värdefull på de centrala positionerna.

## Stoppa anfall och göra poäng
- Markering hjälper till att stänga ytor och bryta motståndarens löpningar och passningar.
- Skott hjälper spelaren att träffa både det stora målet och sidokorgarna.
- Målvakt används när spelaren försvarar det stora målet eller en sidokorg.

## Klara den hårda delen av spelet
- Tuffhet hjälper i slagsmål och gör spelaren mer motståndskraftig mot skador och slitage.
- Aggressivitet beskriver hur gärna spelaren söker slagsmål. Den kan inte tränas. Att vilja slåss är inte samma sak som att vara bra på det.

## Egenskaper fungerar tillsammans
En snabb bollförare behöver också teknik för att behålla bollen. En innermitt har nytta av både teknik och speluppfattning för uppkast och av passning för att spela vidare. En skytt behöver få bollen i ett användbart läge, inte bara ha ett hårt skott.

Sagolik är den högsta synliga benämningen. Förmågan kan fortsätta växa däröver, men utvecklingen blir långsammare. Två spelare med samma benämning behöver därför inte vara exakt lika bra.`},
 {id:23,group:'Lär känna laget',title:'Positionerna på planen',body:`Positionen är spelarens uppgift och utgångsläge. Inner betyder mitten av planen; ytter betyder någon av kanterna. Utgå från spelarens egenskaper när du väljer plats, inte bara från den roll som står i hans profil.

## Målvakt
Skyddar det stora målet. Målvaktsförmåga är viktigast, medan bland annat passning hjälper när bollen ska spelas vidare. Utan en fungerande målvakt blir laget mycket sårbart.

## Innerback och ytterbackar
Backarna ska stoppa anfall innan motståndaren kommer till avslut. Markering och tuffhet är användbara. Innerbacken har särskild nytta av speluppfattning; ytterbackarna av snabbhet. Ytterbackar kan också hjälpa till framåt, bland annat mot sidokorgarna.

## Innermitt
Innermitten deltar i uppkasten och knyter ihop lagets spel. Teknik, speluppfattning och passning är en bra grund. En stark innermitt hjälper laget att få och använda bollen, men behöver medspelare som kan försvara och avsluta.

## Yttermittar
Spelar nära sidokorgarna och kan både anfalla och försvara dem. Snabbhet, teknik och kondition hjälper på kanten. Skott behövs för korgavslut; målvakt hjälper i korgförsvaret. Passning och markering gör spelaren mer användbar när spelet vänder.

## Inneranfall och ytteranfall
Anfallarna ska framför allt skapa och utnyttja lägen mot stora målet. Skott är centralt. Inneranfallaren har särskild nytta av speluppfattning, ytteranfallarna av snabbhet. Båda typerna kan vara lika farliga skyttar när de får rätt läge. Markering är betydligt mindre viktig för deras huvuduppgift.

## Positionsvärden som hjälp
Positionsvärden sammanfattar flera egenskaper för en viss ruta. Använd dem som stöd när du jämför spelare, men tänk också på roll, ork, skador och hur resten av laget ser ut. En bra uppställning behöver fungera tillsammans.`},
 {id:6,group:'Lär känna laget',title:'Uppställning och reserver',body:`## Börja i den kommande matchen
Öppna Matcher och välj matchen du ska planera. Klicka på en spelare för att granska hans egenskaper. På datorn kan du dra spelaren till en ruta; på mobilen markerar du spelaren och placerar honom i önskad ruta.

Kontrollera att du verkligen har tio aktiva, att någon skyddar målet och att skadade spelare väntas vara spelklara. En spelare får planeras in trots skada, eftersom han kan hinna läka före avkast.

## Spara en grund som fungerar
Standard 1 är din grunduppställning. Den används till matcher där du inte sparat en särskild matchuppställning. Standard 2 och 3 kan du läsa in när du vill utgå från en annan plan. En särskilt sparad matchuppställning har företräde.

Se över standarden efter övergångar och skador. En gammal mall gör inte en såld eller skadad spelare tillgänglig. Om ingen uppställning finns får laget en grunduppställning med reserver så långt truppen räcker.

## Reserverna är en del av planen
Välj upp till två reserver för varje ruta. Den första används före den andra. Samma reserv får täcka flera rutor, men kan bara komma in på planen en gång. En aktiv spelare kan inte samtidigt vara reserv.

Om reservens tur kommer i flera rutor används han där han först behövs. Därför kan en kort reservlista ta slut snabbare än den ser ut att göra. Ha särskilt en plan för målvakten.

## Två spelare i samma ruta
Du kan förstärka en viktig ruta med två spelare, men det lämnar färre spelare till andra delar av planen. Bra samspel och spelarkvalitet hjälper, men numerärt överläge i en ruta är ingen garanti för bollinnehav eller mål.`},
 {id:24,group:'Lär känna laget',title:'Välj taktik',body:`Taktiken ger laget en inriktning. Den tvingar inte fram samma handling varje gång: en spelare kan passa trots löptaktik eller skjuta mot stora målet trots korginriktning när läget talar för det.

## Uppspel: hur flyttar ni bollen?
Löpning uppmuntrar spelarna att driva bollen. Det kräver bland annat snabbhet, teknik och ork. Passning uppmuntrar samspel genom bollen och ställer krav på både passare och mottagare. Normal ger en mer blandad inriktning.

## Spelväg: var vill ni anfalla?
Mitten söker oftare centrala vägar, medan kantspel söker ytor på sidorna. Titta på var dina starka spelare finns och var motståndaren har lämnat luckor. Kantspelare slutar inte delta bara för att du väljer mitten.

## Skytte: vilka lägen vill ni skapa?
Inriktning mot stora målet söker målchanser där, medan korgskott söker sidokorgarna oftare. Båda behöver spelare som kan få bollen till rätt plats. Att välja korgskott ersätter inte behovet av en bra skytt.

En ensidig taktik blir lättare att läsa. Varje val som avviker från Normal hjälper motståndarna något i markeringen och när de letar passningsluckor eller fria löpvägar. En tydlig inriktning kan ändå löna sig när den passar truppen och motståndet.

## Lär av matchen
Jämför bollvägar, försök, lyckade handlingar och byten. Ett dåligt resultat behöver inte betyda att taktiken är dålig: motstånd, skador, väder och enskilda situationer spelar också roll. Ändra gärna en sak i taget när du lär känna laget.`},
 {id:7,group:'Lär känna laget',title:'Inför matchen och efter slutsignalen',body:`## Före avkast
- Kontrollera startspelare, reserver och sparad taktik i just den kommande matchen.
- Som hemmalag väljer du arena och inträde. Som bortalag behöver du bara planera laget.
- Läs skadelistan och vädret. En trött eller skadad nyckelspelare kan behöva en ersättare.
- Kontrollera eventuella föremål och besvärjelser som du vill använda.

## När matchen pågår
Öppna matchsidan och uppdatera själv för att följa nya händelser. Referatet visar det som hittills har hänt. Det är ett urval av bollhandlingarna, inte en text för varje passning.

## Efter matchen
Titta både på periodresultaten och på statistiken. Vem fick avslut? Var bröts anfallen? Vilka reserver behövdes? Kontrollera sedan skadorna och uppställningen till nästa match. Matchen bidrar också till spelarnas träningsunderlag för veckan.

## Vänskapsmatcher
Vill du pröva en uppställning utan att riskera truppens hälsa? Öppna ett annat managerstyrt lags profil och välj Utmana på vänskapsmatch. Motståndaren får förfrågan i både post och lagnyheter och kan acceptera eller avböja. En accepterad match hittar du under Matcher → Vänskapsmatcher.

Vänskapsmatcher börjar klockan 19.00 svensk tid på måndagar, onsdagar, torsdagar, lördagar och söndagar. Varje lag kan spela högst en match per dag. Hemmalaget väljer mellan tre kostnadsfria allmänna träningsplaner med gräs, jord eller sten. Gör uppställningen på matchsidan precis som till en seriematch, och följ sedan referatet genom att uppdatera sidan.

Skadade spelare får delta. Spelare kan skadas och behöva bytas ut under vänskapsmatchen. Efter slutsignalen försvinner skadorna från just den matchen; tidigare skador påverkas inte och ingen permanent skada tillkommer. Matchen ger inget träningsunderlag, inga formförändringar, meriter eller tävlingsstatistik. Det kommer ingen publik och laget får inga matchintäkter. Magi och fribrytare har däremot sina vanliga kostnader. Välj match när du kastar magi: magi avsedd för serien förbrukas inte i en vänskapsmatch. Fler­matchersmagi räknas i seriematcher och verkar även i vänskaps- och cupmatcher däremellan utan att dessa förbrukar varaktigheten. Fribrytaren kan delta i vänskapsmatcher fram till lagets nästa tävlingsmatch utan att inhyrningen förbrukas. Resultatet sparas bland vänskapsmatcherna.`},
 {id:2,group:'Lär känna laget',title:'Mambennas folk',body:`Klubben har en huvudras, men truppen kan innehålla flera folk. Rasen ger en bakgrund och vissa vanliga styrkor, inte en garanti för hur en enskild spelare fungerar.

- Människor är allsidiga och har ofta fallenhet för markering. Deras huvudstad är Skeppsvye.
- Alver är ofta snabba och tekniska men skörare. Alymoon är deras huvudstad.
- Dvärgar är ofta tuffa och uthålliga i närkamper, men långsammare. Deras huvudstad är Larutappe.
- Orcher har ofta kraftfulla skott och stor stridslust. Shraknek är deras huvudstad.
- Goblins är vanligen kvicka och aggressiva. De kan värvas, men är ingen valbar huvudras när klubben skapas.
- Troll är ofta mycket tuffa och kan vara starka försvarare eller skyttar. Inte heller troll är en valbar huvudras.

På kartan möter du allt från fiskebyar till bergsstäder. Berunia samlar alla folk. Hemorten hör till klubbens identitet och är också en plats där talangscouter kan arbeta.

Ras påverkar även magiska traditioner och förutsättningar på olika underlag. Läs individens egenskaper innan du bestämmer rollen: alla orcher är inte hetlevrade och alla alver är inte sköra.`},
 {id:3,group:'Lär känna laget',title:'Din klubb och laganda',body:`## Ge klubben en identitet
På lagssidan kan du skriva en presentation och ladda upp en lagbild. Där finns också trupp, matcher, historik och statistik. Kortnamnet kan du ändra själv; ett nytt fullständigt klubbnamn eller en flytt av hemorten kostar guld.

## Vad gör moral?
Moralen beskriver lagandan: hur väl spelarna känner samhörighet och vågar lita på varandra. Inför sista perioden får laget med högst moral extra mod och ork. Det är vilket lag som har högst moral som räknas, inte hur stor skillnaden är. Är moralen lika får inget lag den fördelen. Moralen ändrar inte förmågan under de fyra första perioderna.

Varje spelarvärvning ger en liten omställning och sänker moralen, även om spelaren har klubbens ras. När en spelare av ett främmande folk ansluter blir omställningen större. Om ett annat folk redan utgör majoriteten av truppen har det blivit en etablerad del av klubben; då tas nya spelare från både det folket och klubbens huvudras emot utan samma omställning. Moralen återhämtas med tiden.

Du kan alltså bygga ett blandat lag. Planera värvningarna och ge laget tid att hitta samman. Att anlita en tränare påverkar inte moralen.

## Konto och hjälp
Håll ditt lösenord för dig själv. Du kan ändra det på din sida och använda Glömt lösenord om du inte kommer in. Kontakta spelledningen om något verkar fel. Arenan tillåter ett lag per användare.`},
 {id:5,group:'Utveckla truppen',title:'Spelaröversikt och form',body:`Spelaröversikten gör det lättare att jämföra truppen. Sortera efter exempelvis namn, lön eller egenskap och öppna en spelare när du vill läsa hans profil och historik.

## Form och matchbetyg
Formen rör sig mot ett normalt utgångsläge. Bra insatser kan höja den, medan svaga insatser och skador kan sänka den. Mycket hög form kräver återkommande exceptionella prestationer. Svartbrygd kan hjälpa en spelare att återfå god form.

Matchbetyget sammanfattar vad spelaren faktiskt åstadkom utifrån sin position: både lyckade aktioner, misslyckanden och motståndets svårighet spelar roll. Det är en bedömning av prestationen, inte spelarens egenskaper. Äldre matcher får betyg från den sparade statistiken. Du ser matchbetyg och säsongssnitt i spelarstatistiken; en WO före avkast ger inget betyg.

## Form är dagsformen
Egenskaper beskriver vad spelaren kan; form påverkar hur väl han får ut det just nu. Matchspel, bra prestationer och Svartbrygd kan förbättra formen. Skador kan dra åt andra hållet. Utan matchspel söker sig formen tillbaka mot ett normalt utgångsläge. Svartbrygd är en förbrukningsbar brygd som beskrivs i artefaktkapitlet.

Med form och Utan form hjälper dig framför allt att jämföra positionsvärden. Vanlig form skriver inte om spelarens egenskaper. Drakblod är ett särskilt undantag med tillfälligt förstärkta egenskaper; dess aktuella effekt kan visas separat.

## Läs mer än en enda siffra
Kontrollera skador, roll, lön och egenskaper tillsammans. En dyr spelare är inte automatiskt rätt för din lediga position. På profilen kan du också följa statistik och tidigare klubbar.`},
 {id:10,group:'Utveckla truppen',title:'Träning: välj vad laget ska utveckla',body:`På träningssidan fördelar du pluppar mellan egenskaper. Plupparna visar hur mycket av lagets träning du lägger på varje område. Fler pluppar ger mer fokus, men två pluppar betyder inte automatiskt dubbelt så stor egenskapsökning eller två steg på ordskalan.

## Matchpositionen avgör vilken träning spelaren får
Spelaren behöver ha spelat på en position där egenskapen används. En match ger 100 procent av träningen för den spelade positionen. Spelar han två matcher får varje match 75 procent, sammanlagt 150 procent. Med två seriematcher och en cupmatch blir underlaget i stället 200 procent, fördelat över de tre matchernas positioner. En målvakt som står i mål en gång och vilar nästa match får 100 procent målvaktsträning. Står han i mål en gång och spelar innermitt nästa får han 75 procent målvaktsträning; står han i mål båda gångerna får han 150 procent. Det är deltagandet och positionen som räknas, inte om spelaren vann, spelade bra eller följde en viss taktik.

## Vilken position tränar vad?
Börja med vad du vill träna och välj sedan matchposition. Samma egenskap kan ge olika mycket träning på olika positioner.

- Kondition: alla spelade positioner, även målvakter.
- Snabbhet: ytterback, yttermitt och ytteranfall. Ingen snabbhetsträning i mitten eller i mål.
- Markering: mest på backar, mindre på mittfältare.
- Passning: på backar och alla mittfältare, även yttermittar. Målvakter får mindre passningsträning. Anfallare får ingen passningsträning.
- Teknik: mest på inner- och ytteranfallare, mindre på mittfältare. Ingen på backar eller målvakter.
- Speluppfattning: mest på innerback, innermitt och inneranfall, lite på kanterna och en liten del i mål.
- Skott: mest på inner- och ytteranfallare, mindre på yttermitt och en liten del på innermitt.
- Målvakt: mest i målet, mindre på yttermitt vid sidokorgarna.
- Tuffhet: mest på backar, mindre på alla andra positioner.

Tabellen gäller den position spelaren faktiskt spelade på, inte rollen i spelarprofilen. Höger och vänster ytter har samma träningsfördelning.

${POSITION_TRAINING_TABLE}

Full betyder den största positionsandelen för just den egenskapen. Mindre och Liten ger lägre andelar; Ingen betyder att den positionen inte ger träning i egenskapen. Det betyder inte att olika egenskaper utvecklas lika snabbt. Antalet pluppar och veckans matchdeltagande påverkar också träningen.

Speluppfattning tränas främst centralt, lite på kanterna och en liten del i mål. Innermittar får även en liten del skotträning. Målvaktsträning ges i målet och i mindre omfattning vid sidokorgarna, på yttermitt.

Aggressivitet kan inte tränas. En reserv som byts in får samma träningsunderlag som en startspelare på samma position. Det räcker att ha deltagit; antalet spelade minuter minskar inte träningen. En reserv som aldrig kommer in räknas inte som om han hade spelat. Specialfallet WO före avkast beskrivs under matchreglerna.

Varje ytterligare plupp ger mindre extra träning än den föregående. Målvakt och skott utvecklas långsammare än vanliga egenskaper; tuffhet tar längst tid. Spelare har en dold, individuell träningspotential. Den har nio nivåer, från en spelare som knappast utvecklas mer till en världstalang utan dess like. Mittnivån är normal utveckling. Potentialen är medfödd och ändras inte med åldern; särskild magi kan förbättra den. Scoutade talanger har oftare lovande potential, medan nya marknadsspelare och starttrupper kan ha alla nivåer. Potentialen avgör utvecklingstakten, inte hur bra spelaren redan är.

## Varför syns inte alltid en höjning?
Utveckling sker även mellan ordnivåerna. En spelare kan förbättras utan att exempelvis Duktig ännu blir Utmärkt. Ju högre den underliggande egenskapen är, desto svårare blir nästa steg. Artefakternas bonusar gör inte själva grundegenskapen svårare att träna.

Efter veckans uppdatering får du en rapport om nya synliga nivåer. De markeras också i spelaröversikten. Över Sagolik kommer ingen ny röd nivåmarkering, eftersom benämningen är densamma.

## Hitta en hållbar inriktning
Välj några områden som passar laget i stället för att förvänta dig stora framsteg överallt samtidigt. Glöm inte konditionen: den kan försämras om den lämnas otränad. Nästa träningstid visas på träningssidan i din lokala tid.`},
 {id:29,group:'Utveckla truppen',title:'Träningspotential',body:`Träningspotential beskriver hur lätt en spelare utvecklas genom träning. Den är inte samma sak som spelarens nuvarande egenskaper: en lovande nybörjare kan fortfarande vara sämre på planen än en erfaren spelare.

Normalnivån är utgångspunkten. Medfödd potential finns i nio nivåer, från långsam utveckling till en världstalang, och ändras inte med åldern. Scoutade talanger har oftare lovande potential.

Besvärjelsen Visa träningspotential avslöjar spelarens potential. Öka träningspotential förbättrar spelarens förmåga att tillgodogöra sig träning. När taket är nått går det inte att höja mer; ett sådant försök kostar ingen mana.

Potential ersätter inte matchdeltagande, rätt position eller träningspluppar. Den påverkar hur mycket spelaren får ut av den träning han är berättigad till.`},
 {id:25,group:'Utveckla truppen',title:'Tränare',body:`En tränare är klubbens personal, inte en extra spelare. Tränarens förmåga påverkar bland annat hur mycket träningsutrymme laget får. På tränarsidan kan du jämföra alternativ och se vem som redan är anlitad av en annan klubb.

## Välj efter både behov och ekonomi
En bättre tränare kan ge fler möjligheter, men har också högre veckolön. Kontrollera den återkommande kostnaden innan du anställer. En tränare som redan arbetar för ett annat lag är inte tillgänglig för dig.

Tränaren ersätter inte matchdeltagande eller rätt position för träningen. Du behöver fortfarande fördela träningsplupparna och ge spelarna rätt arbetsuppgifter. Tränarens ras ändrar inte klubbens moral.

## Kontrakt och taktisk hjälp
Kontraktet löper över 20 veckor och avslutas vid den första måndagsuppdateringen när kontraktstiden har gått. Slutdatum visas på träningssidan. Därefter blir tränaren ledig igen. Tränarens taktiska förmåga förbättrar markeringen och hjälper spelarna att hitta passningsluckor och löpvägar.`},
 {id:11,group:'Utveckla truppen',title:'Skador, läkare och slitage',body:`## Två olika slags skada
Aktuell skada är det som hindrar spelaren från att vara spelklar just nu. Den visas med röda skadekors. Permanent skada är kroppens samlade slitage under karriären. Läkning av en aktuell skada tar inte bort det permanenta slitaget.

## Läkaren hjälper laget tillbaka
På läkarsidan väljer du en löpande budget och ser jämförelsen med andra managerstyrda lag. En större satsning kan förbättra läkningen, men den vanliga vården gör inte alla friska omedelbart. Följ skadelistan inför nästa match.

Örtbrygd är ett alternativ när du behöver en spelare frisk direkt: den läker hela den aktuella skadan och förbrukas. Den tar inte bort permanent slitage.

## En karriär sliter på kroppen
Matchspel och hårda händelser bidrar till slitage. Tuffare spelare står emot bättre. Drakblod kan också skada kroppen permanent. När slitaget blir för stort kan spelaren dö; en avliden spelare kan inte ställas upp.

Slitaget beskrivs i ordning som Skadefri, Lätt stött, Sällan skadad, Luttrad, Skadedrabbad, Illa åtgången, Bestående skador, Tungt skadebelastad, Invalid och slutligen Död. Läs benämningen tillsammans med de aktuella korsen. En spelare kan vara skadefri inför nästa match men ändå ha en sliten kropp.

Vid WO innan matchen alls börjar tillkommer ingen permanent matchskada. Om matchen har hunnit spelas gäller vanligt slitage även om den sedan avbryts med WO.`},
 {id:12,group:'Utveckla truppen',title:'Transfermarknaden och bud',body:`På transfermarknaden köper du spelare permanent till klubben. Använd filter för egenskaper, ras och lön för att hitta en spelare som fyller ett behov. Titta också på skador och kostnaden över tid, inte bara på köpesumman.

## Hitta rätt sorts förstärkning
Spelarens angivna position är en utgångspunkt, inte ett löfte om en färdig specialist. En anfallare kan ha ett starkt skott men svag teknik, medan en mittfältare kan vara en skicklig passare som behöver hjälp i försvarsspelet. Jämför egenskaperna med uppgiften du vill ge honom och hur dina andra spelare kan komplettera honom. Rasen ger vanliga styrkor, men individerna varierar.

## Engångsbud eller maxbud
Ett engångsbud är det belopp du lägger just nu. Ett maxbud är din gräns: systemet höjer åt dig med minsta tillåtna höjning när andra bjuder, tills gränsen nås. Det synliga priset behöver alltså inte vara ditt maxbelopp.

Höjningen måste vara minst fem procent. Du kan ha högst tre aktiva maxbud sammanlagt på spelare och artefakter. Maxbud får inte överstiga vad du har råd med. Lägger du ett engångsbud över ditt eget maxbud ersätts maxbudet av engångsbudet.

## Följ buden
Budfliken skiljer på pågående och avslutade affärer. Kontrollera om du leder eller har blivit överbjuden. Bud reserverar inte guld, men ett vunnet bud ska betalas. Flera samtidiga affärer kan därför bli dyrare än du först tänkt.

## Sälja en spelare
Öppna spelarens profil för att lägga ut honom till försäljning. Spelet föreslår ett utgångspris som du kan justera. Budhistorik och avslutade övergångar hjälper dig att följa affären.

Spelarlön är en löpande kostnad. Lönerna räknas om mellan säsongerna efter Kejsarspelen, inte efter varje veckas träning.`},
 {id:26,group:'Utveckla truppen',title:'Fribrytare: förstärkning för en match',body:`En fribrytare är en spelare som du hyr till nästa tävlingsmatch i stället för att köpa permanent. Det kan vara ett sätt att ersätta en skadad nyckelspelare eller förstärka en särskild position.

## Så fungerar hyran
Du betalar en engångsavgift, inte spelarens vanliga veckolön. Kontrollera matchen och placera den inhyrde där han behövs. En stjärna i uppställningen hjälper dig att känna igen honom.

Fribrytaren är dold för andra lag före matchen, men presenteras när matchen börjar. Han deltar inte i klubbens träning eller i Kejsarspelen.

## Tänk på lagandan
En fribrytare av en främmande ras kan påverka moralen på samma sätt som en ny permanent spelare. Talanger från scouten är undantagna och sänker inte moralen. Den etablerade majoritetsrasen och klubbens huvudras behandlas enligt reglerna i kapitlet Din klubb och laganda.

En stark förstärkning kan göra stor skillnad, men behöver fortfarande en fungerande omgivning. Jämför hyran med vad klubben har råd att betala för en enda match.`},
 {id:15,group:'Utveckla truppen',title:'Talangscouten och resorna',body:`Talangscouten söker nya spelare i Mambennas städer och byar. Anställ honom och välj vart han ska resa. Du kan säga upp scouten på scoutsidan. Då upphör veckolönen, resan avbryts och en ännu inte värvad talang lämnas kvar. På scoutsidan ser du ortens folk, talangpotential och beräknad ankomst.

## Resa och leta
Resor tar tid. När scouten hittar en talang kan du granska spelaren innan du väljer att värva eller avstå. Att avstå minskar inte ortens talangpotential.

Väl på plats kan scouten stanna och leta igen i tre dagar eller göra en djupare sökning under sju dagar. Den längre sökningen ger bättre möjlighet att hitta en bra talang, men lovar inget visst resultat.

## Res genom en portal
Artefakten Portal låter en anställd talangscout resa direkt till valfri ort i Mambenna. Öppna Mina artefakter, välj ort och bekräfta. Portalen förbrukas och ersätter en eventuell pågående resa eller sökning. Har scouten redan hittat en talang behöver du först välja om den ska värvas.

Portalen flyttar bara scouten. Väl framme väljer du en vanlig sökning eller en djuptalangsökning; dessa tar fortfarande sin vanliga tid.

## Välj plats med omsorg
Fynden varierar: en talang kan ha en särskilt stark egenskap utan att redan vara bra på allt. En djupsökning ger bättre chans att hitta en lovande spelare.

Talangpotential beskriver ortens möjligheter. Den påverkas när spelare värvas och återhämtas med tiden. Olika orter har olika förutsättningar. I Berunia kan scouten hitta spelare av alla folk.

Du kan avbryta en resa eller sökning. Scouten stannar då på den senast besökta orten. Ankomster hanteras vid morgonuppdateringen, och den konkreta tiden på sidan visas i din lokala tid.

En värvad talang blir en vanlig klubbspelare med lön och träningsbehov. Talanger som värvas genom scouten sänker inte lagets moral.`},
 {id:13,group:'Magi och föremål',title:'Artefakter och brygder',body:`Artefakter är magiska föremål som du kan köpa på artefaktmarknaden. Vissa bärs av en spelare, vissa verkar från klubbens förråd och andra förbrukas när de används. Läs beskrivningen innan du väljer mottagare.

## Föremål som bärs
Utrustning som Gripstövlar och Silverhandske hjälper bäraren. När en sådan artefakt har bundits till en spelare kan den inte tas av och flyttas till någon annan. Den följer med om spelaren säljs. Permanenta egenskapsbonusar räknas också in när lönerna revideras efter kejsarspelen.

## Brygder som förbrukas
Örtbrygd läker hela spelarens aktuella skada. Svartbrygd förbättrar formen. Drakblod ger en tillfällig förstärkning som avtar under åtta dagar, men lämnar permanent slitage. En tuff kropp står bättre emot detta pris. Drakblod kan också skrämma närbelägna motståndare från planen om deras tuffhet inte räcker till.

## Portal för talangscouten
Portal används från förrådet, inte på en spelare. Den flyttar din anställda talangscout direkt till vald ort och förbrukas. Sökningen efter en talang börjar först när du ger scouten ett nytt sökuppdrag.

## Föremål för hela klubben
Sae Isums stav verkar från förrådet och öppnar andra rasers magiska traditioner under sin livslängd. Krigsherrarnas Ed upphäver rasblandningens extra negativa effekt på lagandan när tavlan finns i klubbens förråd. Den vanliga omställningen när en ny spelare ansluter finns fortfarande kvar. Ett föremål som ligger ute till försäljning ska inte räknas som aktiv klubbutrustning.

Manastenen måste aktiveras under Mina artefakter. Först då börjar den ge en extra mana per dag och dess tjugo veckor räknas ned. Du kan spara eller sälja en oaktiverad sten utan att förbruka någon tid. En redan aktiverad stens tid börjar inte om vid försäljning. Flera stenar verkar tillsammans. Kvickrot förbrukas på laget och ger lite läkning, bättre form och starkare moral.

Kejsarseriens vinnare får ett Manakluster, det enda sättet att skapa ett nytt sådant föremål. Det förbrukas när det ger lika mycket mana som laget redan har, med högst 300 mana i tillskott. Klustret kan säljas mellan lag, men Kejsaren lägger aldrig ut det.

## Alla artefakter
Nedan ser du föremålens verkan. Samma budprinciper som på spelarmarknaden gäller även här.`},
 {id:14,group:'Magi och föremål',title:'Magi och mana',body:`Mana är kraften som behövs för att kasta besvärjelser. Öka träningspotential förbättrar spelarens potential upp till ett tak. Osaliga andar ger arenans skräck +1 mot motståndarna under den valda matchen. Aura skyddar mot alla nya skador och matchslitage under hela matchen. Siicus tatueringar kan inte skrämma en spelare med aktiv Aura från planen. Den läker inte gamla skador. Ett blått öga vid spelarens artefakter visar Aura; symbolen syns bara för det egna laget. Aura gäller två spelade seriematcher och kan inte kombineras med drakblod. Den verkar även i vänskaps- och cupmatcher däremellan, utan att de förbrukar någon av seriematcherna. Den valda startmatchen avgör när besvärjelsen börjar verka. Maginivån bestämmer vilka besvärjelser klubben kan använda. Du börjar utan mana på nivå noll och bygger upp verksamheten genom din satsning på magi.

## Bygg upp magin
Din satsning jämförs med andra managerstyrda lag. Nivågränserna uppdateras varje söndag. För att nå nivå 3 första gången behöver du klara gränsen vid sex veckobetalningar i följd. Om satsningen sedan hamnar under gränsen gäller den lägre nivån. Når du gränsen igen inom sju dygn får du tillbaka nivå 3 direkt. Därefter behöver du kvalificera dig på nytt.

En högre satsning ger alltid mer mana på samma nivå. Vid stora satsningar ger varje extra guld allt mindre tillbaka. Mana tillkommer dagligen och kan sparas utan övre gräns.

Kostnaden byggs upp efter den satsning du faktiskt haft under dagarna. Att sänka budgeten precis före veckans betalning tar inte bort det du redan har använt.

## Läs besvärjelsen före användning
Varje besvärjelse anger mål, kostnad och hur länge den gäller. Vissa riktas mot en spelare, andra påverkar matchen. Samma spelare kan ha flera olika aktiva besvärjelser, men samma besvärjelse staplas inte flera gånger på honom.

Magi påverkar matchen även när bonusen inte visas som en ändrad grundegenskap i spelarprofilen. Andra lag ska inte kunna läsa dina spelares hemliga förberedelser där.

## Olika traditioner
Människornas magiker kallas Präst, dvärgarnas Smed, alvernas Druid och orchernas Shaman. Raserna har olika besvärjelser. Alla har tillgång till Antimagi på hög nivå, men den kan användas bara en gång per säsong. Sae Isums stav kan öppna andra traditioner; nivå och mana behövs fortfarande.

Kombinera magin med din matchplan. Den är ett stöd till laget, inte en garanti för seger.`},
 {id:18,group:'Driv klubben',title:'Arenor och publik',body:`Klicka på ett arenanamn för att se kommande bokningar och sparade spelade matcher. På din egen arenasida ser du även drift, tillval och uthyrningsintäkter. Uthyrningspriset ändrar du där; det gäller nya bokningar.

## Boka en hemmamatch
Hemmalaget väljer arena och biljettpris på matchsidan. Bokningspriset visas när du väljer arena. En egen arena används som grundval för hemmamatcher, men du kan också hyra någon annans. Bortalaget bestämmer inte arena eller inträde.

## Vad lockar publik?
Division, klubbens anseende, hemmapublik, motstånd och form påverkar efterfrågan. Ett stadsderby lockar extra intresse. Högt biljettpris kan ge färre besökare; lågt pris garanterar inte en full jättelik arena. Kapaciteten sätter alltid gränsen.

Publiken ger både inkomster och hemmastöd. Kejsarens indrivning av förfallna lån kan göra det dyrare för fansen att komma och minska intäkterna. Även en match som slutar på WO kan ge biljettintäkter.

## Underlag, ära och skräck
Underlaget påverkar hur väl olika spelare trivs. Goblins och troll är neutrala på underlagen. Vädret spelar också in.

Arenans ära stärker bara hemmalagets mod och självsäkerhet och hjälper spelarna att våga utnyttja ett läge. Skräck sätter press på bortalaget och kan bidra till misstag. En spelare som inte står emot kan fly från planen; tuffa spelare klarar pressen bättre. En tillgänglig reserv kan ersätta den som flytt, utan att flykten i sig orsakar skada. Se arenan som en del av matchens förutsättningar, inte som en säker vinstknapp.

Arenaval och valbart underlag låses en timme före avkast. Tidpunkten visas i matchplaneringen.

## Bygga och hyra ut
När du bygger väljer du antal platser inom den valda arenatypens gräns. En större och mer påkostad arena kostar både att bygga och att driva. Sätt ett uthyrningspris om andra lag ska använda den och jämför möjliga intäkter med veckokostnaden.`},
 {id:19,group:'Driv klubben',title:'Väder och spelvillkor',body:`Matchen använder vädret på den ort där arenan ligger. På en allmän arena används hemmalagets hemort. Vädermagi kan ändra dessa förhållanden för matchen. Dagens väder visas i spelet. Varje spelsäsong går genom vår, sommar, höst och vinter. Vädret ger begränsade för- och nackdelar; spelarnas kvalitet och lagets spel är fortfarande avgörande. Mambenna har ett gemensamt väderläge med regionala skillnader: kusten är ofta blåsigare och regnigare, bergen kallare och ökenmarkerna varmare.

## Varför spelar vädret roll?
Vädret beskrivs med temperatur, vind, molnighet och nederbörd. Stark vind gör passningar svårare. Nederbörd försämrar fästet vid löpningar. På jord blir det dessutom lera, som gör löpningarna tyngre och kräver mer kondition. Värme kostar ork, särskilt under en klar och solig himmel.

Kraftig nederbörd omöjliggör långskott. Detsamma gäller på en jordplan när det är soligt och varmare än 20 grader: dammet skymmer sikten. Vanliga skott från anfallsrutorna kan fortfarande tas. Långskott från mittfältet är svårare än avslut nära målet. Korgskott tas från själva sidokorgens ruta.

Båda lagen spelar i samma väder, men kan vara olika rustade för det. God kondition hjälper den som måste arbeta mycket. Spelarnas egenskaper och din inriktning avgör hur väl laget hanterar förutsättningarna. Vädermagi kan ändra matchens villkor. Förbered besvärjelsen för en vald kommande match redan när du planerar laget. Alla besvärjelser kan användas både hemma och borta, även vädermagi, Kedjefängelse och Bergens försegling.`},
 {id:16,group:'Driv klubben',title:'Ekonomi och merit',body:`## Håll koll på kassan
Guld betalar löner, personal, vård, magi, arenor och värvningar. På ekonomisidan ser du intäkter, utgifter och transaktioner. Veckokostnader dras på måndagar; det konkreta klockslaget visas i lokal tid.

Biljettintäkter, försäljningar och placeringspriser kan fylla kassan, men kommer inte nödvändigtvis när en räkning ska betalas. Behåll en buffert. Bud reserverar inte pengar och flera vunna auktioner kan förfalla nära varandra.

## Lön och engångskostnad är olika saker
En spelare kostar både att köpa och att behålla. Tränare, scout och annan verksamhet kan ge återkommande utgifter. En fribrytare hyrs däremot med en engångsavgift för sin match och ger ingen vanlig spelarlön att betala.

## Vad är merit?
Merit är klubbens anseende som byggs upp genom resultat i seriespelet. Det är varken guld eller seriepoäng. Högre merit kan öppna fler låneerbjudanden och bidra till klubbens attraktionskraft. Den förbrukas inte när du tar ett lån.

Läs nästa kapitel innan du lånar för att täcka en långvarig förlust. Lån skjuter fram en betalning, men gör inte verksamheten billigare.`},
 {id:17,group:'Driv klubben',title:'Lån och återbetalning',body:`Lånen finns under Ekonomi. Varje erbjudande visar belopp, fast räntekostnad, lånetid, meritkrav och totalt belopp att betala tillbaka. Jämför hela avtalet, inte bara hur mycket guld du får idag.

## Ett lån per erbjudande åt gången
Du kan använda flera olika erbjudanden samtidigt. Ett visst lån blir tillgängligt igen när du betalat tillbaka det. Andra lags lån påverkar inte din tillgång till erbjudandet, och ett obetalt lån stänger inte automatiskt alla andra möjligheter.

## Du väljer när du betalar
Återbetalning sker manuellt. Den avtalade räntan är fast från början; att betala tidigare ändrar inte totalbeloppet. Kontrollera förfallodatumen själv.

## Om du inte betalar i tid
Kejsaren kan ta ut en extra avgift vid arenans portar, vilket avskräcker publik. Avgiften betalar inte av skulden. Lånehajar kan hota fans och skada spelare. Följderna upphör när lånet är återbetalt.

Långvarigt för stora skulder eller en alltför negativ kassa utan möjlighet till mer kredit kan leda till konkurs. Varningarna och villkoren på ekonomisidan är därför viktiga att följa. Låna med en plan för återbetalningen.`},
 {id:9,group:'Tävla och följ spelet',title:'Seriespel och prispengar',body:`Kejsarserien är högsta ligan. Under den finns divisionerna. Varje serie har tio lag som möts hemma och borta i arton omgångar. Datorstyrda lag spelar med lägre effektivitet i bollspelet när de möter ett managerstyrt lag. De är därför normalt lättare motstånd än en lika stark trupp som leds av en manager, men segern är inte garanterad. På seriesidan hittar du tabell, matcher och statistik.

## Så läser du tabellen
En matchvinst ger tre seriepoäng, oavgjort en och förlust noll. Det är alltså andra poäng än de du gör inne i en period.

- SM: spelade matcher.
- V, O och F: vinster, oavgjorda och förluster.
- PS: periodsskillnad.
- P: seriepoäng.

Ettan går upp där en högre nivå finns; de tre sista går ned där en lägre nivå finns. Kejsarseriens etta blir mästare. Det finns inget slutspel mellan klubbarna.

## Säsongens belöning
De fem främsta får prispengar. I Kejsarserien är priserna från första till femte plats 1 000 000, 650 000, 450 000, 300 000 och 240 000 guld. Beloppen halveras för varje divisionsnivå nedåt. Övriga placeringar ger inga placeringspriser.

Kejsarseriens vinnare får också Kodudorfpokalen på lagssidan. Tidigare säsonger finns kvar i historiken. En klubbpokal är något annat än ett personligt legendnamn från Kejsarspelen.

Ordinarie matcher spelas tisdagar och fredagar klockan 19.00 svensk tid. Konkreta matchdatum på spelsidorna visas i din lokala tid.`},
 {id:20,group:'Tävla och följ spelet',title:'Läsa matchstatistik',body:`Statistiken hjälper dig att förstå vad laget faktiskt gjorde. Välj kategori och säsong, och skilj på antalet försök och hur många som lyckades. Många skott är inte samma sak som många mål.

## Börja med enkla frågor
- Kom laget till avslut, eller stoppades anfallen tidigare?
- Fick passningarna en mottagare?
- Gjorde försvararna lyckade brytningar?
- Försvann viktiga spelare genom skador och byten?
- Vem skapade möjligheterna, och vem avslutade dem?

## Vad betyder viktat?
Viktat sätter utfallet i relation till hur svårt läget var. Ett oväntat mål mot en stark målvakt säger något annat än ett enkelt avslut mot svagt motstånd. Positivt betyder bättre utfall än väntat i de situationer som uppstod; negativt betyder sämre.

Det är inte ett säkert mått på vem som är bäst över tid. En enda ovanlig händelse kan påverka mycket när antalet försök är litet. Läs viktat tillsammans med mängden försök, lyckade handlingar och motståndet.

Referatet beskriver utvalda händelser. Statistiken räknar också bollhandlingar som inte fått en egen text. Historisk statistik hör till den säsong och de klubbar där spelaren deltog.`},
 {id:21,group:'Tävla och följ spelet',title:'Kejsarspelen och legenderna',body:`Kejsarspelen är individuella tävlingar mellan spelarna, skilda från lagens seriematcher. Alla levande ordinarie spelare i managerstyrda lag deltar automatiskt, även skadade. Du behöver inte anmäla dem. Fribrytare deltar inte.

## Sex grenar
- Hinderbana: en löptävling där snabbhet är viktigast och kondition hjälper. Lägre tid är bättre.
- Passet: spelarna tävlar i att lyckas med passningar.
- Skytte: avslutarnas träffsäkerhet sätts på prov.
- Vakten: målvaktsförmågan prövas.
- Brytet: spelaren försöker stoppa motståndarens framstötar. Flest lyckade brytningar vinner. Grenen avgörs på fredagen, före lördagens tvekamp.
- Tvekamp: en utslagsturnering där tuffhet står i centrum och aggressivitet också spelar roll.

Tävlingarna avgörs av spelarnas förmågor, utan slump. Permanenta artefakters fördelar räknas med, men tillfällig dopning med Drakblod ger ingen fördel.

## Vad är en legend?
Den som vinner en gren blir en legend och får ett hedersnamn som följer spelaren. Namnet delas ut en gång; nya segrar läggs till i spelarens meriter utan att stapla fler legendnamn. På profilen kan du följa vad spelaren har vunnit.

En legend tillhör en spelare, medan Kodudorfpokalen tillhör laget som vinner Kejsarserien.`},
 {id:22,group:'Tävla och följ spelet',title:'Forum, post och gemenskap',body:`## Möt de andra managerna
Forumet har ämnen och trådar där ni kan prata om laget, serien och spelet. Välj en tydlig rubrik när du startar en tråd. Det går bra att vara rivaler på planen och hjälpsamma utanför den.

Den gemensamma chatten passar kortare samtal. Lagprofiler har gästböcker, och med Post kan du skicka privata brev. Notiser hjälper dig att se nya händelser som bud och meddelanden.

## När du behöver hjälp
Läs rätt kapitel i guiden eller fråga i forumet. Kontakta spelledningen om du upptäcker ett fel eller behöver hjälp med kontot. Beskriv gärna vilken sida och vilken spelare eller match det gäller.

Håll god ton och respektera andras privata uppgifter. De gemensamma reglerna finns i Regelboken.`},
 {id:27,group:'Tävla och följ spelet',title:'Tipset',body:`På Tipset gissar du resultaten i Kejsarseriens matcher. Välj hemmaseger, oavgjort eller bortaseger för varje match och lämna in kupongen före spelstopp.

Insatsen är 8 000 guld per omgång. Vinnaren tar potten; flera vinnare delar lika. En redan betald kupong kan ändras före spelstopp utan en ny insats.

Tidigare omgångar visar resultat och vinnare. Topplistorna låter dig följa hur det gått under säsongen och totalt. Tänk på att insatsen är guld som annars kunde ha använts i klubben.`},
 {id:28,group:'Tävla och följ spelet',title:'Kejsarcupen',body:`Kejsarcupen är rikets utslagsturnering. Alla 400 lag deltar automatiskt från säsong 2. Varje söndag klockan 19 svensk tid spelas en omgång. Vinner du går du vidare; förlorar du är cupäventyret slut för den här säsongen. Vid varje ny lottning paras managerstyrda lag med datorlag så långt datorlagen räcker. Först därefter kan managerstyrda lag lottas mot varandra. Motståndarna lottas inom dessa grupper. Serien fortsätter som vanligt på tisdagar och fredagar.

## Vägen till finalen
Alla lag i division 3 och 18 lag i division 2 spelar kvalomgången. Övriga lag går direkt till omgång 2. Division 2:s användarlag prioriteras för direktplatserna, därefter avgör merit och vid lika merit lottning. Seedningen bestäms vid säsongsstart och ändras inte under cupen.

Efter kvalet återstår 256 lag. Efter kvalet börjar Omgång 1. Nya motståndare lottas fram till och med sextondelsfinalen. Därefter följer vinnarna ett fast slutspelsträd till finalen, utan nya lottningar. Finalen spelas den nionde söndagen. På Kejsarcupen i menyn ser du lottning, slutspelsträd, statistik, ditt lags nästa match och tidigare cupmästare. Under Världen → Lexikon kan du också läsa om cupens tillkomst. Ditt lag kan inte boka en vänskapsmatch samma dag som det har en cupmatch.

## Hemmaplan och publik
Till och med kvartsfinal får laget från den lägre divisionen hemmaplan. På samma divisionsnivå går hemmaplan till laget med lägre merit; lika merit avgörs genom lottning. Hemmalaget spelar på sin egen arena, eller den allmänna arenan om det saknar en egen. Hemmalaget väljer inträde och behåller publikintäkterna. Besöksintresset utgår från laget från den högre divisionen, men arenans kapacitet begränsar publiken.

Semifinalerna och finalen spelas på neutralt underlag utan hemmafördel. Finalarenan heter Kejsararenan. Inget lag får vanliga hemmaintäkter i dessa neutrala matcher.

## En riktig tävlingsmatch
Planera uppställning och magi från cupmatchens sida. Cupmatcher ger vanlig matchträning, formförändringar och skador. Fribrytare kan användas och förbrukar en match som vanligt. Cupresultatet räknas inte in i serietabellen. I Statistik kan du välja seriespel, cup eller båda.

En spelad tävlingsmatch under träningsveckan ger fullt träningsunderlag. Två ger 150 procent och två seriematcher plus en cupmatch ger 200 procent. Positionerna spelaren faktiskt har spelat avgör fortfarande vilka egenskaper som tränas. Vänskapsmatcher ger ingen träning och fribrytare tränas inte.

Aura gäller två seriematcher och fungerar även i cupmatcher, men dess varaktighet räknas fortfarande i seriematcher. En besvärjelse för en enda match gäller bara matchen du väljer.

## Om matchen blir oavgjord
Flest vunna perioder avgör. Vid lika många jämförs lagens sammanlagda poäng i perioderna. Är också de lika spelas en extra period på 15 minuter. Om lagen fortfarande inte kan skiljas åt avgör lotten. Du följer även förlängningen i realtid genom att uppdatera matchsidan.

## Belöningar
Varje cupseger ger 0,1 merit. Frilott ger ingen merit. Mästaren får dessutom 10 merit i segerbonus.

| Placering | Prispengar |
| --- | --- |
| Cupmästare | 1 000 000 guld |
| Finalförlorare | 500 000 guld |
| Förlorande semifinalist | 250 000 guld |

Pengarna betalas när laget har spelat sin sista cupmatch. Cuphistoriken finns kvar även efter säsongsbytet.`},
] as const;

export const guide: Array<[string,string]> = BEGINNER_CHAPTERS.map(c=>[c.title,c.body]);
export const guideChapterIds = BEGINNER_CHAPTERS.map(c=>c.id);
