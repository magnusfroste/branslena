/* Bränslena – data och ALL text appen säger, inklusive ihopsatta meningar.
   generate.py läser filen med node och plockar ut exakt samma strängar som appen
   talar, så varje mening får en mp3-fil. Lgr22 KE.4-6.1.6. */
(function () {
  var G = (typeof window !== 'undefined') ? window : globalThis;

  var nivaer = [
    {
      namn: 'Vad är ett bränsle?',
      scen: 'kalla',
      intro: 'Nivå 1. Vad är ett bränsle? Vilka bränslen finns det?',
      fel1: 'Inte riktigt. Tänk på var bränslet kommer ifrån: växer det igen, eller har det legat i marken i miljontals år?',
      uppgifter: [
        { q: 'Vilket ord beskriver ved, bensin och kol?', svar: ['Bränslen', 'Mineraler', 'Metaller'], ratt: 0,
          bra: 'Rätt! Ved, bensin och kol är bränslen. Ett bränsle lagrar energi som kan bli värme och ljus när det brinner.',
          fel2: 'De är bränslen. Ett bränsle lagrar energi som frigörs när det brinner.' },
        { q: 'Vilket bränsle bildas av växter och djur som legat i marken i miljontals år?', svar: ['Olja', 'Ved', 'Biogas'], ratt: 0,
          bra: 'Rätt! Olja bildas av växter och djur som legat i marken i miljontals år. Därför kallas olja ett fossilt bränsle.',
          fel2: 'Olja är det fossila bränslet. Ved växer i skogen och biogas bildas av matrester på kort tid.' },
        { q: 'Vilket av dessa bränslen är förnybart, alltså går att få mer av?', svar: ['Ved', 'Kol', 'Olja'], ratt: 0,
          bra: 'Rätt! Ved är förnybart, för nya träd kan växa upp. Kol och olja bildas så långsamt att de tar slut när vi använt dem.',
          fel2: 'Ved är förnybart eftersom nya träd växer upp. Kol och olja är fossila och tar slut.' },
        { q: 'Vad kallas kol, olja och naturgas tillsammans?', svar: ['Fossila bränslen', 'Förnybara bränslen', 'Konstgjorda bränslen'], ratt: 0,
          bra: 'Rätt! Kol, olja och naturgas kallas fossila bränslen. De har bildats av döda växter och djur under miljontals år.',
          fel2: 'De kallas fossila bränslen. Förnybara bränslen är till exempel ved, biogas och etanol.' },
        { q: 'Vilket bränsle bildas när matrester bryts ned utan syre?', svar: ['Biogas', 'Bensin', 'Fotogen'], ratt: 0,
          bra: 'Rätt! Biogas bildas när matrester bryts ned utan syre. Den kan användas till bussar och till att värma hus.',
          fel2: 'Biogas bildas av matrester som bryts ned utan syre. Bensin och fotogen görs av olja.' }
      ]
    },
    {
      namn: 'När bränslet brinner',
      scen: 'forbranning',
      intro: 'Nivå 2. När bränslet brinner. Vad behövs, och vad bildas?',
      fel1: 'Inte riktigt. Tänk på vad en låga behöver för att brinna, och vad som kommer ut ur en skorsten.',
      uppgifter: [
        { q: 'Vad behöver ett bränsle för att kunna brinna?', svar: ['Syre', 'Kväve', 'Vatten'], ratt: 0,
          bra: 'Rätt! Ett bränsle behöver syre för att brinna. Därför slocknar en låga när syret tar slut, till exempel under ett glas.',
          fel2: 'Det behövs syre. Kväve och vatten släcker lågan i stället för att hjälpa den.' },
        { q: 'Vad bildas när kol eller olja brinner?', svar: ['Koldioxid och vatten', 'Kväve och helium', 'Bara värme'], ratt: 0,
          bra: 'Rätt! När kol eller olja brinner bildas koldioxid och vattenånga. Båda försvinner ut i luften genom skorstenen.',
          fel2: 'Det bildas koldioxid och vatten. Kväve och helium bildas inte när bränsle brinner.' },
        { q: 'Vad kallas det när ett ämne reagerar med syre och avger värme?', svar: ['Förbränning', 'Fotosyntes', 'Avdunstning'], ratt: 0,
          bra: 'Rätt! Det kallas förbränning. Vid förbränning reagerar bränslet med syre och det bildas värme och ljus.',
          fel2: 'Det kallas förbränning. Fotosyntes är när växter bygger socker med hjälp av solljus.' },
        { q: 'Vad används bensin och diesel mest till?', svar: ['Bilar och andra fordon', 'Att värma hus med ved', 'Att baka bröd'], ratt: 0,
          bra: 'Rätt! Bensin och diesel används mest i bilar, bussar och lastbilar. Båda görs av olja.',
          fel2: 'Bensin och diesel används i fordon. Ved används till brasor och ugnar.' },
        { q: 'Vad händer med energin i bränslet när det brinner?', svar: ['Den blir värme och ljus', 'Den försvinner helt', 'Den blir vatten'], ratt: 0,
          bra: 'Rätt! Energin försvinner inte, den byter form: den blir värme och ljus. Det är samma sak som händer i en motor.',
          fel2: 'Energin blir värme och ljus. Energi kan byta form men aldrig försvinna.' }
      ]
    },
    {
      namn: 'Bränslen och klimatet',
      scen: 'miljo',
      intro: 'Nivå 3. Bränslen och klimatet. Varför spelar bränslet roll för jorden?',
      fel1: 'Inte riktigt. Tänk på gasen som kommer ur en skorsten, och vad träden gör med den.',
      uppgifter: [
        { q: 'Vilken gas från förbränning bidrar mest till växthuseffekten?', svar: ['Koldioxid', 'Syre', 'Kväve'], ratt: 0,
          bra: 'Rätt! Koldioxid bidrar mest till växthuseffekten. Den släpps ut när kol, olja och naturgas brinner.',
          fel2: 'Koldioxid är den viktigaste växthusgasen från förbränning. Syre och kväve är inte växthusgaser.' },
        { q: 'Varför påverkar fossila bränslen klimatet?', svar: ['De släpper ut koldioxid som varit bunden i marken länge', 'De gör luften kallare', 'De tar upp koldioxid ur luften'], ratt: 0,
          bra: 'Rätt! Fossila bränslen släpper ut koldioxid som varit bunden i marken i miljontals år. Mer koldioxid i luften gör att jorden blir varmare.',
          fel2: 'De släpper ut koldioxid som legat bunden i marken länge. Det ökar växthuseffekten.' },
        { q: 'Vad är en fördel med förnybara bränslen?', svar: ['De tar inte slut och kan odlas igen', 'De är alltid gratis', 'De bildar inget vatten'], ratt: 0,
          bra: 'Rätt! Förnybara bränslen tar inte slut på samma sätt, för de kan odlas eller bildas igen. Ved, biogas och etanol är exempel.',
          fel2: 'De tar inte slut, eftersom de kan odlas eller bildas igen. Gratis är de inte.' },
        { q: 'Vad tar träden upp från luften när de växer?', svar: ['Koldioxid', 'Kol', 'Bensin'], ratt: 0,
          bra: 'Rätt! Träden tar upp koldioxid från luften när de växer. Därför kan en skog minska mängden koldioxid i luften.',
          fel2: 'Träden tar upp koldioxid. Kolet finns inne i koldioxiden, men det är gasen som tas upp.' },
        { q: 'Hur kan du själv minska utsläppen från bränslen?', svar: ['Åka buss eller cykla i stället för bil', 'Låta lamporna lysa hela dagen', 'Elda mer ved ute'], ratt: 0,
          bra: 'Rätt! Att åka buss, cykla eller gå i stället för att åka bil minskar utsläppen. Att spara energi hemma hjälper också.',
          fel2: 'Att åka buss eller cykla släpper ut mycket mindre än att åka bil varje dag.' }
      ]
    }
  ];

  var FRASER = {
    start: 'Bränslena. Läs frågan och tryck på svaret som stämmer. Du får en ledtråd om du väljer fel.',
    klarniva: 'Snyggt! Nu går vi vidare till nästa nivå.',
    klar: 'Alla nivåer är klara! Nu vet du vilka bränslen som är fossila och vilka som är förnybara.'
  };

  G.LF = { nivaer: nivaer, FRASER: FRASER, ANTAL: 15 };
})();
