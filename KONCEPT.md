# KONCEPT – Bränslena

**Mål (en sak):** eleven ska kunna skilja fossila bränslen från förnybara och förstå vad förbränningen släpper ut och varför det påverkar klimatet.

**Målgrupp:** kemi åk 4–6 (10–12 år, läskunniga).

**Kärnmekanik (touch först):** en scen ritas i koden (fyra bränslen som ikoner, en låga med syre in och koldioxid och vatten ut, jorden med ett koldioxidlager och ett träd som tar upp gasen) och eleven trycker på ett av tre stora svarskort. Svarskorten blandas varje gång. Ett tryck = ett svar, inget drag, inget scroll.

**5-minuterssession:** 3 nivåer × 5 uppgifter = 15 frågor, 15 stjärnor.

**Belöning barnet kan berätta om:** "Jag vet att kol och olja är fossila och tar slut, att ved och biogas är förnybara, och att det blir koldioxid när bränsle brinner."

**Vad barnet lär:** vad ett bränsle är, skillnaden mellan fossila bränslen (kol, olja, naturgas) och förnybara (ved, biogas, etanol), att förbränning kräver syre och ger koldioxid och vatten, och varför koldioxid från fossila bränslen ökar växthuseffekten medan växande skog tar upp koldioxid.

**Lgr22:** KE.4-6.1.6 "Fossila och förnybara bränslen och deras påverkan på klimatet." (ordagrant).

**Varför det funkar på iPad:** allt ryms på en skärm, tre kort med minst 76 px höjd, frågan skrivs OCH läses upp (förinspelad mp3, ingen talsyntes), fel kostar ingen stjärna och rätt svar pulserar efter två försök.

## Testplan (mätbara krav)

1. Spelbar med bara fingrar: hela rundan 15/15 via `Input.dispatchTouchEvent` på driftsatt URL.
2. Allt ryms: `scrollHeight-innerHeight = 0` och `scrollWidth-innerWidth = 0` i 1024×768, 768×1024, 390×844, 1440×900.
3. Svensk text i barnets nivå: korta frågor, förklaring efter varje svar, inga engelska ord.
4. Återkoppling + nytt försök: fel 1 ger ledtråd utan stjärnförlust, fel 2 visar rätt svar med puls.
5. Ingen inloggning, ingen reklam, inga länkar ut, inga uppgifter om barn.
6. Korrekt fakta: kol/olja/naturgas är fossila och tar slut; ved/biogas/etanol är förnybara; förbränning kräver syre och ger koldioxid + vatten; koldioxid ökar växthuseffekten; växande träd tar upp koldioxid. `verify.cjs` mot handskrivet facit.
7. Ljud: 54 mp3 (Malin, ElevenLabs), `grep -c speechSynthesis` = 0.
8. Kottens hörn tomt i start, spel och slut, tre storlekar.
