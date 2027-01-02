// Spielregeln: reine Logik ohne Grafik. Läuft im Browser und in Node.
(function (w) {
'use strict';
const ZELLE = 2, PZ = 4, PMAX = 16;              // Zelle 2 m, Landstück 4x4 Zellen (8 m), Raster -16..15
const MAXSTUFE = 5, MAXHAUS = 8, KASSE_MIN = 60;  // Unterkünfte gehen bis Stufe 8; Kasse fasst Einnahmen von 60 Minuten
// Bei diesen Stufen wird das Gebäude um einen Seitenflügel breiter (1 Zelle = 2 m)
const WUCHS = {huette:[4,7],haus:[4,7],hotel:[4,7],anlage:[6],zuhause:[4,7],eis:[3,5],bar:[3,5],restaurant:[3,5],spielplatz:[4],minigolf:[4],pool:[4],tauchen:[4]};

// kat: schlafen | essen | spass | deko ; w,d = Zellen ; ab = Insellevel ; Beträge pro Minute
const BAUTEN = {
  huette:     {name:'Strandhütte',  kat:'schlafen', w:2,d:2, kosten:400,   ab:1, betten:2,  preis:42, unterhalt:8,  raum:[5,4], mf:1,   text:'Klein, gemütlich, nah am Strand.'},
  haus:       {name:'Ferienhaus',   kat:'schlafen', w:3,d:3, kosten:1700,  ab:2, betten:4,  preis:50, unterhalt:22, raum:[6,5], mf:1, text:'Platz für eine ganze Familie.'},
  hotel:      {name:'Hotel',        kat:'schlafen', w:5,d:4, kosten:9500,  ab:3, betten:12, preis:60, unterhalt:90, raum:[6,5], mf:1,   text:'Viele Zimmer. Mit jeder Stufe kommen Betten und bald ein Stockwerk dazu.'},
  anlage:     {name:'Ferienanlage', kat:'schlafen', w:8,d:7, kosten:42000, ab:5, betten:30, preis:74, unterhalt:280,raum:[7,6], mf:5,   text:'Großes Resort mit fünf gleichen Flügeln. Ihr richtet einen ein, die anderen ziehen nach.'},
  eis:        {name:'Eisdiele',     kat:'essen', w:2,d:2, kosten:500,   ab:1, kap:12, preis:9,  unterhalt:5,  ware:'eis',     text:'Der erste Weg aller Gäste.'},
  bar:        {name:'Strandbar',    kat:'essen', w:3,d:2, kosten:900,   ab:2, kap:20, preis:12, unterhalt:14, ware:'cocktail',text:'Cocktails unter dem Strohdach.'},
  restaurant: {name:'Restaurant',   kat:'essen', w:4,d:3, kosten:3800,  ab:4, kap:40, preis:20, unterhalt:50, ware:'pizza',   text:'Abendessen mit Terrasse.'},
  spielplatz: {name:'Spielplatz',   kat:'spass', w:3,d:3, kosten:400,   ab:1, kap:14, preis:7,  unterhalt:6,  text:'Rutsche, Schaukel, Sandkasten.'},
  minigolf:   {name:'Minigolf',     kat:'spass', w:4,d:4, kosten:1300,  ab:2, kap:18, preis:11, unterhalt:14, text:'Jede Stufe bringt neue Bahnen.'},
  pool:       {name:'Freibad',      kat:'spass', w:5,d:4, kosten:4800,  ab:3, kap:34, preis:12, unterhalt:40, ware:'handtuch',text:'Schwimmbecken, Liegen und bald eine Rutsche.'},
  tennis:     {name:'Tennisplatz',  kat:'spass', w:3,d:5, kosten:950,  ab:4, kap:14, preis:21, unterhalt:22, text:'Spiel, Satz und Sieg.'},
  tauchen:    {name:'Tauchschule',  kat:'spass', w:3,d:3, kosten:2600,  ab:5, kap:18, preis:30, unterhalt:45, text:'Schnorcheln und Tauchen am Riff.'},
  riesenrad:  {name:'Riesenrad',    kat:'spass', w:5,d:3, kosten:19000, ab:6, kap:60, preis:24, unterhalt:160,text:'Der schönste Blick über eure Insel.'},
  // Technik: kw = Leistung, m3 = Trinkwasser pro Tag
  solar:      {name:'Solarfeld',      kat:'technik', w:3,d:3, kosten:500,  ab:2, kw:40,  unterhalt:3,  text:'Liefert bei Sonne viel, bei Wolken nur die Hälfte.'},
  diesel:     {name:'Dieselgenerator',kat:'technik', w:2,d:2, kosten:320,  ab:2, kw:60,  unterhalt:8,  text:'Läuft bei jedem Wetter, aber Treibstoff ist teuer und Gäste mögen ihn nicht.'},
  windrad:    {name:'Windrad',        kat:'technik', w:2,d:2, kosten:2000, ab:3, kw:110, unterhalt:10, text:'Braucht Wind. Bei Sturm schaltet es sich zum Schutz ab.'},
  wasserwerk: {name:'Wasserwerk',     kat:'technik', w:3,d:3, kosten:1900, ab:3, m3:40,  unterhalt:12, text:'Macht aus Meerwasser Trinkwasser und braucht dafür Strom.'},
  akku:       {name:'Batteriespeicher',kat:'technik',w:2,d:2, kosten:1200, ab:4, akku:80,unterhalt:5,  text:'Speichert Überschüsse und hilft, wenn Sonne oder Wind fehlen.'},
  recycling:  {name:'Recyclinghof',   kat:'technik', w:3,d:3, kosten:1400, ab:3, rein:45, abfall:90, unterhalt:9,  text:'Räumt auf und verwertet Müll. Nicht direkt neben Hotels bauen, er ist laut.'},
  schilf:     {name:'Schilfbecken',   kat:'technik', w:3,d:2, kosten:280,  ab:2, klaer:8,  unterhalt:2,  text:'Schilf und Kies reinigen Abwasser ganz ohne Strom. Schafft aber nur wenig.'},
  klaerwerk:  {name:'Klärwerk',       kat:'technik', w:4,d:4, kosten:3600, ab:4, klaer:32, unterhalt:14, text:'Reinigt das Abwasser der Insel, bevor es ins Meer fließt. Braucht Strom.'},
  muellwerk:  {name:'Müllkraftwerk',  kat:'technik', w:5,d:4, kosten:32000,ab:7, abfall:320,kw:90, unterhalt:70, text:'Verbrennt Restmüll mit Filtern und macht daraus Strom. Laut, also weg von Hotels.'},
  rettung:    {name:'Rettungsturm',   kat:'technik', w:2,d:2, kosten:240,  ab:2, schutz:40,unterhalt:7, strand:1, text:'Rettungsschwimmer passen auf. Gäste fühlen sich sicher.'},
  // Eigenes: Gebäude für euch selbst. nur = so viele darf es davon geben
  zuhause:    {name:'Unser Zuhause',  kat:'technik', tab:'eigen', w:4,d:4, kosten:800,  ab:1, nur:2, unterhalt:2, raum:[8,6], mf:1, kurz:'Mehr Trinkgeld', text:'Hier wohnt ihr selbst. Richtet es ein, wie es euch gefällt.'},
  verwaltung: {name:'Verwaltung',     kat:'technik', tab:'eigen', w:5,d:4, kosten:2400, ab:2, nur:1, unterhalt:6, kurz:'Spart Kosten',   text:'Euer Büro: Finanzen, Personal und Einkauf an einem Ort.'},
  cartstation:{name:'Golfcart-Station',kat:'technik',tab:'eigen', w:4,d:3, kosten:850,  ab:2, nur:1, unterhalt:5, kurz:'Mehr Gäste',     text:'Carts zum Mitnehmen. Gäste kommen bequem zu ihrer Unterkunft.'},
  klinik:     {name:'Inselklinik',    kat:'technik', tab:'eigen', w:4,d:4, kosten:4800, ab:3, nur:1, schutz:60, unterhalt:14, kurz:'Sicherheit', text:'Ärztinnen und Pfleger kümmern sich um Sonnenbrand und Seeigelstacheln.'},
  flughafen:  {name:'Inselflughafen', kat:'technik', tab:'eigen', w:16,d:7,kosten:180000,ab:9, nur:1, unterhalt:180, kurz:'Viel mehr Gäste', text:'Landebahn, Terminal und Tower. Gäste kommen von weit her und zahlen mehr, aber er ist laut und belastet die Umwelt.'},
  // Betriebe: Rohstoffe gewinnen und zu Baumaterial verarbeiten
  forst:      {name:'Forst',        kat:'technik', tab:'werk', w:4,d:4, kosten:350,  ab:2, nur:4, unterhalt:1, kurz:'Baumstämme', text:'Pflanzt Bäume, lasst sie wachsen und fällt sie später.'},
  sandgrube:  {name:'Sandgrube',    kat:'technik', tab:'werk', w:4,d:3, kosten:450,  ab:2, nur:3, unterhalt:2, kurz:'Sand',       text:'Ein Bagger gräbt feinen Quarzsand für die Glashütte.'},
  lehmgrube:  {name:'Lehmgrube',    kat:'technik', tab:'werk', w:4,d:3, kosten:900,  ab:3, nur:3, unterhalt:3, kurz:'Lehm',       text:'Aus Lehm werden in der Ziegelei Ziegel gebrannt.'},
  steinbruch: {name:'Steinbruch',   kat:'technik', tab:'werk', w:5,d:4, kosten:1800, ab:4, nur:3, unterhalt:5, kurz:'Rohstein',   text:'Hier wird Fels gebrochen. Laut, also weg von Unterkünften.'},
  erzmine:    {name:'Erzmine',      kat:'technik', tab:'werk', w:4,d:4, kosten:6000, ab:5, nur:3, unterhalt:9, kurz:'Eisenerz',   text:'Loren holen Eisenerz aus dem Berg.'},
  saegewerk:  {name:'Sägewerk',     kat:'technik', tab:'werk', w:4,d:4, kosten:300,  ab:1, nur:3, unterhalt:1, kurz:'Bretter',    text:'Schneidet Baumstämme zu Brettern.'},
  glashuette: {name:'Glashütte',    kat:'technik', tab:'werk', w:4,d:4, kosten:800,  ab:2, nur:3, unterhalt:4, kurz:'Glas',       text:'Schmilzt Sand bei großer Hitze zu Glas für Fenster und Türen.'},
  ziegelei:   {name:'Ziegelei',     kat:'technik', tab:'werk', w:4,d:4, kosten:1400, ab:3, nur:3, unterhalt:4, kurz:'Ziegel',     text:'Formt und brennt Ziegel für Mauern.'},
  steinmetz:  {name:'Steinmetz',    kat:'technik', tab:'werk', w:4,d:4, kosten:2600, ab:4, nur:3, unterhalt:5, kurz:'Steinquader',text:'Sägt Rohstein in Form.'},
  tischlerei: {name:'Tischlerei',   kat:'technik', tab:'werk', w:4,d:4, kosten:3200, ab:4, nur:3, unterhalt:5, kurz:'Parkett, Fenster',text:'Macht aus Brettern Parkett und aus Glas und Holz fertige Fenster.'},
  schmelze:   {name:'Stahlwerk',    kat:'technik', tab:'werk', w:5,d:4, kosten:11000,ab:5, nur:3, unterhalt:14,kurz:'Stahl',      text:'Schmilzt Erz zu Stahlträgern. Braucht viel Strom.'},
  baumwollfeld:{name:'Baumwollfeld', kat:'technik', tab:'werk', w:4,d:3, kosten:300,  ab:2, nur:3, unterhalt:1, kurz:'Baumwolle',  text:'Weiße Büsche, aus denen in der Weberei Stoff wird.'},
  bambushain: {name:'Bambushain',   kat:'technik', tab:'werk', w:4,d:3, kosten:300,  ab:2, nur:3, unterhalt:1, kurz:'Bambus',     text:'Bambus wächst schnell und wird zu Flechtwerk oder direkt verbaut.'},
  faerbergarten:{name:'Färbergarten',kat:'technik', tab:'werk', w:4,d:3, kosten:600,  ab:3, nur:3, unterhalt:1, kurz:'Farbblüten',  text:'Blau, gelb und rot: Aus diesen Blüten wird Farbe.'},
  kautschuk:  {name:'Kautschukplantage',kat:'technik', tab:'werk', w:4,d:4, kosten:1500, ab:4, nur:3, unterhalt:1, kurz:'Kautschuk', text:'Die Bäume werden nur angezapft und müssen nie neu gepflanzt werden.'},
  kupfermine: {name:'Kupfermine',   kat:'technik', tab:'werk', w:4,d:4, kosten:5000, ab:5, nur:3, unterhalt:9, kurz:'Kupfererz',  text:'Grün schimmerndes Kupfererz für Leitungen und Messing.'},
  marmorbruch:{name:'Marmorbruch',  kat:'technik', tab:'werk', w:5,d:4, kosten:12000,ab:6, nur:3, unterhalt:5, kurz:'Marmor',     text:'Große helle Blöcke für edle Häuser und Böden. Laut, also weg von Unterkünften.'},
  weberei:    {name:'Weberei',      kat:'technik', tab:'werk', w:4,d:4, kosten:450,  ab:2, nur:3, unterhalt:2, kurz:'Stoff, Flechtwerk', text:'Webt Stoff aus Baumwolle, flicht Bambus und näht später Polster.'},
  toepferei:  {name:'Töpferei',     kat:'technik', tab:'werk', w:4,d:4, kosten:1000, ab:3, nur:3, unterhalt:3, kurz:'Keramik',    text:'Brennt Lehm zu Fliesen, Becken und Dachschmuck.'},
  farbmuehle: {name:'Farbmühle',    kat:'technik', tab:'werk', w:4,d:4, kosten:900,  ab:3, nur:3, unterhalt:2, kurz:'Farbe',      text:'Mahlt Blüten zu leuchtender Farbe.'},
  elektro:    {name:'Metallwerkstatt',kat:'technik', tab:'werk', w:4,d:4, kosten:7000, ab:5, nur:3, unterhalt:7, kurz:'Elektrik, Messing', text:'Zieht Kupfer zu Leitungen und gießt Beschläge aus Messing.'},
  werkstatt:  {name:'Werkzeugschmiede', kat:'technik', tab:'werk', w:4,d:3, kosten:300, ab:1, nur:2, unterhalt:1, kurz:'Werkzeug', text:'Hier entstehen Äxte, Sägen, Schaufeln und Spitzhacken.'},
  lagerhaus:  {name:'Lagerhaus',    kat:'technik', tab:'werk', w:4,d:3, kosten:500,  ab:2, nur:1, unterhalt:1, kurz:'Vorräte', text:'Hier lagern eure Vorräte. Der Platz ist unbegrenzt.'},
  // Wahrzeichen: Großprojekte für später
  palmenhaus: {name:'Palmenhaus',   kat:'spass', w:6,d:5, kosten:450000,  ab:14, nur:1, kap:160, preis:26, unterhalt:260, text:'Tropische Pflanzen unter riesigen Glaskuppeln.'},
  aquarium:   {name:'Großaquarium', kat:'spass', w:7,d:6, kosten:1200000, ab:18, nur:1, kap:240, preis:32, unterhalt:460, text:'Haie, Rochen und Korallen hinter meterhohem Glas.'},
  himmelsturm:{name:'Himmelsturm',  kat:'spass', w:5,d:5, kosten:3000000, ab:22, nur:1, kap:320, preis:38, unterhalt:700, text:'Das Wahrzeichen eurer Insel. Von oben seht ihr alles.'},
  // Neu in Version 27: Freizeit, Sehenswertes, Dienste für die ganze Insel und weitere Werke
  // reiz/weit = so viel Prozent mehr verdienen Gebäude in so vielen Feldern Umkreis; verk, brand, gesund, kultur = für so viele Betten (brand: Gebäude) reicht es
  cafe:       {name:'Café',         kat:'essen', w:3,d:3, kosten:1400,  ab:3, kap:22, preis:11, unterhalt:14, ware:'eis', text:'Frischer Kaffee, Kuchen und Tische in der Sonne.'},
  strandclub: {name:'Strandclub',   kat:'essen', w:4,d:4, kosten:24000, ab:9, kap:70, preis:22, unterhalt:110, ware:'cocktail', text:'Musik, Lichterketten und Liegeinseln. Abends ist es hier laut.'},
  markthalle: {name:'Markthalle',   kat:'essen', w:5,d:4, kosten:60000, ab:12, kap:110, preis:21, unterhalt:150, ware:'pizza', text:'Obst, Fisch und warme Küche an vielen kleinen Ständen.'},
  volley:     {name:'Volleyballfeld',kat:'spass', w:4,d:3, kosten:500,  ab:2, kap:14, preis:8,  unterhalt:5,  text:'Sand, Netz und zwei Mannschaften.'},
  boote:      {name:'Bootsverleih', kat:'spass', w:4,d:3, kosten:2200,  ab:4, kap:18, preis:20, unterhalt:26, text:'Kajaks, Tretboote und Bretter zum Ausleihen.'},
  reiten:     {name:'Reiterhof',    kat:'spass', w:5,d:5, kosten:8000,  ab:6, kap:26, preis:25, unterhalt:60, text:'Stall, Koppel und Ausritte für Groß und Klein.'},
  klettern:   {name:'Kletterpark',  kat:'spass', w:5,d:4, kosten:12000, ab:7, kap:34, preis:25, unterhalt:60, text:'Seile, Brücken und Plattformen hoch zwischen Masten.'},
  bowling:    {name:'Bowlingbahn',  kat:'spass', w:4,d:4, kosten:16000, ab:8, kap:36, preis:23, unterhalt:90, text:'Auch bei Regen und Sturm geöffnet.'},
  kino:       {name:'Inselkino',    kat:'spass', w:4,d:4, kosten:26000, ab:9, kap:60, preis:20, unterhalt:110, kultur:50, text:'Große Leinwand und Popcorn, bei jedem Wetter.'},
  kart:       {name:'Kartbahn',     kat:'spass', w:7,d:5, kosten:36000, ab:10, kap:44, preis:30, unterhalt:150, text:'Kurven, Reifenstapel und flotte Karts. Ziemlich laut.'},
  wasserpark: {name:'Wasserpark',   kat:'spass', w:7,d:6, kosten:150000,ab:13, nur:2, kap:130, preis:27, unterhalt:300, text:'Rutschen, Strömungskanal und Wasserpilz.'},
  achterbahn: {name:'Achterbahn',   kat:'spass', w:9,d:6, kosten:700000,ab:17, nur:1, kap:200, preis:32, unterhalt:520, text:'Ein Looping mit Meerblick. Bei Wind bleibt sie stehen.'},
  denkmal:    {name:'Denkmal',      kat:'spass', tab:'sehen', w:2,d:2, kosten:900,   ab:3, nur:3, kap:6,  preis:3,  unterhalt:2,  reiz:3, weit:6, text:'Ein beliebter Treffpunkt. Rundherum wird mehr verdient.'},
  aussicht:   {name:'Aussichtsturm',kat:'spass', tab:'sehen', w:2,d:2, kosten:2400,  ab:4, nur:3, kap:12, preis:9,  unterhalt:8,  reiz:4, weit:8, text:'Über die Treppe nach oben: Blick über Strand und Meer.'},
  leuchtturm: {name:'Leuchtturm',   kat:'spass', tab:'sehen', w:3,d:3, kosten:7000,  ab:5, nur:2, kap:20, preis:12, unterhalt:20, reiz:5, weit:9, schutz:30, text:'Weist Schiffen den Weg und lockt Besucher an.'},
  windmuehle: {name:'Alte Windmühle',kat:'spass',tab:'sehen', w:3,d:3, kosten:9500,  ab:6, nur:2, kap:18, preis:12, unterhalt:18, reiz:5, weit:9, kultur:20, text:'Mahlt noch wie früher. Zum Anschauen und Mitmachen.'},
  japangarten:{name:'Japanischer Garten',kat:'spass',tab:'sehen',w:5,d:4,kosten:15000,ab:7, nur:2, kap:30, preis:13, unterhalt:30, reiz:7, weit:10, text:'Rotes Tor, Teich und geharkter Kies. Hier wird es ruhig.'},
  museum:     {name:'Inselmuseum',  kat:'spass', tab:'sehen', w:5,d:4, kosten:30000, ab:8, nur:2, kap:55, preis:17, unterhalt:90, reiz:6, weit:10, kultur:110, text:'Schiffe, Muscheln und die Geschichte eurer Insel.'},
  uhrturm:    {name:'Uhrturm',      kat:'spass', tab:'sehen', w:2,d:2, kosten:34000, ab:10, nur:1, kap:20, preis:10, unterhalt:20, reiz:8, weit:12, text:'Schlägt jede Stunde und ist von überall zu sehen.'},
  theater:    {name:'Amphitheater', kat:'spass', tab:'sehen', w:6,d:5, kosten:85000, ab:11, nur:1, kap:120, preis:21, unterhalt:180, reiz:8, weit:12, kultur:200, text:'Steinerne Ränge, Konzerte und Theater unter freiem Himmel.'},
  burg:       {name:'Burgruine',    kat:'spass', tab:'sehen', w:6,d:5, kosten:190000,ab:14, nur:1, kap:110, preis:20, unterhalt:140, reiz:10, weit:14, kultur:120, text:'Mauern, Türme und ein Burghof voller Geschichten.'},
  sternwarte: {name:'Sternwarte',   kat:'spass', tab:'sehen', w:4,d:4, kosten:420000,ab:16, nur:1, kap:90, preis:25, unterhalt:220, reiz:9, weit:14, kultur:180, text:'Unter der Kuppel schaut ihr bis zu fernen Planeten.'},
  apotheke:   {name:'Apotheke',     kat:'technik', tab:'dienst', w:3,d:2, kosten:1400,  ab:4, nur:3, gesund:45, unterhalt:8,  kurz:'Gesundheit', text:'Sonnencreme, Pflaster und guter Rat.'},
  buswache:   {name:'Busbahnhof',   kat:'technik', tab:'dienst', w:5,d:3, kosten:4200,  ab:5, nur:3, verk:80, unterhalt:22, kurz:'Weniger Stau', text:'Kleine Elektrobusse bringen Gäste ans Ziel. Entlastet die Straßen.'},
  feuerwache: {name:'Feuerwache',   kat:'technik', tab:'dienst', w:4,d:4, kosten:5200,  ab:5, nur:3, brand:28, schutz:20, unterhalt:24, kurz:'Feuerschutz', text:'Zwei Löschfahrzeuge und ein Schlauchturm schützen eure Gebäude.'},
  inselwache: {name:'Inselwache',   kat:'technik', tab:'dienst', w:3,d:3, kosten:6500,  ab:6, nur:3, schutz:120, unterhalt:26, kurz:'Sicherheit', text:'Hilft bei verlorenen Schlüsseln und sorgt für ruhige Nächte.'},
  bibliothek: {name:'Bibliothek',   kat:'technik', tab:'dienst', w:4,d:3, kosten:9000,  ab:7, nur:2, kultur:70, unterhalt:22, kurz:'Kultur', text:'Urlaubslektüre, Lesesessel und Vorlesestunden.'},
  krankenhaus:{name:'Krankenhaus',  kat:'technik', tab:'dienst', w:7,d:5, kosten:130000,ab:12, nur:1, gesund:420, schutz:150, unterhalt:180, kurz:'Gesundheit', text:'Notaufnahme, Zimmer mit Meerblick und ein Landeplatz auf dem Dach.'},
  kokoshain:  {name:'Kokoshain',    kat:'technik', tab:'werk', w:4,d:4, kosten:900,  ab:4, nur:3, unterhalt:1, kurz:'Kokosfasern', text:'Palmen voller Nüsse. Aus den Fasern wird Seil.'},
  obsthain:   {name:'Obsthain',     kat:'technik', tab:'werk', w:4,d:4, kosten:600,  ab:3, nur:3, unterhalt:1, kurz:'Obst',        text:'Orangen und Zitronen in der Inselsonne.'},
  saftpresse: {name:'Saftmanufaktur',kat:'technik',tab:'werk', w:4,d:4, kosten:1200, ab:3, nur:3, unterhalt:2, kurz:'Fruchtsaft',  text:'Presst Obst zu Saft. Cafés und Clubs brauchen ihn zur Eröffnung.'},
  seilerei:   {name:'Seilerei',     kat:'technik', tab:'werk', w:5,d:3, kosten:1500, ab:4, nur:3, unterhalt:2, kurz:'Seile',       text:'Dreht Kokosfasern auf einer langen Bahn zu festen Seilen.'},
  zementwerk: {name:'Zementwerk',   kat:'technik', tab:'werk', w:5,d:4, kosten:9000, ab:6, nur:3, unterhalt:9, kurz:'Zement',      text:'Brennt Stein und Lehm im Drehofen. Laut, also weg von Unterkünften.'},
  lampenwerk: {name:'Lampenwerk',   kat:'technik', tab:'werk', w:4,d:4, kosten:12000,ab:7, nur:3, unterhalt:6, kurz:'Leuchten',    text:'Baut aus Glas, Messing und Elektrik Lampen für Bühne und Straße.'},
  eimer:   {name:'Abfalleimer', tab:'wege', kat:'deko', w:1,d:1, kosten:4,  ab:1, deko:0.2, rein:5, max:1, text:'Je mehr Gäste, desto mehr Eimer braucht ihr.'},
  strasse: {name:'Straße',       kat:'deko', tab:'wege', w:2,d:2, kosten:12, ab:1, deko:0.2, max:1, text:'Verbindet sich von selbst. Gebäude direkt an der Straße verdienen 10 % mehr.'},
  weg:     {name:'Weg', tab:'wege',         kat:'deko', w:1,d:1, kosten:3,  ab:1, deko:0.2, max:1, frei:1, text:'Pflasterweg. Einfach auf die Felder tippen.'},
  blumen:  {name:'Blumenbeet',   kat:'deko', w:1,d:1, kosten:4,  ab:1, deko:1,   max:1, text:'Bunte Farbtupfer.'},
  palme:   {name:'Palme',        kat:'deko', w:1,d:1, kosten:8,  ab:1, deko:1.2, max:1, text:'Ohne Palmen kein Urlaub.'},
  baum:    {name:'Kirschbaum',   kat:'deko', w:1,d:1, kosten:12,  ab:2, deko:1.8, max:1, text:'Blüht das ganze Jahr.'},
  bank:    {name:'Parkbank', tab:'wege', kat:'deko', w:1,d:1, kosten:7,  ab:1, deko:1.4, max:1, text:'Für müde Füße.'},
  laterne: {name:'Laterne', tab:'wege', kat:'deko', w:1,d:1, kosten:14,  ab:2, deko:1.6, max:1, text:'Macht die Wege schöner.'},
  liege:   {name:'Liege & Schirm',kat:'deko',w:1,d:1, kosten:6, ab:1, deko:2.4, max:1, strand:1, text:'Sonnenbad mit Aussicht.'},
  brunnen: {name:'Brunnen',      kat:'deko', w:2,d:2, kosten:180, ab:3, deko:9,   max:1, text:'Der Mittelpunkt jedes Platzes.'}
};
// Schwierigkeit: Unterhalt je Gebäude liegt um diesen Faktor über den Grundwerten der Tabelle
// Eine Münze ist so viel wert wie ein Euro, eine Minute Spielzeit wie ein Tag auf der Insel. Fertige Gebäude kosten Münzen und Material, selbst Gebautes nur Material. punkte zählen fürs Insellevel
const EINKAUF = .2, EURO = 25;   // nur noch für das Umrechnen alter Inseln
const BREMSE = 2000;   // Gewinn in der Minute, ab dem eine große Insel langsamer dazugewinnt
const rund2 = n => { const q=Math.pow(10,Math.max(0,Math.floor(Math.log10(Math.max(1,n)))-1)); return Math.round(n/q)*q; };
const UNTERHALT = 1.5, BAUPREIS = 30; for (const t in BAUTEN) { const B=BAUTEN[t]; B.punkte=B.kosten; B.kosten=rund2(B.kosten*BAUPREIS); if (B.tab==='werk') B.unterhalt=0; if (B.unterhalt) B.unterhalt=Math.round(B.unterhalt*UNTERHALT); }
/* ---------- Rohstoffe und Baumaterial ---------- */
const STOFFE = {
  stamm:  {name:'Baumstämme',  eins:'Baumstamm',   roh:1, ab:1, von:'Bäume fällen oder Forst'},
  sand:   {name:'Sand',        eins:'Sand',        roh:1, ab:2, von:'Sandgrube'},
  lehm:   {name:'Lehm',        eins:'Lehm',        roh:1, ab:3, von:'Lehmgrube'},
  stein:  {name:'Rohstein',    eins:'Rohstein',    roh:1, ab:1, von:'Felsen abbauen oder Steinbruch'},
  erz:    {name:'Eisenerz',    eins:'Eisenerz',    roh:1, ab:5, von:'Erzmine'},
  baumwolle:{name:'Baumwolle',  eins:'Baumwolle',   roh:1, ab:2, von:'Baumwollfeld'},
  bambus: {name:'Bambus',      eins:'Bambus',      roh:1, ab:2, von:'Bambushain'},
  bluete: {name:'Farbblüten',  eins:'Farbblüte',   roh:1, ab:3, von:'Färbergarten'},
  latex:  {name:'Kautschuk',   eins:'Kautschuk',   roh:1, ab:4, von:'Kautschukplantage'},
  kupfer: {name:'Kupfererz',   eins:'Kupfererz',   roh:1, ab:5, von:'Kupfermine'},
  marmor: {name:'Marmorblöcke',eins:'Marmorblock', roh:1, ab:6, von:'Marmorbruch'},
  obst:   {name:'Obst',        eins:'Kiste Obst',  roh:1, ab:3, von:'Obsthain'},
  kokos:  {name:'Kokosfasern', eins:'Bündel Fasern',roh:1, ab:4, von:'Kokoshain'},
  axt:       {name:'Axt',        eins:'Axt',        wz:1, ab:1, von:'Werkzeugschmiede', tut:'Bäume fällen'},
  saege:     {name:'Säge',       eins:'Säge',       wz:1, ab:1, von:'Werkzeugschmiede', tut:'Bretter, Parkett und Fenster zuschneiden'},
  schaufel:  {name:'Schaufel',   eins:'Schaufel',   wz:1, ab:1, von:'Werkzeugschmiede', tut:'Pflanzen, Sand und Lehm schaufeln'},
  spitzhacke:{name:'Spitzhacke', eins:'Spitzhacke', wz:1, ab:1, von:'Werkzeugschmiede', tut:'Felsen und Erz abbauen'},
  sichel:    {name:'Sichel',     eins:'Sichel',     wz:1, ab:2, von:'Werkzeugschmiede', tut:'Felder und Plantagen ernten'},
  bretter:{name:'Bretter',     eins:'Brett',       ab:1, von:'Sägewerk'},
  glas:   {name:'Glas',        eins:'Glas',        ab:2, von:'Glashütte'},
  ziegel: {name:'Ziegel',      eins:'Ziegel',      ab:3, von:'Ziegelei'},
  quader: {name:'Steinquader', eins:'Steinquader', ab:4, von:'Steinmetz'},
  parkett:{name:'Parkett',     eins:'Parkett',     ab:4, von:'Tischlerei'},
  stahl:  {name:'Stahl',       eins:'Stahl',       ab:5, von:'Stahlwerk'},
  fenster:{name:'Fenster',     eins:'Fenster',     ab:6, von:'Tischlerei'},
  saft:   {name:'Fruchtsaft',  eins:'Kiste Saft',  ab:3, von:'Saftmanufaktur'},
  seil:   {name:'Seile',       eins:'Seil',        ab:4, von:'Seilerei'},
  zement: {name:'Zement',      eins:'Sack Zement', ab:6, von:'Zementwerk'},
  leuchte:{name:'Leuchten',    eins:'Leuchte',     ab:7, von:'Lampenwerk'},
  stoff:  {name:'Stoff',       eins:'Stoff',       ab:2, von:'Weberei'},
  flecht: {name:'Flechtwerk',  eins:'Flechtwerk',  ab:2, von:'Weberei'},
  keramik:{name:'Keramik',     eins:'Keramik',     ab:3, von:'Töpferei'},
  farbe:  {name:'Farbe',       eins:'Farbe',       ab:3, von:'Farbmühle'},
  polster:{name:'Polster',     eins:'Polster',     ab:4, von:'Weberei'},
  elektrik:{name:'Elektrik',   eins:'Elektrik',    ab:5, von:'Metallwerkstatt'},
  messing:{name:'Messing',     eins:'Messing',     ab:6, von:'Metallwerkstatt'},
  platten:{name:'Marmorplatten',eins:'Marmorplatte',ab:6, von:'Steinmetz'}
};
// min = Dauer eines Auftrags auf Stufe 1, n = so viel kommt heraus
const REZEPTE = {
  axt:       {in:{bretter:1,stein:1}, n:12, min:3, werk:'werkstatt'},
  saege:     {in:{bretter:1,stein:2}, n:12, min:4, werk:'werkstatt'},
  schaufel:  {in:{bretter:2},         n:12, min:3, werk:'werkstatt'},
  spitzhacke:{in:{bretter:1,stein:2}, n:12, min:4, werk:'werkstatt'},
  bretter:{in:{stamm:2,saege:1},   n:4, min:4,  werk:'saegewerk'},
  glas:   {in:{sand:3,stamm:1},    n:4, min:6,  werk:'glashuette'},
  ziegel: {in:{lehm:3},            n:4, min:5,  werk:'ziegelei'},
  quader: {in:{stein:3},           n:4, min:6,  werk:'steinmetz'},
  parkett:{in:{bretter:3,saege:1}, n:4, min:8,  werk:'tischlerei'},
  fenster:{in:{glas:3,bretter:2,saege:1},n:2, min:14, werk:'tischlerei'},
  stahl:  {in:{erz:3,stamm:1},     n:3, min:12, werk:'schmelze'},
  sichel:    {in:{bretter:1,stein:1}, n:12, min:3, werk:'werkstatt'},
  stoff:  {in:{baumwolle:3},       n:4, min:5,  werk:'weberei'},
  flecht: {in:{bambus:3},          n:4, min:4,  werk:'weberei'},
  polster:{in:{stoff:3,latex:2},   n:3, min:9,  werk:'weberei'},
  keramik:{in:{lehm:3,stamm:1},    n:4, min:7,  werk:'toepferei'},
  farbe:  {in:{bluete:3},          n:4, min:5,  werk:'farbmuehle'},
  elektrik:{in:{kupfer:2,latex:1}, n:3, min:9,  werk:'elektro'},
  messing:{in:{kupfer:3,stamm:1},  n:3, min:11, werk:'elektro'},
  platten:{in:{marmor:2},          n:3, min:10, werk:'steinmetz'},
  saft:   {in:{obst:3},            n:4, min:5,  werk:'saftpresse'},
  seil:   {in:{kokos:3},           n:3, min:6,  werk:'seilerei'},
  zement: {in:{stein:3,lehm:1},    n:4, min:9,  werk:'zementwerk'},
  leuchte:{in:{glas:1,messing:1,elektrik:1},n:2, min:12, werk:'lampenwerk'}
};
// Gruben füllen sich von selbst (Stück je Stunde), der Forst wächst und wird nach der Ernte neu bepflanzt
const GRUBEN = {sandgrube:{r:'sand',h:40,wz:'schaufel'}, lehmgrube:{r:'lehm',h:40,wz:'schaufel'}, steinbruch:{r:'stein',h:36,wz:'spitzhacke'}, erzmine:{r:'erz',h:30,wz:'spitzhacke'}, kupfermine:{r:'kupfer',h:30,wz:'spitzhacke'}, marmorbruch:{r:'marmor',h:24,wz:'spitzhacke'}};
// Felder und Plantagen: n Stück nach min Minuten, je = so viel schafft ein Werkzeugeinsatz, bleibt = muss nicht neu gepflanzt werden
const FELDER = {forst:{r:'stamm',min:45,n:14,wz:'axt',je:3}, baumwollfeld:{r:'baumwolle',min:30,n:15,wz:'sichel',je:5}, bambushain:{r:'bambus',min:25,n:15,wz:'sichel',je:5}, faerbergarten:{r:'bluete',min:35,n:15,wz:'sichel',je:5}, kautschuk:{r:'latex',min:50,n:14,wz:'sichel',je:5,bleibt:1}, obsthain:{r:'obst',min:35,n:15,wz:'sichel',je:5,bleibt:1}, kokoshain:{r:'kokos',min:40,n:14,wz:'sichel',je:5,bleibt:1}};
const HANDARBEIT = .25;   // Wer selbst mit anpackt, holt ein Viertel mehr heraus
const FORST_MIN = 45, BAUM_MIN = 180, BAUM_STAMM = 3, FELS_STEIN = 3, SCHLAG = 5;   // so viel Sand, Lehm, Stein oder Erz schafft ein Schlag mit dem Werkzeug
// Baumaterial für den Bau (Stufe 1); jeder Ausbau braucht mehr
const MATERIAL = {
  huette:{bretter:6}, haus:{bretter:10,glas:6}, hotel:{bretter:14,ziegel:16,glas:12}, anlage:{bretter:24,ziegel:30,glas:20,quader:24},
  eis:{bretter:4}, bar:{bretter:10}, restaurant:{bretter:14,ziegel:12,quader:10,glas:6}, spielplatz:{bretter:5}, minigolf:{bretter:8}, pool:{ziegel:14,glas:4}, tennis:{bretter:8}, tauchen:{bretter:14,glas:8}, riesenrad:{stahl:30,quader:20},
  solar:{glas:6}, windrad:{ziegel:8}, wasserwerk:{ziegel:10}, recycling:{ziegel:8}, klaerwerk:{quader:14}, muellwerk:{quader:24,stahl:20}, rettung:{bretter:4},
  zuhause:{bretter:8}, verwaltung:{bretter:10,glas:6}, cartstation:{bretter:8}, klinik:{ziegel:16,glas:8}, flughafen:{quader:60,glas:40,stahl:40},
  palmenhaus:{glas:50,stahl:30,quader:20}, aquarium:{glas:70,quader:50,stahl:40}, himmelsturm:{stahl:80,quader:60,glas:60},
  forst:{bretter:6}, sandgrube:{bretter:8}, lehmgrube:{bretter:8}, steinbruch:{bretter:10}, erzmine:{bretter:12,quader:6}, saegewerk:{bretter:6}, glashuette:{bretter:6,glas:4}, ziegelei:{bretter:6,ziegel:6}, steinmetz:{ziegel:8,quader:4}, tischlerei:{bretter:10,ziegel:4}, schmelze:{ziegel:14,quader:10}, lagerhaus:{bretter:12}, werkstatt:{bretter:6},
  baumwollfeld:{bretter:5}, bambushain:{bretter:5}, faerbergarten:{bretter:8}, kautschuk:{bretter:10}, kupfermine:{bretter:12,quader:6}, marmorbruch:{bretter:14,stahl:4}, weberei:{bretter:8}, toepferei:{bretter:8,ziegel:6}, farbmuehle:{bretter:10,ziegel:4}, elektro:{ziegel:14,quader:8,glas:6},
  diesel:{bretter:6}, akku:{ziegel:6,glas:6}, schilf:{bretter:3,sand:6},
  eimer:{bretter:1}, strasse:{stein:1}, weg:{stein:1}, blumen:{schaufel:1}, palme:{schaufel:1}, baum:{schaufel:1}, bank:{bretter:2}, laterne:{bretter:2}, liege:{bretter:1}, brunnen:{ziegel:8},
  cafe:{bretter:10,glas:6,saft:4}, strandclub:{bretter:20,seil:8,saft:20,leuchte:6}, markthalle:{stahl:16,zement:20,glas:24,saft:16}, volley:{bretter:4,sand:10}, boote:{bretter:14,seil:6}, reiten:{bretter:30,ziegel:16,seil:8}, klettern:{bretter:24,seil:24,stahl:8}, bowling:{ziegel:24,parkett:20,leuchte:4}, kino:{ziegel:26,polster:20,leuchte:8}, kart:{zement:30,stahl:12,latex:24}, wasserpark:{keramik:50,zement:40,glas:20,stahl:20}, achterbahn:{stahl:120,zement:60,elektrik:30,leuchte:20},
  denkmal:{stein:20,ziegel:6}, aussicht:{bretter:24,quader:4}, leuchtturm:{ziegel:24,quader:10,glas:8}, windmuehle:{bretter:20,quader:12,stoff:10}, japangarten:{bretter:16,quader:14,farbe:8,bambus:16}, museum:{quader:30,zement:16,glas:20,leuchte:6}, uhrturm:{quader:24,zement:14,messing:10}, theater:{quader:60,zement:30,leuchte:16}, burg:{quader:110,zement:40,bretter:40}, sternwarte:{zement:50,stahl:50,glas:40,messing:30},
  apotheke:{bretter:8,ziegel:8,glas:4}, buswache:{ziegel:14,quader:10,glas:8}, feuerwache:{ziegel:24,quader:8,glas:6}, inselwache:{ziegel:20,quader:8,glas:8}, bibliothek:{ziegel:18,bretter:24,glas:10}, krankenhaus:{zement:50,stahl:40,glas:50,elektrik:20},
  kokoshain:{bretter:8}, obsthain:{bretter:8}, saftpresse:{bretter:10,ziegel:4}, seilerei:{bretter:14}, zementwerk:{ziegel:16,quader:14,stahl:4}, lampenwerk:{ziegel:16,quader:8,glas:10}
};
// Jede besondere Bauart braucht zusätzlich ihre eigenen Stoffe; die erste Bauart kommt ohne aus
const STILSTOFF = {
  huette:['',"flecht",'bambus,flecht','bambus,bretter'], haus:['','keramik,farbe','glas,elektrik','stoff,messing'], hotel:['','keramik,farbe','glas,stahl','platten,messing'], anlage:['','keramik,farbe','bambus,flecht','platten,messing'],
  eis:['','stoff','keramik,farbe','glas,messing'], bar:['','stoff,bretter','polster,elektrik','bambus,flecht'], restaurant:['','keramik,farbe','polster,elektrik','platten,farbe'], spielplatz:['','stoff','quader','bambus,latex'],
  minigolf:['','stoff,farbe','bambus','elektrik,farbe'], pool:['','keramik','platten,glas','latex,farbe'], tennis:['','farbe','latex,farbe','sand,stoff'], tauchen:['','quader,farbe','bambus,latex','stahl,elektrik'], riesenrad:['','glas,messing','messing,farbe','stoff,farbe'],
  solar:['','bretter','elektrik','elektrik,bambus'], windrad:['','bretter,stoff','stahl,elektrik','farbe'], diesel:['','ziegel'], akku:['','ziegel'], wasserwerk:['','ziegel'], recycling:['','farbe'], schilf:['','bambus'], klaerwerk:['','quader'], muellwerk:['','keramik,farbe'], flughafen:['','bambus,flecht'], rettung:['','farbe','bambus'],
  zuhause:['','stamm','quader,farbe'], verwaltung:['','glas'], cartstation:['','flecht'], klinik:['','bambus,flecht'], palmenhaus:['','platten'], aquarium:['','keramik,farbe'], himmelsturm:['','platten,keramik'],
  weg:['','bretter','','keramik'], bank:['','','quader','stoff'], laterne:['','glas','bambus','stoff'], liege:['','flecht','flecht','stoff'], brunnen:['','keramik','platten','keramik'], eimer:['','','farbe','stahl'],
  cafe:['','stoff,farbe'], strandclub:['','flecht,farbe'], markthalle:['','ziegel,messing'], volley:['','farbe'], boote:['','flecht,bambus'], reiten:['','quader'], klettern:['','bambus,farbe'], bowling:['','farbe'], kino:['','keramik,farbe'], kart:['','farbe'], wasserpark:['','farbe,keramik'], achterbahn:['','bretter,farbe'],
  denkmal:['','platten'], aussicht:['','stahl,glas'], leuchtturm:['','farbe'], windmuehle:['','ziegel,farbe'], japangarten:['','platten'], museum:['','platten'], uhrturm:['','ziegel,farbe'], theater:['','platten'], burg:['','zement,ziegel'], sternwarte:['','ziegel,kupfer'],
  apotheke:['','farbe'], buswache:['','bambus,flecht'], feuerwache:['','farbe'], inselwache:['','farbe'], bibliothek:['','glas,stahl'], krankenhaus:['','ziegel,farbe']
};
function stilMat(t,v,s=1) { const L=((STILSTOFF[t]||[])[v||0]||'').split(',').filter(Boolean), o={}; if (!L.length) return o; let g=0; for (const k in MATERIAL[t]) g+=MATERIAL[t][k]; const f=s===1?1:.7*Math.pow(s,1.2); for (const k of L) o[k]=Math.max(1,Math.ceil(g*.3*f/L.length)); return o; }
// Umgestalten: Die neue Bauart kostet ihre Stoffe, zurück zur einfachen geht umsonst
const umbauMat = (b,v) => v===(b.v||0)?{}:stilMat(b.t,v,b.s);
// Was der Bau (s = 1) oder der Ausbau auf Stufe s an Material braucht. Ein Betrieb braucht für den Bau nie seine eigene Ware
function material(t,s,v=0) {
  const M=MATERIAL[t], o={}; if (!M) return o; const St=stilMat(t,v,s); for (const k in St) o[k]=St[k]; const f=s===1?1:.7*Math.pow(s,1.2); let g=0;
  for (const k in M) { if (s===1&&REZEPTE[k]&&REZEPTE[k].werk===t&&t!=='saegewerk') continue; o[k]=(o[k]||0)+Math.ceil(M[k]*f); g+=M[k]; }
  if (BAUTEN[t].kat==='schlafen'||BAUTEN[t].kat==='essen'||t==='zuhause') { const p=(k,x)=>{ o[k]=(o[k]||0)+Math.ceil(g*x*f); }; if (s>=3) p('stoff',.1); if (s>=4) { p('parkett',.2); p('keramik',.12); } if (s>=5&&g>12) p('stahl',.18); if (s>=6) { p('fenster',.12); p('elektrik',.1); } if (s>=8) p('platten',.1); }
  return o;
}
const MOEBEL = {
  // g = wofür: w Wohnen, b Bad, k Küche, g Gastronomie, a Aktivität, o Büro, p Praxis, t Technik, x draußen, * überall
  // F = echte Grundfläche im Feld [x0,z0,x1,z1] in Metern, B = Betten, S = Sitzplätze
  bett:     {name:'Einzelbett',  w:1,d:2, kosten:5,  k:8, ab:1, g:'w', B:1, F:[.02,0,.98,1.98]},
  doppel:   {name:'Doppelbett',  w:2,d:2, kosten:12, k:16, ab:2, g:'w', B:2, F:[.1,0,1.9,1.98]},
  nacht:    {name:'Nachttisch',  w:1,d:1, kosten:2,  k:4, ab:1, g:'w', F:[.22,.24,.78,.78]},
  schrank:  {name:'Schrank',     w:2,d:1, kosten:8,  k:8, ab:1, g:'wop', F:[.04,.02,1.96,.74]},
  tisch:    {name:'Tisch',       w:1,d:1, kosten:4,  k:5, ab:1, g:'*', F:[.05,.05,.95,.95]},
  stuhl:    {name:'Stuhl',       w:1,d:1, kosten:2,  k:3, ab:1, g:'*', S:1, F:[.25,.22,.75,.74]},
  sofa:     {name:'Sofa',        w:2,d:1, kosten:14, k:12, ab:3, g:'wgo', S:2, F:[.04,.02,1.96,.88]},
  sessel:   {name:'Sessel',      w:1,d:1, kosten:8,  k:7, ab:2, g:'wgo', S:1, F:[.06,.05,.94,.93]},
  lampe:    {name:'Stehlampe',   w:1,d:1, kosten:3,  k:6, ab:1, g:'*', F:[.25,.25,.8,.75]},
  pflanze:  {name:'Zimmerpalme', w:1,d:1, kosten:2,  k:5, ab:1, g:'*', F:[.22,.22,.78,.78]},
  tv:       {name:'Fernseher',   w:2,d:1, kosten:12, k:11, ab:4, g:'wg', F:[.12,.06,1.88,.5]},
  wanne:    {name:'Badewanne',   w:2,d:1, kosten:16, k:15, ab:5, g:'b', F:[.05,.02,1.95,.98]},
  minibar:  {name:'Minibar',     w:1,d:1, kosten:9,  k:9, ab:5, g:'wg', F:[.09,.21,.91,.79]},
  teppich:  {name:'Teppich',     w:2,d:2, kosten:5,  k:7, flach:1, ab:2, g:'wgo', F:[.05,.05,1.95,1.95]},
  etage:    {name:'Etagenbett',  w:1,d:2, kosten:9,  k:11, ab:2, g:'w', B:2, F:[.03,.04,.97,2]},
  regal:    {name:'Regal',       w:2,d:1, kosten:5,  k:7, ab:1, g:'*', F:[.07,.05,1.93,.54]},
  schreib:  {name:'Schreibtisch',w:2,d:1, kosten:7,  k:8, ab:2, g:'wopt', F:[.15,.06,1.85,.98]},
  kueche:   {name:'Küchenzeile', w:2,d:1, kosten:30, k:13, ab:3, g:'k', F:[.04,.02,1.96,.71]},
  spiegel:  {name:'Spiegel',     w:1,d:1, kosten:3,  k:5, ab:2, g:'wba', F:[.05,.15,.95,.6]},
  wc:       {name:'Toilette',    w:1,d:1, kosten:4,  k:4, ab:1, g:'b', F:[.05,.02,.95,.83]},
  becken:   {name:'Waschbecken', w:1,d:1, kosten:4,  k:4, ab:1, g:'b', F:[.06,.03,.94,.55]},
  dusche:   {name:'Dusche',      w:1,d:1, kosten:10, k:9, ab:2, g:'b', F:[.01,.01,1,.99]},
  kuehl:    {name:'Kühlschrank', w:1,d:1, kosten:8,  k:6, ab:3, g:'k', F:[.14,.05,.86,.78]},
  esstisch: {name:'Essgruppe',   w:2,d:2, kosten:12, k:11, ab:3, g:'wgk', S:4, F:[.05,.05,1.95,1.95]},
  waschm:   {name:'Waschmaschine',w:1,d:1,kosten:7,  k:5, ab:4, g:'bt', F:[.16,.06,.84,.72]},
  garderobe:{name:'Garderobe',   w:1,d:1, kosten:3,  k:4, ab:1, g:'*', F:[.03,0,.97,.38]},
  theke:    {name:'Theke',       w:2,d:1, kosten:14, k:6, ab:4, g:'gaop', F:[0,.15,2,.88]},
  untersuch:{name:'Behandlungsliege',w:1,d:2,kosten:12,k:3, ab:3, g:'p', F:[.14,.1,.95,1.9]},
  aquarium: {name:'Aquarium',    w:2,d:1, kosten:24, k:14, ab:6, g:'wgao', F:[.1,.1,1.9,.72]},
  kamin:    {name:'Kamin',       w:2,d:1, kosten:60, k:16, ab:7, g:'wg', F:[.02,.04,1.98,.7]},
  himmel:   {name:'Himmelbett',  w:2,d:2, kosten:35, k:22, ab:8, g:'w', B:2, F:[.02,0,1.98,1.99]},
  klavier:  {name:'Klavier',     w:2,d:1, kosten:90, k:20, ab:9, g:'wg', F:[.22,.02,1.78,.98]},
  whirl:    {name:'Whirlpool',   w:2,d:2, kosten:80, k:26, ab:10, g:'bwx', F:[.05,.05,1.95,1.95]},
  // Neu: Maße sind die echten Maße in Metern, wand = hängt an der Wand, dach = man kann darunter stehen
  bild:     {name:'Bild',            w:.9, d:.07,kosten:2,  k:4, ab:1, g:'*', wand:1},
  bildgross:{name:'Großes Gemälde',  w:1.6,d:.07,kosten:6,  k:7, ab:4, g:'wgo', wand:1},
  wandtv:   {name:'Wandfernseher',   w:1.5,d:.1, kosten:15, k:12, ab:5, g:'wgoap', wand:1},
  uhr:      {name:'Wanduhr',         w:.45,d:.07,kosten:1,  k:3, ab:1, g:'*', wand:1},
  wandregal:{name:'Wandregal',       w:1.1,d:.26,kosten:2,  k:4, ab:2, g:'wbkgo', wand:1},
  kommode:  {name:'Kommode',         w:1.4,d:.5, kosten:6,  k:7, ab:2, g:'w'},
  couch:    {name:'Couchtisch',      w:1.1,d:.6, kosten:4,  k:5, ab:2, g:'wgo'},
  kinder:   {name:'Kinderbett',      w:.8, d:1.6,kosten:4,  k:7, ab:2, g:'w', B:1},
  ecksofa:  {name:'Ecksofa',         w:2.5,d:1.7,kosten:24, k:16, ab:5, g:'wg', S:4},
  schmink:  {name:'Schminktisch',    w:1.1,d:.85,kosten:7,  k:8, ab:4, g:'w'},
  schaukelst:{name:'Schaukelstuhl',  w:.7, d:1,  kosten:7,  k:7, ab:3, g:'wx', S:1},
  laeufer:  {name:'Läufer',          w:.8, d:2.4,kosten:3,  k:4, ab:1, g:'wgo', flach:1},
  rundtepp: {name:'Runder Teppich',  w:1.6,d:1.6,kosten:4,  k:5, ab:3, g:'wgo', flach:1},
  handtuch: {name:'Handtuchhalter',  w:.7, d:.12,kosten:1,  k:3, ab:1, g:'ba', wand:1},
  doppelwb: {name:'Doppelwaschtisch',w:1.5,d:.55,kosten:14, k:10, ab:5, g:'b'},
  insel:    {name:'Kochinsel',       w:1.8,d:.9, kosten:38, k:14, ab:6, g:'k'},
  eistheke: {name:'Eistheke',        w:2,  d:.85,kosten:45, k:12, ab:1, g:'g'},
  hocker:   {name:'Barhocker',       w:.42,d:.42,kosten:2,  k:3, ab:1, g:'gk', S:1},
  steh:     {name:'Stehtisch',       w:.7, d:.7, kosten:3,  k:4, ab:2, g:'g'},
  sitzbank: {name:'Polsterbank',     w:1.8,d:.65,kosten:9,  k:8, ab:3, g:'gob', S:3},
  ofen:     {name:'Pizzaofen',       w:1.4,d:1.2,kosten:70, k:14, ab:4, g:'g'},
  kaffee:   {name:'Kaffeebar',       w:1.2,d:.6, kosten:28, k:10, ab:3, g:'go'},
  wein:     {name:'Weinregal',       w:1.1,d:.4, kosten:12, k:8, ab:4, g:'gw'},
  tafel:    {name:'Menütafel',       w:1,  d:.07,kosten:2,  k:4, ab:1, g:'g', wand:1},
  flaschen: {name:'Tauchflaschen',   w:1.6,d:.5, kosten:18, k:14, ab:1, g:'a'},
  anzuege:  {name:'Neoprenanzüge',   w:1.6,d:.55,kosten:16, k:13, ab:1, g:'a'},
  flossen:  {name:'Masken und Flossen',w:1.4,d:.4,kosten:8, k:10, ab:1, g:'a'},
  surf:     {name:'Surfbretter',     w:1.7,d:.75,kosten:24, k:14, ab:2, g:'a'},
  kajak:    {name:'Kajaks',          w:3,  d:.9, kosten:30, k:15, ab:3, g:'a'},
  kompressor:{name:'Kompressor',     w:1.2,d:.7, kosten:35, k:12, ab:3, g:'at'},
  spinde:   {name:'Spinde',          w:1.5,d:.5, kosten:10, k:8, ab:1, g:'abtpo'},
  umkleide: {name:'Umkleidebank',    w:1.6,d:.5, kosten:6,  k:7, ab:1, g:'ab', S:2},
  westen:   {name:'Schwimmwesten',   w:1.4,d:.25,kosten:7,  k:9, ab:1, g:'a', wand:1},
  riff:     {name:'Riffkarte',       w:1.5,d:.07,kosten:3,  k:7, ab:1, g:'a', wand:1},
  schulung: {name:'Schulungsplatz',  w:2,  d:1.9,kosten:14, k:12, ab:2, g:'ao', S:4},
  fernrohr: {name:'Fernrohr',        w:.8, d:.8, kosten:20, k:11, ab:3, g:'awx'},
  leuchte:  {name:'Leuchtfeuer',     w:1.2,d:1.2,kosten:60, k:18, ab:5, g:'a'},
  steuerrad:{name:'Steuerrad',       w:.9, d:.12,kosten:5,  k:7, ab:2, g:'agw', wand:1},
  medschrank:{name:'Medizinschrank', w:1,  d:.45,kosten:14, k:8, ab:3, g:'p'},
  monitor:  {name:'Überwachung',     w:.6, d:.6, kosten:30, k:10, ab:4, g:'p'},
  werkbank: {name:'Werkbank',        w:1.8,d:.75,kosten:12, k:9, ab:1, g:'ta'},
  schalt:   {name:'Schaltschrank',   w:1.6,d:.5, kosten:40, k:11, ab:2, g:'t'},
  pumpe:    {name:'Pumpe',           w:1.3,d:.8, kosten:45, k:12, ab:3, g:'t'},
  werkzeug: {name:'Werkzeugwand',    w:1.4,d:.12,kosten:4,  k:6, ab:1, g:'ta', wand:1},
  akten:    {name:'Aktenschrank',    w:1,  d:.5, kosten:6,  k:6, ab:1, g:'op'},
  konferenz:{name:'Konferenztisch',  w:2.6,d:1.9,kosten:32, k:14, ab:4, g:'o', S:6},
  drucker:  {name:'Drucker',         w:.7, d:.6, kosten:9,  k:5, ab:2, g:'o'},
  // Draußen am Anbau
  gliege:   {name:'Sonnenliege',     w:.75,d:1.95,kosten:4, k:6, ab:1, g:'x'},
  gschirm:  {name:'Sonnenschirm',    w:2.4,d:2.4,kosten:4,  k:6, ab:1, g:'x', dach:1},
  gtisch:   {name:'Gartentisch',     w:1.8,d:1.8,kosten:9,  k:9, ab:1, g:'x', S:4},
  grill:    {name:'Grillstation',    w:1.3,d:.7, kosten:14, k:10, ab:1, g:'x'},
  hecke:    {name:'Hecke',           w:1,  d:.45,kosten:2,  k:3, ab:1, g:'x'},
  zaun:     {name:'Gartenzaun',      w:1,  d:.1, kosten:1,  k:2, ab:1, g:'x'},
  kuebel:   {name:'Blumenkübel',     w:.55,d:.55,kosten:2,  k:4, ab:1, g:'x'},
  gbeet:    {name:'Hochbeet',        w:1.6,d:.6, kosten:4,  k:6, ab:1, g:'x'},
  gbaum:    {name:'Olivenbaum',      w:1.1,d:1.1,kosten:6,  k:7, ab:1, g:'x'},
  feuer:    {name:'Feuerschale',     w:.9, d:.9, kosten:6,  k:9, ab:1, g:'x'},
  schaukelb:{name:'Hollywoodschaukel',w:1.9,d:1.1,kosten:14,k:10, ab:1, g:'x', S:2},
  gpool:    {name:'Gartenpool',      w:3,  d:2,  kosten:120,k:24, ab:1, g:'x'},
  pergola:  {name:'Pergola',         w:3,  d:3,  kosten:40, k:15, ab:1, g:'x', dach:1},
  winter:   {name:'Wintergarten',    w:3,  d:3,  kosten:160,k:26, ab:1, g:'x', dach:1},
  platten:  {name:'Steinplatten',    w:1,  d:1,  kosten:1,  k:1, ab:1, g:'x', flach:1},
  gdeck:    {name:'Holzterrasse',    w:2,  d:2,  kosten:6,  k:4, ab:1, g:'x', flach:1},
  glaterne: {name:'Gartenlaterne',   w:.35,d:.35,kosten:2,  k:4, ab:1, g:'x'},
  // Neu in Version 25
  boxspring:{name:'Boxspringbett',   w:1.8,d:2.1,kosten:22, k:19, ab:6, g:'w', B:2},
  hochbett: {name:'Hochbett mit Tisch',w:1.1,d:2.1,kosten:14,k:12, ab:4, g:'w', B:1},
  chaise:   {name:'Récamiere',       w:1.7,d:.8, kosten:14, k:11, ab:4, g:'wg', S:2},
  haenge:   {name:'Hängesessel',     w:1.05,d:1.05,kosten:9,k:9, ab:3, g:'wx', S:1},
  rattan:   {name:'Rattansessel',    w:.8, d:.8, kosten:5,  k:6, ab:2, g:'wgx', S:1},
  pouf:     {name:'Sitzkissen',      w:.6, d:.6, kosten:2,  k:3, ab:1, g:'w', S:1},
  buecherw: {name:'Bücherwand',      w:2.4,d:.4, kosten:18, k:13, ab:5, g:'wo'},
  side:     {name:'Sideboard',       w:1.8,d:.45,kosten:10, k:8, ab:3, g:'wgo'},
  barwagen: {name:'Barwagen',        w:.8, d:.45,kosten:8,  k:7, ab:4, g:'wg'},
  raumteil: {name:'Raumteiler',      w:1.6,d:.35,kosten:5,  k:6, ab:2, g:'*'},
  platte:   {name:'Plattenspieler',  w:.9, d:.45,kosten:12, k:9, ab:4, g:'wg'},
  kronl:    {name:'Kronleuchter',    w:1,  d:1,  kosten:30, k:14, ab:7, g:'wgo', dach:1},
  pendel:   {name:'Pendelleuchte',   w:.5, d:.5, kosten:4,  k:6, ab:2, g:'*', dach:1},
  ventil:   {name:'Deckenventilator',w:1.2,d:1.2,kosten:8,  k:8, ab:3, g:'*', dach:1},
  wandlampe:{name:'Wandleuchte',     w:.3, d:.2, kosten:3,  k:4, ab:2, g:'*', wand:1},
  standsp:  {name:'Standspiegel',    w:.7, d:.45,kosten:5,  k:6, ab:3, g:'wba'},
  pflregal: {name:'Pflanzenregal',   w:.9, d:.25,kosten:3,  k:5, ab:2, g:'*', wand:1},
  monstera: {name:'Monstera',        w:.9, d:.9, kosten:4,  k:7, ab:3, g:'*'},
  freiwanne:{name:'Freistehende Wanne',w:1.75,d:.85,kosten:30,k:20, ab:7, g:'b'},
  sauna:    {name:'Sauna',           w:2,  d:1.8,kosten:90, k:26, ab:8, g:'ba'},
  walkin:   {name:'Große Glasdusche',w:1.4,d:1,  kosten:22, k:14, ab:6, g:'b'},
  badregal: {name:'Badregal',        w:.6, d:.4, kosten:5,  k:5, ab:2, g:'b'},
  hochschr: {name:'Hochschrank mit Ofen',w:.65,d:.65,kosten:18,k:9, ab:4, g:'k'},
  herd:     {name:'Landhausherd',    w:1.1,d:.7, kosten:26, k:11, ab:5, g:'k'},
  fruehst:  {name:'Frühstückstheke', w:1.6,d:1,  kosten:14, k:9, ab:4, g:'kg', S:2},
  nische:   {name:'Sitznische',      w:1.9,d:1.7,kosten:20, k:13, ab:4, g:'g', S:4},
  buffet:   {name:'Buffet',          w:2.2,d:.9, kosten:26, k:12, ab:5, g:'g'},
  zapf:     {name:'Bar mit Zapfhahn',w:2.4,d:1.1,kosten:38, k:15, ab:5, g:'g', S:3},
  billard:  {name:'Billardtisch',    w:2.5,d:1.4,kosten:60, k:19, ab:6, g:'wga'},
  kicker:   {name:'Tischkicker',     w:1.4,d:1,  kosten:25, k:14, ab:4, g:'wga'},
  rezeption:{name:'Rezeption',       w:2.4,d:.9, kosten:32, k:12, ab:4, g:'go'},
  gepaeck:  {name:'Gepäckwagen',     w:1.1,d:.65,kosten:8,  k:6, ab:3, g:'go'},
  strandkorb:{name:'Strandkorb',     w:1.25,d:.95,kosten:16,k:11, ab:3, g:'x', S:2},
  lounge:   {name:'Garten-Lounge',   w:2.4,d:1.8,kosten:30, k:15, ab:4, g:'x', S:4},
  brunnen:  {name:'Springbrunnen',   w:1.8,d:1.8,kosten:60, k:17, ab:5, g:'x'},
  tennis:   {name:'Tischtennis',     w:2.74,d:1.53,kosten:22,k:12, ab:3, g:'xa'},
  matte:    {name:'Hängematte',      w:2.7,d:1,  kosten:8,  k:9, ab:2, g:'x', S:1},
  adusche:  {name:'Außendusche',     w:.9, d:.9, kosten:12, k:8, ab:3, g:'x'},
  gpalme:   {name:'Palme im Kübel',  w:1,  d:1,  kosten:8,  k:8, ab:2, g:'x'}
};
// Material je Möbelstück zusätzlich zu den Münzen
const MOEBELSTOFF = Object.fromEntries(`bett bretter2|doppel bretter3 stoff2|nacht bretter1|schrank bretter3|tisch bretter2|stuhl bretter1|sofa bretter2 stoff3|sessel bretter1 stoff2|lampe bretter1|pflanze schaufel1|tv glas2|wanne keramik4|minibar glas1 elektrik1|teppich stoff2|etage bretter4 stoff1|regal bretter2|schreib bretter3|kueche bretter4 keramik2|spiegel glas1|wc stein1|becken stein1|dusche glas2|kuehl glas2|esstisch bretter4 stoff1|waschm glas1 keramik1|garderobe bretter1|theke bretter4 quader1|untersuch bretter1 stoff2|aquarium glas5 elektrik1|kamin ziegel6 platten2|himmel bretter4 stoff5 messing1|klavier bretter6 messing3|whirl keramik6 elektrik2 platten2
bild bretter1|bildgross bretter1 farbe2|wandtv glas2 elektrik1|uhr bretter1|wandregal bretter1|kommode bretter2|couch bretter2|kinder bretter2 stoff1|ecksofa bretter2 polster4|schmink bretter2 glas1|schaukelst flecht2|laeufer|rundtepp stoff2|handtuch bretter1|doppelwb bretter2 keramik3|insel bretter4 platten2|eistheke bretter4 stein2|hocker bretter1|steh bretter1|sitzbank bretter2 stoff2|ofen ziegel8|kaffee bretter2 glas1|wein bretter3|tafel bretter1|flaschen bretter1|anzuege bretter1|flossen bretter1|surf bretter3|kajak bretter5|kompressor bretter1 glas1|spinde bretter3|umkleide bretter2|westen bretter1|riff bretter1|schulung bretter3|fernrohr bretter1 glas2|leuchte glas4 elektrik2|steuerrad bretter2|medschrank bretter2 glas1|monitor glas2|werkbank bretter3|schalt bretter1 glas1|pumpe ziegel2|werkzeug bretter1|akten bretter2|konferenz parkett4|drucker glas1
gliege bretter1|gschirm bretter1 stoff1|gtisch bretter3|grill stein3|hecke schaufel1|zaun bretter1|kuebel keramik1|gbeet bretter2|gbaum schaufel1|feuer stein2|schaukelb bretter3 polster1|gpool keramik6 ziegel8|pergola bretter8 flecht3|winter fenster4 bretter6|platten stein1|gdeck bretter2|glaterne glas1
boxspring bretter3 polster3|hochbett bretter5 stoff1|chaise bretter1 polster2|haenge flecht2 stoff1|rattan flecht2|pouf stoff2|buecherw bretter5|side bretter3|barwagen stahl1 glas1|raumteil bretter1 flecht1|platte bretter1 elektrik1|kronl glas4 messing2|pendel glas1|ventil bretter1 elektrik1|wandlampe glas1|standsp glas1 bretter1|pflregal bretter1 schaufel1|monstera keramik1 schaufel1
freiwanne keramik6 messing1|sauna bretter10 stein2 elektrik1|walkin glas4 messing1|badregal bretter1|hochschr bretter2 elektrik1|herd stahl2 messing1|fruehst bretter3|nische bretter3 polster3|buffet bretter4 glas2|zapf bretter5 messing2|billard bretter6 quader3 stoff2|kicker bretter3 stahl1|rezeption bretter5 platten1|gepaeck messing2
strandkorb flecht3 stoff2|lounge flecht4 polster2|brunnen quader6|tennis bretter3|matte stoff2 bretter1|adusche bretter2 keramik1|gpalme keramik1 schaufel1`.split(/[|\n]/).map(z=>{ const [t,...L]=z.trim().split(' '), o={}; for (const q of L) { const m=q.match(/^([a-z]+)(\d+)$/); o[m[1]]=+m[2]; } return [t,o]; }));
const MSTILSTOFF = [null,'farbe','flecht','messing'];   // ein Stück davon reicht für drei Möbel, wenn ihr mehrere auf einmal gestaltet
const mstilMat = (n,v) => MSTILSTOFF[v]&&n>0?{[MSTILSTOFF[v]]:Math.ceil(n/3)}:{};
const moebelMat = (L,v=0) => { const o={}; for (const m of L) { const M=MOEBELSTOFF[m.t||m]||{}; for (const k in M) o[k]=(o[k]||0)+M[k]; } const S=mstilMat(L.length,v); for (const k in S) o[k]=(o[k]||0)+S[k]; return o; };
// Innenräume: g = Größe in Metern, tuer = Haustür an der Vorderseite, l = Wände, d = Türen, r = Räume mit eigenem Stil [x,z,Breite,Tiefe,Stil],
// m = Grundausstattung. Kante 'h,x,z' liegt an der Oberseite, 'v,x,z' an der linken Seite des Feldes x,z. Stil = Wand*100 + Muster*10 + Boden
const GRUND = {
  huette:  {g:[7,6],  tuer:4, l:[[5,0,5,4],[0,4,5,4],[3,4,3,6]], d:['h,3,4','v,3,5'], r:[[0,4,3,2,103]], m:[['wc',0,4,0],['becken',1,4,0],['dusche',0,5,1]]},
  haus:    {g:[10,8], tuer:7, l:[[6,0,6,5],[0,5,10,5],[4,5,4,8]], d:['h,4,5','h,8,5','v,4,6'], r:[[0,5,4,3,103]], m:[['wc',0,5,0],['becken',1,5,0],['dusche',0,7,1],['garderobe',9,5,0]]},
  hotel:   {g:[18,13],tuer:11,l:[[6,0,6,5],[12,0,12,5],[0,5,18,5],[0,7,5,7],[5,7,5,13],[0,10,5,10]], d:['h,4,5','h,8,5','h,14,5','h,2,7','v,5,11'], r:[[0,7,5,3,103],[5,5,13,8,607],[0,5,5,2,607],[6,0,6,5,305],[12,0,6,5,205]],
    m:[['wc',0,7,0],['becken',1,7,0],['dusche',0,9,1],['schreib',1,10,0],['regal',3,10,0],['theke',6,7,0],['theke',8,7,0],['sofa',14,12,2],['teppich',14,10,0],['sessel',17,10,3],['pflanze',17,12,2],['pflanze',5,12,1],['doppel',8,0,0],['nacht',7,0,0],['schrank',10,0,0],['doppel',14,0,0],['nacht',13,0,0],['schrank',16,0,0]]},
  anlage:  {g:[20,14],tuer:12,l:[[7,0,7,6],[13,0,13,6],[0,6,20,6],[0,8,5,8],[5,8,5,14],[0,11,5,11]], d:['h,5,6','h,9,6','h,16,6','h,2,8','v,5,12'], r:[[0,8,5,3,103],[0,11,5,3,806],[5,6,15,8,606],[0,6,5,2,606],[7,0,6,6,405],[13,0,7,6,805]],
    m:[['wc',0,8,0],['becken',1,8,0],['dusche',0,10,1],['wanne',0,11,0],['untersuch',3,11,0],['pflanze',0,13,0],['theke',7,8,0],['theke',9,8,0],['sofa',16,13,2],['sofa',14,11,1],['teppich',16,11,0],['sessel',19,11,3],['pflanze',19,13,2],['pflanze',5,13,1],['doppel',9,0,0],['nacht',8,0,0],['schrank',11,0,0],['doppel',15,0,0],['nacht',14,0,0],['schrank',17,0,0]]},
  zuhause: {g:[13,10],tuer:6, l:[[8,0,8,6],[0,6,8,6],[8,5,13,5],[4,6,4,10],[9,6,9,10],[9,6,13,6]], d:['h,6,6','h,9,5','v,4,8','v,9,8'], r:[[0,6,4,4,103],[9,6,4,4,403]], m:[['wc',0,6,0],['becken',1,6,0],['dusche',3,6,3],['wanne',0,9,2],['kueche',10,6,0],['kuehl',12,6,0],['garderobe',8,9,2]]},
  eis:     {g:[7,6],  tuer:3, l:[[0,3,7,3],[4,0,4,3]], d:['h,2,3','h,5,3'], r:[[4,0,3,3,103],[0,0,4,3,603]], wand:2, must:1, boden:3, m:[['kuehl',0,0,0],['kueche',1,0,0],['wc',6,0,0],['becken',4,0,0],['theke',0,4,1],['tisch',6,4,0],['stuhl',6,5,2]]},
  bar:     {g:[10,8], tuer:4, l:[[0,3,10,3],[5,0,5,3]], d:['h,3,3','h,7,3'], r:[[5,0,5,3,103],[0,0,5,3,603]], wand:4, must:2, boden:2, m:[['kueche',0,0,0],['kuehl',2,0,0],['wc',9,0,0],['becken',5,0,0],['theke',0,5,1],['minibar',0,3,0],['esstisch',6,5,0],['esstisch',8,3,0],['pflanze',9,7,2],['lampe',5,7,2]]},
  restaurant:{g:[13,11],tuer:6,l:[[0,4,13,4],[6,0,6,4],[10,0,10,4]], d:['h,4,4','h,8,4','h,11,4'], r:[[0,0,6,4,603],[6,0,4,4,103],[10,0,3,4,601]], wand:6, must:0, boden:4, m:[['kueche',0,0,0],['kueche',2,0,0],['kuehl',4,0,0],['wc',9,0,0],['becken',6,0,0],['regal',10,0,0],['kuehl',12,0,0],['theke',0,5,1],['esstisch',3,6,0],['esstisch',3,9,0],['esstisch',8,6,0],['esstisch',8,9,0],['esstisch',11,6,0],['esstisch',11,9,0],['pflanze',0,10,2],['pflanze',12,4,0]]},
  tauchen: {g:[9,7],  tuer:4, l:[[0,3,9,3],[5,0,5,3]], d:['h,3,3','h,7,3'], r:[[5,0,4,3,103],[0,0,5,3,101]], wand:1, must:2, boden:1, m:[['flaschen',.1,.08,0],['anzuege',.1,2.37,2],['flossen',3.5,.08,0],['wc',8,0,0],['dusche',5,0,0],['becken',6,0,0],['theke',0,4,1],['surf',7.2,6.17,2],['umkleide',7.32,4,3],['riff',5.3,3.07,0]]},
  verwaltung:{g:[14,10],tuer:8,l:[[0,5,14,5],[5,0,5,5],[10,0,10,5],[4,5,4,10],[0,7,4,7]], d:['h,4,5','h,7,5','h,12,5','v,4,6','v,4,8'], r:[[0,5,4,2,103],[0,7,4,3,603],[0,0,5,5,305],[5,0,5,5,105],[10,0,4,5,605]], wand:6, must:0, boden:7, m:[['schreib',1,1,0],['regal',3,0,0],['schreib',6,1,0],['regal',8,0,0],['schreib',11,1,0],['pflanze',13,0,0],['wc',0,5,0],['becken',1,5,0],['kueche',0,7,0],['kuehl',2,7,0],['tisch',0,9,0],['theke',9,6,0],['theke',11,6,0],['sofa',12,9,2],['pflanze',4,9,1]]},
  cartstation:{g:[9,7],tuer:5,l:[[3,0,3,7],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,4,600]], wand:3, must:0, boden:0, m:[['wc',0,0,0],['becken',1,0,0],['regal',0,3,0],['waschm',0,6,1],['theke',5,2,0],['regal',4,0,0],['sessel',8,5,3],['pflanze',8,0,0]]},
  klinik:  {g:[12,10],tuer:7, l:[[0,5,12,5],[4,0,4,5],[8,0,8,5],[3,5,3,10],[0,8,3,8]], d:['h,3,5','h,5,5','h,9,5','v,3,6','v,3,9'], r:[[0,5,3,3,103],[0,8,3,2,603],[0,0,4,5,103],[4,0,4,5,303],[8,0,4,5,603]], wand:6, must:0, boden:3, m:[['untersuch',0,0,0],['schrank',2,0,0],['untersuch',4,0,0],['schreib',6,0,0],['untersuch',8,0,0],['regal',10,0,0],['wc',0,5,0],['becken',1,5,0],['regal',0,8,0],['theke',7,6,0],['stuhl',11,6,3],['stuhl',11,7,3],['stuhl',11,8,3],['pflanze',11,9,3]]},
  rettung: {g:[5,5],  tuer:3, l:[[2,0,2,2],[0,2,2,2]], d:['v,2,1'], r:[[0,0,2,2,103]], wand:6, must:2, boden:1, m:[['wc',0,0,0],['becken',1,0,0],['schreib',3,0,0],['untersuch',0,3,0]]},
  wasserwerk:{g:[8,7],tuer:5, l:[[3,0,3,7],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,4,603]], wand:1, must:0, boden:3, m:[['wc',0,0,0],['becken',1,0,0],['regal',0,3,0],['schreib',4,0,0],['schrank',6,0,0]]},
  klaerwerk:{g:[8,7], tuer:5, l:[[3,0,3,7],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,4,603]], wand:1, must:0, boden:3, m:[['wc',0,0,0],['becken',1,0,0],['regal',0,3,0],['schreib',4,0,0],['schrank',6,0,0],['tisch',7,3,0],['stuhl',7,4,2]]},
  muellwerk:{g:[10,8],tuer:6, l:[[4,0,4,8],[0,4,4,4]], d:['v,4,2','v,4,6'], r:[[0,0,4,4,103],[0,4,4,4,600]], wand:0, must:4, boden:0, m:[['wc',0,0,0],['becken',1,0,0],['dusche',3,0,0],['schreib',5,0,0],['schreib',8,0,0],['regal',0,4,0],['garderobe',3,4,0],['kueche',0,7,2],['tisch',9,4,0],['stuhl',9,5,2]]},
  flughafen:{g:[18,11],tuer:9,l:[[0,4,18,4],[5,0,5,4],[12,0,12,4],[13,4,13,11],[13,8,18,8]], d:['h,2,4','h,8,4','h,15,4','v,13,6','v,13,9'], r:[[0,0,5,4,103],[5,0,7,4,605],[12,0,6,4,600],[13,4,5,4,604],[13,8,5,3,605]], wand:6, must:0, boden:7,
    m:[['wc',0,0,0],['wc',1,0,0],['becken',3,0,0],['becken',4,0,0],['schreib',6,0,0],['regal',9,0,0],['regal',12,0,0],['regal',14,0,0],['regal',16,0,0],['theke',1,5,0],['theke',4,5,0],['theke',7,5,0],['sofa',1,8,0],['sofa',4,8,0],['sofa',1,10,2],['sofa',4,10,2],['pflanze',0,10,0],['pflanze',12,4,0],['esstisch',16,4,0],['minibar',13,4,0],['sessel',15,10,2],['sessel',17,10,2],['teppich',15,8,0]]},
  saegewerk:{g:[9,8], tuer:6, l:[[3,0,3,8],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,5,600]], wand:0, must:2, boden:0, m:[['wc',0,0,0],['becken',1,0,0],['kueche',0,3,0],['schreib',4,0,0],['regal',6,0,0]]},
  glashuette:{g:[9,8], tuer:6, l:[[3,0,3,8],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,5,600]], wand:6, must:0, boden:3, m:[['wc',0,0,0],['becken',1,0,0],['kueche',0,3,0],['schreib',4,0,0],['regal',6,0,0]]},
  ziegelei:{g:[9,8], tuer:6, l:[[3,0,3,8],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,5,600]], wand:7, must:4, boden:6, m:[['wc',0,0,0],['becken',1,0,0],['kueche',0,3,0],['schreib',4,0,0],['regal',6,0,0]]},
  steinmetz:{g:[9,8], tuer:6, l:[[3,0,3,8],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,5,600]], wand:6, must:0, boden:3, m:[['wc',0,0,0],['becken',1,0,0],['kueche',0,3,0],['schreib',4,0,0],['regal',6,0,0]]},
  tischlerei:{g:[9,8], tuer:6, l:[[3,0,3,8],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,5,600]], wand:3, must:2, boden:0, m:[['wc',0,0,0],['becken',1,0,0],['kueche',0,3,0],['schreib',4,0,0],['regal',6,0,0]]},
  schmelze:{g:[9,8], tuer:6, l:[[3,0,3,8],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,5,600]], wand:1, must:0, boden:3, m:[['wc',0,0,0],['becken',1,0,0],['kueche',0,3,0],['schreib',4,0,0],['regal',6,0,0]]},
  werkstatt:{g:[8,7], tuer:5, l:[[3,0,3,3],[0,3,3,3]], d:['v,3,1'], r:[[0,0,3,3,103]], wand:7, must:4, boden:2, m:[['wc',0,0,0],['becken',1,0,0],['regal',4,0,0],['schreib',6,0,0]]},
  lagerhaus:{g:[8,7], tuer:5, l:[[3,0,3,3],[0,3,3,3]], d:['v,3,1'], r:[[0,0,3,3,103]], wand:0, must:2, boden:0, m:[['wc',0,0,0],['becken',1,0,0],['regal',4,0,0],['regal',6,0,0],['schreib',0,4,0]]},
  recycling:{g:[8,7], tuer:5, l:[[3,0,3,7],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,4,600]], wand:3, must:0, boden:6, m:[['wc',0,0,0],['becken',1,0,0],['kueche',0,3,0],['schreib',4,0,0],['regal',6,0,0]]}
};
const WAENDE = ['#efe7d8','#cfdfe2','#e6cfc6','#cfd9c0','#e8d9a8','#3f5a68','#f7f5f0','#d98f72','#8fb8a8','#b9a9cc','#5d6b4a','#7c3f44','#e3d3bd','#c9c4ba','#3b4146','#1f3a52','#9db39a','#2d5243','#e9b99a','#b5533c','#d3a63c','#f1dfe2','#6b5546','#b7d6e4'];
const BOEDEN = ['holz','hell','dunkel','fliesen','fischgraet','teppich','terrakotta','marmor','schach','zement'], BODENNAMEN = ['Eiche','Hell','Dunkel','Fliesen','Fischgrät','Teppichboden','Terrakotta','Marmor','Schachbrett','Zementfliesen'];
const MUSTER = ['Glatt','Streifen','Holzbretter','Palmenblätter','Backstein','Rauten','Kassetten','Wellen','Blumen','Metrofliesen'];
// Innentüren in fertigen Häusern: Name, Farbe, Art (0 zwei Füllungen, 1 glatt, 2 Glas, 3 Lamellen, 4 Sprossenglas, 5 Bretter)
const TUEREN = [['Weiß','#f1eee6',0],['Eiche','#b98a58',0],['Dunkles Holz','#5b3b28',0],['Glatt, Anthrazit','#3f464b',1],['Glas mit Rahmen','#33393d',2],['Sprossen, Weiß','#f1eee6',4],['Lamellen','#d9c3a0',3],['Landhaus, Blau','#4f7f9b',5],['Salbei','#a9b79a',0],['Bordeaux','#7a2c3b',1]];
// Wetter: Abschnitte von 10 Minuten, aus der Uhrzeit berechnet und damit auf beiden Geräten gleich.
// p = Häufigkeit in Prozent, sonne = Anteil der Solarleistung, wind in m/s
const WETTER = {
  sonnig:  {name:'Sonnig',   p:44, sonne:1,   wind:4.5},
  wolkig:  {name:'Wolkig',   p:22, sonne:.5,  wind:6},
  windig:  {name:'Windig',   p:16, sonne:.75, wind:13},
  regen:   {name:'Regen',    p:10, sonne:.2,  wind:8},
  gewitter:{name:'Gewitter', p:5,  sonne:.15, wind:14},
  sturm:   {name:'Sturm',    p:3,  sonne:.1,  wind:26}
};
const ABSCHNITT = 600000, WINDRAD = {an:4, voll:13, aus:25}, RAD_WIND = 15;
const KABEL_KW = 45, QUELLE_M3 = 16, ENTSALZEN_KWH = 4;   // Seekabel und Inselquelle reichen für den Anfang
// Bedarf auf Stufe 1: Strom in kW, Wasser in m³ pro Tag
const BEDARF = {huette:[2,.6],haus:[5,1.2],hotel:[16,4],anlage:[48,11],eis:[3,.4],bar:[4,.8],restaurant:[12,3],spielplatz:[0,0],minigolf:[1,.4],pool:[12,6],tennis:[3,.5],tauchen:[5,1],riesenrad:[24,0],recycling:[4,.5],zuhause:[2,.6],verwaltung:[4,.4],cartstation:[3,.1],klinik:[6,1.2],saegewerk:[4,.1],glashuette:[7,.2],ziegelei:[3,.3],steinmetz:[5,.5],tischlerei:[4,.1],schmelze:[16,.5],werkstatt:[2,.1],palmenhaus:[20,14],aquarium:[45,18],himmelsturm:[40,4],brunnen:[1,.3],laterne:[.05,0],klaerwerk:[7,0],muellwerk:[0,1],flughafen:[30,5]};
for (const [neu,wie,tausch] of [['cafe','eis'],['strandclub','bar'],['markthalle','restaurant'],['museum','verwaltung',{schreib:0,kueche:0,kuehl:0,tisch:0}],['bibliothek','verwaltung',{schreib:'regal',kueche:0,kuehl:0}],['inselwache','verwaltung'],['apotheke','klinik',{untersuch:0}],['krankenhaus','klinik'],['feuerwache','recycling'],['bowling','bar'],['kino','bar'],['saftpresse','tischlerei'],['seilerei','tischlerei'],['zementwerk','ziegelei'],['lampenwerk','schmelze']]) { const G=GRUND[wie]; GRUND[neu]=tausch?{...G,m:G.m.filter(m=>tausch[m[0]]!==0).map(m=>[tausch[m[0]]||m[0],...m.slice(1)])}:G; }
for (const [neu,wie] of [['weberei','tischlerei'],['toepferei','ziegelei'],['farbmuehle','saegewerk'],['elektro','schmelze']]) GRUND[neu]=GRUND[wie];
Object.assign(BEDARF,{weberei:[4,.3],toepferei:[4,.4],farbmuehle:[3,.4],elektro:[14,.3]});
Object.assign(BEDARF,{cafe:[4,.9],strandclub:[14,3],markthalle:[18,4],volley:[0,.1],boote:[1,.3],reiten:[3,3],klettern:[2,.2],bowling:[14,.6],kino:[18,.6],kart:[20,.4],wasserpark:[34,20],achterbahn:[60,1],aussicht:[1,0],leuchtturm:[5,.2],windmuehle:[1,.1],japangarten:[2,2],museum:[12,.8],uhrturm:[1,0],theater:[16,1],burg:[6,1],sternwarte:[20,.6],apotheke:[3,.3],buswache:[12,.3],feuerwache:[5,.8],inselwache:[5,.4],bibliothek:[5,.3],krankenhaus:[36,9],saftpresse:[4,.8],seilerei:[3,.1],zementwerk:[16,.5],lampenwerk:[14,.3]});
const DRAUSSEN = ['spielplatz','minigolf','pool','tennis','tauchen','riesenrad','volley','boote','reiten','klettern','kart','wasserpark','achterbahn','aussicht','japangarten','theater','burg'];
// Preise für die Gäste: f = Einnahmen je Gast
const PREISE = [{name:'Günstig',f:.87},{name:'Normal',f:1},{name:'Teuer',f:1.15}];
const LAERM = {diesel:5,windrad:4,recycling:4,muellwerk:5,flughafen:7,saegewerk:3,steinbruch:4,erzmine:3,schmelze:4,kupfermine:3,marmorbruch:4,elektro:3,zementwerk:4,kart:4,strandclub:3,achterbahn:4};   // Abstand in Zellen, in dem Unterkünfte gestört werden
const MUELL_MAX = 12, EIGENE_REINIGUNG = 6;
// Wählbare Bauarten je Gebäude und Deko (b.v) und Farbwelten (b.f). Reine Optik: Preis und Wirkung bleiben gleich.
const STILE = {
  huette:['Strohhütte','Karibikhaus','Rundhütte','Baumhaus'], haus:['Landhaus','Mittelmeervilla','Moderne Villa','Zeltdachhaus'],
  hotel:['Klassisch','Art déco','Glasturm','Palasthotel'], anlage:['Mittelmeer','Weiße Terrassen','Tropendorf','Orientpalast'],
  eis:['Eisdiele','Eiswagen','Riesenkugel','Pavillon'], bar:['Strandbar','Piratenschiff','Lounge','Tikibar'],
  restaurant:['Gasthaus','Pagode','Diner','Griechische Taverne'], spielplatz:['Klassisch','Piratenschiff','Ritterburg','Dschungel'],
  minigolf:['Klassisch','Piratenbucht','Dschungel','Weltraum'], pool:['Freibad','Lagune','Infinity-Pool','Spaßbad'],
  tennis:['Sandplatz','Rasenplatz','Hartplatz','Beachvolleyball'], tauchen:['Tauchschule','Leuchtturm','Surfschule','U-Boot-Station'],
  riesenrad:['Klassisch','Glasgondeln','Nostalgie','Heißluftballons'],
  solar:['Solarfeld','Solar-Carport','Sonnenblume','Solarpavillon'], windrad:['Modern','Holländermühle','Senkrechtläufer','Bunt'], diesel:['Container','Maschinenhaus'], akku:['Container','Technikhaus'], wasserwerk:['Wasserwerk','Wasserturm'], recycling:['Recyclinghof','Grüner Hof'], schilf:['Schilfbecken','Seerosenbecken'], klaerwerk:['Klärwerk','Faultürme'], muellwerk:['Müllkraftwerk','Bunter Turm'], flughafen:['Inselflughafen','Tropenterminal'], rettung:['Rettungsturm','Strandwache','Pfahlhaus'], eimer:['Holz','Modern','Bunt','Trio'],
  zuhause:['Strandvilla','Blockhaus','Weiße Villa'], verwaltung:['Rathaus','Glasbüro'], cartstation:['Holzgarage','Strohpavillon'], klinik:['Klinik','Tropenpraxis'],
  forst:['Mischwald','Zypressenhain'], sandgrube:['Sandgrube','Strandgrube'], lehmgrube:['Lehmgrube','Rote Grube'], steinbruch:['Kalkbruch','Granitbruch'], erzmine:['Holzstollen','Steinstollen'], werkstatt:['Dorfschmiede','Steinschmiede'], saegewerk:['Klassisch','Rotes Werk'], glashuette:['Backsteinhütte','Weiße Hütte'], ziegelei:['Backstein','Helle Ziegelei'], steinmetz:['Werkhof','Holzhalle'], tischlerei:['Holzhalle','Blaue Werkstatt'], schmelze:['Klassisch','Modern'],
  baumwollfeld:['Baumwolle','Langes Beet'], bambushain:['Grüner Bambus','Goldbambus'], faerbergarten:['Bunte Reihen','Blaues Feld'], kautschuk:['Plantage','Dichter Hain'], kupfermine:['Holzstollen','Steinstollen'], marmorbruch:['Weißer Marmor','Grauer Marmor'], weberei:['Holzhaus','Weiße Weberei'], toepferei:['Backstein','Helle Töpferei'], farbmuehle:['Windmühle','Bunte Mühle'], elektro:['Backsteinhalle','Blechhalle'], lagerhaus:['Holzlager','Blechhalle'],
  palmenhaus:['Viktorianisch','Weiße Kuppeln'], aquarium:['Welle','Korallenriff'], himmelsturm:['Glas und Stahl','Weißer Turm'],
  weg:['Pflaster','Holzsteg','Trittsteine','Terrakotta'], blumen:['Buntes Beet','Lavendel','Sonnenblumen','Steingarten'],
  palme:['Kokospalme','Zwillingspalme','Fächerpalme','Bananenstaude'], baum:['Kirschbaum','Laubbaum','Zypresse','Orangenbaum'],
  bank:['Holzbank','Weiße Bank','Steinbank','Hollywoodschaukel'], laterne:['Klassisch','Modern','Fackel','Lampions'],
  liege:['Liege & Schirm','Strohschirm','Strandkorb','Hängematte'], brunnen:['Klassisch','Wasserspiel','Muschelbrunnen','Seerosenteich'],
  cafe:['Gartencafé','Pariser Café'], strandclub:['Weiße Lounge','Tropenclub'], markthalle:['Stahl und Glas','Backsteinhalle'], volley:['Strandfeld','Buntes Feld'], boote:['Bootshaus','Strohhütte'], reiten:['Holzstall','Steinhof'], klettern:['Holzmasten','Bambuswald'], bowling:['Modern','Fünfzigerjahre'], kino:['Modern','Art déco'], kart:['Rennstrecke','Bunte Bahn'], wasserpark:['Blaue Rutschen','Regenbogen'], achterbahn:['Stahlbahn','Holzbahn'],
  denkmal:['Seefahrer','Marmordelfine'], aussicht:['Holzturm','Glasturm'], leuchtturm:['Rot-weiß','Blau-weiß'], windmuehle:['Holländisch','Griechisch'], japangarten:['Rotes Tor','Steingarten'], museum:['Modern','Säulenhalle'], uhrturm:['Naturstein','Backstein'], theater:['Sandstein','Marmor'], burg:['Ruine','Märchenburg'], sternwarte:['Weiße Kuppel','Kupferkuppel'],
  apotheke:['Weißes Haus','Mintgrün'], buswache:['Glasdach','Strohdach'], feuerwache:['Backstein','Modern'], inselwache:['Weiß und Blau','Strandwache'], bibliothek:['Backstein','Glasbau'], krankenhaus:['Modern','Ziegelbau'],
  kokoshain:['Palmenhain','Dichter Hain'], obsthain:['Orangen','Zitronen'], saftpresse:['Holzhaus','Weiße Manufaktur'], seilerei:['Holzbahn','Blaue Bahn'], zementwerk:['Beton','Blech'], lampenwerk:['Backsteinhalle','Blechhalle']
};
const FARBEN = [['Original',null],['Meerblau','#5b9dbd'],['Koralle','#e58a76'],['Sonnengelb','#ecc562'],['Mint','#8ccab4'],['Weiß','#f5f3ee'],['Terrakotta','#c9764f'],['Lavendel','#ab98cf'],['Rosa','#eab0c2'],['Oliv','#8d9a5e'],
  ['Creme','#ebdfc6'],['Sand','#d8c3a0'],['Hellgrau','#c3c7c8'],['Anthrazit','#3f464b'],['Schwarz','#1f2224'],['Himmelblau','#a9cfe0'],['Nachtblau','#27405e'],['Petrol','#1f6a70'],['Salbei','#a9b79a'],['Tannengrün','#2f5a44'],['Bordeaux','#7a2c3b'],['Senf','#c9962f'],['Taupe','#9c8b7c'],['Schokobraun','#5a3c2b'],['Aprikose','#f0b88e'],['Ziegelrot','#a8442f']];
// Am Bauteil steht die Farbe als ein Zeichen: 0–9, danach a–z
const farbZ = i => i.toString(36), farbN = c => typeof c==='number'?c:/^[0-9a-z]$/.test(c||'')?parseInt(c,36):0;
const FARBIG = t => { const b=BAUTEN[t]; return b.kat!=='deko'||t==='liege'||t==='bank'; };
const MSTILE = ['Natur','Modern','Strandhaus','Edel'];
// Zimmerstile: Wand, Muster, Boden, Möbelstil, Stofffarbe
const ZSTILE = [
  {name:'Strandhaus',   wand:1,must:2,boden:1,v:2,f:1}, {name:'Natur',      wand:0,must:0,boden:0,v:0,f:9},
  {name:'Modern',       wand:6,must:0,boden:4,v:1,f:0}, {name:'Edel',       wand:7,must:5,boden:7,v:3,f:6},
  {name:'Dschungel',    wand:3,must:3,boden:2,v:0,f:4}, {name:'Bonbon',     wand:2,must:1,boden:5,v:1,f:8},
  {name:'Mittelmeer',   wand:6,must:0,boden:6,v:2,f:3}, {name:'Loft',       wand:0,must:4,boden:2,v:1,f:2},
  {name:'Skandinavisch',wand:6,must:6,boden:1,v:1,f:12}, {name:'Nachtblau', wand:15,must:6,boden:4,v:3,f:21},
  {name:'Salon',        wand:17,must:8,boden:2,v:3,f:19}, {name:'Art Déco',  wand:14,must:5,boden:8,v:3,f:17},
  {name:'Marokko',      wand:19,must:0,boden:9,v:0,f:21}, {name:'Grandhotel',wand:12,must:6,boden:7,v:3,f:20},
  {name:'Blumenzimmer', wand:21,must:8,boden:1,v:2,f:18}, {name:'Küche im Bistro',wand:6,must:9,boden:8,v:1,f:13}
];
/* ----- Was ab welchem Insellevel dazukommt. Was schon da ist, bleibt immer erlaubt ----- */
const AB = {farben:[1,2,4,3,3,1,2,5,6,4,1,1,2,3,5,2,4,5,3,4,6,4,3,3,2,2], mstile:[1,3,5,7], zstile:[4,1,3,8,5,7,6,6,3,6,5,7,7,8,5,4], waende:[1,1,2,2,3,6,1,4,5,6,7,8,1,2,5,6,2,5,3,4,5,2,4,2], boeden:[1,2,3,1,4,3,5,7,4,5], muster:[1,2,3,5,4,6,5,4,4,3], tueren:[1,1,2,3,4,4,3,5,4,6]};
const stilAb = (t,v) => Math.min(LEVEL.length, BAUTEN[t].ab+[0,1,3,5][v||0]);
const moebelAb = t => MOEBEL[t].ab||1;
const stilFrei = (s,t,v,f,alt) => { const l=level(s); return (l>=stilAb(t,v)||!!alt&&v===(alt.v||0))&&(l>=AB.farben[f]||!!alt&&f===(alt.f||0)); };
const mStilFrei = (s,v,f,alt) => { const l=level(s); return (l>=AB.mstile[v]||!!alt&&v===(alt.v||0))&&(l>=AB.farben[f]||!!alt&&f===(alt.f||0)); };
const GESPERRT = 'Das schaltet ihr mit einem höheren Insellevel frei';
// Alles, was genau auf Level l neu ist
function neuAb(l) {
  const n=(o)=>Object.keys(o).filter(k=>o[k].ab===l), i=L=>L.map((a,j)=>a===l?j:-1).filter(j=>j>=0);
  return {bauten:n(BAUTEN),moebel:n(MOEBEL),personal:n(PERSONAL),extras:n(EXTRAS),stile:Object.keys(STILE).flatMap(t=>STILE[t].map((_,v)=>[t,v]).filter(([,v])=>v&&stilAb(t,v)===l)),farben:i(AB.farben),mstile:i(AB.mstile),zstile:i(AB.zstile),waende:i(AB.waende),boeden:i(AB.boeden),muster:i(AB.muster)};
}
// Personal: Lohn je Kopf und Minute, Wirkung w je Kopf; Schulung macht das ganze Team besser
const PERSONAL = {
  reinigung:{name:'Reinigungsteam',  eine:'Reinigungskraft', ab:2,max:8,kosten:250, lohn:5,  w:12,  tut:'Hält Wege und Zimmer sauber',              wirk:x=>'räumt auf für '+Math.round(x/.6)+' Betten'},
  gaertner: {name:'Gärtnerei',       eine:'Gärtner/in',      ab:2,max:4,kosten:300, lohn:5,  w:.07, tut:'Pflegt Palmen, Blumen und Wiesen',          wirk:x=>'Schöne Insel +'+Math.round(x/.9*100)+' %'},
  rezeption:{name:'Rezeption',       eine:'Empfangskraft',   ab:3,max:4,kosten:600, lohn:12, w:.025,tut:'Begrüßt Gäste und füllt freie Betten',      wirk:x=>'Belegung +'+Math.round(x*1000)/10+' %'},
  koch:     {name:'Küche',           eine:'Koch/Köchin',     ab:4,max:4,kosten:900, lohn:16, w:.08, tut:'Kocht für mehr Gäste, die mehr bestellen', wirk:x=>'Plätze und Umsatz beim Essen +'+Math.round(x*100)+' %'},
  rettung:  {name:'Rettungsschwimmer',eine:'Rettungsschwimmer/in',ab:4,max:6,kosten:700,lohn:9,w:20,tut:'Passt an Strand und Pool auf',             wirk:x=>'Sicherheit für '+Math.round(x)+' Betten'},
  animation:{name:'Animation',       eine:'Animateur/in',    ab:5,max:4,kosten:1200,lohn:16, w:.06, tut:'Bringt Spiel und Sport für alle',            wirk:x=>'Freizeit +'+Math.round(x/1.1*100)+' %'},
  technik:  {name:'Haustechnik',     eine:'Techniker/in',    ab:5,max:4,kosten:1500,lohn:14, w:.04, tut:'Wartet Anlagen und spart Energie',          wirk:x=>'Stromverbrauch und Technikkosten −'+Math.round(x*100)+' %'},
  leitung:  {name:'Inselleitung',    eine:'Inselmanager/in', ab:7,max:1,kosten:9000,lohn:60, w:1,   tut:'Leert volle Kassen rechtzeitig',            wirk:x=>'Kassen fassen '+(1+x).toLocaleString('de-DE')+' statt 1 Stunde'}
};
for (const r in PERSONAL) { PERSONAL[r].lohn*=8; PERSONAL[r].kosten=rund2(PERSONAL[r].kosten*8); }   // Löhne nach Schwierigkeit
const SCHULUNG_MAX = 3;
// Extras: einmal kaufen, wirken dauerhaft
const EXTRAS = {
  wlan:     {name:'WLAN auf der ganzen Insel', ab:3,kosten:2500, text:'Zimmer wirken moderner: Komfort +6 %'},
  fruehstueck:{name:'Frühstück ans Bett',      ab:4,kosten:5000, text:'Gäste zahlen 4 % mehr für ihr Zimmer'},
  shuttle:  {name:'Shuttle vom Fähranleger',   ab:5,kosten:9000, text:'Belegung der Betten +3 %'},
  musik:    {name:'Livemusik am Abend',        ab:6,kosten:16000,text:'Freizeit +7 %'},
  spa:      {name:'Massage und Wellness',      ab:7,kosten:30000,text:'Alle Gäste geben 4 % mehr aus'},
  kreuzfahrt:{name:'Kreuzfahrtschiffe legen an',ab:11,kosten:90000,text:'Belegung der Betten +4 %'},
  feuerwerk:{name:'Feuerwerk am Abend',       ab:12,kosten:150000,text:'Alle Gäste geben 5 % mehr aus'},
  bootstour:{name:'Bootstouren um die Insel',ab:13,kosten:75000,plus:.03,text:'Alle Gäste geben 3 % mehr aus'},
  kochschule:{name:'Kochschule für Gäste',ab:15,kosten:150000,plus:.03,text:'Alle Gäste geben 3 % mehr aus'},
  regatta:{name:'Jährliche Segelregatta',ab:16,kosten:225000,plus:.03,text:'Alle Gäste geben 3 % mehr aus'},
  nachtmarkt:{name:'Nachtmarkt am Hafen',ab:17,kosten:300000,plus:.03,text:'Alle Gäste geben 3 % mehr aus'},
  openair:{name:'Freiluftkino',ab:19,kosten:450000,plus:.03,text:'Alle Gäste geben 3 % mehr aus'},
  sternwarte:{name:'Nächte an der Sternwarte',ab:20,kosten:600000,plus:.03,text:'Alle Gäste geben 3 % mehr aus'},
  reitweg:{name:'Ausritte am Strand',ab:21,kosten:750000,plus:.03,text:'Alle Gäste geben 3 % mehr aus'},
  inselradio:{name:'Eigenes Inselradio',ab:23,kosten:1125000,plus:.03,text:'Alle Gäste geben 3 % mehr aus'},
  traumziel:{name:'Auszeichnung „Traumziel des Jahres“',ab:24,kosten:1750000,plus:.03,text:'Alle Gäste geben 3 % mehr aus'}
};
for (const x in EXTRAS) EXTRAS[x].kosten=rund2(EXTRAS[x].kosten*10);
const team = (s,r) => s.team&&s.team[r]||{n:0,st:1};
const kraft = (s,r,q=team(s,r)) => PERSONAL[r].w*q.n*(1+.35*(q.st-1));
const lohn = (r,q) => PERSONAL[r].lohn*q.n*(1+.2*(q.st-1));
const loehne = s => { let l=0; for (const r in s.team||{}) l+=lohn(r,s.team[r]); return l; };
const einstellpreis = (s,r) => Math.round(PERSONAL[r].kosten*Math.pow(1.35,team(s,r).n)/10)*10;
const schulpreis = (s,r) => { const q=team(s,r); return Math.round(PERSONAL[r].kosten*(1.5+q.n*.5)*Math.pow(2,q.st-1)/10)*10; };
const kopfzahl = s => { let n=0; for (const r in s.team||{}) n+=s.team[r].n; return n; };
const hat = (s,x) => s.extra&&s.extra[x]?1:0;
const kasseMin = s => KASSE_MIN*(1+kraft(s,'leitung'));
const LEVEL = [0,500,1800,5000,12000,26000,52000,95000,170000,300000,500000,800000,
  1300000,2100000,3100000,4300000,5800000,7600000,9800000,12400000,15400000,18800000,22800000,27500000];
const ZIELE = [
  {t:'Baut eine zweite Strandhütte', lohn:150, f:s=>anzahl(s,'huette')>=2},
  {t:'Baut eine Eisdiele',           lohn:200, f:s=>anzahl(s,'eis')>=1},
  {t:'Richtet ein Zimmer ein (4 Möbel)', lohn:300, f:s=>alle(s).some(b=>[b,...(b.og||[])].some(H=>H&&H.m&&H.m.filter(m=>!m.s).length>=4))},
  {t:'Baut einen Spielplatz',        lohn:300, f:s=>anzahl(s,'spielplatz')>=1},
  {t:'Baut etwas auf Stufe 2 aus',   lohn:300, f:s=>alle(s).some(b=>b.s>=2)},
  {t:'Lockt die erste Baufirma an',  lohn:400, f:s=>Object.keys(s.firmen||{}).length>=1},
  {t:'Gewinnt neues Bauland aus dem Meer', lohn:1200, f:s=>(s.stat.neuland||0)>=1},
  {t:'Baut ein Ferienhaus',          lohn:500, f:s=>anzahl(s,'haus')>=1},
  {t:'Stellt 12 Dekorationen auf',   lohn:400, f:s=>alle(s).filter(b=>BAUTEN[b.t].kat==='deko'&&!['weg','strasse'].includes(b.t)).length>=12},
  {t:'Erfüllt 5 Gästewünsche',       lohn:600, f:s=>s.stat.wuensche>=5},
  {t:'Hebt 5 Mal Müll auf',          lohn:500, f:s=>(s.stat.muell||0)>=5},
  {t:'Begrüßt 15 Gäste gleichzeitig',lohn:800, f:s=>werte(s).gaeste>=15},
  {t:'Stellt eure erste Hilfe ein',  lohn:600, f:s=>kopfzahl(s)>=1},
  {t:'Baut euer erstes Hotel',       lohn:1500,f:s=>anzahl(s,'hotel')>=1},
  {t:'Baut eine eigene Stromquelle', lohn:1200,f:s=>alle(s).some(b=>BAUTEN[b.t].kw)},
  {t:'Baut ein Wasserwerk',          lohn:1500,f:s=>anzahl(s,'wasserwerk')>=1},
  {t:'Erreicht 3 Sterne',            lohn:1500,f:s=>werte(s).sterne>=3},
  {t:'Macht 75 % der Gäste zufrieden',lohn:2000,f:s=>werte(s).zuf>=.75},
  {t:'Eure Insel misst 10.000 m²',   lohn:4000,f:s=>flaeche(s)>=10000},
  {t:'Bringt ein Gebäude auf Stufe 5',lohn:4000,f:s=>alle(s).some(b=>b.s>=5)},
  {t:'Eröffnet eine Ferienanlage',   lohn:6000,f:s=>anzahl(s,'anlage')>=1},
  {t:'Begrüßt 100 Gäste',            lohn:9000,f:s=>werte(s).gaeste>=100},
  {t:'Beschäftigt 8 Leute',          lohn:7000,f:s=>kopfzahl(s)>=8},
  {t:'Baut das Riesenrad',           lohn:9000,f:s=>anzahl(s,'riesenrad')>=1},
  {t:'Erreicht 4,5 Sterne',          lohn:20000,f:s=>werte(s).sterne>=4.5},
  {t:'Versorgt 100 Gäste ohne Diesel und ohne Engpass',lohn:25000,f:s=>{const w=werte(s);return w.gaeste>=100&&w.netz.strom>=1&&w.netz.wasser>=1&&!anzahl(s,'diesel')}},
  {t:'Reinigt euer Abwasser selbst (Schilfbecken oder Klärwerk)',lohn:3000,f:s=>alle(s).some(b=>BAUTEN[b.t].klaer)},
  {t:'Haltet die Umwelt bei 90 % mit 100 Gästen',lohn:15000,f:s=>{const w=werte(s);return w.gaeste>=100&&w.fak.umwelt>=.9}},
  {t:'Eröffnet den Inselflughafen',  lohn:40000,f:s=>anzahl(s,'flughafen')>=1},
  {t:'Erreicht Insellevel 12',       lohn:80000,f:s=>level(s)>=12},
  {t:'Antwortet auf 5 Beiträge im Gästefeed', lohn:500,f:s=>(s.stat.antworten||0)>=5},
  {t:'Gebt einem Gebäude einen eigenen Namen', lohn:300,f:s=>alle(s).some(b=>b.n)},
  {t:'Baut 3 Mal gemeinsam aus (Minispiel)', lohn:3000,f:s=>(s.stat.spiele||0)>=3},
  {t:'Bringt eine Unterkunft auf Stufe 8', lohn:20000,f:s=>alle(s).some(b=>b.s>=8)},
  {t:'Gestaltet einen Anbau mit 8 Teilen', lohn:15000,f:s=>alle(s).some(b=>b.a&&b.a.m.length>=8)},
  {t:'Stellt 200 Stück Baumaterial her', lohn:6000, f:s=>(s.stat.her||0)>=200},
  {t:'Pflanzt 15 Bäume neu',         lohn:5000, f:s=>(s.stat.gepflanzt||0)>=15},
  {t:'Liefert 10 Fähraufträge',      lohn:15000,f:s=>(s.stat.fracht||0)>=10},
  {t:'Bringt ein Hotel auf Stufe 6', lohn:30000,f:s=>alle(s).some(b=>b.t==='hotel'&&b.s>=6)},
  {t:'Baut euer Lagerhaus voll aus', lohn:30000,f:s=>alle(s).some(b=>b.t==='lagerhaus'&&b.s>=5)},
  {t:'Stellt 1.500 Stück Baumaterial her', lohn:60000, f:s=>(s.stat.her||0)>=1500},
  {t:'Baut das Palmenhaus',          lohn:120000,f:s=>anzahl(s,'palmenhaus')>=1},
  {t:'Begrüßt 300 Gäste',            lohn:150000,f:s=>werte(s).gaeste>=300},
  {t:'Liefert 75 Fähraufträge',      lohn:200000,f:s=>(s.stat.fracht||0)>=75},
  {t:'Baut das Großaquarium',        lohn:300000,f:s=>anzahl(s,'aquarium')>=1},
  {t:'Bringt drei Ferienanlagen auf Stufe 8', lohn:500000,f:s=>alle(s).filter(b=>b.t==='anlage'&&b.s>=8).length>=3},
  {t:'Stellt 10.000 Stück Baumaterial her', lohn:600000, f:s=>(s.stat.her||0)>=10000},
  {t:'Baut den Himmelsturm',         lohn:900000,f:s=>anzahl(s,'himmelsturm')>=1},
  {t:'Bringt den Himmelsturm auf Stufe 5', lohn:2500000,f:s=>alle(s).some(b=>b.t==='himmelsturm'&&b.s>=5)},
  {t:'Gewinnt oder spielt 10 Gäste-Duelle', lohn:20000, f:s=>(s.stat.duelle||0)>=10},
  {t:'Baut sechs Gebäude in einer besonderen Bauart', lohn:40000, f:s=>alle(s).filter(b=>b.v&&BAUTEN[b.t].kat!=='deko').length>=6},
  {t:'Spielt 100 Gäste-Duelle', lohn:400000, f:s=>(s.stat.duelle||0)>=100},
  {t:'Baut selbst ein Haus, in dem Gäste wohnen', lohn:1500, f:s=>bkBetten(s)>0}
  ,{t:'Baut eine Sehenswürdigkeit', lohn:2000, f:s=>sehenswert(s).length>=1},
  {t:'Alle Gästehäuser liegen an einem Weg', lohn:2500, f:s=>{const N=wegNetz(s);return alle(s).filter(b=>GAESTE_KAT.includes(BAUTEN[b.t].kat)).every(b=>erreicht(b,N))&&bkGruppen(s).every(g=>bkGruppeErreicht(g,N))}},
  {t:'Baut eine Feuerwache', lohn:6000, f:s=>anzahl(s,'feuerwache')>=1},
  {t:'Bietet 10 verschiedene Freizeitangebote', lohn:20000, f:s=>new Set(alle(s).filter(b=>BAUTEN[b.t].kat==='spass').map(b=>b.t)).size>=10},
  {t:'Besitzt 5 Sehenswürdigkeiten', lohn:60000, f:s=>new Set(sehenswert(s).map(b=>b.t)).size>=5},
  {t:'Haltet Verkehr, Feuerschutz, Gesundheit und Kultur bei 100 % mit 200 Gästen', lohn:150000, f:s=>{const w=werte(s);return wegeAn(s)&&w.gaeste>=200&&['verkehr','brand','gesund','kultur'].every(k=>w.fak[k]>=.999)}},
  {t:'Baut die Achterbahn', lohn:400000, f:s=>anzahl(s,'achterbahn')>=1}
];
const WARE = {eis:'Eis',cocktail:'Cocktail',pizza:'Pizza',handtuch:'Handtuch',spass:'Ein bisschen Spaß'};
const DUELLE = ['Schiffe versenken','Bunte Karten','Vier in einer Reihe','Paare finden'];

const alle = s => Object.values(s.bauten), anzahl = (s,t) => alle(s).filter(b=>b.t===t).length;
const ganz = n => Number.isInteger(n) && Math.abs(n) < 1000;
const stilOk = (t,v,f) => ganz(v)&&v>=0&&v<(STILE[t]||[0]).length&&ganz(f)&&f>=0&&f<(FARBIG(t)?FARBEN.length:1);
const mStilOk = (v,f) => ganz(v)&&v>=0&&v<MSTILE.length&&ganz(f)&&f>=0&&f<FARBEN.length;
const eigen = (o,k) => typeof k==='string' && Object.prototype.hasOwnProperty.call(o,k);
// Grundfläche in Zellen; e = Seitenflügel, a = Garten vor dem Haus
const mass = (t,r,e=0,a=0) => { const b=BAUTEN[t], w=b.w+e, d=b.d+a; return r%2 ? [d,w] : [w,d]; }, massB = b => mass(b.t,b.r,b.e||0,b.a?b.a.n:0);
const parzelle = (x,z) => Math.floor(x/PZ)+','+Math.floor(z/PZ);

// Höchste Stufe eines Gebäudes, 0 = nicht vorhanden
const stufeVon = (s,t) => alle(s).reduce((m,b)=>b.t===t?Math.max(m,b.s):m,0);
// Strandfeld: Sand vor der Küste, ein bis drei Felder vom Land, nicht am Anleger und nicht auf einer Baustelle
function strandfeld(s,x,z,m=stegReihe(s)) {
  const p=parzelle(x,z); if (s.land[p]||(x>=-1&&x<=2&&z>=(m+1)*PZ-1)||stellen(s).some(q=>q.f.includes(p))) return false;
  const X=x+.5, Y=z+.5, a0=Math.floor(x/PZ), b0=Math.floor(z/PZ); let d=9;
  for (let a=a0-1;a<=a0+1;a++) for (let b=b0-1;b<=b0+1;b++) if (s.land[a+','+b]) { const u=Math.max(a*PZ-X,0,X-(a+1)*PZ), v=Math.max(b*PZ-Y,0,Y-(b+1)*PZ); d=Math.min(d,Math.hypot(u,v)+.45*Math.min(u,v)); } // Ecken sind rund, dort beginnt das Wasser früher
  return d>1&&d<=3.55;
}
const flaeche = s => Object.keys(s.land).length*(PZ*ZELLE)**2;
/* ----- Neuland: Fläche ziehen, Firmen anlocken, in drei Schritten zu Bauland machen ----- */
const SCHRITTE = [
  {g:'wasser', name:'Sand aufschütten',      anteil:.45, tut:'Ein Saugbagger spült Sand vom Meeresgrund auf'},
  {g:'erde',   name:'Boden verdichten',      anteil:.2,  tut:'Bagger und Walze machen den Boden fest'},
  {g:'netz',   name:'Leitungen verlegen',    anteil:.25, tut:'Strom, Wasser und Abwasser kommen in die Erde'}
];
const GEWERK = {wasser:'Wasserbau', erde:'Erdbau', netz:'Leitungsbau'};
// ruf = Standortpunkte, ab denen die Firma kommt; tempo und preis wirken auf jeden Auftrag
const FIRMEN = {
  moewe:   {name:'Möwe Wasserbau',     g:'wasser', ruf:10, kosten:150,  tempo:1,   preis:1,   farbe:'#2f78a8'},
  kiesel:  {name:'Kiesel Erdbau',      g:'erde',   ruf:22, kosten:200,  tempo:1,   preis:1,   farbe:'#d08a2c'},
  funke:   {name:'Funke Leitungsbau',  g:'netz',   ruf:30, kosten:250,  tempo:1,   preis:1,   farbe:'#4c9160'},
  nordkap: {name:'Nordkap Nassbagger', g:'wasser', ruf:55, kosten:4000, tempo:2.2, preis:.9,  farbe:'#b4473a'},
  maulwurf:{name:'Maulwurf & Töchter', g:'erde',   ruf:65, kosten:5000, tempo:2.2, preis:.9,  farbe:'#6d5a8c'},
  atlas:   {name:'Atlas Netzbau',      g:'netz',   ruf:75, kosten:6500, tempo:2.2, preis:.85, farbe:'#34495e'}
};
// Was die Insel für Firmen attraktiver macht: einmal kaufen
const ANREIZE = {
  anzeige:   {name:'Anzeigen in Fachzeitungen',    punkte:10, kosten:150,  text:'Baufirmen erfahren von eurer Insel'},
  lager:     {name:'Lagerplatz am Anleger',        punkte:12, kosten:500,  text:'Platz für Maschinen und Baustoffe'},
  unterkunft:{name:'Unterkünfte für Bautrupps',    punkte:16, kosten:2500, text:'Die Leute müssen nicht jeden Tag mit der Fähre fahren'},
  foerderung:{name:'Gründerhilfe für Firmen',      punkte:22, kosten:7000, text:'Ihr helft beim Umzug auf die Insel'}
};
const PLAN_MIN=3, PLAN_MAX=40, STELLEN_MAX=2;
function standort(s,w) { const st=(w||werte(s)).sterne, q=alle(s).filter(b=>b.t==='strasse').length, t={sterne:Math.round(st*6),level:Math.min(20,level(s)*2),strasse:Math.min(10,Math.floor(q/2)),anreiz:0}; for (const k in s.anreiz||{}) t.anreiz+=ANREIZE[k].punkte; return {...t,summe:t.sterne+t.level+t.strasse+t.anreiz}; }
const NACHBARN=[[1,0],[-1,0],[0,1],[0,-1]];
const stegReihe = s => { let m=-99; for (const k in s.land) { const [a,b]=k.split(',').map(Number); if (a===0&&b>m) m=b; } return m; };
// Vor dem Anleger bleibt das Wasser frei: dort liegen Fähre und Firmenponton
const fahrrinne = (s,a,b,m=stegReihe(s)) => b>m&&a>=-3&&a<=2+(b-m)*.25;
const stellen = s => s.stellen||[];
// Kann dieses Landstück geplant werden? plan = schon gezogene Stücke ('a,b')
function planbar(s,plan,a,b,m) { const k=a+','+b; if (!ganz(a)||!ganz(b)||a<-PMAX||a>=PMAX||b<-PMAX||b>=PMAX||s.land[k]||plan.has(k)||fahrrinne(s,a,b,m)||stellen(s).some(q=>q.f.includes(k))) return false; return NACHBARN.some(d=>{ const n=(a+d[0])+','+(b+d[1]); return s.land[n]||plan.has(n); }); }
// Prüft die ganze Fläche und sortiert sie von der Küste nach draußen
function planOrdnen(s,f) { if (!Array.isArray(f)||f.length<PLAN_MIN||f.length>PLAN_MAX||new Set(f).size!==f.length||!f.every(k=>typeof k==='string'&&/^-?\d{1,2},-?\d{1,2}$/.test(k))) return null;
  const rest=new Set(f), da=new Set(), m=stegReihe(s); while (rest.size) { const n=[...rest].filter(k=>{ const [a,b]=k.split(',').map(Number); return planbar(s,da,a,b,m); }); if (!n.length) return null; for (const k of n) { da.add(k); rest.delete(k); } } return [...da]; }
const landpreis = (s,n) => { let k=0, l=Object.keys(s.land).length; for (const q of stellen(s)) l+=q.f.length; for (let i=0;i<n;i++) k+=6500*Math.pow(1.22,Math.max(0,l+i-70)/16); return Math.round(k/100)*100; };
// Strand liegt direkt an der Küste: nur verdichten und Leitungen legen, dafür viel billiger
const strandplan = (s,f) => { const m=stegReihe(s), leer=new Set(); return Array.isArray(f)&&f.length>0&&f.length<=PLAN_MAX&&new Set(f).size===f.length&&f.every(k=>typeof k==='string'&&/^-?\d{1,2},-?\d{1,2}$/.test(k)&&planbar(s,leer,...k.split(',').map(Number),m))?f.slice():null; };
const STRANDTEIL = .4;
const vermessung = p => Math.round(p*.1/10)*10;
const schrittpreis = (q,f) => Math.round(q.p*SCHRITTE[q.ph].anteil*FIRMEN[f].preis/10)*10;
const schrittdauer = (q,f) => Math.round((25+q.f.length*4)*1000/FIRMEN[f].tempo);
const beschaeftigt = (s,f) => stellen(s).some(q=>q.fa===f);
// Welche Stücke man schon sieht: beim Aufschütten wächst das Land von der Küste aus
function sichtLand(s,now) { const aus={}; for (const k in s.land) aus[k]=3; for (const q of stellen(s)) { let n=q.ph>0?q.f.length:q.fa?Math.floor(q.f.length*Math.min(4,Math.floor(5*Math.max(0,Math.min(1,(now-q.von)/(q.bis-q.von)))))/5):0; for (let i=0;i<n;i++) aus[q.f[i]]=Math.min(2,Math.max(1,q.ph)); } return aus; }
// Ungleichmäßige Startform; x = Land, Spalte 8 ist die Mitte (a=0), erste Zeile b=-6
const START = ['....xx........','...xxxx.......','..xxxxxx......','..xxxxxxx.....','.xxxxxxxxx.xx.','.xxxxxxxxxxxx.','xxxxxxxxxxxx..','.xxx.xxxxxx...','..x..xxxxx....','......xxxx....'];
// Alte Spielstände (quadratische 32-m-Grundstücke) in kleine Stücke mit natürlicher Küste umwandeln
const wandle = s => euro(waehrung(wandleAlt(s)));
// Version 21: Eine Münze ist jetzt ein Euro. Alte Inseln bekommen ihr Geld umgerechnet und genug für den nächsten Bau
function euro(s) {
  if (!s||s.v!==4||!s.bauten||!s.stat||s.eur) return s; s.eur=1; delete s.std;
  s.geld=Math.max(Math.round((s.geld||0)*EURO),15000+level(s)*level(s)*5000); s.stat.kosten=Math.round((s.stat.kosten||0)*EURO); for (const b of alle(s)) b.k=(b.k||0)*EURO;
  for (const q of stellen(s)) q.p=Math.round((q.p||0)*500); if (s.fracht) s.fracht=s.fracht.map(q=>({...q,lohn:frachtLohn(q.m)})); return s;
}
// Version 17: Münzen sind knapp und nur noch für Importe da. Alte Inseln behalten genau ihre Kaufkraft und bekommen einen Materialvorrat
function waehrung(s) {
  if (!s||s.v!==4||!s.bauten||!s.stat||s.lager) return s; const kl=n=>Math.round((n||0)*EINKAUF);
  s.lager=lagerVon(s); s.geld=kl(s.geld); for (const b of alle(s)) b.k=(b.k||0)*EINKAUF; if (s.std) s.std.n=kl(s.std.n); for (const q of stellen(s)) q.p=kl(q.p); return s;
}
function wandleAlt(s) {
  if (s&&s.v===3&&s.land&&s.bauten) return wandle4(s);
  if (!s||s.v!==2||!s.land||!s.bauten) return s;
  const alt=Object.keys(s.land), land={}; for (const k of alt) { const [a,b]=k.split(',').map(Number); for (let i=0;i<4;i++) for (let j=0;j<4;j++) land[(a*4+i)+','+(b*4+j)]=1; }
  s.land=land; s.v=3; if (s.ziel>5) s.ziel++; s.stat=s.stat||{}; if (alt.length>4) s.stat.neuland=1;
  const m=stegReihe(s), voll=new Set(); for (const b of alle(s)) { const [w,d]=massB(b); for (let i=0;i<w;i++) for (let j=0;j<d;j++) voll.add(parzelle(b.x+i,b.z+j)); }
  const gitter=(i,j)=>mische(((i+99)*7349+(j+99)*9151)|0), feld=(a,b)=>{ const x=a/3.3,z=b/3.3,i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g); return (gitter(i,j)*(1-u)+gitter(i+1,j)*u)*(1-v)+(gitter(i,j+1)*(1-u)+gitter(i+1,j+1)*u)*v; };
  for (let n=0;n<4;n++) { const neu_=[]; for (const k in land) { const [a,b]=k.split(',').map(Number); for (const d of NACHBARN) { const x=a+d[0],z=b+d[1]; if (!land[x+','+z]&&x>=-PMAX&&x<PMAX&&z>=-PMAX&&z<PMAX&&!fahrrinne(s,x,z,m)&&feld(x,z)>.5+n*.03) neu_.push(x+','+z); } } for (const k of neu_) land[k]=1; }
  for (let n=0;n<2;n++) { const weg=[]; for (const k in land) { const [a,b]=k.split(',').map(Number); if (voll.has(k)||(a>=-3&&a<=3&&b>=m-1)) continue; const o=NACHBARN.map(d=>!land[(a+d[0])+','+(b+d[1])]); if ((o[0]||o[1])&&(o[2]||o[3])&&feld(a,b)<.5) weg.push(k); } for (const k of weg) delete land[k]; }
  return wandle4(s);
}
// Ab Version 4 stehen die Betten wirklich im Haus: selbst eingerichtete Unterkünfte bekommen die fehlenden dazu
function wandle4(s) {
  s.v=4; for (const b of alle(s)) { if (!eigen(GRUND,b.t)||!(b.g||(b.m&&b.m.length))) continue;
    if (!b.g) { const B=basisPlan(b.t), P=GRUND[b.t], n=(a,q)=>a==null?(q||0):a; b.m=b.m.concat(B.m.map(m=>({...m}))); b.g={w:{...B.w},c:{...B.c}}; b.wand=n(b.wand,P.wand); b.must=n(b.must,P.must); b.boden=n(b.boden,P.boden); }
    if (geschosse(b)>1) b.tr=treppeSuche(innen({...b,tr:0}))||0; bettenFuellen(b); }
  return s;
}

function neu(now, name) {
  const s = {v:4, rev:0, name:name||'Unsere Ferieninsel', geld:30000, eur:1, wege:0, umsatz:0, land:{}, bauten:{}, nr:1, zeit:now, start:now, ziel:0, wunsch:null, wnr:1, stat:{wuensche:0,kosten:0}, lager:{bretter:24,axt:12,saege:12,schaufel:12,spitzhacke:12}};
  START.forEach((q,j)=>[...q].forEach((c,i)=>{ if (c==='x') s.land[(i-7)+','+(j-6)]=1; }));
  const setze=(t,x,z,r)=>{ s.bauten['b'+s.nr++]={t,x,z,r:r||0,s:1,k:0,...(BAUTEN[t].raum?{m:[],wand:0,boden:0}:{})}; };
  setze('huette',-6,-4);
  for (let z=14;z>=-2;z-=2) setze('strasse',0,z);
  for (let x=-12;x<12;x+=2) if (x) setze('strasse',x,-2);
  setze('palme',-8,-4); setze('palme',3,1); setze('palme',-2,9); setze('liege',5,17); setze('blumen',-3,-3); setze('laterne',2,6);
  return s;
}
// Werte eines Gebäudes auf seiner Stufe
function kenn(b, stufe) {
  const t=BAUTEN[b.t], q=(stufe||b.s)-1;
  let betten=t.betten?bettenSoll(b.t,q+1):0, kap=t.kap?Math.round(t.kap*(1+.5*q)):0;
  if (!stufe&&(b.g||b.og)) { if (betten) betten=Math.min(betten,bettenDa(b)); else if (kap&&t.kat==='essen') kap+=Math.max(-sitzeStd(b.t),Math.min(Math.round(kap*.2),sitzeDa(b)-sitzeStd(b.t))); }
  return {betten, kap, preis:(t.preis||0)*(1+.18*q), unterhalt:(t.unterhalt||0)*(1+.6*q), kw:Math.round((t.kw||0)*(1+.5*q)), m3:Math.round((t.m3||0)*(1+.5*q)), akku:Math.round((t.akku||0)*(1+.5*q)), rein:Math.round((t.rein||0)*(1+.5*q)), abfall:Math.round((t.abfall||0)*(1+.5*q)), klaer:Math.round((t.klaer||0)*(1+.5*q)), schutz:Math.round((t.schutz||0)*(1+.5*q))};
}
function komfort(b) {
  const n={}; let k=0;
  for (const H of [b,b.a,...(b.og||[])]) for (const m of H&&H.m||[]) { if (m.s) continue; n[m.t]=(n[m.t]||0)+1; k+=MOEBEL[m.t].k/n[m.t]; }
  return Math.min(100, Math.round(k));
}
const mische = n => { n=Math.imul(n^(n>>>15),0x2c1b3c6d); n=Math.imul(n^(n>>>12),0x297a2d39); return ((n^(n>>>15))>>>0)/4294967296; };
// Wetterart zu einem Zeitpunkt; die erste halbe Stunde einer neuen Insel ist immer sonnig
function wetter(s,now) { const n=Math.floor(now/ABSCHNITT); if (now-s.start<1800000) return 'sonnig'; let p=mische((n+Math.floor(s.start/1000))|0)*100; for (const k in WETTER) { p-=WETTER[k].p; if (p<0) return k; } return 'sonnig'; }
const windkraft = v => v<WINDRAD.an||v>=WINDRAD.aus?0:Math.min(1,(v**3-WINDRAD.an**3)/(WINDRAD.voll**3-WINDRAD.an**3));
// Geschlossen oder verändert durch das Wetter
function wetterFaktor(t,wt) {
  const W=WETTER[wt]; if ((t==='riesenrad'||t==='achterbahn')&&W.wind>=RAD_WIND) return 0;
  if (t==='flughafen') return wt==='gewitter'||wt==='sturm'?0:1;
  if (DRAUSSEN.includes(t)) return wt==='gewitter'||wt==='sturm'?0:wt==='regen'?.6:wt==='sonnig'?1.1:1;
  if (t==='restaurant') return wt==='regen'||wt==='gewitter'||wt==='sturm'?1.15:1;
  if (t==='eis'||t==='bar') return wt==='sonnig'?1.15:wt==='wolkig'||wt==='windig'?1:.7;
  return 1;
}
// Müll in kg und Abwasser in m³ am Tag. Müllboot und Sickergrube reichen für den Anfang
const MUELLBOOT=60, GRUBE_M3=8;
function entsorgung(s) {
  let abfall=0, abwasser=0, kannA=MUELLBOOT, kannK=GRUBE_M3, brenn=0; { const n=bkBetten(s); abfall+=n*1.6; abwasser+=n*.27; }
  for (const b of alle(s)) { const k=kenn(b), d=BEDARF[b.t]; abfall+=k.betten*1.6+k.kap*(BAUTEN[b.t].kat==='essen'?.5:.15)+(b.t==='flughafen'?60*(1+.5*(b.s-1)):0); if (d) abwasser+=d[1]*(1+.5*(b.s-1))*.9; kannA+=k.abfall; kannK+=k.klaer; if (b.t==='muellwerk') brenn+=k.abfall; }
  return {abfall,kannA,abwasser,kannK,muellQ:abfall>0?Math.min(1,kannA/abfall):1,klaerQ:abwasser>0?Math.min(1,kannK/abwasser):1,brennt:brenn?Math.min(1,Math.max(.25,(abfall-MUELLBOOT)/brenn)):0};
}
// Was die Umwelt gerade belastet, in Prozentpunkten, und was ihr hilft
function umweltTeile(s,wt) {
  const E=entsorgung(s), N=versorgung(s,wt); let gruen=0; for (const b of alle(s)) if (['palme','baum','blumen'].includes(b.t)) gruen++; else if (b.t==='schilf') gruen+=5;
  const F=stufeVon(s,'flughafen'), W=stufeVon(s,'muellwerk');
  return {muell:45*(1-E.muellQ),abwasser:45*(1-E.klaerQ),diesel:20*N.diesel,flughafen:F?14-F:0,muellwerk:W?6-W*.5:0,gruen:Math.min(12,gruen*.25)};
}
const umweltZiel = (s,wt) => { const t=umweltTeile(s,wt); return Math.max(5,Math.min(100,100-t.muell-t.abwasser-t.diesel-t.flughafen-t.muellwerk+t.gruen)); };
// Strom- und Wasserbilanz bei einer Wetterart
function versorgung(s,wt) {
  const W=WETTER[wt], q={kabel:KABEL_KW,solar:0,wind:0,muell:0,akku:0,diesel:0}, E=entsorgung(s); let kw=0, m3=0, quelle=QUELLE_M3, solar=0, wind=0, akku=0, diesel=0; { const n=bkBetten(s); kw+=n; m3+=n*.3; }
  for (const b of alle(s)) { const k=kenn(b), f=1+.5*(b.s-1), d=BEDARF[b.t]; if (d) { const zu=wetterFaktor(b.t,wt)===0; kw+=d[0]*f*(zu?.2:1); m3+=d[1]*f; }
    if (b.t==='solar') solar+=k.kw; if (b.t==='windrad') wind+=k.kw; if (b.t==='diesel') diesel+=k.kw; if (b.t==='muellwerk') q.muell+=k.kw*E.brennt; akku+=k.akku; if (k.m3) { quelle+=k.m3; } }
  kw*=1-kraft(s,'technik');
  kw+=Math.min(Math.max(0,m3-QUELLE_M3),quelle-QUELLE_M3)*ENTSALZEN_KWH/24;
  q.solar=solar*W.sonne; q.wind=wind*windkraft(W.wind);
  const fehlt=()=>Math.max(0,kw-q.kabel-q.solar-q.wind-q.muell-q.akku-q.diesel);
  if (fehlt()>0&&akku) { const gut=Math.max(solar*1+wind*windkraft(WETTER.sonnig.wind),solar*WETTER.windig.sonne+wind*windkraft(WETTER.windig.wind))+KABEL_KW+q.muell-kw; q.akku=Math.min(akku,fehlt(),Math.max(0,gut)); }
  q.diesel=Math.min(diesel,fehlt()); const da=q.kabel+q.solar+q.wind+q.muell+q.akku+q.diesel;
  return {kw,m3,quelle,da,quellen:q,strom:kw>0?Math.min(1,da/kw):1,wasser:m3>0?Math.min(1,quelle/m3):1,diesel:kw>0?q.diesel/kw:0};
}
// Alle abgeleiteten Zahlen: Gäste, Sterne, Einnahmen je Gebäude
const anStrasse = (b,S) => { const [w,d]=massB(b); for (let i=0;i<w;i++) if (S.has((b.x+i)+','+(b.z-1))||S.has((b.x+i)+','+(b.z+d))) return true; for (let i=0;i<d;i++) if (S.has((b.x-1)+','+(b.z+i))||S.has((b.x+w)+','+(b.z+i))) return true; return false; };
const strassen = s => { const S=new Set(); for (const id in s.bauten) { const b=s.bauten[id]; if (b.t==='strasse') for (const i of [0,1]) for (const j of [0,1]) S.add((b.x+i)+','+(b.z+j)); } return S; };
/* ---------- Version 27: Wege, Nachbarschaft und Dienste ----------
   s.wege = ab diesem Zeitpunkt zählen Wege und die neuen Faktoren; alte Inseln haben drei Tage Zeit */
const WEGE_FRIST = 3*864e5, wegeAn = s => s.wege!==undefined&&s.zeit>=s.wege, GAESTE_KAT = ['schlafen','essen','spass'];
const brauchtWeg = t => GAESTE_KAT.includes(BAUTEN[t].kat)||BAUTEN[t].tab==='dienst';
// Alle Straßen- und Wegfelder, die mit dem Anleger verbunden sind. Reicht keins bis dorthin, zählt das größte Wegenetz
function wegNetz(s) {
  const A=strassen(s); for (const id in s.bauten) { const b=s.bauten[id]; if (b.t==='weg') A.add(b.x+','+b.z); } const da=new Set(), N=new Set(), zs=(stegReihe(s)+1)*PZ-6; let gross=[], reicht=false;
  for (const k0 of [...A].sort()) { if (da.has(k0)) continue; const L=[k0]; da.add(k0); let am=false; for (let i=0;i<L.length;i++) { const [x,z]=L[i].split(',').map(Number); if (Math.abs(x)<=5&&z>=zs) am=true; for (const q of [(x+1)+','+z,(x-1)+','+z,x+','+(z+1),x+','+(z-1)]) if (A.has(q)&&!da.has(q)) { da.add(q); L.push(q); } } if (am) { reicht=true; for (const k of L) N.add(k); } else if (L.length>gross.length) gross=L; }
  if (!reicht) for (const k of gross) N.add(k); return N;
}
const erreicht = (b,N) => anStrasse(b,N);
// Zusammenhängende Häuser aus dem Baukasten: Teile, die sich eine Ecke teilen
const _bg=new WeakMap(), bkEcken = k => { const [o,x,z]=bkOrt(k); return (o==='p'?[[x,z]]:o==='h'?[[x,z],[x+1,z]]:o==='v'?[[x,z],[x,z+1]]:[[x,z],[x+1,z],[x,z+1],[x+1,z+1]]).map(c=>c.join()); };
function bkGruppen(s) {
  if (!s.bk) return []; const c=_bg.get(s.bk); if (c&&c.n===s.bk.n) return c.L; const T=s.bk.t, E=new Map(), L=[], da=new Set(); for (const k in T) for (const q of bkEcken(k)) { if (!E.has(q)) E.set(q,[]); E.get(q).push(k); }
  for (const k0 in T) { if (da.has(k0)) continue; const K=[k0], ge=new Set(); da.add(k0); for (let i=0;i<K.length;i++) for (const q of bkEcken(K[i])) { if (ge.has(q)) continue; ge.add(q); for (const k of E.get(q)) if (!da.has(k)) { da.add(k); K.push(k); } }
    const fuss_=new Set(); for (const k of K) { const [o,x,z,e]=bkOrt(k); if (e) continue; if (o==='h') { fuss_.add(x+','+z); fuss_.add(x+','+(z-1)); } else if (o==='v') { fuss_.add(x+','+z); fuss_.add((x-1)+','+z); } else if (o!=='p') fuss_.add(x+','+z); } L.push({K:new Set(K),fuss:fuss_}); }
  _bg.set(s.bk,{n:s.bk.n,L}); return L;
}
const bkGruppeBei = (s,x,z) => { const E=new Set([[x,z],[x+1,z],[x,z+1],[x+1,z+1]].map(c=>c.join())); for (const g of bkGruppen(s)) for (const k of g.K) if (bkEcken(k).some(q=>E.has(q))) return g; return null; };
const bkGruppeErreicht = (g,N) => { for (const c of g.fuss) { const [x,z]=c.split(',').map(Number); if (N.has(c)||N.has((x+1)+','+z)||N.has((x-1)+','+z)||N.has(x+','+(z+1))||N.has(x+','+(z-1))) return true; } return false; };
// Betten in selbst gebauten Häusern, die an einem Weg liegen
function bkBewohnt(s,N) { const H=bkHaeuser(s); if (!wegeAn(s)||!H.betten) return {betten:bkBetten(s),komfort:H.komfort,ohne:0}; const G=bkGruppen(s), gut=G.map(g=>bkGruppeErreicht(g,N)); let b=0, k=0, ohne=0; for (const r of H.raeume) { if (!r.ok||!r.betten) continue; const c=r.felder[0]+','+r.e, i=G.findIndex(g=>g.K.has('b,'+c)||r.felder.some(f=>g.K.has('b,'+f+','+r.e))); if (i<0||gut[i]) { b+=r.betten; k+=r.betten*r.komfort; } else ohne+=r.betten; } return {betten:Math.min(bkBettenMax(s),b),komfort:b?k/b:0,ohne}; }
// Sehenswertes in der Nähe bringt mehr Einnahmen, höchstens LAGE_MAX Prozent
const LAGE_MAX = 30, abstand = (b,q) => { const [w,d]=massB(b), [a,c]=massB(q); return Math.hypot(Math.max(q.x-b.x-w,b.x-q.x-a,0),Math.max(q.z-b.z-d,b.z-q.z-c,0)); };
const sehenswert = s => alle(s).filter(b=>BAUTEN[b.t].reiz);
const reizVon = b => Math.round(BAUTEN[b.t].reiz*(1+.25*(b.s-1))), lage = (s,b,L=sehenswert(s)) => Math.min(LAGE_MAX,L.reduce((n,q)=>n+(q!==b&&abstand(b,q)<=BAUTEN[q.t].weit?reizVon(q):0),0));
// Verkehr, Feuerschutz, Gesundheit und Kultur: kann = dafür reicht es, soll = so viel wird gebraucht, ab = Insellevel
function dienste(s,betten) {
  const o={verkehr:{kann:14,soll:betten,ab:5},brand:{kann:10,soll:0,ab:5},gesund:{kann:30,soll:betten,ab:4},kultur:{kann:40,soll:betten,ab:7}}, l=level(s), an=wegeAn(s), N=an?wegNetz(s):null;
  for (const b of alle(s)) { const B=BAUTEN[b.t], f=1+.5*(b.s-1); if (b.t==='strasse') o.verkehr.kann+=1.2; if (B.kat!=='deko') o.brand.soll++; if (an&&brauchtWeg(b.t)&&!erreicht(b,N)) continue; if (B.verk) o.verkehr.kann+=B.verk*f; for (const k of ['brand','gesund','kultur']) if (B[k]) o[k].kann+=B[k]*f; }
  o.brand.soll+=bkGruppen(s).length; for (const k in o) { const q=o[k]; q.kann=Math.round(q.kann); q.wert=!an||l<q.ab?1:Math.min(1,q.kann/Math.max(1,q.soll)); } return o;
}
// Sauberkeit in Prozent: nähert sich mit der Zeit dem Wert, den Eimer und Recyclinghof schaffen
function sauberZiel(s,wt) { let last=0, kann=EIGENE_REINIGUNG+kraft(s,'reinigung'); last+=bkBetten(s)*.6; for (const b of alle(s)) { const k=kenn(b); last+=(k.betten||0)*.6; kann+=k.rein; } return Math.max(15,100*Math.min(1,kann/Math.max(1,last))-(wt==='sturm'?20:0)-25*(1-entsorgung(s).muellQ)); }
function sauberkeit(s,now) {
  let v=s.sauber===undefined?100:s.sauber, t=s.zeit; const je={};
  for (let i=0;i<30&&t<now;i++) { const e=Math.min(now,(Math.floor(t/ABSCHNITT)+1)*ABSCHNITT), wt=wetter(s,t), z=je[wt]=je[wt]||sauberZiel(s,wt); v=z+(v-z)*Math.exp(-(e-t)/900000); t=e; }
  return v;
}
// Die Umwelt verändert sich langsam: nach etwa einer halben Stunde ist der größte Teil geschafft
function umwelt(s,now) {
  if (s.umwelt===undefined) return 100;   // ältere Inseln fangen sauber an und haben Zeit zum Umbauen
  let v=s.umwelt, t=s.zeit; const je={};
  for (let i=0;i<30&&t<now;i++) { const e=Math.min(now,(Math.floor(t/ABSCHNITT)+1)*ABSCHNITT), wt=wetter(s,t), z=je[wt]===undefined?je[wt]=umweltZiel(s,wt):je[wt]; v=z+(v-z)*Math.exp(-(e-t)/1500000); t=e; }
  return v;
}
// Lärm: b steht zu nah an einer lauten Anlage
function laut(s,b) { const [w,d]=massB(b); for (const q of alle(s)) { const n=LAERM[q.t]; if (!n) continue; const [a,c]=massB(q), dx=Math.max(q.x-b.x-w,b.x-q.x-a,0), dz=Math.max(q.z-b.z-d,b.z-q.z-c,0); if (Math.hypot(dx,dz)<n) return q.t; } return null; }
// Liegen vermieten: Preis für die Gäste je Minute und wie viele ihn zahlen wollen. 0 = kostenlos
const MIETE = [{name:'Kostenlos',p:0,will:1},{name:'Günstig',p:.5,will:.75},{name:'Normal',p:.8,will:.6},{name:'Teuer',p:1.3,will:.25}], LIEGE_WETTER = {sonnig:1,wolkig:.7,windig:.45,regen:0,gewitter:0,sturm:0}, LIEGE_STIL = [1,1.1,1.35,1.2];
// Deko darf frei gedreht stehen: dw = ganze Grad zusätzlich zur Vierteldrehung r
const dreht = t => BAUTEN[t].kat==='deko'&&t!=='weg'&&t!=='strasse', dwOk = (t,w) => w===undefined||Number.isInteger(w)&&w>=0&&w<90&&(!w||dreht(t));
const mieteVon = b => b.mp===undefined?2:b.mp;
// Wie viel bringt jede Liege? Die schönsten werden zuerst genommen
function liegenMiete(s,gaeste,sterne,wt,um) {
  const L=Object.keys(s.bauten).filter(id=>s.bauten[id].t==='liege'), o={zahl:L.length,miete:0,belegt:0,rate:{}}; if (!L.length) return o; const M=L.filter(id=>mieteVon(s.bauten[id])>0); o.miete=M.length; if (!M.length) return o;
  const schoen=id=>LIEGE_STIL[s.bauten[id].v||0]||1; M.sort((a,b)=>schoen(b)-schoen(a)||a.slice(1)-b.slice(1)); let rest=gaeste*.7*LIEGE_WETTER[wt]*(.5+.5*um); const frei_=L.length-M.length; rest=Math.max(0,rest-frei_*.5);
  for (const id of M) { const P=MIETE[mieteVon(s.bauten[id])], w=Math.min(1,P.will+(mieteVon(s.bauten[id])===3?.11:.04)*sterne), n=Math.min(1,rest)*w; rest-=Math.min(1,rest); o.belegt+=n; o.rate[id]=n*P.p*schoen(id); }
  return o;
}
const LAUNE_WETTER = {sonnig:1,wolkig:.85,windig:.75,regen:.5,gewitter:.35,sturm:.2};
const GEWICHT = {zimmer:3,essen:2,spass:2,natur:1,sauber:2.5,umwelt:2,strom:1.5,wasser:1.5,verkehr:1,brand:.8,gesund:1,kultur:1,sicher:1,ruhe:1.2,preis:1.5,wetter:1};
function werte(s,wt) {
  wt=wt||'wolkig'; const netz=versorgung(s,wt);
  const L=alle(s); let betten=0, still=0, schutz=kraft(s,'rettung'), kf=0, kEss=0, kSpass=0, deko=0; const arten=new Set(), kapT={}; const wAn=wegeAn(s), WN=wegNetz(s), BK=bkBewohnt(s,WN), nBk=BK.betten, kBk=BK.komfort, zuWeg=new Set(); if (wAn) for (const id in s.bauten) { const b=s.bauten[id]; if (brauchtWeg(b.t)&&!erreicht(b,WN)) zuWeg.add(b); } betten+=nBk; still+=nBk; kf+=nBk*(.3+kBk/100*1.3);
  for (const b of L) { const t=BAUTEN[b.t], k=kenn(b); if (zuWeg.has(b)) continue;
    schutz+=k.schutz; if (k.betten){ betten+=k.betten; if (!laut(s,b)) still+=k.betten; kf+=k.betten*(Math.min(1,(b.s-1)/4)*.8+Math.max(0,b.s-5)*.05+komfort(b)/100*1.2); }
    if (t.kat==='essen') kEss+=k.kap; if (t.kat==='spass'){ kSpass+=k.kap; arten.add(b.t); }
    if (k.kap) kapT[b.t]=(kapT[b.t]||0)+k.kap; if (t.deko) deko+=t.deko; }
  kEss*=1+kraft(s,'koch');
  const teile = {komfort:betten?Math.min(2,kf/betten*(1+.06*hat(s,'wlan'))):0, essen:betten?Math.min(1,kEss/betten/1.2):0, spass:betten?Math.min(1.1,Math.min(1,kSpass/betten/1.3)*.5+Math.min(1,arten.size/5)*.6+(arten.size?kraft(s,'animation')+.077*hat(s,'musik'):0)):0, deko:Math.min(.9,Math.min(1,deko/(12+betten*.6))*.9+(deko?kraft(s,'gaertner'):0))};
  const P=s.preis===undefined?1:s.preis, rein=(s.sauber===undefined?100:s.sauber)/100, um=(s.umwelt===undefined?100:s.umwelt)/100, flug=wetterFaktor('flughafen',wt)*stufeVon(s,'flughafen'), sicher=betten<=10?1:Math.min(1,schutz/betten);
  const sterne=Math.max(0,Math.min(5,teile.komfort+teile.essen+teile.spass+teile.deko-(1-netz.strom)*.8-(1-netz.wasser)*.8-netz.diesel*.3-(1-rein)*.8-(1-um)*.7-(1-sicher)*.3)), auslastung=Math.max(.15,Math.min(1,.3+.7*sterne/5+(P===0?.15-.02*sterne:P===2?-.2+.04*sterne:0)+kraft(s,'rezeption')+.03*hat(s,'shuttle')+.04*hat(s,'kreuzfahrt')+.01*stufeVon(s,'cartstation')+((s.ruf===undefined?50:s.ruf)-50)/1000+(flug?.06+.02*flug:0))), gaeste=Math.round(betten*auslastung);
  const DI=dienste(s,betten), SEH=sehenswert(s), f1=x=>Math.max(0,Math.min(1,x)), fak={verkehr:DI.verkehr.wert,brand:DI.brand.wert,gesund:DI.gesund.wert,kultur:DI.kultur.wert,zimmer:f1(teile.komfort/2),essen:f1(teile.essen),spass:f1(teile.spass/1.1),natur:f1(teile.deko/.9),sauber:rein,umwelt:um,strom:netz.strom,wasser:netz.wasser,sicher,
    ruhe:betten?still/betten*(1-netz.diesel*.3):1, preis:f1([1,.7,.35][P]+(sterne-2.5)*.1), wetter:f1(LAUNE_WETTER[wt]+.2*teile.essen)};
  let zs=0, zg=0; for (const k in GEWICHT) { zs+=fak[k]*GEWICHT[k]; zg+=GEWICHT[k]; } const zuf=zs/zg, laune=(.6+.65*zuf)*PREISE[P].f*(1+.04*hat(s,'spa')+.05*hat(s,'feuerwerk')+Object.keys(EXTRAS).reduce((n,x)=>n+(EXTRAS[x].plus||0)*hat(s,x),0));   // Zufriedene Gäste geben mehr aus
  let ein=0, aus=0, technik=netz.quellen.diesel*1.6, summe=0; const LM=liegenMiete(s,gaeste,sterne,wt,um); const rate={}, ST=strassen(s), knapp=.4+.6*Math.min(netz.strom,netz.wasser);
  for (const id in s.bauten) { const b=s.bauten[id], t=BAUTEN[b.t], k=kenn(b); let e=0;
    if (zuWeg.has(b)) e=0; else if (k.betten) e=k.betten*auslastung*k.preis*(1+komfort(b)/100*.6)*(1+.04*hat(s,'fruehstueck'))*(flug?1.05+.03*flug:1);
    else if (k.kap) { const q=t.kat==='essen'?1+kraft(s,'koch'):1; e=Math.min(k.kap*q, gaeste*k.kap/kapT[b.t])*k.preis*q*(1+komfort(b)/(t.kat==='spass'?400:1000)); }   // selbst eingerichtet: bis 10 % mehr, gute Ausrüstung bis 25 %
    if (b.t==='liege') e=LM.rate[id]||0; if (e&&anStrasse(b,ST)) e*=1.1; if (e&&b.t!=='liege') e*=1+lage(s,b,SEH)/100; if (b.t==='tauchen'||b.t==='pool') e*=.5+.5*um; e*=wetterFaktor(b.t,wt)*(BEDARF[b.t]?knapp:1)*laune;
    ein+=e; if (t.kat==='technik') { technik+=k.unterhalt; rate[id]=0; } else { aus+=k.unterhalt; summe+=rate[id]=Math.max(0,e-k.unterhalt); } }
  if (nBk) { const e=nBk*auslastung*BKPREIS*(1+kBk/100*1.2)*(1+.04*hat(s,'fruehstueck'))*(flug?1.05+.03*flug:1)*knapp*laune, u=nBk*4; ein+=e; aus+=u; summe+=rate.bk=Math.max(0,e-u); }
  technik*=1-kraft(s,'technik'); const lo=loehne(s); technik=(technik+lo)*(1-.04*stufeVon(s,'verwaltung'));
  aus+=technik; if (summe>0) { const f=Math.max(0,1-technik/summe); for (const id in rate) rate[id]*=f; }
  // Je größer die Insel, desto langsamer wachsen die Einnahmen
  { let g=0; for (const id in rate) g+=rate[id]; if (g>BREMSE) { const f=Math.pow(g/BREMSE,-.35); for (const id in rate) rate[id]*=f; if (ein>aus) ein=aus+(ein-aus)*f; } }   // Technik und Löhne tragen alle gemeinsam
  return {betten,gaeste,sterne,teile,auslastung,ein,aus,gewinn:ein-aus,rate,netz,wetter:wt,fak,zuf,preis:P,lohn:lo,liegen:LM,dienste:DI,wege:wAn,ohneWeg:Object.keys(s.bauten).filter(id=>zuWeg.has(s.bauten[id])),bkOhneWeg:BK.ohne,entsorgung:entsorgung(s)};
}
const level = s => { let l=1; while (l<LEVEL.length && s.umsatz>=LEVEL[l]) l++; return l; };
// Inselpunkte für einen Ausbau
const stufenpunkte = b => Math.round(BAUTEN[b.t].punkte*.65*Math.pow(1.5,b.s-1)/10)*10;
const maxStufe = b => BAUTEN[b.t].max||(BAUTEN[b.t].kat==='schlafen'||b.t==='zuhause'?MAXHAUS:MAXSTUFE);
const moebelpreis = (b,t) => Math.max(1,Math.round(MOEBEL[t].kosten*(b&&BAUTEN[b.t].mf||1)*50));
/* ---------- Innenräume ---------- */
// Geschosse, Anbauten und Betten hängen an der Stufe. e = Seitenflügel in Zellen (je 3 m mehr Innenraum)
const GESCHOSSE = {huette:s=>s>=3?2:1, haus:s=>s>=6?3:s>=2?2:1, hotel:s=>Math.min(6,1+s), anlage:s=>1+Math.min(3,Math.ceil(s/2)), zuhause:s=>s>=5?3:s>=2?2:1, restaurant:s=>s>=3?2:1, tauchen:s=>s>=3?2:1, verwaltung:s=>s>=3?2:1, klinik:s=>s>=3?2:1};
const geschosse = b => GESCHOSSE[b.t]?GESCHOSSE[b.t](b.s):1;
const GERLAUBT = {huette:'wbk',haus:'wbk',hotel:'wbkg',anlage:'wbkg',zuhause:'wbko',eis:'gbk',bar:'gbk',restaurant:'gbk',tauchen:'ab',verwaltung:'obk',cartstation:'tbo',klinik:'pbo',rettung:'pba',wasserwerk:'tbo',klaerwerk:'tbo',muellwerk:'tbok',recycling:'tbok',saegewerk:'tbok',glashuette:'tbok',ziegelei:'tbok',steinmetz:'tbok',tischlerei:'tbok',schmelze:'tbok',weberei:'tbok',toepferei:'tbok',farbmuehle:'tbok',elektro:'tbok',lagerhaus:'tbok',werkstatt:'tbok',flughafen:'ogbk',cafe:'gbk',strandclub:'gbk',markthalle:'gbk',museum:'obga',bibliothek:'obw',inselwache:'obk',apotheke:'pbo',krankenhaus:'pbow',feuerwache:'tbok',bowling:'gab',kino:'gbo',saftpresse:'tbok',seilerei:'tbok',zementwerk:'tbok',lampenwerk:'tbok'};
// Passt dieses Möbel zu diesem Gebäude? Eine Tauchschule bekommt Ausrüstung, ein Hotel Betten
const passt = (b,t,et) => { const g=MOEBEL[t].g; if (!b) return g!=='x'; return et===-1?g.includes('x'):g==='*'||[...GERLAUBT[b.t]||''].some(c=>g.includes(c)); };
const GBODEN = ['Rasen','Holzdeck','Pflaster','Sand','Kies'];
const cm = n => Number.isFinite(n)&&Math.abs(n)<100&&Math.abs(n*100-Math.round(n*100))<1e-6, r2 = n => Math.round(n*100)/100;
const masse = m => { const N=MOEBEL[m.t]; return m.r%2?[N.d,N.w]:[N.w,N.d]; };
// Belegte Fläche in Metern [x0,z0,x1,z1]
function fuss(m) { if (m.w) { const E=ecken(m), X=E.map(c=>c[0]), Y=E.map(c=>c[1]); return [Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]; } const N=MOEBEL[m.t], [a,b,c,d]=N.F||[0,0,N.w,N.d], x=m.x, z=m.z; return m.r===0?[x+a,z+b,x+c,z+d]:m.r===1?[x+b,z+N.w-c,x+d,z+N.w-a]:m.r===2?[x+N.w-c,z+N.d-d,x+N.w-a,z+N.d-b]:[x+N.d-d,z+a,x+N.d-b,z+c]; }
// Ecken eines frei gedrehten Möbels; w = zusätzlicher Winkel in Grad (1 bis 89) zu den Vierteldrehungen in r
function ecken(m) { const N=MOEBEL[m.t], [a,b,c,d]=N.F||[0,0,N.w,N.d], [A,B]=masse(m), cx=m.x+A/2, cz=m.z+B/2, t=(m.r*90+(m.w||0))*Math.PI/180, k=Math.cos(t), s=Math.sin(t); return [[a,b],[c,b],[c,d],[a,d]].map(([x,z])=>{ x-=N.w/2; z-=N.d/2; return [cx+x*k+z*s,cz-x*s+z*k]; }); }
const winkelOk = (t,w) => w===undefined||w===0||(ganz(w)&&w>0&&w<90&&!MOEBEL[t].wand);
const mitW = w => w?{w}:{};
// Überschneiden sich zwei gedrehte Vierecke?
function kreuzt(P,Q,e=.005) { for (const V of [P,Q]) for (let i=0;i<2;i++) { const dx=V[i+1][0]-V[i][0], dz=V[i+1][1]-V[i][1], l=Math.hypot(dx,dz)||1, nx=-dz/l, nz=dx/l, p=P.map(c=>c[0]*nx+c[1]*nz), q=Q.map(c=>c[0]*nx+c[1]*nz); if (Math.max(...p)<Math.min(...q)+e||Math.max(...q)<Math.min(...p)+e) return false; } return true; }
const viereck = R => [[R[0],R[1]],[R[2],R[1]],[R[2],R[3]],[R[0],R[3]]];
const imWeg = (m,R,e=.005) => m.w?trifft(fuss(m),R,e)&&kreuzt(ecken(m),viereck(R),e):trifft(fuss(m),R,e);
const stossen = (m,n) => trifft(fuss(m),fuss(n))&&(!(m.w||n.w)||kreuzt(ecken(m),ecken(n)));
const schicht = t => { const N=MOEBEL[t]; return N.flach?1:N.wand?2:N.dach?3:0; };
const trifft = (A,B,e=.005) => A[0]<B[2]-e&&B[0]<A[2]-e&&A[1]<B[3]-e&&B[1]<A[3]-e;
const treppenRechteck = tr => [tr.x,tr.z,tr.x+3,tr.z+1];
// Antritt unten und Austritt oben als Felder; r 0 steigt nach rechts, 1 nach links
const treppenFelder = tr => ({an:[tr.r?tr.x+3:tr.x-1,tr.z], aus:[tr.r?tr.x-1:tr.x+3,tr.z]});
/* Freie Wände: auf den Zentimeter genau. {o:'h'|'v', p:Lage quer, a:Anfang, b:Ende, g:1 = Glas, t:Anfang der Türöffnung} in Metern */
const FW_MAX = 40, FW_TUER = .96, FW_D = .05;
const fwRecht = (q,d=FW_D) => q.o==='v'?[q.p-d,q.a,q.p+d,q.b]:[q.a,q.p-d,q.b,q.p+d];
const fwOk = (q,W,D) => !!q&&(q.o==='h'||q.o==='v')&&[q.p,q.a,q.b].every(cm)&&q.p>=.1&&q.p<=(q.o==='v'?W:D)-.1&&q.a>=0&&q.b<=(q.o==='v'?D:W)&&q.b-q.a>=.3-1e-6&&(q.g===undefined||q.g===1)&&(q.t===undefined||cm(q.t)&&q.t>=q.a+.04&&q.t+FW_TUER<=q.b-.04);
const fwRein = a => ({o:a.o,p:r2(+a.p),a:r2(+a.a),b:r2(+a.b),...(a.g?{g:1}:{}),...(a.t===undefined||a.t===null?{}:{t:r2(+a.t)})});
const fwStuecke = q => q.t===undefined?[[q.a,q.b]]:[[q.a,q.t],[q.t+FW_TUER,q.b]];
// Für Räume und Wege zählt eine freie Wand wie die nächste Wand im Meterraster
function wandRaster(w,f,W,D) { if (!f||!f.length) return w; const o={...w}; for (const q of f) { const v=q.o==='v', l=Math.max(1,Math.min((v?W:D)-1,Math.round(q.p))); for (let i=Math.floor(q.a);i<q.b;i++) { if (Math.min(q.b,i+1)-Math.max(q.a,i)<.5) continue; const k=v?'v,'+l+','+i:'h,'+i+','+l; if (o[k]===1) continue; o[k]=q.t!==undefined&&Math.floor(q.t+FW_TUER/2)===i?2:o[k]||1; } } return o; }
const rw = q => q.wr||q.w;
// Warum passt die freie Wand hier nicht? null = passt
function fwHindernis(q,n) { const R=fwRecht(n), v=n.o==='v'; if ([q.auf,q.ab].some(T=>T&&trifft(R,treppenRechteck(T)))) return 'Hier ist die Treppe'; if (q.m.some(m=>imWeg(m,fwRecht(n,.045)))) return 'Da stehen Möbel im Weg';
  const neben=(p,a,b)=>Math.abs(p-n.p)<.115&&Math.min(b,n.b)-Math.max(a,n.a)>.05; for (const k in q.w) { const e=kante(q,k); if (e&&e[0]===n.o&&(v?neben(e[1],e[2],e[2]+1):neben(e[2],e[1],e[1]+1))) return 'Hier steht schon eine Wand'; } return (q.f||[]).some(k=>k.o===n.o&&neben(k.p,k.a,k.b))?'Hier steht schon eine Wand':null; }
// Wand an der Rückseite eines Rechtecks (für alles, was an der Wand hängt oder steht)
function wandHinter(q,R,r,nah=.16,auch) {
  const quer=r%2===0, k=r===0?R[1]:r===1?R[0]:r===2?R[3]:R[2], l=Math.round(k), A0=quer?R[0]:R[1], A1=quer?R[2]:R[3];
  for (const f of q.f||[]) if ((f.o==='h')===quer&&!f.g&&(r<2?k-f.p:f.p-k)>=.03&&Math.abs(k-f.p)<=nah&&fwStuecke(f).some(s=>s[0]<=A0+.01&&s[1]>=A1-.01)) return f.p;
  if (Math.abs(k-l)>nah) return null;
  const max=quer?q.D:q.W, a=quer?R[0]:R[1], c=quer?R[2]:R[3]; if (l<0||l>max) return null;
  if (l>0&&l<max) for (let i=Math.floor(a+.01);i<c-.01;i++) { const w=q.w[quer?'h,'+i+','+l:'v,'+l+','+i]; if (w!==1&&!(auch&&w===3)) return null; }
  if (r===2&&l===q.D&&q.tuer>=0&&a<q.tuer+1&&c>q.tuer) return null;   // nicht vor die Haustür
  return l;
}
function frei(q,t,x,z,r,ohne,w) {
  if (!q||!eigen(MOEBEL,t)||!cm(x)||!cm(z)||![0,1,2,3].includes(r)||!winkelOk(t,w)) return false;
  const M={t,x,z,r,...mitW(w)}, R=fuss(M), s=schicht(t), e=.005; if (R[0]<-e||R[1]<-e||R[2]>q.W+e||R[3]>q.D+e) return false;
  for (let i=Math.floor(R[0]+e)+1;i<R[2]-e;i++) for (let j=Math.floor(R[1]+e);j<R[3]-e;j++) if (q.w['v,'+i+','+j]&&(!w||imWeg(M,[i-.03,j,i+.03,j+1]))) return false;   // nicht quer durch eine Wand
  for (let j=Math.floor(R[1]+e)+1;j<R[3]-e;j++) for (let i=Math.floor(R[0]+e);i<R[2]-e;i++) if (q.w['h,'+i+','+j]&&(!w||imWeg(M,[i,j-.03,i+1,j+.03]))) return false;
  if (q.f&&q.f.some(k=>imWeg(M,fwRecht(k,.045)))) return false; if (q.sperr&&q.sperr.some(T=>trifft(R,T))) return false;
  if (s===2&&wandHinter(q,R,r)===null) return false;
  if (s!==2) for (const T of [q.auf,q.ab]) if (T&&imWeg(M,treppenRechteck(T))) return false;
  if (!s) { const F=(q.auf?[treppenFelder(q.auf).an]:[]).concat(q.ab?[treppenFelder(q.ab).aus]:[]); if (F.some(c=>imWeg(M,[c[0]+.1,c[1]+.1,c[0]+.9,c[1]+.9]))) return false; }
  return !q.m.some((m,i)=>i!==ohne&&schicht(m.t)===s&&stossen(M,m));
}
const moebelFrei = (b,t,x,z,r,ohne,et=0,w) => frei(innen(b,et),t,x,z,r,ohne,w);
// Türen und Wege, die beim automatischen Einrichten frei bleiben
function tuerFelder(q) { const L=[], G=rw(q); for (const k in G) if (G[k]===2) { const [o,x,z]=[k[0],...k.slice(2).split(',').map(Number)]; L.push([x,z],o==='h'?[x,z-1]:[x-1,z]); } if (q.tuer>=0) L.push([q.tuer,q.D-1]); if (q.auf) L.push(treppenFelder(q.auf).an); if (q.ab) L.push(treppenFelder(q.ab).aus); return L; }
// Bleibt der Raum begehbar? Halbe Meter als Raster; alle Türfelder müssen verbunden bleiben
function begehbar(q,L,neu) {
  const da=new Set(L.map(c=>c.join())), H=q.m.concat(neu).filter(m=>!schicht(m.t)).map(fuss).concat([q.auf,q.ab].filter(Boolean).map(treppenRechteck)), f=new Set();
  for (const [x,z] of L) for (let i=0;i<2;i++) for (let j=0;j<2;j++) { const u=x+.25+i*.5, v=z+.25+j*.5; if (!H.some(R=>u>R[0]-.13&&u<R[2]+.13&&v>R[1]-.13&&v<R[3]+.13)) f.add((x*2+i)+','+(z*2+j)); }
  const T=tuerFelder(q).filter(c=>da.has(c.join())), start=T.length?[T[0][0]*2,T[0][1]*2]:null; if (!f.size) return false; if (!start) return true;
  let s0=null; for (let i=0;i<2&&!s0;i++) for (let j=0;j<2;j++) if (f.has((start[0]+i)+','+(start[1]+j))) { s0=[start[0]+i,start[1]+j]; break; } if (!s0) return false;
  const g=new Set([s0.join()]), S=[s0]; for (let n=0;n<S.length;n++) { const [a,b]=S[n]; for (const [c,d] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]) { const k=c+','+d; if (!f.has(k)||g.has(k)) continue;
    const o=c!==a?'v':'h', p=o==='v'?Math.max(a,c):Math.max(b,d); if (p%2===0&&rw(q)[o==='v'?'v,'+p/2+','+(b>>1):'h,'+(a>>1)+','+p/2]===1) continue; g.add(k); S.push([c,d]); } }
  return g.size>=f.size*.72&&T.every(c=>[[0,0],[1,0],[0,1],[1,1]].some(d=>g.has((c[0]*2+d[0])+','+(c[1]*2+d[1]))));
}
// Alle Räume eines Geschosses als Felderlisten
function raeume(q) { const da=new Set(), A=[]; for (let z=0;z<q.D;z++) for (let x=0;x<q.W;x++) if (!da.has(x+','+z)) { const L=raumVon(q,x,z); L.forEach(c=>da.add(c.join())); A.push(L); } return A; }
/* Platz für ein Möbel in einem Raum suchen. art: 'w' mit dem Rücken zur Wand, 'm' frei im Raum, 'g' gegenüber vom Anker, 'v' vor dem Anker. Gleiche Eingaben ergeben immer denselben Platz */
function platzSuche(q,L,t,art='w',anker=null) {
  const N=MOEBEL[t], F=N.F||[0,0,N.w,N.d], da=new Set(L.map(c=>c.join())), T=tuerFelder(q).filter(c=>da.has(c.join())), K=[], s=schicht(t), mi=L.reduce((a,c)=>[a[0]+c[0]+.5,a[1]+c[1]+.5],[0,0]).map(v=>v/L.length), A=anker&&fuss(anker), am=A&&[(A[0]+A[2])/2,(A[1]+A[3])/2], ri=[[0,1],[1,0],[0,-1],[-1,0]];
  const drin=R=>{ for (let i=Math.floor(R[0]+.01);i<R[2]-.01;i++) for (let j=Math.floor(R[1]+.01);j<R[3]-.01;j++) if (!da.has(i+','+j)) return false; return true; };
  const pruef=(x,z,r)=>{ x=r2(x); z=r2(z); const R=fuss({t,x,z,r}); if (!drin(R)) return; if (!s&&T.some(c=>trifft(R,[c[0]+.04,c[1]+.04,c[0]+.96,c[1]+.96]))) return; if (!frei(q,t,x,z,r)) return;
    const m=[(R[0]+R[2])/2,(R[1]+R[3])/2], tw=T.length?Math.min(...T.map(c=>Math.hypot(c[0]+.5-m[0],c[1]+.5-m[1]))):3; let p;
    if (art==='m') p=Math.hypot(m[0]-mi[0],m[1]-mi[1])+(r?.01:0);
    else if (A&&art==='g') { if (r!==(anker.r+2)%4) return; const d=ri[anker.r], u=m[0]-am[0], v=m[1]-am[1], vor=u*d[0]+v*d[1]; if (vor<.8) return; p=Math.abs(u*d[1]-v*d[0])*2+Math.abs(vor-2.8); }
    else if (A&&art==='v') { const d=ri[anker.r], h=(N.d+(A[2]-A[0])*Math.abs(d[0])+(A[3]-A[1])*Math.abs(d[1]))/2, soll=[am[0]+d[0]*(s===1?.75:h+.35),am[1]+d[1]*(s===1?.75:h+.35)]; if (r!==anker.r%2) return; p=Math.hypot(m[0]-soll[0],m[1]-soll[1]); if (p>1.2) return; }
    else if (A) { p=Math.hypot(m[0]-am[0],m[1]-am[1])+(r===anker.r?0:1.5); if (N.wand) p=Math.abs((m[0]-am[0])*ri[anker.r][1]-(m[1]-am[1])*ri[anker.r][0])+(r===anker.r?0:3)+Math.abs((m[0]-am[0])*ri[anker.r][0]+(m[1]-am[1])*ri[anker.r][1])*.2; }
    else { const w=r%2?[m[1],R[1],R[3]]:[m[0],R[0],R[2]]; let ecke=9; for (const g of [w[1],w[2]]) ecke=Math.min(ecke,Math.abs(g-Math.round(g))); p=-Math.min(tw,4)+(N.B?0:ecke*1.5)+(N.wand?-.2:0); }
    K.push([p,x,z,r]); };
  const [bx,bz,cx,cz]=[Math.min(...L.map(c=>c[0])),Math.min(...L.map(c=>c[1])),Math.max(...L.map(c=>c[0]))+1,Math.max(...L.map(c=>c[1]))+1];
  if (art==='m'||art==='v') { for (const r of [0,1]) for (let x=bx;x<cx;x+=.5) for (let z=bz;z<cz;z+=.5) { const [w,d]=r?[N.d,N.w]:[N.w,N.d]; pruef(x+.5*((w*2)%1?.25:0),z+.5*((d*2)%1?.25:0),r); } }
  else for (let r=0;r<4;r++) for (const [i,j] of L) {
    const R0=fuss({t,x:0,z:0,r}), W=R0[2]-R0[0], D=R0[3]-R0[1], lu=q.luft||0, luft=(N.wand?.065:.075)+lu, l2=.075+lu, nach=[...(r%2?[j+l2,j+1-D-l2,j+.5-D/2]:[i+l2,i+1-W-l2,i+.5-W/2])];
    for (const n of nach) { const ziel=r===0?[n,j+luft]:r===1?[i+luft,n]:r===2?[n,j+1-luft-D]:[i+1-luft-W,n], R=[ziel[0],ziel[1],ziel[0]+W,ziel[1]+D]; if (wandHinter(q,R,r,.16,!N.wand)===null) continue; pruef(ziel[0]-R0[0],ziel[1]-R0[1],r); } }
  K.sort((a,b)=>a[0]-b[0]||a[3]-b[3]||a[2]-b[2]||a[1]-b[1]);
  for (const [,x,z,r] of K.slice(0,s?1:14)) if (s||begehbar(q,L,[{t,x,z,r}])) return {t,x,z,r};
  return null;
}
// Eine Treppe braucht drei freie Felder in einer Reihe, davor den Antritt und daneben einen Gang
function treppeSuche(q) {
  let best=null, bp=1e9; const T=new Set(tuerFelder({...q,auf:null,ab:null}).map(c=>c.join())), H=q.m.filter(m=>!schicht(m.t)).map(fuss);
  for (let z=0;z<q.D;z++) for (let x=0;x<=q.W-3;x++) for (const r of [0,1]) {
    const tr={x,z,r}, F=treppenFelder(tr), R=treppenRechteck(tr); if (F.an[0]<0||F.an[0]>=q.W||F.aus[0]<0||F.aus[0]>=q.W||T.has(x+','+z)||T.has((x+1)+','+z)||T.has((x+2)+','+z)) continue;
    if (q.w['v,'+(x+1)+','+z]||q.w['v,'+(x+2)+','+z]||q.w['v,'+(r?x+3:x)+','+z]||H.some(h=>trifft(h,R)||trifft(h,[F.an[0],F.an[1],F.an[0]+1,F.an[1]+1]))) continue;
    const wand=n=>[0,1,2].every(i=>n===0||n===q.D||q.w['h,'+(x+i)+','+n]), L=raumVon(q,x,z); if (!begehbar({...q,auf:tr,ab:null},L,[])) continue;
    const p=Math.abs(z+.5-q.D*.42)*.35+(wand(z)||wand(z+1)?0:1.4)+(z===0||z===q.D-1?.3:0)+Math.abs(x+1.5-q.W/2)*.04+(L.length<12?2:0); if (p<bp) { bp=p; best=tr; } }
  return best;
}
// Neuer Seitenflügel: Trennwand mit Tür zum bisherigen Haus
function fluegelWand(w,m,W0,D,sperr) { const H=m.filter(x=>!schicht(x.t)).map(fuss).concat(sperr||[]); let t=-1; for (const z of Array.from({length:D},(_,i)=>i).sort((a,b)=>Math.abs(a+.5-D/2)-Math.abs(b+.5-D/2)||a-b)) { if (H.some(R=>trifft(R,[W0-1,z,W0+1,z+1]))) continue; t=z; break; } for (let z=0;z<D;z++) w['v,'+W0+','+z]=z===t?2:1; if (t<0) delete w['v,'+W0+','+(D-1)]; }
const BASIS_BETTEN = {huette:2,haus:4,hotel:4,anlage:4}, FLUEGEL = {anlage:5};
const bettenSoll = (t,s) => Math.round(BAUTEN[t].betten*(1+.5*(s-1))), bettenInnen = (t,s) => Math.round(bettenSoll(t,s)/(FLUEGEL[t]||1));
// Wie viele Betten der Standardplan auf einem Geschoss hat
function bettenAnteil(t,s,et) { if (!BAUTEN[t].betten) return 0; const n=bettenInnen(t,s), F=geschosse({t,s}); if (F<2) return et?0:n; const g=Math.min(n,BASIS_BETTEN[t]), o=n-g, k=Math.floor(o/(F-1)), rest=o-k*(F-1); return et?k+(et<=rest?1:0):g; }
const bettenIn = m => m.reduce((n,q)=>n+(MOEBEL[q.t].B||0),0), sitzeIn = m => m.reduce((n,q)=>n+(MOEBEL[q.t].S||0),0);
// n Betten auf die Schlafräume verteilen
function bettenStellen(q,n) {
  const neu=[], p={...q,m:q.m.slice()}, R=raeume(p).filter(L=>L.length>=6&&!['Bad','Küche','Wellnessraum'].includes(raumName(p,L))&&true), zahl=new Map(R.map(L=>[L,0]));
  const flur=L=>L.some(c=>c[0]===q.tuer&&c[1]===q.D-1)||tuerFelder(q).filter(c=>L.some(l=>l[0]===c[0]&&l[1]===c[1])).length>3;
  while (n>0&&R.length) { R.sort((a,b)=>(flur(a)?1:0)-(flur(b)?1:0)||zahl.get(a)-zahl.get(b)||a[0][1]-b[0][1]||a[0][0]-b[0][0]); let g=null;
    for (const L of R) { for (const t of n>1?(L.length>=12||q.D>8?['doppel','etage','bett']:['etage','doppel','bett']):['bett','kinder']) { g=platzSuche(p,L,t); if (g) break; } if (g) { zahl.set(L,zahl.get(L)+1); break; } }
    if (!g) break; g={...g,v:0,f:0,s:1}; p.m.push(g); neu.push(g); n-=MOEBEL[g.t].B; }
  return neu;
}
const _grund={}, felderStil=(P,c)=>{ for (const [x,z,b,d,st] of P.r) for (let i=0;i<b;i++) for (let j=0;j<d;j++) c[(x+i)+','+(z+j)]=st; return c; };
// Standardgrundriss vor Stufe, Treppe und Betten
function basisPlan(t) { const k='b'+t; if (_grund[k]) return _grund[k]; const P=GRUND[t], w={};
  for (const [a,b,x,z] of P.l) { if (a===x) for (let i=b;i<z;i++) w['v,'+a+','+i]=1; else for (let i=a;i<x;i++) w['h,'+i+','+b]=1; } for (const q of P.d) w[q]=2;
  return _grund[k]={w,c:felderStil(P,{}),m:P.m.map(([t,x,z,r])=>({t,x,z,r,v:0,f:0,s:1}))}; }
function grundriss(t,e=0,s=1) {
  const k=[t,e,s].join(); if (_grund[k]) return _grund[k]; const P=GRUND[t], B=basisPlan(t), w={...B.w}, W0=P.g[0], D=P.g[1], m=B.m.map(x=>({...x})), q={W:W0,D,tuer:P.tuer,w,c:B.c,m,auf:null,ab:null};
  if (GESCHOSSE[t]) q.auf=treppeSuche(q); const tr=q.auf; if (geschosse({t,s})<2) q.auf=null;
  for (let i=0;i<e;i++) fluegelWand(w,m,W0+3*i,D,i?[]:tr?[treppenRechteck(tr)]:[]); q.W=W0+3*e;
  const n=bettenAnteil(t,s,0)-bettenIn(m); if (n>0) m.push(...bettenStellen(q,n));
  return _grund[k]={w,c:B.c,m,tr};
}
// Obergeschoss: Gang an der Treppe, darüber und darunter Zimmer, dazu ein Bad
function obenPlan(t,e,s,et,tr) {
  const k=['o',t,e,s,et,tr&&[tr.x,tr.z,tr.r]].join(); if (_grund[k]) return _grund[k]; const P=GRUND[t], W=P.g[0]+3*e, D=P.g[1], w={}, c={}, m=[], F=geschosse({t,s}), z0=tr?tr.z:Math.floor(D/2)-1, z1=z0+1<D?z0+1:z0-1, a=Math.min(z0,z1), b=Math.max(z0,z1)+1;
  const q={W,D,tuer:-9,w,c,m,wand:P.wand||0,must:P.must||0,boden:P.boden||0,auf:tr&&et<F-1?tr:null,ab:tr||null}, zimmer=[]; let bad=null;
  for (const [o,u,kante_,gang] of [[0,a,a,a],[b,D,b,b-1]]) { if (u-o<2) continue; for (let x=0;x<W;x++) w['h,'+x+','+kante_]=1; const G=[0]; if (!bad) { const bw=W<9?2:3; G.push(bw); } const da=G[G.length-1], n=Math.max(1,Math.round((W-da)/5)); for (let i=1;i<=n;i++) G.push(da+Math.round((W-da)*i/n));
    for (let i=0;i+1<G.length;i++) { const x0=G[i], x1=G[i+1]; if (x0>0) for (let z=o;z<u;z++) w['v,'+x0+','+z]=1;
      const T=[]; for (let x=x0;x<x1;x++) if (!(tr&&gang===tr.z&&x>=tr.x&&x<tr.x+3)) T.push(x); T.sort((p,r)=>Math.abs(p+.5-(x0+x1)/2)-Math.abs(r+.5-(x0+x1)/2)||p-r);
      if (T.length) w['h,'+T[0]+','+kante_]=2; else w['v,'+(x0>0?x0:x1)+','+(o?u-1:o)]=2;
      const R=[x0,o,x1-x0,u-o]; if (!bad&&!i) { bad=R; for (let x=x0;x<x1;x++) for (let z=o;z<u;z++) c[x+','+z]=103; } else zimmer.push(R); } }
  if (bad) for (const x of ['wc','becken','dusche']) { const g=platzSuche(q,raumVon(q,bad[0],bad[1]),x); if (g) m.push({...g,v:0,f:0,s:1}); }
  const n=bettenAnteil(t,s,et); if (n) m.push(...bettenStellen(q,n));
  return _grund[k]={w,c,m};
}
// Wo die Einrichtung eines Geschosses gespeichert ist: Erdgeschoss im Gebäude, oben in b.og, draußen in b.a
const halter = (b,et) => et===0?b:et===-1?b.a||null:(b.og||[])[et-1]||null;
const treppe = b => geschosse(b)<2?null:b.tr!==undefined?b.tr||null:b.g?null:grundriss(b.t,b.e||0,b.s).tr;
// Innenansicht: Größe, Wände, Raumstile, Möbel. Ohne eigenen Umbau gilt der Standardplan. et = Geschoss, -1 = Außenbereich
function innen(b,et=0) {
  const P=eigen(GRUND,b.t)&&GRUND[b.t]; if (!P) return null; const n=(a,q)=>a==null?(q||0):a, H=halter(b,et), e=b.e||0;
  if (et===-1) return H?{W:(BAUTEN[b.t].w+e)*ZELLE,D:H.n*ZELLE,tuer:-9,w:{},c:{},m:H.m,wand:0,must:0,boden:H.boden||0,auf:null,ab:null,et,garten:1}:null;
  const F=geschosse(b); if (!Number.isInteger(et)||et<0||et>=F) return null; const tr=treppe(b), eig=H&&H.g, G=eig?H.g:et?obenPlan(b.t,e,b.s,et,tr):grundriss(b.t,e,b.s);
  return {W:P.g[0]+3*e,D:P.g[1],tuer:et?-9:P.tuer,w:G.w,c:G.c,m:eig?H.m||[]:et?G.m:(b.m||[]).concat(G.m),wand:n(H&&H.wand,P.wand),must:n(H&&H.must,P.must),boden:n(H&&H.boden,P.boden),auf:et<F-1?tr:null,ab:et?tr:null,et,F,tb:b.tb||0,f:G.f||[],...(G.f&&G.f.length?{wr:wandRaster(G.w,G.f,P.g[0]+3*e,P.g[1])}:{})};
}
// Vor der ersten Änderung den Standard ins Gebäude übernehmen; gibt den Speicherort zurück
function eigenerGrund(b,et=0) {
  const H=halter(b,et); if (et===-1||(H&&H.g)) return H; const q=innen(b,et), g={w:{...q.w},c:{...q.c}}, m=q.m.map(x=>({...x}));
  if (!et) { if (geschosse(b)>1) b.tr=treppe(b)||0; b.m=m; b.g=g; b.wand=q.wand; b.must=q.must; b.boden=q.boden; return b; }
  b.og=b.og||[]; while (b.og.length<et) b.og.push(null); return b.og[et-1]={g,m,wand:q.wand,must:q.must,boden:q.boden};
}
// Betten und Sitzplätze, die wirklich im Haus stehen
const bettenDa = b => { let n=0; for (let i=0;i<geschosse(b);i++) { const H=halter(b,i); n+=H&&H.g?bettenIn(H.m||[]):bettenAnteil(b.t,b.s,i)+(i?0:bettenIn(b.m||[])); } return n*(FLUEGEL[b.t]||1); };
const _sitz={}; const sitzeStd = t => _sitz[t]===undefined?_sitz[t]=sitzeIn(basisPlan(t).m):_sitz[t];
const sitzeDa = b => { let n=0; for (let i=0;i<geschosse(b);i++) { const H=halter(b,i); if (H&&H.g) n+=sitzeIn(H.m||[]); else if (!i) n+=sitzeStd(b.t)+sitzeIn(b.m||[]); } return n; };
// Fehlende Betten nachstellen, z. B. nach dem Ausbau eines selbst eingerichteten Hauses
function bettenFuellen(b) { if (!BAUTEN[b.t].betten) return; let d=bettenInnen(b.t,b.s)-bettenDa(b)/(FLUEGEL[b.t]||1); for (let i=0;i<geschosse(b)&&d>0;i++) { const L=bettenStellen(innen(b,i),d); if (!L.length) continue; eigenerGrund(b,i).m.push(...L); d-=bettenIn(L); } }
const zellStil = (q,x,z) => { const k=x+','+z; return eigen(q.c,k)?q.c[k]:q.wand*100+q.must*10+q.boden; };
const kante = (q,k) => { const p=typeof k==='string'&&/^([hv]),(\d{1,2}),(\d{1,2})$/.exec(k); if (!p) return null; const x=+p[2], z=+p[3]; return p[0]!==p[1]+','+x+','+z?null:p[1]==='h'?(x<q.W&&z>0&&z<q.D?['h',x,z]:null):(z<q.D&&x>0&&x<q.W?['v',x,z]:null); };
// Alle Felder des Raums, zu dem ein Feld gehört. Türen trennen Räume
function raumVon(q,x,z) {
  if (!ganz(x)||!ganz(z)||x<0||z<0||x>=q.W||z>=q.D) return []; const da=new Set([x+','+z]), L=[[x,z]];
  for (let i=0;i<L.length;i++) { const [a,b]=L[i]; for (const [c,d,k] of [[a-1,b,'v,'+a+','+b],[a+1,b,'v,'+(a+1)+','+b],[a,b-1,'h,'+a+','+b],[a,b+1,'h,'+a+','+(b+1)]]) { if (c<0||d<0||c>=q.W||d>=q.D||rw(q)[k]||da.has(c+','+d)) continue; da.add(c+','+d); L.push([c,d]); } }
  return L;
}
const mitteFeld = m => { const R=fuss(m); return Math.floor((R[0]+R[2])/2)+','+Math.floor((R[1]+R[3])/2); };
function raumName(q,L) {
  if (q.garten) return 'Außenbereich'; const da=new Set(L.map(c=>c.join())), n=new Set(q.m.filter(m=>da.has(mitteFeld(m))).map(m=>m.t)), h=(...a)=>a.some(t=>n.has(t)), tr=[q.auf,q.ab].some(t=>t&&da.has(t.x+','+t.z));
  return h('wc','dusche','wanne','doppelwb')?'Bad':h('whirl')?'Wellnessraum':h('untersuch','monitor')?'Behandlungsraum':h('doppel','bett','etage','himmel','kinder')?'Schlafzimmer':h('flaschen','anzuege','surf','kajak','flossen','westen')?'Ausrüstung':h('umkleide','spinde')?'Umkleide':h('schulung')?'Schulungsraum':h('kueche','ofen','insel')?'Küche':h('esstisch','eistheke','steh','hocker')?'Gastraum':h('werkbank','schalt','pumpe')?'Werkstatt':h('konferenz')?'Besprechung':da.has(q.tuer+','+(q.D-1))?(h('theke','sofa')?'Eingangshalle':'Flur'):tr?'Treppenflur':h('schreib','akten')?'Büro':h('sofa','ecksofa','tv','wandtv','kamin','klavier')?'Wohnzimmer':h('regal','schrank')?'Abstellraum':'Raum';
}
const wandpreis = (b,art) => (art===2?5:2)*(BAUTEN[b.t].mf||1);
/* ----- Raum automatisch einrichten: je Raumart eine Wunschliste [Möbel, Platz, Anker] ----- */
const AUTO = {
  Schlafzimmer:{g:'w',L:[['himmel|doppel|bett'],['nacht','w','bett'],['nacht','w','bett'],['schrank'],['kommode'],['teppich','v','bett'],['bild','w','bett'],['vorhang'],['lampe'],['pflanze']]},
  Wohnzimmer:{g:'w',L:[['ecksofa|sofa'],['tv','g','sofa'],['teppich|rundtepp','v','sofa'],['couch','v','sofa'],['regal'],['sessel'],['kamin'],['bildgross|bild','w','sofa'],['lampe'],['pflanze']]},
  Bad:{g:'b',L:[['wc'],['doppelwb|becken'],['dusche'],['wanne'],['handtuch'],['waschm'],['pflanze']]},
  Küche:{g:'k',L:[['kueche'],['kuehl'],['esstisch','m'],['wandregal'],['uhr'],['pflanze']]},
  Gastraum:{g:'g',L:[['theke'],['esstisch','m'],['esstisch','m'],['esstisch','m'],['esstisch','m'],['sitzbank'],['kaffee'],['wein'],['tafel'],['bild'],['pflanze'],['lampe']]},
  Ausrüstung:{g:'a',L:[['flaschen'],['anzuege'],['flossen'],['surf'],['kajak'],['kompressor'],['westen'],['riff'],['werkbank']]},
  Umkleide:{g:'a',L:[['spinde'],['umkleide'],['spinde'],['dusche'],['spiegel'],['handtuch']]},
  Schulungsraum:{g:'a',L:[['schulung','m'],['riff'],['wandtv'],['regal'],['steuerrad'],['fernrohr'],['pflanze']]},
  Büro:{g:'o',L:[['schreib'],['akten'],['regal'],['drucker'],['uhr'],['bild'],['pflanze'],['lampe']]},
  Besprechung:{g:'o',L:[['konferenz','m'],['wandtv'],['kaffee'],['bildgross|bild'],['pflanze'],['pflanze']]},
  Behandlungsraum:{g:'p',L:[['untersuch'],['monitor','w','untersuch'],['medschrank'],['schreib'],['uhr'],['pflanze']]},
  Werkstatt:{g:'t',L:[['werkbank'],['werkzeug'],['schalt'],['pumpe'],['kompressor'],['spinde'],['regal']]}
};
const AUTO_VON = {Eingangshalle:'Wohnzimmer',Essbereich:'Gastraum',Raum:null};
const autoArten = b => Object.keys(AUTO).filter(k=>(b?GERLAUBT[b.t]||'':'wbkgo').includes(AUTO[k].g));
function autoPlan(b,et,x,z,art,lv=99,q0) {
  const q=q0||innen(b,et), leer={neu:[],kosten:0,art}; if (!q||q.garten) return leer; const L=raumVon(q,x,z); if (!L.length) return leer; const da=new Set(L.map(c=>c.join())), name=raumName(q,L);
  if (!art) art=eigen(AUTO,name)?name:AUTO_VON[name]; if (!eigen(AUTO,art||'')||!autoArten(b).includes(art)) return leer;
  const p={...q,m:q.m.slice()}, neu=[], im=()=>p.m.filter(m=>da.has(mitteFeld(m))), zahl={}; let betten=bettenInnen_(b);
  for (const [w,wie,an] of AUTO[art].L) { const S=w.split('|'), k=S.join(); zahl[k]=(zahl[k]||0)+1; if (im().filter(m=>S.includes(m.t)||(MOEBEL[S[0]]&&MOEBEL[S[0]].B&&MOEBEL[m.t].B)).length>=zahl[k]) continue;
    const A=an&&im().find(m=>m.t===an||(an==='bett'&&MOEBEL[m.t].B)||(an==='sofa'&&m.t==='ecksofa')); if (an&&!A) continue; let g=null;
    for (const t of S) { if (!eigen(MOEBEL,t)||moebelAb(t)>lv||!passt(b,t,et)) continue; g=platzSuche(p,L,t,wie||'w',A||null); if (g) break; } if (g) { p.m.push(g); neu.push(g); } }
  return {neu,kosten:neu.reduce((k,m)=>k+moebelpreis(b,m.t),0),art};
}
const bettenInnen_ = b => b&&BAUTEN[b.t].betten?bettenInnen(b.t,b.s):0;
// Fertige Einrichtung für ein ganzes Geschoss: jeder Raum bekommt, was zu ihm passt
function paket(b,lv=99,et=0) {
  const q=innen(b,et), neu=[]; if (!q||q.garten) return {neu,kosten:0}; const p={...q,m:q.m.slice()}, erst=autoArten(b).filter(k=>k!=='Bad')[0];
  for (const L of raeume(q)) { if (L.length<4) continue; const n=raumName(p,L), a=eigen(AUTO,n)?n:AUTO_VON[n]||(n==='Raum'?erst:null); if (!a) continue; const r=autoPlan(b,et,L[0][0],L[0][1],a,lv,p); p.m.push(...r.neu); neu.push(...r.neu); }
  return {neu, kosten:neu.reduce((k,m)=>k+moebelpreis(b,m.t),0)};
}
const moebelZurueck = (s,t) => { const M=MOEBELSTOFF[t]; for (const k in M) if (!STOFFE[k].wz&&M[k]>1) stoffRein(s,k,Math.floor(M[k]/2)); };
// So viele Möbel der Liste, wie Münzen und Material gerade reichen
function soweit(s,b,L,v) { let g=s.geld; const N=[]; for (const m of L) { const k=moebelpreis(b,m.t); if (g<k||bekannt(stoffFehlt(s,moebelMat([...N,m],v)))) continue; g-=k; N.push(m); } return N; }
function belegung(s, ohne) { const m=new Map(); for (const id in s.bauten) { if (id===ohne) continue; const b=s.bauten[id],[w,d]=massB(b); for (let i=0;i<w;i++) for (let j=0;j<d;j++) m.set((b.x+i)+','+(b.z+j),id); } return m; }
function platzFrei(s,t,x,z,r,ohne,bel,e=0,a=0) {
  if (!eigen(BAUTEN,t)||!ganz(x)||!ganz(z)||![0,1,2,3].includes(r)) return false;
  if (t==='strasse'&&(x%2||z%2)) return false;        // festes Raster, damit Straßen immer aneinander passen
  bel=bel||belegung(s,ohne); const [w,d]=mass(t,r,e,a), am=BAUTEN[t].strand, m=am?stegReihe(s):0;
  if (!bkPlatz(s,t,x,z,w,d)) return false;
  for (let i=0;i<w;i++) for (let j=0;j<d;j++) { const k=(x+i)+','+(z+j); if (!(am?strandfeld(s,x+i,z+j,m):s.land[parzelle(x+i,z+j)])||(bel.has(k)&&bel.get(k)!==ohne)) return false; }
  return true;
}
// Grundfläche vergrößern: de Zellen Seitenflügel, da Zellen Garten vorn. Das Haus bleibt stehen; ist daneben kein Platz, rückt es zur anderen Seite
const SEITE = [[1,0],[0,-1],[-1,0],[0,1]], VORN = [[0,1],[1,0],[0,-1],[-1,0]];
function wachse(s,id,de,da) {
  const b=s.bauten[id], e=(b.e||0)+de, a=(b.a?b.a.n:0)+da, S=SEITE[b.r], F=VORN[b.r], n=(v,k)=>v<0?-k:0, x=b.x+n(S[0],de)+n(F[0],da), z=b.z+n(S[1],de)+n(F[1],da), bel=belegung(s,id);
  const L=[[x,z]]; if (de) L.push([x-S[0]*de,z-S[1]*de]); if (da) L.push([x-F[0]*da,z-F[1]*da]); if (de&&da) L.push([x-S[0]*de-F[0]*da,z-S[1]*de-F[1]*da]);
  for (const [X,Y] of L) if (platzFrei(s,b.t,X,Y,b.r,id,bel,e,a)) return {x:X,z:Y,e,a}; return null;
}
// Wächst das Gebäude beim nächsten Ausbau?
const waechst = b => (WUCHS[b.t]||[]).includes(b.s+1)?1:0;
const ANBAU_START = 3, ANBAU_MAX = 6, anbaupreis = b => Math.round(BAUTEN[b.t].kosten*(b.a?.12:.25)/10)*10;

// Kassen bis zum Zeitpunkt now, Wetterabschnitt für Abschnitt (höchstens vier Stunden, dann sind sie voll)
function kassen(s, now) {
  const k={}, je={}; for (const id in s.bauten) k[id]=s.bauten[id].k; if (s.bk) k.bk=s.bk.k; let t=s.zeit;
  for (let i=0;i<25&&t<now;i++) { const e=Math.min(now,(Math.floor(t/ABSCHNITT)+1)*ABSCHNITT), wt=wetter(s,t), r=(je[wt]=je[wt]||werte(s,wt).rate), dt=(e-t)/60000;
    for (const id in k) if (r[id]) k[id]=Math.max(k[id],Math.min(r[id]*kasseMin(s),k[id]+r[id]*dt)); t=e; }
  return k;
}
function abrechnen(s, now) { if (now<=s.zeit) return; const k=kassen(s,now); for (const id in k) if (id==='bk') s.bk.k=k.bk; else s.bauten[id].k=k[id]; { const u=umwelt(s,now); s.sauber=sauberkeit(s,now); s.umwelt=u; } s.zeit=now; if (s.wege===undefined) s.wege=now+WEGE_FRIST;
  const M=s.muell=s.muell||[], soll=Math.min(MUELL_MAX,Math.floor((100-s.sauber)/6)); s.mnr=s.mnr||1; while (M.length<soll) M.push(s.mnr++); while (M.length>soll+3) M.shift(); }
const kasse = (s,id,now) => Math.floor(kassen(s,now)[id]||0);

// Fertige Gebäude: Bausatz und Handwerker kosten Münzen, das Material kommt aus dem Lager
const kaufpreis = t => BAUTEN[t].kosten;
const ausbaupreis = b => BAUTEN[b.t].tab==='werk'?rund2(stufenpunkte(b)*BAUPREIS*.3):rund2(stufenpunkte(b)*BAUPREIS*.5);
const RABATT_MAX = 30, MOEBEL_MAX = 220, NAME_MAX = 20, SCHILDER = [['Dunkelblau','#24465a','#fff4d8'],['Holz','#6d4a2c','#fff1d6'],['Weiß','#f4f1ea','#2b4a5c'],['Koralle','#b9523f','#fff6ea'],['Grün','#33594a','#fdf3d2'],['Schwarz','#22272b','#f0c96a']];
const FEED_ABSTAND = 75000, FEED_MAX = 20, FRIST = 600000, ruf = s => s.ruf===undefined?50:s.ruf, gutscheinpreis = s => 20+level(s)*5;
const FEED_NAMEN = ['Lena','Jonas','Mia','Ben','Emma','Paul','Sofia','Noah','Clara','Luis','Ida','Emil','Marta','Oskar','Yara','Theo','Nele','Can','Ella','Milo'];
for (const L of [FIRMEN,ANREIZE]) for (const k in L) L[k].kosten=rund2(L[k].kosten*20);
for (const z of ZIELE) z.lohn=rund2(z.lohn*10);   // Belohnungen nach Schwierigkeit
const nein = f => ({ok:false,fehler:f}), PUNKT = 4/EURO, KASSENPUNKT = .013;
const ausbauMaterial = (b,rabatt=0) => { const M=material(b.t,b.s+1,b.v); for (const k in M) M[k]=Math.ceil(M[k]*(1-rabatt/100)-1e-9); return M; };
const anbauMaterial = b => { const n=b.a?b.a.n:ANBAU_START; return {bretter:24*n,quader:16*n,parkett:8*n}; };
// Einkauf auf dem Festland: Preis in Euro je Bund, Kiste oder Palette (Werkzeug: je Einsatz)
const IMPORT_MAX = 200, IMPORT_DAUER = 300000, WERT = {stamm:35,sand:20,lehm:20,stein:30,erz:60,axt:5,saege:6,schaufel:4,spitzhacke:6,sichel:4,bretter:60,glas:90,ziegel:75,quader:110,parkett:140,stahl:320,fenster:380,baumwolle:25,bambus:25,bluete:30,latex:45,kupfer:80,marmor:120,stoff:70,flecht:65,keramik:95,farbe:85,polster:160,elektrik:220,messing:240,platten:260,obst:25,kokos:30,saft:75,seil:85,zement:120,leuchte:420};
const importPreis = (s,k) => WERT[k];
const schlaege = n => Math.max(1,Math.ceil(n/SCHLAG));
/* ---------- Lager, Abbau und Werke ---------- */
const lagerMax = s => Infinity;   // unbegrenzt, Sams Wunsch (v22)
// Inseln von früher bekommen einen Vorrat, damit sie gleich weiterbauen können
const lagerVon = s => { if (s.lager) return s.lager; const o={}, l=level(s); for (const k in STOFFE) if (STOFFE[k].ab<=l) o[k]=STOFFE[k].wz?48:Math.min(120,40+l*7); return o; };
const stoffFehlt = (s,M) => { const L=lagerVon(s), o={}; for (const k in M) if ((L[k]||0)<M[k]) o[k]=M[k]-(L[k]||0); return o; };
const stoffText = M => Object.keys(M).map(k=>STOFFE[k].wz?STOFFE[k].name+' für '+M[k]+(M[k]===1?' Einsatz':' Einsätze'):M[k]+' '+(M[k]===1?STOFFE[k].eins:STOFFE[k].name)).join(', ');
const bekannt = M => Object.keys(M).length>0;
function stoffWeg(s,M) { s.lager={...lagerVon(s)}; for (const k in M) s.lager[k]=(s.lager[k]||0)-M[k]; }
function stoffRein(s,k,n) { s.lager={...lagerVon(s)}; const g=Math.max(0,Math.min(n,lagerMax(s)-(s.lager[k]||0))); s.lager[k]=(s.lager[k]||0)+g; return g; }
// Gruben und Forst
const grubeMax = b => 40+20*(b.s-1), grubeTakt = b => 3600000/(GRUBEN[b.t].h*(1+.35*(b.s-1)));
const grubeDa = (b,now) => Math.max(0,Math.min(grubeMax(b),Math.floor((now-(b.z0||now))/grubeTakt(b)+1e-6)));
const forstMenge = b => FELDER[b.t].n+6*(b.s-1), forstReif = (b,now) => b.z0?Math.max(0,Math.min(1,(now-b.z0)/(FELDER[b.t].min*60000))):-1, forstAxt = b => Math.ceil(forstMenge(b)/FELDER[b.t].je), forstSchaufel = b => 2+b.s, istFeld = t => eigen(FELDER,t);
// Werke: Aufträge laufen nacheinander, b.w = [{r,bis}]
const werkPlatz = b => 3+b.s, werkDauer = (b,r) => Math.round(REZEPTE[r].min*60000/(1+.18*(b.s-1))), rezepteVon = t => Object.keys(REZEPTE).filter(r=>REZEPTE[r].werk===t);
const werkFertig = (b,now) => (b.w||[]).filter(q=>q.bis<=now);
/* Wilde Bäume, Büsche, Blumen und Felsen: allein aus dem Ort berechnet. s.natur merkt sich, was gefällt (0) oder neu gepflanzt wurde (Zeit) */
const wh = (x,z,k) => { let q=Math.imul(x*7349+z*9151+k*3571,1274126177); q^=q>>>15; q=Math.imul(q,668265263); q^=q>>>13; return (q>>>0)/4294967296; };
const wr = (x,z) => { const h=(a,b)=>{ const s=Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s); }, i=Math.floor(x), j=Math.floor(z), f=x-i, g=z-j, u=f*f*(3-2*f), v=g*g*(3-2*g); return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v; };
const wildDichte = s => Math.min(1,144/Object.keys(s.land).length);
function wildArt(s,bel,x,z,dicht) {
  const W=bkIndex(s).wild; if (bel.has(x+','+z)||W.has(x+','+z)||!s.land[parzelle(x,z)]) return null; const frei=r=>{ for (let i=-r;i<=r;i++) for (let j=-r;j<=r;j++) { const k=(x+i)+','+(z+j); if (bel.has(k)||W.has(k)) return false; } return true; };
  const n=s.natur&&s.natur[x+','+z]; if (n!==undefined&&n!==-1) return frei(1)?'baum':null;   // gefällt oder gepflanzt: hier bleibt ein Baumplatz
  const w=wr(x*.13+4,z*.13+8), p=wh(x,z,3)/(dicht||wildDichte(s)), hain=w>.6;
  if (p<(hain?.2:.007)&&frei(2)) return 'baum'; if (p<(hain?.34:.014)&&frei(1)) return 'busch'; if (p<(hain?.42:w<.36?.15:.035)) return 'blume'; if (p<(hain?.44:.041)) return n===-1?null:'stein'; return null;
}
// 0 = nur der Stumpf, 1 = ausgewachsen
const baumReif = (s,x,z,now) => { const n=s.natur&&s.natur[x+','+z]; return n===undefined?1:n===0?0:Math.max(.02,Math.min(1,(now-n)/(BAUM_MIN*60000))); };
// Fähraufträge: drei Plätze, jeder Auftrag folgt aus seiner Nummer
const FRACHT_WARTE = 1200000, FRACHT_ORTE = ['Hafenbaustelle','Nachbarinsel','Bootswerft','Fischerdorf','Leuchtturmverein','Inselschule','Seebad','Handelskontor'];
// Etwas weniger als der Einkaufspreis, damit Weiterverkaufen keinen Gewinn bringt
const frachtLohn = m => Object.keys(m).reduce((a,k)=>a+Math.round(m[k]*WERT[k]*.9),0);
function frachtNeu(s,nr,ab) { const l=level(s), h=q=>mische((nr*7919+q*104729+17)|0), K=Object.keys(REZEPTE).filter(k=>STOFFE[k].ab<=l&&!STOFFE[k].wz), m={}, n=l>=4&&h(1)>.45?2:1; for (let i=0;i<n;i++) { const k=K[Math.floor(h(2+i)*K.length)]; m[k]=Math.round((8+Math.min(l,16)*1.6)*(.7+h(5+i)*.7)/(k==='fenster'||k==='stahl'?1.6:1)); }
  return {nr,m,ab,ort:Math.floor(h(9)*FRACHT_ORTE.length),lohn:frachtLohn(m)}; }
const fracht = s => s.fracht||[1,2,3].map(n=>frachtNeu(s,n,0));
// Böden und Wände brauchen Material
const BODENSTOFF = ['bretter','bretter','bretter','keramik','parkett','stoff','keramik','platten','keramik','keramik'], WANDSTOFF = s => level(s)<3?'bretter':'ziegel';
const bodenMaterial = (s,n,boden) => { const k=BODENSTOFF[boden]; return k&&n>0&&STOFFE[k].ab<=level(s)?{[k]:Math.ceil(n/8)}:{}; };
const wandMaterial = (s,n,art) => art===1?{[WANDSTOFF(s)]:Math.ceil(n/2)}:{};
function bodenZahl(q,boden,L) { let n=0; const eins=(x,z)=>{ if (zellStil(q,x,z)%10!==boden) n++; }; if (L) for (const c of L) eins(c[0],c[1]); else for (let x=0;x<q.W;x++) for (let z=0;z<q.D;z++) eins(x,z); return n; }
// Der nächste sinnvolle Schritt in der Baustoffkette, solange er noch nie getan wurde
function tipp(s) {
  const l=level(s), da=t=>anzahl(s,t)>0, st=s.stat;
  for (const [a,ok,t] of [[1,da('werkstatt'),'Baut eine Werkzeugschmiede (Bauen → Werke)'],[1,da('saegewerk'),'Baut ein Sägewerk (Bauen → Werke)'],[1,(st.baum||0)>0||da('forst'),'Tippt auf einen Baum und fällt ihn'],[1,(st.her||0)>0||(st.saegt||0)>0,'Tippt auf das Sägewerk und sägt Bretter'],[2,da('sandgrube'),'Baut eine Sandgrube für Glas'],[2,da('glashuette'),'Baut eine Glashütte'],[2,da('forst'),'Legt einen Forst an, damit Holz nachwächst'],[3,da('lehmgrube'),'Baut eine Lehmgrube für Ziegel'],[3,da('ziegelei'),'Baut eine Ziegelei'],[3,da('lagerhaus'),'Baut ein Lagerhaus'],[2,da('weberei'),'Baut eine Weberei für Stoff und Flechtwerk'],[2,da('baumwollfeld'),'Legt ein Baumwollfeld an'],[2,da('bambushain'),'Pflanzt einen Bambushain'],[3,da('toepferei'),'Baut eine Töpferei für Keramik'],[3,da('faerbergarten'),'Legt einen Färbergarten an'],[3,da('farbmuehle'),'Baut eine Farbmühle'],[4,da('kautschuk'),'Legt eine Kautschukplantage an'],[4,da('steinbruch'),'Eröffnet einen Steinbruch'],[4,da('steinmetz'),'Baut einen Steinmetz'],[4,da('tischlerei'),'Baut eine Tischlerei für Parkett'],[5,da('erzmine'),'Baut eine Erzmine'],[5,da('schmelze'),'Baut ein Stahlwerk'],[5,da('kupfermine'),'Baut eine Kupfermine'],[5,da('elektro'),'Baut eine Metallwerkstatt für Elektrik'],[6,da('marmorbruch'),'Eröffnet einen Marmorbruch'],[3,da('obsthain'),'Legt einen Obsthain an'],[3,da('saftpresse'),'Baut eine Saftmanufaktur'],[4,da('kokoshain'),'Pflanzt einen Kokoshain'],[4,da('seilerei'),'Baut eine Seilerei für Seile'],[6,da('zementwerk'),'Baut ein Zementwerk'],[7,da('lampenwerk'),'Baut ein Lampenwerk']]) if (l>=a&&!ok) return t; return null;
}
/* Eingelagerte Möbel und Bauteile: s.depot = {m:{'Möbel.Stil.Farbe':Anzahl}, t:{Bauteil:Anzahl}}. iw = Zimmerwand (1 m), ig = Glaswand (1 m), sonst Art+Stoff aus dem Baukasten */
const DEPOT_MAX = 400, depotVon = s => s.depot||{m:{},t:{}}, mSchl = m => m.t+'.'+(m.v||0)+'.'+(m.f||0)+(m.s?'.s':''), tSchl = v => (/[0-3]/.test(v[0])?'0':/[4-7]/.test(v[0])?'4':'äëïÿ'.includes(v[0])?'ä':v[0])+v[1];
const mAus = k => { const q=k.split('.'); return {t:q[0],v:+q[1],f:+q[2],...(q[3]?{s:1}:{})}; };
const mSchlOk = k => { const q=k.split('.'); return (q.length===3||q.length===4&&q[3]==='s')&&eigen(MOEBEL,q[0])&&/^\d+$/.test(q[1])&&/^\d+$/.test(q[2])&&mStilOk(+q[1],+q[2]); };
const tSchlOk = k => k==='iw'||k==='ig'||(k.length===2&&eigen(BKART,k[0])&&eigen(BKSTOFF[BKART[k[0]].st],k[1]));
function depotRein(s,art,k,n=1) { const D=s.depot=s.depot||{m:{},t:{}}; D[art][k]=(D[art][k]||0)+n; }
function depotRaus(s,art,k,n=1) { const D=depotVon(s), d=Math.min(n,D[art][k]||0); if (d>0) { D[art][k]-=d; if (!D[art][k]) delete D[art][k]; } return d; }
const depotOk = D => !!D&&['m','t'].every(a=>D[a]&&typeof D[a]==='object'&&Object.keys(D[a]).length<=2000&&Object.keys(D[a]).every(k=>(a==='m'?mSchlOk(k):tSchlOk(k))&&Number.isSafeInteger(D[a][k])&&D[a][k]>0));
// Bilder und Regale, die ihre Wand verloren haben, kommen ins Lager
// Bilder und Regale wandern mit, wenn ihre Wand verschoben wird
function mitWand(L,von,n,ok) { const v=n.o==='v', d=n.p-von.p; for (let i=0;i<L.length;i++) { const m=L[i]; if (!MOEBEL[m.t].wand||(m.r%2===1)!==v) continue; const F=fuss(m), h=m.r===0?F[1]:m.r===1?F[0]:m.r===2?F[3]:F[2], mi=v?(F[1]+F[3])/2:(F[0]+F[2])/2; if (Math.abs(h-von.p)>.16||mi<n.a-.01||mi>n.b+.01) continue; const k={...m,[v?'x':'z']:r2(m[v?'x':'z']+d)}; L[i]=k; if (!ok(k,i)) L[i]=m; } }
function haengtNoch(s,b,et,e) { const H=eigenerGrund(b,et), n=innen(b,et); H.m=H.m.filter(m=>{ if (!MOEBEL[m.t].wand||wandHinter(n,fuss(m),m.r)!==null) return true; depotRein(s,'m',mSchl(m)); e.text='Was an der Wand hing, liegt jetzt im Lager'; return false; }); }
function bkHaengt(s,e) { for (let i=s.bk.m.length-1;i>=0;i--) { const m=s.bk.m[i]; if (!MOEBEL[m.t].wand||bkMoebelOk(s,m,i,null)) continue; depotRein(s,'m',mSchl(m)); s.bk.m.splice(i,1); s.bk.n++; e.text='Was an der Wand hing, liegt jetzt im Lager'; } }
/* ---------- Schritte rückgängig machen ----------
   s.undo = [{id, et, …Unterschiede}]: je Schritt nur, was sich geändert hat */
const UNDO_MAX = 30, UNDO_ZIMMER = ['moebel','moebelStil','moebelWeg','moebelSchieb','wand','fwand','fwandWeg','raum','zimmerstil','autoRaum'], UNDO_BK = ['bk','bkWeg','bkMoebel','bkMoebelWeg','bkMoebelStil','bkMoebelSchieb','bkFrei','bkFreiWeg','bkAuto','bkVersetzen','bkTeilSchieb'];
const unterschied = (a,b,leer) => { const o={}; for (const k in a) if (a[k]!==b[k]) o[k]=a[k]; for (const k in b) if (a[k]===undefined) o[k]=leer; return o; };
function listenUnterschied(a,b) { const A=a.map(q=>JSON.stringify(q)), B=b.map(q=>JSON.stringify(q)); let i=0, j=0; while (i<A.length&&i<B.length&&A[i]===B[i]) i++; while (j<A.length-i&&j<B.length-i&&A[A.length-1-j]===B[B.length-1-j]) j++; return [i,B.length-i-j,a.slice(i,a.length-j).map(q=>({...q}))]; }
function standBild(s,a) {
  const o={geld:s.geld,l:{...lagerVon(s)},dm:{...depotVon(s).m},dt:{...depotVon(s).t}}; if (UNDO_BK.includes(a.a)) { const B=s.bk||{t:{},m:[]}; return {...o,id:'bk',t:{...B.t},m:B.m.map(q=>({...q})),f:(B.f||[]).map(q=>({...q}))}; }
  if (!UNDO_ZIMMER.includes(a.a)||!eigen(s.bauten,a.id)) return null; const b=s.bauten[a.id], et=a.et||0, q=innen(b,et); if (!q) return null; return {...o,id:a.id,et,w:{...q.w},c:{...q.c},m:q.m.map(k=>({...k})),f:(q.f||[]).map(k=>({...k})),x:[q.wand,q.must,q.boden]};
}
function merken(s,v,a) {
  const n=standBild(s,a), u={id:v.id}; if (!n) return; if (v.id!=='bk') { u.et=v.et; u.w=unterschied(v.w,n.w,0); u.c=unterschied(v.c,n.c,-1); if (v.x.join()!==n.x.join()) u.x=v.x; } else u.t=unterschied(v.t,n.t,0);
  u.m=listenUnterschied(v.m,n.m); u.f=listenUnterschied(v.f,n.f); u.g=n.geld-v.geld; for (const k of ['l','dm','dt']) { const o={}; for (const q of new Set([...Object.keys(v[k]),...Object.keys(n[k])])) { const d=(n[k][q]||0)-(v[k][q]||0); if (d) o[q]=d; } u[k]=o; }
  const L=(s.undo||[]).concat(u); while (L.length>UNDO_MAX||(L.length>1&&JSON.stringify(L).length>60000)) L.shift(); s.undo=L;
}
const undoDa = (s,id,et=0) => (s.undo||[]).filter(u=>u.id===id&&(id==='bk'||u.et===et)).length;
const undoWeg = (s,id) => { if (s.undo) { s.undo=s.undo.filter(u=>u.id!==id); if (!s.undo.length) delete s.undo; } };
function zurueckNehmen(s,id,et,now) {
  const L=s.undo||[]; let i=L.length-1; while (i>=0&&!(L[i].id===id&&(id==='bk'||L[i].et===et))) i--; if (i<0) return nein('Es gibt nichts mehr rückgängig zu machen'); const u=L[i], La=lagerVon(s), D=depotVon(s);
  if (s.geld-u.g<0) return nein('Dafür fehlen euch jetzt '+Math.ceil(u.g-s.geld)+' Münzen'); for (const k in u.l) if ((La[k]||0)-u.l[k]<0) return nein('Dafür fehlt euch jetzt '+STOFFE[k].name); for (const [d,g] of [['m',u.dm],['t',u.dt]]) for (const k in g) if ((D[d][k]||0)-g[k]<0) return nein('Ein Teil davon ist nicht mehr im Lager');
  const liste=(A,[a,n,alt])=>{ A.splice(a,n,...alt.map(q=>({...q}))); return A; }; let H=null;
  if (id==='bk') { const B=bkNeu(s), altT={...B.t}, altM=B.m.slice(), altF=(B.f||[]).slice(); for (const k in u.t) if (u.t[k]) B.t[k]=u.t[k]; else delete B.t[k]; liste(B.m,u.m); const f=liste(altF.slice(),u.f); if (f.length) B.f=f; else delete B.f; B.n++; const bel=belegung(s);
    const schlecht=Object.keys(u.t).some(k=>u.t[k]&&bkHindernis(s,k,u.t[k],bel))||B.m.some((m,j)=>j>=u.m[0]&&j<u.m[0]+u.m[2].length&&!bkMoebelOk(s,m,j,bel)); if (schlecht||!bkOk(B)) { B.t=altT; B.m=altM; if (altF.length) B.f=altF; else delete B.f; B.n++; return nein('Da steht inzwischen etwas anderes'); } }
  else { const b=eigen(s.bauten,id)?s.bauten[id]:null; if (!b||!innen(b,et)) return nein('Gebäude nicht gefunden'); H=eigenerGrund(b,et); const alt={m:H.m,g:H.g&&{w:{...H.g.w},c:{...H.g.c},...(H.g.f?{f:H.g.f}:{})},x:[H.wand,H.must,H.boden]}; H.m=liste(H.m.slice(),u.m); if (H.g) { for (const k in u.w) if (u.w[k]) H.g.w[k]=u.w[k]; else delete H.g.w[k]; for (const k in u.c) if (u.c[k]>=0) H.g.c[k]=u.c[k]; else delete H.g.c[k]; const f=liste((H.g.f||[]).slice(),u.f); if (f.length) H.g.f=f; else delete H.g.f; } if (u.x) { if (et===-1) H.boden=u.x[2]; else [H.wand,H.must,H.boden]=u.x; }
    if (!innenOk(b)) { H.m=alt.m; if (alt.g) H.g=alt.g; if (et===-1) H.boden=alt.x[2]; else [H.wand,H.must,H.boden]=alt.x; return nein('Das geht hier nicht mehr'); } }
  abrechnen(s,now); s.geld-=u.g; s.lager={...La}; for (const k in u.l) s.lager[k]=(s.lager[k]||0)-u.l[k]; for (const [d,g] of [['m',u.dm],['t',u.dt]]) for (const k in g) if (g[k]>0) depotRaus(s,d,k,g[k]); else depotRein(s,d,k,-g[k]);
  s.undo=L.filter((q,j)=>j!==i); if (!s.undo.length) delete s.undo; return null;
}
const duellLieb = q => q.id*5%DUELLE.length;
// Einzige Stelle, an der sich der Spielstand ändert
/* ---------- Baukasten: Wände, Fenster, Türen, Böden, Treppen und Dächer frei auf der Insel ----------
   s.bk = {t:{Ort:Teil}, m:[Möbel], k:Kasse, n:Zähler, p:schon gutgeschriebener Wert}
   Orte: h,x,z,e = Kante am Nordrand des Feldes · v,x,z,e = Kante am Westrand · b Boden · d Dach · t Treppe · p Säule an der Feldecke (x,z in Feldern, e = Geschoss)
   Teil: drei Zeichen Art, Stoff, Farbe */
const BKH = 2.9, BK_MAX = 1500, BK_MOEBEL = 400, BK_STAPEL = 240;
const BKSTOFF = {
  wand:{h:['Holz',{bretter:2},1],b:['Bambus',{flecht:2,bretter:1},2],z:['Ziegel',{ziegel:3},3],p:['Putz',{ziegel:2,farbe:1},3],s:['Naturstein',{quader:3},4],m:['Marmor',{platten:3},6],l:['Lamellen dunkel',{bretter:3,farbe:1},4],c:['Sichtbeton',{quader:2,sand:2},4],k:['Klinker anthrazit',{ziegel:3,farbe:1},5],a:['Schiefer',{quader:3,farbe:1},6],r:['Rostiger Stahl',{stahl:2},6],
    d:['Holzschindeln',{bretter:3},2],w:['Weiße Bretter',{bretter:3,farbe:1},3],g:['Lehmputz',{lehm:3,sand:1},3],e:['Heller Klinker',{ziegel:3,farbe:1},4],i:['Mosaikfliesen',{keramik:3},4],q:['Bruchstein',{stein:5},3],o:['Altholz',{bretter:4},5],n:['Schwarzes Holz',{bretter:3,farbe:2},5],t:['Travertin',{quader:3,sand:2},5]},
  boden:{h:['Dielen',{bretter:2},1],k:['Fliesen',{keramik:2},3],s:['Steinplatten',{quader:2},4],p:['Parkett',{parkett:2},4],m:['Marmor',{platten:2},6],t:['Terrassendeck',{bretter:2,farbe:1},3],b:['Sichtbeton',{quader:1,sand:2},4],g:['Große Fliesen',{keramik:3},5],f:['Fischgrät',{parkett:3},5],
    w:['Teppichboden',{stoff:2},2],l:['Helle Dielen',{bretter:2,farbe:1},3],r:['Terrakotta',{ziegel:2},3],u:['Zementfliesen',{keramik:2,farbe:1},4],n:['Schieferplatten',{quader:2,farbe:1},5],e:['Dunkle Eiche',{parkett:2,farbe:1},5],x:['Schachbrett',{platten:1,keramik:1},6]},
  dach:{h:['Holz',{bretter:2},1],t:['Palmdach',{flecht:2},2],z:['Ziegel',{ziegel:2},3],s:['Schiefer',{quader:2},4],a:['Ziegel anthrazit',{ziegel:2,farbe:1},4],g:['Gründach',{bretter:2,bambus:1},4],b:['Metall anthrazit',{stahl:1,farbe:1},5],
    r:['Holzschindeln',{bretter:3},3],c:['Kies',{stein:2,sand:1},3],w:['Metall hell',{stahl:1,farbe:1},5],k:['Kupfer, grün',{kupfer:2,stahl:1},6]},
  stab:{h:['Holz',{bretter:1},1],s:['Stein',{quader:1},4],e:['Stahl',{stahl:1},5],d:['Holz dunkel',{bretter:2,farbe:1},3],w:['Holz weiß',{bretter:2,farbe:1},3],a:['Alu anthrazit',{stahl:1,farbe:1},5],
    u:['Bambus',{bambus:2},2],b:['Beton',{quader:1,sand:1},4],l:['Alu weiß',{stahl:1,farbe:1},5],r:['Rostiger Stahl',{stahl:1},5],m:['Messing',{messing:1},6],n:['Marmor',{platten:1},6]}
};
// ort = Schlüsselbuchstaben, st = Stoffgruppe, w = Anteil des Wandstoffs, zu = schließt den Raum, traegt = hält das Geschoss darüber
const BKART = {
  w:{n:'Wand',ort:'hv',st:'wand',zu:1,traegt:1,voll:1},
  f:{n:'Wand mit Fenster',ort:'hv',st:'wand',weg:1,plus:{glas:1},ab:2,zu:1,traegt:1},
  t:{n:'Wand mit Tür',ort:'hv',st:'wand',weg:1,plus:{bretter:1},zu:1,traegt:1,tuer:1,tor:[.45,1.55]},
  g:{n:'Glasfront',ort:'hv',st:'stab',plus:{glas:3},ab:2,zu:1,traegt:1},
  p:{n:'Panoramaglas',ort:'hv',st:'stab',plus:{glas:4},ab:4,zu:1,traegt:1},
  d:{n:'Glasschiebetür',ort:'hv',st:'stab',plus:{glas:3},ab:3,zu:1,traegt:1,tuer:1,tor:[.05,.98]},
  k:{n:'Fachwerk mit Glas',ort:'hv',st:'stab',mal:2,plus:{glas:3},ab:3,zu:1,traegt:1},
  e:{n:'Fachwerk verputzt',ort:'hv',st:'stab',mal:2,plus:{farbe:1},ab:3,zu:1,traegt:1,voll:1},
  u:{n:'Bodentiefes Fenster',ort:'hv',st:'wand',weg:2,plus:{glas:2},ab:3,zu:1,traegt:1},
  a:{n:'Fensterband',ort:'hv',st:'wand',weg:1,plus:{glas:1},ab:3,zu:1,traegt:1},
  m:{n:'Lamellenwand',ort:'hv',st:'stab',mal:2,ab:2,halb:1},
  j:{n:'Glasgeländer',ort:'hv',st:'stab',plus:{glas:1},ab:4,nied:1},
  o:{n:'Bogen',ort:'hv',st:'wand',traegt:1,tuer:1,tor:[.3,1.7]},
  n:{n:'Halbe Wand',ort:'hv',st:'wand',weg:1,nied:1},
  K:{n:'Täfelung',ort:'hv',st:'wand',plus:{bretter:1},ab:4,zu:1,traegt:1,voll:1},
  N:{n:'Wand mit Regal',ort:'hv',st:'wand',plus:{bretter:1},ab:3,zu:1,traegt:1},
  B:{n:'Glasbausteine',ort:'hv',st:'wand',weg:1,plus:{glas:2},ab:4,zu:1,traegt:1},
  V:{n:'Grüne Wand',ort:'hv',st:'wand',plus:{bambus:1},ab:5,zu:1,traegt:1},
  Q:{n:'Gittersteine',ort:'hv',st:'wand',ab:3,traegt:1,halb:1},
  S:{n:'Sprossenfenster',ort:'hv',st:'wand',weg:1,plus:{glas:1,bretter:1},ab:3,zu:1,traegt:1},
  L:{n:'Fenster mit Läden',ort:'hv',st:'wand',weg:1,plus:{glas:1,bretter:1},ab:2,zu:1,traegt:1},
  R:{n:'Rundfenster',ort:'hv',st:'wand',weg:1,plus:{glas:1},ab:4,zu:1,traegt:1},
  O:{n:'Rundbogenfenster',ort:'hv',st:'wand',weg:1,plus:{glas:1},ab:4,zu:1,traegt:1},
  H:{n:'Schmale Fenster',ort:'hv',st:'wand',weg:1,plus:{glas:1},ab:3,zu:1,traegt:1},
  F:{n:'Französischer Balkon',ort:'hv',st:'wand',weg:1,plus:{glas:2,stahl:1},ab:5,zu:1,traegt:1},
  E:{n:'Erkerfenster',ort:'hv',st:'wand',plus:{glas:3,bretter:1},ab:5,zu:1,traegt:1},
  J:{n:'Fenster mit Markise',ort:'hv',st:'wand',weg:1,plus:{glas:2,stoff:1},ab:4,zu:1,traegt:1},
  M:{n:'Buntglasfenster',ort:'hv',st:'wand',weg:1,plus:{glas:2,farbe:1},ab:6,zu:1,traegt:1},
  D:{n:'Doppeltür',ort:'hv',st:'wand',weg:1,plus:{bretter:2},ab:3,zu:1,traegt:1,tuer:1,tor:[.3,1.7]},
  T:{n:'Moderne Haustür',ort:'hv',st:'wand',weg:1,plus:{bretter:1,glas:1},ab:4,zu:1,traegt:1,tuer:1,tor:[.3,1.3]},
  P:{n:'Rundbogentür',ort:'hv',st:'wand',weg:1,plus:{bretter:2},ab:4,zu:1,traegt:1,tuer:1,tor:[.45,1.55]},
  C:{n:'Tür mit Glasfeld',ort:'hv',st:'wand',weg:1,plus:{bretter:1,glas:1},ab:2,zu:1,traegt:1,tuer:1,tor:[.45,1.55]},
  Z:{n:'Scheunentor',ort:'hv',st:'wand',weg:1,plus:{bretter:2,stahl:1},ab:5,zu:1,traegt:1,tuer:1,tor:[.1,1.1]},
  U:{n:'Schwingtür',ort:'hv',st:'wand',weg:1,plus:{bretter:1},ab:3,zu:1,traegt:1,tuer:1,tor:[.35,1.65]},
  i:{n:'Durchgang',ort:'hv',st:'wand',weg:1,traegt:1,tuer:1,tor:[.3,1.7]},
  G:{n:'Glasfaltwand',ort:'hv',st:'stab',plus:{glas:3},ab:5,zu:1,traegt:1,tuer:1,tor:[.55,1.95]},
  X:{n:'Drehtür',ort:'hv',st:'stab',plus:{glas:5},ab:6,zu:1,traegt:1,tuer:1,tor:[.15,1.85]},
  W:{n:'Balustrade',ort:'hv',st:'stab',mal:2,ab:4,nied:1},
  I:{n:'Seilgeländer',ort:'hv',st:'stab',plus:{stahl:1},ab:5,nied:1},
  r:{n:'Geländer',ort:'hv',st:'stab',nied:1},
  s:{n:'Säule',ort:'p',st:'stab',traegt:1},A:{n:'Runde Säule',ort:'p',st:'stab',ab:2,traegt:1},Y:{n:'Klassische Säule',ort:'p',st:'stab',mal:2,ab:4,traegt:1},
  b:{n:'Boden',ort:'b',st:'boden'},
  0:{n:'Treppe',ort:'t',st:'stab',mal:3,r:0},1:{n:'Treppe',ort:'t',st:'stab',mal:3,r:1},2:{n:'Treppe',ort:'t',st:'stab',mal:3,r:2},3:{n:'Treppe',ort:'t',st:'stab',mal:3,r:3},
  4:{n:'Schwebende Treppe',ort:'t',st:'stab',mal:3,plus:{glas:2},ab:5,r:0},5:{n:'Schwebende Treppe',ort:'t',st:'stab',mal:3,plus:{glas:2},ab:5,r:1},6:{n:'Schwebende Treppe',ort:'t',st:'stab',mal:3,plus:{glas:2},ab:5,r:2},7:{n:'Schwebende Treppe',ort:'t',st:'stab',mal:3,plus:{glas:2},ab:5,r:3},
  y:{n:'Flachdach',ort:'d',st:'dach'},l:{n:'Walmdach',ort:'d',st:'dach'},x:{n:'Satteldach',ort:'d',st:'dach'},q:{n:'Satteldach quer',ort:'d',st:'dach'},
  v:{n:'Flachdach mit Überstand',ort:'d',st:'dach',ab:4},h:{n:'Flaches Satteldach',ort:'d',st:'dach',ab:4},c:{n:'Flaches Satteldach quer',ort:'d',st:'dach',ab:4},z:{n:'Glasdach',ort:'d',st:'stab',plus:{glas:3},ab:5},
  // Pultdach steigt nach rechts, vorn, links oder hinten; ê/î Steildach, ø/å Tonne; offen = hält keinen Regen ab
  ä:{n:'Pultdach',ort:'d',st:'dach',ab:3,r:0},ë:{n:'Pultdach',ort:'d',st:'dach',ab:3,r:1},ï:{n:'Pultdach',ort:'d',st:'dach',ab:3,r:2},ÿ:{n:'Pultdach',ort:'d',st:'dach',ab:3,r:3},
  ê:{n:'Steildach',ort:'d',st:'dach',ab:3},î:{n:'Steildach quer',ort:'d',st:'dach',ab:3},ö:{n:'Mansarddach',ort:'d',st:'dach',ab:5},ø:{n:'Tonnendach',ort:'d',st:'dach',ab:5},å:{n:'Tonnendach quer',ort:'d',st:'dach',ab:5},ü:{n:'Kuppel',ort:'d',st:'dach',ab:7},
  9:{n:'Pergola',ort:'d',st:'stab',ab:2,offen:1},8:{n:'Sonnensegel',ort:'d',st:'stab',plus:{stoff:1},ab:2,offen:1}
};
const bkDreh = a => +a%4;   // Richtung einer Treppe, egal welche Bauart
const TREPPE_R = [[1,0],[0,1],[-1,0],[0,-1]];   // Aufstiegsrichtung
const bkTeile = s => s.bk?s.bk.t:{}, bkOrt = k => { const q=k.split(','); return [q[0],+q[1],+q[2],+q[3]]; };
const bkOrtOk = k => { if (typeof k!=='string'||!/^[hvbdtp],-?\d{1,3},-?\d{1,3},[0-3]$/.test(k)) return false; const [o,,,e]=bkOrt(k); return o==='d'?e>0:o==='t'?e<2:e<3; };
const bkTeilOk = (k,v) => { if (typeof v!=='string'||v.length!==3||!eigen(BKART,v[0])) return false; const A=BKART[v[0]]; return A.ort.includes(k[0])&&eigen(BKSTOFF[A.st],v[1])&&/^[0-9a-z]$/.test(v[2])&&farbN(v[2])<FARBEN.length; };
const bkAb = v => { const A=BKART[v[0]], S=BKSTOFF[A.st][v[1]]; let l=Math.max(A.ab||1,S[2]); for (const k in S[1]) l=Math.max(l,STOFFE[k].ab); return l; };
function bkMaterial(v) { const A=BKART[v[0]], M={...BKSTOFF[A.st][v[1]][1]}; if (A.weg) for (const k in M) { M[k]=Math.max(1,M[k]-A.weg); break; } if (A.mal) for (const k in M) M[k]*=A.mal; for (const k in A.plus||{}) M[k]=(M[k]||0)+A.plus[k]; return M; }
const bkWert = v => { const M=bkMaterial(v); return Object.keys(M).reduce((a,k)=>a+M[k]*WERT[k],0); };
const FLACHES = ['weg','strasse','blumen'];
// Felder und Kanten zum schnellen Nachschlagen; gilt, bis sich am Baukasten etwas ändert
const _bi=new WeakMap(), LEER_BK={n:-1,zelle:new Set(),unten:new Set(),wild:new Set()};
function bkIndex(s) {
  if (!s.bk) return LEER_BK; let I=_bi.get(s.bk); if (I&&I.n===s.bk.n) return I; I={n:s.bk.n,zelle:new Set(),unten:new Set(),wild:new Set()};
  for (const k in s.bk.t) { const [o,x,z,e]=bkOrt(k), c=x+','+z; if (o==='h'||o==='v') { if (e===0) { I.wild.add(c); I.wild.add(o==='h'?x+','+(z-1):(x-1)+','+z); } } else if (o==='p') { if (e===0) for (const a of [0,-1]) for (const b of [0,-1]) I.wild.add((x+a)+','+(z+b)); }
    else { const L=[c]; if (o==='t') { const d=TREPPE_R[bkDreh(s.bk.t[k][0])]; L.push((x+d[0])+','+(z+d[1])); } for (const q of L) { I.zelle.add(q); I.wild.add(q); if (e===0) I.unten.add(q); } } }
  for (const q of s.bk.f||[]) if (!q.e) for (const c of bkFwFelder(q)) { I.zelle.add(c); I.unten.add(c); I.wild.add(c); }
  for (const m of s.bk.m) if (!m.e) { const F=fuss(m); for (let i=Math.floor(F[0]/ZELLE);i*ZELLE<F[2];i++) for (let j=Math.floor(F[1]/ZELLE);j*ZELLE<F[3];j++) { I.zelle.add(i+','+j); I.unten.add(i+','+j); I.wild.add(i+','+j); } }
  _bi.set(s.bk,I); return I;
}
/* Freie Wände im Selbstgebauten: {o,p,a,b,e,v,t} in Metern auf der Insel, v = Art w oder p/g (Glas) mit Stoff und Farbe */
const BK_FREI = 200, bkZahl = n => Number.isFinite(n)&&Math.abs(n)<200&&Math.abs(n*100-Math.round(n*100))<1e-5;
const bkFwOk = q => !!q&&(q.o==='h'||q.o==='v')&&[q.p,q.a,q.b].every(bkZahl)&&q.b-q.a>=.3-1e-6&&q.b-q.a<=16&&[0,1,2].includes(q.e)&&typeof q.v==='string'&&'wg'.includes(q.v[0])&&bkTeilOk('h,0,0,0',q.v)&&(q.t===undefined||bkZahl(q.t)&&q.t>=q.a+.04&&q.t+FW_TUER<=q.b-.04);
const bkFwFelder = q => { const L=[], n=Math.floor(q.p/ZELLE); for (let i=Math.floor((q.a+.01)/ZELLE);i*ZELLE<q.b-.01;i++) L.push(q.o==='v'?n+','+i:i+','+n); return L; };
const bkFwMat = q => { const M=bkMaterial(q.v), n=Math.ceil((q.b-q.a)/ZELLE-.01); for (const k in M) M[k]*=n; return M; };
const bkFwBoden = (s,q) => !q.e||bkFwFelder(q).every(c=>s.bk.t['b,'+c+','+q.e]);
function bkFwHindernis(s,q,ohne,bel=belegung(s)) { const T=bkTeile(s), R=fwRecht(q,.06), F=bkFwFelder(q), v=q.o==='v'; for (const c of F) { const [x,z]=c.split(',').map(Number); if (!q.e&&!bkGrund(s,bel,x,z,0)) return 'Hier ist kein Platz'; if (treppeUnter(T,x,z,q.e)) return 'Hier führt die Treppe durch'; } if (q.e&&!(s.bk&&bkFwBoden(s,q))) return 'Hier fehlt der Boden darunter';
  for (const c of F) { const [x,z]=c.split(',').map(Number); for (const d of [0,1]) { const k=v?[x+d,z]:[x,z+d], w=T[q.o+','+k.join()+','+q.e]; if (w&&Math.abs((v?k[0]:k[1])*ZELLE-q.p)<.19) return 'Hier steht schon eine Wand'; } }
  if (s.bk&&s.bk.m.some(m=>m.e===q.e&&imWeg(m,R))) return 'Da stehen Möbel im Weg'; return s.bk&&(s.bk.f||[]).some((k,i)=>i!==ohne&&k.e===q.e&&k.o===q.o&&Math.abs(k.p-q.p)<.14&&Math.min(k.b,q.b)-Math.max(k.a,q.a)>.05)?'Hier steht schon eine Wand':null; }
// Darf auf dieser Fläche ein Gebäude stehen? Wege passen auch unter Dächer und Balkone
function bkPlatz(s,t,x,z,w,d) {
  if (!s.bk) return true; const I=bkIndex(s), M=FLACHES.includes(t)?I.unten:I.zelle;
  for (let i=0;i<w;i++) for (let j=0;j<d;j++) { if (M.has((x+i)+','+(z+j))) return false; if (i&&s.bk.t['v,'+(x+i)+','+(z+j)+',0']||j&&s.bk.t['h,'+(x+i)+','+(z+j)+',0']) return false; }
  return true;
}
const bkGrund = (s,bel,x,z,e) => { if (!s.land[parzelle(x,z)]) return false; const id=bel.get(x+','+z); return !id||(e>0&&FLACHES.includes(s.bauten[id].t)); };
const kantenFelder = (o,x,z) => o==='h'?[[x,z-1],[x,z]]:[[x-1,z],[x,z]];
const traegtDa = v => !!v&&!!BKART[v[0]].traegt;
// Steht unter diesem Feld (höchstens zwei Felder entfernt) eine Wand oder Säule?
function getragen(T,x,z,e) { const u=','+(e-1); for (let i=x-2;i<=x+3;i++) for (let j=z-2;j<=z+3;j++) { if (i<x+3&&traegtDa(T['h,'+i+','+j+u])||j<z+3&&traegtDa(T['v,'+i+','+j+u])||T['p,'+i+','+j+u]) return true; } return false; }
function haelt(T,k) {
  const [o,x,z,e]=bkOrt(k); if (!e) return true; const b=(a,c)=>T['b,'+a+','+c+','+e];
  if (o==='b'||o==='d') return getragen(T,x,z,e);
  if (o==='t') { const d=TREPPE_R[bkDreh(T[k][0])]; return !!(b(x,z)&&b(x+d[0],z+d[1])); }
  if (o==='p') return !!(b(x,z)||b(x-1,z)||b(x,z-1)||b(x-1,z-1)||T['p,'+x+','+z+','+(e-1)]);
  return traegtDa(T[o+','+x+','+z+','+(e-1)])||kantenFelder(o,x,z).some(q=>b(...q));
}
// Alles in der Nähe muss nach der Änderung noch halten
function naheOk(s,k) { const T=s.bk.t, [,x,z,e]=bkOrt(k); for (let l=e;l<=Math.min(3,e+1);l++) for (let i=x-4;i<=x+4;i++) for (let j=z-4;j<=z+4;j++) for (const o of 'hvbdtp') { const q=o+','+i+','+j+','+l; if (T[q]&&!haelt(T,q)) return 'Darüber steht noch etwas. Baut zuerst das Obere ab'; }
  for (let i=0;i<s.bk.m.length;i++) { const m=s.bk.m[i]; if (m.e===e&&Math.abs(m.x/ZELLE-x)<5&&Math.abs(m.z/ZELLE-z)<5&&!bkMoebelOk(s,m,i,null)) return 'Da steht ein Möbel im Weg'; } if ((s.bk.f||[]).some(q=>q.e===e&&!bkFwBoden(s,q))) return 'Darauf steht noch eine freie Wand'; return null; }
// Warum geht es hier nicht? null = geht
function bkHindernis(s,k,v,bel) {
  const T=s.bk?s.bk.t:{}, [o,x,z,e]=bkOrt(k);
  if (o==='h'||o==='v') { const F=kantenFelder(o,x,z), ids=F.map(q=>bel.get(q[0]+','+q[1])); if (!F.some(q=>bkGrund(s,bel,q[0],q[1],e))) return 'Hier ist kein Platz'; if (ids[0]&&ids[0]===ids[1]&&(e===0||!FLACHES.includes(s.bauten[ids[0]].t))) return 'Hier steht schon ein Gebäude'; 
    for (const l of [e]) for (const [a,b] of [[x,z],[x-1,z],[x,z-1]]) { const t=T['t,'+a+','+b+','+l]; if (t) { const d=TREPPE_R[bkDreh(t[0])], q=d[0]?['v',d[0]>0?a+1:a,b]:['h',a,d[1]>0?b+1:b]; if (q.join()===[o,x,z].join()) return 'Hier führt die Treppe durch'; } } }
  else if (o==='p') { if (![[x,z],[x-1,z],[x,z-1],[x-1,z-1]].some(q=>bkGrund(s,bel,q[0],q[1],e))) return 'Hier ist kein Platz'; }
  else { const L=[[x,z]]; if (o==='t') { const d=TREPPE_R[bkDreh(v[0])]; L.push([x+d[0],z+d[1]]); if (T[(d[0]?'v,'+(d[0]>0?x+1:x)+','+z:'h,'+x+','+(d[1]>0?z+1:z))+','+e]) return 'Zwischen den Treppenfeldern steht eine Wand'; }
    for (const [a,b] of L) { if (!bkGrund(s,bel,a,b,e)) return 'Hier ist kein Platz'; if (o==='t'&&T['d,'+a+','+b+','+(e+1)]) return 'Über der Treppe ist ein Dach'; if (o!=='t'&&e&&treppeUnter(T,a,b,e-1)) return 'Über der Treppe muss es offen bleiben'; if (o==='t') { const q=treppeUnter(T,a,b,e); if (q&&q!==k) return 'Hier steht schon eine Treppe'; } }
    if (o==='b'&&T['d,'+x+','+z+','+e]) return 'Hier ist schon ein Dach'; if (o==='d'&&T['b,'+x+','+z+','+e]) return 'Hier ist schon ein Boden'; }
  const alt=T[k]; if (e) { const H={...T,[k]:v}; if (!haelt(H,k)) return o==='b'||o==='d'?'Darunter fehlt eine Wand oder Säule':'Hier fehlt der Boden darunter'; } return null;
}
// Schlüssel der Treppe, die dieses Feld im Geschoss e belegt
function treppeUnter(T,x,z,e) { const k='t,'+x+','+z+','+e; if (T[k]) return k; for (const d of TREPPE_R) { const q='t,'+(x-d[0])+','+(z-d[1])+','+e, v=T[q]; if (v) { const r=TREPPE_R[bkDreh(v[0])]; if (r[0]===d[0]&&r[1]===d[1]) return q; } } return null; }
// Möbel im Selbstgebauten: x,z in Metern auf der Insel
function bkMoebelOk(s,m,ohne,bel) {
  if (!m||!eigen(MOEBEL,m.t)||![0,1,2,3].includes(m.r)||![0,1,2].includes(m.e)||![m.x,m.z].every(n=>Number.isFinite(n)&&Math.abs(n)<200&&Math.abs(n*100-Math.round(n*100))<1e-5)) return false;
  if (!winkelOk(m.t,m.w)) return false; const T=bkTeile(s), F=fuss(m), N=MOEBEL[m.t], sch=schicht(m.t), E=','+m.e;
  for (let i=Math.floor((F[0]+.01)/ZELLE);i*ZELLE<F[2]-.01;i++) for (let j=Math.floor((F[1]+.01)/ZELLE);j*ZELLE<F[3]-.01;j++) { if (m.e?!T['b,'+i+','+j+E]:bel&&!bkGrund(s,bel,i,j,0)) return false; if (treppeUnter(T,i,j,m.e)) return false; }
  const g=.09; let wand=!N.wand;
  for (let i=Math.floor((F[0]-.3)/ZELLE);i<=Math.floor((F[2]+.3)/ZELLE);i++) for (let j=Math.floor((F[1]-.3)/ZELLE);j<=Math.floor((F[3]+.3)/ZELLE);j++) for (const o of 'hv') { const v=T[o+','+i+','+j+E]; if (!v) continue; const X=i*ZELLE, Y=j*ZELLE, K=o==='h'?[X,Y-g,X+ZELLE,Y+g]:[X-g,Y,X+g,Y+ZELLE]; if (imWeg(m,K)) return false;
    if (!wand&&BKART[v[0]].voll) { const r=m.r, vor=r===0?F[1]-Y:r===1?F[0]-X:r===2?Y-F[3]:X-F[2]; if ((r%2===0)===(o==='h')&&vor>=0&&vor<.2) { const a=r%2?(F[1]+F[3])/2-Y:(F[0]+F[2])/2-X; if (a>-.01&&a<ZELLE+.01) wand=true; } } }
  for (const q of s.bk&&s.bk.f||[]) { if (q.e!==m.e) continue; if (imWeg(m,fwRecht(q,.055))) return false; if (!wand&&q.v[0]==='w') { const r=m.r, quer=r%2===0, vor=r===0?F[1]-q.p:r===1?F[0]-q.p:r===2?q.p-F[3]:q.p-F[2]; if (quer===(q.o==='h')&&vor>=0&&vor<.2&&fwStuecke(q).some(s=>s[0]<=(quer?F[0]:F[1])+.01&&s[1]>=(quer?F[2]:F[3])-.01)) wand=true; } }
  if (!wand) return false;
  return !s.bk||s.bk.m.every((q,i)=>i===ohne||q.e!==m.e||schicht(q.t)!==sch||!stossen(m,q));
}
/* Räume: zusammenhängender Boden, ringsum Wände, darüber Dach oder Decke. Mit Tür und Bett wohnen dort Gäste */
const _bh=new WeakMap(), KEIN_HAUS={raeume:[],offen:0,betten:0,komfort:0};
function bkHaeuser(s) {
  if (!s.bk) return KEIN_HAUS; const c=_bh.get(s.bk); if (c&&c.n===s.bk.n) return c; const T=s.bk.t, F=[new Set(),new Set(),new Set()], D=new Map(), R=[]; let offen=0;
  for (const k in T) { const [o,x,z,e]=bkOrt(k); if (o==='b') F[e].add(x+','+z); if (o==='b'||o==='d'&&!BKART[T[k][0]].offen) D.set(x+','+z,Math.max(D.get(x+','+z)||0,e)); if (o==='t') { const d=TREPPE_R[bkDreh(T[k][0])]; F[e+1].add(x+','+z); F[e+1].add((x+d[0])+','+(z+d[1])); } }
  // Freie Wände (auch aus Glas) zählen mit, sobald sie mehr als die Hälfte einer Feldkante schließen
  const FW=[new Map(),new Map(),new Map()]; for (const q of s.bk.f||[]) { const i=Math.round(q.p/ZELLE); for (let j=Math.floor((q.a+.01)/ZELLE);j*ZELLE<q.b-.01;j++) { const k=q.o==='h'?'h,'+j+','+i:'v,'+i+','+j, w=FW[q.e].get(k)||{l:0,tuer:false}; w.l+=Math.min(q.b,(j+1)*ZELLE)-Math.max(q.a,j*ZELLE); if (q.t!==undefined&&Math.floor((q.t+FW_TUER/2)/ZELLE)===j) w.tuer=true; FW[q.e].set(k,w); } }
  // Ein Raum ab Feld k0. gen = genau: freie Wände, Lamellen, Gittersteine und offene Durchgänge nach draußen zählen auch
  const flute=(e,k0,da,gen)=>{ const L=[k0]; da.add(k0); let dachL=0, tuer=false; const auf=[];
    for (let i=0;i<L.length;i++) { const [x,z]=L[i].split(',').map(Number); if ((D.get(L[i])||0)<=e) dachL++; if (e&&treppeUnter(T,x,z,e-1)) tuer=true;
      for (const [k,a,b] of [['h,'+x+','+z,x,z-1],['h,'+x+','+(z+1),x,z+1],['v,'+x+','+z,x-1,z],['v,'+(x+1)+','+z,x+1,z]]) { const v=T[k+','+e], n=a+','+b, A=v&&BKART[v[0]], w=gen&&FW[e].get(k); if (A&&A.tuer) tuer=true; if (A&&(A.zu||gen&&A.halb)) continue; if (w&&w.l>=1.2) { if (w.tuer) tuer=true; continue; } if (!F[e].has(n)) { if (!(gen&&A&&A.tuer)) auf.push(k+','+e); } else if (!da.has(n)) { da.add(n); L.push(n); } } }
    return {L,zu:!auf.length,dach:!dachL,tuer,ok:!auf.length&&!dachL&&tuer,auf,dachL}; };
  for (let e=0;e<3;e++) { const da=new Set(); for (const k0 of [...F[e]].sort()) { if (da.has(k0)) continue; const q0=flute(e,k0,da,false); let Q=[q0]; if (!q0.ok) { const d2=new Set(), L2=[]; for (const k of q0.L) if (!d2.has(k)) L2.push(flute(e,k,d2,true)); if (L2.length===1||L2.some(q=>q.ok)) Q=L2; }
      for (const q of Q) { const L=q.L, M=new Set(L), n={}; let betten=0, kf=0; for (const m of s.bk.m) { if (m.e!==e) continue; const f=fuss(m); if (!M.has(Math.floor((f[0]+f[2])/2/ZELLE)+','+Math.floor((f[1]+f[3])/2/ZELLE))) continue; betten+=MOEBEL[m.t].B||0; n[m.t]=(n[m.t]||0)+1; kf+=MOEBEL[m.t].k/n[m.t]; }
        if (!q.ok) offen++; R.push({e,felder:L,ok:q.ok,zu:q.zu,dach:q.dach,tuer:q.tuer,auf:q.auf,dachL:q.dachL,betten,komfort:Math.min(100,Math.round(kf))}); } } }
  const H={n:s.bk.n,raeume:R,offen,betten:0,komfort:0}; let kf=0; for (const r of R) if (r.ok) { H.betten+=r.betten; kf+=r.betten*r.komfort; } H.komfort=H.betten?kf/H.betten:0; _bh.set(s.bk,H); return H;
}
/* ----- Räume im Selbstgebauten automatisch einrichten ----- */
const bkRaumBei = (s,e,x,z) => bkHaeuser(s).raeume.find(r=>r.e===e&&r.felder.includes(x+','+z))||null;
// Der Raum als Grundriss im Meterraster, damit dieselbe Einrichtung wie in fertigen Häusern passt
function bkRaumQ(s,r) {
  const P=r.felder.map(c=>c.split(',').map(Number)), X=Math.min(...P.map(c=>c[0]))*ZELLE-1, Y=Math.min(...P.map(c=>c[1]))*ZELLE-1, W=(Math.max(...P.map(c=>c[0]))+1)*ZELLE+1-X, D=(Math.max(...P.map(c=>c[1]))+1)*ZELLE+1-Y, w={}, T=s.bk.t, sperr=[];
  for (const k in T) { const [o,x,z,e]=bkOrt(k); if (e!==r.e) continue; const a=x*ZELLE-X, c=z*ZELLE-Y, art=T[k][0]; if (o==='t') { const d=TREPPE_R[bkDreh(art)]; sperr.push([a,c,a+2,c+2],[a+d[0]*2,c+d[1]*2,a+d[0]*2+2,c+d[1]*2+2]); } if (o!=='h'&&o!=='v') continue; const n=BKART[art].tuer?2:BKART[art].voll?1:3; for (const i of [0,1]) w[o==='h'?'h,'+(a+i)+','+c:'v,'+a+','+(c+i)]=n; }
  for (const c of P) if (r.e&&treppeUnter(T,c[0],c[1],r.e-1)) { const a=c[0]*ZELLE-X, d=c[1]*ZELLE-Y; sperr.push([a,d,a+2,d+2]); }
  const f=(s.bk.f||[]).filter(q=>q.e===r.e).map(q=>({...q,p:r2(q.p-(q.o==='v'?X:Y)),a:r2(q.a-(q.o==='v'?Y:X)),b:r2(q.b-(q.o==='v'?Y:X)),...(q.v[0]==='g'?{g:1}:{}),...(q.t===undefined?{}:{t:r2(q.t-(q.o==='v'?Y:X))})}));
  return {W,D,tuer:-9,w,c:{},m:s.bk.m.filter(m=>m.e===r.e).map(m=>({...m,x:r2(m.x-X),z:r2(m.z-Y)})),f,wr:f.length?wandRaster(w,f,W,D):undefined,wand:0,must:0,boden:0,auf:null,ab:null,sperr,luft:.045,X,Y};
}
const bkRaumName = (s,r) => { const q=bkRaumQ(s,r), L=[]; for (const c of r.felder) { const [x,z]=c.split(',').map(Number); for (const i of [0,1]) for (const j of [0,1]) L.push([x*ZELLE-q.X+i,z*ZELLE-q.Y+j]); } return raumName(q,L); };
function bkAutoPlan(s,e,x,z,art,lv=99) { const r=bkRaumBei(s,e,x,z); if (!r||!r.zu) return {neu:[],kosten:0,art}; const q=bkRaumQ(s,r), p=autoPlan(null,0,x*ZELLE-q.X,z*ZELLE-q.Y,art,lv,q), bel=belegung(s), B=s.bk.m, neu=[], kopie={...s,bk:{...s.bk,m:B.slice()}};
  for (const m of p.neu) { const k={t:m.t,x:r2(m.x+q.X),z:r2(m.z+q.Y),e,r:m.r}; if (!bkMoebelOk(kopie,k,-1,bel)) continue; kopie.bk.m.push(k); neu.push(k); } return {neu,kosten:neu.reduce((a,m)=>a+moebelpreis(null,m.t),0),art:p.art}; }
const bkBettenMax = s => 4+level(s)*2, bkBetten = s => Math.min(bkBettenMax(s),bkHaeuser(s).betten), BKPREIS = 38;
const bkNeu = s => s.bk=s.bk||{t:{},m:[],k:0,n:0,p:0};
/* ----- Baupläne: ganze Häuser als Vorlage. Liefert [Ort, Teil] ab Feld 0,0 ----- */
const BKPLAN = {
  glas:{n:'Glashaus',ab:5,w:6,d:4,stil:'glas'},bungalow:{n:'Bungalow',ab:4,w:7,d:4,stil:'weiss'},villa:{n:'Villa mit Galerie',ab:6,w:6,d:5,stil:'glas'},strand:{n:'Strandhütte',ab:2,w:3,d:3,stil:'strand'},
  strandbar:{n:'Strandbar',offen:1,ab:2,w:4,d:3,stil:'tropen'},stadt:{n:'Stadthaus',ab:5,w:3,d:5,stil:'skandi'},finca:{n:'Finca mit Bögen',ab:4,w:7,d:5,stil:'finca'},chalet:{n:'Berghütte',ab:5,w:5,d:5,stil:'chalet'},tiny:{n:'Tiny House',ab:5,w:2,d:4,stil:'hampton'},scheune:{n:'Scheunenhaus',ab:5,w:6,d:4,stil:'schwarz'},
  loft:{n:'Loft',ab:5,w:6,d:4,stil:'industrie'},poolvilla:{n:'Poolvilla',ab:6,w:8,d:5,stil:'travertin'},landhaus:{n:'Landhaus',ab:6,w:7,d:5,stil:'klassik'},pavillon:{n:'Pavillon',offen:1,ab:7,w:3,d:3,stil:'artdeco'},turm:{n:'Turmhaus',ab:7,w:3,d:3,stil:'stein'},hotel:{n:'Hotel, 3 Stockwerke',ab:7,w:8,d:4,stil:'weiss'}
};
// Hausstile: Stoffe je Bauteilgruppe, damit ein ganzes Haus auf einmal anders aussieht
const BKSTIL = {
  strand:{n:'Strandhaus',wand:'h0',stab:'h0',dach:'h0',boden:'h0'},bambus:{n:'Bambus',wand:'b0',stab:'h0',dach:'t0',boden:'h0'},ziegel:{n:'Ziegelhaus',wand:'z0',stab:'h0',dach:'z0',boden:'k0'},putz:{n:'Mediterran',wand:'p0',stab:'h0',dach:'z0',boden:'k0'},
  weiss:{n:'Modern Weiß',wand:'p5',stab:'w0',dach:'a0',boden:'t0'},fach:{n:'Dunkles Fachwerk',wand:'p5',stab:'d0',dach:'a0',boden:'p0'},glas:{n:'Glas und Anthrazit',wand:'p5',stab:'a0',dach:'b0',boden:'p0'},beton:{n:'Sichtbeton',wand:'c0',stab:'a0',dach:'b0',boden:'b0'},klinker:{n:'Klinker anthrazit',wand:'k0',stab:'a0',dach:'a0',boden:'f0'},stein:{n:'Naturstein',wand:'s0',stab:'s0',dach:'s0',boden:'s0'},
  skandi:{n:'Skandinavisch',wand:'dp',stab:'w0',dach:'a0',boden:'l0'},hampton:{n:'Küstenvilla',wand:'w0',stab:'w0',dach:'r0',boden:'l0'},pastell:{n:'Pastellhaus',wand:'w4',stab:'w0',dach:'z0',boden:'l0'},finca:{n:'Finca',wand:'g0',stab:'h0',dach:'z0',boden:'r0'},
  tropen:{n:'Tropenlodge',wand:'b0',stab:'u0',dach:'t0',boden:'h0'},chalet:{n:'Berghütte',wand:'o0',stab:'d0',dach:'r0',boden:'h0'},schwarz:{n:'Schwarzes Holzhaus',wand:'n0',stab:'a0',dach:'b0',boden:'f0'},industrie:{n:'Alte Fabrik',wand:'z0',stab:'e0',dach:'c0',boden:'b0'},
  marokko:{n:'Marokkanisch',wand:'g6',stab:'h0',dach:'c0',boden:'u0'},klassik:{n:'Klassische Villa',wand:'pa',stab:'b5',dach:'s0',boden:'x0'},travertin:{n:'Travertin',wand:'t0',stab:'m0',dach:'c0',boden:'g0'},artdeco:{n:'Art Déco',wand:'po',stab:'m0',dach:'k0',boden:'x0'}
};
const bkStilAb = k => { let l=1; for (const g of ['wand','stab','dach','boden']) { const S=BKSTOFF[g][BKSTIL[k][g][0]]; l=Math.max(l,S[2],AB.farben[farbN(BKSTIL[k][g][1])]); for (const q in S[1]) l=Math.max(l,STOFFE[q].ab); } return l; };
const bkImStil = (v,k) => v[0]+BKSTIL[k][BKART[v[0]].st];
function bkPlanTeile(name) {
  const P=BKPLAN[name], L=[], S=P.stil, t=(k,a)=>L.push([k,a+BKSTIL[S][BKART[a].st]]), boden=(x,z,w,d,e=0)=>{ for (let i=0;i<w;i++) for (let j=0;j<d;j++) t('b,'+(x+i)+','+(z+j)+','+e,'b'); }, dach=(x,z,w,d,e,a)=>{ for (let i=0;i<w;i++) for (let j=0;j<d;j++) t('d,'+(x+i)+','+(z+j)+','+e,a); }, reihe=(o,x,z,e,s)=>{ [...s].forEach((a,i)=>{ if (a!=='-') t(o+','+(o==='h'?x+i:x)+','+(o==='h'?z:z+i)+','+e,a); }); };
  if (name==='strand') { boden(0,0,3,3); reihe('h',0,0,0,'wfw'); reihe('h',0,3,0,'ftf'); reihe('v',0,0,0,'wfw'); reihe('v',3,0,0,'wfw'); dach(0,0,3,3,1,'x'); }
  if (name==='bungalow') { boden(0,0,7,4); reihe('h',0,0,0,'waawaaw'); reihe('h',0,3,0,'pdpppww'); reihe('v',0,0,0,'wuw'); reihe('v',7,0,0,'wuw'); reihe('v',4,0,0,'wtw'); t('p,0,4,0','s'); t('p,3,4,0','s'); t('p,7,4,0','s'); dach(0,0,7,4,1,'v'); }
  if (name==='glas') { boden(0,0,6,4); reihe('h',0,0,0,'kekkek'); reihe('h',0,3,0,'pdppdp'); reihe('v',0,0,0,'kek'); reihe('v',6,0,0,'kek'); reihe('v',3,0,0,'wtw'); for (const x of [0,2,4,6]) t('p,'+x+',4,0','s'); dach(0,0,6,4,1,'h'); }
  if (name==='villa') { boden(0,0,6,5); reihe('h',0,0,0,'wekkew'); reihe('h',0,4,0,'pdppdp'); reihe('v',0,0,0,'kekk'); reihe('v',6,0,0,'kekk'); reihe('v',4,0,0,'wtew'); for (const x of [0,2,4,6]) t('p,'+x+',5,0','s'); t('t,0,0,0','0'); for (let i=0;i<6;i++) for (let j=0;j<5;j++) if (!(j===0&&i<2)) t('b,'+i+','+j+',1','b'); reihe('h',0,0,1,'ekkkke'); reihe('h',0,4,1,'pdpppp'); reihe('v',0,0,1,'kekk'); reihe('v',6,0,1,'kekk'); reihe('h',0,5,1,'jjjjjj'); t('v,0,4,1','j'); t('v,6,4,1','j'); dach(0,0,6,5,2,'h'); }
  const ohne=(w,d,e,L0)=>{ for (let i=0;i<w;i++) for (let j=0;j<d;j++) if (!L0.includes(i+','+j)) t('b,'+i+','+j+','+e,'b'); }, ring=(w,d,e,hinten,vorn,links,rechts)=>{ reihe('h',0,0,e,hinten); reihe('h',0,d,e,vorn); reihe('v',0,0,e,links); reihe('v',w,0,e,rechts||links); };
  if (name==='strandbar') { boden(0,0,4,3); ring(4,3,0,'wwww','n--n','wnn'); for (const x of [0,2,4]) t('p,'+x+',3,0','A'); dach(0,0,4,3,1,'l'); }
  if (name==='stadt') { boden(0,0,3,5); ring(3,5,0,'wSw','wTS','wwSww'); reihe('h',1,3,0,'iw'); t('t,0,0,0','0'); ohne(3,5,1,['0,0','1,0']); ring(3,5,1,'wSw','SFS','wwSww'); dach(0,0,3,5,2,'ÿ'); }
  if (name==='finca') { boden(0,0,7,5); reihe('h',0,0,0,'wLwwLwO'); reihe('h',0,3,0,'LwPwLCw'); reihe('v',0,0,0,'wOwoo'); reihe('v',7,0,0,'wOwoo'); reihe('v',4,0,0,'wiw'); reihe('h',0,5,0,'ooooooo'); dach(0,0,7,5,1,'l'); }
  if (name==='chalet') { boden(0,0,5,4); ring(5,4,0,'wLwLw','LwDwL','wLLw'); t('t,0,0,0','0'); ohne(5,5,1,['0,0','1,0']); reihe('h',0,0,1,'wLwLw'); reihe('h',0,4,1,'wLdLw'); reihe('v',0,0,1,'wLLwr'); reihe('v',5,0,1,'wLLwr'); reihe('h',0,5,1,'rrrrr'); dach(0,0,5,5,2,'î'); }
  if (name==='tiny') { boden(0,0,2,4); ring(2,4,0,'wH','Cu','wSaw'); dach(0,0,2,4,1,'å'); }
  if (name==='scheune') { boden(0,0,6,4); ring(6,4,0,'wHHHHw','wZwGGw','wSSw'); reihe('v',2,0,0,'wCww'); dach(0,0,6,4,1,'ê'); }
  if (name==='loft') { boden(0,0,6,4); ring(6,4,0,'wwwSSw','SSDSSS','wSSw'); t('p,3,2,0','s'); t('t,0,0,0','4'); ohne(6,4,1,['0,0','1,0']); ring(6,4,1,'wwwSSw','SSSSSS','wSSw'); dach(0,0,6,4,2,'y'); }
  if (name==='poolvilla') { boden(0,0,8,5); reihe('h',0,0,0,'waawawaw'); reihe('h',0,3,0,'GppTwppG'); reihe('v',0,0,0,'wuw'); reihe('v',8,0,0,'wuw'); reihe('v',3,0,0,'wCw'); reihe('v',5,0,0,'wCw'); for (const x of [0,2,4]) t('p,'+x+',5,0','s'); dach(0,0,8,3,1,'v'); dach(0,3,4,2,1,'9'); }
  if (name==='landhaus') { boden(0,0,7,4); ring(7,4,0,'wLwLwLw','LLwDwLL','wLLw'); reihe('v',3,0,0,'wwiw'); t('p,3,5,0','Y'); t('p,4,5,0','Y'); t('t,0,0,0','0'); ohne(7,4,1,['0,0','1,0']); t('b,3,4,1','b'); ring(7,4,1,'wLwLwLw','LLwdwLL','wLLw'); reihe('v',3,1,1,'wCw'); t('h,3,5,1','W'); t('v,3,4,1','W'); t('v,4,4,1','W'); dach(0,0,7,4,2,'ö'); }
  if (name==='pavillon') { boden(0,0,3,3); ring(3,3,0,'WWW','W-W','WWW'); for (const x of [0,3]) for (const z of [0,3]) t('p,'+x+','+z+',0','A'); dach(0,0,3,3,1,'ü'); }
  if (name==='turm') { boden(0,0,3,3); ring(3,3,0,'wHw','HPH','wHw'); t('t,0,0,0','0'); ohne(3,3,1,['0,0','1,0']); ring(3,3,1,'wRw','RwR','wRw'); t('t,2,2,1','3'); ohne(3,3,2,['2,2','2,1']); ring(3,3,2,'uuu','uuu','uuu'); dach(0,0,3,3,3,'ü'); }
  if (name==='hotel') { boden(0,0,8,4); ring(8,4,0,'wawwawaw','gggXgggg','wuuw'); t('t,0,0,0','0'); ohne(8,4,1,['0,0','1,0']); ring(8,4,1,'wwawwaww','FuFuFuFu','wuuw'); reihe('h',0,1,1,'wwtwwtww'); reihe('v',4,1,1,'www'); t('t,3,0,1','0'); ohne(8,4,2,['3,0','4,0']); ring(8,4,2,'wwawwaww','FuFuFuFu','wuuw'); reihe('h',0,1,2,'wwwwwtww'); dach(0,0,8,4,3,'v'); }
  return L;
}
function bkOk(B) {
  if (!B||typeof B!=='object'||!B.t||typeof B.t!=='object'||!Array.isArray(B.m)||B.m.length>BK_MOEBEL||!(B.k>=0)||!Number.isInteger(B.n)||!(B.p>=0)||B.f!==undefined&&!(Array.isArray(B.f)&&B.f.length<=BK_FREI&&B.f.every(bkFwOk))) return false; let n=0;
  for (const k in B.t) if (++n>BK_MAX||!bkOrtOk(k)||!bkTeilOk(k,B.t[k])) return false;
  return B.m.every(m=>m&&eigen(MOEBEL,m.t)&&Number.isFinite(m.x)&&Number.isFinite(m.z)&&Math.abs(m.x)<200&&Math.abs(m.z)<200&&[0,1,2,3].includes(m.r)&&winkelOk(m.t,m.w)&&[0,1,2].includes(m.e)&&mStilOk(m.v||0,m.f||0));
}
const zurueck = (s,M) => { s.lager=lagerVon(s); for (const k in M) s.lager[k]=Math.max(s.lager[k]||0,(s.lager[k]||0)+M[k]); };
// Punkte fürs Insellevel gibt es nur einmal: gezählt wird der höchste bisher erreichte Wert
const bkPunkte = s => { let w=0; for (const k in s.bk.t) w+=bkWert(s.bk.t[k]); if (w>s.bk.p) { s.umsatz+=Math.round((w-s.bk.p)*PUNKT*.4); s.bk.p=w; } };
function bkBauen(s,a,e,vor) {
  if (!Array.isArray(a.l)||!a.l.length||a.l.length>BK_STAPEL||!a.l.every(q=>Array.isArray(q)&&bkOrtOk(q[0])&&bkTeilOk(q[0],q[1]))) return nein('Das geht so nicht');
  const l=level(s); for (const q of a.l) { const ab=bkAb(q[1]); if (l<ab) return nein(BKART[q[1][0]].n+' aus '+BKSTOFF[BKART[q[1][0]].st][q[1][1]][0]+' gibt es ab Insellevel '+ab); if (l<AB.farben[farbN(q[1][2])]) return nein(GESPERRT); }
  vor(); const neu=!s.bk; bkNeu(s); const T=s.bk.t, bel=belegung(s); let n=0, grund=null, zahl=Object.keys(T).length;
  for (const [k,v] of a.l) { const alt=T[k]; if (alt===v) continue; if (!alt&&zahl>=BK_MAX) { grund='Mehr als '+BK_MAX+' Bauteile gehen nicht'; break; } const h=bkHindernis(s,k,v,bel); if (h) { grund=grund||h; continue; }
    const aus=(!alt||tSchl(alt)!==tSchl(v))&&depotVon(s).t[tSchl(v)]>0, M=aus?{}:bkMaterial(v), A=alt?bkMaterial(alt):{}, D={}; for (const q in M) if (M[q]>(A[q]||0)) D[q]=M[q]-(A[q]||0); const F=stoffFehlt(s,D); if (Object.keys(F).length) { grund='Es fehlt Material: '+stoffText(F); e.leer=1; break; }
    const offen=[]; if (k[0]==='t') { const [,x,z,g]=bkOrt(k), d=TREPPE_R[bkDreh(v[0])]; for (const q of [x+','+z,(x+d[0])+','+(z+d[1])]) { const b='b,'+q+','+(g+1); if (T[b]) offen.push([b,T[b]]); } }
    T[k]=v; for (const q of offen) delete T[q[0]]; s.bk.n++; const x=naheOk(s,k)||offen.map(q=>naheOk(s,q[0])).find(Boolean); if (x) { if (alt) T[k]=alt; else delete T[k]; for (const q of offen) T[q[0]]=q[1]; s.bk.n++; grund=grund||x; continue; }
    if (aus) depotRaus(s,'t',tSchl(v)); if (Object.keys(D).length) stoffWeg(s,D); const Z={}; for (const q in A) if (A[q]>(M[q]||0)) Z[q]=A[q]-(M[q]||0); zurueck(s,Z); for (const q of offen) zurueck(s,bkMaterial(q[1])); n++; if (!alt) zahl++; }
  if (!n) { if (neu&&!zahl) delete s.bk; return nein(grund||'Das steht schon da'); } bkPunkte(s); e.n=n; if (e.leer) e.text=grund; return null;
}
function bkAbbauen(s,a,e,vor) {
  if (!s.bk||!Array.isArray(a.l)||!a.l.length||a.l.length>BK_STAPEL||!a.l.every(bkOrtOk)) return nein('Hier steht nichts');
  vor(); const T=s.bk.t, R={d:0,p:1,h:1,v:1,t:2,b:3}; let n=0, grund=null; for (const k of [...new Set(a.l)].sort((x,y)=>bkOrt(y)[3]-bkOrt(x)[3]||R[x[0]]-R[y[0]]||(x<y?-1:1))) { const v=T[k]; if (!v) continue; delete T[k]; s.bk.n++; const x=naheOk(s,k); if (x) { T[k]=v; s.bk.n++; grund=grund||x; continue; } if (a.d) depotRein(s,'t',tSchl(v)); else zurueck(s,bkMaterial(v)); n++; }
  if (!n) return nein(grund||'Hier steht nichts'); e.n=n; if (a.d) e.text=n===1?'Liegt jetzt im Lager':n+' Teile liegen jetzt im Lager'; if (grund) e.text=grund; return null;
}

/* ----- Ganze Häuser versetzen und einzelne Teile verschieben: kostet nichts, das Material bleibt verbaut ----- */
const BKQUER = {x:'q',q:'x',h:'c',c:'h',ê:'î',î:'ê',ø:'å',å:'ø',ä:'ë',ë:'ï',ï:'ÿ',ÿ:'ä'};
// Ein Teil in einem Feld von w × d Feldern um ein Viertel drehen
const bkViertel = ([o,a,b,e],v,d) => { const q=v.slice(1); return o==='h'?[['v',d-b,a,e],v]:o==='v'?[['h',d-1-b,a,e],v]:o==='p'?[['p',d-b,a,e],v]:o==='t'?[['t',d-1-b,a,e],(+v[0]>3?4:0)+(+v[0]+1)%4+q]:[[o,d-1-b,a,e],o==='d'&&BKQUER[v[0]]?BKQUER[v[0]]+q:v]; };
// Wohin käme das Haus g, um dx,dz Felder verschoben und r Viertel gedreht? Möbel und freie Wände kommen mit
function bkVersatz(s,g,dx,dz,r) {
  const T=s.bk.t, K=[...g.K], zellen=new Set(); let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9; for (const k of K) { const [o,x,z]=bkOrt(k); for (const c of bkEcken(k)) { const [a,b]=c.split(',').map(Number); x0=Math.min(x0,a); z0=Math.min(z0,b); x1=Math.max(x1,a); z1=Math.max(z1,b); } if (o==='h') zellen.add(x+','+(z-1)); if (o==='v') zellen.add((x-1)+','+z); if (o!=='p') zellen.add(x+','+z); if (o==='t') { const d=TREPPE_R[bkDreh(T[k][0])]; zellen.add((x+d[0])+','+(z+d[1])); } }
  const innen_=new Set(K.filter(k=>k[0]==='b'||k[0]==='d').map(k=>{ const [,x,z]=bkOrt(k); return x+','+z; })), feld=(x,z)=>Math.floor(x/ZELLE)+','+Math.floor(z/ZELLE), drin=innen_.size?innen_:zellen; let w=x1-x0, d=z1-z0;
  let L=K.map(k=>{ const [o,x,z,e]=bkOrt(k); return [[o,x-x0,z-z0,e],T[k]]; }), M=[], F=[];
  s.bk.m.forEach((m,i)=>{ const [a,c]=masse(m); if (drin.has(feld(m.x+a/2,m.z+c/2))) M.push([i,{...m,x:m.x-x0*ZELLE,z:m.z-z0*ZELLE}]); });
  (s.bk.f||[]).forEach((q,i)=>{ const v=q.o==='v'; let hier=false; for (let a=q.a+.1;a<q.b;a+=.5) for (const n of [-.3,0,.3]) if (drin.has(v?feld(q.p+n,a):feld(a,q.p+n))) hier=true; if (hier) F.push([i,{...q,p:q.p-(v?x0:z0)*ZELLE,a:q.a-(v?z0:x0)*ZELLE,b:q.b-(v?z0:x0)*ZELLE,...(q.t===undefined?{}:{t:q.t-(v?z0:x0)*ZELLE})}]); });
  for (let n=0;n<r;n++) { const D=d*ZELLE; L=L.map(([k,v])=>bkViertel(k,v,d)); M=M.map(([i,m])=>[i,{...m,x:D-m.z-masse(m)[1],z:m.x,r:(m.r+3)%4}]); F=F.map(([i,q])=>[i,q.o==='h'?{...q,o:'v',p:D-q.p}:{...q,o:'h',p:q.p,a:D-q.b,b:D-q.a,...(q.t===undefined?{}:{t:D-q.t-FW_TUER})}]); [w,d]=[d,w]; }
  const X=x0+dx, Y=z0+dz, t={}; for (const [[o,a,b,e],v] of L) t[[o,a+X,b+Y,e].join()]=v;
  return {K,t,x0:X,z0:Y,w,d,m:M.map(([i,m])=>[i,{...m,x:r2(m.x+X*ZELLE),z:r2(m.z+Y*ZELLE)}]),f:F.map(([i,q])=>{ const v=q.o==='v', P0=(v?X:Y)*ZELLE, A=(v?Y:X)*ZELLE; return [i,{...q,p:r2(q.p+P0),a:r2(q.a+A),b:r2(q.b+A),...(q.t===undefined?{}:{t:r2(q.t+A)})}]; })};
}
const BK_FOLGE = {b:0,p:1,h:2,v:2,t:3,d:4}, bkFolge = (a,b) => { const p=bkOrt(a), q=bkOrt(b); return p[3]-q[3]||BK_FOLGE[p[0]]-BK_FOLGE[q[0]]||(a<b?-1:1); };
// Liefert {bk} = der fertige neue Stand oder {fehler, rot:[Orte]}
function bkVersatzPruefen(s,V) {
  const T={...s.bk.t}, vorher=s.bk.t, rot=[]; for (const k of V.K) delete T[k]; const mi=new Map(V.m), fi=new Map(V.f), rest={...s.bk,t:T,m:s.bk.m.filter((m,i)=>!mi.has(i)),f:(s.bk.f||[]).filter((q,i)=>!fi.has(i)),n:s.bk.n+1}, h={...s,bk:rest}, bel=belegung(s); let fehler=null;
  const alteMoebel=rest.m.length; for (const k of Object.keys(V.t).sort(bkFolge)) { const x=!bkOrtOk(k)?'Hier ist kein Platz':T[k]?'Hier steht schon etwas':bkHindernis(h,k,V.t[k],bel); if (x) { fehler=fehler||x; rot.push(k); } else T[k]=V.t[k]; } if (fehler) return {fehler,rot};
  const m=s.bk.m.map((q,i)=>mi.get(i)||q), f=(s.bk.f||[]).map((q,i)=>fi.get(i)||q), B={...s.bk,t:T,m,n:s.bk.n+1}; if (f.length) B.f=f; const H={...s,bk:B};
  for (const k in T) if (!haelt(T,k)&&(V.t[k]||haelt(vorher,k))) return {fehler:'Ein anderes Haus würde den Halt verlieren',rot};
  for (const [i,q] of V.f) if (!bkFwOk(q)||bkFwHindernis({...H,bk:{...B,m:[]}},q,i,bel)) return {fehler:'Eine freie Wand passt hier nicht hin',rot};
  for (let i=0;i<m.length;i++) { if (mi.has(i)?!bkMoebelOk(H,m[i],i,bel):bkMoebelOk(s,m[i],i,bel)&&!bkMoebelOk(H,m[i],i,bel)) return {fehler:mi.has(i)?MOEBEL[m[i].t].name+' passt hier nicht hin':'Da steht ein Möbel im Weg',rot}; }
  return bkOk(B)?{bk:B,rot}:{fehler:'Hier ist kein Platz',rot};
}
// Ein einzelnes Teil an eine andere Stelle; steht dort schon eine Wand, tauschen beide den Platz. v = gedrehte Form
function bkTeilZug(s,von,nach,v) {
  const T0=s.bk&&s.bk.t, alt=T0&&eigen(T0,von)&&T0[von]; if (!alt) return {fehler:'Hier steht nichts'}; if (!bkOrtOk(nach)) return {fehler:'Hier ist kein Platz'}; v=v===undefined?alt:v;
  if (!bkTeilOk(nach,v)) return {fehler:'Das Teil passt hier nicht hin'}; const gleich=von[0]==='d'?BKQUER[v[0]]!==undefined&&BKQUER[alt[0]]!==undefined&&bkStamm(v[0])===bkStamm(alt[0]):von[0]==='t'?(+v[0]>3)===(+alt[0]>3):false; if (v!==alt&&!(gleich&&v.slice(1)===alt.slice(1))) return {fehler:'Das Teil passt hier nicht hin'}; if (von===nach&&v===alt) return {fehler:'Das steht schon da'};
  const T={...T0}, B={...s.bk,t:T,n:s.bk.n+1}, h={...s,bk:B}, bel=belegung(s), da=von!==nach&&T[nach]; delete T[von]; if (da) { if (!'hv'.includes(von[0])) return {fehler:'Hier steht schon etwas'}; delete T[nach]; } const offen=[];
  if (nach[0]==='t') { const [,x,z,g]=bkOrt(nach), d=TREPPE_R[bkDreh(v[0])]; for (const q of [x+','+z,(x+d[0])+','+(z+d[1])]) { const b='b,'+q+','+(g+1); if (T[b]) { offen.push(T[b]); delete T[b]; } } }
  let x=bkHindernis(h,nach,v,bel); if (x) return {fehler:x}; T[nach]=v; if (da) { x=bkHindernis(h,von,da,bel); if (x) return {fehler:x}; T[von]=da; } B.n++;
  for (const k in T) if (!haelt(T,k)&&haelt(T0,k)) return {fehler:'Darüber steht noch etwas, das dieses Teil braucht'};
  for (let i=0;i<B.m.length;i++) { const m=B.m[i]; if (!MOEBEL[m.t].wand&&bkMoebelOk(s,m,i,bel)&&!bkMoebelOk(h,m,i,bel)) return {fehler:'Da steht ein Möbel im Weg'}; } if ((B.f||[]).some((q,i)=>!bkFwBoden(h,q)||bkFwBoden(s,q)&&!bkFwHindernis(s,q,i,bel)&&bkFwHindernis(h,q,i,bel))) return {fehler:'Da steht eine freie Wand im Weg'};
  return {bk:B,offen,tausch:!!da};
}
const bkStamm = a => ({q:'x',c:'h',î:'ê',å:'ø',ë:'ä',ï:'ä',ÿ:'ä'}[a]||a);

function apply(s, a, now) {
  if (!a||typeof a!=='object') return nein('Unbekannte Aktion'); let v=null; try { v=standBild(s,a); } catch (f) { v=null; }
  const e=tun(s,a,now); if (e.ok&&v) merken(s,v,a); return e;
}
function tun(s, a, now) {
  const e={ok:true,art:a.a}, b=eigen(s.bauten,a.id)?s.bauten[a.id]:null, T=b&&BAUTEN[b.t];
  const zahle=k=>{ if (s.geld<k) return false; s.geld-=k; s.stat.kosten+=k; return true; };
  const arm=k=>nein('Dafür fehlen euch noch '+(k-s.geld).toLocaleString('de-DE')+' Münzen');
  const vor=()=>abrechnen(s,now);
  const fehltWz=M=>{ const F=stoffFehlt(s,M), k=Object.keys(F)[0]; return k?nein('Dafür braucht ihr eine '+STOFFE[k].name+' (noch '+F[k]+(F[k]===1?' Einsatz':' Einsätze')+'). Stellt sie in der Werkzeugschmiede her'):null; };
  const fehltMat=M=>{ const F=stoffFehlt(s,M); return bekannt(F)?nein('Es fehlt Material: '+stoffText(F)):null; };
  switch (a.a) {
  case 'bauen': {
    if (!eigen(BAUTEN,a.t)) return nein('Unbekanntes Gebäude'); const t=BAUTEN[a.t];
    if (level(s)<t.ab) return nein('Erst ab Insellevel '+t.ab); const v=a.v||0,f=a.f||0; if (!stilOk(a.t,v,f)) return nein('Diese Bauart gibt es nicht'); if (!stilFrei(s,a.t,v,f)) return nein(GESPERRT); if (t.nur&&anzahl(s,a.t)>=t.nur) return nein(t.nur>1?'Mehr als '+t.nur+' davon gehen nicht':'Das habt ihr schon'); if (!platzFrei(s,a.t,a.x,a.z,a.r)) return nein(t.strand?'Das geht nur am Strand':'Hier ist kein Platz'); if (!dwOk(a.t,a.dw)) return nein('Das lässt sich nicht so drehen');
    const M=material(a.t,1,v), F0=fehltMat(M), kp=kaufpreis(a.t); if (F0) return F0; if (s.geld<kp) return arm(kp); vor(); zahle(kp); if (bekannt(M)) stoffWeg(s,M); s.umsatz+=Math.round(t.punkte*.4);
    e.id='b'+s.nr++; s.bauten[e.id]={t:a.t,x:a.x,z:a.z,r:a.r,s:1,k:0,v,f,...(a.dw?{dw:a.dw}:{}),...(t.raum?{m:[],wand:0,boden:0,must:0}:{}),...(GRUBEN[a.t]||istFeld(a.t)?{z0:now}:{})}; e.text=t.name+' gebaut'; break; }
  case 'stil': if (!b) return nein('Gebäude nicht gefunden'); if (!stilOk(b.t,a.v,a.f)) return nein('Diese Bauart gibt es nicht'); if (!stilFrei(s,b.t,a.v,a.f,b)) return nein(GESPERRT); { const M=umbauMat(b,a.v), F0=fehltMat(M); if (F0) return F0; if (bekannt(M)) { stoffWeg(s,M); e.umbau=1; } } b.v=a.v; b.f=a.f; e.id=a.id; break;
  case 'versetzen': if (!b) return nein('Gebäude nicht gefunden'); if (!platzFrei(s,b.t,a.x,a.z,a.r,a.id,null,b.e||0,b.a?b.a.n:0)) return nein(T.strand?'Das geht nur am Strand':'Hier ist kein Platz'); if (!dwOk(b.t,a.dw)) return nein('Das lässt sich nicht so drehen'); b.x=a.x;b.z=a.z;b.r=a.r; if (a.dw) b.dw=a.dw; else delete b.dw; break;
  case 'abreissen': if (!b) return nein('Gebäude nicht gefunden'); if (T.betten&&alle(s).filter(q=>BAUTEN[q.t].betten).length<2) return nein('Eine Unterkunft braucht ihr mindestens');
    vor(); { const o={}; for (let i=1;i<=b.s;i++) { const M=material(b.t,i); for (const k in M) if (!STOFFE[k].wz) o[k]=(o[k]||0)+M[k]/2; } for (const k in o) { o[k]=stoffRein(s,k,Math.floor(o[k])); if (!o[k]) delete o[k]; } e.betrag=Math.floor(b.k+T.kosten*.3); s.geld+=e.betrag; if (bekannt(o)) e.zurueck=stoffText(o); } delete s.bauten[a.id]; undoWeg(s,a.id); e.text=T.name+' abgerissen'+(e.zurueck?'. Zurück: '+e.zurueck:''); break;
  case 'ausbauen': { if (!b) return nein('Gebäude nicht gefunden'); if (b.s>=maxStufe(b)) return nein('Schon auf der höchsten Stufe'); if (a.rabatt!==undefined&&!(ganz(a.rabatt)&&a.rabatt>=0&&a.rabatt<=RABATT_MAX)) return nein('Ungültiger Rabatt');
    const g=waechst(b)?wachse(s,a.id,1,0):null; if (waechst(b)&&!g) return nein('Das Haus wird breiter und braucht daneben einen freien Streifen. Versetzt es oder macht Platz'); const M=ausbauMaterial(b,a.rabatt||0), F0=fehltMat(M); if (F0) return F0; const kp=ausbaupreis(b); if (s.geld<kp) return arm(kp); const da=GRUBEN[b.t]?grubeDa(b,now):0; vor(); zahle(kp); if (bekannt(M)) stoffWeg(s,M); s.umsatz+=Math.round(stufenpunkte(b)*.4); const F=geschosse(b); b.s++; if (GRUBEN[b.t]) b.z0=now-da*grubeTakt(b);
    if (g) { const W0=innen(b)?innen(b).W:0; b.x=g.x; b.z=g.z; b.e=g.e; if (W0) for (let i=0;i<geschosse(b);i++) { const H=halter(b,i), T=treppe(b); if (H&&H.g) fluegelWand(H.g.w,H.m,W0,GRUND[b.t].g[1],T?[treppenRechteck(T)]:[]); } }
    if (b.g&&geschosse(b)>1&&!b.tr) b.tr=treppeSuche(innen({...b,tr:0}))||0; if (b.g||b.og) bettenFuellen(b); if (a.rabatt) { s.stat.spiele=(s.stat.spiele||0)+1; const V=material(b.t,b.s,b.v), sp={}; for (const k in V) if (V[k]>M[k]) sp[k]=V[k]-M[k]; if (bekannt(sp)) e.gespart=stoffText(sp); }
    undoWeg(s,a.id); e.id=a.id; e.text=(b.n||T.name)+' ist jetzt Stufe '+b.s+(geschosse(b)>F?' und hat ein Stockwerk mehr':g?' und hat einen neuen Flügel':''); break; }
  // Ab der höchsten Stufe: eigener Außenbereich vor dem Haus
  case 'anbau': { if (!b||maxStufe(b)<MAXHAUS) return nein('Hier geht kein Anbau'); if (b.s<MAXHAUS) return nein('Einen eigenen Anbau gibt es ab Stufe '+MAXHAUS); const n=b.a?b.a.n+1:ANBAU_START; if (n>ANBAU_MAX) return nein('Größer geht es nicht'); const g=wachse(s,a.id,0,b.a?1:ANBAU_START); if (!g) return nein('Vor dem Haus ist nicht genug Platz frei'); const M=anbauMaterial(b), F0=fehltMat(M); if (F0) return F0; vor(); stoffWeg(s,M); undoWeg(s,a.id); const neu_=!b.a; b.x=g.x; b.z=g.z; b.a={n,m:b.a?b.a.m:[],boden:b.a?b.a.boden:0}; e.id=a.id; e.text=neu_?'Der Anbau ist bereit. Jetzt könnt ihr ihn gestalten':'Der Anbau ist jetzt größer'; break; }
  case 'mangel': { const L=s.maengel||[], p=(v,n)=>String(v||'').replace(/(^|[\s(])"/g,'$1„').replace(/"/g,'“').replace(/&/g,'+').replace(/</g,'‹').replace(/>/g,'›').replace(/\s+/g,' ').trim().slice(0,n), text=p(a.text,400); if (!/^[a-z0-9]{6,12}$/.test(a.k)||L.some(q=>q.k===a.k)) return nein('Das steht schon auf der Liste'); if (text.length<2) return nein('Schreibt kurz dazu, was nicht stimmt'); if (L.length>=150) return nein('Die Liste ist voll. Löscht erst Erledigtes'); s.maengel=[...L,{k:a.k,d:p(a.d,60),o:p(a.o,90),text,von:p(a.von,16),am:Number.isFinite(a.am)?a.am:now}]; e.text='Notiert'; break; }
  case 'mangelWeg': { const L=(s.maengel||[]).filter(q=>q.k!==a.k); if (!/^[a-z0-9]{6,12}$/.test(a.k)) return nein('Nicht gefunden'); s.maengel=L; s.maengelWeg=[...(s.maengelWeg||[]).filter(k=>k!==a.k),a.k].slice(-300); break; }
  case 'schild': { if (!b||T.kat==='deko') return nein('Hier passt kein Schild hin'); const n=String(a.n||'').replace(/[<>&"]/g,'').trim().slice(0,NAME_MAX); if (!ganz(a.f)||!SCHILDER[a.f]) return nein('Ungültige Farbe'); if (n) { b.n=n; b.nf=a.f; } else { delete b.n; delete b.nf; } e.id=a.id; break; }
  case 'bk': { const F0=bkBauen(s,a,e,vor); if (F0) return F0; break; }
  case 'bkVersetzen': { if (!s.bk||![a.x,a.z,a.dx,a.dz].every(ganz)||![0,1,2,3].includes(a.r)) return nein('Hier steht kein Haus'); const g=bkGruppeBei(s,a.x,a.z); if (!g) return nein('Hier steht kein Haus'); if (!a.dx&&!a.dz&&!a.r) return nein('Das Haus steht schon da'); const x=bkVersatzPruefen(s,bkVersatz(s,g,a.dx,a.dz,a.r)); if (x.fehler) return nein(x.fehler); vor(); x.bk.k=s.bk.k; s.bk=x.bk; e.text='Haus versetzt'; break; }
  case 'bkTeilSchieb': { const x=bkTeilZug(s,a.von,a.nach,a.v); if (x.fehler) return nein(x.fehler); vor(); x.bk.k=s.bk.k; s.bk=x.bk; for (const v of x.offen) zurueck(s,bkMaterial(v)); bkHaengt(s,e); e.tausch=x.tausch; break; }
  case 'bkWeg': { const F0=bkAbbauen(s,a,e,vor); if (F0) return F0; break; }
  case 'bkMoebel': { const v=a.v||0, f=a.f||0, m={t:a.t,x:r2(+a.x),z:r2(+a.z),e:a.e,r:a.r,v,f,...mitW(a.w)}; if (!eigen(MOEBEL,a.t)||!mStilOk(v,f)||!winkelOk(a.t,a.w)) return nein('Dieses Möbel gibt es nicht'); if (!a.d&&level(s)<moebelAb(a.t)) return nein('Erst ab Insellevel '+moebelAb(a.t)); if (!a.d&&!mStilFrei(s,v,f)) return nein(GESPERRT); if (s.bk&&s.bk.m.length>=BK_MOEBEL) return nein('Hier steht schon genug'); if (!bkMoebelOk(s,m,-1,belegung(s))) return nein(MOEBEL[a.t].wand?'Das muss an eine geschlossene Wand':'Hier passt das nicht hin'); if (a.d) { if (!depotRaus(s,'m',mSchl({t:a.t,v,f,s:a.s}))) return nein('Davon liegt nichts mehr im Lager'); vor(); if (a.s) m.s=1; bkNeu(s).m.push(m); s.bk.n++; break; } const k=moebelpreis(null,a.t); if (s.geld<k) return arm(k); const M=moebelMat([a.t],v), F0=fehltMat(M); if (F0) return F0; vor(); zahle(k); if (bekannt(M)) stoffWeg(s,M); bkNeu(s).m.push(m); s.bk.n++; break; }
  case 'bkMoebelWeg': { const m=s.bk&&ganz(a.i)&&s.bk.m[a.i]; if (!m||m.t!==a.t) return nein('Möbel nicht gefunden'); vor(); if (a.d) { depotRein(s,'m',mSchl(m)); e.text=MOEBEL[m.t].name+' liegt jetzt im Lager'; } else if (!m.s) { s.geld+=Math.floor(moebelpreis(null,m.t)/2); moebelZurueck(s,m.t); } s.bk.m.splice(a.i,1); s.bk.n++; break; }
  case 'bkMoebelSchieb': { const m=s.bk&&ganz(a.i)&&s.bk.m[a.i]; if (!m||m.t!==a.t) return nein('Möbel nicht gefunden'); const n={...m,x:r2(+a.x),z:r2(+a.z),e:a.e===undefined?m.e:a.e,r:a.r}; if (a.w) n.w=a.w; else delete n.w; if (!bkMoebelOk(s,n,a.i,belegung(s))) return nein(MOEBEL[m.t].wand?'Das muss an eine geschlossene Wand':'Hier passt das nicht hin'); vor(); s.bk.m[a.i]=n; s.bk.n++; break; }
  // Stil oder Farbe für ein Möbel oder einen ganzen Raum. l = [[Nummer, Art], …]
  case 'bkMoebelStil': { if (!s.bk||!Array.isArray(a.l)||!a.l.length||a.l.length>BK_MOEBEL||!a.l.every(q=>Array.isArray(q)&&ganz(q[0])&&s.bk.m[q[0]]&&s.bk.m[q[0]].t===q[1])) return nein('Möbel nicht gefunden'); const L=a.l.map(q=>s.bk.m[q[0]]), v=a.v, f=a.f; if (!mStilOk(v===undefined?0:v,f===undefined?0:f)) return nein('Diesen Stil gibt es nicht'); if (L.some(m=>!mStilFrei(s,v===undefined?m.v||0:v,f===undefined?m.f||0:f,m))) return nein(GESPERRT); const M=v===undefined?{}:mstilMat(L.filter(m=>(m.v||0)!==v).length,v), F0=fehltMat(M); if (F0) return F0; if (bekannt(M)) stoffWeg(s,M); for (const q of a.l) { const m={...s.bk.m[q[0]]}; if (v!==undefined) m.v=v; if (f!==undefined) m.f=f; s.bk.m[q[0]]=m; } s.bk.n++; break; }
  case 'bkAuto': { const st=a.v||0, fa=a.f||0; if (!s.bk||![0,1,2].includes(a.e)||!ganz(a.x)||!ganz(a.z)||(a.art!==undefined&&!eigen(AUTO,a.art))) return nein('Raum nicht gefunden'); if (!mStilOk(st,fa)||!mStilFrei(s,st,fa)) return nein(GESPERRT); const r=bkRaumBei(s,a.e,a.x,a.z); if (!r) return nein('Hier ist noch kein Raum'); if (!r.zu) return nein('Der Raum braucht ringsum Wände'); const p=bkAutoPlan(s,a.e,a.x,a.z,a.art,level(s)), N=p.neu.slice(0,BK_MOEBEL-s.bk.m.length); if (!N.length) return nein('Hier passt nichts mehr dazu'); const T0=soweit(s,null,N,st); if (!T0.length) return s.geld<moebelpreis(null,N[0].t)?arm(moebelpreis(null,N[0].t)):fehltMat(moebelMat([N[0]],st)); vor(); zahle(T0.reduce((k,m)=>k+moebelpreis(null,m.t),0)); stoffWeg(s,moebelMat(T0,st)); s.bk.m.push(...T0.map(m=>({...m,v:st,f:fa}))); s.bk.n++; e.text=p.art+' eingerichtet: '+(T0.length<N.length?T0.length+' von '+N.length+' Teilen. Für den Rest fehlt noch Material':T0.length+' Teile'); break; }
  case 'bkFrei': { const q0=a.q||{}, n={o:q0.o,p:r2(+q0.p),a:r2(+q0.a),b:r2(+q0.b),e:q0.e,v:q0.v,...(q0.t===undefined||q0.t===null?{}:{t:r2(+q0.t)})}, L=s.bk&&s.bk.f||[], alt=a.i===undefined?null:ganz(a.i)&&L[a.i]; if (!bkFwOk(n)) return nein('Hier passt die Wand nicht hin'); if (a.i!==undefined&&!alt) return nein('Wand nicht gefunden'); if (!alt&&L.length>=BK_FREI) return nein('Mehr freie Wände gehen nicht'); if (!(alt&&tSchl(alt.v)===tSchl(n.v))&&level(s)<bkAb(n.v)) return nein(GESPERRT); if (level(s)<AB.farben[farbN(n.v[2])]) return nein(GESPERRT); const x=bkFwHindernis(s,n,a.i===undefined?-1:a.i,belegung(s)); if (x) return nein(x);
    const M=bkFwMat(n), A=alt?bkFwMat(alt):{}, D={}, Z={}; for (const k in M) if (M[k]>(A[k]||0)) D[k]=M[k]-(A[k]||0); for (const k in A) if (A[k]>(M[k]||0)) Z[k]=A[k]-(M[k]||0); const N=Math.ceil((n.b-n.a)/ZELLE-.01), aus=!alt&&(depotVon(s).t[tSchl(n.v)]||0)>=N; if (!aus) { const F0=fehltMat(D); if (F0) return F0; } vor(); if (aus) depotRaus(s,'t',tSchl(n.v),N); else { if (bekannt(D)) stoffWeg(s,D); zurueck(s,Z); } bkNeu(s); const f=(s.bk.f||[]).slice(); if (alt) f[a.i]=n; else { f.push(n); e.i=f.length-1; } s.bk.f=f; s.bk.n++; if (alt&&alt.o===n.o&&alt.p!==n.p) mitWand(s.bk.m,alt,n,(m,i)=>m.e===n.e&&bkMoebelOk(s,m,i,null)); bkHaengt(s,e); break; }
  case 'bkFreiWeg': { const k=s.bk&&ganz(a.i)&&(s.bk.f||[])[a.i]; if (!k) return nein('Wand nicht gefunden'); vor(); s.bk.f=s.bk.f.filter((q,j)=>j!==a.i); if (!s.bk.f.length) delete s.bk.f; if (a.d) depotRein(s,'t',tSchl(k.v),Math.ceil((k.b-k.a)/ZELLE-.01)); else zurueck(s,bkFwMat(k)); s.bk.n++; bkHaengt(s,e); break; }
  case 'abholen': { if (a.id==='bk'&&s.bk) { vor(); const g=Math.floor(s.bk.k); if (g<1) return nein('Noch nichts in der Kasse'); s.bk.k-=g; s.geld+=g; s.umsatz+=Math.ceil(g*KASSENPUNKT); e.betrag=g; e.id='bk'; break; } if (!b) return nein('Gebäude nicht gefunden'); vor(); if (Math.floor(b.k)<1) return nein('Noch nichts in der Kasse'); const g=Math.floor(b.k); b.k-=g; s.geld+=g; s.umsatz+=Math.ceil(g*KASSENPUNKT); e.betrag=g; e.id=a.id; break; }
  case 'alles': { vor(); let g=0; for (const q of s.bk?[...alle(s),s.bk]:alle(s)) { const v=Math.floor(q.k); q.k-=v; g+=v; } if (!g) return nein('Noch nichts in den Kassen'); s.geld+=g; s.umsatz+=Math.ceil(g*KASSENPUNKT); e.betrag=g; break; }
  case 'firma': { const F=eigen(FIRMEN,a.f)&&FIRMEN[a.f]; if (!F) return nein('Diese Firma gibt es nicht'); if (s.firmen&&s.firmen[a.f]) return nein('Diese Firma ist schon da'); const p=standort(s).summe; if (p<F.ruf) return nein(F.name+' kommt erst ab '+F.ruf+' Standortpunkten'); if (s.geld<F.kosten) return arm(F.kosten); vor(); zahle(F.kosten); s.firmen=s.firmen||{}; s.firmen[a.f]=1; e.text=F.name+' zieht auf eure Insel'; break; }
  case 'anreiz': { const X=eigen(ANREIZE,a.x)&&ANREIZE[a.x]; if (!X) return nein('Das gibt es nicht'); if (s.anreiz&&s.anreiz[a.x]) return nein('Das habt ihr schon'); if (s.geld<X.kosten) return arm(X.kosten); vor(); zahle(X.kosten); s.anreiz=s.anreiz||{}; s.anreiz[a.x]=1; e.text=X.name+': +'+X.punkte+' Standortpunkte'; break; }
  case 'planen': { if (stellen(s).length>=STELLEN_MAX) return nein('Mehr als '+STELLEN_MAX+' Baustellen gleichzeitig gehen nicht'); const f=a.st?strandplan(s,a.f):planOrdnen(s,a.f); if (!f) return nein(a.st?'Hier ist kein Strand':'Diese Fläche geht nicht'); const p=Math.round(landpreis(s,f.length)*(a.st?STRANDTEIL:1)/10)*10, k=vermessung(p); if (s.geld<k) return arm(k); vor(); zahle(k); s.stellen=stellen(s); s.snr=(s.snr||0)+1; s.stellen.push({id:s.snr,f,ph:a.st?1:0,fa:null,von:0,bis:0,p,...(a.st?{st:1}:{})}); e.id=s.snr; e.text=(a.st?'Strand abgesteckt: ':'Neue Fläche vermessen: ')+(f.length*64)+' m²'; break; }
  case 'auftrag': { const q=stellen(s).find(q=>q.id===a.nr), F=eigen(FIRMEN,a.f)&&FIRMEN[a.f]; if (!q) return nein('Baustelle nicht gefunden'); if (q.fa) return nein('Hier wird schon gearbeitet'); if (!F||!s.firmen||!s.firmen[a.f]) return nein('Diese Firma ist noch nicht auf der Insel'); if (F.g!==SCHRITTE[q.ph].g) return nein('Das kann diese Firma nicht'); if (beschaeftigt(s,a.f)) return nein(F.name+' arbeitet gerade woanders'); const k=schrittpreis(q,a.f); if (s.geld<k) return arm(k); vor(); zahle(k); q.fa=a.f; q.von=now; q.bis=now+schrittdauer(q,a.f); e.text=F.name+' fängt an'; break; }
  case 'schrittFertig': { const q=stellen(s).find(q=>q.id===a.nr); if (!q||!q.fa||now<q.bis) return nein('Noch nicht fertig'); vor(); const n=SCHRITTE[q.ph].name; q.ph++; q.fa=null; q.von=q.bis=0; if (q.ph>=SCHRITTE.length) { for (const k of q.f) s.land[k]=1; s.stellen=s.stellen.filter(x=>x!==q); s.stat.neuland=(s.stat.neuland||0)+1; e.text='Geschafft! '+(q.f.length*64)+' m² neues Bauland'; } else e.text='Fertig: '+n; break; }
  case 'planWeg': { const q=stellen(s).find(q=>q.id===a.nr); if (!q||q.ph>(q.st?1:0)||q.fa) return nein('Diese Baustelle läuft schon'); s.stellen=s.stellen.filter(x=>x!==q); e.text='Fläche verworfen'; break; }
  case 'moebel': { const et=a.et||0, q=b&&innen(b,et); if (!q) return nein('Hier gibt es kein Zimmer'); if (!eigen(MOEBEL,a.t)) return nein('Dieses Möbel gibt es nicht'); if (!a.d&&level(s)<moebelAb(a.t)) return nein('Erst ab Insellevel '+moebelAb(a.t)); if (!passt(b,a.t,et)) return nein('Das passt nicht in dieses Gebäude'); if (q.m.length>=MOEBEL_MAX) return nein('Hier steht schon genug'); if (!frei(q,a.t,a.x,a.z,a.r,undefined,a.w)) return nein(MOEBEL[a.t].wand?'Das muss an eine freie Wand':'Hier passt das nicht hin'); const v=a.v||0,f=a.f||0; if (!mStilOk(v,f)) return nein('Diesen Stil gibt es nicht'); if (a.d) { if (!depotRaus(s,'m',mSchl({t:a.t,v,f,s:a.s}))) return nein('Davon liegt nichts mehr im Lager'); eigenerGrund(b,et).m.push({t:a.t,x:r2(a.x),z:r2(a.z),r:a.r,v,f,...mitW(a.w),...(a.s?{s:1}:{})}); break; } const k=moebelpreis(b,a.t); if (s.geld<k) return arm(k); if (!mStilFrei(s,v,f)) return nein(GESPERRT); const Mm=moebelMat([a.t],v), Fm=fehltMat(Mm); if (Fm) return Fm; vor(); zahle(k); if (bekannt(Mm)) stoffWeg(s,Mm); eigenerGrund(b,et).m.push({t:a.t,x:r2(a.x),z:r2(a.z),r:a.r,v,f,...mitW(a.w)}); break; }
  case 'moebelStil': { const et=a.et||0, q=b&&innen(b,et); if (!q||!ganz(a.i)||!q.m[a.i]) return nein('Möbel nicht gefunden'); if (!mStilOk(a.v,a.f)) return nein('Diesen Stil gibt es nicht'); if (!mStilFrei(s,a.v,a.f,q.m[a.i])) return nein(GESPERRT); const Mm=(q.m[a.i].v||0)===a.v?{}:mstilMat(1,a.v), Fm=fehltMat(Mm); if (Fm) return Fm; if (bekannt(Mm)) stoffWeg(s,Mm); const m=eigenerGrund(b,et).m[a.i]; m.v=a.v; m.f=a.f; break; }
  // Alle Räume eines Geschosses einrichten (kauf) und im gewählten Stil gestalten
  // Innentüren im ganzen Haus: nur das Aussehen
  case 'tuerart': if (!b||!innen(b,0)) return nein('Gebäude nicht gefunden'); if (!ganz(a.v)||!TUEREN[a.v]) return nein('Diese Tür gibt es nicht'); if (level(s)<AB.tueren[a.v]&&a.v!==(b.tb||0)) return nein(GESPERRT); if (a.v) b.tb=a.v; else delete b.tb; break;
  case 'zimmerstil': { const et=a.et||0, z=ganz(a.st)&&ZSTILE[a.st], q=b&&innen(b,et); if (!q||q.garten||!z) return nein('Ungültige Auswahl'); if (level(s)<AB.zstile[a.st]&&!(a.kauf&&q.wand===z.wand&&q.boden===z.boden&&q.must===z.must)) return nein(GESPERRT);
    if (a.kauf) { const p=paket(b,level(s),et); if (!p.neu.length) return nein('Hier ist schon alles eingerichtet'); const gl=q.wand===z.wand&&q.boden===z.boden&&q.must===z.must, sv=gl?z.v:0, sf=gl?z.f:0, T0=soweit(s,b,p.neu,sv); if (!T0.length) return s.geld<moebelpreis(b,p.neu[0].t)?arm(moebelpreis(b,p.neu[0].t)):fehltMat(moebelMat([p.neu[0]],sv)); vor(); zahle(T0.reduce((k,m)=>k+moebelpreis(b,m.t),0)); stoffWeg(s,moebelMat(T0,sv)); eigenerGrund(b,et).m.push(...T0.map(m=>({...m,v:sv,f:sf}))); e.text=T0.length<p.neu.length?T0.length+' von '+p.neu.length+' Teilen eingerichtet. Für den Rest fehlt noch Material':T0.length+' Teile eingerichtet'; break; }
    { const M=bodenMaterial(s,bodenZahl(q,z.boden,null)-[...Array(q.W*q.D).keys()].filter(i=>zellStil(q,i%q.W,Math.floor(i/q.W))%10===3&&z.boden!==3).length,z.boden), Ms=mstilMat(q.m.filter(m=>!m.s&&(m.v||0)!==z.v).length,z.v); for (const k in Ms) M[k]=(M[k]||0)+Ms[k]; const F0=fehltMat(M); if (F0) return F0; if (bekannt(M)) stoffWeg(s,M); }
    const H=eigenerGrund(b,et); for (const k in H.g.c) H.g.c[k]=z.wand*100+z.must*10+(H.g.c[k]%10===3?3:z.boden);   // Fliesen bleiben Fliesen
    H.wand=z.wand; H.must=z.must; H.boden=z.boden; for (const m of H.m) { m.v=z.v; m.f=z.f; } break; }
  // Einen Raum passend zu seiner Nutzung einrichten
  case 'autoRaum': { const et=a.et||0; if (!b||!innen(b,et)) return nein('Raum nicht gefunden'); if (a.art!==undefined&&!eigen(AUTO,a.art)) return nein('Diese Raumart gibt es nicht'); const st=a.v||0, fa=a.f||0; if (!mStilOk(st,fa)||!mStilFrei(s,st,fa)) return nein(GESPERRT); const p=autoPlan(b,et,a.x,a.z,a.art,level(s)); if (!p.neu.length) return nein('Hier passt nichts mehr dazu'); const T0=soweit(s,b,p.neu,st); if (!T0.length) return s.geld<moebelpreis(b,p.neu[0].t)?arm(moebelpreis(b,p.neu[0].t)):fehltMat(moebelMat([p.neu[0]],st)); vor(); zahle(T0.reduce((k,m)=>k+moebelpreis(b,m.t),0)); stoffWeg(s,moebelMat(T0,st)); eigenerGrund(b,et).m.push(...T0.map(m=>({...m,v:st,f:fa}))); e.text=p.art+' eingerichtet: '+(T0.length<p.neu.length?T0.length+' von '+p.neu.length+' Teilen. Für den Rest fehlt noch Material':T0.length+' Teile'); break; }
  case 'moebelWeg': { const et=a.et||0, q=b&&innen(b,et); if (!q||!ganz(a.i)||!q.m[a.i]) return nein('Möbel nicht gefunden'); vor(); const H=eigenerGrund(b,et); if (a.d) { depotRein(s,'m',mSchl(H.m[a.i])); e.text=MOEBEL[H.m[a.i].t].name+' liegt jetzt im Lager'; } else if (!H.m[a.i].s) { s.geld+=Math.floor(moebelpreis(b,H.m[a.i].t)/2); moebelZurueck(s,H.m[a.i].t); } H.m.splice(a.i,1); break; }
  case 'moebelSchieb': { const et=a.et||0, q=b&&innen(b,et), m=q&&ganz(a.i)&&q.m[a.i]; if (!m) return nein('Möbel nicht gefunden'); if (!frei(q,m.t,a.x,a.z,a.r,a.i,a.w)) return nein('Hier passt das nicht hin'); { const k=eigenerGrund(b,et).m[a.i]; Object.assign(k,{x:r2(a.x),z:r2(a.z),r:a.r}); if (a.w) k.w=a.w; else delete k.w; } break; }
  // Freie Wand setzen (i = vorhandene ändern, e = Wandstücke im Raster, die sie ersetzt)
  case 'fwand': { const et=a.et||0, q=b&&innen(b,et); if (!q||q.garten||!a.q) return nein('Ungültige Auswahl'); const n=fwRein(a.q), i=ganz(a.i)?a.i:-1, alt=q.f[i], E=Array.isArray(a.e)?[...new Set(a.e)].slice(0,40):[]; if (!fwOk(n,q.W,q.D)) return nein('Hier passt die Wand nicht hin'); if (a.i!==undefined&&!alt) return nein('Wand nicht gefunden'); if (E.some(k=>!kante(q,k)||!q.w[k])) return nein('Wand nicht gefunden'); if (!alt&&q.f.length>=FW_MAX) return nein('Mehr freie Wände gehen hier nicht'); if (n.g&&level(s)<2) return nein('Glas gibt es ab Insellevel 2');
    const w={...q.w}; for (const k of E) delete w[k]; const x=fwHindernis({...q,w,f:q.f.filter((k,j)=>j!==i)},n); if (x) return nein(x); const l=Math.ceil(n.b-n.a-.01), da=alt?(!!alt.g===!!n.g?Math.ceil(alt.b-alt.a-.01):0):n.g?0:E.length, brauch=Math.max(0,l-da), aus=Math.min(brauch,depotVon(s).t[n.g?'ig':'iw']||0), M=brauch-aus>0?(n.g?{glas:brauch-aus}:wandMaterial(s,brauch-aus,1)):{}, F0=fehltMat(M); if (F0) return F0;
    vor(); if (bekannt(M)) stoffWeg(s,M); if (aus) depotRaus(s,'t',n.g?'ig':'iw',aus); if (da>l) depotRein(s,'t',n.g?'ig':'iw',da-l); else if (alt&&!!alt.g!==!!n.g) depotRein(s,'t',alt.g?'ig':'iw',Math.ceil(alt.b-alt.a-.01)); const H=eigenerGrund(b,et); for (const k of E) delete H.g.w[k]; H.g.f=(H.g.f||[]).slice(); if (alt) H.g.f[i]=n; else { H.g.f.push(n); e.i=H.g.f.length-1; } { const k0=E.length&&E[0].split(','), von=alt?alt:k0&&k0[0]===n.o?{o:n.o,p:+k0[n.o==='v'?1:2]}:null; if (von&&von.o===n.o&&von.p!==n.p) mitWand(H.m,von,n,(m,i)=>moebelFrei(b,m.t,m.x,m.z,m.r,i,et,m.w)); } haengtNoch(s,b,et,e); e.id=a.id; break; }
  case 'fwandWeg': { const et=a.et||0, q=b&&innen(b,et), k=q&&ganz(a.i)&&q.f[a.i]; if (!k) return nein('Wand nicht gefunden'); vor(); const H=eigenerGrund(b,et); H.g.f=H.g.f.filter((x,j)=>j!==a.i); if (!H.g.f.length) delete H.g.f; depotRein(s,'t',k.g?'ig':'iw',Math.ceil(k.b-k.a-.01)); haengtNoch(s,b,et,e); e.text=e.text||'Die Wand liegt jetzt im Lager'; e.id=a.id; break; }
  case 'rueck': { const F0=zurueckNehmen(s,a.id,a.et||0,now); if (F0) return F0; e.id=a.id; e.text='Schritt rückgängig gemacht'; break; }
  // Eingelagertes verkaufen
  case 'depotWeg': { const D=depotVon(s), m=a.art==='m'; if (typeof a.k!=='string'||!['m','t'].includes(a.art)||!eigen(D[a.art],a.k)) return nein('Das liegt nicht im Lager'); vor(); depotRaus(s,a.art,a.k); if (m) { const q=mAus(a.k); if (!q.s) { e.betrag=Math.floor(moebelpreis(null,q.t)/2); s.geld+=e.betrag; moebelZurueck(s,q.t); } } else if (a.k[0]!=='i') zurueck(s,bkMaterial(a.k+'0')); break; }
  // Liegen vermieten
  case 'miete': { if (!ganz(a.p)||!MIETE[a.p]||(!a.alle&&(!b||b.t!=='liege'))) return nein('Ungültige Auswahl'); vor(); for (const q of a.alle?alle(s).filter(q=>q.t==='liege'):[b]) q.mp=a.p; e.text=a.p?'Miete: '+MIETE[a.p].name:'Die Liege ist jetzt kostenlos'; break; }
  // art 1 = Wand ziehen, 2 = Tür einsetzen, 0 = einreißen
  case 'wand': { const et=a.et||0, q=b&&innen(b,et); if (!q||q.garten||![0,1,2].includes(a.art)||!Array.isArray(a.e)||!a.e.length||a.e.length>40) return nein('Ungültige Auswahl'); for (const k of a.e) if (!kante(q,k)) return nein('Außenwände bleiben stehen'); const E=[...new Set(a.e)].filter(k=>a.art?q.w[k]!==a.art:q.w[k]);
    if (a.art===2&&E.some(k=>!q.w[k])) return nein('Für eine Tür braucht ihr erst eine Wand'); if (!E.length) return nein(a.art?'Hier steht das schon':'Hier ist keine Wand');
    if (a.art===1) { const G=q.m.filter(m=>schicht(m.t)!==2), Tr=[q.auf,q.ab].filter(Boolean).map(treppenRechteck); for (const k of E) { const [o,x,z]=kante(q,k), R=o==='v'?[x-.04,z,x+.04,z+1]:[x,z-.04,x+1,z+.04]; if (Tr.some(T=>trifft(T,R,.05))) return nein('Hier ist die Treppe'); if (G.some(k=>{ const m=fuss(k); return (o==='v'?x>m[0]+.01&&x<m[2]-.01:z>m[1]+.01&&z<m[3]-.01)&&imWeg(k,R); })) return nein('Da stehen Möbel im Weg'); } }
    const nW=E.filter(k=>!q.w[k]).length, aus=a.art===1?Math.min(nW,depotVon(s).t.iw||0):0, M=wandMaterial(s,nW-aus,a.art), F0=fehltMat(M); if (F0) return F0; vor(); if (bekannt(M)) stoffWeg(s,M); if (aus) depotRaus(s,'t','iw',aus); if (!a.art&&a.d) { depotRein(s,'t','iw',E.length); e.text=E.length+' m Wand liegen jetzt im Lager'; } const H=eigenerGrund(b,et); for (const k of E) if (a.art) H.g.w[k]=a.art; else delete H.g.w[k];
    if (a.art!==1) haengtNoch(s,b,et,e); e.id=a.id; break; }
  // Treppe an eine andere Stelle setzen
  case 'treppe': { if (!b||!innen(b)||geschosse(b)<2) return nein('Dieses Haus hat nur ein Geschoss'); const tr={x:a.x,z:a.z,r:a.r}, P=GRUND[b.t].g, W=P[0]+3*(b.e||0); if (!ganz(a.x)||!ganz(a.z)||![0,1].includes(a.r)||a.x<0||a.z<0||a.x+3>W||a.z>=P[1]) return nein('Hier passt die Treppe nicht hin'); const F=treppenFelder(tr); if ([F.an,F.aus].some(c=>c[0]<0||c[0]>=W)) return nein('Vor und hinter der Treppe muss ein Feld frei sein');
    for (let i=0;i<geschosse(b);i++) { if (i&&!(halter(b,i)&&halter(b,i).g)) continue; const q=innen(b,i), R=treppenRechteck(tr); if ([1,2].some(j=>q.w['v,'+(a.x+j)+','+a.z])||q.m.some(m=>schicht(m.t)!==2&&trifft(fuss(m),R))) return nein(i?'Im '+i+'. Stock ist dort etwas im Weg':'Da steht etwas im Weg'); }
    eigenerGrund(b); b.tr=tr; undoWeg(s,a.id); break; }
  case 'raum': { const et=a.et||0, q=b&&innen(b,et); if (q&&q.garten) { if (!ganz(a.boden)||!GBODEN[a.boden]) return nein('Ungültige Auswahl'); b.a.boden=a.boden; break; }
    if (!q||![a.wand,a.boden,a.must||0].every(ganz)||!WAENDE[a.wand]||!BOEDEN[a.boden]||!MUSTER[a.must||0]) return nein('Ungültige Auswahl'); const st=a.wand*100+(a.must||0)*10+a.boden, l=level(s), alt=a.x!==undefined&&a.x>=0&&a.z>=0?zellStil(q,a.x,a.z):q.wand*100+q.must*10+q.boden; if ((l<AB.waende[a.wand]&&a.wand!==Math.floor(alt/100))||(l<AB.muster[a.must||0]&&(a.must||0)!==Math.floor(alt/10)%10)||(l<AB.boeden[a.boden]&&a.boden!==alt%10)) return nein(GESPERRT);
    { const L=a.x!==undefined?raumVon(q,a.x,a.z):null, M=bodenMaterial(s,bodenZahl(q,a.boden,L),a.boden), F0=fehltMat(M); if (F0) return F0; if (bekannt(M)) stoffWeg(s,M); }
    if (a.x!==undefined) { const L=raumVon(q,a.x,a.z); if (!L.length) return nein('Raum nicht gefunden'); const H=eigenerGrund(b,et); for (const c of L) H.g.c[c.join()]=st; break; } const H=eigenerGrund(b,et); H.g.c={}; H.must=a.must||0; H.wand=a.wand; H.boden=a.boden; break; }
  // Wilde Bäume fällen, Felsen abbauen, neu pflanzen
  case 'faellen': { if (!ganz(a.x)||!ganz(a.z)) return nein('Ungültige Stelle'); const w=wildArt(s,belegung(s),a.x,a.z), k=a.x+','+a.z; if (w!=='baum'&&w!=='stein') return nein('Hier gibt es nichts abzubauen'); if (w==='baum'&&baumReif(s,a.x,a.z,now)<1) return nein(s.natur[k]===0?'Hier steht nur noch der Stumpf':'Dieser Baum wächst noch');
    const r=w==='baum'?'stamm':'stein', n=w==='baum'?BAUM_STAMM:FELS_STEIN; if ((lagerVon(s)[r]||0)+n>lagerMax(s)) return nein('Das Lager ist voll'); const Wz={[w==='baum'?'axt':'spitzhacke']:1}, F0=fehltWz(Wz); if (F0) return F0; vor(); stoffWeg(s,Wz); stoffRein(s,r,n); s.natur=s.natur||{}; s.natur[k]=w==='baum'?0:-1; if (w==='baum') s.stat.baum=(s.stat.baum||0)+1; e.text='+'+n+' '+STOFFE[r].name; e.stoff=1; break; }
  case 'setzen': { const k=a.x+','+a.z; if (!ganz(a.x)||!ganz(a.z)||!s.natur||s.natur[k]!==0) return nein('Hier ist kein Baumstumpf'); if (wildArt(s,belegung(s),a.x,a.z)!=='baum') return nein('Hier ist kein Platz mehr'); const F0=fehltWz({schaufel:1}); if (F0) return F0; vor(); stoffWeg(s,{schaufel:1}); s.natur[k]=now; s.stat.gepflanzt=(s.stat.gepflanzt||0)+1; e.text='Neuer Baum gepflanzt'; break; }
  // Grube oder Forst abernten, Forst neu bepflanzen
  case 'ernten': { if (!b||!(GRUBEN[b.t]||istFeld(b.t))) return nein('Hier gibt es nichts zu holen'); if (istFeld(b.t)) { const F=FELDER[b.t]; if (!b.z0) return nein('Hier müsst ihr erst neu pflanzen'); if (forstReif(b,now)<1) return nein('Hier wächst es noch'); const g=forstMenge(b); if ((lagerVon(s)[F.r]||0)+g>lagerMax(s)) return nein('Das Lager ist zu voll für '+g+' '+STOFFE[F.r].name); const Wz={[F.wz]:forstAxt(b)}, F0=fehltWz(Wz); if (F0) return F0; vor(); stoffWeg(s,Wz); const n=stoffRein(s,F.r,g+(a.hand?Math.round(g*HANDARBEIT):0)); b.z0=F.bleibt?now:0; e.text='+'+n+' '+STOFFE[F.r].name; e.r=F.r; e.n=n; }
    else { const da=grubeDa(b,now), r=GRUBEN[b.t].r; if (da<1) return nein('Hier ist noch nichts fertig'); if ((lagerVon(s)[r]||0)>=lagerMax(s)) return nein('Das Lager ist voll'); const wz=GRUBEN[b.t].wz, F0=fehltWz({[wz]:1}); if (F0) return F0; vor(); const n=stoffRein(s,r,Math.min(da,(s.lager||lagerVon(s))[wz]*SCHLAG)); stoffWeg(s,{[wz]:schlaege(n)}); b.z0=now-(da-n)*grubeTakt(b); const x=a.hand?stoffRein(s,r,Math.round(n*HANDARBEIT)):0; e.text='+'+(n+x)+' '+STOFFE[r].name; e.r=r; e.n=n+x; } e.id=a.id; e.stoff=1; break; }
  case 'pflanzen': { if (!b||!istFeld(b.t)) return nein('Das geht nur auf Feldern und im Forst'); if (b.z0) return nein('Hier wächst schon etwas'); const Wz={schaufel:forstSchaufel(b)}, F0=fehltWz(Wz); if (F0) return F0; vor(); stoffWeg(s,Wz); b.z0=now; s.stat.gepflanzt=(s.stat.gepflanzt||0)+4; e.id=a.id; e.text=b.t==='forst'?'Neue Bäume gepflanzt':'Neu bepflanzt'; break; }
  // Auftrag im Werk starten, fertige Ware holen
  case 'werk': { const Z=eigen(REZEPTE,a.r)&&REZEPTE[a.r]; if (!b||!Z||Z.werk!==b.t) return nein('Das wird hier nicht hergestellt'); if (level(s)<STOFFE[a.r].ab) return nein('Erst ab Insellevel '+STOFFE[a.r].ab); const W=b.w||[], n=a.n||1; if (!ganz(n)||n<1||W.length+n>werkPlatz(b)) return nein('Hier ist kein Platz für weitere Aufträge');
    const M={}; for (const k in Z.in) M[k]=Z.in[k]*n; const F0=fehltMat(M); if (F0) return F0; vor(); stoffWeg(s,M); b.w=W.slice(); let t=Math.max(now,W.length?W[W.length-1].bis:0); for (let i=0;i<n;i++) { t+=werkDauer(b,a.r); b.w.push({r:a.r,bis:t}); } s.stat.saegt=(s.stat.saegt||0)+n; e.id=a.id; break; }
  case 'werkHolen': { if (!b||!b.w) return nein('Hier ist nichts fertig'); if (!werkFertig(b,now).length) return nein('Hier ist noch nichts fertig'); const o={}; vor(); b.w=b.w.filter(q=>{ const n=REZEPTE[q.r].n; if (q.bis>now||(lagerVon(s)[q.r]||0)+n>lagerMax(s)) return true; stoffRein(s,q.r,n); o[q.r]=(o[q.r]||0)+n; s.umsatz+=REZEPTE[q.r].min*3; s.stat.her=(s.stat.her||0)+(STOFFE[q.r].wz?0:n); return false; }); if (!bekannt(o)) return nein('Das Lager ist voll'); e.id=a.id; e.stoff=1; e.text='+'+stoffText(o); break; }
  // Alles Fertige auf einmal ins Lager
  case 'einsammeln': { const o={}; vor(); for (const id of Object.keys(s.bauten).sort((x,y)=>x.slice(1)-y.slice(1))) { const q=s.bauten[id], plus=(k,n)=>{ o[k]=(o[k]||0)+n; }, L=k=>lagerVon(s)[k]||0;
      if (GRUBEN[q.t]) { const da=grubeDa(q,now), r=GRUBEN[q.t].r, wz=GRUBEN[q.t].wz, n=da?stoffRein(s,r,Math.min(da,L(wz)*SCHLAG)):0; if (n) { stoffWeg(s,{[wz]:schlaege(n)}); q.z0=now-(da-n)*grubeTakt(q); plus(r,n); } }
      else if (istFeld(q.t)&&forstReif(q,now)>=1&&L(FELDER[q.t].r)+forstMenge(q)<=lagerMax(s)&&L(FELDER[q.t].wz)>=forstAxt(q)) { const F=FELDER[q.t]; stoffWeg(s,{[F.wz]:forstAxt(q)}); stoffRein(s,F.r,forstMenge(q)); plus(F.r,forstMenge(q)); q.z0=F.bleibt?now:0; if (!F.bleibt&&L('schaufel')>=forstSchaufel(q)) { stoffWeg(s,{schaufel:forstSchaufel(q)}); q.z0=now; s.stat.gepflanzt=(s.stat.gepflanzt||0)+4; } }
      else if (q.w&&q.w.length) q.w=q.w.filter(w=>{ const n=REZEPTE[w.r].n; if (w.bis>now||L(w.r)+n>lagerMax(s)) return true; stoffRein(s,w.r,n); plus(w.r,n); s.umsatz+=REZEPTE[w.r].min*3; s.stat.her=(s.stat.her||0)+(STOFFE[w.r].wz?0:n); return false; }); }
    if (!bekannt(o)) return nein('Noch nichts fertig'); e.stoff=1; e.text='+'+stoffText(o); break; }
  // Katalog: Waren vom Festland bestellen, eine Fähre bringt sie
  case 'bestellen': { if (s.import) return nein(now<s.import.bis?'Die Fähre ist schon unterwegs':'Holt erst eure letzte Lieferung ab'); const m={}; let n=0, k=0; if (!a.m||typeof a.m!=='object') return nein('Der Korb ist leer'); for (const x in a.m) { if (!eigen(STOFFE,x)||!ganz(a.m[x])||a.m[x]<1) return nein('Ungültige Bestellung'); if (STOFFE[x].ab>level(s)) return nein('Erst ab Insellevel '+STOFFE[x].ab); if (a.m[x]>lagerMax(s)) return nein('Ins Lager passen nur '+lagerMax(s)+' Stück von jeder Sorte'); m[x]=a.m[x]; n+=m[x]; k+=m[x]*importPreis(s,x); } if (!n) return nein('Der Korb ist leer'); if (n>IMPORT_MAX) return nein('Auf die Fähre passen '+IMPORT_MAX+' Stück'); if (s.geld<k) return arm(k); vor(); zahle(k); s.import={m,bis:now+IMPORT_DAUER}; s.stat.import=(s.stat.import||0)+1; e.text='Bestellt! Die Fähre kommt in '+IMPORT_DAUER/60000+' Minuten'; break; }
  case 'importHolen': { const q=s.import; if (!q) return nein('Keine Lieferung unterwegs'); if (now<q.bis) return nein('Die Fähre ist noch unterwegs'); for (const k in q.m) if ((lagerVon(s)[k]||0)+q.m[k]>lagerMax(s)) return nein('Das Lager ist zu voll für diese Lieferung'); vor(); for (const k in q.m) stoffRein(s,k,q.m[k]); e.text='Lieferung: '+stoffText(q.m); e.stoff=1; delete s.import; break; }
  case 'liefern': { const L=fracht(s).map(q=>({...q})), i=L.findIndex(q=>q.nr===a.nr), q=L[i]; if (!q) return nein('Diesen Auftrag gibt es nicht mehr'); if (now<q.ab) return nein('Das nächste Schiff ist noch unterwegs'); const F0=fehltMat(q.m); if (F0) return F0; vor(); stoffWeg(s,q.m); s.geld+=q.lohn; s.umsatz+=Math.round(q.lohn*PUNKT); s.ruf=Math.min(100,ruf(s)+.5); s.stat.fracht=(s.stat.fracht||0)+1; L[i]=frachtNeu(s,Math.max(...L.map(x=>x.nr))+1,now+FRACHT_WARTE); s.fracht=L; e.betrag=q.lohn; e.text='Fähre beladen'; break; }
  case 'ablehnen': { const L=fracht(s).map(q=>({...q})), i=L.findIndex(q=>q.nr===a.nr); if (i<0||now<L[i].ab) return nein('Diesen Auftrag gibt es nicht'); vor(); L[i]=frachtNeu(s,Math.max(...L.map(x=>x.nr))+1,now+FRACHT_WARTE); s.fracht=L; break; }
  case 'preis': if (!PREISE[a.p]||!ganz(a.p)) return nein('Ungültiger Preis'); vor(); s.preis=a.p; break;
  case 'einstellen': { const P=eigen(PERSONAL,a.r)&&PERSONAL[a.r]; if (!P) return nein('Diese Stelle gibt es nicht'); if (level(s)<P.ab) return nein('Erst ab Insellevel '+P.ab); const q=team(s,a.r); if (q.n>=P.max) return nein('Dieses Team ist schon komplett');
    const k=einstellpreis(s,a.r); if (s.geld<k) return arm(k); vor(); zahle(k); s.team=s.team||{}; s.team[a.r]={n:q.n+1,st:q.st}; e.text=P.eine+' eingestellt'; break; }
  case 'entlassen': { const P=eigen(PERSONAL,a.r)&&PERSONAL[a.r]; if (!P||team(s,a.r).n<1) return nein('Hier arbeitet niemand'); vor(); s.team[a.r].n--; e.text=P.eine+' verabschiedet'; break; }
  case 'schulen': { const P=eigen(PERSONAL,a.r)&&PERSONAL[a.r]; if (!P||team(s,a.r).n<1) return nein('Hier arbeitet niemand'); if (P.max<2||s.team[a.r].st>=SCHULUNG_MAX) return nein('Mehr Schulung gibt es nicht'); const k=schulpreis(s,a.r); if (s.geld<k) return arm(k); vor(); zahle(k); s.team[a.r].st++; e.text=P.name+': Schulung geschafft'; break; }
  case 'extra': { const X=eigen(EXTRAS,a.x)&&EXTRAS[a.x]; if (!X) return nein('Das gibt es nicht'); if (level(s)<X.ab) return nein('Erst ab Insellevel '+X.ab); if (hat(s,a.x)) return nein('Das habt ihr schon'); if (s.geld<X.kosten) return arm(X.kosten); vor(); zahle(X.kosten); s.extra=s.extra||{}; s.extra[a.x]=1; e.text=X.name+' ist da'; break; }
  case 'aufheben': { vor(); const i=(s.muell||[]).indexOf(a.nr); if (i<0) return nein('Schon weggeräumt'); s.muell.splice(i,1); s.sauber=Math.min(100,s.sauber+5); s.umwelt=Math.min(100,s.umwelt+1); s.stat.muell=(s.stat.muell||0)+1; e.betrag=5+level(s)*2; s.geld+=e.betrag; break; }
  case 'name': { const n=String(a.name||'').replace(/[<>&"]/g,'').trim().slice(0,28); if (!n) return nein('Bitte einen Namen eingeben'); s.name=n; break; }
  case 'wunschNeu': { if (s.wunsch&&now<s.wunsch.bis) return nein('Es gibt schon einen Wunsch'); const G=werte(s,wetter(s,now)).gaeste, w=[...new Set(alle(s).filter(q=>wetterFaktor(q.t,wetter(s,now))>0).map(q=>BAUTEN[q.t].ware).filter(Boolean))].sort(); w.push('spass'); if (G<1) return nein('Noch keine Wünsche'); const z=(s.wnr*7919+s.rev*31)>>>0; s.wunsch={id:s.wnr++,gast:z%Math.min(G,SICHTBAR),ware:w[z%w.length],bis:now+240000}; break; }
  // Ein Duell beginnt: Der Gast wartet so lange, bis es entschieden ist
  case 'wunschHalten': { const q=s.wunsch; if (!q||q.id!==a.nr||now>q.bis) return nein('Der Wunsch ist vorbei'); q.bis=now+900000; q.spiel=1; break; }
  case 'wunschFrei': { const q=s.wunsch; if (!q||q.id!==a.nr||!q.spiel) return nein('Der Wunsch ist vorbei'); delete q.spiel; q.bis=now+120000; break; }
  // Duell entschieden. sieg: 1 = gewonnen, 0 = verloren, .5 = unentschieden; zu zweit zählt nur, wer gewonnen hat (wer)
  case 'duell': { const q=s.wunsch; if (!q||q.id!==a.nr||now>q.bis) return nein('Der Wunsch ist vorbei'); if (!DUELLE[a.art]||![0,.5,1].includes(a.sieg)) return nein('Ungültiges Duell'); const duo=!!a.duo, lieb=duellLieb(q)===a.art; e.betrag=Math.round((6+level(s)*4)*EURO*(duo?2:a.sieg===1?1.2:a.sieg?.9:.5)*(lieb?1.25:1)*(1+.2*stufeVon(s,'zuhause'))); vor(); s.geld+=e.betrag; s.umsatz+=Math.round(e.betrag*PUNKT); s.stat.wuensche++; e.duo=duo; e.sieg=a.sieg; e.wer=String(a.wer||'').slice(0,16); s.stat.duelle=(s.stat.duelle||0)+1;
    if (duo||a.sieg===1) { const K=Object.keys(STOFFE).filter(k=>STOFFE[k].ab<=level(s)&&!STOFFE[k].wz&&!STOFFE[k].roh), z=Math.floor(mische((q.id*131+17)|0)*K.length); e.geschenk={[K[z]]:stoffRein(s,K[z],duo?5:3)}; }
    if (duo&&a.sieg!==.5) { const w=String(a.wer||'').replace(/[<>&"]/g,'').trim().slice(0,16); if (w) { s.siege={...(s.siege||{})}; if (eigen(s.siege,w)||Object.keys(s.siege).length<8) s.siege[w]=(s.siege[w]||0)+1; } }
    s.wunsch=null; break; }
  case 'wunsch': { const q=s.wunsch; if (!q||q.id!==a.nr||now>q.bis) return nein('Der Wunsch ist vorbei'); if (a.ware!==q.ware||q.ware==='spass'||q.spiel) return nein('Das war nicht gewünscht'); e.betrag=Math.round((6+level(s)*4)*EURO*(a.zuzweit?2:1)*(1+.2*stufeVon(s,'zuhause'))); s.geld+=e.betrag; s.umsatz+=Math.round(e.betrag*PUNKT); s.stat.wuensche++; s.wunsch=null; e.text=a.zuzweit?'Zu zweit geschafft: doppeltes Trinkgeld!':'Gast glücklich gemacht'; break; }
  // Gästefeed: neuer Beitrag, Antwort
  case 'feedNeu': { const F=s.feed||[]; if (F.length&&now-F[F.length-1].z<FEED_ABSTAND) return nein('Noch nichts Neues'); vor(); const w=werte(s,wetter(s,now)); if (w.gaeste<1) return nein('Noch keine Gäste'); s.fnr=(s.fnr||0)+1; const h=(q)=>mische((s.fnr*7919+q*104729+s.rev*31)|0);
    for (const q of F) if (q.a==='kuemmern'&&now>=q.bis) { q.a=w.fak[q.k]>=Math.min(.9,q.w+.06)?'gehalten':'offen'; if (q.a==='gehalten') { s.ruf=Math.min(100,ruf(s)+5); q.lohn=(6+level(s)*3)*EURO; s.geld+=q.lohn; e.text='Versprechen gehalten: +'+q.lohn+' Münzen von '+q.n; } else s.ruf=Math.max(0,ruf(s)-6); }
    const K=Object.keys(GEWICHT); let p=h(1)*K.reduce((n,k)=>n+GEWICHT[k]*(1.25-w.fak[k]),0), k=K[0]; for (const q of K) { p-=GEWICHT[q]*(1.25-w.fak[q]); if (p<0) { k=q; break; } } const gut=w.fak[k]>=.4+h(2)*.4, H=Object.keys(s.bauten).filter(i=>s.bauten[i].k!==undefined&&(k==='zimmer'?BAUTEN[s.bauten[i].t].betten:k==='essen'?BAUTEN[s.bauten[i].t].kat==='essen':k==='spass'?BAUTEN[s.bauten[i].t].kat==='spass':0));
    s.feed=F.concat({id:s.fnr,n:FEED_NAMEN[Math.floor(h(3)*FEED_NAMEN.length)],k,g:gut?1:0,t:Math.floor(h(4)*4),z:now,...(H.length?{b:H[Math.floor(h(5)*H.length)]}:{})}).slice(-FEED_MAX); e.neu=s.fnr; break; }
  case 'antwort': { const q=(s.feed||[]).find(q=>q.id===a.nr); if (!q) return nein('Diesen Beitrag gibt es nicht mehr'); if (q.a) return nein('Darauf habt ihr schon geantwortet'); if (!['danke','gutschein','kuemmern'].includes(a.wie)||(a.wie==='danke')!==!!q.g) return nein('Diese Antwort passt nicht');
    const k=a.wie==='gutschein'?gutscheinpreis(s):0; if (s.geld<k) return arm(k); vor(); if (k) zahle(k); q.a=a.wie; if (a.wie==='kuemmern') { q.w=werte(s,wetter(s,now)).fak[q.k]; q.bis=now+FRIST; e.text='Versprochen! Ihr habt 10 Minuten Zeit'; } else { s.ruf=Math.min(100,ruf(s)+(a.wie==='danke'?1.5:2.5)); e.text=a.wie==='danke'?q.n+' freut sich über eure Antwort':q.n+' freut sich über den Gutschein'; } s.stat.antworten=(s.stat.antworten||0)+1; break; }
  default: return nein('Unbekannte Aktion'); }
  while (ZIELE[s.ziel]&&ZIELE[s.ziel].f(s)) { s.geld+=ZIELE[s.ziel].lohn; (e.ziele=e.ziele||[]).push(s.ziel); s.ziel++; }
  s.rev++; return e;
}
const SICHTBAR = 56;
const moebelOk = (m,W,D) => !!m&&eigen(MOEBEL,m.t)&&mStilOk(m.v||0,m.f||0)&&[0,1,2,3].includes(m.r)&&winkelOk(m.t,m.w)&&cm(m.x)&&cm(m.z)&&(R=>R[0]>=-.02&&R[1]>=-.02&&R[2]<=W+.02&&R[3]<=D+.02)(fuss(m));
function innenOk(b) {
  const P=eigen(GRUND,b.t)&&GRUND[b.t]; if (b.e!==undefined&&!(ganz(b.e)&&b.e>=0&&b.e<=(WUCHS[b.t]||[]).length)) return false;
  if (b.n!==undefined&&(typeof b.n!=='string'||!b.n||b.n.length>NAME_MAX||/[<>&"]/.test(b.n)||!ganz(b.nf)||!SCHILDER[b.nf])) return false;
  if (b.a!==undefined&&!(P&&maxStufe(b)===MAXHAUS&&b.a&&ganz(b.a.n)&&b.a.n>=1&&b.a.n<=ANBAU_MAX&&GBODEN[b.a.boden]&&Array.isArray(b.a.m)&&b.a.m.length<=MOEBEL_MAX&&b.a.m.every(m=>moebelOk(m,(BAUTEN[b.t].w+(b.e||0))*ZELLE,b.a.n*ZELLE)))) return false;
  if (!P) return b.g===undefined&&b.og===undefined&&b.tr===undefined; const W=P.g[0]+3*(b.e||0), D=P.g[1], q={W,D};
  if (b.tr!==undefined&&b.tr!==0&&!(b.tr&&ganz(b.tr.x)&&ganz(b.tr.z)&&[0,1].includes(b.tr.r)&&b.tr.x>=0&&b.tr.x+3<=W&&b.tr.z>=0&&b.tr.z<D)) return false;
  const H=[b.g===undefined?null:b]; if (b.og!==undefined) { if (!Array.isArray(b.og)||b.og.length>7) return false; H.push(...b.og); }
  if (b.m!==undefined&&!(Array.isArray(b.m)&&b.m.length<=400&&b.m.every(m=>moebelOk(m,W,D)))) return false;
  return H.every(h=>{ if (h===null) return true; if (!h||!h.g||!Array.isArray(h.m)||h.m.length>400||!WAENDE[h.wand]||!BOEDEN[h.boden]||!MUSTER[h.must||0]||!h.m.every(m=>moebelOk(m,W,D))) return false;
    if (![h.g.w,h.g.c].every(o=>o&&typeof o==='object')) return false; for (const k in h.g.w) if (!kante(q,k)||![1,2].includes(h.g.w[k])) return false; if (h.g.f!==undefined&&!(Array.isArray(h.g.f)&&h.g.f.length<=FW_MAX&&h.g.f.every(k=>fwOk(k,W,D)))) return false;
    for (const k in h.g.c) { const v=h.g.c[k]; if (!/^\d{1,2},\d{1,2}$/.test(k)||!ganz(v)||v<0||!WAENDE[Math.floor(v/100)]||!MUSTER[Math.floor(v/10)%10]||!BOEDEN[v%10]) return false; } return true; });
}
const feedOk = q => q&&Number.isInteger(q.id)&&FEED_NAMEN.includes(q.n)&&eigen(GEWICHT,q.k)&&[0,1].includes(q.g)&&[0,1,2,3].includes(q.t)&&Number.isFinite(q.z)&&(q.a===undefined||['danke','gutschein','kuemmern','gehalten','offen'].includes(q.a))&&(q.b===undefined||/^b\d+$/.test(q.b))&&(q.bis===undefined||Number.isFinite(q.bis))&&(q.w===undefined||Number.isFinite(q.w))&&(q.lohn===undefined||Number.isFinite(q.lohn));
// Grobe Prüfung eines von außen kommenden Spielstands
function gueltig(s) {
  try {
    if (!s||s.v!==4||!Number.isFinite(s.geld)||!Number.isFinite(s.umsatz)||!Number.isFinite(s.zeit)||!ganz(s.ziel)||typeof s.name!=='string'||!s.stat) return false;
    if (/[<>&"]/.test(s.name)||s.name.length>40) return false;
    const stueck=k=>typeof k==='string'&&/^-?\d{1,2},-?\d{1,2}$/.test(k)&&k.split(',').every(n=>+n>=-PMAX&&+n<PMAX);
    for (const k in s.land) if (!stueck(k)) return false; if (stegReihe(s)<-PMAX) return false;
    for (const [n,L] of [['firmen',FIRMEN],['anreiz',ANREIZE]]) if (s[n]!==undefined) { if (!s[n]||typeof s[n]!=='object') return false; for (const k in s[n]) if (!eigen(L,k)||s[n][k]!==1) return false; }
    if (s.snr!==undefined&&!Number.isInteger(s.snr)) return false;
    if (s.stellen!==undefined&&!(Array.isArray(s.stellen)&&s.stellen.length<=STELLEN_MAX&&s.stellen.every(q=>q&&Number.isInteger(q.id)&&Array.isArray(q.f)&&q.f.length>0&&q.f.length<=PLAN_MAX&&q.f.every(stueck)&&[0,1,2].includes(q.ph)&&(q.fa===null||eigen(FIRMEN,q.fa))&&Number.isFinite(q.von)&&Number.isFinite(q.bis)&&Number.isFinite(q.p)))) return false;
    for (const id in s.bauten) { const b=s.bauten[id]; if (!/^b\d+$/.test(id)||!eigen(BAUTEN,b.t)||!ganz(b.x)||!ganz(b.z)||![0,1,2,3].includes(b.r)||!ganz(b.s)||b.s<1||b.s>maxStufe(b)||!Number.isFinite(b.k)||!stilOk(b.t,b.v||0,b.f||0)) return false;
      if (BAUTEN[b.t].raum&&(!Array.isArray(b.m)||!WAENDE[b.wand]||!BOEDEN[b.boden]||!MUSTER[b.must||0])) return false;
      if (!innenOk(b)) return false; if (b.tb!==undefined&&!(ganz(b.tb)&&TUEREN[b.tb])) return false; if (b.z0!==undefined&&!(Number.isFinite(b.z0)&&b.z0>=0)) return false; if (!dwOk(b.t,b.dw)) return false; if (b.mp!==undefined&&!(b.t==='liege'&&ganz(b.mp)&&MIETE[b.mp])) return false; if (b.w!==undefined&&!(Array.isArray(b.w)&&b.w.length<=werkPlatz(b)&&b.w.every(q=>q&&eigen(REZEPTE,q.r)&&REZEPTE[q.r].werk===b.t&&Number.isFinite(q.bis)))) return false; }
    if (s.lager!==undefined) { if (!s.lager||typeof s.lager!=='object') return false; for (const k in s.lager) if (!eigen(STOFFE,k)||!Number.isSafeInteger(s.lager[k])||s.lager[k]<0) return false; }
    { const kk=k=>typeof k==='string'&&/^[a-z0-9]{6,12}$/.test(k), tx=(v,n)=>typeof v==='string'&&v.length<=n&&!/[<>&"]/.test(v); if (s.maengel!==undefined&&!(Array.isArray(s.maengel)&&s.maengel.length<=150&&s.maengel.every(q=>q&&kk(q.k)&&tx(q.d,60)&&tx(q.o,90)&&tx(q.text,400)&&tx(q.von,16)&&Number.isFinite(q.am)))) return false; if (s.maengelWeg!==undefined&&!(Array.isArray(s.maengelWeg)&&s.maengelWeg.length<=300&&s.maengelWeg.every(kk))) return false; }
    if (s.import!==undefined&&!(s.import&&Number.isFinite(s.import.bis)&&s.import.m&&Object.keys(s.import.m).length&&Object.keys(s.import.m).every(k=>eigen(STOFFE,k)&&ganz(s.import.m[k])&&s.import.m[k]>0))) return false;
    if (s.natur!==undefined) { if (!s.natur||typeof s.natur!=='object') return false; for (const k in s.natur) if (!/^-?\d{1,3},-?\d{1,3}$/.test(k)||!Number.isFinite(s.natur[k])) return false; }
    if (s.fracht!==undefined&&!(Array.isArray(s.fracht)&&s.fracht.length===3&&s.fracht.every(q=>q&&Number.isInteger(q.nr)&&FRACHT_ORTE[q.ort]&&Number.isFinite(q.ab)&&Number.isFinite(q.lohn)&&q.m&&Object.keys(q.m).every(k=>eigen(REZEPTE,k)&&ganz(q.m[k])&&q.m[k]>0)))) return false;
    if ((s.wege!==undefined&&!Number.isFinite(s.wege))||(s.umwelt!==undefined&&!(s.umwelt>=0&&s.umwelt<=100))||(s.sauber!==undefined&&!(s.sauber>=0&&s.sauber<=100))||(s.preis!==undefined&&!(ganz(s.preis)&&PREISE[s.preis]))||(s.mnr!==undefined&&!Number.isInteger(s.mnr))||(s.muell!==undefined&&!(Array.isArray(s.muell)&&s.muell.length<=20&&s.muell.every(n=>Number.isInteger(n))))) return false;
    if (s.team!==undefined) { if (!s.team||typeof s.team!=='object') return false; for (const k in s.team) { const q=s.team[k]; if (!eigen(PERSONAL,k)||!q||!ganz(q.n)||q.n<0||q.n>PERSONAL[k].max||!ganz(q.st)||q.st<1||q.st>SCHULUNG_MAX) return false; } }
    if (s.extra!==undefined) { if (!s.extra||typeof s.extra!=='object') return false; for (const k in s.extra) if (!eigen(EXTRAS,k)||s.extra[k]!==1) return false; }
    if (s.depot!==undefined&&!depotOk(s.depot)) return false; if (s.undo!==undefined&&!(Array.isArray(s.undo)&&s.undo.length<=UNDO_MAX&&s.undo.every(u=>u&&typeof u==='object'&&(u.id==='bk'||/^b\d+$/.test(u.id))&&Number.isFinite(u.g)&&[u.m,u.f].every(l=>Array.isArray(l)&&l.length===3&&Array.isArray(l[2])&&l[2].every(q=>q&&typeof q==='object'))&&['l','dm','dt'].every(k=>u[k]&&Object.values(u[k]).every(Number.isSafeInteger))&&Object.keys(u.l).every(k=>eigen(STOFFE,k))&&Object.keys(u.dm).every(mSchlOk)&&Object.keys(u.dt).every(tSchlOk)))) return false; if (s.eur!==1||s.bk!==undefined&&!bkOk(s.bk)) return false; if (s.ruf!==undefined&&!(s.ruf>=0&&s.ruf<=100)) return false; if (s.fnr!==undefined&&!Number.isInteger(s.fnr)) return false; if (s.feed!==undefined&&!(Array.isArray(s.feed)&&s.feed.length<=FEED_MAX&&s.feed.every(feedOk))) return false;
    if (s.wunsch&&(!eigen(WARE,s.wunsch.ware)||!ganz(s.wunsch.gast))) return false;
    if (s.siege!==undefined) { if (!s.siege||typeof s.siege!=='object'||Object.keys(s.siege).length>8) return false; for (const k in s.siege) if (k.length>16||/[<>&"]/.test(k)||!Number.isInteger(s.siege[k])||s.siege[k]<0) return false; }
    werte(s); return true;
  } catch (e) { return false; }
}
const API={BKQUER,bkStamm,bkViertel,bkGruppen,bkGruppeBei,bkGruppeErreicht,bkVersatz,bkVersatzPruefen,bkTeilZug,bkFolge,wegNetz,erreicht,brauchtWeg,wegeAn,WEGE_FRIST,lage,LAGE_MAX,sehenswert,reizVon,abstand,dienste,bkBewohnt,GAESTE_KAT,farbZ,farbN,bkDreh,TUEREN,dreht,masse,ecken,kreuzt,imWeg,winkelOk,FW_TUER,FW_MAX,fwOk,fwRein,fwRecht,fwStuecke,fwHindernis,depotVon,mAus,mSchl,tSchl,undoDa,MIETE,mieteVon,LIEGE_WETTER,bkFwOk,bkFwHindernis,bkFwMat,bkRaumBei,bkRaumQ,bkRaumName,bkAutoPlan,BKPLAN,BKSTIL,bkStilAb,bkImStil,bkPlanTeile,bkWert,BKH,BK_MAX,BK_STAPEL,BKSTOFF,BKART,TREPPE_R,bkOrt,bkTeilOk,bkAb,bkMaterial,bkHindernis,bkGrund,bkIndex,bkHaeuser,bkBetten,bkBettenMax,bkMoebelOk,treppeUnter,FELDER,istFeld,HANDARBEIT,STILSTOFF,stilMat,umbauMat,MOEBELSTOFF,MSTILSTOFF,mstilMat,moebelMat,soweit,DUELLE,duellLieb,STOFFE,REZEPTE,GRUBEN,MATERIAL,material,lagerMax,lagerVon,stoffFehlt,stoffText,grubeMax,grubeDa,grubeTakt,forstMenge,forstReif,forstAxt,forstSchaufel,FORST_MIN,BAUM_MIN,BAUM_STAMM,FELS_STEIN,SCHLAG,werkPlatz,werkDauer,werkFertig,rezepteVon,wh,wildArt,wildDichte,baumReif,fracht,FRACHT_ORTE,BODENSTOFF,bodenMaterial,wandMaterial,bodenZahl,WANDSTOFF,tipp,GERLAUBT,MAXHAUS,WUCHS,waechst,wachse,massB,GESCHOSSE,geschosse,passt,GBODEN,cm,r2,fuss,frei,schicht,wandHinter,treppe,treppenFelder,treppenRechteck,raeume,mitteFeld,AUTO,autoArten,autoPlan,bettenSoll,bettenDa,bettenAnteil,sitzeDa,FLUEGEL,halter,anbaupreis,ANBAU_MAX,ANBAU_START,strandplan,STRANDTEIL,kaufpreis,ausbaupreis,WERT,RABATT_MAX,NAME_MAX,SCHILDER,ruf,gutscheinpreis,FRIST,FEED_ABSTAND,wandle4,AB,stilAb,moebelAb,stilFrei,mStilFrei,neuAb,entsorgung,umweltTeile,umweltZiel,umwelt,MUELLBOOT,GRUBE_M3,PERSONAL,EXTRAS,SCHULUNG_MAX,team,kraft,lohn,loehne,einstellpreis,schulpreis,kopfzahl,hat,kasseMin,ZELLE,PZ,PMAX,SICHTBAR,BAUTEN,MOEBEL,WAENDE,BOEDEN,BODENNAMEN,MUSTER,STILE,FARBEN,FARBIG,MSTILE,ZSTILE,paket,WETTER,ABSCHNITT,WINDRAD,RAD_WIND,BEDARF,KABEL_KW,QUELLE_M3,ENTSALZEN_KWH,wetter,wetterFaktor,windkraft,versorgung,kassen,PREISE,GEWICHT,LAERM,laut,sauberkeit,sauberZiel,LEVEL,ZIELE,WARE,neu,apply,werte,kenn,komfort,level,stufenpunkte,maxStufe,ausbauMaterial,anbauMaterial,importPreis,IMPORT_MAX,IMPORT_DAUER,schlaege,landpreis,flaeche,SCHRITTE,GEWERK,FIRMEN,ANREIZE,PLAN_MIN,PLAN_MAX,STELLEN_MAX,standort,stegReihe,fahrrinne,stellen,planbar,planOrdnen,vermessung,schrittpreis,schrittdauer,beschaeftigt,sichtLand,wandle,GRUND,innen,zellStil,kante,raumVon,raumName,masse,wandpreis,moebelpreis,moebelFrei,platzFrei,strandfeld,stufeVon,belegung,mass,parzelle,kasse,gueltig,strassen,anStrasse,alle,eigen};
if (typeof module!=='undefined'&&module.exports) module.exports=API; else w.REGELN=API;
})(typeof window!=='undefined'?window:globalThis);
