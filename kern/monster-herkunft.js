// Zahlorama – Woher kommen die Gegenstände des Monsters? (für Umkleidezimmer und Album)
// Braucht vorher: kern/monster-plumi.js, kern/monster-teile.js.
// Die Kapitel-Listen sind die eingebauten Pässe von MuDi und PluMi (Stand 19.12.2026). Ändert sich ein Pass im Spiel,
// hier mitändern. Was in einem Spiel nicht im Pass ist (alte Pass-Gegenstände, „C“), kommt dort aus Kisten.
(function () {
  'use strict';
  const SPIELE = {
    'mudi-arena': { name: 'MuDiverse', kurz: 'MuDi', boerse: 'mudi', pm: false, kapitel: [
    {"n": "Dschungel-Kapitel", "e": "🌴", "items": ["head:safari", "pet:affe", "bg:dschungel", "body:forscherweste", "color:dschungel", "title:dschungelheld", "hand:banane", "pet:papagei", "pattern:tiger", "head:bluetenkranz", "face:tarnfarbe", "fx:blaetter", "hand:lupe", "body:lianen", "color:jade", "pet:jaguar", "bg:tempel", "title:dschungellegende"]},
    {"n": "Eis-Kapitel", "e": "❄️", "items": ["head:pudelmuetze", "pet:pinguin", "bg:gletscher", "body:winterjacke", "color:eis", "title:eisforscher", "hand:schlittschuh", "pet:robbe", "pattern:schneeflocken", "face:schneebrille", "head:ohrenschuetzer", "fx:schnee", "eyes:frost", "hand:eishockey", "color:schnee", "pet:eisbaer", "bg:eis", "title:gletscherlegende"]},
    {"n": "Vulkan-Kapitel", "e": "🌋", "items": ["head:vulkanhelm", "pet:salamander", "bg:vulkan", "body:hitzeanzug", "color:lava", "title:vulkanbaendiger", "hand:hacke", "pattern:magma", "eyes:glut", "head:drachenhoerner", "fx:glut", "mouth:feuerspucker", "color:obsidian", "pattern:schuppen", "pet:drache", "bg:lavasee", "title:feuerherz"]},
    {"n": "Weltraum-Kapitel", "e": "🚀", "items": ["body:raumanzug", "pet:ufo", "bg:weltall", "head:astronaut", "color:mond", "title:astronaut", "body:astroshirt", "pet:alien", "hand:teleskop", "head:raumschiffhelm", "fx:planeten", "color:kosmos", "pet:satellit", "eyes:laser", "hand:rakete", "face:visier", "pattern:sternbild", "bg:schwarzesloch", "title:kapitaen", "title:galaxie"]}
    ], merk: [{"k": "fl", "v": "blatt", "n": "Blätterflügel"}, {"k": "ho", "v": "kristall", "n": "Kristallhörnchen"}, {"k": "au", "v": "glut", "n": "Glut-Leuchten"}, {"k": "fl", "v": "stern", "n": "Sternenflügel"}] },
    'plumi-arena': { name: 'PluMiverse', kurz: 'PluMi', boerse: 'plumi', pm: true, kapitel: [
    {"n": "Zahnräder-Kapitel", "e": "⚙️", "items": ["head:pm_schweisserhelm", "face:pm_schutzbrille", "body:pm_latzhose", "hand:pm_schluessel", "pattern:pm_zahnraeder", "pet:pm_maus", "color:pm_kupfer", "eyes:pm_linsen", "body:pm_guertel", "hand:pm_oelkanne", "fx:pm_schrauben", "pet:pm_blechvogel", "head:pm_zahnradhut", "title:pm_tueftler", "pet:pm_blechdrache", "bg:pm_halle", "color:pm_messing", "title:pm_erfinder"]},
    {"n": "Rohstoffwald-Kapitel", "e": "🌲", "items": ["head:pm_eichelkappe", "face:pm_blattmaske", "body:pm_holzfaeller", "hand:pm_holzhammer", "pattern:pm_holz", "pet:pm_eichhoernchen", "color:pm_moos", "eyes:pm_reh", "body:pm_moosmantel", "hand:pm_korb", "fx:pm_zapfen", "pet:pm_igel", "head:pm_geweih", "title:pm_waldlaeufer", "pet:pm_biber", "bg:pm_baumhaus", "color:pm_bernstein", "title:pm_waldhueter"]},
    {"n": "Handelsmeer-Kapitel", "e": "⚓", "items": ["head:pm_dreispitz", "face:pm_muscheln", "body:pm_ringelshirt", "hand:pm_kompass", "pattern:pm_fisch", "pet:pm_moewe", "color:pm_perlmutt", "eyes:pm_perlen", "body:pm_weste", "hand:pm_flaschenpost", "fx:pm_muenzen", "pet:pm_seepferd", "head:pm_suedwester", "title:pm_seefahrer", "pet:pm_krake", "bg:pm_hafen", "color:pm_tiefsee", "title:pm_handelskapitaen"]},
    {"n": "Wolkenwerkstatt-Kapitel", "e": "☁️", "items": ["head:pm_fliegermuetze", "face:pm_fliegerbrille", "body:pm_wolkenpulli", "hand:pm_windrad", "pattern:pm_woelkchen", "pet:pm_schaefchen", "color:pm_himmel", "eyes:pm_wolken", "body:pm_fluegel", "hand:pm_flieger", "fx:pm_federn", "pet:pm_schwalbe", "head:pm_wetterhahn", "title:pm_wolkenforscher", "pet:pm_luftschiff", "bg:pm_wolkeninsel", "color:pm_abendrot", "title:pm_himmelsbaumeister"]}
    ], merk: [{"k": "au", "v": "glut", "n": "Schmiede-Leuchten"}, {"k": "fl", "v": "blatt", "n": "Blätterflügel"}, {"k": "ho", "v": "kristall", "n": "Perlmutthörnchen"}, {"k": "fl", "v": "stern", "n": "Wolkenflügel"}] }
  };
  // Bruch-Pizzeria: nur der Pizzeria-Pass (Liste in kern/monster-pizza.js), keine Kisten
  SPIELE['bruch-pizzeria'] = { name: 'Bruch-Pizzeria', kurz: 'Pizzeria', boerse: 'pizza', pm: false, nurPass: true, merk: [],
    kapitel: [{ n: 'Pizzeria-Kapitel', e: '🍕', items: (window.PIZZA_MONSTER && window.PIZZA_MONSTER.pass) || [] }] };
  // Würfelnetz-Falter: nur der Fabrik-Pass (Liste in kern/monster-wuerfel.js), keine Kisten
  SPIELE.wuerfelnetz = { name: 'Würfelnetz-Falter', kurz: 'Fabrik', boerse: 'wuerfel', pm: false, nurPass: true, merk: [],
    kapitel: [{ n: 'Fabrik-Kapitel', e: '📦', items: (window.WUERFEL_MONSTER && window.WUERFEL_MONSTER.pass) || [] }] };
  const MERK_GRUPPEN = [{ k: 'fl', n: 'Flügel', std: 'Normale Flügel', stufe: 2 }, { k: 'ho', n: 'Hörnchen', std: 'Normale Hörnchen', stufe: 1 }, { k: 'au', n: 'Leuchten', std: 'Normales Leuchten', stufe: 4 }];
  const id = c => c.s + ':' + c.k;
  const istPluMi = c => /^pm_/.test(c.k) || /^PM\d/.test(String(c.src));
  /* Wo gibt es den Gegenstand in diesem Spiel? null = gar nicht */
  function inSpiel(c, sid) {
    const S = SPIELE[sid]; if (!S || c.off) return null;
    if (istPluMi(c) && !S.pm) return null;
    const k = id(c), kap = S.kapitel.find(x => x.items.includes(k));
    if (kap) return { art: 'pass', text: kap.n.replace('-Kapitel', '-Pass'), e: kap.e };
    if (S.nurPass) return null;
    const src = String(c.src);
    if (src === 'C' || /^P\d+$/.test(src) || /^PM\d+$/.test(src)) return { art: 'kiste', text: S.kurz + '-Kisten' };
    if (src.indexOf('A:') === 0) return { art: 'erfolg', text: 'Erfolg im ' + S.name };
    if (src.indexOf('R:mm') === 0) return { art: 'rang', text: 'Meisterschaft im ' + S.name };
    return null;
  }
  /* Herkunft für das Album. spiele = freigeschaltete Spiel-Kennungen */
  function herkunft(i, spiele) {
    const c = COS[i]; if (!c) return null;
    if (c.off) return null;
    if (c.s === 'bg' && c.szene) return { gruppe: 'laden', text: 'Monster-Laden' };
    if (c.src === 'S') return { gruppe: 'start', text: 'Start' };
    if (typeof c.src === 'number') return { gruppe: 'level', text: 'Level ' + c.src };
    const wo = (spiele || []).map(s => ({ s, w: inSpiel(c, s) })).filter(x => x.w);
    if (!wo.length) return null;
    const pass = wo.find(x => x.w.art === 'pass');
    if (pass) return { gruppe: pass.s, text: pass.w.text };
    const kisten = wo.filter(x => x.w.art === 'kiste');
    if (kisten.length) return { gruppe: 'kisten', text: kisten.length > 1 ? 'Kisten (MuDi und PluMi)' : kisten[0].w.text };
    return { gruppe: wo[0].s, text: wo[0].w.text };
  }
  function merkName(k, v, spiele) {
    for (const s of (spiele && spiele.length ? spiele : Object.keys(SPIELE))) { const m = (SPIELE[s] || { merk: [] }).merk.find(x => x.k === k && x.v === v); if (m) return m.n; }
    return v;
  }
  window.MonsterHerkunft = { SPIELE, MERK_GRUPPEN, herkunft, inSpiel, merkName };
})();
