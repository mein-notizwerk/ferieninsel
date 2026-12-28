// Spielregeln: reine Logik ohne Grafik. Läuft im Browser und in Node.
(function (w) {
'use strict';
const ZELLE = 2, PZ = 4, PMAX = 16;              // Zelle 2 m, Landstück 4x4 Zellen (8 m), Raster -16..15
const MAXSTUFE = 5, KASSE_MIN = 60;              // Kasse fasst Einnahmen von 60 Minuten

// kat: schlafen | essen | spass | deko ; w,d = Zellen ; ab = Insellevel ; Beträge pro Minute
const BAUTEN = {
  huette:     {name:'Strandhütte',  kat:'schlafen', w:2,d:2, kosten:400,   ab:1, betten:2,  preis:42, unterhalt:8,  raum:[5,4], mf:1,   text:'Klein, gemütlich, nah am Strand.'},
  haus:       {name:'Ferienhaus',   kat:'schlafen', w:3,d:3, kosten:1200,  ab:2, betten:4,  preis:50, unterhalt:22, raum:[6,5], mf:1.5, text:'Platz für eine ganze Familie.'},
  hotel:      {name:'Hotel',        kat:'schlafen', w:5,d:4, kosten:6000,  ab:3, betten:12, preis:60, unterhalt:90, raum:[6,5], mf:4,   text:'Viele Zimmer, jede Stufe bringt ein Stockwerk.'},
  anlage:     {name:'Ferienanlage', kat:'schlafen', w:8,d:7, kosten:22000, ab:5, betten:30, preis:74, unterhalt:280,raum:[7,6], mf:8,   text:'Großes Resort mit eigener Poollandschaft.'},
  eis:        {name:'Eisdiele',     kat:'essen', w:2,d:2, kosten:350,   ab:1, kap:12, preis:9,  unterhalt:5,  ware:'eis',     text:'Der erste Weg aller Gäste.'},
  bar:        {name:'Strandbar',    kat:'essen', w:3,d:2, kosten:900,   ab:2, kap:20, preis:12, unterhalt:14, ware:'cocktail',text:'Cocktails unter dem Strohdach.'},
  restaurant: {name:'Restaurant',   kat:'essen', w:4,d:3, kosten:3500,  ab:4, kap:40, preis:20, unterhalt:50, ware:'pizza',   text:'Abendessen mit Terrasse.'},
  spielplatz: {name:'Spielplatz',   kat:'spass', w:3,d:3, kosten:600,   ab:1, kap:14, preis:7,  unterhalt:6,  text:'Rutsche, Schaukel, Sandkasten.'},
  minigolf:   {name:'Minigolf',     kat:'spass', w:4,d:4, kosten:1500,  ab:2, kap:18, preis:11, unterhalt:14, text:'Jede Stufe bringt neue Bahnen.'},
  pool:       {name:'Freibad',      kat:'spass', w:5,d:4, kosten:2600,  ab:3, kap:34, preis:12, unterhalt:40, ware:'handtuch',text:'Schwimmbecken, Liegen und bald eine Rutsche.'},
  tennis:     {name:'Tennisplatz',  kat:'spass', w:3,d:5, kosten:2200,  ab:4, kap:14, preis:21, unterhalt:22, text:'Spiel, Satz und Sieg.'},
  tauchen:    {name:'Tauchschule',  kat:'spass', w:3,d:3, kosten:4200,  ab:5, kap:18, preis:30, unterhalt:45, text:'Schnorcheln und Tauchen am Riff.'},
  riesenrad:  {name:'Riesenrad',    kat:'spass', w:5,d:3, kosten:14000, ab:6, kap:60, preis:24, unterhalt:160,text:'Der schönste Blick über eure Insel.'},
  // Technik: kw = Leistung, m3 = Trinkwasser pro Tag
  solar:      {name:'Solarfeld',      kat:'technik', w:3,d:3, kosten:900,  ab:2, kw:40,  unterhalt:3,  text:'Liefert bei Sonne viel, bei Wolken nur die Hälfte.'},
  diesel:     {name:'Dieselgenerator',kat:'technik', w:2,d:2, kosten:700,  ab:2, kw:60,  unterhalt:8,  text:'Läuft bei jedem Wetter, aber Treibstoff ist teuer und Gäste mögen ihn nicht.'},
  windrad:    {name:'Windrad',        kat:'technik', w:2,d:2, kosten:2500, ab:3, kw:110, unterhalt:10, text:'Braucht Wind. Bei Sturm schaltet es sich zum Schutz ab.'},
  wasserwerk: {name:'Wasserwerk',     kat:'technik', w:3,d:3, kosten:1800, ab:3, m3:40,  unterhalt:12, text:'Macht aus Meerwasser Trinkwasser und braucht dafür Strom.'},
  akku:       {name:'Batteriespeicher',kat:'technik',w:2,d:2, kosten:2200, ab:4, akku:80,unterhalt:5,  text:'Speichert Überschüsse und hilft, wenn Sonne oder Wind fehlen.'},
  recycling:  {name:'Recyclinghof',   kat:'technik', w:3,d:3, kosten:1400, ab:3, rein:45, abfall:90, unterhalt:9,  text:'Räumt auf und verwertet Müll. Nicht direkt neben Hotels bauen, er ist laut.'},
  schilf:     {name:'Schilfbecken',   kat:'technik', w:3,d:2, kosten:450,  ab:2, klaer:8,  unterhalt:2,  text:'Schilf und Kies reinigen Abwasser ganz ohne Strom. Schafft aber nur wenig.'},
  klaerwerk:  {name:'Klärwerk',       kat:'technik', w:4,d:4, kosten:2400, ab:4, klaer:32, unterhalt:14, text:'Reinigt das Abwasser der Insel, bevor es ins Meer fließt. Braucht Strom.'},
  muellwerk:  {name:'Müllkraftwerk',  kat:'technik', w:5,d:4, kosten:18000,ab:7, abfall:320,kw:90, unterhalt:70, text:'Verbrennt Restmüll mit Filtern und macht daraus Strom. Laut, also weg von Hotels.'},
  rettung:    {name:'Rettungsturm',   kat:'technik', w:2,d:2, kosten:800,  ab:2, schutz:40,unterhalt:7, strand:1, text:'Rettungsschwimmer passen auf. Gäste fühlen sich sicher.'},
  // Eigenes: Gebäude für euch selbst. nur = so viele darf es davon geben
  zuhause:    {name:'Unser Zuhause',  kat:'technik', tab:'eigen', w:4,d:4, kosten:600,  ab:1, nur:2, unterhalt:2, raum:[8,6], mf:1, kurz:'Mehr Trinkgeld', text:'Hier wohnt ihr selbst. Richtet es ein, wie es euch gefällt.'},
  verwaltung: {name:'Verwaltung',     kat:'technik', tab:'eigen', w:5,d:4, kosten:1500, ab:2, nur:1, unterhalt:6, kurz:'Spart Kosten',   text:'Euer Büro: Finanzen, Personal und Einkauf an einem Ort.'},
  cartstation:{name:'Golfcart-Station',kat:'technik',tab:'eigen', w:4,d:3, kosten:900,  ab:2, nur:1, unterhalt:5, kurz:'Mehr Gäste',     text:'Carts zum Mitnehmen. Gäste kommen bequem zu ihrer Unterkunft.'},
  klinik:     {name:'Inselklinik',    kat:'technik', tab:'eigen', w:4,d:4, kosten:2200, ab:3, nur:1, schutz:60, unterhalt:14, kurz:'Sicherheit', text:'Ärztinnen und Pfleger kümmern sich um Sonnenbrand und Seeigelstacheln.'},
  flughafen:  {name:'Inselflughafen', kat:'technik', tab:'eigen', w:16,d:7,kosten:90000,ab:9, nur:1, unterhalt:180, kurz:'Viel mehr Gäste', text:'Landebahn, Terminal und Tower. Gäste kommen von weit her und zahlen mehr, aber er ist laut und belastet die Umwelt.'},
  eimer:   {name:'Abfalleimer', tab:'wege', kat:'deko', w:1,d:1, kosten:50,  ab:1, deko:0.2, rein:5, max:1, text:'Je mehr Gäste, desto mehr Eimer braucht ihr.'},
  strasse: {name:'Straße',       kat:'deko', tab:'wege', w:2,d:2, kosten:25, ab:1, deko:0.2, max:1, text:'Verbindet sich von selbst. Gebäude direkt an der Straße verdienen 10 % mehr.'},
  weg:     {name:'Weg', tab:'wege',         kat:'deko', w:1,d:1, kosten:10,  ab:1, deko:0.2, max:1, frei:1, text:'Pflasterweg. Einfach auf die Felder tippen.'},
  blumen:  {name:'Blumenbeet',   kat:'deko', w:1,d:1, kosten:30,  ab:1, deko:1,   max:1, text:'Bunte Farbtupfer.'},
  palme:   {name:'Palme',        kat:'deko', w:1,d:1, kosten:40,  ab:1, deko:1.2, max:1, text:'Ohne Palmen kein Urlaub.'},
  baum:    {name:'Kirschbaum',   kat:'deko', w:1,d:1, kosten:70,  ab:2, deko:1.8, max:1, text:'Blüht das ganze Jahr.'},
  bank:    {name:'Parkbank', tab:'wege', kat:'deko', w:1,d:1, kosten:60,  ab:1, deko:1.4, max:1, text:'Für müde Füße.'},
  laterne: {name:'Laterne', tab:'wege', kat:'deko', w:1,d:1, kosten:80,  ab:2, deko:1.6, max:1, text:'Macht die Wege schöner.'},
  liege:   {name:'Liege & Schirm',kat:'deko',w:1,d:1, kosten:120, ab:1, deko:2.4, max:1, strand:1, text:'Sonnenbad mit Aussicht.'},
  brunnen: {name:'Brunnen',      kat:'deko', w:2,d:2, kosten:900, ab:3, deko:9,   max:1, text:'Der Mittelpunkt jedes Platzes.'}
};
const MOEBEL = {
  bett:     {name:'Einzelbett',  w:1,d:2, kosten:60,  k:8, ab:1},
  doppel:   {name:'Doppelbett',  w:2,d:2, kosten:160, k:16, ab:2},
  nacht:    {name:'Nachttisch',  w:1,d:1, kosten:30,  k:4, ab:1},
  schrank:  {name:'Schrank',     w:2,d:1, kosten:90,  k:8, ab:1},
  tisch:    {name:'Tisch',       w:1,d:1, kosten:50,  k:5, ab:1},
  stuhl:    {name:'Stuhl',       w:1,d:1, kosten:25,  k:3, ab:1},
  sofa:     {name:'Sofa',        w:2,d:1, kosten:140, k:12, ab:3},
  sessel:   {name:'Sessel',      w:1,d:1, kosten:80,  k:7, ab:2},
  lampe:    {name:'Stehlampe',   w:1,d:1, kosten:45,  k:6, ab:1},
  pflanze:  {name:'Zimmerpalme', w:1,d:1, kosten:35,  k:5, ab:1},
  tv:       {name:'Fernseher',   w:2,d:1, kosten:180, k:11, ab:4},
  wanne:    {name:'Badewanne',   w:2,d:1, kosten:260, k:15, ab:5},
  minibar:  {name:'Minibar',     w:1,d:1, kosten:150, k:9, ab:5},
  teppich:  {name:'Teppich',     w:2,d:2, kosten:70,  k:7, flach:1, ab:2},
  etage:    {name:'Etagenbett',  w:1,d:2, kosten:120, k:11, ab:2},
  regal:    {name:'Regal',       w:2,d:1, kosten:85,  k:7, ab:1},
  schreib:  {name:'Schreibtisch',w:2,d:1, kosten:110, k:8, ab:2},
  kueche:   {name:'Küchenzeile', w:2,d:1, kosten:240, k:13, ab:3},
  spiegel:  {name:'Spiegel',     w:1,d:1, kosten:55,  k:5, ab:2},
  wc:       {name:'Toilette',    w:1,d:1, kosten:90,  k:4, ab:1},
  becken:   {name:'Waschbecken', w:1,d:1, kosten:70,  k:4, ab:1},
  dusche:   {name:'Dusche',      w:1,d:1, kosten:190, k:9, ab:2},
  kuehl:    {name:'Kühlschrank', w:1,d:1, kosten:130, k:6, ab:3},
  esstisch: {name:'Essgruppe',   w:2,d:2, kosten:170, k:11, ab:3},
  waschm:   {name:'Waschmaschine',w:1,d:1,kosten:120, k:5, ab:4},
  garderobe:{name:'Garderobe',   w:1,d:1, kosten:45,  k:4, ab:1},
  theke:    {name:'Theke',       w:2,d:1, kosten:160, k:6, ab:4},
  untersuch:{name:'Behandlungsliege',w:1,d:2,kosten:140,k:3, ab:3},
  aquarium: {name:'Aquarium',    w:2,d:1, kosten:380, k:14, ab:6},
  kamin:    {name:'Kamin',       w:2,d:1, kosten:520, k:16, ab:7},
  himmel:   {name:'Himmelbett',  w:2,d:2, kosten:680, k:22, ab:8},
  klavier:  {name:'Klavier',     w:2,d:1, kosten:900, k:20, ab:9},
  whirl:    {name:'Whirlpool',   w:2,d:2, kosten:1400,k:26, ab:10}
};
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
  tauchen: {g:[9,7],  tuer:4, l:[[0,3,9,3],[5,0,5,3]], d:['h,3,3','h,7,3'], r:[[5,0,4,3,103],[0,0,5,3,101]], wand:1, must:2, boden:1, m:[['regal',0,0,0],['garderobe',2,0,0],['garderobe',4,0,0],['wc',8,0,0],['dusche',5,0,0],['becken',6,0,0],['theke',0,4,1],['sofa',7,6,2],['tisch',8,4,0]]},
  verwaltung:{g:[14,10],tuer:8,l:[[0,5,14,5],[5,0,5,5],[10,0,10,5],[4,5,4,10],[0,7,4,7]], d:['h,4,5','h,7,5','h,12,5','v,4,6','v,4,8'], r:[[0,5,4,2,103],[0,7,4,3,603],[0,0,5,5,305],[5,0,5,5,105],[10,0,4,5,605]], wand:6, must:0, boden:7, m:[['schreib',1,1,0],['regal',3,0,0],['schreib',6,1,0],['regal',8,0,0],['schreib',11,1,0],['pflanze',13,0,0],['wc',0,5,0],['becken',1,5,0],['kueche',0,7,0],['kuehl',2,7,0],['tisch',0,9,0],['theke',9,6,0],['theke',11,6,0],['sofa',12,9,2],['pflanze',4,9,1]]},
  cartstation:{g:[9,7],tuer:5,l:[[3,0,3,7],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,4,600]], wand:3, must:0, boden:0, m:[['wc',0,0,0],['becken',1,0,0],['regal',0,3,0],['waschm',0,6,1],['theke',5,2,0],['regal',4,0,0],['sessel',8,5,3],['pflanze',8,0,0]]},
  klinik:  {g:[12,10],tuer:7, l:[[0,5,12,5],[4,0,4,5],[8,0,8,5],[3,5,3,10],[0,8,3,8]], d:['h,3,5','h,5,5','h,9,5','v,3,6','v,3,9'], r:[[0,5,3,3,103],[0,8,3,2,603],[0,0,4,5,103],[4,0,4,5,303],[8,0,4,5,603]], wand:6, must:0, boden:3, m:[['untersuch',0,0,0],['schrank',2,0,0],['untersuch',4,0,0],['schreib',6,0,0],['untersuch',8,0,0],['regal',10,0,0],['wc',0,5,0],['becken',1,5,0],['regal',0,8,0],['theke',7,6,0],['stuhl',11,6,3],['stuhl',11,7,3],['stuhl',11,8,3],['pflanze',11,9,3]]},
  rettung: {g:[5,5],  tuer:3, l:[[2,0,2,2],[0,2,2,2]], d:['v,2,1'], r:[[0,0,2,2,103]], wand:6, must:2, boden:1, m:[['wc',0,0,0],['becken',1,0,0],['schreib',3,0,0],['untersuch',0,3,0]]},
  wasserwerk:{g:[8,7],tuer:5, l:[[3,0,3,7],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,4,603]], wand:1, must:0, boden:3, m:[['wc',0,0,0],['becken',1,0,0],['regal',0,3,0],['schreib',4,0,0],['schrank',6,0,0]]},
  klaerwerk:{g:[8,7], tuer:5, l:[[3,0,3,7],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,4,603]], wand:1, must:0, boden:3, m:[['wc',0,0,0],['becken',1,0,0],['regal',0,3,0],['schreib',4,0,0],['schrank',6,0,0],['tisch',7,3,0],['stuhl',7,4,2]]},
  muellwerk:{g:[10,8],tuer:6, l:[[4,0,4,8],[0,4,4,4]], d:['v,4,2','v,4,6'], r:[[0,0,4,4,103],[0,4,4,4,600]], wand:0, must:4, boden:0, m:[['wc',0,0,0],['becken',1,0,0],['dusche',3,0,0],['schreib',5,0,0],['schreib',8,0,0],['regal',0,4,0],['garderobe',3,4,0],['kueche',0,7,2],['tisch',9,4,0],['stuhl',9,5,2]]},
  flughafen:{g:[18,11],tuer:9,l:[[0,4,18,4],[5,0,5,4],[12,0,12,4],[13,4,13,11],[13,8,18,8]], d:['h,2,4','h,8,4','h,15,4','v,13,6','v,13,9'], r:[[0,0,5,4,103],[5,0,7,4,605],[12,0,6,4,600],[13,4,5,4,604],[13,8,5,3,605]], wand:6, must:0, boden:7,
    m:[['wc',0,0,0],['wc',1,0,0],['becken',3,0,0],['becken',4,0,0],['schreib',6,0,0],['regal',9,0,0],['regal',12,0,0],['regal',14,0,0],['regal',16,0,0],['theke',1,5,0],['theke',4,5,0],['theke',7,5,0],['sofa',1,8,0],['sofa',4,8,0],['sofa',1,10,2],['sofa',4,10,2],['pflanze',0,10,0],['pflanze',12,4,0],['esstisch',16,4,0],['minibar',13,4,0],['sessel',15,10,2],['sessel',17,10,2],['teppich',15,8,0]]},
  recycling:{g:[8,7], tuer:5, l:[[3,0,3,7],[0,3,3,3]], d:['v,3,1','v,3,5'], r:[[0,0,3,3,103],[0,3,3,4,600]], wand:3, must:0, boden:6, m:[['wc',0,0,0],['becken',1,0,0],['kueche',0,3,0],['schreib',4,0,0],['regal',6,0,0]]}
};
const WAENDE = ['#efe7d8','#cfdfe2','#e6cfc6','#cfd9c0','#e8d9a8','#3f5a68','#f7f5f0','#d98f72','#8fb8a8','#b9a9cc','#5d6b4a','#7c3f44'];
const BOEDEN = ['holz','hell','dunkel','fliesen','fischgraet','teppich','terrakotta','marmor'], BODENNAMEN = ['Eiche','Hell','Dunkel','Fliesen','Fischgrät','Teppichboden','Terrakotta','Marmor'];
const MUSTER = ['Glatt','Streifen','Holzbretter','Palmenblätter','Backstein','Rauten'];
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
const BEDARF = {huette:[2,.6],haus:[5,1.2],hotel:[16,4],anlage:[48,11],eis:[3,.4],bar:[4,.8],restaurant:[12,3],spielplatz:[0,0],minigolf:[1,.4],pool:[12,6],tennis:[3,.5],tauchen:[5,1],riesenrad:[24,0],recycling:[4,.5],zuhause:[2,.6],verwaltung:[4,.4],cartstation:[3,.1],klinik:[6,1.2],brunnen:[1,.3],laterne:[.05,0],klaerwerk:[7,0],muellwerk:[0,1],flughafen:[30,5]};
const DRAUSSEN = ['spielplatz','minigolf','pool','tennis','tauchen','riesenrad'];
// Preise für die Gäste: f = Einnahmen je Gast
const PREISE = [{name:'Günstig',f:.87},{name:'Normal',f:1},{name:'Teuer',f:1.15}];
const LAERM = {diesel:5,windrad:4,recycling:4,muellwerk:5,flughafen:7};   // Abstand in Zellen, in dem Unterkünfte gestört werden
const MUELL_MAX = 12, EIGENE_REINIGUNG = 8;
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
  weg:['Pflaster','Holzsteg','Trittsteine','Terrakotta'], blumen:['Buntes Beet','Lavendel','Sonnenblumen','Steingarten'],
  palme:['Kokospalme','Zwillingspalme','Fächerpalme','Bananenstaude'], baum:['Kirschbaum','Laubbaum','Zypresse','Orangenbaum'],
  bank:['Holzbank','Weiße Bank','Steinbank','Hollywoodschaukel'], laterne:['Klassisch','Modern','Fackel','Lampions'],
  liege:['Liege & Schirm','Strohschirm','Strandkorb','Hängematte'], brunnen:['Klassisch','Wasserspiel','Muschelbrunnen','Seerosenteich']
};
const FARBEN = [['Original',null],['Meerblau','#5b9dbd'],['Koralle','#e58a76'],['Sonnengelb','#ecc562'],['Mint','#8ccab4'],['Weiß','#f5f3ee'],['Terrakotta','#c9764f'],['Lavendel','#ab98cf'],['Rosa','#eab0c2'],['Oliv','#8d9a5e']];
const FARBIG = t => { const b=BAUTEN[t]; return b.kat!=='deko'||t==='liege'||t==='bank'; };
const MSTILE = ['Natur','Modern','Strandhaus','Edel'];
// Zimmerstile: Wand, Muster, Boden, Möbelstil, Stofffarbe
const ZSTILE = [
  {name:'Strandhaus',   wand:1,must:2,boden:1,v:2,f:1}, {name:'Natur',      wand:0,must:0,boden:0,v:0,f:9},
  {name:'Modern',       wand:6,must:0,boden:4,v:1,f:0}, {name:'Edel',       wand:7,must:5,boden:7,v:3,f:6},
  {name:'Dschungel',    wand:3,must:3,boden:2,v:0,f:4}, {name:'Bonbon',     wand:2,must:1,boden:5,v:1,f:8},
  {name:'Mittelmeer',   wand:6,must:0,boden:6,v:2,f:3}, {name:'Loft',       wand:0,must:4,boden:2,v:1,f:2}
];
/* ----- Was ab welchem Insellevel dazukommt. Was schon da ist, bleibt immer erlaubt ----- */
const AB = {farben:[1,2,4,3,3,1,2,5,6,4], mstile:[1,3,5,7], zstile:[4,1,3,8,5,7,6,6], waende:[1,1,2,2,3,6,1,4,5,6,7,8], boeden:[1,2,3,1,4,3,5,7], muster:[1,2,3,5,4,6]};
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
const SCHULUNG_MAX = 3;
// Extras: einmal kaufen, wirken dauerhaft
const EXTRAS = {
  wlan:     {name:'WLAN auf der ganzen Insel', ab:3,kosten:2500, text:'Zimmer wirken moderner: Komfort +6 %'},
  fruehstueck:{name:'Frühstück ans Bett',      ab:4,kosten:5000, text:'Gäste zahlen 4 % mehr für ihr Zimmer'},
  shuttle:  {name:'Shuttle vom Fähranleger',   ab:5,kosten:9000, text:'Belegung der Betten +3 %'},
  musik:    {name:'Livemusik am Abend',        ab:6,kosten:16000,text:'Freizeit +7 %'},
  spa:      {name:'Massage und Wellness',      ab:7,kosten:30000,text:'Alle Gäste geben 4 % mehr aus'},
  kreuzfahrt:{name:'Kreuzfahrtschiffe legen an',ab:11,kosten:90000,text:'Belegung der Betten +4 %'},
  feuerwerk:{name:'Feuerwerk am Abend',       ab:12,kosten:150000,text:'Alle Gäste geben 5 % mehr aus'}
};
const team = (s,r) => s.team&&s.team[r]||{n:0,st:1};
const kraft = (s,r,q=team(s,r)) => PERSONAL[r].w*q.n*(1+.35*(q.st-1));
const lohn = (r,q) => PERSONAL[r].lohn*q.n*(1+.2*(q.st-1));
const loehne = s => { let l=0; for (const r in s.team||{}) l+=lohn(r,s.team[r]); return l; };
const einstellpreis = (s,r) => Math.round(PERSONAL[r].kosten*Math.pow(1.35,team(s,r).n)/10)*10;
const schulpreis = (s,r) => { const q=team(s,r); return Math.round(PERSONAL[r].kosten*(1.5+q.n*.5)*Math.pow(2,q.st-1)/10)*10; };
const kopfzahl = s => { let n=0; for (const r in s.team||{}) n+=s.team[r].n; return n; };
const hat = (s,x) => s.extra&&s.extra[x]?1:0;
const kasseMin = s => KASSE_MIN*(1+kraft(s,'leitung'));
const LEVEL = [0,500,1800,5000,12000,26000,52000,95000,170000,300000,500000,800000];
const ZIELE = [
  {t:'Baut eine zweite Strandhütte', lohn:150, f:s=>anzahl(s,'huette')>=2},
  {t:'Baut eine Eisdiele',           lohn:200, f:s=>anzahl(s,'eis')>=1},
  {t:'Richtet ein Zimmer ein (4 Möbel)', lohn:300, f:s=>alle(s).some(b=>b.m&&b.m.filter(m=>!m.s).length>=4)},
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
  {t:'Erreicht Insellevel 12',       lohn:80000,f:s=>level(s)>=12}
];
const WARE = {eis:'Eis',cocktail:'Cocktail',pizza:'Pizza',handtuch:'Handtuch'};

const alle = s => Object.values(s.bauten), anzahl = (s,t) => alle(s).filter(b=>b.t===t).length;
const ganz = n => Number.isInteger(n) && Math.abs(n) < 1000;
const stilOk = (t,v,f) => ganz(v)&&v>=0&&v<(STILE[t]||[0]).length&&ganz(f)&&f>=0&&f<(FARBIG(t)?FARBEN.length:1);
const mStilOk = (v,f) => ganz(v)&&v>=0&&v<MSTILE.length&&ganz(f)&&f>=0&&f<FARBEN.length;
const eigen = (o,k) => typeof k==='string' && Object.prototype.hasOwnProperty.call(o,k);
const mass = (t,r) => { const b=BAUTEN[t]; return r%2 ? [b.d,b.w] : [b.w,b.d]; };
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
const landpreis = (s,n) => { let k=0, l=Object.keys(s.land).length; for (const q of stellen(s)) l+=q.f.length; for (let i=0;i<n;i++) k+=50*Math.pow(1.2,Math.max(0,l+i-70)/16); return Math.round(k/10)*10; };
const vermessung = p => Math.round(p*.1/10)*10;
const schrittpreis = (q,f) => Math.round(q.p*SCHRITTE[q.ph].anteil*FIRMEN[f].preis/10)*10;
const schrittdauer = (q,f) => Math.round((25+q.f.length*4)*1000/FIRMEN[f].tempo);
const beschaeftigt = (s,f) => stellen(s).some(q=>q.fa===f);
// Welche Stücke man schon sieht: beim Aufschütten wächst das Land von der Küste aus
function sichtLand(s,now) { const aus={}; for (const k in s.land) aus[k]=3; for (const q of stellen(s)) { let n=q.ph>0?q.f.length:q.fa?Math.floor(q.f.length*Math.min(4,Math.floor(5*Math.max(0,Math.min(1,(now-q.von)/(q.bis-q.von)))))/5):0; for (let i=0;i<n;i++) aus[q.f[i]]=Math.min(2,Math.max(1,q.ph)); } return aus; }
// Ungleichmäßige Startform; x = Land, Spalte 8 ist die Mitte (a=0), erste Zeile b=-6
const START = ['....xx........','...xxxx.......','..xxxxxx......','..xxxxxxx.....','.xxxxxxxxx.xx.','.xxxxxxxxxxxx.','xxxxxxxxxxxx..','.xxx.xxxxxx...','..x..xxxxx....','......xxxx....'];
// Alte Spielstände (quadratische 32-m-Grundstücke) in kleine Stücke mit natürlicher Küste umwandeln
function wandle(s) {
  if (!s||s.v!==2||!s.land||!s.bauten) return s;
  const alt=Object.keys(s.land), land={}; for (const k of alt) { const [a,b]=k.split(',').map(Number); for (let i=0;i<4;i++) for (let j=0;j<4;j++) land[(a*4+i)+','+(b*4+j)]=1; }
  s.land=land; s.v=3; if (s.ziel>5) s.ziel++; s.stat=s.stat||{}; if (alt.length>4) s.stat.neuland=1;
  const m=stegReihe(s), voll=new Set(); for (const b of alle(s)) { const [w,d]=mass(b.t,b.r); for (let i=0;i<w;i++) for (let j=0;j<d;j++) voll.add(parzelle(b.x+i,b.z+j)); }
  const gitter=(i,j)=>mische(((i+99)*7349+(j+99)*9151)|0), feld=(a,b)=>{ const x=a/3.3,z=b/3.3,i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g); return (gitter(i,j)*(1-u)+gitter(i+1,j)*u)*(1-v)+(gitter(i,j+1)*(1-u)+gitter(i+1,j+1)*u)*v; };
  for (let n=0;n<4;n++) { const neu_=[]; for (const k in land) { const [a,b]=k.split(',').map(Number); for (const d of NACHBARN) { const x=a+d[0],z=b+d[1]; if (!land[x+','+z]&&x>=-PMAX&&x<PMAX&&z>=-PMAX&&z<PMAX&&!fahrrinne(s,x,z,m)&&feld(x,z)>.5+n*.03) neu_.push(x+','+z); } } for (const k of neu_) land[k]=1; }
  for (let n=0;n<2;n++) { const weg=[]; for (const k in land) { const [a,b]=k.split(',').map(Number); if (voll.has(k)||(a>=-3&&a<=3&&b>=m-1)) continue; const o=NACHBARN.map(d=>!land[(a+d[0])+','+(b+d[1])]); if ((o[0]||o[1])&&(o[2]||o[3])&&feld(a,b)<.5) weg.push(k); } for (const k of weg) delete land[k]; }
  return s;
}

function neu(now, name) {
  const s = {v:3, rev:0, name:name||'Unsere Ferieninsel', geld:1500, umsatz:0, land:{}, bauten:{}, nr:1, zeit:now, start:now, ziel:0, wunsch:null, wnr:1, stat:{wuensche:0,kosten:0}};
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
  return {betten:t.betten?Math.round(t.betten*(1+.5*q)):0, kap:t.kap?Math.round(t.kap*(1+.5*q)):0, preis:(t.preis||0)*(1+.18*q), unterhalt:(t.unterhalt||0)*(1+.45*q), kw:Math.round((t.kw||0)*(1+.5*q)), m3:Math.round((t.m3||0)*(1+.5*q)), akku:Math.round((t.akku||0)*(1+.5*q)), rein:Math.round((t.rein||0)*(1+.5*q)), abfall:Math.round((t.abfall||0)*(1+.5*q)), klaer:Math.round((t.klaer||0)*(1+.5*q)), schutz:Math.round((t.schutz||0)*(1+.5*q))};
}
function komfort(b) {
  const n={}; let k=0;
  for (const m of b.m||[]) { if (m.s) continue; n[m.t]=(n[m.t]||0)+1; k+=MOEBEL[m.t].k/n[m.t]; }
  return Math.min(100, Math.round(k));
}
const mische = n => { n=Math.imul(n^(n>>>15),0x2c1b3c6d); n=Math.imul(n^(n>>>12),0x297a2d39); return ((n^(n>>>15))>>>0)/4294967296; };
// Wetterart zu einem Zeitpunkt; die erste halbe Stunde einer neuen Insel ist immer sonnig
function wetter(s,now) { const n=Math.floor(now/ABSCHNITT); if (now-s.start<1800000) return 'sonnig'; let p=mische((n+Math.floor(s.start/1000))|0)*100; for (const k in WETTER) { p-=WETTER[k].p; if (p<0) return k; } return 'sonnig'; }
const windkraft = v => v<WINDRAD.an||v>=WINDRAD.aus?0:Math.min(1,(v**3-WINDRAD.an**3)/(WINDRAD.voll**3-WINDRAD.an**3));
// Geschlossen oder verändert durch das Wetter
function wetterFaktor(t,wt) {
  const W=WETTER[wt]; if (t==='riesenrad'&&W.wind>=RAD_WIND) return 0;
  if (t==='flughafen') return wt==='gewitter'||wt==='sturm'?0:1;
  if (DRAUSSEN.includes(t)) return wt==='gewitter'||wt==='sturm'?0:wt==='regen'?.6:wt==='sonnig'?1.1:1;
  if (t==='restaurant') return wt==='regen'||wt==='gewitter'||wt==='sturm'?1.15:1;
  if (t==='eis'||t==='bar') return wt==='sonnig'?1.15:wt==='wolkig'||wt==='windig'?1:.7;
  return 1;
}
// Müll in kg und Abwasser in m³ am Tag. Müllboot und Sickergrube reichen für den Anfang
const MUELLBOOT=60, GRUBE_M3=8;
function entsorgung(s) {
  let abfall=0, abwasser=0, kannA=MUELLBOOT, kannK=GRUBE_M3, brenn=0;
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
  const W=WETTER[wt], q={kabel:KABEL_KW,solar:0,wind:0,muell:0,akku:0,diesel:0}, E=entsorgung(s); let kw=0, m3=0, quelle=QUELLE_M3, solar=0, wind=0, akku=0, diesel=0;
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
const anStrasse = (b,S) => { const [w,d]=mass(b.t,b.r); for (let i=0;i<w;i++) if (S.has((b.x+i)+','+(b.z-1))||S.has((b.x+i)+','+(b.z+d))) return true; for (let i=0;i<d;i++) if (S.has((b.x-1)+','+(b.z+i))||S.has((b.x+w)+','+(b.z+i))) return true; return false; };
const strassen = s => { const S=new Set(); for (const id in s.bauten) { const b=s.bauten[id]; if (b.t==='strasse') for (const i of [0,1]) for (const j of [0,1]) S.add((b.x+i)+','+(b.z+j)); } return S; };
// Sauberkeit in Prozent: nähert sich mit der Zeit dem Wert, den Eimer und Recyclinghof schaffen
function sauberZiel(s,wt) { let last=0, kann=EIGENE_REINIGUNG+kraft(s,'reinigung'); for (const b of alle(s)) { const k=kenn(b); last+=(k.betten||0)*.6; kann+=k.rein; } return Math.max(15,100*Math.min(1,kann/Math.max(1,last))-(wt==='sturm'?20:0)-25*(1-entsorgung(s).muellQ)); }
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
function laut(s,b) { const [w,d]=mass(b.t,b.r); for (const q of alle(s)) { const n=LAERM[q.t]; if (!n) continue; const [a,c]=mass(q.t,q.r), dx=Math.max(q.x-b.x-w,b.x-q.x-a,0), dz=Math.max(q.z-b.z-d,b.z-q.z-c,0); if (Math.hypot(dx,dz)<n) return q.t; } return null; }
const LAUNE_WETTER = {sonnig:1,wolkig:.85,windig:.75,regen:.5,gewitter:.35,sturm:.2};
const GEWICHT = {zimmer:3,essen:2,spass:2,natur:1,sauber:2.5,umwelt:2,strom:1.5,wasser:1.5,sicher:1,ruhe:1.2,preis:1.5,wetter:1};
function werte(s,wt) {
  wt=wt||'wolkig'; const netz=versorgung(s,wt);
  const L=alle(s); let betten=0, still=0, schutz=kraft(s,'rettung'), kf=0, kEss=0, kSpass=0, deko=0; const arten=new Set(), kapT={};
  for (const b of L) { const t=BAUTEN[b.t], k=kenn(b);
    schutz+=k.schutz; if (k.betten){ betten+=k.betten; if (!laut(s,b)) still+=k.betten; kf+=k.betten*((b.s-1)/4*.8+komfort(b)/100*1.2); }
    if (t.kat==='essen') kEss+=k.kap; if (t.kat==='spass'){ kSpass+=k.kap; arten.add(b.t); }
    if (k.kap) kapT[b.t]=(kapT[b.t]||0)+k.kap; if (t.deko) deko+=t.deko; }
  kEss*=1+kraft(s,'koch');
  const teile = {komfort:betten?Math.min(2,kf/betten*(1+.06*hat(s,'wlan'))):0, essen:betten?Math.min(1,kEss/betten/1.2):0, spass:betten?Math.min(1.1,Math.min(1,kSpass/betten/1.3)*.5+Math.min(1,arten.size/5)*.6+(arten.size?kraft(s,'animation')+.077*hat(s,'musik'):0)):0, deko:Math.min(.9,Math.min(1,deko/(12+betten*.6))*.9+(deko?kraft(s,'gaertner'):0))};
  const P=s.preis===undefined?1:s.preis, rein=(s.sauber===undefined?100:s.sauber)/100, um=(s.umwelt===undefined?100:s.umwelt)/100, flug=wetterFaktor('flughafen',wt)*stufeVon(s,'flughafen'), sicher=betten<=10?1:Math.min(1,schutz/betten);
  const sterne=Math.max(0,Math.min(5,teile.komfort+teile.essen+teile.spass+teile.deko-(1-netz.strom)*.8-(1-netz.wasser)*.8-netz.diesel*.3-(1-rein)*.8-(1-um)*.7-(1-sicher)*.3)), auslastung=Math.max(.2,Math.min(1,.4+.6*sterne/5+(P===0?.15-.02*sterne:P===2?-.2+.04*sterne:0)+kraft(s,'rezeption')+.03*hat(s,'shuttle')+.04*hat(s,'kreuzfahrt')+.01*stufeVon(s,'cartstation')+(flug?.06+.02*flug:0))), gaeste=Math.round(betten*auslastung);
  const f1=x=>Math.max(0,Math.min(1,x)), fak={zimmer:f1(teile.komfort/2),essen:f1(teile.essen),spass:f1(teile.spass/1.1),natur:f1(teile.deko/.9),sauber:rein,umwelt:um,strom:netz.strom,wasser:netz.wasser,sicher,
    ruhe:betten?still/betten*(1-netz.diesel*.3):1, preis:f1([1,.7,.35][P]+(sterne-2.5)*.1), wetter:f1(LAUNE_WETTER[wt]+.2*teile.essen)};
  let zs=0, zg=0; for (const k in GEWICHT) { zs+=fak[k]*GEWICHT[k]; zg+=GEWICHT[k]; } const zuf=zs/zg, laune=(.75+.5*zuf)*PREISE[P].f*(1+.04*hat(s,'spa')+.05*hat(s,'feuerwerk'));   // Zufriedene Gäste geben mehr aus
  let ein=0, aus=0, technik=netz.quellen.diesel*1.6, summe=0; const rate={}, ST=strassen(s), knapp=.4+.6*Math.min(netz.strom,netz.wasser);
  for (const id in s.bauten) { const b=s.bauten[id], t=BAUTEN[b.t], k=kenn(b); let e=0;
    if (k.betten) e=k.betten*auslastung*k.preis*(1+komfort(b)/100*.6)*(1+.04*hat(s,'fruehstueck'))*(flug?1.05+.03*flug:1);
    else if (k.kap) { const q=t.kat==='essen'?1+kraft(s,'koch'):1; e=Math.min(k.kap*q, gaeste*k.kap/kapT[b.t])*k.preis*q*(1+komfort(b)/1000); }   // selbst eingerichtet: bis 10 % mehr
    if (e&&anStrasse(b,ST)) e*=1.1; if (b.t==='tauchen'||b.t==='pool') e*=.5+.5*um; e*=wetterFaktor(b.t,wt)*(BEDARF[b.t]?knapp:1)*laune;
    ein+=e; if (t.kat==='technik') { technik+=k.unterhalt; rate[id]=0; } else { aus+=k.unterhalt; summe+=rate[id]=Math.max(0,e-k.unterhalt); } }
  technik*=1-kraft(s,'technik'); const lo=loehne(s); technik=(technik+lo)*(1-.04*stufeVon(s,'verwaltung'));
  aus+=technik; if (summe>0) { const f=Math.max(0,1-technik/summe); for (const id in rate) rate[id]*=f; }   // Technik und Löhne tragen alle gemeinsam
  return {betten,gaeste,sterne,teile,auslastung,ein,aus,gewinn:ein-aus,rate,netz,wetter:wt,fak,zuf,preis:P,lohn:lo,entsorgung:entsorgung(s)};
}
const level = s => { let l=1; while (l<LEVEL.length && s.umsatz>=LEVEL[l]) l++; return l; };
const stufenpreis = b => Math.round(BAUTEN[b.t].kosten*.7*Math.pow(1.65,b.s-1)/10)*10;
const maxStufe = b => BAUTEN[b.t].max||MAXSTUFE;
const moebelpreis = (b,t) => Math.round(MOEBEL[t].kosten*(BAUTEN[b.t].mf||2));
/* ---------- Innenräume ---------- */
const _grund={};
function grundriss(t) {
  if (_grund[t]) return _grund[t]; const P=GRUND[t], w={}, c={};
  for (const [a,b,x,z] of P.l) { if (a===x) for (let i=b;i<z;i++) w['v,'+a+','+i]=1; else for (let i=a;i<x;i++) w['h,'+i+','+b]=1; }
  for (const k of P.d) w[k]=2;
  for (const [x,z,b,d,st] of P.r) for (let i=0;i<b;i++) for (let j=0;j<d;j++) c[(x+i)+','+(z+j)]=st;
  return _grund[t]={w,c,m:P.m.map(([t,x,z,r])=>({t,x,z,r,v:0,f:0,s:1}))};
}
// Innenansicht eines Gebäudes: Größe, Wände, Raumstile, Möbel. Ohne eigenen Umbau (b.g) gilt der Standardgrundriss
function innen(b) {
  const P=eigen(GRUND,b.t)&&GRUND[b.t]; if (!P) return null; const G=b.g||grundriss(b.t), n=(a,q)=>a===undefined?(q||0):a;
  return {W:P.g[0],D:P.g[1],tuer:P.tuer,w:G.w,c:G.c,m:b.g?b.m||[]:(b.m||[]).concat(G.m),wand:n(b.wand,P.wand),must:n(b.must,P.must),boden:n(b.boden,P.boden)};
}
// Vor der ersten Änderung den Standard ins Gebäude übernehmen
function eigenerGrund(b) { if (b.g) return; const q=innen(b); b.m=q.m.map(m=>({...m})); b.g={w:{...q.w},c:{...q.c}}; b.wand=q.wand; b.must=q.must; b.boden=q.boden; }
const zellStil = (q,x,z) => { const k=x+','+z; return eigen(q.c,k)?q.c[k]:q.wand*100+q.must*10+q.boden; };
const kante = (q,k) => { const p=typeof k==='string'&&/^([hv]),(\d{1,2}),(\d{1,2})$/.exec(k); if (!p) return null; const x=+p[2], z=+p[3]; return p[0]!==p[1]+','+x+','+z?null:p[1]==='h'?(x<q.W&&z>0&&z<q.D?['h',x,z]:null):(z<q.D&&x>0&&x<q.W?['v',x,z]:null); };
// Alle Felder des Raums, zu dem ein Feld gehört. Türen trennen Räume
function raumVon(q,x,z) {
  if (!ganz(x)||!ganz(z)||x<0||z<0||x>=q.W||z>=q.D) return []; const da=new Set([x+','+z]), L=[[x,z]];
  for (let i=0;i<L.length;i++) { const [a,b]=L[i]; for (const [c,d,k] of [[a-1,b,'v,'+a+','+b],[a+1,b,'v,'+(a+1)+','+b],[a,b-1,'h,'+a+','+b],[a,b+1,'h,'+a+','+(b+1)]]) { if (c<0||d<0||c>=q.W||d>=q.D||q.w[k]||da.has(c+','+d)) continue; da.add(c+','+d); L.push([c,d]); } }
  return L;
}
function raumName(q,L) {
  const da=new Set(L.map(c=>c.join())), n=new Set(q.m.filter(m=>da.has(m.x+','+m.z)).map(m=>m.t)), h=(...a)=>a.some(t=>n.has(t));
  return h('wc','dusche','wanne')?'Bad':h('whirl')?'Wellnessraum':h('untersuch')?'Behandlungsraum':h('doppel','bett','etage','himmel')?'Schlafzimmer':h('kueche')?'Küche':h('esstisch')?'Essbereich':da.has(q.tuer+','+(q.D-1))?(h('theke','sofa')?'Eingangshalle':'Flur'):h('schreib')?'Büro':h('sofa','tv','kamin','klavier')?'Wohnzimmer':h('regal','schrank')?'Abstellraum':'Raum';
}
const masse = m => { const N=MOEBEL[m.t]; return m.r%2?[N.d,N.w]:[N.w,N.d]; };
const wandpreis = (b,art) => Math.round((art===2?40:15)*(BAUTEN[b.t].mf||2));
function belegung(s, ohne) { const m=new Map(); for (const id in s.bauten) { if (id===ohne) continue; const b=s.bauten[id],[w,d]=mass(b.t,b.r); for (let i=0;i<w;i++) for (let j=0;j<d;j++) m.set((b.x+i)+','+(b.z+j),id); } return m; }
function platzFrei(s,t,x,z,r,ohne,bel) {
  if (!eigen(BAUTEN,t)||!ganz(x)||!ganz(z)||![0,1,2,3].includes(r)) return false;
  if (t==='strasse'&&(x%2||z%2)) return false;        // festes Raster, damit Straßen immer aneinander passen
  bel=bel||belegung(s,ohne); const [w,d]=mass(t,r), am=BAUTEN[t].strand, m=am?stegReihe(s):0;
  for (let i=0;i<w;i++) for (let j=0;j<d;j++) if (!(am?strandfeld(s,x+i,z+j,m):s.land[parzelle(x+i,z+j)])||bel.has((x+i)+','+(z+j))) return false;
  return true;
}
function moebelFrei(b,t,x,z,r,ohne) {
  if (!eigen(MOEBEL,t)||!ganz(x)||!ganz(z)||![0,1,2,3].includes(r)) return false;
  const M=MOEBEL[t],[w,d]=r%2?[M.d,M.w]:[M.w,M.d],q=innen(b); if (!q||x<0||z<0||x+w>q.W||z+d>q.D) return false;
  for (let i=0;i<w;i++) for (let j=0;j<d;j++) if ((i&&q.w['v,'+(x+i)+','+(z+j)])||(j&&q.w['h,'+(x+i)+','+(z+j)])) return false;   // nicht quer durch eine Wand
  return !q.m.some((m,i)=>{ if (i===ohne) return false; const N=MOEBEL[m.t]; if (!!N.flach!==!!M.flach) return false; const [a,c]=m.r%2?[N.d,N.w]:[N.w,N.d]; return x<m.x+a&&m.x<x+w&&z<m.z+c&&m.z<z+d; });
}
// Fertige Einrichtung: was noch fehlt und Platz hat
function paket(b,lv=99) {
  const [W,D]=BAUTEN[b.t].raum||[0,0], q={t:b.t,g:b.g,m:(b.m||[]).slice()}, neu=[]; if (!W) return {neu,kosten:0};
  for (const [t,x,z,r] of [[lv<moebelAb('doppel')?'bett':'doppel',1,0,0],['nacht',0,0,0],['sofa',0,D-2,1],['teppich',1,D-2,0],['pflanze',W-1,0,0],['lampe',3,0,0],['tisch',W-1,D-2,0],['stuhl',W-1,D-1,2],['tv',W-3,0,0],['spiegel',0,2,1],['minibar',W-1,1,3]])
    if (moebelAb(t)<=lv&&!q.m.some(m=>m.t===t)&&moebelFrei(q,t,x,z,r)) { const m={t,x,z,r}; q.m.push(m); neu.push(m); }
  return {neu, kosten:neu.reduce((k,m)=>k+moebelpreis(b,m.t),0)};
}
// Kassen bis zum Zeitpunkt now, Wetterabschnitt für Abschnitt (höchstens vier Stunden, dann sind sie voll)
function kassen(s, now) {
  const k={}, je={}; for (const id in s.bauten) k[id]=s.bauten[id].k; let t=s.zeit;
  for (let i=0;i<25&&t<now;i++) { const e=Math.min(now,(Math.floor(t/ABSCHNITT)+1)*ABSCHNITT), wt=wetter(s,t), r=(je[wt]=je[wt]||werte(s,wt).rate), dt=(e-t)/60000;
    for (const id in k) if (r[id]) k[id]=Math.max(k[id],Math.min(r[id]*kasseMin(s),k[id]+r[id]*dt)); t=e; }
  return k;
}
function abrechnen(s, now) { if (now<=s.zeit) return; const k=kassen(s,now); for (const id in k) s.bauten[id].k=k[id]; { const u=umwelt(s,now); s.sauber=sauberkeit(s,now); s.umwelt=u; } s.zeit=now;
  const M=s.muell=s.muell||[], soll=Math.min(MUELL_MAX,Math.floor((100-s.sauber)/6)); s.mnr=s.mnr||1; while (M.length<soll) M.push(s.mnr++); while (M.length>soll+3) M.shift(); }
const kasse = (s,id,now) => Math.floor(kassen(s,now)[id]||0);

const nein = f => ({ok:false,fehler:f});
// Einzige Stelle, an der sich der Spielstand ändert
function apply(s, a, now) {
  if (!a||typeof a!=='object') return nein('Unbekannte Aktion');
  const e={ok:true,art:a.a}, b=eigen(s.bauten,a.id)?s.bauten[a.id]:null, T=b&&BAUTEN[b.t];
  const zahle=k=>{ if (s.geld<k) return false; s.geld-=k; s.stat.kosten+=k; return true; };
  const arm=k=>nein('Dafür fehlen euch noch '+(k-s.geld).toLocaleString('de-DE')+' Münzen');
  const vor=()=>abrechnen(s,now);
  switch (a.a) {
  case 'bauen': {
    if (!eigen(BAUTEN,a.t)) return nein('Unbekanntes Gebäude'); const t=BAUTEN[a.t];
    if (level(s)<t.ab) return nein('Erst ab Insellevel '+t.ab); const v=a.v||0,f=a.f||0; if (!stilOk(a.t,v,f)) return nein('Diese Bauart gibt es nicht'); if (!stilFrei(s,a.t,v,f)) return nein(GESPERRT); if (t.nur&&anzahl(s,a.t)>=t.nur) return nein(t.nur>1?'Mehr als '+t.nur+' davon gehen nicht':'Das habt ihr schon'); if (!platzFrei(s,a.t,a.x,a.z,a.r)) return nein(t.strand?'Das geht nur am Strand':'Hier ist kein Platz');
    if (s.geld<t.kosten) return arm(t.kosten); vor(); zahle(t.kosten);
    e.id='b'+s.nr++; s.bauten[e.id]={t:a.t,x:a.x,z:a.z,r:a.r,s:1,k:0,v,f,...(t.raum?{m:[],wand:0,boden:0,must:0}:{})}; e.text=t.name+' gebaut'; break; }
  case 'stil': if (!b) return nein('Gebäude nicht gefunden'); if (!stilOk(b.t,a.v,a.f)) return nein('Diese Bauart gibt es nicht'); if (!stilFrei(s,b.t,a.v,a.f,b)) return nein(GESPERRT); b.v=a.v; b.f=a.f; e.id=a.id; break;
  case 'versetzen': if (!b) return nein('Gebäude nicht gefunden'); if (!platzFrei(s,b.t,a.x,a.z,a.r,a.id)) return nein(T.strand?'Das geht nur am Strand':'Hier ist kein Platz'); b.x=a.x;b.z=a.z;b.r=a.r; break;
  case 'abreissen': if (!b) return nein('Gebäude nicht gefunden'); if (T.betten&&alle(s).filter(q=>BAUTEN[q.t].betten).length<2) return nein('Eine Unterkunft braucht ihr mindestens');
    vor(); { let w=T.kosten; for (let i=1;i<b.s;i++) w+=stufenpreis({t:b.t,s:i}); e.betrag=Math.floor(w/2)+Math.floor(b.k); s.geld+=e.betrag; } delete s.bauten[a.id]; e.text=T.name+' abgerissen'; break;
  case 'ausbauen': { if (!b) return nein('Gebäude nicht gefunden'); if (b.s>=maxStufe(b)) return nein('Schon auf der höchsten Stufe'); const k=stufenpreis(b); if (s.geld<k) return arm(k); vor(); zahle(k); b.s++; e.id=a.id; e.text=T.name+' ist jetzt Stufe '+b.s; break; }
  case 'abholen': { if (!b) return nein('Gebäude nicht gefunden'); vor(); const g=Math.floor(b.k); if (g<1) return nein('Noch nichts in der Kasse'); b.k-=g; s.geld+=g; s.umsatz+=g; e.betrag=g; e.id=a.id; break; }
  case 'alles': { vor(); let g=0; for (const q of alle(s)) { const v=Math.floor(q.k); q.k-=v; g+=v; } if (!g) return nein('Noch nichts in den Kassen'); s.geld+=g; s.umsatz+=g; e.betrag=g; break; }
  case 'firma': { const F=eigen(FIRMEN,a.f)&&FIRMEN[a.f]; if (!F) return nein('Diese Firma gibt es nicht'); if (s.firmen&&s.firmen[a.f]) return nein('Diese Firma ist schon da'); const p=standort(s).summe; if (p<F.ruf) return nein(F.name+' kommt erst ab '+F.ruf+' Standortpunkten'); if (s.geld<F.kosten) return arm(F.kosten); vor(); zahle(F.kosten); s.firmen=s.firmen||{}; s.firmen[a.f]=1; e.text=F.name+' zieht auf eure Insel'; break; }
  case 'anreiz': { const X=eigen(ANREIZE,a.x)&&ANREIZE[a.x]; if (!X) return nein('Das gibt es nicht'); if (s.anreiz&&s.anreiz[a.x]) return nein('Das habt ihr schon'); if (s.geld<X.kosten) return arm(X.kosten); vor(); zahle(X.kosten); s.anreiz=s.anreiz||{}; s.anreiz[a.x]=1; e.text=X.name+': +'+X.punkte+' Standortpunkte'; break; }
  case 'planen': { if (stellen(s).length>=STELLEN_MAX) return nein('Mehr als '+STELLEN_MAX+' Baustellen gleichzeitig gehen nicht'); const f=planOrdnen(s,a.f); if (!f) return nein('Diese Fläche geht nicht'); const p=landpreis(s,f.length), k=vermessung(p); if (s.geld<k) return arm(k); vor(); zahle(k); s.stellen=stellen(s); s.snr=(s.snr||0)+1; s.stellen.push({id:s.snr,f,ph:0,fa:null,von:0,bis:0,p}); e.id=s.snr; e.text='Neue Fläche vermessen: '+(f.length*64)+' m²'; break; }
  case 'auftrag': { const q=stellen(s).find(q=>q.id===a.nr), F=eigen(FIRMEN,a.f)&&FIRMEN[a.f]; if (!q) return nein('Baustelle nicht gefunden'); if (q.fa) return nein('Hier wird schon gearbeitet'); if (!F||!s.firmen||!s.firmen[a.f]) return nein('Diese Firma ist noch nicht auf der Insel'); if (F.g!==SCHRITTE[q.ph].g) return nein('Das kann diese Firma nicht'); if (beschaeftigt(s,a.f)) return nein(F.name+' arbeitet gerade woanders'); const k=schrittpreis(q,a.f); if (s.geld<k) return arm(k); vor(); zahle(k); q.fa=a.f; q.von=now; q.bis=now+schrittdauer(q,a.f); e.text=F.name+' fängt an'; break; }
  case 'schrittFertig': { const q=stellen(s).find(q=>q.id===a.nr); if (!q||!q.fa||now<q.bis) return nein('Noch nicht fertig'); vor(); const n=SCHRITTE[q.ph].name; q.ph++; q.fa=null; q.von=q.bis=0; if (q.ph>=SCHRITTE.length) { for (const k of q.f) s.land[k]=1; s.stellen=s.stellen.filter(x=>x!==q); s.stat.neuland=(s.stat.neuland||0)+1; e.text='Geschafft! '+(q.f.length*64)+' m² neues Bauland'; } else e.text='Fertig: '+n; break; }
  case 'planWeg': { const q=stellen(s).find(q=>q.id===a.nr); if (!q||q.ph||q.fa) return nein('Diese Baustelle läuft schon'); s.stellen=s.stellen.filter(x=>x!==q); e.text='Fläche verworfen'; break; }
  case 'moebel': { if (!b||!innen(b)) return nein('Hier gibt es kein Zimmer'); if (eigen(MOEBEL,a.t)&&level(s)<moebelAb(a.t)) return nein('Erst ab Insellevel '+moebelAb(a.t)); if (!moebelFrei(b,a.t,a.x,a.z,a.r)) return nein('Hier passt das nicht hin'); const k=moebelpreis(b,a.t); if (s.geld<k) return arm(k); const v=a.v||0,f=a.f||0; if (!mStilOk(v,f)) return nein('Diesen Stil gibt es nicht'); if (!mStilFrei(s,v,f)) return nein(GESPERRT); vor(); zahle(k); eigenerGrund(b); b.m.push({t:a.t,x:a.x,z:a.z,r:a.r,v,f}); break; }
  case 'moebelStil': if (!b||!innen(b)||!ganz(a.i)||!innen(b).m[a.i]) return nein('Möbel nicht gefunden'); if (!mStilOk(a.v,a.f)) return nein('Diesen Stil gibt es nicht'); if (!mStilFrei(s,a.v,a.f,innen(b).m[a.i])) return nein(GESPERRT); eigenerGrund(b); b.m[a.i].v=a.v; b.m[a.i].f=a.f; break;
  case 'zimmerstil': { const z=ganz(a.st)&&ZSTILE[a.st]; if (!b||!innen(b)||!z) return nein('Ungültige Auswahl'); if (level(s)<AB.zstile[a.st]&&!(a.kauf&&b.wand===z.wand&&b.boden===z.boden&&(b.must||0)===z.must)) return nein(GESPERRT);
    if (a.kauf) { const p=paket(b,level(s)); if (!p.neu.length) return nein('Das Zimmer ist schon komplett'); if (s.geld<p.kosten) return arm(p.kosten); vor(); zahle(p.kosten); eigenerGrund(b); b.m.push(...p.neu); }
    eigenerGrund(b); for (const k in b.g.c) b.g.c[k]=z.wand*100+z.must*10+(b.g.c[k]%10===3?3:z.boden);   // Fliesen bleiben Fliesen
    b.wand=z.wand; b.must=z.must; b.boden=z.boden; for (const m of b.m) { m.v=z.v; m.f=z.f; } break; }
  case 'moebelWeg': { if (!b||!innen(b)||!ganz(a.i)||!innen(b).m[a.i]) return nein('Möbel nicht gefunden'); vor(); eigenerGrund(b); if (!b.m[a.i].s) s.geld+=Math.floor(moebelpreis(b,b.m[a.i].t)/2); b.m.splice(a.i,1); break; }
  case 'moebelSchieb': { const q=b&&innen(b), m=q&&ganz(a.i)&&q.m[a.i]; if (!m) return nein('Möbel nicht gefunden'); if (!moebelFrei(b,m.t,a.x,a.z,a.r,a.i)) return nein('Hier passt das nicht hin'); eigenerGrund(b); Object.assign(b.m[a.i],{x:a.x,z:a.z,r:a.r}); break; }
  // art 1 = Wand ziehen, 2 = Tür einsetzen, 0 = einreißen
  case 'wand': { const q=b&&innen(b); if (!q||![0,1,2].includes(a.art)||!Array.isArray(a.e)||!a.e.length||a.e.length>40) return nein('Ungültige Auswahl'); const E=[...new Set(a.e)].filter(k=>a.art?q.w[k]!==a.art:q.w[k]); for (const k of a.e) if (!kante(q,k)) return nein('Außenwände bleiben stehen');
    if (a.art===2&&E.some(k=>!q.w[k])) return nein('Für eine Tür braucht ihr erst eine Wand'); if (!E.length) return nein(a.art?'Hier steht das schon':'Hier ist keine Wand');
    if (a.art===1) for (const k of E) { const [o,x,z]=kante(q,k); if (q.m.some(m=>{ const [w,d]=masse(m); return o==='v'?x>m.x&&x<m.x+w&&z>=m.z&&z<m.z+d:z>m.z&&z<m.z+d&&x>=m.x&&x<m.x+w; })) return nein('Da stehen Möbel im Weg'); }
    const p=a.art?E.length*wandpreis(b,a.art):0; if (s.geld<p) return arm(p); vor(); if (p) zahle(p); eigenerGrund(b); for (const k of E) if (a.art) b.g.w[k]=a.art; else delete b.g.w[k]; e.id=a.id; break; }
  case 'raum': if (!b||!innen(b)||![a.wand,a.boden,a.must||0].every(ganz)||!WAENDE[a.wand]||!BOEDEN[a.boden]||!MUSTER[a.must||0]) return nein('Ungültige Auswahl'); { const st=a.wand*100+(a.must||0)*10+a.boden, q=innen(b), l=level(s), alt=a.x!==undefined&&a.x>=0&&a.z>=0?zellStil(q,a.x,a.z):q.wand*100+q.must*10+q.boden; if ((l<AB.waende[a.wand]&&a.wand!==Math.floor(alt/100))||(l<AB.muster[a.must||0]&&(a.must||0)!==Math.floor(alt/10)%10)||(l<AB.boeden[a.boden]&&a.boden!==alt%10)) return nein(GESPERRT); if (a.x!==undefined) { const L=raumVon(innen(b),a.x,a.z); if (!L.length) return nein('Raum nicht gefunden'); eigenerGrund(b); for (const c of L) b.g.c[c.join()]=st; break; } eigenerGrund(b); b.g.c={}; } b.must=a.must||0; b.wand=a.wand; b.boden=a.boden; break;
  case 'preis': if (!PREISE[a.p]||!ganz(a.p)) return nein('Ungültiger Preis'); vor(); s.preis=a.p; break;
  case 'einstellen': { const P=eigen(PERSONAL,a.r)&&PERSONAL[a.r]; if (!P) return nein('Diese Stelle gibt es nicht'); if (level(s)<P.ab) return nein('Erst ab Insellevel '+P.ab); const q=team(s,a.r); if (q.n>=P.max) return nein('Dieses Team ist schon komplett');
    const k=einstellpreis(s,a.r); if (s.geld<k) return arm(k); vor(); zahle(k); s.team=s.team||{}; s.team[a.r]={n:q.n+1,st:q.st}; e.text=P.eine+' eingestellt'; break; }
  case 'entlassen': { const P=eigen(PERSONAL,a.r)&&PERSONAL[a.r]; if (!P||team(s,a.r).n<1) return nein('Hier arbeitet niemand'); vor(); s.team[a.r].n--; e.text=P.eine+' verabschiedet'; break; }
  case 'schulen': { const P=eigen(PERSONAL,a.r)&&PERSONAL[a.r]; if (!P||team(s,a.r).n<1) return nein('Hier arbeitet niemand'); if (P.max<2||s.team[a.r].st>=SCHULUNG_MAX) return nein('Mehr Schulung gibt es nicht'); const k=schulpreis(s,a.r); if (s.geld<k) return arm(k); vor(); zahle(k); s.team[a.r].st++; e.text=P.name+': Schulung geschafft'; break; }
  case 'extra': { const X=eigen(EXTRAS,a.x)&&EXTRAS[a.x]; if (!X) return nein('Das gibt es nicht'); if (level(s)<X.ab) return nein('Erst ab Insellevel '+X.ab); if (hat(s,a.x)) return nein('Das habt ihr schon'); if (s.geld<X.kosten) return arm(X.kosten); vor(); zahle(X.kosten); s.extra=s.extra||{}; s.extra[a.x]=1; e.text=X.name+' ist da'; break; }
  case 'aufheben': { vor(); const i=(s.muell||[]).indexOf(a.nr); if (i<0) return nein('Schon weggeräumt'); s.muell.splice(i,1); s.sauber=Math.min(100,s.sauber+5); s.umwelt=Math.min(100,s.umwelt+1); s.stat.muell=(s.stat.muell||0)+1; e.betrag=10+level(s)*5; s.geld+=e.betrag; break; }
  case 'name': { const n=String(a.name||'').replace(/[<>&"]/g,'').trim().slice(0,28); if (!n) return nein('Bitte einen Namen eingeben'); s.name=n; break; }
  case 'wunschNeu': { if (s.wunsch&&now<s.wunsch.bis) return nein('Es gibt schon einen Wunsch'); const G=werte(s,wetter(s,now)).gaeste, w=[...new Set(alle(s).filter(q=>wetterFaktor(q.t,wetter(s,now))>0).map(q=>BAUTEN[q.t].ware).filter(Boolean))].sort(); if (!w.length||G<1) return nein('Noch keine Wünsche'); const z=(s.wnr*7919+s.rev*31)>>>0; s.wunsch={id:s.wnr++,gast:z%Math.min(G,SICHTBAR),ware:w[z%w.length],bis:now+150000}; break; }
  case 'wunsch': { const q=s.wunsch; if (!q||q.id!==a.nr||now>q.bis) return nein('Der Wunsch ist vorbei'); if (a.ware!==q.ware) return nein('Das war nicht gewünscht'); e.betrag=Math.round((60+level(s)*45)*(a.zuzweit?2:1)*(1+.2*stufeVon(s,'zuhause'))); s.geld+=e.betrag; s.umsatz+=e.betrag; s.stat.wuensche++; s.wunsch=null; e.text=a.zuzweit?'Zu zweit geschafft: doppeltes Trinkgeld!':'Gast glücklich gemacht'; break; }
  default: return nein('Unbekannte Aktion'); }
  while (ZIELE[s.ziel]&&ZIELE[s.ziel].f(s)) { s.geld+=ZIELE[s.ziel].lohn; (e.ziele=e.ziele||[]).push(s.ziel); s.ziel++; }
  s.rev++; return e;
}
const SICHTBAR = 36;
function innenOk(b) {
  if (b.g===undefined&&(BAUTEN[b.t].raum||b.m===undefined)) return true; const q=innen(b); if (!q||!b.g||!Array.isArray(b.m)||b.m.length>400||!WAENDE[b.wand]||!BOEDEN[b.boden]||!MUSTER[b.must||0]) return false;
  if (!b.m.every(m=>m&&eigen(MOEBEL,m.t)&&mStilOk(m.v||0,m.f||0)&&[0,1,2,3].includes(m.r)&&ganz(m.x)&&ganz(m.z)&&m.x>=0&&m.z>=0&&m.x+masse(m)[0]<=q.W&&m.z+masse(m)[1]<=q.D)) return false;
  if (![b.g.w,b.g.c].every(o=>o&&typeof o==='object')) return false;
  for (const k in b.g.w) if (!kante(q,k)||![1,2].includes(b.g.w[k])) return false;
  for (const k in b.g.c) { const v=b.g.c[k]; if (!/^\d{1,2},\d{1,2}$/.test(k)||!ganz(v)||v<0||!WAENDE[Math.floor(v/100)]||!MUSTER[Math.floor(v/10)%10]||!BOEDEN[v%10]) return false; }
  return true;
}
// Grobe Prüfung eines von außen kommenden Spielstands
function gueltig(s) {
  try {
    if (!s||s.v!==3||!Number.isFinite(s.geld)||!Number.isFinite(s.umsatz)||!Number.isFinite(s.zeit)||!ganz(s.ziel)||typeof s.name!=='string'||!s.stat) return false;
    if (/[<>&"]/.test(s.name)||s.name.length>40) return false;
    const stueck=k=>typeof k==='string'&&/^-?\d{1,2},-?\d{1,2}$/.test(k)&&k.split(',').every(n=>+n>=-PMAX&&+n<PMAX);
    for (const k in s.land) if (!stueck(k)) return false; if (stegReihe(s)<-PMAX) return false;
    for (const [n,L] of [['firmen',FIRMEN],['anreiz',ANREIZE]]) if (s[n]!==undefined) { if (!s[n]||typeof s[n]!=='object') return false; for (const k in s[n]) if (!eigen(L,k)||s[n][k]!==1) return false; }
    if (s.snr!==undefined&&!Number.isInteger(s.snr)) return false;
    if (s.stellen!==undefined&&!(Array.isArray(s.stellen)&&s.stellen.length<=STELLEN_MAX&&s.stellen.every(q=>q&&Number.isInteger(q.id)&&Array.isArray(q.f)&&q.f.length>0&&q.f.length<=PLAN_MAX&&q.f.every(stueck)&&[0,1,2].includes(q.ph)&&(q.fa===null||eigen(FIRMEN,q.fa))&&Number.isFinite(q.von)&&Number.isFinite(q.bis)&&Number.isFinite(q.p)))) return false;
    for (const id in s.bauten) { const b=s.bauten[id]; if (!/^b\d+$/.test(id)||!eigen(BAUTEN,b.t)||!ganz(b.x)||!ganz(b.z)||![0,1,2,3].includes(b.r)||!ganz(b.s)||b.s<1||b.s>MAXSTUFE||!Number.isFinite(b.k)||!stilOk(b.t,b.v||0,b.f||0)) return false;
      if (BAUTEN[b.t].raum&&(!Array.isArray(b.m)||!WAENDE[b.wand]||!BOEDEN[b.boden]||!MUSTER[b.must||0]||!b.m.every(m=>eigen(MOEBEL,m.t)&&mStilOk(m.v||0,m.f||0)&&ganz(m.x)&&ganz(m.z)&&ganz(m.r)))) return false;
      if (!innenOk(b)) return false; }
    if ((s.umwelt!==undefined&&!(s.umwelt>=0&&s.umwelt<=100))||(s.sauber!==undefined&&!(s.sauber>=0&&s.sauber<=100))||(s.preis!==undefined&&!(ganz(s.preis)&&PREISE[s.preis]))||(s.mnr!==undefined&&!Number.isInteger(s.mnr))||(s.muell!==undefined&&!(Array.isArray(s.muell)&&s.muell.length<=20&&s.muell.every(n=>Number.isInteger(n))))) return false;
    if (s.team!==undefined) { if (!s.team||typeof s.team!=='object') return false; for (const k in s.team) { const q=s.team[k]; if (!eigen(PERSONAL,k)||!q||!ganz(q.n)||q.n<0||q.n>PERSONAL[k].max||!ganz(q.st)||q.st<1||q.st>SCHULUNG_MAX) return false; } }
    if (s.extra!==undefined) { if (!s.extra||typeof s.extra!=='object') return false; for (const k in s.extra) if (!eigen(EXTRAS,k)||s.extra[k]!==1) return false; }
    if (s.wunsch&&(!eigen(WARE,s.wunsch.ware)||!ganz(s.wunsch.gast))) return false;
    werte(s); return true;
  } catch (e) { return false; }
}
const API={AB,stilAb,moebelAb,stilFrei,mStilFrei,neuAb,entsorgung,umweltTeile,umweltZiel,umwelt,MUELLBOOT,GRUBE_M3,PERSONAL,EXTRAS,SCHULUNG_MAX,team,kraft,lohn,loehne,einstellpreis,schulpreis,kopfzahl,hat,kasseMin,ZELLE,PZ,PMAX,SICHTBAR,BAUTEN,MOEBEL,WAENDE,BOEDEN,BODENNAMEN,MUSTER,STILE,FARBEN,FARBIG,MSTILE,ZSTILE,paket,WETTER,ABSCHNITT,WINDRAD,RAD_WIND,BEDARF,KABEL_KW,QUELLE_M3,ENTSALZEN_KWH,wetter,wetterFaktor,windkraft,versorgung,kassen,PREISE,GEWICHT,LAERM,laut,sauberkeit,sauberZiel,LEVEL,ZIELE,WARE,neu,apply,werte,kenn,komfort,level,stufenpreis,maxStufe,landpreis,flaeche,SCHRITTE,GEWERK,FIRMEN,ANREIZE,PLAN_MIN,PLAN_MAX,STELLEN_MAX,standort,stegReihe,fahrrinne,stellen,planbar,planOrdnen,vermessung,schrittpreis,schrittdauer,beschaeftigt,sichtLand,wandle,GRUND,innen,zellStil,kante,raumVon,raumName,masse,wandpreis,moebelpreis,moebelFrei,platzFrei,strandfeld,stufeVon,belegung,mass,parzelle,kasse,gueltig,strassen,anStrasse,alle,eigen};
if (typeof module!=='undefined'&&module.exports) module.exports=API; else w.REGELN=API;
})(typeof window!=='undefined'?window:globalThis);
