// Monster-Bausteine: Teile und Gegenstände
// Gemeinsame Datei für alle Monster-Spiele der Lernplattform. Nur Daten, keine Spiellogik.
// WICHTIG: Die Reihenfolge in COS ist Teil der Spielstand-Codes. Neue Gegenstände nur ganz hinten anhängen,
// nie etwas löschen oder umsortieren.

const SLOTS = [
  {k:'color', n:'Farbe', i:'🎨'}, {k:'pattern', n:'Muster', i:'🔶'}, {k:'eyes', n:'Augen', i:'👀'}, {k:'mouth', n:'Mund', i:'👄'},
  {k:'head', n:'Kopf', i:'🎩'}, {k:'face', n:'Gesicht', i:'🕶️'}, {k:'body', n:'Kleidung', i:'🧣'}, {k:'hand', n:'Hand', i:'✋'},
  {k:'pet', n:'Haustier', i:'🐾'}, {k:'bg', n:'Kulisse', i:'🖼️'}, {k:'fx', n:'Treffer-Effekt', i:'✨'}, {k:'title', n:'Titel', i:'🏷️'}
];
const SLOT_NAME = {}; SLOTS.forEach(s => { SLOT_NAME[s.k] = s.n; });
// src: 'S' = Start, Zahl = Level, 'C' = Kisten, 'A:key' = Erfolg, 'P1'..'P3' = Monster-Pass
// WICHTIG: Reihenfolge nur hinten ergänzen – der Index steht im Speichercode.
const COS = [];
{   // Hilfsnamen (I, WG, WG2) gelten nur innerhalb dieses Blocks
const I = (s, k, n, r, src, x) => { COS.push(Object.assign({s, k, n, r, src}, x || {})); };
// Farben
I('color','gruen','Grün',0,'S',{a:'#6ff07a',b:'#1fae4b'});
I('color','lila','Lila',0,'S',{a:'#c29cff',b:'#7a4fe0'});
I('color','orange','Orange',0,'S',{a:'#ffbe5c',b:'#f2742b'});
I('color','blau','Blau',0,3,{a:'#7fdcff',b:'#2f8fe8'});
I('color','pink','Pink',0,6,{a:'#ffa8d8',b:'#f0559f'});
I('color','rot','Rot',0,8,{a:'#ff8a7a',b:'#d93a3a'});
I('color','gold','Gold',1,12,{a:'#ffe98a',b:'#e0a400'});
I('color','regenbogen','Regenbogen',2,16,{stops:['#ff6b6b','#ffd93d','#5ef08a','#4dabff','#b86bff'], b:'#7a3fd0'});
I('color','galaxie','Galaxie',2,20,{galaxy:true, b:'#2f1d7a'});
I('color','tuerkis','Türkis',0,'C',{a:'#6ff5e0',b:'#14a89a'});
I('color','mint','Mint',0,'C',{a:'#c4ffd9',b:'#5ccf95'});
I('color','schoko','Schoko',0,'C',{a:'#d39a6a',b:'#7a4625'});
I('color','schnee','Schneeweiß',1,'C',{a:'#ffffff',b:'#b8c8e0'});
I('color','nacht','Mitternacht',1,'C',{a:'#6a70a8',b:'#1d1f3d'});
I('color','eis','Eiskristall',1,'C',{stops:['#ffffff','#a8e8ff','#4aa8ff'], b:'#2f78c8'});
I('color','gift','Giftgrün',1,'C',{stops:['#e4ff5c','#3ddc84','#7a2bd1'], b:'#4b2a8a'});
I('color','lava','Lava',2,'C',{stops:['#ffe066','#ff6a00','#c4001d'], b:'#8a1010'});
I('color','bonbon','Bonbon',2,'C',{stops:['#ff9ad5','#ffe3f1','#8be8ff'], b:'#c45a9a'});
I('color','dschungel','Dschungelgrün',1,'P1',{a:'#b4ef6a',b:'#2f7d32'});
I('color','mond','Mondstaub',1,'P2',{stops:['#f4f6ff','#b5bdd6','#6d7799'], b:'#4b5470'});
I('color','disco','Disco-Glitzer',2,'P3',{stops:['#ff4fa3','#ffd23f','#3ee6ff','#b48cff'], b:'#7a2b9a', sparkle:true});
// Muster
I('pattern','none','Ohne',0,'S'); I('pattern','punkte','Punkte',0,'S'); I('pattern','streifen','Streifen',0,'C'); I('pattern','flecken','Flecken',0,'C');
I('pattern','sterne','Sterne',1,'C'); I('pattern','herzen','Herzen',1,'C'); I('pattern','schuppen','Drachenschuppen',1,'C'); I('pattern','blitze','Blitze',2,'C');
I('pattern','karo','Rechenkaro',1,18); I('pattern','zahlen','Einmaleins',2,'A:sure50'); I('pattern','tiger','Tigerstreifen',1,'P1'); I('pattern','sternbild','Sternbilder',1,'P2'); I('pattern','glitzer','Glitzer',2,'P3');
// Augen
I('eyes','normal','Kulleraugen',0,'S'); I('eyes','froh','Fröhlich',0,'S'); I('eyes','boese','Kampfblick',0,4); I('eyes','muede','Verschlafen',0,'C');
I('eyes','schielen','Schielauge',0,'C'); I('eyes','wimpern','Wimpern',0,'C'); I('eyes','stern','Sternaugen',1,'C'); I('eyes','herz','Herzaugen',1,'C');
I('eyes','zyklop','Zyklop',1,'C'); I('eyes','spirale','Hypno-Augen',1,'C'); I('eyes','drei','Drei Augen',2,'C'); I('eyes','laser','Laseraugen',2,'P2'); I('eyes','glitzer','Glitzeraugen',1,'P3');
// Mund
I('mouth','zaehne','Zahnlücke',0,'S'); I('mouth','laecheln','Lächeln',0,'S'); I('mouth','breit','Breites Grinsen',0,7); I('mouth','zunge','Zunge raus',0,'C');
I('mouth','o','Staunen',0,'C'); I('mouth','katze','Katzenmund',0,'C'); I('mouth','vampir','Vampirzähne',1,'C'); I('mouth','bart','Schnurrbart',1,'C');
I('mouth','kaugummi','Kaugummiblase',1,'C'); I('mouth','monster','Monsterzähne',2,'C'); I('mouth','troete','Partytröte',1,'P3');
// Kopf
I('head','none','Ohne',0,'S'); I('head','kappe','Kappe',0,2,{e:'🧢'}); I('head','schleife','Schleife',0,3,{e:'🎀'}); I('head','zylinder','Zylinder',0,5,{e:'🎩'});
I('head','sonnenhut','Sonnenhut',0,7,{e:'👒'}); I('head','doktor','Doktorhut',1,9,{e:'🎓'}); I('head','krone','Krone',1,12,{e:'👑'}); I('head','stern','Stern',1,15,{e:'🌟'});
I('head','flamme','Flamme',2,18,{e:'🔥'}); I('head','blume','Blume',0,'C',{e:'🌸'}); I('head','sonnenblume','Sonnenblume',0,'C',{e:'🌻'}); I('head','pilz','Pilz',0,'C',{e:'🍄'});
I('head','helm','Rettungshelm',0,'C',{e:'⛑️'}); I('head','katzenohren','Katzenohren',0,'C',{behind:true}); I('head','kochmuetze','Kochmütze',0,'C'); I('head','kuerbis','Kürbis',1,'C',{e:'🎃'});
I('head','antennen','Antennen',1,'C',{behind:true}); I('head','hasenohren','Hasenohren',1,'C',{behind:true}); I('head','propeller','Propellermütze',1,'C'); I('head','heiligenschein','Heiligenschein',2,'C');
I('head','zauberhut','Zauberhut',2,'C'); I('head','wikinger','Wikingerhelm',2,'C'); I('head','regenbogen','Regenbogen',2,'A:w2',{e:'🌈'}); I('head','safari','Safarihut',1,'P1');
I('head','astronaut','Astronautenhelm',2,'P2'); I('head','partyhut','Partyhut',1,'P3');
// Gesicht
I('face','none','Ohne',0,'S'); I('face','sommersprossen','Sommersprossen',0,'S',{under:true}); I('face','nerd','Rechenbrille',0,13); I('face','sternwangen','Sternwangen',0,'C',{under:true});
I('face','pflaster','Pflaster',0,'C'); I('face','augenklappe','Augenklappe',0,'C'); I('face','sonnenbrille','Sonnenbrille',1,'C'); I('face','monokel','Monokel',1,'C');
I('face','maske','Heldenmaske',1,'C',{under:true}); I('face','tarnfarbe','Tarnfarbe',1,'P1',{under:true}); I('face','visier','Visier',2,'P2'); I('face','herzbrille','Herzbrille',1,'P3');
// Kleidung
I('body','none','Ohne',0,'S'); I('body','schal','Schal',0,10); I('body','fliege','Fliege',0,'C'); I('body','krawatte','Krawatte',0,'C');
I('body','halstuch','Halstuch',0,'C'); I('body','kette','Goldkette',1,'C'); I('body','umhang','Umhang',1,'C'); I('body','rettungsring','Schwimmring',1,'C');
I('body','heldenumhang','Heldenumhang',2,'C'); I('body','shirt','1×1-Shirt',1,19); I('body','medaille','Medaille',2,'A:perfect10'); I('body','lianen','Lianen-Schal',1,'P1');
I('body','raumanzug','Raumanzug',2,'P2'); I('body','glitzerfliege','Glitzerfliege',1,'P3');
// Hand
I('hand','none','Ohne',0,'S'); I('hand','bleistift','Bleistift',0,'S',{e:'✏️'}); I('hand','geodreieck','Geodreieck',0,11,{e:'📐'}); I('hand','ballon','Ballon',0,'C',{e:'🎈'});
I('hand','eis','Eis',0,'C',{e:'🍦'}); I('hand','lolli','Lolli',0,'C',{e:'🍭'}); I('hand','schirm','Schirm',0,'C',{e:'☂️'}); I('hand','buch','Bücher',0,'C',{e:'📚'});
I('hand','basketball','Basketball',0,'C',{e:'🏀'}); I('hand','pizza','Pizza',0,'C',{e:'🍕'}); I('hand','drachen','Drachen',1,'C',{e:'🪁'}); I('hand','gitarre','Gitarre',1,'C',{e:'🎸'});
I('hand','zauberstab','Zauberstab',2,'C',{e:'🪄'}); I('hand','kristall','Kristallkugel',2,'C',{e:'🔮'}); I('hand','abakus','Abakus',1,'A:t500',{e:'🧮'}); I('hand','pokal','Pokal',2,'A:w3',{e:'🏆'});
I('hand','banane','Banane',0,'P1',{e:'🍌'}); I('hand','kokos','Kokosnuss',0,'P1',{e:'🥥'}); I('hand','teleskop','Teleskop',1,'P2',{e:'🔭'}); I('hand','rakete','Rakete',1,'P2',{e:'🚀'});
I('hand','mikro','Mikrofon',1,'P3',{e:'🎤'}); I('hand','konfetti','Konfettikanone',1,'P3',{e:'🎊'});
// Begleiter
I('pet','none','Ohne',0,'S'); I('pet','kueken','Küken',0,11,{e:'🐣'}); I('pet','katze','Katze',0,'C',{e:'🐱'}); I('pet','hund','Hund',0,'C',{e:'🐶'});
I('pet','frosch','Frosch',0,'C',{e:'🐸'}); I('pet','schildkroete','Schildkröte',0,'C',{e:'🐢'}); I('pet','biene','Biene',0,'C',{e:'🐝'}); I('pet','geist','Geist',1,'C',{e:'👻'});
I('pet','schmetterling','Schmetterling',1,'C',{e:'🦋'}); I('pet','pinguin','Pinguin',1,'C',{e:'🐧'}); I('pet','dino','Dino',1,'C',{e:'🦖'}); I('pet','drache','Drache',2,'C',{e:'🐉'});
I('pet','roboter','Roboter',2,'C',{e:'🤖'}); I('pet','sternchen','Sternchen',1,25,{e:'⭐'}); I('pet','einhorn','Einhorn',2,'A:album',{e:'🦄'}); I('pet','eule','Eule',2,'A:sure210',{e:'🦉'});
I('pet','affe','Äffchen',1,'P1',{e:'🐒'}); I('pet','papagei','Papagei',1,'P1',{e:'🦜'}); I('pet','tiger','Tigerbaby',2,'P1',{e:'🐯'}); I('pet','ufo','UFO',1,'P2',{e:'🛸'});
I('pet','alien','Alien',2,'P2',{e:'👽'}); I('pet','disco','Discokugel',1,'P3',{e:'🪩'});
// Kulissen (früher „Hintergründe“): erscheinen nur hinter dem Monster. Die Kennung bleibt 'bg'.
I('bg','welt','Standard',0,'S',{g:null});
I('bg','nacht','Nachthimmel',0,'S',{g:'radial-gradient(120% 90% at 50% 0%,#2b2a6e,#0b0a26 70%)', d:['✨','⭐']});
I('bg','sonnenuntergang','Sonnenuntergang',0,14,{g:'linear-gradient(180deg,#ffb65a 0%,#ff5e7e 45%,#5a2a8c 100%)', d:['✨','☁️']});
I('bg','ozean','Ozean',0,'C',{g:'linear-gradient(180deg,#38c6f4 0%,#1565c0 55%,#0a2a5e 100%)', d:['🐠','🫧','🐟']});
I('bg','eis','Eiswelt',0,'C',{g:'linear-gradient(180deg,#e8fbff 0%,#9bd8ff 45%,#3a7bd5 100%)', d:['❄️'], light:true});
I('bg','wolken','Wolkenland',0,'C',{g:'linear-gradient(180deg,#7cc8ff 0%,#d6efff 100%)', d:['☁️'], light:true});
I('bg','herbst','Herbstwald',0,'C',{g:'linear-gradient(180deg,#f6a443 0%,#c2410c 55%,#4a1a08 100%)', d:['🍂','🍁']});
I('bg','pizza','Pizzaland',0,'C',{g:'linear-gradient(180deg,#ffd36b 0%,#ff8c42 100%)', d:['🍕'], light:true});
I('bg','bonbon','Bonbonland',1,'C',{g:'linear-gradient(160deg,#ffb6e1 0%,#c9a7ff 50%,#8be8ff 100%)', d:['🍬','🍭'], light:true});
I('bg','vulkan','Vulkan',1,'C',{g:'radial-gradient(120% 80% at 50% 110%,#ff7a1a 0%,#7a1020 50%,#1a0510 100%)', d:['🔥','🌋']});
I('bg','geister','Geisterschloss',1,'C',{g:'linear-gradient(180deg,#3a2b5c 0%,#120b24 100%)', d:['👻','🦇','🌙']});
I('bg','dino','Dino-Land',1,'C',{g:'linear-gradient(180deg,#7fd36b 0%,#2f7d32 55%,#14300f 100%)', d:['🦕','🌿','🌋']});
I('bg','neon','Neon-Stadt',2,'C',{g:'linear-gradient(160deg,#0f0c29 0%,#302b63 50%,#ff00a8 130%)', d:['✦','◆']});
I('bg','nordlicht','Nordlicht',2,'C',{g:'linear-gradient(180deg,#0b1d3a 0%,#0f5e5a 35%,#3ddc84 55%,#7a2bd1 80%,#0b0a26 100%)', d:['✨'], light:true});
I('bg','regenbogen','Regenbogenland',1,'A:w1',{g:'linear-gradient(180deg,#ff6b6b,#ffd93d,#5ef08a,#4dabff,#b86bff)', d:['🌈','☁️'], light:true});
I('bg','zahlen','Zahlenregen',1,'A:t2000',{g:'linear-gradient(180deg,#1f6b5c 0%,#0e2a3a 100%)', d:['7','×','3','=','12','5','9','×']});
I('bg','gold','Goldschatz',2,'A:w3',{g:'radial-gradient(120% 90% at 50% 20%,#fff3a0 0%,#ffc400 40%,#7a4f00 100%)', d:['✨','💎','🏆'], light:true});
I('bg','dschungel','Dschungel',1,'P1',{g:'linear-gradient(180deg,#3fa34d 0%,#1b5e20 55%,#0b2e13 100%)', d:['🌴','🍃','🦜']});
I('bg','tempel','Dschungeltempel',2,'P1',{g:'linear-gradient(180deg,#6d8a45 0%,#2c3d1c 100%)', d:['🗿','🌿','🐍']});
I('bg','weltall','Weltall',1,'P2',{g:'radial-gradient(120% 90% at 50% 0%,#2a1f74 0%,#05041a 75%)', d:['🪐','⭐','🌙']});
I('bg','schwarzesloch','Galaxie-Kern',2,'P2',{g:'radial-gradient(circle at 50% 40%,#000 0 8%,#ff9a3c 11%,#7a2bd1 28%,#05041a 60%)', d:['✨']});
I('bg','disco','Disco',1,'P3',{g:'linear-gradient(135deg,#ff4fa3 0%,#7a2bd1 50%,#3ee6ff 100%)', d:['🪩','✨'], light:true});
I('bg','buehne','Große Bühne',2,'P3',{g:'radial-gradient(120% 90% at 50% 0%,#fff7c0 0%,#ff4fa3 30%,#2a0f4a 70%)', d:['⭐','🎤']});
// Treffer-Effekte
I('fx','funken','Funken',0,'S',{e:['✨']}); I('fx','sterne','Sterne',0,8,{e:['⭐','🌟']}); I('fx','herzen','Herzen',0,'C',{e:['💖','💗']}); I('fx','blumen','Blumen',0,'C',{e:['🌸','🌼']});
I('fx','bonbons','Bonbons',0,'C',{e:['🍬','🍭']}); I('fx','schnee','Schnee',0,'C',{e:['❄️']}); I('fx','pizza','Pizza',0,'C',{e:['🍕']}); I('fx','noten','Noten',1,'C',{e:['🎵','🎶']});
I('fx','blitze','Blitze',1,'C',{e:['⚡']}); I('fx','kuerbis','Kürbisse',1,'C',{e:['🎃']}); I('fx','diamanten','Diamanten',2,'C',{e:['💎']}); I('fx','regenbogen','Regenbogen',2,'C',{e:['🌈','✨']});
I('fx','zahlen','Zahlen',1,'A:t100',{e:['1','×','7','=','4','9'], txt:true}); I('fx','flammen','Flammen',2,'A:fire',{e:['🔥']}); I('fx','blaetter','Blätter',1,'P1',{e:['🍃','🌿']}); I('fx','planeten','Planeten',1,'P2',{e:['🪐','⭐']});
I('fx','konfetti','Konfetti',1,'P3',{e:['🎉','🎊']});
// Titel
I('title','lehrling','Rechenlehrling',0,'S'); I('title','kopfrechner','Kopfrechner',0,5); I('title','malmeister','Mal-Meister',1,10); I('title','profi','Profi-Rechner',1,20);
I('title','legende','Legende des Einmaleins',2,30); I('title','monsterfreund','Monsterfreund',0,'C'); I('title','combo','Combo-Star',1,'C'); I('title','blitz','Blitzrechner',1,'C');
I('title','zauberer','Zahlenzauberer',2,'C'); I('title','w1','Welt-1-Champion',1,'A:w1'); I('title','w2','Vulkan-Champion',1,'A:w2'); I('title','w3','Koloss-Champion',2,'A:w3');
I('title','feuer','Feuerkopf',1,'A:fire'); I('title','rache','Rache-Ritter',1,'A:rev50'); I('title','perfekt','Perfektionist',1,'A:perfect10'); I('title','fleiss','Fleißmonster',0,'A:t500');
I('title','maschine','Treffermaschine',1,'A:t2000'); I('title','unaufhaltsam','Unaufhaltsam',2,'A:t5000'); I('title','sammler','Sammelprofi',2,'A:album'); I('title','superhirn','Superhirn',1,'A:sure50');
I('title','genie','Einmaleins-Genie',2,'A:sure210'); I('title','dschungelheld','Dschungel-Held',1,'P1'); I('title','dschungellegende','Dschungel-Legende',2,'P1'); I('title','astronaut','Astronaut',1,'P2');
I('title','galaxie','Galaxie-Boss',2,'P2'); I('title','party','Partymonster',1,'P3'); I('title','superstar','Superstar',2,'P3');

// ---- Neu (Karten, Welt-Hintergründe, Pass 4): nur hinten anhängen, die Reihenfolge ist Teil der Spielstand-Codes! ----
const WG = {
  dschungel:{g:'radial-gradient(90% 60% at 20% 100%,#1d6b2a,transparent 70%),radial-gradient(70% 55% at 85% 100%,#2f8a3a,transparent 70%),linear-gradient(180deg,#0e3b24 0%,#1b6b34 55%,#0a2a17 100%)', d:['🌴','🦜','🌿','🐒']},
  azteken:{g:'linear-gradient(180deg,#e9a23b 0%,#a45a1c 45%,#2d3a1f 100%)', d:['🗿','🐍','☀️','🌿']},
  weltall:{g:'radial-gradient(2px 2px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 20%,#fff,transparent),radial-gradient(2px 2px at 48% 62%,#cfe9ff,transparent),radial-gradient(1.5px 1.5px at 86% 76%,#fff,transparent),radial-gradient(1.5px 1.5px at 12% 80%,#fff,transparent),radial-gradient(120% 90% at 50% 0%,#2a1f74 0%,#05041a 75%)', d:['🪐','🌙','☄️','🛰️']},
  eisplanet:{g:'radial-gradient(2px 2px at 25% 25%,#fff,transparent),radial-gradient(2px 2px at 75% 40%,#fff,transparent),linear-gradient(180deg,#0b1f4a 0%,#2a6fb8 55%,#cfeaff 100%)', d:['❄️','🧊','⛄','🌌']},
  zauberwald:{g:'radial-gradient(60% 40% at 50% 30%,rgba(180,120,255,.45),transparent 70%),linear-gradient(180deg,#1b0f3a 0%,#3a1b6b 55%,#0f3a2a 100%)', d:['🍄','✨','🦋','🧚']},
  unterwasser:{g:'linear-gradient(180deg,#5ad1ff 0%,#1f7fd0 35%,#0b3a8a 75%,#071f4d 100%)', d:['🐠','🫧','🐙','🪸']},
  aegypten:{g:'linear-gradient(to top right,#d9a441 50%,transparent 50%),linear-gradient(to top left,#b9822c 50%,transparent 50%),linear-gradient(to top right,#e0b055 50%,transparent 50%),linear-gradient(to top left,#c18f36 50%,transparent 50%),linear-gradient(180deg,#ffcf6a 0%,#ff9a56 55%,#c9954a 55%,#d8a95a 100%)', sz:'22% 38%,22% 38%,14% 26%,14% 26%,100% 100%', ps:'10.26% 100%,38.46% 100%,44.19% 100%,60.47% 100%,0 0', d:['🐪','🏺','☀️','🌴']},
  vulkan:{g:'radial-gradient(70% 45% at 50% 100%,#ff6a1a,transparent 70%),linear-gradient(180deg,#2a0d12 0%,#6b1d12 60%,#ff6a1a 100%)', d:['🌋','🔥','💨','🦎']},
  piratenbucht:{g:'linear-gradient(180deg,#ffb36b 0%,#ff7e6b 30%,#1f6fa8 30%,#0b3a6b 100%)', d:['🏴‍☠️','⚓','🦜','🌊']}
};
Object.keys(WG).forEach(k => { /* Reihenfolge fest */ });
I('bg','azteken','Azteken-Tempel',2,'P1',WG.azteken);
I('bg','eisplanet','Eisplanet',2,'P2',WG.eisplanet);
I('bg','zauberwald','Zauberwald',1,'P3',WG.zauberwald); I('bg','unterwasser','Unterwasser',2,'P3',WG.unterwasser);
I('bg','aegypten','Ägypten – Pyramiden',2,'P4',WG.aegypten); I('bg','vulkaninsel','Vulkaninsel',1,'P4',WG.vulkan); I('bg','piratenbucht','Piratenbucht',1,'P4',WG.piratenbucht);
I('body','tshirt_stern','Stern-T-Shirt',0,'C'); I('body','tshirt_ball','Fußball-T-Shirt',0,'C'); I('body','tshirt_sonne','Sonnen-T-Shirt',1,'C');
I('body','jaguarshirt','Jaguar-T-Shirt',1,'P1'); I('body','astroshirt','Astro-T-Shirt',1,'P2'); I('body','herzshirt','Herz-T-Shirt',1,'P3'); I('body','blitzshirt','Blitz-T-Shirt',0,'P3');
I('body','pharaoshirt','Pharao-T-Shirt',2,'P4'); I('body','piratenshirt','Piraten-T-Shirt',1,'P4'); I('body','aztekenshirt','Azteken-T-Shirt',2,'P4');
I('pet','jaguar','Jaguar',2,'P1',{e:'🐆'}); I('pet','satellit','Mini-Satellit',1,'P2',{e:'🛰️'}); I('pet','flamingo','Flamingo',1,'P3',{e:'🦩'});
I('pet','kamel','Kamel',1,'P4',{e:'🐪'}); I('pet','krokodil','Krokodil',1,'P4',{e:'🐊'}); I('pet','skarabaeus','Skarabäus',2,'P4',{e:'🪲'});
I('head','palme','Palmen-Hut',1,'P1',{e:'🌴'}); I('head','muschel','Muschel',0,'P3',{e:'🐚'}); I('head','feder','Federschmuck',1,'P4',{e:'🪶'});
I('head','anker','Anker-Mütze',0,'P4',{e:'⚓'}); I('head','skarabaeuskrone','Skarabäus-Krone',2,'P4',{e:'🪲'});
I('color','smaragd','Smaragd',1,'P1',{a:'#7affc2',b:'#0e9b62'}); I('color','kosmos','Kosmos',2,'P2',{stops:['#7a5cff','#2f8fe8','#ff5fd2'], b:'#2a1f74'});
I('color','rosegold','Roségold',2,'P3',{stops:['#ffd3c2','#f2a2a2','#c97b84'], b:'#8a4a55'}); I('color','sand','Wüstensand',0,'P4',{a:'#f6e0a0',b:'#c9954a'});
I('color','azteken','Azteken-Gold',2,'P4',{stops:['#ffe98a','#e0a400','#b5651d'], b:'#6b3a12'}); I('color','ozean','Ozeanblau',1,'P4',{a:'#6fd0ff',b:'#0b5fa8'});
I('title','schatzsucher','Schatzsucher',1,'P4'); I('title','pharaonenkind','Pharaonenkind',2,'P4'); I('title','grossabenteurer','Großabenteurer',2,'P4');
const WG2 = {
  pyramidennacht:{g:'radial-gradient(2px 2px at 20% 18%,#fff,transparent),radial-gradient(1.5px 1.5px at 65% 12%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 30%,#fff,transparent),linear-gradient(to top right,#7a5a2a 50%,transparent 50%),linear-gradient(to top left,#5c421f 50%,transparent 50%),linear-gradient(to top right,#8a6a35 50%,transparent 50%),linear-gradient(to top left,#6b4e26 50%,transparent 50%),linear-gradient(180deg,#0a0f3a 0%,#1b2a6b 60%,#3a2a1a 60%,#2a1d12 100%)', sz:'100% 100%,100% 100%,100% 100%,22% 38%,22% 38%,14% 26%,14% 26%,100% 100%', ps:'0 0,0 0,0 0,10.26% 100%,38.46% 100%,44.19% 100%,60.47% 100%,0 0', d:['🌙','⭐','🐪','🏺']},
  oase:{g:'radial-gradient(60% 30% at 50% 78%,#2fb8d8,transparent 70%),linear-gradient(180deg,#ffd27a 0%,#ffb25a 45%,#e0a857 45%,#c98f3f 100%)', d:['🌴','🐪','💧','☀️']},
  malediven:{g:'radial-gradient(70% 40% at 50% 100%,#f6e3b0,transparent 70%),linear-gradient(180deg,#7fe7ff 0%,#22c1d8 40%,#0aa3b8 62%,#f2dfa5 62%,#f6e3b0 100%)', d:['🏝️','🌴','🐚','🌊']},
  sonnenuntergang:{g:'linear-gradient(180deg,#ff7e5f 0%,#feb47b 35%,#ffcf8a 50%,#1f6fa8 50%,#0b3a6b 100%)', d:['🌅','🌴','⛵','🐚']}
};
// Pass 1 Weltall
I('title','kapitaen','Raumschiff-Kapitän',1,'P1'); I('head','raumschiffhelm','Raumschiffhelm',1,'P1',{e:'🛸'});
// Pass 2 Azteken
I('title','sonnenpriester','Sonnenpriester',1,'P2'); I('title','aztekenkrieger','Azteken-Krieger',2,'P2'); I('head','stammesmaske','Stammesmaske',1,'P2',{e:'🎭'}); I('head','sonnenkrone','Sonnenkrone',2,'P2',{e:'☀️'});
I('pet','schlange','Federschlange',1,'P2',{e:'🐍'}); I('pet','lama','Lama',1,'P2',{e:'🦙'}); I('hand','bogen','Bogen',1,'P2',{e:'🏹'}); I('hand','fackel','Fackel',0,'P2',{e:'🔥'});
I('body','maisshirt','Mais-T-Shirt',1,'P2'); I('color','jade','Jade',1,'P2',{a:'#7affd0',b:'#0b8f6a'});
// Pass 3 Pyramiden
I('bg','pyramidennacht','Pyramiden bei Nacht',2,'P3',WG2.pyramidennacht); I('bg','oase','Oase',1,'P3',WG2.oase); I('head','kopftuch','Pharaonen-Kopftuch',1,'P3',{e:'🏺'}); I('pet','sphinx','Sphinx-Kätzchen',2,'P3',{e:'🐈'});
I('hand','schatzkarte','Schatzkarte',1,'P3',{e:'🗺️'}); I('hand','hacke','Spitzhacke',0,'P3',{e:'⛏️'}); I('body','mumienshirt','Mumien-T-Shirt',1,'P3'); I('body','schatzshirt','Schatz-T-Shirt',1,'P3');
I('color','nilblau','Nilblau',1,'P3',{a:'#7fd0ff',b:'#1d6fa8'}); I('title','pyramidenforscher','Pyramiden-Forscher',1,'P3'); I('title','pharao','Pharao',2,'P3');
// Pass 4 Malediven
I('bg','malediven','Malediven-Lagune',2,'P4',WG2.malediven); I('bg','strandabend','Strand-Sonnenuntergang',1,'P4',WG2.sonnenuntergang); I('head','schnorchel','Schnorchel',1,'P4',{e:'🤿'}); I('head','strohhut','Strohhut',0,'P4',{e:'👒'});
I('body','hawaiishirt','Hawaii-T-Shirt',1,'P4'); I('body','surfshirt','Surfer-T-Shirt',1,'P4'); I('body','palmenshirt','Palmen-T-Shirt',0,'P4');
I('pet','delfin','Delfin',2,'P4',{e:'🐬'}); I('pet','meeresschildkroete','Meeresschildkröte',1,'P4',{e:'🐢'}); I('pet','krabbe','Krabbe',1,'P4',{e:'🦀'}); I('pet','clownfisch','Clownfisch',1,'P4',{e:'🐠'});
I('hand','sonnenschirm','Sonnenschirm',0,'P4',{e:'⛱️'}); I('hand','kokosdrink','Kokos-Drink',1,'P4',{e:'🍹'}); I('color','lagune','Lagune',1,'P4',{a:'#8ff5e6',b:'#0aa89a'}); I('color','korall','Korallenrot',0,'P4',{a:'#ffb199',b:'#ff6f61'});
I('title','inselhuepfer','Inselhüpfer',1,'P4'); I('title','meeresforscher','Meeresforscher',1,'P4'); I('title','malediven','Malediven-König',2,'P4'); I('fx','wellen','Wellen',1,'P4',{e:['💧','🌊']});
// ---- Neu ab 1.30: Gegenstände für die Pass-Kapitel Dschungel, Eis, Vulkan (nur hinten anhängen!) ----
// Herkunft wird beim Aufbau des Passes gesetzt (Kapitel 1–4 = 'P1'–'P4').
// Dschungel
I('head','bluetenkranz','Blütenkranz',1,'P1'); I('body','forscherweste','Forscherweste',1,'P1'); I('hand','lupe','Lupe',0,'P1',{e:'🔍'});
// Eis
I('bg','gletscher','Gletscher',1,'P2',{g:'linear-gradient(180deg,#e6f8ff 0%,#a9dcf6 40%,#5a9fd4 68%,#dff3ff 69%,#f4fbff 100%)', d:['🧊','❄️','🏔️'], light:true});
I('pattern','schneeflocken','Schneeflocken',1,'P2'); I('head','pudelmuetze','Pudelmütze',0,'P2'); I('head','ohrenschuetzer','Ohrenschützer',0,'P2');
I('eyes','frost','Frostaugen',1,'P2'); I('face','schneebrille','Schneebrille',1,'P2'); I('body','winterjacke','Winterjacke',1,'P2');
I('hand','schlittschuh','Schlittschuh',0,'P2',{e:'⛸️'}); I('hand','eishockey','Eishockeyschläger',1,'P2',{e:'🏒'});
I('pet','eisbaer','Eisbär',2,'P2',{e:'🐻‍❄️'}); I('pet','robbe','Robbe',1,'P2',{e:'🦭'});
I('title','eisforscher','Eisforscher',1,'P2'); I('title','gletscherlegende','Gletscher-Legende',2,'P2');
// Vulkan
I('bg','lavasee','Lavasee',2,'P3',{g:'radial-gradient(90% 38% at 50% 100%,#ffd23f 0%,#ff7a00 35%,rgba(255,90,0,0) 72%),linear-gradient(180deg,#1e0710 0%,#4a0e14 50%,#8a1a0c 78%,#ff6a00 100%)', d:['🌋','🔥','✨']});
I('color','obsidian','Obsidian',1,'P3',{stops:['#6a5a8e','#241838','#0c0714'], b:'#241838', sparkle:true});
I('pattern','magma','Magma',1,'P3'); I('head','vulkanhelm','Vulkanforscher-Helm',1,'P3'); I('head','drachenhoerner','Drachenhörner',2,'P3',{behind:true});
I('eyes','glut','Glutaugen',1,'P3'); I('mouth','feuerspucker','Feuerspucker',2,'P3'); I('body','hitzeanzug','Hitzeschutzanzug',1,'P3');
I('pet','salamander','Salamander',1,'P3',{e:'🦎'}); I('fx','glut','Glut',1,'P3',{e:['🔥','✨']});
I('title','vulkanbaendiger','Vulkanbändiger',1,'P3'); I('title','feuerherz','Feuerherz',2,'P3');
// ---- Neu ab 1.34: Titel der Meisterschaftsränge im MuDiverse (Herkunft 'R:mm<Rang>') ----
I('title','mmbronze','Einmaleins-Bronze',0,'R:mm1'); I('title','mmsilber','Einmaleins-Silber',1,'R:mm2'); I('title','mmgold','Einmaleins-Gold',1,'R:mm3');
I('title','mmdiamant','Einmaleins-Diamant',2,'R:mm4'); I('title','mmmeister','Einmaleins-Meister',2,'R:mm5');
// PluMiverse-Gegenstände: nur wenn monster-plumi.js geladen ist (hinten angehängt)
if (typeof window !== 'undefined' && window.PLUMI_MONSTER) window.PLUMI_MONSTER.items(I);
if (typeof window !== 'undefined' && window.PIZZA_MONSTER) window.PIZZA_MONSTER.items(I);   // Pizzeria-Pass (kern/monster-pizza.js)
if (typeof window !== 'undefined' && window.WUERFEL_MONSTER) window.WUERFEL_MONSTER.items(I);   // Fabrik-Pass (kern/monster-wuerfel.js)
}
// Level-Gegenstände (Zahl = ab Level): ab 1.32 auf die Kurve bis Level 50 verteilt (bisheriges Level × 5/3)
COS.forEach(c => { if (typeof c.src === 'number') c.src = Math.min(50, Math.max(2, Math.round(c.src * 5 / 3))); });
const NCOS = COS.length;
const COS_IDX = {}; COS.forEach((c, i) => { COS_IDX[c.s + ':' + c.k] = i; });
const ci = key => COS_IDX[key];
const DEFAULT_EQ = {color:ci('color:gruen'), pattern:ci('pattern:none'), eyes:ci('eyes:normal'), mouth:ci('mouth:zaehne'), head:ci('head:none'), face:ci('face:none'),
  body:ci('body:none'), hand:ci('hand:none'), pet:ci('pet:none'), bg:ci('bg:welt'), fx:ci('fx:funken'), title:ci('title:lehrling')};
const STARTER = COS.map((c, i) => c.src === 'S' ? i : -1).filter(i => i >= 0);
const STARTER_COLORS = STARTER.filter(i => COS[i].s === 'color');

// Haustiere, die als eigene Zeichnung (PET_ART in monster.js) statt als Emoji erscheinen
{
  const ART = {hund:'dog', katze:'cat', tiger:'tiger', jaguar:'jaguar', einhorn:'unicorn', frosch:'frog', roboter:'robot', alien:'alien', sphinx:'sphinx', eisbaer:'polarbear', robbe:'seal', salamander:'salamander'};
  Object.keys(ART).forEach(k => { const i = ci('pet:' + k); if (i != null) COS[i].art = ART[k]; });
}
