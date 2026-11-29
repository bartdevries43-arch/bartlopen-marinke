/* ================================================================== *
 *  Marinke, Run Coach: van haar halve naar de 10 km en de Bruggenloop
 *  Vast schema + invullen/afvinken, Strava-achtige stats, badges.
 *  Alles lokaal in de browser. Geen server nodig (werkt ook via file://).
 * ================================================================== */

/* ========== INSTELLINGEN PER HARDLOPER, pas dit blok aan ==========
   Hergebruik deze app voor een andere loper: kopieer de map, wijzig dit
   blok, vervang coach.jpg, en pas zo nodig het PLAN/de ZONES aan.       */
const CONFIG = {
  unit:       "km",
  zonePaceSuffix: "/km",
  footEmoji:  "🏃‍♀️",
  mottos: ["Zet 'm op, strijder!", "Lekker bezig, strijder!", "Je bouwt 'm rustig op, strijder.", "Halverwege, knap volgehouden! ⚡", "Bijna race-klaar, strijder!", "Bruggenloop volbracht! Wat een prestatie, strijder. 🏅"],
  appName:    "Op naar 15K",                      // titel boven in de app
  runner:     "Marinke",                  // naam van de loper
  goal:       "10 km in 60 min, dan 15 km in 1:30", // doel (groot in de hero)
  startDate:  new Date(2026, 5, 8),       // maandag van week 1 (maand 0-based: 5 = juni)
  storeKey:   "marinkeHM.log.v1",         // UNIEKE opslagsleutel, per loper anders!
  coachName:  "Coach Bart",               // naam van de coach
  coachHandle:"@bartlopen",               // TikTok/social van de coach
  coachPhoto: "coach.jpg",                // coachfoto (bestand in deze map)
  athleteWord:"strijder",                 // hoe de coach de loper aanspreekt
  catchphrase:"Zet 'm op, strijder!",     // jouw TikTok-leus
};
/* =================================================================== */

const RUNNER = CONFIG.runner;
const GOAL = CONFIG.goal;
const START_DATE = CONFIG.startDate;
const STORE_KEY = CONFIG.storeKey;
const UNIT = CONFIG.unit === "min" ? "min" : "km";
const UNIT_LABEL = UNIT;
const nlNum = (v) => String(v).replace(".", ",");
const ZONE_SUFFIX = CONFIG.zonePaceSuffix ?? "/km";
const TOTAL_WEEKS = 27;
const COACH_INITIAL = (CONFIG.coachName.replace(/^coach\s+/i, "")[0] || "C").toUpperCase();

/* --- Tempozones (afgestemd op Marinke) ----------------------------- */
/* NB: de zonesleutel "doel" wordt hergebruikt voor het wedstrijdtempo (6:00/km),
   zodat alle bestaande kleuren in styles.css blijven werken.            */
const ZONES = [
  { key: "herstel",  name: "Herstel",          pace: "langzamer dan 7:15", info: "RPE 2-3 · uitlopen" },
  { key: "duur",     name: "Rustige duur",     pace: "6:45–7:15",          info: "RPE 3-4 · praten kan makkelijk" },
  { key: "lang",     name: "Lange duurloop",   pace: "6:55–7:30",          info: "RPE 3-4 · bij warmte nog rustiger" },
  { key: "doel",     name: "Wedstrijdtempo",   pace: "≈ 6:00",             info: "RPE 6-7 · gecontroleerd snel" },
  { key: "tempo",    name: "Tempoblokken",     pace: "6:05–6:20",          info: "RPE 6-7 · stevig" },
  { key: "interval", name: "Interval",         pace: "5:45–6:05",          info: "RPE 7-8 · nooit sprinten" },
];
const zoneByKey = Object.fromEntries(ZONES.map((z) => [z.key, z]));

/* --- Coach Bart (@bartlopen): toffe, motiverende praat per type ----- */
const COACH = {
  duur: [
    "Rustig tempo vandaag, strijder. Hier leg je je basis.",
    "Geen haast, juist deze kalme kilometers maken je sterker.",
    "Lekker ontspannen lopen. Geniet er gewoon van, strijder.",
    "Rustig is precies goed: zo blijf je fit en blessurevrij.",
    "Praten moet makkelijk kunnen. Houd 'm zacht, strijder.",
    "Niets forceren vandaag. Stap voor stap bouw je het op.",
    "Soepele benen, rustige adem. Mooi onderweg, strijder.",
    "Deze rustige meters tellen net zo hard. Vertrouw erop.",
  ],
  lang: [
    "De lange duurloop, strijder. Rustig beginnen, sterk eindigen.",
    "Tijd op de benen betaalt zich later uit. Jij kunt dit, strijder.",
    "Verdeel je krachten en geniet van de afstand.",
    "Elke kilometer telt vandaag. Mooi onderweg, strijder.",
    "Bewust rustiger dan je voelt, dat is precies goed.",
    "Geduld is je kracht vandaag, strijder. Lekker doorkabbelen.",
    "Drinken en happen oefenen mag. Rustig en constant.",
    "Dit is de basis onder je 15 km, strijder. Stap voor stap.",
  ],
  tempo: [
    "Tempoblok, strijder: stevig, maar netjes onder controle.",
    "Zoek een gelijkmatig, vlot ritme. Hier word je sneller van.",
    "Net buiten je comfortzone, daar zit je winst, strijder.",
    "Beheerst doorzetten. Je tilt je niveau rustig omhoog.",
    "Korte zinnen moeten nog lukken. Mooi gedoseerd, strijder.",
    "Niet jagen tot je verzuurt, vlot en in balans.",
    "Voel je sterker worden, strijder. Houd 'm beheerst.",
  ],
  interval: [
    "Korte inspanningen, strijder, goed herstellen ertussen.",
    "Houd elke herhaling gelijk en soepel; let op je techniek.",
    "Even pittig, dan rust. Jij houdt de regie, strijder.",
    "Scherp en gecontroleerd. Hier komt je snelheid vandaan.",
    "Lichte voeten, rustige adem tussendoor. Mooi, strijder.",
    "Geen sprint najagen, vlot en ontspannen blijft het.",
    "Elke herhaling hetzelfde. Beheerst en netjes, strijder.",
  ],
  doel: [
    "Wedstrijdtempo, strijder. Onthoud hoe dit voelt.",
    "Dit is je wedstrijdritme. Vertrouw op je benen, strijder.",
    "Beheerst op tempo blijven, precies waar je het voor doet.",
    "Voel je 6:00/km, strijder. Je bouwt er rustig naartoe.",
    "Niet sneller dan dit. Rustig vertrouwen, strijder.",
    "Dit ritme ga je terugzien op de startlijn. Prent het in.",
    "Gecontroleerd op koers, strijder. Mooi in balans.",
  ],
  herstel: [
    "Hersteldag, strijder. Rustig aan, daar word je juist beter van.",
    "Vandaag laad je op. Herstel hoort net zo goed bij trainen.",
    "Houd het licht en kalm; morgen sta je er sterker.",
    "Slim dat je rust neemt, strijder. Zo train je verstandig.",
    "Niets bewijzen vandaag. Lekker losjes.",
    "Rust is waar je groeit, strijder. Geniet ervan.",
    "Kalme benen, hoofd leeg. Precies goed.",
  ],
};

const DONE = [
  "💪 Sterk gedaan, strijder!",
  "✅ Weer een stap dichterbij, strijder!",
  "🙌 Mooi volgehouden, strijder!",
  "🌟 Knap werk, strijder!",
  "🏃‍♀️ Lekker bezig, strijder!",
  "💚 Rustig sterk, strijder!",
];
const coachLine = (zone) => {
  const arr = COACH[zone] || COACH.duur;
  return arr[Math.floor(Math.random() * arr.length)];
};

/* --- Waarom deze training? (uitleg per type) ----------------------- */
const WHY = {
  duur:     "Rustige duurlopen bouwen je aerobe motor: sterker hart, meer haarvaten en betere vetverbranding. Het grootste deel van je trainingstijd hoort hier rustig te zijn, zo kun je vaker en blessurevrij lopen.",
  lang:     "De lange duurloop traint je uithoudingsvermogen en de gewenning aan tijd op de benen. Je leert energie sparen en mentaal doorzetten, de basis onder een sterke 15 km. Bewust rustiger dan je wedstrijdtempo.",
  tempo:    "Tempoblokken liggen rond je omslagpunt. Je leert sneller lopen zónder te verzuren, precies wat je wedstrijdtempo structureel omhoog tilt.",
  interval: "Korte, snelle herhalingen prikkelen je VO2max en loopeconomie. Je benen leren vlot schakelen, zonder lang in het rood te gaan.",
  doel:     "Lopen op je wedstrijdtempo (≈ 6:00/km) maakt dat tempo vertrouwd. Op de racedag voelt het dan als thuiskomen in plaats van een gok.",
  herstel:  "Herstel is waar je sterker wordt. Lichte inspanning houdt het bloed stromen zonder nieuwe belasting, zodat de winst van de zware dagen echt binnenkomt.",
};

/* --- Helpers om het schema compact te schrijven -------------------- */
/* Loopdagen: maandag (rustig) · donderdag (kwaliteit) · zaterdag (lang) */
const ma  = (o) => ({ day: "ma", dayLabel: "Maandag",   kind: "Rustige duurloop", ...o });
const don = (o) => ({ day: "do", dayLabel: "Donderdag", kind: "Kwaliteit",        ...o });
const za  = (o) => ({ day: "za", dayLabel: "Zaterdag",  kind: "Lange duurloop",   ...o });
const zo  = (o) => ({ day: "zo", dayLabel: "Zondag",    kind: "Wedstrijd",        ...o });

/* --- Het 15-weken schema (rustig naar een eerste halve marathon) --- */
const PLAN = [
  /* ---- Fase 1 · Ritme en belastbaarheid ---- */
  { week: 1, dates: "8–14 jun", phase: "Fase 1 · Ritme en belastbaarheid", sessions: [
    ma({ zone: "duur", km: 6,  title: "6 km rustig",       goal: "Basisritme terugvinden", blocks: ["6 km op 6:45–7:15/km", "Ademhaling rustig en onder controle"] }),
    don({ zone: "duur", km: 6, title: "6 km + 4×100 m",    goal: "Techniek en soepelheid", kind: "Soepel", blocks: ["6 km rustig", "4×100 m soepel versnellen", "Versnellingen ontspannen, niet sprinten"] }),
    za({ zone: "lang", km: 10, title: "10 km rustig",      goal: "Vertrouwde duur", blocks: ["10 km op 6:55–7:20/km", "Constant en ontspannen lopen"] }),
  ]},
  { week: 2, dates: "15–21 jun", phase: "Fase 1 · Ritme en belastbaarheid", sessions: [
    ma({ zone: "duur",  km: 6, title: "6 km rustig",    goal: "Herstel en volume", blocks: ["6 km rustig op 6:45–7:15/km, makkelijk kunnen praten"] }),
    don({ zone: "tempo", km: 7, title: "3×1 km tempo",  goal: "Controle op tempo", blocks: ["1,5 km inlopen + 3 versnellingen", "3×1 km op 6:20–6:30/km", "2×2 min rustig tussen de blokken", "1 km uitlopen"] }),
    za({ zone: "lang", km: 11, title: "11 km rustig", goal: "Duur opbouwen", blocks: ["11 km op 6:55–7:25/km"] }),
  ]},
  { week: 3, dates: "22–28 jun", phase: "Fase 1 · Ritme en belastbaarheid", sessions: [
    ma({ zone: "duur",     km: 7,  title: "7 km rustig",      goal: "Meer volume", blocks: ["7 km op 6:45–7:15/km"] }),
    don({ zone: "interval", km: 7, title: "6×400 m interval", goal: "Beentjes wakker maken", blocks: ["1,5 km inlopen + 3 versnellingen", "6×400 m op 5:55–6:05/km", "400 m dribbel/wandel ertussen", "1 km uitlopen"] }),
    zo({ zone: "lang", km: 10, title: "10 km duurloop", goal: "Lange duurloop van deze week", kind: "Lange duurloop", blocks: ["10 km rustig op 6:55–7:30/km", "Oorspronkelijk stond hier de Kuiprun, die werd verplaatst naar 13 september"] }),
  ]},
  { week: 4, dates: "29 jun–5 jul", phase: "Fase 1 · Ritme en belastbaarheid", recovery: true, sessions: [
    ma({ zone: "herstel", km: 6, title: "6 km heel rustig",     goal: "Herstelweek", blocks: ["6 km, langzamer dan 7:15/km"] }),
    don({ zone: "duur",   km: 6, title: "6 km + 4×100 m",       goal: "Los blijven, geen harde prikkel", kind: "Soepel", blocks: ["6 km rustig", "4×100 m soepel"] }),
    za({ zone: "lang",    km: 9, title: "9 km ontspannen",      goal: "Herstel", blocks: ["9 km heel rustig, langzamer dan 7:15/km"] }),
  ]},

  /* ---- Fase 2 · Duur opbouwen & eerste tempoblokken ---- */
  { week: 5, dates: "6–12 jul", phase: "Fase 2 · Duur opbouwen", sessions: [
    ma({ zone: "duur", km: 7,  title: "7 km rustig",   goal: "Volume", blocks: ["7 km op 6:45–7:15/km"] }),
    don({ zone: "doel", km: 8, title: "4×1 km tempo",  goal: "HM-gevoel opdoen", blocks: ["1,5 km inlopen", "4×1 km op 6:15–6:25/km", "3×2 min rustig tussen de blokken", "1 km uitlopen"] }),
    za({ zone: "lang", km: 12, title: "12 km rustig",  goal: "Duur vasthouden", blocks: ["12 km op 6:55–7:25/km"] }),
  ]},
  { week: 6, dates: "13–19 jul", phase: "Fase 2 · Duur opbouwen", sessions: [
    ma({ zone: "duur",     km: 7,  title: "7 km rustig",      goal: "Volume", blocks: ["7 km rustig op 6:45–7:15/km"] }),
    don({ zone: "interval", km: 8, title: "5×600 m interval", goal: "Snelheidsuithouding", blocks: ["1,5 km inlopen", "5×600 m op 5:50–6:05/km", "Rustig dribbelen ertussen", "1 km uitlopen"] }),
    za({ zone: "lang", km: 14, title: "14 km rustig",         goal: "Langste tot nu toe", blocks: ["14 km op 6:55–7:30/km", "Voeding en drinken oefenen"] }),
  ]},
  { week: 7, dates: "20–26 jul", phase: "Fase 2 · Duur opbouwen", sessions: [
    ma({ zone: "duur", km: 8,  title: "8 km rustig",   goal: "Volume", blocks: ["8 km op 6:45–7:15/km"] }),
    don({ zone: "doel", km: 8, title: "8 km opbouw",   goal: "Duurtempo voelen", blocks: ["5 km rustig opbouwen", "Laatste 3 km op 6:25–6:35/km", "Rustig uitlopen"] }),
    za({ zone: "lang", km: 15, title: "15 km rustig",  goal: "Duur uitbouwen", blocks: ["15 km op 6:55–7:30/km"] }),
  ]},
  { week: 8, dates: "27 jul–2 aug", phase: "Fase 2 · Duur opbouwen", recovery: true, sessions: [
    ma({ zone: "herstel", km: 6,  title: "6 km heel rustig",   goal: "Herstelweek", blocks: ["6 km, langzamer dan 7:15/km"] }),
    don({ zone: "duur",   km: 7,  title: "7 km + 5×100 m",     goal: "Los houden", kind: "Soepel", blocks: ["7 km rustig", "5×100 m soepel"] }),
    za({ zone: "lang",    km: 11, title: "11 km ontspannen",   goal: "Herstel, geen tempo", blocks: ["11 km heel rustig, langzamer dan 7:15/km"] }),
  ]},

  /* ---- Fase 3 · Halve-marathonritme ---- */
  { week: 9, dates: "3–9 aug", phase: "Fase 3 · Halve-marathonritme", sessions: [
    ma({ zone: "duur", km: 8,  title: "8 km rustig",   goal: "Volume", blocks: ["8 km rustig op 6:45–7:15/km"] }),
    don({ zone: "tempo", km: 9, title: "3×2 km tempo", goal: "Drempelgevoel", blocks: ["1,5 km inlopen", "3×2 km op 6:15–6:25/km", "2×3 min rustig tussen de blokken", "1 km uitlopen"] }),
    za({ zone: "lang", km: 15, title: "15 km rustig",  goal: "Duur vasthouden", blocks: ["15 km op 6:55–7:30/km"] }),
  ]},
  { week: 10, dates: "10–16 aug", phase: "Fase 3 · Halve-marathonritme", sessions: [
    ma({ zone: "duur",     km: 8,  title: "8 km rustig",      goal: "Volume", blocks: ["8 km op 6:45–7:15/km"] }),
    don({ zone: "interval", km: 9, title: "6×800 m interval", goal: "Scherpte", blocks: ["1,5 km inlopen", "6×800 m op 5:50–6:05/km", "400 m herstel ertussen", "1 km uitlopen"] }),
    za({ zone: "lang", km: 17, title: "17 km rustig",         goal: "Lange duur", blocks: ["17 km op 6:55–7:30/km", "Drinken + gel oefenen"] }),
  ]},
  { week: 11, dates: "17–23 aug", phase: "Fase 3 · Halve-marathonritme", sessions: [
    ma({ zone: "duur", km: 9,  title: "9 km rustig",      goal: "Volume", blocks: ["9 km rustig op 6:45–7:15/km"] }),
    don({ zone: "doel", km: 9, title: "2×3 km op HM-tempo", goal: "HM-ritme", blocks: ["1,5 km inlopen", "2×3 km op 6:20–6:30/km", "3 min rustig tussen de twee blokken", "1 km uitlopen"] }),
    za({ zone: "lang", km: 18, title: "18 km rustig",     goal: "Piek-duur nadert", blocks: ["18 km op 6:55–7:35/km"] }),
  ]},
  { week: 12, dates: "24–30 aug", phase: "Fase 3 · Halve-marathonritme", recovery: true, sessions: [
    ma({ zone: "herstel", km: 7,  title: "7 km heel rustig", goal: "Herstelweek", blocks: ["7 km, langzamer dan 7:15/km"] }),
    don({ zone: "tempo",  km: 8,  title: "4×500 m soepel",  goal: "Los, niet zwaar", kind: "Soepel", blocks: ["8 km totaal", "4×500 m op 6:00/km", "Niet forceren, soepel blijven"] }),
    za({ zone: "lang",    km: 13, title: "13 km ontspannen", goal: "Herstel", blocks: ["13 km heel rustig, langzamer dan 7:15/km"] }),
  ]},

  /* ---- Fase 4 · Piek, taper & raceweek ---- */
  { week: 13, dates: "31 aug–6 sep", phase: "Fase 4 · Piek en scherpte", sessions: [
    ma({ zone: "duur", km: 9,  title: "9 km rustig",   goal: "Volume", blocks: ["9 km op 6:45–7:15/km"] }),
    don({ zone: "tempo", km: 10, title: "3×2 km tempo", goal: "Tempoblokken", blocks: ["1,5 km inlopen", "3×2 km op 6:10–6:20/km", "2×3 min rustig tussen de blokken", "1 km uitlopen"] }),
    za({ zone: "lang", km: 18, title: "18 km rustig",  goal: "Lange duur", blocks: ["18 km op 6:55–7:30/km", "Laatste 3 km max 6:35/km als je fris bent"] }),
  ]},
  { week: 14, dates: "7–13 sep", phase: "Fase 4 · Piek en scherpte", tuneup: true, tuneupTag: "Kuiprun", raceLabel: "🏁 Kuiprun · 10 km", sessions: [
    ma({ zone: "duur", km: 9,  title: "9 km rustig", goal: "Volume, maar benen sparen voor zondag", blocks: ["9 km rustig op 6:45–7:15/km", "Bewust rustig: zondag loop je de Kuiprun"] }),
    don({ zone: "duur", km: 7, title: "7 km met 4 versnellingen", goal: "Scherp blijven zonder moe te worden", kind: "Soepel", blocks: ["1,5 km inlopen", "4×1 min vlot op 6:10–6:20/km, met 2 min rustig joggen ertussen", "1 km uitlopen", "Geen zware intervallen meer: die heb je nu niet meer nodig"] }),
    zo({ zone: "doel", km: 10, title: "🏁 Kuiprun 10 km", goal: "Gelopen op zondag 13 september, een week voor je halve", kind: "Wedstrijd", why: "De Kuiprun was je generale: tien kilometer net iets vlotter dan je racetempo, precies een week voor je halve. Zo voel je hoe je lichaam op wedstrijdspanning reageert, zonder dat het je raceweek kost.", blocks: ["Warm rustig in: 10 min joggen plus een paar korte versnellingen", "Loop 'm gecontroleerd: dit is een week vóór je halve marathon", "Richttempo 6:15–6:30/km, iets vlotter dan je racetempo maar niet alles geven", "Voelt het goed? Loop na afloop nog 4 à 5 km rustig uit, dan heb je alsnog een stevige duurloop", "Voelt het zwaar? Gewoon uitlopen en klaar, volgende week telt", "Geniet van de sfeer in De Kuip 🎉"] }),
  ]},
  { week: 15, dates: "14–20 sep", phase: "Fase 5 · Raceweek", taper: true, race: true, raceLabel: "🏅 Doelrace · halve marathon", raceSub: "Halve marathon · richttijd 2:15", sessions: [
    ma({ zone: "herstel", km: 7, title: "7 km herstel", kind: "Herstel", goal: "Losmaken na je Kuiprun van zondag", blocks: ["7 km heel rustig, langzamer dan 7:15/km", "Zondag liep je de Kuiprun, dus vandaag alleen de benen losmaken", "Deze week loop je maar drie keer: maandag, zaterdag en zondag je halve"] }),
    za({ zone: "duur", km: 4, title: "4 km loslopen", goal: "Dag vóór de race, je enige korte prikkel deze week", kind: "Soepel", why: "Kort loslopen de dag voor je race houdt je benen soepel zonder dat het energie kost. De paar korte versnellingen zetten je spieren alvast in de wedstrijdstand, zodat de eerste kilometer niet stroef voelt.", blocks: ["4 km heel rustig", "3×100 m korte versnellingen, soepel en niet sprinten", "Leg je spullen voor morgen alvast klaar", "Vroeg naar bed en goed eten"] }),
    zo({ zone: "doel", km: 21.1, title: "🏁 Halve marathon", goal: "Doelrace · zondag 20 sep · richttijd 2:15", kind: "Doelrace", why: "Hier heb je vijftien weken naartoe gewerkt. Je lange duurlopen tot 18 km, je tempoblokken en de Kuiprun zitten allemaal in je benen. Start rustiger dan je wilt, zoek je eigen ritme en vertrouw op je opbouw. Uitlopen is het doel, 2:15 is de bonus.", blocks: ["Eerste 5 km rustig op 6:35–6:45/km", "Daarna richting 6:25–6:35/km als benen en hartslag rustig blijven", "Laatste 5 km op gevoel", "Gel rond 40, 80 en eventueel 115 min", "Geniet ervan, dit is jouw dag! 🎉"] }),
  ]},
  { week: 16, dates: "21–27 sep", phase: "Fase 6 · Herstel na je halve", recovery: true, sessions: [
    ma({ zone: "herstel", km: 5, title: "5 km herstel", kind: "Herstel", goal: "Benen losmaken na je halve marathon", why: "Na 21,1 km heeft je lichaam microschade opgelopen die tijd nodig heeft. Heel rustig bewegen brengt bloed naar je spieren en ruimt sneller op dan stilzitten. Dit is geen training, dit is opruimen.", blocks: ["5 km heel rustig, langzamer dan 7:15/km", "Voelt het stroef? Wandelpauzes mogen gewoon", "Geen tempo, geen versnellingen, niets"] }),
    don({ zone: "duur", km: 6, title: "6 km rustig", kind: "Rustig", goal: "Weer op gang komen", blocks: ["6 km op 6:45–7:15/km", "Praten moet makkelijk kunnen", "Stijve kuiten of hamstrings? Inkorten mag"] }),
    za({ zone: "duur", km: 8, title: "8 km rustig", kind: "Rustige duurloop", goal: "Rustig je ritme terugpakken", blocks: ["8 km op 6:45–7:15/km", "Dit is de laatste week waarin je nergens naartoe hoeft", "Volgende week beginnen we aan de Jan Louter loop"] }),
  ]},
  { week: 17, dates: "28 sep–4 okt", phase: "Fase 7 · Scherp voor de 10", sessions: [
    ma({ zone: "duur", km: 8, title: "8 km rustig", goal: "Basis, benen blijven rustig", blocks: ["8 km op 6:45–7:15/km", "Rustig betekent echt rustig, de snelheid komt donderdag"] }),
    don({ zone: "tempo", km: 7, title: "7 km met 5×1 min", kind: "Kwaliteit", goal: "Je benen herinneren aan 6:00/km", why: "Je halve liep je op ongeveer 6:24/km. Voor 10 km onder het uur moet 6:00/km normaal gaan voelen. Korte blokjes op dat tempo zijn de zachtste manier om daar weer aan te wennen, kort genoeg om niet te verzuren.", blocks: ["1,5 km inlopen plus 3 korte versnellingen", "5×1 min op 6:00/km, met 2 min rustig joggen ertussen", "1 km uitlopen", "Voelt 6:00 zwaar? Dat hoort deze week nog, het went snel"] }),
    za({ zone: "lang", km: 10, title: "10 km rustig", goal: "Tijd op de benen", blocks: ["10 km op 6:55–7:30/km", "Bewust rustiger dan je wedstrijdtempo"] }),
  ]},
  { week: 18, dates: "5–11 okt", phase: "Fase 7 · Scherp voor de 10", taper: true, race: true, raceLabel: "🏅 Jan Louter loop · 10 km", raceSub: "Jan Louter loop 10 km · richttijd 60:00", sessions: [
    ma({ zone: "duur", km: 6, title: "6 km rustig met 3 versnellingen", goal: "Los en scherp, niet moe", blocks: ["6 km op 6:45–7:15/km", "3×100 m soepele versnellingen aan het eind", "Niet sprinten, alleen even wakker maken"] }),
    don({ zone: "duur", km: 5, title: "5 km loslopen", kind: "Soepel", goal: "Laatste prikkel voor zaterdag", blocks: ["5 km heel rustig", "2×1 min op 6:00/km, puur als gevoelscheck", "Daarna twee dagen rust, dat is bewust"] }),
    za({ zone: "doel", km: 10, title: "🏁 Jan Louter loop 10 km", kind: "Doelrace", goal: "Zaterdag 10 oktober · richttijd 60:00", why: "Tien kilometer onder het uur betekent 6:00/km, iets meer dan twintig seconden per kilometer sneller dan je halve. Dat kan, omdat de afstand meer dan gehalveerd is. De valkuil is de eerste kilometer: die voelt makkelijk en gaat dan zomaar op 5:40. Begin op tempo, niet erboven.", blocks: ["Warm in: 10 min joggen plus 3 korte versnellingen, tot 15 min voor de start", "Eerste 2 km op 6:00–6:05/km, niet sneller, ook niet als het makkelijk voelt", "Km 3 tot 7 op 6:00/km, zoek je ritme en tel niet te veel", "Laatste 3 km: alles wat er nog in zit, hier mag het pijn doen", "Onder het uur betekent gemiddeld 6:00, dus 5 seconden verlies per km kost je het doel", "Veel plezier, geniet ervan 🎉"] }),
  ]},
  { week: 19, dates: "12–18 okt", phase: "Fase 8 · Basis voor 15 km", recovery: true, sessions: [
    ma({ zone: "herstel", km: 5, title: "5 km herstel", kind: "Herstel", goal: "Losmaken na je 10 km", blocks: ["5 km heel rustig, langzamer dan 7:15/km", "Zaterdag ging je diep, vandaag alleen bloed rondpompen"] }),
    don({ zone: "duur", km: 7, title: "7 km rustig", goal: "Rustig weer opbouwen", blocks: ["7 km op 6:45–7:15/km", "Geen tempo deze week, je lichaam verwerkt nog"] }),
    za({ zone: "lang", km: 10, title: "10 km rustig", goal: "Start van je opbouw naar 15 km", blocks: ["10 km op 6:55–7:30/km", "Vanaf nu bouwen we je lange duurloop op richting 16 km"] }),
  ]},
  { week: 20, dates: "19–25 okt", phase: "Fase 8 · Basis voor 15 km", sessions: [
    ma({ zone: "duur", km: 8, title: "8 km rustig", goal: "Basis", blocks: ["8 km op 6:45–7:15/km"] }),
    don({ zone: "tempo", km: 8, title: "2×2 km tempo", kind: "Kwaliteit", goal: "Langer op tempo blijven", why: "Voor 15 km op 6:00/km moet je dat tempo niet even kunnen, maar lang kunnen vasthouden. Blokken van 2 km trainen precies dat: je leert het tempo dragen in plaats van het te overleven.", blocks: ["1,5 km inlopen plus 3 versnellingen", "2×2 km op 6:05–6:15/km, met 3 min rustig joggen ertussen", "1 km uitlopen"] }),
    za({ zone: "lang", km: 12, title: "12 km rustig", goal: "Lange duurloop", blocks: ["12 km op 6:55–7:30/km", "Neem water mee als je langer dan 75 min onderweg bent"] }),
  ]},
  { week: 21, dates: "26 okt–1 nov", phase: "Fase 8 · Basis voor 15 km", sessions: [
    ma({ zone: "duur", km: 8, title: "8 km rustig", goal: "Basis", blocks: ["8 km op 6:45–7:15/km"] }),
    don({ zone: "interval", km: 8, title: "6×2 min interval", kind: "Kwaliteit", goal: "Loopsnelheid en vermogen", blocks: ["1,5 km inlopen plus 3 versnellingen", "6×2 min op 5:45–6:00/km, met 2 min rustig joggen ertussen", "1 km uitlopen", "Nooit sprinten, beheerst snel is het doel"] }),
    za({ zone: "lang", km: 13, title: "13 km rustig", goal: "Lange duurloop", blocks: ["13 km op 6:55–7:30/km", "Laatste 2 km mag iets vlotter als het lekker loopt"] }),
  ]},
  { week: 22, dates: "2–8 nov", phase: "Fase 8 · Basis voor 15 km", sessions: [
    ma({ zone: "duur", km: 9, title: "9 km rustig", goal: "Basis", blocks: ["9 km op 6:45–7:15/km"] }),
    don({ zone: "tempo", km: 8, title: "3×2 km tempo", kind: "Kwaliteit", goal: "Meer tijd rond je omslagpunt", blocks: ["1,5 km inlopen plus 3 versnellingen", "3×2 km op 6:05–6:15/km, met 3 min rustig joggen ertussen", "1 km uitlopen"] }),
    za({ zone: "lang", km: 14, title: "14 km rustig", goal: "Lange duurloop", blocks: ["14 km op 6:55–7:30/km", "Dit is je langste sinds je halve, rustig blijven"] }),
  ]},
  { week: 23, dates: "9–15 nov", phase: "Fase 8 · Basis voor 15 km", recovery: true, sessions: [
    ma({ zone: "herstel", km: 6, title: "6 km herstel", kind: "Herstel", goal: "Rustweek, je lichaam maakt de winst", why: "Je wordt niet sterker tijdens het trainen maar tijdens het herstellen. Na drie opbouwweken is een lichtere week geen luxe: dat is het moment waarop je lichaam de vorige weken verzilvert.", blocks: ["6 km heel rustig", "Deze week bewust minder, dat is de bedoeling"] }),
    don({ zone: "duur", km: 7, title: "7 km met 4 versnellingen", kind: "Soepel", goal: "Scherp blijven zonder moe te worden", blocks: ["1 km inlopen", "4×1 min vlot op 6:00/km, met 2 min joggen ertussen", "1 km uitlopen"] }),
    za({ zone: "duur", km: 10, title: "10 km rustig", goal: "Kort lang", blocks: ["10 km op 6:55–7:30/km"] }),
  ]},
  { week: 24, dates: "16–22 nov", phase: "Fase 9 · Op weg naar de Bruggenloop", sessions: [
    ma({ zone: "duur", km: 9, title: "9 km rustig", goal: "Basis", blocks: ["9 km op 6:45–7:15/km"] }),
    don({ zone: "interval", km: 8, title: "4×1 km", kind: "Kwaliteit", goal: "Net onder je wedstrijdtempo", blocks: ["1,5 km inlopen plus 3 versnellingen", "4×1 km op 5:55–6:05/km, met 2,5 min rustig joggen ertussen", "1 km uitlopen"] }),
    za({ zone: "lang", km: 15, title: "15 km rustig", goal: "Je eerste 15 km, de afstand van de Bruggenloop", why: "Vandaag loop je de wedstrijdafstand een keer rustig uit. Niet op tempo, gewoon om te weten dat 15 km geen onbekende meer is als je in december op de kade staat.", blocks: ["15 km op 6:55–7:30/km", "Tempo is vandaag onbelangrijk, de afstand is het doel", "Drink onderweg, je bent ruim 100 min bezig"] }),
  ]},
  { week: 25, dates: "23–29 nov", phase: "Fase 9 · Op weg naar de Bruggenloop", sessions: [
    ma({ zone: "duur", km: 9, title: "9 km rustig", goal: "Basis", blocks: ["9 km op 6:45–7:15/km"] }),
    don({ zone: "doel", km: 9, title: "2×3 km op wedstrijdtempo", kind: "Kwaliteit", goal: "6:00/km laten voelen als vanzelf", why: "Dit is de belangrijkste training van je blok. Twee keer drie kilometer op exact 6:00/km leert je lichaam het tempo van de Bruggenloop kennen. Kun je dit afmaken zonder dat de tweede blok ontspoort, dan is 1:30 realistisch.", blocks: ["1,5 km inlopen plus 3 versnellingen", "2×3 km op 6:00/km, met 4 min rustig joggen ertussen", "1 km uitlopen", "Houd je tempo in de gaten, niet sneller dan 5:55"] }),
    za({ zone: "lang", km: 16, title: "16 km rustig", goal: "Langste duurloop van dit blok", blocks: ["16 km op 6:55–7:30/km", "Laatste 3 km op 6:20–6:30/km als je je goed voelt", "Hierna wordt het lichter richting de race"] }),
  ]},
  { week: 26, dates: "30 nov–6 dec", phase: "Fase 9 · Op weg naar de Bruggenloop", sessions: [
    ma({ zone: "duur", km: 8, title: "8 km rustig", goal: "Basis, volume gaat omlaag", blocks: ["8 km op 6:45–7:15/km"] }),
    don({ zone: "interval", km: 8, title: "5×1 km", kind: "Kwaliteit", goal: "Laatste scherpe training", blocks: ["1,5 km inlopen plus 3 versnellingen", "5×1 km op 5:55–6:05/km, met 2,5 min rustig joggen ertussen", "1 km uitlopen", "Dit is je laatste harde sessie, daarna alleen nog scherp houden"] }),
    za({ zone: "doel", km: 12, title: "12 km met 4 km op wedstrijdtempo", goal: "Generale voor de Bruggenloop", blocks: ["6 km rustig op 6:55–7:15/km", "4 km op 6:00/km, precies je racetempo", "2 km uitlopen", "Zo voelt de tweede helft van je race"] }),
  ]},
  { week: 27, dates: "7–13 dec", phase: "Fase 10 · Raceweek Bruggenloop", taper: true, race: true, raceLabel: "🏅 Doelrace · Bruggenloop 15 km", raceSub: "Bruggenloop 15 km · richttijd 1:30", sessions: [
    ma({ zone: "duur", km: 6, title: "6 km rustig", goal: "Benen los, hoofd rustig", blocks: ["6 km op 6:45–7:15/km", "Deze week loop je maar drie keer: maandag, donderdag en zondag de race"] }),
    don({ zone: "duur", km: 5, title: "5 km met 4×1 min", kind: "Soepel", goal: "Scherp houden, niets meer opbouwen", why: "In de laatste week win je niets meer met trainen, je kunt het alleen nog verliezen. Korte stukjes op racetempo houden je benen wakker zonder energie te kosten.", blocks: ["1 km inlopen", "4×1 min op 6:00/km, met 2 min joggen ertussen", "1 km uitlopen", "Daarna rust tot zondag, ook als je je onrustig voelt"] }),
    zo({ zone: "doel", km: 15, title: "🏁 Bruggenloop 15 km", kind: "Doelrace", goal: "Zondag 13 december · richttijd 1:30", why: "Vijftien kilometer op 6:00/km is precies het tempo waarop je in oktober je 10 km liep, maar dan anderhalf keer zo lang. Dat is ambitieus en het kan, mits je de eerste vijf kilometer niet cadeau weggeeft. De bruggen kosten je even kracht: loop ze op gevoel en pak het tempo terug op het vlakke.", blocks: ["Warm in: 10 min joggen plus 3 korte versnellingen", "Eerste 5 km op 6:00–6:05/km, geen seconde sneller", "Km 5 tot 12 op 6:00/km, blijf bij jezelf en laat je niet meetrekken", "Op de bruggen: gelijke inspanning, niet gelijk tempo. Erover heen pak je het terug", "Laatste 3 km leeg lopen", "Loopt het niet? 1:33 is nog steeds een prachtige tijd, uitlopen gaat voor", "Geniet van Rotterdam in de winterzon 🌉"] }),
  ]},
];

/* --- Extra advies (info-kaarten) ----------------------------------- */
const INFO = [
  { icon: "🔥", title: "Warming-up en cooling-down", items: [
    "Maandag: start 1 km rustig in.",
    "Donderdag: 1,5–2 km inlopen + 3 korte versnellingen vóór de blokken.",
    "Elke training: 1 km uitlopen of 5–8 min wandelen.",
  ]},
  { icon: "💪", title: "Kracht, mobiliteit en rust", items: [
    "Kracht 2× per week 15–20 min: calf raises, step-ups, hip bridge, split squat, plank. Licht starten.",
    "Mobiliteit 5–8 min na het lopen: kuiten, heupbuigers, bilspieren, hamstrings. Geen agressief rekken.",
    "Dinsdag of zondag licht wandelen/fietsen mag; woensdag en vrijdag liefst echt rustig.",
    "Pijn die je looppas verandert, oplopende pijn of napijn de volgende ochtend: training inkorten.",
  ]},
  { icon: "🎽", title: "Jan Louter loop · 10 km", items: [
    "Zaterdag 10 oktober, richttijd 60:00. Dat is precies 6:00/km, van start tot finish.",
    "Je halve liep je op ongeveer 6:24/km. Twintig seconden per kilometer sneller over de halve afstand is een reële stap.",
    "Grootste valkuil is de eerste kilometer: die voelt altijd makkelijk en gaat zomaar op 5:40.",
    "Vijf seconden per kilometer verlies kost je het hele doel, dus kijk de eerste 3 km vaker op je horloge dan je zou willen.",
  ]},
  { icon: "🌉", title: "Bruggenloop · 15 km", items: [
    "Zondag 13 december, richttijd 1:30. Dat is óók 6:00/km, maar dan anderhalf keer zo lang.",
    "Eerlijk: dit is het ambitieuze deel van je najaar. Lukt 1:30 niet, dan is alles rond 1:33 nog steeds een sterke race.",
    "De bruggen kosten kracht. Loop ze op gelijke inspanning, niet op gelijk tempo, en pak je tempo terug op het vlakke.",
    "December betekent koud starten: langer inlopen, handschoenen aan en een laagje dat je onderweg kwijt kunt.",
  ]},
  { icon: "🥤", title: "Voeding en drinken", items: [
    "2–3 uur voor een lange duurloop een koolhydraatrijke maaltijd; kort vooraf eventueel een banaan.",
    "Langer dan 75 min: 400–600 ml per uur, bij warmte met elektrolyten.",
    "Vanaf ~14 km: oefen met 30–45 g koolhydraten per uur (1 gel per 35–45 min).",
    "Na afloop binnen 1–2 uur eiwit + koolhydraten.",
  ]},
  { icon: "🎯", title: "Taper en raceweek", items: [
    "Je Kuiprun van zondag 13 september was je laatste wedstrijdprikkel. Vanaf nu bouw je af.",
    "In een raceweek loop je maar drie keer: maandag rustig, donderdag kort scherp en dan je race.",
    "Je moet je bijna té fris voelen, dat is de bedoeling.",
    "Richttijd 1:30 over 15 km ≈ 6:00/km, maar heel en blij finishen gaat altijd voor.",
    "Start eerste 5 km rustig (6:35–6:45), daarna richting 6:25–6:35, laatste 5 km op gevoel.",
  ]},
];

/* --- Badges -------------------------------------------------------- */
const BADGES = [
  { id: "first",  icon: "👟",  name: "Eerste run",        desc: "1 training afgevinkt",   test: (s) => s.done >= 1 },
  { id: "ten",    icon: "🔟",  name: "Tien op de teller", desc: "10 trainingen gedaan",   test: (s) => s.done >= 10 },
  { id: "half",   icon: "⚡",  name: "Halverwege",        desc: "50% van het schema",     test: (s) => s.done >= s.total / 2 },
  { id: "week",   icon: "✅",  name: "Week compleet",     desc: "Een hele week afgerond", test: (s) => s.fullWeeks >= 1 },
  { id: "long",   icon: "🏔️", name: "Lange loper",       desc: "≥ 18 km gelopen",         test: (s) => s.maxDist >= 18 },
  { id: "fast",   icon: "💨",  name: "Snelle benen",      desc: "Een run onder 6:15/km",  test: (s) => s.bestPace > 0 && s.bestPace < 375 },
  { id: "streak", icon: "🔥",  name: "On fire",           desc: "Reeks van 5 trainingen", test: (s) => s.streak >= 5 },
  { id: "finish", icon: "🏅",  name: "Finisher",          desc: "Halve marathon voltooid", test: (s) => s.hmDone },
  { id: "jan10",  icon: "🎽",  name: "Jan Louter",        desc: "10 km wedstrijd gelopen", test: (s) => s.tienDone },
  { id: "sub60",  icon: "⏱️", name: "Onder het uur",     desc: "10 km binnen 60:00",      test: (s) => s.tienSub60 },
  { id: "brug",   icon: "🌉",  name: "Bruggenloop",       desc: "15 km volbracht",         test: (s) => s.brugDone },
  { id: "sub90",  icon: "🏆",  name: "Anderhalf uur",     desc: "15 km binnen 1:30",       test: (s) => s.brugSub90 },
];

/* ================================================================== *
 *  State
 * ================================================================== */
const LEGACY_KEYS = CONFIG.legacyKeys || [];

function leesSleutel(k) {
  try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === "object" ? v : null; }
  catch { return null; }
}
function aantalSessies(o) { return o ? Object.keys(o).filter((k) => /^w\d+-/.test(k)).length : 0; }
function samenvoegen(hoofd, extra) { return { ...extra, ...hoofd }; }

/* Voortgang laden. Staat er iets onder een oudere opslagsleutel, dan nemen we
   dat over, zodat niemand zijn afgevinkte trainingen kwijtraakt. */
function loadLog() {
  let uit = leesSleutel(STORE_KEY) || {};
  const eigen = aantalSessies(uit);
  LEGACY_KEYS.forEach((k) => {
    const oud = leesSleutel(k);
    if (aantalSessies(oud)) uit = samenvoegen(uit, oud);
  });
  if (aantalSessies(uit) > eigen) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(uit)); } catch {}
  }
  return uit;
}
function saveLog() {
  log.__saved = Date.now();
  try { localStorage.setItem(STORE_KEY, JSON.stringify(log)); } catch {}
  idbZet(log);
  renderLaatstOpgeslagen();
}

/* ----- Tweede back-up in IndexedDB ---------------------------------- *
 *  localStorage kan door de browser worden opgeruimd. Elke opslag gaat
 *  daarom ook naar IndexedDB; bij opstarten halen we terug wat vollediger is.
 * -------------------------------------------------------------------- */
const IDB_NAAM = "bartlopen-runcoach", IDB_STORE = "logs";
function idbOpen() {
  return new Promise((ok, nee) => {
    if (!window.indexedDB) return nee(new Error("geen indexedDB"));
    const r = indexedDB.open(IDB_NAAM, 1);
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains(IDB_STORE)) r.result.createObjectStore(IDB_STORE);
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => nee(r.error);
  });
}
async function idbZet(data) {
  try {
    const db = await idbOpen();
    await new Promise((ok, nee) => {
      const t = db.transaction(IDB_STORE, "readwrite");
      t.objectStore(IDB_STORE).put(JSON.parse(JSON.stringify(data)), STORE_KEY);
      t.oncomplete = ok; t.onerror = () => nee(t.error);
    });
  } catch {}
}
async function idbHaal() {
  try {
    const db = await idbOpen();
    return await new Promise((ok, nee) => {
      const t = db.transaction(IDB_STORE, "readonly");
      const q = t.objectStore(IDB_STORE).get(STORE_KEY);
      q.onsuccess = () => ok(q.result || null);
      q.onerror = () => nee(q.error);
    });
  } catch { return null; }
}
function herstelUitBackup() {
  return idbHaal().then((kopie) => {
    if (!kopie) { idbZet(log); return false; }
    if (aantalSessies(kopie) > aantalSessies(log)) {
      log = samenvoegen(log, kopie);
      saveLog(); renderAll();
      toast("Je voortgang is teruggehaald 🔄");
      return true;
    }
    idbZet(log);
    return false;
  }).catch(() => false);
}
function renderLaatstOpgeslagen() {
  const el = document.getElementById("lastSaved");
  if (!el) return;
  const t = log.__saved;
  if (!t) { el.textContent = ""; return; }
  const d = new Date(t), pad = (n) => String(n).padStart(2, "0");
  el.textContent = `Laatst opgeslagen: ${d.getDate()}-${pad(d.getMonth() + 1)} om ${pad(d.getHours())}:${pad(d.getMinutes())} · ${aantalSessies(log)} trainingen ingevuld`;
}
let log = loadLog();

const sid = (week, day) => `w${week}-${day}`;
const flatSessions = PLAN.flatMap((w) => w.sessions.map((s) => ({ ...s, week: w.week })));
const totalSessions = flatSessions.length;
const LAST_SESSION = flatSessions[flatSessions.length - 1];
/* Vaste ankers: zo blijft een behaalde race-badge staan als er weken bijkomen. */
const HM_SESSION = { week: 15, day: "zo" };        /* halve marathon, 20 sep */
const TIEN_SESSION = { week: 18, day: "za" };      /* Jan Louter loop, 10 okt */
const BRUG_SESSION = { week: 27, day: "zo" };      /* Bruggenloop, 13 dec */
const DAY_OFFSET = { ma: 0, di: 1, wo: 2, do: 3, vr: 4, za: 5, zo: 6, d1: 0, d2: 2, d3: 4, d4: 6 };

const escapeHtml = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

function dateAtDay(dayIndex) {
  const date = new Date(schedStartMs());
  date.setDate(date.getDate() + dayIndex);
  date.setHours(12, 0, 0, 0);
  return date;
}

function sessionDate(week, day) {
  return dateAtDay((week - 1) * 7 + (DAY_OFFSET[day] ?? 0));
}

function isoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function planningEntries() {
  return Array.isArray(log.__planning) ? log.__planning : [];
}

function planningForWeek(week) {
  const start = isoDate(dateAtDay((week - 1) * 7));
  const end = isoDate(dateAtDay((week - 1) * 7 + 6));
  return planningEntries().filter((entry) => entry.start <= end && (entry.end || entry.start) >= start);
}

function parseTime(str) {
  if (!str) return null;
  const parts = String(str).split(":").map((p) => parseInt(p, 10));
  if (parts.some((n) => Number.isNaN(n))) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] * 60;
}

function durationParts(str) {
  const total = parseTime(str) || 0;
  return { minutes: Math.floor(total / 60), seconds: total % 60 };
}

function durationValue(minutes, seconds) {
  const m = Math.max(0, parseInt(minutes, 10) || 0);
  const s = Math.min(59, Math.max(0, parseInt(seconds, 10) || 0));
  return `${m}:${String(s).padStart(2, "0")}`;
}
function paceSeconds(distance, timeStr) {
  const d = parseFloat(String(distance).replace(",", "."));
  const sec = parseTime(timeStr);
  if (!d || !sec) return null;
  return sec / d;
}
function fmtPace(perKm) {
  if (!perKm) return null;
  const m = Math.floor(perKm / 60);
  const s = Math.round(perKm % 60);
  return `${m}:${String(s).padStart(2, "0")} /km`;
}

/* Afgeleide statistieken uit de log */
function computeStats() {
  let done = 0, km = 0, maxDist = 0, maxTime = 0, bestPace = 0, secs = 0, raceDone = false;
  flatSessions.forEach((s) => {
    const e = log[sid(s.week, s.day)];
    if (!e || !e.done) return;
    done++;
    const d = parseFloat(String(e.distance || "").replace(",", ".")) || 0;
    km += d;
    if (d > maxDist) maxDist = d;
    const t = parseTime(e.time) || 0;
    secs += t;
    if (t > maxTime) maxTime = t;
    const p = paceSeconds(e.distance, e.time);
    if (p && (bestPace === 0 || p < bestPace)) bestPace = p;
    if (s.week === LAST_SESSION.week && s.day === LAST_SESSION.day) raceDone = true;
  });
  let streak = 0, run = 0;
  flatSessions.forEach((s) => {
    const e = log[sid(s.week, s.day)];
    if (e && e.done) { run++; streak = Math.max(streak, run); } else run = 0;
  });
  let fullWeeks = 0;
  PLAN.forEach((w) => {
    if (w.sessions.every((s) => log[sid(w.week, s.day)]?.done)) fullWeeks++;
  });
  const klaar = (a) => !!log[sid(a.week, a.day)]?.done;
  const tijdVan = (a) => parseTime(log[sid(a.week, a.day)]?.time) || 0;
  const hmDone = klaar(HM_SESSION), tienDone = klaar(TIEN_SESSION), brugDone = klaar(BRUG_SESSION);
  const tienSub60 = tienDone && tijdVan(TIEN_SESSION) > 0 && tijdVan(TIEN_SESSION) <= 3600;
  const brugSub90 = brugDone && tijdVan(BRUG_SESSION) > 0 && tijdVan(BRUG_SESSION) <= 5400;
  return { done, total: totalSessions, km, maxDist, maxTime, bestPace, secs, raceDone, hmDone, tienDone, brugDone, tienSub60, brugSub90, streak, fullWeeks };
}

function currentWeek() {
  const diff = Math.floor((Date.now() - schedStartMs()) / (7 * 864e5));
  /* Uit PLAN afleiden, niet uit TOTAL_WEEKS: anders blijft de huidige week
     hangen op de oude laatste week zodra er weken bijkomen. */
  return Math.min(PLAN[PLAN.length - 1].week, Math.max(1, diff + 1));
}

/* ================================================================== *
 *  Rendering
 * ================================================================== */
const $ = (id) => document.getElementById(id);

function animateCount(el, to, suffix = "") {
  const dur = 700, t0 = performance.now();
  const dec = to % 1 !== 0;
  function step(t) {
    const k = Math.min(1, (t - t0) / dur);
    const v = to * (1 - Math.pow(1 - k, 3));
    el.textContent = (dec ? v.toFixed(1).replace(".", ",") : Math.round(v)) + suffix;
    if (k < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function renderHero(stats) {
  $("runnerName").textContent = RUNNER;
  $("goalText").textContent = GOAL;
  const pct = Math.round((stats.done / stats.total) * 100);
  $("ringPct").textContent = `${pct}%`;
  const r = 52, c = 2 * Math.PI * r;
  const fg = $("ringFg");
  fg.style.strokeDasharray = c;
  fg.style.strokeDashoffset = c;
  requestAnimationFrame(() => { fg.style.strokeDashoffset = c * (1 - pct / 100); });
  const mottos = CONFIG.mottos || ["Zet 'm op, strijder!", "Lekker bezig, strijder!", "Je bouwt 'm rustig op, strijder.", "Halverwege, knap volgehouden! ⚡", "Bijna race-klaar, strijder!", "Finisher! Wat een prestatie, strijder. 🏅"];
  $("heroMotto").textContent =
    stats.raceDone ? mottos[5] : pct >= 80 ? mottos[4] : pct >= 50 ? mottos[3] : pct >= 20 ? mottos[2] : pct > 0 ? mottos[1] : mottos[0];
  renderCountdown();
  renderSubgoal();
}

function raceTarget() {
  /* De eerstvolgende race die nog moet komen; is alles geweest, dan de laatste. */
  const vandaag = new Date().setHours(0, 0, 0, 0);
  const datumVan = (w) => sessionDate(w.week, w.sessions[w.sessions.length - 1].day).setHours(0, 0, 0, 0);
  const races = PLAN.filter((w) => w.race || w.finish);
  const tuneups = PLAN.filter((w) => w.tuneup);
  /* Gelopen = datum voorbij, óf al afgevinkt (handig op de racedag zelf). */
  const gelopen = (w) => {
    const s = w.sessions[w.sessions.length - 1];
    return datumVan(w) < vandaag || !!log[sid(w.week, s.day)]?.done;
  };
  const volgende = races.find((w) => !gelopen(w)) || tuneups.find((w) => !gelopen(w));
  const rw = volgende || races[races.length - 1] || PLAN[PLAN.length - 1];
  const rs = rw.sessions[rw.sessions.length - 1];
  return { rw, rs, date: sessionDate(rw.week, rs.day), allesGelopen: !volgende };
}

function raceInfo() {
  const { rs, date, allesGelopen } = raceTarget();
  const days = Math.round((new Date(date).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
  return { days: allesGelopen ? -1 : days, name: rs.title.replace(/^[^\p{L}\d]+/u, "").trim() };
}

const NL_DAG = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
const NL_MAAND = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
function renderSubgoal() {
  const el = document.querySelector(".hero-subgoal");
  if (!el) return;
  const { rw, rs, date } = raceTarget();
  const { allesGelopen } = raceTarget();
  const voorbij = allesGelopen || date.setHours(12, 0, 0, 0) < new Date().setHours(0, 0, 0, 0);
  const kop = `${voorbij ? "🎉 Gelopen" : "🏁 Doelrace"} · ${NL_DAG[date.getDay()]} ${date.getDate()} ${NL_MAAND[date.getMonth()]}`;
  el.innerHTML = `<span>${kop}</span><strong>${rw.raceSub || rs.title.replace(/^[^\p{L}\d]+/u, "").trim()}</strong>`;
}

function renderCountdown() {
  const motto = $("heroMotto");
  if (!motto) return;
  let el = $("raceCountdown");
  if (!el) {
    el = document.createElement("p");
    el.id = "raceCountdown";
    el.className = "hero-countdown";
    motto.after(el);
  }
  const { days, name } = raceInfo();
  const wks = Math.round(days / 7), mon = Math.round(days / 30);
  el.textContent =
    days > 180 ? `🗓️ jouw grote doel: over ~${mon} maanden · ${name}` :
    days > 14 ? `🗓️ nog ${wks} weken tot je ${name}` :
    days > 1 ? `🗓️ nog ${days} dagen tot je ${name}` :
    days === 1 ? `🗓️ morgen is het zover: ${name}!` :
    days === 0 ? `🔥 vandaag is het zover: ${name}!` :
    `🎉 ${name} volbracht, chapeau!`;
}

function renderStats(stats) {
  animateCount($("statDone"), stats.done);
  animateCount($("statKm"), Math.round(stats.km * 10) / 10, " km");
  animateCount($("statStreak"), stats.streak);
  const cw = currentWeek();
  const wk = PLAN.find((w) => w.week === cw);
  const wkDone = wk.sessions.filter((s) => log[sid(cw, s.day)]?.done).length;
  $("statWeek").textContent = `${wkDone}/${wk.sessions.length}`;
}

function renderNextUp() {
  const cw = currentWeek();
  const next =
    flatSessions.find((s) => s.week >= cw && !log[sid(s.week, s.day)]?.done) ||
    flatSessions.find((s) => !log[sid(s.week, s.day)]?.done);
  const box = $("nextUp");
  if (!next) {
    box.innerHTML = `<div class="nextup-card done"><span class="nextup-eyebrow">🏅 Schema compleet</span><strong>Alles afgevinkt, chapeau, ${RUNNER}!</strong></div>`;
    return;
  }
  const z = zoneByKey[next.zone];
  box.innerHTML = `
    <button class="nextup-card zone-${next.zone}" data-week="${next.week}" data-day="${next.day}">
      <span class="nextup-eyebrow">Volgende training · week ${next.week} · ${next.dayLabel}</span>
      <strong>${next.title}</strong>
      <span class="nextup-meta">${nlNum(next[UNIT])} ${UNIT_LABEL} · ${z.name}</span>
      <span class="nextup-go">Openen ›</span>
    </button>`;
  box.querySelector(".nextup-card").addEventListener("click", () => openDetail(next.week, next.day));
}

const PLANNING_META = {
  race: {
    icon: "🏁", label: "Tussentijdse race",
    advice: "Laat deze race je lange training vervangen. Houd de training ervoor rustig en plan daarna minimaal één hersteldag.",
  },
  vacation: {
    icon: "🌴", label: "Vakantie",
    advice: "Gemiste trainingen hoef je niet in te halen. Pak bij thuiskomst de eerstvolgende rustige training op.",
  },
  rest: {
    icon: "🩹", label: "Rust / blessure",
    advice: "Herstel gaat voor het schema. Hervat pas pijnvrij en bouw de eerste week extra rustig op.",
  },
};

function formatPlanDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T12:00:00`);
  return date.toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "numeric" });
}

function renderPlanning() {
  const list = $("planningList");
  if (!list) return;
  const entries = [...planningEntries()].sort((a, b) => a.start.localeCompare(b.start));
  if (!entries.length) {
    list.innerHTML = `<div class="planning-empty"><span>🗓️</span><p>Nog niets gepland. Voeg een vakantie of oefenwedstrijd toe zodra je die weet.</p></div>`;
    return;
  }
  list.innerHTML = entries.map((entry) => {
    const meta = PLANNING_META[entry.type] || PLANNING_META.rest;
    const period = entry.end && entry.end !== entry.start
      ? `${formatPlanDate(entry.start)} – ${formatPlanDate(entry.end)}`
      : formatPlanDate(entry.start);
    return `<article class="planning-item plan-${entry.type}">
      <span class="planning-icon">${meta.icon}</span>
      <div class="planning-copy">
        <span class="planning-type">${meta.label} · ${period}</span>
        <strong>${escapeHtml(entry.title)}</strong>
        ${entry.note ? `<p>${escapeHtml(entry.note)}</p>` : ""}
        <p class="planning-advice"><b>Coachadvies:</b> ${meta.advice}</p>
      </div>
      <button class="planning-remove" type="button" data-plan-id="${escapeHtml(entry.id)}" aria-label="${escapeHtml(entry.title)} verwijderen">×</button>
    </article>`;
  }).join("");
  list.querySelectorAll(".planning-remove").forEach((button) => {
    button.addEventListener("click", () => {
      log.__planning = planningEntries().filter((entry) => entry.id !== button.dataset.planId);
      saveLog();
      renderAll();
      toast("Uit je planning verwijderd");
    });
  });
}

function renderZones() {
  $("zonesList").innerHTML = ZONES.map((z) => `
    <div class="zone-row zone-${z.key}">
      <span class="zone-dot"></span>
      <div class="zone-main"><strong>${z.name}</strong><span>${z.info}</span></div>
      <span class="zone-pace">${z.pace}${ZONE_SUFFIX ? `<small>${ZONE_SUFFIX}</small>` : ""}</span>
    </div>`).join("");
}

function renderChart() {
  const volumeSub = document.querySelector("#volumeChart")?.closest(".panel")?.querySelector(".panel-sub");
  if (volumeSub) volumeSub.textContent = `${(typeof UNIT !== "undefined" ? UNIT : "min") === "min" ? "minuten" : "kilometers"} · gepland · gedaan`;
  const cwBar = currentWeek();
  const max = Math.max(...PLAN.map((w) => w.sessions.reduce((n, s) => n + s[UNIT], 0)));
  $("volumeChart").innerHTML = PLAN.map((w) => {
    const planned = w.sessions.reduce((n, s) => n + s[UNIT], 0);
    const doneMin = w.sessions.reduce((n, s) => n + (log[sid(w.week, s.day)]?.done ? s[UNIT] : 0), 0);
    const h = Math.round((planned / max) * 100);
    const fill = planned ? Math.round((doneMin / planned) * 100) : 0;
    const cls = ((w.race || w.tuneup || w.finish) ? "is-race" : w.recovery ? "is-rest" : "") + (w.week === cwBar ? " is-now" : "");
    return `
      <div class="bar ${cls}" title="Week ${w.week}: ${nlNum(Math.round(planned * 10) / 10)} ${UNIT_LABEL} gepland">
        <div class="bar-track" style="height:${h}%">
          <div class="bar-fill" style="height:${fill}%"></div>
        </div>
        <span class="bar-x">${w.week}</span>
      </div>`;
  }).join("");
}

function tagOf(w) {
  if (w.finish) return `<span class="week-tag tag-race">Finale</span>`;
  if (w.race) return `<span class="week-tag tag-race">Raceweek</span>`;
  if (w.tuneup) return `<span class="week-tag tag-tuneup">${w.tuneupTag || "Wedstrijd"}</span>`;
  if (w.recovery) return `<span class="week-tag tag-rest">Herstel</span>`;
  if (w.taper) return `<span class="week-tag tag-taper">Taper</span>`;
  return "";
}

function renderWeeks() {
  const cw = currentWeek();
  const todayIso = isoDate(new Date());
  let html = "", lastPhase = "";
  PLAN.forEach((w, i) => {
    if (w.phase !== lastPhase) { html += `<h4 class="sub-phase reveal">${w.phase}</h4>`; lastPhase = w.phase; }
    const sess = w.sessions.map((s) => {
      const e = log[sid(w.week, s.day)] || {};
      const z = zoneByKey[s.zone];
      const pace = fmtPace(paceSeconds(e.distance, e.time));
      const bits = [];
      if (e.distance) bits.push(`${e.distance} km`);
      if (pace) bits.push(pace);
      if (e.hr) bits.push(`${e.hr} bpm`);
      const logged = bits.length ? `<span class="session-logged">📊 ${bits.join(" · ")}</span>` : "";
      const lastDay = w.sessions[w.sessions.length - 1].day;
      const isRaceSession = (w.race || w.tuneup || w.finish) && s.day === lastDay;
      const isToday = isoDate(sessionDate(w.week, s.day)) === todayIso;
      const raceKicker = isRaceSession
        ? `<span class="session-race-kicker">${w.raceLabel || (w.race ? "🏅 Doelrace" : w.tuneup ? "🏁 Wedstrijd" : "🏁 Finale")}</span>`
        : "";
      return `
        <button class="session zone-${s.zone} ${isRaceSession ? "is-race-session" : ""} ${e.done ? "is-done" : ""} ${isToday ? "is-today" : ""}" data-week="${w.week}" data-day="${s.day}">
          <span class="session-day">${isRaceSession ? "<small>🏁</small>" : ""}${s.dayLabel.slice(0, 2)}</span>
          <span class="session-body">
            ${raceKicker}
            <span class="session-title">${s.title}${isToday ? ' <span class="today-badge">Vandaag</span>' : ""}</span>
            <span class="session-meta">${nlNum(s[UNIT])} ${UNIT_LABEL} · ${s.kind}</span>
            ${logged}
          </span>
          <span class="session-check">${e.done ? "✓" : ""}</span>
        </button>`;
    }).join("");
    const weekPlans = planningForWeek(w.week);
    const planStrip = weekPlans.length ? `<div class="week-planning">${weekPlans.map((entry) => {
      const meta = PLANNING_META[entry.type] || PLANNING_META.rest;
      return `<span>${meta.icon} ${escapeHtml(entry.title)}</span>`;
    }).join("")}</div>` : "";
    html += `
      <article class="week-card reveal ${w.tuneup ? "is-tuneup-week" : ""} ${w.race ? "is-goal-race-week" : ""} ${w.week === cw ? "is-current" : ""} ${w.week < cw ? (w.sessions.every((x) => log[sid(w.week, x.day)]?.done) ? "is-complete" : "is-missed") : ""}" style="--i:${i % 4}">
        <header class="week-head">
          <div><span class="week-no">Week ${w.week}</span><span class="week-dates">${weekDateLabel(w)}</span></div>
          ${w.week === cw ? `<span class="week-tag tag-now">Nu</span>` : w.week < cw ? (w.sessions.every((x) => log[sid(w.week, x.day)]?.done) ? `<span class="week-tag tag-done">✓ af</span>` : `<span class="week-tag tag-missed">gemist</span>`) : tagOf(w)}
        </header>
        ${planStrip}
        <div class="session-list">${sess}</div>
      </article>`;
  });
  $("weeksList").innerHTML = html;
  /* Koppen altijd kloppend met het schema */
  const schemaKop = [...document.querySelectorAll(".phase-head")].find((e) => /Het schema/.test(e.textContent));
  if (schemaKop) schemaKop.textContent = `Het schema · ${PLAN.length} weken`;
  $("weeksList").querySelectorAll(".session").forEach((b) =>
    b.addEventListener("click", () => openDetail(+b.dataset.week, b.dataset.day)));
  observeReveals();
}

function renderBadges(stats) {
  $("badgeGrid").innerHTML = BADGES.map((b) => {
    const got = b.test(stats);
    return `
      <div class="badge ${got ? "got" : "locked"}" title="${b.desc}">
        <span class="badge-icon">${got ? b.icon : "🔒"}</span>
        <strong>${b.name}</strong>
        <span class="badge-desc">${b.desc}</span>
      </div>`;
  }).join("");
}

function renderInfo() {
  /* Open kaarten blijven open als de lijst opnieuw wordt getekend. */
  const open = new Set([...document.querySelectorAll("#infoList details[open]")].map((d) => d.dataset.i));
  const eerste = !document.querySelector("#infoList details");
  $("infoList").innerHTML = INFO.map((c, i) => `
    <details class="info-card" data-i="${i}" ${(eerste && i === 0) || open.has(String(i)) ? "open" : ""}>
      <summary><span class="info-icon">${c.icon}</span><span class="info-title">${c.title}</span></summary>
      <ul>${c.items.map((t) => `<li>${t}</li>`).join("")}</ul>
    </details>`).join("");
}

/* ----- Snelknop: gelijk naar je trainingen ------------------------------ */
function renderNaarTrainingen() {
  const hero = document.querySelector("#listView .hero");
  if (!hero) return;
  let btn = document.getElementById("naarTrainingen");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "naarTrainingen";
    btn.type = "button";
    btn.className = "naar-trainingen";
    btn.addEventListener("click", naarTrainingen);
    hero.insertAdjacentElement("afterend", btn);
  }
  const cw = currentWeek();
  const laatste = PLAN[PLAN.length - 1].week;
  const volgende = flatSessions.find((s) => s.week >= cw && !log[sid(s.week, s.day)]?.done);
  const sub = volgende
    ? `Week ${cw} van ${laatste} · volgende: ${volgende.title.replace(/^[^\p{L}\d]+/u, "").trim()}`
    : `Week ${cw} van ${laatste} · bekijk je schema`;
  const emoji = (typeof CONFIG !== "undefined" && CONFIG.footEmoji) || "🏃";
  btn.setAttribute("aria-label", `Gelijk naar je trainingen. ${sub}`);
  btn.innerHTML = `<span class="nt-icoon" aria-hidden="true">${emoji}</span>` +
    `<span class="nt-tekst"><strong>Gelijk naar je trainingen</strong><small>${escapeHtml(sub)}</small></span>` +
    `<span class="nt-pijl" aria-hidden="true">↓</span>`;
}
function naarTrainingen() {
  const doel = document.querySelector(".week-card.is-current") || document.querySelector(".weeks");
  if (!doel) return;
  doel.classList.add("in");
  const bar = document.querySelector(".topbar");
  const y = doel.getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 0) - 8;
  window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
}

function addJumpButton() {
  const head = document.querySelector(".weeks .phase-head");
  if (!head || document.getElementById("jumpNow")) return;
  const btn = document.createElement("button");
  btn.id = "jumpNow";
  btn.type = "button";
  btn.className = "jump-now";
  btn.textContent = "Naar deze week ↓";
  btn.addEventListener("click", () =>
    document.querySelector(".week-card.is-current")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  head.insertAdjacentElement("afterend", btn);
}

/* ----- Extra's: begroeting, records, consistentie ------------------- */
function greetingWord() {
  const h = new Date().getHours();
  return h < 6 ? "Goedenacht" : h < 12 ? "Goedemorgen" : h < 18 ? "Goedemiddag" : "Goedenavond";
}
function renderGreeting() {
  const copy = document.querySelector(".hero-copy");
  if (!copy) return;
  let el = document.getElementById("heroGreeting");
  if (!el) {
    el = document.createElement("p");
    el.id = "heroGreeting";
    el.className = "hero-greeting";
    copy.insertBefore(el, copy.firstChild);
  }
  el.textContent = `${greetingWord()}, ${RUNNER.split(" ")[0]} 👋`;
}
function renderRecords(stats) {
  const anchor = document.querySelector(".weeks");
  if (!anchor) return;
  let sec = document.getElementById("recordsPanel");
  if (!sec) {
    sec = document.createElement("section");
    sec.id = "recordsPanel";
    sec.className = "panel reveal";
    anchor.parentNode.insertBefore(sec, anchor);
  }
  const pace = fmtPace(stats.bestPace);
  const longest = UNIT === "min"
    ? (stats.maxTime ? `${Math.round(stats.maxTime / 60)} min` : "–")
    : (stats.maxDist ? `${nlNum(stats.maxDist)} km` : "–");
  const totaalMin = stats.secs ? `${Math.round(stats.secs / 60)} min` : "–";
  const rows = UNIT === "min"
    ? [
        stats.bestPace ? ["⚡ Snelste tempo", pace] : ["✅ Trainingen gedaan", String(stats.done)],
        ["⏱️ Langste loop", longest],
        ["📊 Totaal gelopen", totaalMin],
        ["🔥 Langste reeks", String(stats.streak)],
      ]
    : [
        ["⚡ Snelste tempo", pace || "–"],
        ["🏔️ Verste loop", longest],
        ["📊 Totaal gelopen", `${nlNum(Math.round(stats.km * 10) / 10)} km`],
        ["🔥 Langste reeks", String(stats.streak)],
      ];
  sec.innerHTML = `<h3 class="panel-head">Jouw records</h3>
    <div class="records">${rows.map(([l, v]) =>
      `<div class="record"><span class="record-val">${v}</span><span class="record-label">${l}</span></div>`).join("")}</div>`;
}
function renderConsistency() {
  const grid = document.querySelector(".stats-grid");
  if (!grid) return;
  let sec = document.getElementById("consistencyStrip");
  if (!sec) {
    sec = document.createElement("section");
    sec.id = "consistencyStrip";
    sec.className = "panel consistency-panel reveal";
    grid.parentNode.insertBefore(sec, grid.nextSibling);
  }
  const todayIso = isoDate(new Date());
  const cw = currentWeek();
  let done = 0, total = 0;
  const cols = PLAN.map((w) => {
    const cells = w.sessions.map((s) => {
      const e = log[sid(w.week, s.day)] || {};
      const dIso = isoDate(sessionDate(w.week, s.day));
      total++;
      if (e.done) done++;
      const cls = e.done ? "is-done" : dIso < todayIso ? "is-missed" : "is-todo";
      return `<span class="ccell ${cls}${dIso === todayIso ? " is-today" : ""}" title="Week ${w.week} \u00b7 ${s.dayLabel}"></span>`;
    }).join("");
    return `<div class="cweek${w.week === cw ? " is-current" : ""}"><div class="ccells">${cells}</div><span class="cweek-no">${w.week}</span></div>`;
  }).join("");
  const pct = total ? Math.round((done / total) * 100) : 0;
  sec.innerHTML = `
    <h3 class="panel-head">Consistentie <span class="panel-sub">elk blokje is een training</span></h3>
    <div class="cweeks">${cols}</div>
    <div class="cons-foot">
      <div class="cons-legend"><span><i class="ck ck-done"></i>afgerond</span><span><i class="ck ck-missed"></i>gemist</span><span><i class="ck ck-todo"></i>komt nog</span></div>
      <span class="cons-score"><strong>${done}/${total}</strong> gedaan \u00b7 ${pct}%</span>
    </div>`;
}

/* ----- Schema opschuiven (drukke week) ------------------------------ */
const NL_MND = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
function weekOffset() { return (log && log.__weekOffset) || 0; }
function schedStartMs() { return START_DATE.getTime() + weekOffset() * 7 * 864e5; }
function weekDateLabel(w) {
  if (!weekOffset()) return w.dates;
  const mon = dateAtDay((w.week - 1) * 7), sun = dateAtDay((w.week - 1) * 7 + 6);
  return `${mon.getDate()} ${NL_MND[mon.getMonth()]}–${sun.getDate()} ${NL_MND[sun.getMonth()]}`;
}
function renderShiftControl() {
  const head = document.querySelector(".weeks .phase-head");
  if (!head) return;
  let el = document.getElementById("shiftControl");
  if (!el) {
    el = document.createElement("div");
    el.id = "shiftControl";
    el.className = "shift-control reveal";
    head.insertAdjacentElement("afterend", el);
  }
  const off = weekOffset();
  const wk = (n) => `${n} week${n > 1 ? "en" : ""}`;
  el.innerHTML = off > 0
    ? `<div class="shift-copy"><strong>Schema ${wk(off)} opgeschoven</strong><span>Je hele schema loopt nu ${wk(off)} langer. Niks staat op gemist.</span></div><div class="shift-btns"><button id="shiftMore" type="button">Nog een week</button><button id="shiftReset" type="button" class="ghost">Ongedaan maken</button></div>`
    : `<div class="shift-copy"><strong>Drukke week gehad?</strong><span>Schuif je hele schema een week op, dan raak je niks kwijt.</span></div><div class="shift-btns"><button id="shiftMore" type="button">Schuif 1 week op ↦</button></div>`;
  el.querySelector("#shiftMore").addEventListener("click", () => {
    if (!confirm("Je hele schema een week opschuiven?\n\nAlle trainingen schuiven mee. Je kunt dit altijd terugzetten.")) return;
    log.__weekOffset = weekOffset() + 1; saveLog(); renderAll();
    toast("Schema een week opgeschoven 📅");
  });
  const rs = el.querySelector("#shiftReset");
  if (rs) rs.addEventListener("click", () => {
    log.__weekOffset = 0; saveLog(); renderAll();
    toast("Opschuiven ongedaan gemaakt");
  });

  /* Duidelijke melding bovenaan: een per ongeluk verschoven schema moet je
     meteen zien, niet pas als je ver naar beneden scrollt. */
  const hero = document.querySelector(".hero");
  let notice = document.getElementById("shiftNotice");
  if (off > 0 && hero) {
    if (!notice) {
      notice = document.createElement("div");
      notice.id = "shiftNotice";
      notice.className = "shift-notice";
      hero.insertAdjacentElement("afterend", notice);
    }
    notice.innerHTML = `<div class="shift-copy"><strong>\u{1F4C5} Je schema staat ${wk(off)} opgeschoven</strong><span>Daardoor sta je ${wk(off)} eerder in je schema dan de kalender. Klopt dat niet? Zet het gewoon terug.</span></div><div class="shift-btns"><button id="noticeReset" type="button">Zet terug</button></div>`;
    notice.querySelector("#noticeReset").addEventListener("click", () => {
      log.__weekOffset = 0; saveLog(); renderAll();
      toast("Schema teruggezet \u{1F4C5}");
    });
  } else if (notice) {
    notice.remove();
  }
}

function renderAll() {
  const stats = computeStats();
  renderHero(stats);
  renderNaarTrainingen();
  renderStats(stats);
  renderGreeting();
  renderConsistency();
  renderNextUp();
  renderPlanning();
  renderChart();
  renderZones();
  renderWeeks();
  addJumpButton();
  renderShiftControl();
  renderBadges(stats);
  renderRecords(stats);
  renderInfo();
  observeReveals();
}

/* ----- Detailweergave ------------------------------------------------ */
function openDetail(week, day) {
  const w = PLAN.find((x) => x.week === week);
  const s = w.sessions.find((x) => x.day === day);
  /* Alleen de wedstrijd zelf is een wedstrijd, niet de andere trainingen in die week. */
  const isRaceDetail = (w.race || w.tuneup || w.finish) && s.day === w.sessions[w.sessions.length - 1].day;
  const id = sid(week, day);
  const e = log[id] || {};
  const z = zoneByKey[s.zone];
  const enteredTime = durationParts(e.time);

  $("detailTitle").textContent = `Week ${week} · ${s.dayLabel}`;
  $("detailBody").innerHTML = `
    <div class="detail-hero zone-${s.zone}">
      <span class="detail-kind">${s.kind} · ${nlNum(s[UNIT])} ${UNIT_LABEL}</span>
      <h2>${s.title}</h2>
      <p class="detail-goal">${s.goal}</p>
      <span class="detail-zone">${z.name} · ${z.info}</span>
    </div>

    <div class="coach-bubble">
      <div class="coach-ava">
        <img src="${CONFIG.coachPhoto}" alt="${CONFIG.coachName}" onerror="this.style.display='none'">
        <span>${COACH_INITIAL}</span>
      </div>
      <div class="coach-text">
        <strong>${CONFIG.coachName} <span class="coach-handle">${CONFIG.coachHandle}</span></strong>
        <p>${coachLine(s.zone)}</p>
      </div>
    </div>

    <section class="detail-block why">
      <h4>${isRaceDetail ? "Waarom deze wedstrijd" : "Waarom deze training"}</h4>
      <p>${s.why || WHY[s.zone] || ""}</p>
    </section>

    <section class="detail-block">
      <h4>Opbouw</h4>
      <ol class="block-list">${s.blocks.map((b) => `<li>${b}</li>`).join("")}</ol>
    </section>

    <section class="detail-block">
      <h4>${isRaceDetail ? "Invullen na de wedstrijd" : "Invullen na de training"}</h4>
      <div class="form-grid">
        <label>Afstand (km)
          <input id="fDistance" type="text" inputmode="decimal" placeholder="bv. 6,2" value="${escapeHtml(e.distance ?? "")}">
        </label>
        <label>Tijd
          <span class="duration-input">
            <input id="fTimeMinutes" type="number" inputmode="numeric" min="0" max="999" placeholder="36" value="${enteredTime.minutes || ""}" aria-label="Minuten">
            <span>min</span>
            <input id="fTimeSeconds" type="number" inputmode="numeric" min="0" max="59" placeholder="30" value="${enteredTime.seconds || ""}" aria-label="Seconden">
            <span>sec</span>
          </span>
        </label>
        <label class="full">Gemiddeld tempo
          <output id="fPace" class="pace-out">${fmtPace(paceSeconds(e.distance, e.time)) || "–"}</output>
        </label>
        <label>Hartslag (bpm)
          <input id="fHr" type="number" inputmode="numeric" placeholder="bv. 152" value="${escapeHtml(e.hr ?? "")}">
        </label>
        <label>Gevoel / zwaarte
          <select id="fFeel">
            ${["", "1 · heel licht", "2 · licht", "3 · prima", "4 · pittig", "5 · zwaar"]
              .map((o) => `<option value="${o}" ${String(e.feel ?? "") === o ? "selected" : ""}>${o || "Kies…"}</option>`).join("")}
          </select>
        </label>
        <label class="full">Notitie
          <textarea id="fNote" rows="2" placeholder="Hoe ging het?">${escapeHtml(e.note ?? "")}</textarea>
        </label>
      </div>
    </section>

    <div class="detail-actions">
      <button id="toggleDone" class="btn-primary ${e.done ? "is-done" : ""}">${e.done ? "✓ Gedaan" : "Markeer als gedaan"}</button>
      <button id="saveSession" class="btn-ghost">Opslaan</button>
    </div>`;

  const readTime = () => {
    if (!$("fTimeMinutes").value && !$("fTimeSeconds").value) return "";
    return durationValue($("fTimeMinutes").value, $("fTimeSeconds").value);
  };
  const recalc = () => ($("fPace").textContent = fmtPace(paceSeconds($("fDistance").value, readTime())) || "–");
  $("fDistance").addEventListener("input", recalc);
  $("fTimeMinutes").addEventListener("input", recalc);
  $("fTimeSeconds").addEventListener("input", () => {
    if (+$("fTimeSeconds").value > 59) $("fTimeSeconds").value = "59";
    recalc();
  });

  const collect = () => ({
    ...log[id],
    distance: $("fDistance").value.trim(),
    time: readTime(),
    hr: $("fHr").value.trim(),
    feel: $("fFeel").value,
    note: $("fNote").value.trim(),
  });

  $("saveSession").addEventListener("click", () => {
    log[id] = collect(); saveLog();
    toast("Opgeslagen 💾");
    closeDetail();
  });
  $("toggleDone").addEventListener("click", () => {
    const cur = collect();
    cur.done = !cur.done;
    log[id] = cur; saveLog();
    if (cur.done) {
      celebrate();
      const raceNaam = s.title.replace(/^[^\p{L}\d]+/u, "").trim();
      toast(!isRaceDetail
        ? DONE[Math.floor(Math.random() * DONE.length)]
        : w.race || w.finish
          ? `🏅 ${raceNaam} volbracht! Wat een prestatie, strijder.`
          : w.tuneup
            ? `🏁 ${raceNaam} gelopen, sterk gepacet!`
            : DONE[Math.floor(Math.random() * DONE.length)]);
    }
    closeDetail();
  });

  showView("detail");
}

function closeDetail() { renderAll(); showView("list"); }

function showView(name) {
  const list = $("listView"), detail = $("detailView"), back = $("backButton");
  if (name === "detail") {
    list.classList.add("hidden");
    detail.classList.remove("hidden");
    requestAnimationFrame(() => detail.classList.add("is-in"));
    back.classList.remove("hidden");
    window.scrollTo(0, 0);
  } else {
    detail.classList.remove("is-in");
    back.classList.add("hidden");
    setTimeout(() => {
      detail.classList.add("hidden");
      list.classList.remove("hidden");
      window.scrollTo(0, 0);
    }, 280);
  }
}

/* ----- Invliegende beelden -------------------------------------------- */
let io, initialRevealDone = false;
function observeReveals() {
  // Na de eerste keer: nieuw getekende blokken meteen tonen (geen her-animatie bij navigeren)
  if (initialRevealDone) {
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => el.classList.add("in"));
    return;
  }
  io = io || new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
}

/* ----- Toast ----------------------------------------------------------- */
let toastT;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ----- Confetti --------------------------------------------------------- */
function celebrate() {
  const cv = $("confetti");
  const ctx = cv.getContext("2d");
  cv.width = innerWidth; cv.height = innerHeight;
  const cs = getComputedStyle(document.documentElement);
  const colors = ["--volt", "--flame", "--pastel-blue", "--violet"]
    .map((v) => cs.getPropertyValue(v).trim()).filter(Boolean).concat("#ffffff");
  const parts = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2, y: innerHeight / 3,
    vx: (Math.random() - 0.5) * 14, vy: Math.random() * -16 - 4,
    s: Math.random() * 7 + 4, c: colors[(Math.random() * colors.length) | 0],
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
  }));
  let frame = 0;
  (function loop() {
    frame++;
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach((p) => {
      p.vy += 0.45; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      ctx.restore();
    });
    if (frame < 120) requestAnimationFrame(loop);
    else ctx.clearRect(0, 0, cv.width, cv.height);
  })();
}

/* ================================================================== *
 *  Init
 * ================================================================== */
/* Branding uit CONFIG zetten (zodat templaten makkelijk is) */
document.title = `${CONFIG.appName} · ${CONFIG.coachHandle}`;
if ($("appName")) $("appName").textContent = CONFIG.appName;
if ($("brandHandle")) $("brandHandle").textContent = CONFIG.coachHandle;
if ($("footCredit")) {
  $("footCredit").innerHTML =
    `<span class="catch">${CONFIG.catchphrase}</span>` +
    `Coaching door ${CONFIG.coachName} · TikTok <strong>${CONFIG.coachHandle}</strong> ${CONFIG.footEmoji || "🏃\u200d♀️"}`;
}

function setPlanningForm(open) {
  const form = $("planningForm");
  const toggle = $("togglePlanningForm");
  form.classList.toggle("hidden", !open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "× Sluiten" : "＋ Toevoegen";
  if (open && !$("planStart").value) $("planStart").value = isoDate(new Date());
}

$("togglePlanningForm").addEventListener("click", () => {
  setPlanningForm($("planningForm").classList.contains("hidden"));
});
$("cancelPlanning").addEventListener("click", () => setPlanningForm(false));
$("planningForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const start = $("planStart").value;
  const end = $("planEnd").value || start;
  if (end < start) {
    toast("De einddatum ligt vóór de startdatum");
    return;
  }
  const entry = {
    id: `plan-${Date.now()}`,
    type: $("planType").value,
    title: $("planTitle").value.trim(),
    start,
    end,
    note: $("planNote").value.trim(),
  };
  log.__planning = [...planningEntries(), entry];
  saveLog();
  $("planningForm").reset();
  setPlanningForm(false);
  renderAll();
  toast("Toegevoegd aan je schema 🗓️");
});

$("backButton").addEventListener("click", closeDetail);
$("resetButton").addEventListener("click", () => {
  if (confirm("Alle ingevulde voortgang wissen?")) { log = {}; saveLog(); renderAll(); toast("Voortgang gewist"); }
});

/* ----- Back-up: exporteren / importeren ------------------------------- */
function downloadJSON(filename, obj) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }));
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function downloadText(filename, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function icsEscape(value) {
  return String(value || "")
    .replaceAll("\\", "\\\\")
    .replaceAll(/\r?\n/g, "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;");
}

function icsDay(value) {
  const date = typeof value === "string" ? new Date(`${value}T12:00:00`) : value;
  return isoDate(date).replaceAll("-", "");
}

function addDays(value, amount) {
  const date = typeof value === "string" ? new Date(`${value}T12:00:00`) : new Date(value);
  date.setDate(date.getDate() + amount);
  return date;
}

function calendarFile() {
  const stamp = new Date().toISOString().replaceAll(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "PRODID:-//bartlopen//Run Coach//NL",
    `X-WR-CALNAME:${icsEscape(CONFIG.appName)} · ${icsEscape(RUNNER)}`,
  ];
  flatSessions.forEach((session) => {
    const date = sessionDate(session.week, session.day);
    const z = zoneByKey[session.zone];
    lines.push(
      "BEGIN:VEVENT",
      `UID:${sid(session.week, session.day)}-${icsDay(date)}@bartlopen.nl`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDay(date)}`,
      `DTEND;VALUE=DATE:${icsDay(addDays(date, 1))}`,
      `SUMMARY:${icsEscape(`${CONFIG.footEmoji || "🏃\u200d♀️"} ${session.title}`)}`,
      `DESCRIPTION:${icsEscape(`${nlNum(session[UNIT])} ${UNIT_LABEL} · ${z.name}\n${session.goal}\n\n${session.blocks.join("\n")}`)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  });
  planningEntries().forEach((entry) => {
    const meta = PLANNING_META[entry.type] || PLANNING_META.rest;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${icsEscape(entry.id)}@bartlopen.nl`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDay(entry.start)}`,
      `DTEND;VALUE=DATE:${icsDay(addDays(entry.end || entry.start, 1))}`,
      `SUMMARY:${icsEscape(`${meta.icon} ${entry.title}`)}`,
      `DESCRIPTION:${icsEscape(`${entry.note ? `${entry.note}\n\n` : ""}Coachadvies: ${meta.advice}`)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  });
  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}
$("exportBtn").addEventListener("click", () => {
  downloadJSON(`${CONFIG.appName.replace(/\s+/g, "-")}-voortgang.json`, {
    app: "bartlopen-runcoach", storeKey: STORE_KEY, runner: RUNNER,
    exportedAt: new Date().toISOString(), log,
  });
  toast("Back-up opgeslagen ⬇︎");
});
$("importBtn").addEventListener("click", () => $("importFile").click());
$("importFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      const incoming = data && data.log ? data.log : data;
      if (!incoming || typeof incoming !== "object") throw new Error("ongeldig");
      log = { ...log, ...incoming };
      saveLog(); renderAll();
      toast("Back-up geladen ⬆︎, welkom terug!");
    } catch {
      toast("Kon dit bestand niet lezen");
    }
    e.target.value = "";
  };
  reader.readAsText(file);
});

$("calendarBtn").addEventListener("click", () => {
  downloadText(`${CONFIG.appName.replace(/\s+/g, "-")}-schema.ics`, calendarFile(), "text/calendar;charset=utf-8");
  toast("Agenda-bestand staat klaar 🗓️");
});

$("pdfBtn").addEventListener("click", () => {
  document.body.classList.add("print-schema");
  const cleanup = () => document.body.classList.remove("print-schema");
  window.addEventListener("afterprint", cleanup, { once: true });
  window.print();
  setTimeout(cleanup, 1500);
});

/* Alles tekenen */
renderAll();
renderLaatstOpgeslagen();
herstelUitBackup();
/* Na de intro-animatie geen her-fade meer; failsafe die alles zeker toont */
setTimeout(() => { initialRevealDone = true; }, 900);
setTimeout(() => document.querySelectorAll(".reveal:not(.in)").forEach((el) => el.classList.add("in")), 1600);

/* Intro-splash netjes weg laten faden (tikken slaat 'm over) */
(function () {
  const splash = $("splash");
  if (!splash) return;
  const hide = () => splash.classList.add("gone");
  setTimeout(hide, 1100);
  splash.addEventListener("click", hide);
  setTimeout(() => splash.remove(), 1700);
})();

/* Service worker voor offline gebruik (alleen op http/https, niet via file://) */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  /* Auto-verversen: nieuwe versie neemt over -> pagina herlaadt zichzelf een keer */
  const hadController = !!navigator.serviceWorker.controller;
  let autoReloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || autoReloaded) return;
    autoReloaded = true;
    window.location.reload();
  });
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

/* Vraag de browser om je voortgang echt te bewaren. Zonder dit mag een
   browser opgeslagen gegevens opruimen als er ruimte nodig is, en dan ben
   je je afgevinkte trainingen kwijt. */
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persisted()
    .then((al) => (al ? true : navigator.storage.persist()))
    .catch(() => {});
}
