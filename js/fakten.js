// Echte Fakten mit Quelle, erzeugt durch fakten-bauen.py aus ../wissen/fakten.json
const FAKTEN=[
{
"thema": "strom",
"titel": "Energie pro Gast",
"text": "Ein mittleres Hotel in den Emiraten braucht rund 94 kWh Energie pro Gast und Nacht. Die Spanne reicht von 26 bis 336 kWh.",
"quelle": "Emirates Green Building Council, Hotel-Benchmark 2016",
"url": "https://emiratesgbc.org/wp-content/uploads/2020/06/EmiratesGBC-Energy-and-Water-Benchmarking-for-UAE-Hotels-2016-Report-1.pdf",
"passt": [
"hotel"
]
},
{
"thema": "strom",
"titel": "Resort gegen Hotel",
"text": "Auf Fidschi brauchten Resorts rund 123 kWh Energie pro Gast und Nacht, einfache Hotels nur etwa 9. Die Stichprobe war klein.",
"quelle": "Studie zu Tourismus und Energie auf Fidschi (PMC7127100), umgerechnet aus MJ",
"url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7127100/",
"passt": [
"anlage",
"hotel"
]
},
{
"thema": "strom",
"titel": "Sonne und Wind auf Hawaii",
"text": "Solarparks auf Hawaii schafften 2024 im Schnitt 18 Prozent ihrer Höchstleistung, Windräder 32 Prozent.",
"quelle": "US-Energiebehörde EIA, Tabelle F53 (2024)",
"url": "https://www.eia.gov/state/seds/sep_fuel/html/pdf/fuel_cf.pdf",
"passt": [
"windrad",
"solar"
]
},
{
"thema": "strom",
"titel": "Sonnenstrom auf Zypern",
"text": "Ein Solarpark in Bafra auf Zypern hat 2257 kWp Leistung. Im Jahr 2025 lieferte er rund 4 Millionen kWh Strom.",
"quelle": "Limak (Betreiber)",
"url": "https://www.limak.com.tr/sectors/energy/energy-generation/cyprus-bafra-solar-power-plant",
"passt": [
"solar"
]
},
{
"thema": "strom",
"titel": "Zu wenig, zu viel Wind",
"text": "Windräder liefern erst ab etwa 4 bis 5 m/s Strom. Bei rund 20 bis 25 m/s schalten sie zum Schutz ab.",
"quelle": "Penn State University, EARTH 104",
"url": "https://courses.ems.psu.edu/earth104/node/923",
"passt": [
"windrad",
"wetter"
]
},
{
"thema": "strom",
"titel": "24 Tage nur Ökostrom",
"text": "Die Kanareninsel El Hierro lief im Sommer 2019 rund 24 Tage am Stück nur mit erneuerbarem Strom. Ihr Windpark hat 11,5 MW.",
"quelle": "Red Eléctrica de España",
"url": "https://www.ree.es/en/press-office/news/press-releases/2019/08/island-el-hierro-100-powered-renewable-energy-24-consecutive-days",
"passt": [
"windrad"
]
},
{
"thema": "strom",
"titel": "Tilos speichert Wind",
"text": "Die Insel Tilos kombiniert ein Windrad mit 800 kW, Solar mit 160 kW und einen Akku. Im Notfall hilft ein kleiner Dieselgenerator.",
"quelle": "HEDNO/DEDDIE, griechischer Netzbetreiber",
"url": "https://www.deddie.gr/en/pilot-project/hybrid-energy-project-of-tilos-tilos-project/",
"passt": [
"akku",
"windrad"
]
},
{
"thema": "strom",
"titel": "Drei Tage ohne Sonne",
"text": "Auf der Insel Ta'u in Amerikanisch-Samoa liefern 5328 Solarmodule Strom. Die Akkus sollen bis zu drei Tage ohne Sonne reichen.",
"quelle": "National Geographic, 2017",
"url": "https://www.nationalgeographic.com/science/article/tau-american-samoa-solar-power-microgrid-tesla-solarcity",
"passt": [
"solar",
"akku"
]
},
{
"thema": "strom",
"titel": "Diesel mag keine Teillast",
"text": "Dieselgeneratoren sollten nicht lange unter 30 Prozent Last laufen. Sonst bilden sich Ablagerungen und der Motor verschleißt schneller.",
"quelle": "Caterpillar, Fachartikel zur Unterlast",
"url": "https://www.cat.com/en_US/by-industry/electric-power/Articles/White-papers/the-impact-of-generator-set-underloading.html",
"passt": [
"diesel"
]
},
{
"thema": "strom",
"titel": "Kabel gekappt",
"text": "Im Juli 2017 kappten Brückenbauer Stromkabel zu den Inseln Hatteras und Ocracoke. Rund 50000 Besucher mussten abreisen.",
"quelle": "CBS News, 31. Juli 2017",
"url": "https://www.cbsnews.com/news/north-carolina-islands-crews-work-to-restore-power/",
"passt": [
"diesel",
"akku"
]
},
{
"thema": "wasser",
"titel": "Wasser im Luxushotel",
"text": "Für Luxushotels in den Tropen galten 900 bis 1000 Liter pro Gast und Nacht als ordentlich, über 1400 als maßlos.",
"quelle": "International Tourism Partnership, Leitfaden 2005",
"url": "https://sustainablehospitalityalliance.org/wp-content/uploads/2020/06/Sustainable-Hotel-Siting-Design-and-Construction-Chapter-9.pdf",
"passt": [
"hotel",
"anlage"
]
},
{
"thema": "wasser",
"titel": "Wasser pro Gast",
"text": "Ein mittleres Hotel in den Emiraten verbraucht rund 620 Liter Wasser pro Gast und Nacht.",
"quelle": "Emirates Green Building Council, Hotel-Benchmark 2016",
"url": "https://emiratesgbc.org/wp-content/uploads/2020/06/EmiratesGBC-Energy-and-Water-Benchmarking-for-UAE-Hotels-2016-Report-1.pdf",
"passt": [
"hotel"
]
},
{
"thema": "wasser",
"titel": "Trinkwasser aus dem Meer",
"text": "Anlagen zur Meerwasserentsalzung brauchen etwa 3,2 bis 4,5 kWh Strom für 1000 Liter Trinkwasser.",
"quelle": "Lawrence Berkeley National Laboratory",
"url": "https://eta-publications.lbl.gov/sites/default/files/rao_energy_considerations.pdf",
"passt": [
"wasserwerk"
]
},
{
"thema": "wasser",
"titel": "Teures Meerwasser",
"text": "Entsalztes Meerwasser braucht über 25-mal so viel Energie wie normales Süßwasser aus dem Netz im US-Staat New York.",
"quelle": "Lawrence Berkeley National Laboratory",
"url": "https://eta-publications.lbl.gov/sites/default/files/rao_energy_considerations.pdf",
"passt": [
"wasserwerk"
]
},
{
"thema": "wasser",
"titel": "Der Pool trocknet aus",
"text": "Ein offener Pool verliert je nach Klima im Schnitt rund 3 bis 7 mm Wasser am Tag. Eine feste Abdeckung spart über 90 Prozent.",
"quelle": "US-Umweltbehörde EPA, WaterSense, umgerechnet",
"url": "https://www.epa.gov/system/files/documents/2022-09/ws-outdoor-pool-guide.pdf",
"passt": [
"pool"
]
},
{
"thema": "wasser",
"titel": "Hauptstadt ohne Wasser",
"text": "Im Dezember 2014 brannte die Entsalzungsanlage von Malé auf den Malediven. Über 100000 Menschen hatten kein Trinkwasser.",
"quelle": "WaterWorld, 8. Dezember 2014",
"url": "https://www.waterworld.com/home/article/16215236/desalination-dependence-highlighted-by-maldives-water-crisis",
"passt": [
"wasserwerk"
]
},
{
"thema": "wetter",
"titel": "Ab wann stürmt es?",
"text": "Windstärke 8 bedeutet 17 bis 21 m/s. Schwerer Sturm mit Stärke 10 beginnt bei etwa 25 m/s, ab 33 m/s herrscht Orkan.",
"quelle": "Met Office, Beaufort-Skala",
"url": "https://weather.metoffice.gov.uk/guides/coast-and-sea/beaufort-scale",
"passt": [
"wetter"
]
},
{
"thema": "wetter",
"titel": "Sonne auf Mallorca",
"text": "Am Flughafen von Palma scheint die Sonne im Schnitt 2756 Stunden im Jahr: 342 im Juli, aber nur 152 im Dezember.",
"quelle": "AEMET, Normalwerte 1981 bis 2010",
"url": "https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=B278",
"passt": [
"wetter"
]
},
{
"thema": "wetter",
"titel": "Warum Seewind weht",
"text": "Tagsüber heizt sich Land schneller auf als Wasser. Die warme Luft steigt auf und kühle Meeresluft strömt nach.",
"quelle": "NOAA JetStream",
"url": "https://www.noaa.gov/jetstream/ocean/sea-breeze",
"passt": [
"wetter"
]
},
{
"thema": "wetter",
"titel": "Tropensturm und Hurrikan",
"text": "Ab 39 Meilen pro Stunde (17 m/s) heißt es Tropensturm, ab 74 (33 m/s) Hurrikan.",
"quelle": "Fox 13 News",
"url": "https://www.fox13news.com/news/tropical-storm-depression-hurricane-one-key-difference",
"passt": [
"wetter"
]
},
{
"thema": "wetter",
"titel": "30 Minuten warten",
"text": "Nach dem letzten Donner sollte man mindestens 30 Minuten warten, bevor es draußen weitergeht. In Wolken kann noch Ladung stecken.",
"quelle": "US-Wetterdienst NWS",
"url": "https://www.weather.gov/safety/lightning-sports",
"passt": [
"pool",
"tennis",
"minigolf",
"spielplatz",
"wetter"
]
},
{
"thema": "wetter",
"titel": "Was die Flaggen sagen",
"text": "Rot-gelb: Rettungsschwimmer passen auf. Zusätzlich gelb: Ungeübte, Kinder und Ältere bleiben draußen. Rot: Baden verboten.",
"quelle": "DLRG, Merkblatt nach ISO 20712",
"url": "https://willich.dlrg.de/fileadmin/groups/9240160/Download/Merkblatt-Badezonenkennzeichnung.pdf",
"passt": [
"rettung"
]
},
{
"thema": "mechanik",
"titel": "Riesenrad macht Pause",
"text": "Das Riesenrad in Hongkong schließt ab 15 m/s Wind oder wenn es im Umkreis von 10 km blitzt.",
"quelle": "Hong Kong Observation Wheel",
"url": "https://hkow.hk/weather-arrangements/",
"passt": [
"riesenrad",
"wetter"
]
},
{
"thema": "mechanik",
"titel": "Stark im Wind",
"text": "Das Niagara SkyWheel ist 53 m hoch und darf bis etwa 20 m/s Wind fahren. Seine Motoren leisten zusammen 144 kW.",
"quelle": "Niagara SkyWheel, technische Daten 2023",
"url": "https://www.cliftonhill.com/sites/default/files/brochures/HOCO_TechFact_Jan23.pdf",
"passt": [
"riesenrad"
]
},
{
"thema": "mechanik",
"titel": "Reifen drehen das Rad",
"text": "Beim London Eye drücken acht Paar Lkw-Reifen gegen den Radkranz und drehen ihn durch Reibung. Hydraulikmotoren treiben sie an.",
"quelle": "How It Works Magazine",
"url": "https://www.howitworksdaily.com/how-does-the-london-eye-work/",
"passt": [
"riesenrad"
]
},
{
"thema": "mechanik",
"titel": "Warum Gondeln gerade hängen",
"text": "Die meisten Gondeln hängen drehbar am Rad, die Schwerkraft hält sie aufrecht. Bei manchen Riesen übernehmen das Elektromotoren.",
"quelle": "Wikipedia, Ferris wheel",
"url": "https://en.wikipedia.org/wiki/Ferris_wheel",
"passt": [
"riesenrad"
]
},
{
"thema": "mechanik",
"titel": "Festgesessen im Dunkeln",
"text": "2024 fiel in Usingen bei Frankfurt der Strom aus. 85 Fahrgäste saßen im Riesenrad fest, alle kamen unverletzt heraus.",
"quelle": "weekend.at",
"url": "https://www.weekend.at/chronik/stromausfall-riesenrad-bleibt-stehen",
"passt": [
"riesenrad"
]
},
{
"thema": "mechanik",
"titel": "Gegengewicht im Aufzug",
"text": "Das Gegengewicht wiegt etwa so viel wie die Kabine mit 40 bis 45 Prozent Beladung. So muss der Motor weniger leisten.",
"quelle": "Scientific American",
"url": "https://www.scientificamerican.com/article/how-do-elevators-work/",
"passt": [
"hotel",
"anlage"
]
},
{
"thema": "mechanik",
"titel": "Einmal durch den Filter",
"text": "In öffentlichen Pools in Pueblo County (USA) muss das ganze Wasser spätestens alle 6 Stunden einmal durch die Filteranlage laufen.",
"quelle": "Pueblo County, Leitfaden zum Model Aquatic Health Code",
"url": "https://www.pueblocounty.gov/sites/default/files/2024-02/MAHC%20Transition%20Guide.pdf",
"passt": [
"pool"
]
},
{
"thema": "mechanik",
"titel": "So weit fährt ein Kart",
"text": "Ein Lithium-Akku mit 5,1 kWh soll ein Golfcart 64 bis 80 km weit bringen. Das ist eine Angabe des Händlers.",
"quelle": "Golf Cart Garage (Händler)",
"url": "https://www.golfcartgarage.com/battlite-bat5000-48v-51-2v-100ah-lithium-golf-cart-battery"
},
{
"thema": "mechanik",
"titel": "Fähre bleibt im Hafen",
"text": "Im Ärmelkanal fiel eine Schnellfähre aus: Erlaubt waren höchstens 3,5 m hohe Wellen, angesagt waren über 4 m.",
"quelle": "Bailiwick Express",
"url": "https://www.bailiwickexpress.com/news/condor-service-cancelled/"
},
{
"thema": "bau",
"titel": "Häuser auf Stelzen",
"text": "In US-Küstenzonen mit starken Wellen müssen Häuser auf offenen Fundamenten stehen. Wände darunter müssen bei Flut wegbrechen.",
"quelle": "FEMA, Home Builders Guide, Merkblatt 2",
"url": "https://www.denr.louisiana.gov/assets/docs/energy/programs/residential/coastal/hgcc_fact02.txt",
"passt": [
"huette",
"haus",
"rettung"
]
},
{
"thema": "bau",
"titel": "Pfähle tief genug",
"text": "Sturmfluten spülen Boden rund um Pfähle weg. Stecken sie nicht tief genug, kann das Haus einstürzen.",
"quelle": "FEMA, Home Builders Guide, Merkblatt 11",
"url": "https://www.denr.louisiana.gov/assets/docs/energy/programs/residential/coastal/hgcc_fact11.txt",
"passt": [
"huette",
"haus"
]
},
{
"thema": "bau",
"titel": "Salzluft frisst Metall",
"text": "Am stärksten rostet Metall an Häusern bis etwa 900 m vom Meer. Feuerverzinkte Teile oder Edelstahl halten besser durch.",
"quelle": "FEMA, Home Builders Guide, Merkblatt 8",
"url": "https://www.denr.louisiana.gov/assets/docs/energy/programs/residential/coastal/hgcc_fact08.txt",
"passt": [
"haus",
"restaurant"
]
},
{
"thema": "bau",
"titel": "Palmdach auf Zeit",
"text": "Ein Dach aus Palmblättern hält manchmal nur fünf Jahre. Steile Dächer leben länger, weil Regen schneller abläuft.",
"quelle": "InspectAPedia",
"url": "https://inspectapedia.com/roof/Thatch_Roofs.php",
"passt": [
"bar",
"huette"
]
},
{
"thema": "bau",
"titel": "Palmdach und Feuer",
"text": "Ein Brandschutzmittel für Palmdächer sollte jedes Jahr neu aufgetragen werden. Ein gutes Dach kann 10 Jahre und länger halten.",
"quelle": "Roofing Contractor",
"url": "https://www.roofingcontractor.com/articles/85120-thatch-the-natural-choice",
"passt": [
"bar"
]
},
{
"thema": "bau",
"titel": "Das Dach gegen Sturm",
"text": "Walmdächer trotzen starkem Wind besser als Giebeldächer. Ein flacher Giebel fängt den Wind wie ein Segel.",
"quelle": "FLASH, Federal Alliance for Safe Homes",
"url": "https://flash.org/mitigation/build-your-new-home-with-a-resilient-design-and-shape/",
"passt": [
"haus"
]
},
{
"thema": "bau",
"titel": "Vorbild Alys Beach",
"text": "In Alys Beach in Florida sind die Häuser ganz gemauert und sturmfest zertifiziert. Das macht den Bau nur rund 5 Prozent teurer.",
"quelle": "Building Design + Construction",
"url": "https://bdcnetwork.com/luxury-community-florida-mandates-resilience-new-home-construction",
"passt": [
"haus"
]
},
{
"thema": "umwelt",
"titel": "Sonnencreme-Regel",
"text": "Hawaii verbietet ab 2021 Sonnencremes mit Oxybenzon und Octinoxat, um die Korallenriffe zu schützen.",
"quelle": "NRDC",
"url": "https://www.nrdc.org/stories/its-new-sunscreen-law-hawaii-aims-set-gold-standard-world-follow",
"passt": [
"tauchen"
]
},
{
"thema": "umwelt",
"titel": "Riff als Wellenbrecher",
"text": "Korallenriffe nehmen Wellen im Schnitt 97 Prozent ihrer Energie. Sie schützen Küsten also wie ein natürlicher Wellenbrecher.",
"quelle": "US Geological Survey",
"url": "https://www.usgs.gov/news/national-news-release/coral-reefs-are-critical-risk-reduction-adaptation",
"passt": [
"tauchen"
]
},
{
"thema": "umwelt",
"titel": "Mangroven bremsen Wellen",
"text": "Ein 100 m breiter Streifen Mangroven kann die Höhe von Wellen um bis zu zwei Drittel verringern.",
"quelle": "University of California, Santa Cruz",
"url": "https://news.ucsc.edu/2020/06/coastal-defenses/"
},
{
"thema": "umwelt",
"titel": "Ankern verboten",
"text": "Die Balearen verbieten seit 2018 das Ankern auf Seegras. Die Wiesen schützen Küsten vor Abtrag und wachsen extrem langsam nach.",
"quelle": "The Ecologist, 2026",
"url": "https://theecologist.org/2026/jan/26/tourism-takes-toll-ancient-seagrass",
"passt": [
"tauchen"
]
},
{
"thema": "umwelt",
"titel": "Die Müllinsel",
"text": "Im Raum Malé fallen rund 846 Tonnen Müll am Tag an. Auf der Insel Thilafushi brannte er offen, bis August 2021.",
"quelle": "Asian Development Bank",
"url": "https://www.adb.org/multimedia/partnership-report2021/stories/tackling-the-solid-waste-management-challenge-in-maldives/",
"passt": [
"recycling"
]
},
{
"thema": "umwelt",
"titel": "Insel geschlossen",
"text": "Boracay war 2018 sechs Monate für Touristen gesperrt, auch wegen überlasteter Kanäle. Danach galten höchstens 19200 zugleich.",
"quelle": "AFP über phys.org, Oktober 2018",
"url": "https://phys.org/news/2018-10-philippines-re-open-cesspool-boracay.pdf",
"passt": [
"recycling",
"restaurant"
]
},
{
"thema": "umwelt",
"titel": "Licht aus für Schildkröten",
"text": "Künstliches Licht lockt frisch geschlüpfte Schildkröten vom Meer weg. Besser sind niedrige, abgeschirmte Lampen ab 560 nm.",
"quelle": "Sea Turtle Conservancy",
"url": "https://conserveturtles.org/?p=5056"
}
];
