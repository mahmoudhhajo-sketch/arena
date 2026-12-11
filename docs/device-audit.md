# Multikontokontroll

## Status och syfte

Implementationen är lokalt testad men ska inte publiceras innan driftansvarig har kontrollerat personuppgiftsbiträdesavtal, mottagare och överföringar hos Railway. Personuppgiftsansvarig: Mahmoud Hajo, mahmoudhhajo@gmail.com. Detta dokument är en teknisk driftrutin, inte ett intyg om fullständig dataskyddsefterlevnad.

Enhets-ID betyder en webbläsarprofil, inte en fysisk enhet eller person. Delade datorer ger möjliga falska träffar och andra webbläsare eller raderade kakor ger bortfall. Inga automatiska bestraffningar görs.

## Insamling och sessioner

Användaren får tillåta eller avstå innan ett UUID v4 skapas med kryptografisk slump. Spelet går att använda även efter avböjande. Inställningen kan ändras via Integritet och kakinställningar. Vi antar inte att denna ettåriga kaka är undantagen från samtyckeskravet.

`__Host-arena_device` och valkakan har Secure, HttpOnly, SameSite=Lax, Path=/ och 365 dagars livslängd, utan Domain. ID:t används aldrig för autentisering och lämnas inte ut via det publika API:t. Utloggning raderar endast sessionskakan. Set-Cookie läggs till utan att skriva över andra kakor.

Den befintliga security-access-loggen återanvänds. Lyckade inloggningar med samtycke får användar-ID, lag-ID och lagnamn vid händelsen, enhets-ID, IP, user agent, tid och samtyckesversion/tid. Aktivitet begränsas till en notering per användare/IP/enhet och halvtimme. Gäster loggas inte som konton. IP bygger på befintlig proxykonfiguration; kontrollera betrodda Railway-proxyhopp innan denna konfiguration ändras.

## Åtkomst och gallring

Endast administratörer får läsa enhetsöversikt, konton, kontobyten och IP-historik. Sökning på lag återger hela den delade enheten. Listor har 20 rader per sida. Ingen historisk enhetsidentifiering kan återskapas före införandet.

Enhetsloggar gallras efter 180 dagar, äldre vanliga säkerhetsloggar efter 90 dagar. Gallring körs timvis och vid första begäran efter serverstart. Adminfrågorna begränsar dessutom tidsintervallet. Återkallat samtycke tar bort enhetskoppling, user agent och samtyckesmetadata för webbläsaren samt raderar ID-kakan; den separata säkerhetsloggen behåller sin kortare gallringstid. Befintlig session påverkas inte.

## Driftkontroll före aktivering

- Verifiera signerat DPA hos Railway: https://docs.railway.com/enterprise/compliance och https://railway.com/legal/dpa.
- Dokumentera verklig databasregion, underbiträden och eventuella tredjelandsöverföringar samt tillämpliga skyddsåtgärder. EU-region ensam avgör inte hela frågan.
- Kontrollera backupretention och återställningsrutinen. Återställda utgångna loggar ska gallras innan tjänsten öppnas. Återkallade enhetskopplingar får inte återinföras från backup; inför en dokumenterad återställningskontroll innan insamlingen aktiveras.
- Dokumentera den separata intresseavvägningen för befintlig grundläggande säkerhetsloggning. Hantera rättighetsbegäranden och åtkomstkontroll manuellt med identitetskontroll.
- Publicera integritetsinformationen tillsammans med funktionen. Undvik att kalla en flagga för bevis på fusk.

## Verifiering

`tests/deviceAudit132.cjs` provar verkliga Express-endpoints mot isolerad PGlite: samtycke/avböjande, kakflaggor, misslyckad och lyckad inloggning, kontobyte, IP-byte, utloggning, sessionsisolering, adminbehörighet, sökning, sidindelning, gallring, återkallande, ogiltiga UUID och ursprungskontroll.

`tests/revision129.cjs` täcker regression i befintlig säkerhetsloggning. TypeScript, produktionsbygge och lokal visuell kontroll kompletterar testerna.

## Verifierat 11 december 2026

DocuSign bekräftade att alla parter slutfört Railway Corporation Data Processing Addendum (bekräftelse 06:02 UTC). Databasinställningarna visar US West (California, USA), privat nätverk och ingen publik databasingång. Backupsidan visar No backup schedule samt en äldre volymkopia från 30 november. Inga driftinställningar eller gamla kopior ändrades.

Vid återställning: stoppa appen, återställ databasen isolerat och kör `scripts/sanitize-restored-access.sql` mot kopian innan appen öppnas igen. Skriptet tar konservativt bort samtliga enhetskopplingar från säkerhetsloggarna, eftersom återkallanden efter backupdatum annars inte kan bevisas. Det raderar sedan vanliga säkerhetsloggar äldre än 90 dagar. Återställ aldrig loggar direkt i en öppen tjänst. För framtida automatiska säkerhetskopior ska tidsbegränsad retention dokumenteras innan de aktiveras.
