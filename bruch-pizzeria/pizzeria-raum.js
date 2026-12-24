// Bruch-Pizzeria – Zeichnungen der eigenen Pizzeria (Etappe 5, 22.12.2026).
// Schräge Ansicht wie die abgenommene Skizze „Pizzeria-Raum“. Der Raum wird mit kern/einrichten.js eingerichtet:
// Hintergrund (Gelände, Parkplatz, Wände, Boden, Fenster, Schild) unten, Möbel als Gegenstände mit Tiefe, vorne Büsche, Geländer, Ufo.
// Koordinaten: i läuft an der rechten (hinteren) Wand entlang, j an der linken. 1 Feld = 1 Bodenfliese.
// Im Baustein Einrichten gilt u = j und v = i − VMIN (VMIN = −7 mit zweitem Gastraum, sonst 0).
(function () {
'use strict';
const T=40,H=20,WALL=200;let OX=420,OY=300,VMIN=0;
const P=(i,j,z=0)=>[OX+(i-j)*T,OY+(i+j)*H-z];
const pt=a=>a.map(p=>p.join(',')).join(' ');
const poly=(a,f,s='#00000033',w=1.5)=>`<polygon points="${pt(a)}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
// Quader: i,j Ecke, w (in i), d (in j), h Höhe; Farben oben, links-vorne, rechts-vorne
function box(i,j,w,d,h,top,lf,rf,z=0){
  const i1=i+w,j1=j+d;
  return poly([P(i,j,z+h),P(i1,j,z+h),P(i1,j1,z+h),P(i,j1,z+h)],top)
   +poly([P(i,j1,z),P(i1,j1,z),P(i1,j1,z+h),P(i,j1,z+h)],lf)
   +poly([P(i1,j,z),P(i1,j1,z),P(i1,j1,z+h),P(i1,j,z+h)],rf);
}
const esc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const BODEN={holz:['#e3ae76','#d9a066','#b9824c'],fliesen:['#e9f3fa','#cfe3f0','#a9c4d6'],schach:['#f4efe6','#3c3a44','#8a8596'],terrakotta:['#e9a27c','#d98c66','#b36a48']};
const WAND={pfirsich:['#ffe3b8','#ffd59a','#ffd09a','#f7bf80'],mint:['#d5f3e4','#bfe9d4','#bfe6d0','#a5d9bf'],himmel:['#dcefff','#c6e3fb','#c4def6','#a9cdee'],rose:['#ffe0e6','#ffcbd6','#ffcad3','#f6b1c0']};
const auto=(i,j,c,dir)=>{ // dir 'j': Länge in j-Richtung, sonst in i-Richtung
  const W=dir=='j'?[.9,1.9]:[1.9,.9],[w,d]=W;let o='';
  const sh=[P(i-.05,j-.05),P(i+w+.05,j-.05),P(i+w+.05,j+d+.05),P(i-.05,j+d+.05)];o+=poly(sh,'#00000022','none',0);
  o+=box(i,j,w,d,14,c,shade(c,.82),shade(c,.7),5);
  const ci=dir=='j'?[i+.08,j+.5,w-.16,d-.95]:[i+.5,j+.08,w-.95,d-.16];
  o+=box(ci[0],ci[1],ci[2],ci[3],13,shade(c,.95),'#a9d8f5','#8cc4e8',19);
  // Räder an den sichtbaren Seiten
  const R=dir=='j'?[[i+w,j+.35],[i+w,j+d-.35],[i+.25,j+d],[i+w-.25,j+d]]:[[i+.35,j+d],[i+w-.35,j+d],[i+w,j+.25],[i+w,j+d-.25]];
  R.forEach(([x,y])=>{const p=P(x,y,6);o+=`<ellipse cx="${p[0]}" cy="${p[1]}" rx="5.5" ry="6" fill="#222"/>`});
  return o};
function shade(h,f){const n=parseInt(h.slice(1),16);return'#'+[(n>>16)&255,(n>>8)&255,n&255].map(v=>Math.round(v*f).toString(16).padStart(2,'0')).join('')}
const baum=(i,j)=>{const p=P(i,j);return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="18" ry="8" fill="#00000022"/><rect x="${p[0]-4}" y="${p[1]-42}" width="8" height="42" fill="#7a4f28"/><circle cx="${p[0]}" cy="${p[1]-58}" r="24" fill="#4fae5c" stroke="#2f7d3c" stroke-width="2"/><circle cx="${p[0]-9}" cy="${p[1]-66}" r="9" fill="#6cc878" opacity=".8"/>`};
const laterne=(i,j)=>{const p=P(i,j);return `<line x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="${p[1]-170}" stroke="#4b4f57" stroke-width="5"/><rect x="${p[0]-22}" y="${p[1]-176}" width="44" height="8" rx="3" fill="#4b4f57"/><rect x="${p[0]-18}" y="${p[1]-169}" width="36" height="4" rx="2" fill="#fff6c2"/>`};

const busch=(i,j,r=16)=>{const p=P(i,j);return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${r+4}" ry="${r*.45}" fill="#00000022"/><circle cx="${p[0]-r*.5}" cy="${p[1]-r*.6}" r="${r*.75}" fill="#3f9a4e"/><circle cx="${p[0]+r*.5}" cy="${p[1]-r*.6}" r="${r*.75}" fill="#3f9a4e"/><circle cx="${p[0]}" cy="${p[1]-r*1.05}" r="${r*.8}" fill="#4fae5c"/>`};
const blumen=(i,j)=>{const p=P(i,j);return [[-8,-2,'#ff6b9d'],[0,-6,'#ffd23f'],[8,-1,'#ff6b9d'],[-3,4,'#fff'],[5,5,'#ffd23f']].map(([x,y,c])=>`<line x1="${p[0]+x}" y1="${p[1]+y}" x2="${p[0]+x}" y2="${p[1]+y+8}" stroke="#3f9a4e" stroke-width="2"/><circle cx="${p[0]+x}" cy="${p[1]+y}" r="3.5" fill="${c}"/>`).join('')};

/* ---------- Hintergrund: alles, was hinter den Möbeln liegt ---------- */
let ID=0;
function hintergrund(C){
  OX=C.ox;OY=C.oy;VMIN=C.raum2?-7:0;
  let s='';const q='pz'+(++ID)+'-';
  const W=WAND[C.wand||'pfirsich']||WAND.pfirsich;
  s+=`<defs>
<linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#d9f1ff"/></linearGradient>
<linearGradient id="wandL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3b8"/><stop offset="1" stop-color="#ffd59a"/></linearGradient>
<linearGradient id="wandR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd09a"/><stop offset="1" stop-color="#f7bf80"/></linearGradient>
<linearGradient id="neon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff4f7a"/><stop offset="1" stop-color="#ff9a3c"/></linearGradient>
<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="fenster"><polygon id="fp" points=""/></clipPath>
</defs>`;

  s=s.replace('stop-color="#ffe3b8"',`stop-color="${W[0]}"`).replace('stop-color="#ffd59a"',`stop-color="${W[1]}"`).replace('stop-color="#ffd09a"',`stop-color="${W[2]}"`).replace('stop-color="#f7bf80"',`stop-color="${W[3]}"`);
  {
 // Asphalt
 s+=poly([P(-25,-25),P(30,-25),P(30,30),P(-25,30)],'#86c96f','none',0);
 s+=poly([P(-4.2,-11.3),P(17,-11.3),P(17,3.2),P(10,3.2),P(10,0),P(-4.2,0)],'#8d939b','#6f757d',2);
 // Gehwege um das Gebäude
 s+=poly([P(-4.2,-.9),P(10.9,-.9),P(10.9,0),P(-4.2,0)],'#d9d2c4','#b9b2a4',1.5);
 s+=poly([P(10,-.9),P(10.9,-.9),P(10.9,3.2),P(10,3.2)],'#d9d2c4','#b9b2a4',1.5);
 for(let i=-4;i<10.9;i+=1)s+=`<polyline points="${pt([P(i,-.9),P(i,0)])}" stroke="#b9b2a4" stroke-width="1"/>`;
 for(let j=0;j<3.2;j+=1)s+=`<polyline points="${pt([P(10,j),P(10.9,j)])}" stroke="#b9b2a4" stroke-width="1"/>`;
 // Grünstreifen ganz hinten
 s+=poly([P(-4.2,-11.3),P(17,-11.3),P(17,-10.5),P(-4.2,-10.5)],'#7cc36a','#5aa04c',1.5);
 const LIN=(p,q,w=2.6)=>`<polyline points="${pt([p,q])}" stroke="#f7f7f2" stroke-width="${w}" stroke-linecap="round"/>`;
 // Reihe 1 (j -5.7 … -3.4) und Reihe 2 (j -8 … -5.7), Kopf an Kopf, Stellplatzbreite 1,2
 for(let i=-4.1;i<=9.11;i+=1.2){s+=LIN(P(i,-3.4),P(i,-5.7));s+=LIN(P(i,-5.7),P(i,-8))}
 s+=LIN(P(-4.1,-5.7),P(9.1,-5.7));
 // Behindertenparkplatz (blau) neben dem Eingang
 s+=poly([P(7.9,-3.4),P(9.1,-3.4),P(9.1,-5.7),P(7.9,-5.7)],'#2f6fd0bb','none',0);
 {const c=P(8.5,-4.5);s+=`<g transform="translate(${c[0]},${c[1]}) scale(1,.5) rotate(45)"><circle r="11" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="0" cy="-15" r="3" fill="#fff"/><path d="M0 -11 V2 H9" stroke="#fff" stroke-width="3" fill="none"/></g>`}
 // Radstopper
 for(let i=-4.1;i<9.1;i+=1.2){s+=box(i+.3,-5.5,.6,.12,3,'#e9e6df','#cfcac0','#bdb8ae');s+=box(i+.3,-6.02,.6,.12,3,'#e9e6df','#cfcac0','#bdb8ae')}
 // Inseln am Reihenende mit Bordstein (gelb), Baum und Laterne
 s+=box(9.1,-8,1.2,4.6,4,'#7cc36a','#e2c044','#d4b23a');
 // Seitenreihe rechts (i 13.4 … 15.7), Stellplätze quer
 for(let j=-.9;j<=3.2;j+=1.2)s+=LIN(P(13.4,j),P(15.7,j));
 // Pfeile auf den Fahrgassen
 const pfeil=(i,j,ri)=>{const c=P(i,j);return `<g transform="translate(${c[0]},${c[1]}) scale(1,.5) rotate(${ri})"><path d="M-14 0 H8 M2 -7 L10 0 L2 7" stroke="#f7f7f2" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`};
 s+=pfeil(4,-2.1,45)+pfeil(4,-9.3,225)+pfeil(12.1,1.2,135);
 // Wiese rund um die Pizzeria (vorne und rechts), mit Weg vom Parkplatz zur Tür
 s+=poly([P(10,3.2),P(17,3.2),P(17,13),P(-2,13),P(-2,8),P(10,8)],'#86c96f','#5aa04c',1.5);
 s+=poly([P(-8,0),P(0,0),P(0,8.4),P(-2,8.4),P(-2,13),P(-8,13)],'#86c96f','none',0);
 for(let k=-2;k<17;k+=1)s+=`<polyline points="${pt([P(k,8),P(k,13)])}" stroke="#7bbd64" stroke-width="10" opacity=".35"/>`;
 // Bordstein zwischen Parkplatz und Wiese
 s+=`<polyline points="${pt([P(10.9,3.2),P(17,3.2)])}" stroke="#cfcac0" stroke-width="4"/>`;
 // Weg aus Pflastersteinen: vom Parkplatz nach vorne, dann nach links zur Tür
 const platte=(i,j,w,d)=>poly([P(i,j),P(i+w,j),P(i+w,j+d),P(i,j+d)],'#e6dccb','#b8aa92',1.2);
 s+=poly([P(11.6,3.2),P(12.8,3.2),P(12.8,6.4),P(10,6.4),P(10,5.1),P(11.6,5.1)],'#d6c9b2','#a8987e',2);
 for(let j=3.2;j<5.1;j+=.6)for(let i=11.6;i<12.8;i+=.6)s+=platte(i+.04,j+.04,.52,.52);
 for(let j=5.1;j<6.4;j+=.65)for(let i=10;i<12.8;i+=.65)s+=platte(i+.04,j+.04,.56,.56);
 // Fußmatte vor der Tür
 s+=poly([P(10.05,5.3),P(10.6,5.3),P(10.6,6.2),P(10.05,6.2)],'#8a3b2a','#5c2418',1.2);
// Objekte hinter dem Laden (vor den Wänden zeichnen, nach Tiefe sortiert)
 const hinten=[];
 [[-3,'#e0533b'],[-1,'#8e5bd6'],[1,'#3d8be0'],[2,'#e8e8ea'],[4,'#f2b134'],[6,'#2f3a4a']].forEach(([k,c])=>{const i=-.5+k*1.2+.15;hinten.push([i+-4.6,auto(i,-5.6,c,'j')])});
 [[0,'#c0392b'],[3,'#8e5bd6'],[5,'#5f6b7a'],[7,'#2fb389']].forEach(([k,c])=>{const i=-.5+k*1.2+.15;hinten.push([i+-7.9,auto(i,-7.9,c,'j')])});
 hinten.push([9.7-4.3,baum(9.7,-4.3)],[9.7-7.3,laterne(9.7,-7.3)]);
 [-2.2,0.6,3.4,6.2,9,11.8,14.6].forEach(i=>hinten.push([i-10.9,baum(i,-10.9)]));
 hinten.sort((x,y)=>x[0]-y[0]).forEach(x=>s+=x[1]);
}

  // Garten (Ausbau): eigene Wiese mit Zaun hinten
  if(C.garten)s+=poly([P(11,7),P(16,7),P(16,11),P(11,11)],'#78c062','#5aa04c',2);
  // Terrasse (Ausbau): Holzdeck über die ganze Vorderseite
  if(C.terrasse){const a=C.raum2?-7:0;s+=box(a,8.05,10.6-a,3.7,6,'#d6a46a','#a8753f','#9a6a36');for(let j=8.05;j<11.75;j+=.45)s+=`<polyline points="${pt([P(a,j,6),P(10.6,j,6)])}" stroke="#b88550" stroke-width="1.4" fill="none"/>`}
  // Wände
const NI=10,NJ=8,I0=C.raum2?-7:0;
s+=poly([P(I0,0),P(I0,NJ),P(I0,NJ,WALL),P(I0,0,WALL)],'url(#wandL)','#c98d4a',2);
const fw=[P(1,0,75),P(4.4,0,75),P(4.4,0,195),P(1,0,195)],fi=[P(1.15,0,83),P(4.25,0,83),P(4.25,0,187),P(1.15,0,187)];
const ring=(A,B)=>'M'+A.map(p=>p.join(' ')).join(' L')+' Z M'+B.map(p=>p.join(' ')).join(' L')+' Z';
s+=`<path d="${ring([P(I0,0),P(NI,0),P(NI,0,WALL),P(I0,0,WALL)],fi)}" fill="url(#wandR)" fill-rule="evenodd" stroke="#c98d4a" stroke-width="2"/>`;
// Fliesen unten an der rechten Wand (Küchenbereich)
for(let i=6.5;i<NI;i+=.5)for(let z=0;z<90;z+=18){const c=((i*2+z/18)%2)?'#fff7ea':'#f3e6cf';s+=poly([P(i,0,z),P(i+.5,0,z),P(i+.5,0,z+18),P(i,0,z+18)],c,'#d8c3a0',.8)}
// Boden (Holzdielen-Raster 8 x 6)
for(let i=I0;i<NI;i++)for(let j=0;j<NJ;j++){const c=BODEN[C.boden||'holz'][(i+j)&1];s+=poly([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],c,BODEN[C.boden||'holz'][2],1)}

  if(C.raum2){for(let j=0;j<8;j++)s+=poly([P(-.15,j),P(0,j),P(0,j+1),P(-.15,j+1)],'#c9a27a','none',0)}
  // Fenster: echte Öffnung, dahinter der echte Parkplatz; Rahmen und leichte Spiegelung
s+=`<path d="${ring(fw,fi)}" fill="#5a3418" fill-rule="evenodd" stroke="#3e230f" stroke-width="2"/>`;
s+=poly(fi,'#cfeaff22','#5a3418',2)+`<polyline points="${pt([P(2.7,0,83),P(2.7,0,187)])}" stroke="#5a3418" stroke-width="4"/>`;
s+=`<polygon points="${pt([P(1.4,0,180),P(1.9,0,180),P(1.4,0,150)])}" fill="#fff" opacity=".35"/>`;
// Fensterbank
s+=box(1,0,3.4,.18,6,'#f6e6c8','#d9c29a','#e8d3ae',69);
// Neonschild an der linken Wand
{const a=P(I0,1.6,195),b=P(I0,5.6,195),c=P(I0,5.6,140),d=P(I0,1.6,140);
 s+=poly([a,b,c,d],'#3a2340','#24152a',3);
 const ux=(b[0]-a[0]),uy=(b[1]-a[1]),L=Math.hypot(ux,uy),ang=Math.atan2(uy,ux)*180/Math.PI,mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2;
 s+=`<g transform="translate(${mx},${my}) skewY(${ang})" filter="url(#glow)"><text x="0" y="10" text-anchor="middle" font-family="'Comic Sans MS','Chalkboard SE',sans-serif" font-weight="900" font-size="25" fill="url(#neon)" stroke="#fff" stroke-width=".6">${esc(C.name)}</text></g>`;}
// Bild an der linken Wand
{const a=P(I0,6.4,160),b=P(I0,7.1,160),c=P(I0,7.1,105),d=P(I0,6.4,105);s+=poly([a,b,c,d],'#fff','#8a5a2b',4);
 const mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2;s+=`<g transform="translate(${mx},${my}) skewY(26.6)"><circle r="12" fill="#f0b04a"/><circle r="9.5" fill="#e0533b"/><circle cx="-4" cy="-3" r="2.4" fill="#9b1b26"/><circle cx="4" cy="2" r="2.4" fill="#9b1b26"/><circle cx="-1" cy="5" r="2" fill="#9b1b26"/></g>`;}

  // Kennungen eindeutig machen: Es gibt mehrere Räume auf der Seite (Startseite, Pizzeria, Bezahlen)
  s=s.replace(/id="(wandL|wandR|neon|glow|himmel|fenster|fp)"/g,(m,x)=>'id="'+q+x+'"').replace(/url\(#(wandL|wandR|neon|glow)\)/g,(m,x)=>'url(#'+q+x+')');
  return s;
}
/* ---------- Vorne: Dinge, die immer vor den Möbeln stehen ---------- */
function vorne(C){
  OX=C.ox;OY=C.oy;
  const obj=[];
  obj.push({k:14.6+2.1,svg:()=>auto(13.6,1.7,'#3d8be0','i')});
  obj.push({k:11.4-.6,svg:()=>laterne(11.4,-.6)});
  // Roller draußen auf dem Gehweg neben der Tür (gehört nicht in den Laden)
  obj.push({k:15.2+4.9,svg:()=>rollerDraussen(!!C.liefer)});
  obj.push({k:10,svg:()=>box(10,0,.18,5,28,'#ffd59a','#f7bf80','#e8a868')+box(10,6.2,.18,1.8,28,'#ffd59a','#f7bf80','#e8a868')});
  (C.terrasse||C.garten?[[10.6,3.9],[13.6,3.4]]:[[10.6,3.9],[10.5,7.2],[13.6,3.4],[13.5,6.1]]).forEach(([i,j])=>obj.push({k:i+j,svg:()=>busch(i,j)}));
  (C.terrasse?[[14,4.4]]:[[2,8.6],[5,8.6],[8,8.6],[11.2,8.2],[14,4.4]]).forEach(([i,j])=>obj.push({k:i+j,svg:()=>blumen(i,j)}));
  (C.terrasse?[]:[[0.6,9],[9.4,9.2]]).forEach(([i,j])=>obj.push({k:i+j,svg:()=>busch(i,j,20)}));
  if(C.garten){obj.push({k:28,svg:()=>{let s='';for(let i=11;i<=16;i+=.5){const p=P(i,11);s+=`<line x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="${p[1]-26}" stroke="#fff" stroke-width="4"/>`}const a=P(11,11,18),b=P(16,11,18);return s+`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-width="3"/>`}});
    [[13.1,10.6],[11.5,10.6]].forEach(([i,j])=>obj.push({k:i+j,svg:()=>blumen(i,j)}))}
  if(C.terrasse)obj.push({k:40,svg:()=>{const a0=C.raum2?-7:0;let s='';for(let i=a0;i<=10.6;i+=.55){const p=P(i,11.75,6);s+=`<line x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="${p[1]-26}" stroke="#fff" stroke-width="4"/>`}
    const a=P(a0,11.75,32),b=P(10.6,11.75,32);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-width="4"/>`;
    const n=C.raum2?3:2,pf=Array.from({length:n+1},(_,k)=>P(a0+(10.6-a0)*k/n,11.75,6));pf.forEach(p=>s+=`<line x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="${p[1]-150}" stroke="#7a4f28" stroke-width="5"/>`);
    for(let k=0;k<n;k++){const a=pf[k],b=pf[k+1];s+=`<path d="M${a[0]} ${a[1]-148} Q${(a[0]+b[0])/2} ${(a[1]+b[1])/2-110} ${b[0]} ${b[1]-148}" fill="none" stroke="#4b4f57" stroke-width="1.5"/>`;for(let t=.08;t<1;t+=.12){const x=a[0]+(b[0]-a[0])*t,y=a[1]-148+(b[1]-a[1])*t+Math.sin(Math.PI*t)*38;s+=`<circle class="pz-licht" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${['#ffe14d','#ff6b9d','#5ad1ff'][Math.round(t*10)%3]}"/>`}}return s}});
  return obj.sort((x,y)=>x.k-y.k).map(o=>o.svg()).join('');
}
/* Ufo auf dem Parkplatz (antippbar). weg = gerade weggeflogen (heute nicht mehr da) */
function ufo(C){OX=C.ox;OY=C.oy;if(C.ufoWeg)return'';
  return `<g class="pz-ufo" role="button" tabindex="0" aria-label="Ufo auf dem Parkplatz" style="cursor:pointer">${ufoInnen()}</g>`}
function ufoInnen(){const p=P(14.6,.9,0);return `<image href="bilder/ufo.webp" x="${(p[0]-78).toFixed(1)}" y="${(p[1]-118).toFixed(1)}" width="156" height="156"/>`}
/* Gast vor der Theke (für das Bezahlen) */
function gast(C,o){OX=C.ox;OY=C.oy;const p=P(5.4,4.6,0);const x=p[0],y=p[1];o=o||{};
  if(o.ufo){return `<g transform="translate(${x},${y})"><ellipse rx="22" ry="8" fill="#000" opacity=".15"/><rect x="-14" y="-64" width="28" height="56" rx="12" fill="#7ee06b" stroke="#3f9a4e" stroke-width="3"/><circle cy="-82" r="22" fill="#7ee06b" stroke="#3f9a4e" stroke-width="3"/><circle cx="-8" cy="-86" r="7" fill="#fff"/><circle cx="8" cy="-86" r="7" fill="#fff"/><circle cx="-7" cy="-85" r="3.4" fill="#1b1340"/><circle cx="9" cy="-85" r="3.4" fill="#1b1340"/><path d="M-6 -72 Q0 -67 6 -72" stroke="#1b1340" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M-8 -102 L-14 -120 M8 -102 L14 -120" stroke="#3f9a4e" stroke-width="3" stroke-linecap="round"/><circle cx="-14" cy="-122" r="4" fill="#ffe14d"/><circle cx="14" cy="-122" r="4" fill="#ffe14d"/>${o.karton?karton(0,-44):''}</g>`}
  const f=o.farbe||'#2fb389';
  return (`<g transform="translate(${x},${y})"><ellipse cx="0" cy="0" rx="26" ry="9" fill="#000" opacity=".15"/>
  <rect x="-14" y="-44" width="11" height="40" rx="5" fill="#3b4f7a"/><rect x="3" y="-44" width="11" height="40" rx="5" fill="#3b4f7a"/>
  <rect x="-22" y="-98" width="44" height="60" rx="18" fill="#2fb389"/><rect x="-30" y="-92" width="11" height="38" rx="5" fill="#2fb389"/><rect x="19" y="-92" width="11" height="38" rx="5" fill="#2fb389"/>
  <circle cx="0" cy="-122" r="26" fill="#ffcf9e"/><path d="M-26 -126 Q-24 -152 0 -150 Q24 -152 26 -126 Q12 -138 0 -136 Q-14 -138 -26 -126 Z" fill="#6b3b1e"/>
  <circle cx="-9" cy="-120" r="3.5" fill="#1b1340"/><circle cx="9" cy="-120" r="3.5" fill="#1b1340"/><path d="M-8 -108 Q0 -101 8 -108" fill="none" stroke="#7a2e1e" stroke-width="3" stroke-linecap="round"/>
  <circle cx="-16" cy="-112" r="4" fill="#ff9a9a" opacity=".6"/><circle cx="16" cy="-112" r="4" fill="#ff9a9a" opacity=".6"/></g>`).replace(/#2fb389/g,f)+(o.karton?`<g transform="translate(${x-2},${y-70})">${karton(0,0)}</g>`:'')}
function rollerDraussen(liefer){const f=liefer?'motorroller':'tretroller',b=BB[f],p=P(15.2,4.9,0),breite=liefer?110:96,sk=breite/(b[1]-b[0]),gw=512*sk,x=p[0]-((b[0]+b[1])/2)*sk,y=p[1]-b[2]*sk;
  return `<image href="bilder/${f}.webp" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${gw.toFixed(1)}" height="${gw.toFixed(1)}"/>`}
function karton(x,y){return `<g transform="translate(${x},${y})"><path d="M-30 -4 L30 -4 L24 10 L-24 10Z" fill="#f2dfb8" stroke="#b08a52" stroke-width="2"/><rect x="-30" y="-14" width="60" height="12" rx="2" fill="#fff4dc" stroke="#b08a52" stroke-width="2"/><text x="0" y="-4" text-anchor="middle" font-size="8" font-weight="900" fill="#c0392b" font-family="sans-serif">PIZZA</text></g>`}

/* ---------- Feste Teile (stehen im Raum, lassen sich nicht verschieben) ---------- */
/* Jede Zeichnung bekommt die Ecke (i0, j0) in absoluten Koordinaten und r (gedreht). */
function zOfen(){let o=box(7.3,.15,2.6,2.2,58,'#d8c7b0','#b9a48c','#a8927a');
  for(let z=14;z<58;z+=14){o+=`<polyline points="${pt([P(7.3,2.35,z),P(9.9,2.35,z),P(9.9,.15,z)])}" fill="none" stroke="#9b8670" stroke-width="1.1" opacity=".55"/>`}
  // Holzfach im Sockel
  {const a=P(7.7,2.35,6);o+=`<g transform="translate(${a[0]},${a[1]}) skewY(26.6)"><rect x="0" y="-40" width="60" height="34" fill="#3a2a1e"/>${[[10,-14],[26,-14],[42,-14],[18,-28],[34,-28]].map(([x,y])=>`<circle cx="${x+4}" cy="${y}" r="7" fill="#b07a45" stroke="#7a4f28" stroke-width="2"/><circle cx="${x+4}" cy="${y}" r="3" fill="#d9a66b"/>`).join('')}</g>`}
  const c=P(8.6,1.25,58),x=c[0],y=c[1];
  o+=`<ellipse cx="${x}" cy="${y}" rx="96" ry="42" fill="#8f3d24"/>
   <path d="M${x-92} ${y} A92 104 0 0 1 ${x+92} ${y} A92 40 0 0 1 ${x-92} ${y} Z" fill="#c8562f"/>
   <path d="M${x-92} ${y} A92 104 0 0 1 ${x+20} ${y-102} A80 96 0 0 0 ${x-60} ${y-10} Z" fill="#e07043" opacity=".55"/>
   ${[24,48,72].map(h=>`<path d="M${x-92+h*.18} ${y-h} Q${x} ${y-h-24+h*.1} ${x+92-h*.18} ${y-h}" fill="none" stroke="#9c3f22" stroke-width="2" opacity=".6"/>`).join('')}
   <path d="M${x-92} ${y} A92 40 0 0 0 ${x+92} ${y}" fill="none" stroke="#2f8f9a" stroke-width="9"/>
   <path d="M${x-92} ${y} A92 40 0 0 0 ${x+92} ${y}" fill="none" stroke="#ffd166" stroke-width="9" stroke-dasharray="7 9"/>
   <g transform="translate(${x-34},${y+22})"><path d="M-34 0 L-34 -34 Q0 -76 34 -34 L34 0 Z" fill="#5a2a18"/><path d="M-27 0 L-27 -31 Q0 -64 27 -31 L27 0 Z" fill="#1e120c"/>
     <path d="M-20 0 Q-14 -26 -4 -8 Q2 -34 10 -8 Q18 -24 22 0 Z" fill="#ff8a1f"/><path d="M-10 0 Q-5 -14 0 -3 Q6 -16 12 0 Z" fill="#ffe14d"/>
     <rect x="-40" y="-4" width="80" height="9" rx="3" fill="#7a4f28"/></g>
   <rect x="${x+18}" y="${y-150}" width="22" height="62" fill="#4b4f57"/><rect x="${x+14}" y="${y-156}" width="30" height="10" rx="2" fill="#3a3d44"/>
   <path d="M${x+30} ${y-160} q-14 -18 4 -32 q16 -12 2 -30" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>`;
  // Pizzaschieber an der Wand
  {const a=P(9.95,1.6,40),b=P(9.95,2.0,170);o+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#a87a4a" stroke-width="5" stroke-linecap="round"/><ellipse cx="${b[0]}" cy="${b[1]+6}" rx="14" ry="18" fill="#d9b07a" stroke="#a87a4a" stroke-width="2"/>`}
  return o;}
function zTheke(){let o=box(4.4,2.8,3.4,.8,66,'#f7f1e6','#c0392b','#a83226');
  for(let t=0;t<3.4;t+=.68){o+=poly([P(4.4+t,3.6,6),P(4.4+t+.34,3.6,6),P(4.4+t+.34,3.6,60),P(4.4+t,3.6,60)],'#ffffff33','none',0)}
  // Kasse
  // Pizza auf der Theke
  const c=P(5.4,3.2,66);o+=`<g transform="translate(${c[0]},${c[1]}) scale(1,.5)"><circle r="30" fill="#d99a4e"/><circle r="25" fill="#e8553f"/><circle r="22" fill="#ffd77a"/>${[[-9,-8],[8,-10],[0,3],[-11,9],[11,8],[0,-17]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#a8262f"/>`).join('')}<path d="M0 -22 L0 22 M-22 0 L22 0 M-15 -15 L15 15 M-15 15 L15 -15" stroke="#c98a3a" stroke-width="1.4"/></g>`;
  return o;}
function zRoller(liefer){if(liefer)return lieferroller();const a=P(8.0,6.6,0),b=P(9.0,6.6,0);return `<g><line x1="${a[0]}" y1="${a[1]-10}" x2="${b[0]}" y2="${b[1]-10}" stroke="#ff7a1a" stroke-width="7" stroke-linecap="round"/><line x1="${b[0]-6}" y1="${b[1]-10}" x2="${b[0]+4}" y2="${b[1]-74}" stroke="#ff7a1a" stroke-width="6" stroke-linecap="round"/><line x1="${b[0]-10}" y1="${b[1]-74}" x2="${b[0]+18}" y2="${b[1]-78}" stroke="#333" stroke-width="5" stroke-linecap="round"/><circle cx="${a[0]+4}" cy="${a[1]-4}" r="8" fill="#333"/><circle cx="${b[0]-2}" cy="${b[1]-4}" r="8" fill="#333"/><g transform="translate(${a[0]+40},${a[1]-30}) skewY(26.6)"><rect x="-18" y="-22" width="36" height="22" rx="3" fill="#fff4dc" stroke="#c9a46a" stroke-width="2"/><text x="0" y="-7" text-anchor="middle" font-size="9" font-weight="900" fill="#c0392b" font-family="sans-serif">PIZZA</text></g></g>`}
function lieferroller(){const a=P(8.0,6.6,0),b=P(9.0,6.6,0),m=P(8.5,6.6,0);
  return `<g><ellipse cx="${m[0]}" cy="${m[1]-2}" rx="48" ry="12" fill="#000" opacity=".15"/><path d="M${a[0]-6} ${a[1]-14} Q${m[0]} ${m[1]-44} ${b[0]+4} ${b[1]-30} L${b[0]+10} ${b[1]-10} L${a[0]} ${a[1]-6}Z" fill="#c0392b" stroke="#7a1f16" stroke-width="2"/><rect x="${a[0]-22}" y="${a[1]-62}" width="40" height="30" rx="4" fill="#fff4dc" stroke="#b08a52" stroke-width="2"/><text x="${a[0]-2}" y="${a[1]-42}" text-anchor="middle" font-size="9" font-weight="900" fill="#c0392b" font-family="sans-serif">PIZZA</text><line x1="${b[0]}" y1="${b[1]-30}" x2="${b[0]+6}" y2="${b[1]-70}" stroke="#4b4f57" stroke-width="5"/><line x1="${b[0]-8}" y1="${b[1]-72}" x2="${b[0]+20}" y2="${b[1]-76}" stroke="#333" stroke-width="5" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]-4}" r="10" fill="#333"/><circle cx="${b[0]+2}" cy="${b[1]-4}" r="10" fill="#333"/><circle cx="${b[0]+4}" cy="${b[1]-60}" r="5" fill="#ffe14d"/></g>`}
function zMonster(html){const p=P(6,2.3,0),w=140,h=156;if(!html)return'';
  return html.replace('<svg ',`<svg x="${p[0]-w/2}" y="${p[1]-h-22}" width="${w}" height="${h}" `)}
function zPfeiler(){return box(-.2,0,.2,1.1,200,'#ffe3b8','#f7c98e','#ffd59a')}
function zBeet(i,j){return box(i,j,1.6,.9,16,'#6b4a2e','#8a5a2b','#7a4f28')+(()=>{let s='';for(let t=0;t<4;t++){const c=P(i+.25+t*.38,j+.45,16);s+=`<circle cx="${c[0]}" cy="${c[1]-6}" r="7" fill="${t%2?'#3fa35a':'#e4572e'}"/>`}return s})()}
function zRutsche(){const t=P(14,7.4,70),e=P(14,9.6,0);return box(13.6,7.2,.6,.6,70,'#ffd23f','#e8b923','#d4a71c')+`<path d="M${t[0]} ${t[1]} Q${(t[0]+e[0])/2+10} ${(t[1]+e[1])/2-30} ${e[0]} ${e[1]}" stroke="#2f6fd0" stroke-width="16" fill="none" stroke-linecap="round"/>`}
function zBank(){return box(15.2,9.4,.4,1.2,18,'#a8753f','#8a5a2b','#7a4f28')+box(15.5,9.4,.12,1.2,40,'#a8753f','#8a5a2b','#7a4f28')}

/* ---------- Bilder (von ChatGPT gezeichnet, Ordner bilder/) ---------- */
// [x0, x1, unten] des Gegenstands im 512er-Bild; breite = Anteil der Feldbreite
const BB={"aquarium": [76, 436, 482], "jukebox": [124, 388, 482], "kraeuterbeet": [54, 458, 482], "lichterkette": [115, 397, 482], "motorroller": [85, 428, 482], "olivenbaum": [134, 380, 482], "pizzaofen-2": [59, 452, 482], "pizzaofen-3-gold": [60, 451, 482], "pizzaofen-3": [60, 451, 482], "pizzaofen-start": [59, 453, 482], "rutsche-verbunden": [66, 456, 482], "sonnenschirm": [46, 466, 482], "tretroller": [96, 416, 482], "ufo": [46, 466, 482]};
const bild=(f,breite,dy)=>({src:'bilder/'+f+'.webp',x0:BB[f][0],x1:BB[f][1],yb:BB[f][2],w:512,breite:breite||1,dy:dy||0});

/* ---------- Möbel und Deko zum Kaufen ---------- */
// Lokale Zeichenhilfe für Gegenstände: Ecke i0,j0, Ausdehnung wi (in i), dj (in j)
const pflanze=(i,j,s=1)=>{const c=P(i,j,34*s);return box(i-.25,j-.25,.5,.5,34*s,'#c46a3a','#a8572e','#924a26')+`<g transform="translate(${c[0]},${c[1]}) scale(${s})"><path d="M0 0 Q-30 -40 -10 -70 Q-4 -40 0 0 M0 0 Q24 -48 8 -78 Q2 -40 0 0 M0 0 Q-44 -20 -36 -46 Q-12 -24 0 0 M0 0 Q40 -18 36 -44 Q14 -24 0 0" fill="#3fa35a" stroke="#2c7a40" stroke-width="2"/></g>`};
const stuhl=(i,j,dir)=>dir=='i-'?box(i,j-.2,.4,.4,26,'#8a5a2b','#6e4520','#5c391a')+box(i,j-.2,.1,.4,58,'#8a5a2b','#6e4520','#5c391a')
  :dir=='i+'?box(i-.4,j-.2,.4,.4,26,'#8a5a2b','#6e4520','#5c391a')+box(i-.1,j-.2,.1,.4,58,'#8a5a2b','#6e4520','#5c391a')
  :dir=='j-'?box(i-.2,j,.4,.4,26,'#8a5a2b','#6e4520','#5c391a')+box(i-.2,j,.4,.1,58,'#8a5a2b','#6e4520','#5c391a')
  :box(i-.2,j-.4,.4,.4,26,'#8a5a2b','#6e4520','#5c391a')+box(i-.2,j-.1,.4,.1,58,'#8a5a2b','#6e4520','#5c391a');
const pizzaAuf=(i,j,z,r=16)=>{const c=P(i,j,z);return `<g transform="translate(${c[0]},${c[1]}) scale(1,.5)"><circle r="${r}" fill="#d99a4e"/><circle r="${r*.8}" fill="#e8553f"/><circle r="${r*.68}" fill="#ffd77a"/><circle cx="-4" cy="-3" r="2.5" fill="#a8262f"/><circle cx="4" cy="3" r="2.5" fill="#a8262f"/></g>`};
const tischPlatte=(i,j,w,d)=>box(i,j,w,d,4,'#fff','#e5e0d8','#d7d1c8',46)+box(i+w/2-.08,j+d/2-.08,.16,.16,46,'#9aa3b0','#7d8597','#6b7280');
function quer(z){return z.r?1:0}
const KAT={
  // Kleinkram
  pflanze:{n:'Große Pflanze',fp:[1,1],g:'klein',p:80,d:(i,j)=>pflanze(i+.5,j+.5)},
  kaktus:{n:'Kaktus',fp:[1,1],g:'klein',p:50,d:(i,j)=>{const c=P(i+.5,j+.5,22);return box(i+.3,j+.3,.4,.4,22,'#d98c66','#c4734f','#b36a48')+`<g transform="translate(${c[0]},${c[1]})"><rect x="-8" y="-46" width="16" height="48" rx="8" fill="#4caf63" stroke="#2c7a40" stroke-width="2"/><path d="M-8 -22 h-8 a5 5 0 0 1 -5 -5 v-12" fill="none" stroke="#4caf63" stroke-width="8" stroke-linecap="round"/><path d="M8 -30 h8 a5 5 0 0 0 5 -5 v-8" fill="none" stroke="#4caf63" stroke-width="8" stroke-linecap="round"/><circle cx="0" cy="-48" r="5" fill="#ff6b9d"/></g>`}},
  lampe:{n:'Stehlampe',fp:[1,1],g:'klein',p:100,d:(i,j)=>{const p=P(i+.5,j+.5,0);return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="16" ry="7" fill="#4b4f57"/><line x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="${p[1]-110}" stroke="#4b4f57" stroke-width="5"/><path d="M${p[0]-24} ${p[1]-104} L${p[0]-14} ${p[1]-140} L${p[0]+14} ${p[1]-140} L${p[0]+24} ${p[1]-104}Z" fill="#ffe28a" stroke="#d99a1a" stroke-width="2"/>`}},
  kuebel:{n:'Blumenkübel',fp:[1,1],g:'klein',p:120,d:(i,j)=>box(i+.15,j+.15,.7,.7,30,'#ffffff','#dcdcdc','#c9c9c9')+blumen(i+.5,j+.5).replace(/cy="([\d.-]+)"/g,(m,y)=>`cy="${(+y-30).toFixed(1)}"`).replace(/y1="([\d.-]+)"/g,(m,y)=>`y1="${(+y-30).toFixed(1)}"`).replace(/y2="([\d.-]+)"/g,(m,y)=>`y2="${(+y-30).toFixed(1)}"`)},
  garderobe:{n:'Garderobe',fp:[1,1],g:'klein',p:150,d:(i,j)=>{const p=P(i+.5,j+.5,0);return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="18" ry="7" fill="#7a4f28"/><line x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="${p[1]-120}" stroke="#7a4f28" stroke-width="6"/><path d="M${p[0]-16} ${p[1]-112} L${p[0]+16} ${p[1]-112}" stroke="#7a4f28" stroke-width="5" stroke-linecap="round"/><path d="M${p[0]+10} ${p[1]-110} q14 6 10 40 l-14 0 q-4 -20 4 -40z" fill="#2f6fd0"/><circle cx="${p[0]-12}" cy="${p[1]-100}" r="9" fill="#e4572e"/>`}},
  // Möbel
  tisch:{n:'Tisch mit 2 Stühlen',fp:[3,1],g:'moebel',p:300,d:(i,j,z)=>quer(z)
    ?stuhl(i+.5,j+.15,'j-')+tischPlatte(i,j+1,1,1)+pizzaAuf(i+.5,j+1.5,50)+stuhl(i+.5,j+2.85,'j+')
    :stuhl(i+.15,j+.5,'i-')+tischPlatte(i+1,j,1,1)+pizzaAuf(i+1.5,j+.5,50)+stuhl(i+2.85,j+.5,'i+')},
  tisch4:{n:'Großer Tisch',fp:[2,2],g:'moebel',p:400,d:(i,j)=>stuhl(i+1,j+.1,'j-')+stuhl(i+.1,j+1,'i-')+tischPlatte(i+.45,j+.45,1.1,1.1)+pizzaAuf(i+.8,j+.8,50,13)+pizzaAuf(i+1.25,j+1.25,50,13)+stuhl(i+1.9,j+1,'i+')+stuhl(i+1,j+1.9,'j+')},
  bank:{n:'Bank',fp:[2,1],g:'moebel',p:200,d:(i,j,z)=>quer(z)?box(i+.3,j+.1,.5,1.8,22,'#c98a4a','#a8753f','#8a5a2b')+box(i+.3,j+.1,.12,1.8,52,'#c98a4a','#a8753f','#8a5a2b'):box(i+.1,j+.3,1.8,.5,22,'#c98a4a','#a8753f','#8a5a2b')+box(i+.1,j+.3,1.8,.12,52,'#c98a4a','#a8753f','#8a5a2b')},
  regal:{n:'Regal mit Gläsern',fp:[2,1],g:'moebel',p:250,d:(i,j,z)=>{const w=quer(z)?.5:1.8,d=quer(z)?1.8:.5,i0=i+(quer(z)?.25:.1),j0=j+(quer(z)?.1:.25);let s=box(i0,j0,w,d,110,'#a8753f','#8a5a2b','#7a4f28');
    for(const h of [30,64,98]){s+=box(i0,j0,w,d,3,'#c98a4a','#a8753f','#8a5a2b',h);for(let t=.2;t<(quer(z)?1.8:1.8);t+=.45){const c=quer(z)?P(i0+w,j0+t,h+3):P(i0+t,j0+d,h+3);s+=`<rect x="${c[0]-6}" y="${c[1]-20}" width="12" height="18" rx="3" fill="${['#e4572e','#3fa35a','#ffd23f','#2f6fd0'][Math.round(t*10)%4]}" opacity=".9"/>`}}return s}},
  teppich:{n:'Teppich',fp:[2,2],g:'moebel',p:200,boden:true,d:(i,j)=>poly([P(i+.1,j+.1),P(i+1.9,j+.1),P(i+1.9,j+1.9),P(i+.1,j+1.9)],'#c0392b','#8e2a1f',2)+poly([P(i+.35,j+.35),P(i+1.65,j+.35),P(i+1.65,j+1.65),P(i+.35,j+1.65)],'none','#ffd23f',3)},
  // Große Stücke
  aquarium:{n:'Aquarium',fp:[2,1],g:'gross',p:900,b:bild('aquarium',1),d:(i,j,z)=>{const w=quer(z)?.6:1.6,d=quer(z)?1.6:.6,i0=i+(quer(z)?.2:.2),j0=j+(quer(z)?.2:.2),c=P(i0+w/2,j0+d,62);return box(i0,j0,w,d,40,'#7b5a3a','#6a4a2c','#5c3e22')+box(i0+.05,j0+.05,w-.1,d-.1,40,'#9fdcf2cc','#7cc7e6cc','#6bb8d8cc',40)+`<text x="${c[0]-10}" y="${c[1]}" font-size="18">🐠</text>`}},
  musikbox:{n:'Jukebox',fp:[1,1],g:'gross',p:800,b:bild('jukebox',.95),d:(i,j)=>{const c=P(i+.5,j+.9,60);return box(i+.15,j+.15,.7,.7,90,'#8e5bd6','#6e3fb8','#5c32a0')+`<circle cx="${c[0]}" cy="${c[1]-6}" r="9" fill="#ffd23f"/><circle cx="${c[0]}" cy="${c[1]+16}" r="7" fill="#ff6b9d"/><path d="M${c[0]-14} ${c[1]-38} q14 -14 28 0" stroke="#5ad1ff" stroke-width="5" fill="none"/>`}},
  tafel:{n:'Pizza-Tafel',fp:[1,1],g:'gross',p:600,d:(i,j)=>{const a=P(i+.2,j+.5,0),b=P(i+.8,j+.5,0),t=P(i+.5,j+.5,90);return `<path d="M${a[0]} ${a[1]} L${t[0]-18} ${t[1]} L${t[0]+18} ${t[1]} L${b[0]} ${b[1]}Z" fill="#2f3a4a" stroke="#7a4f28" stroke-width="5"/><text x="${t[0]}" y="${t[1]+28}" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="sans-serif">PIZZA</text><text x="${t[0]}" y="${t[1]+46}" text-anchor="middle" font-size="12" font-weight="800" fill="#ffd23f" font-family="sans-serif">¾ = 6/8</text>`}},
  kuehlschrank:{n:'Getränke-Kühlschrank',fp:[1,1],g:'gross',p:700,d:(i,j)=>{let s=box(i+.1,j+.1,.8,.8,120,'#e8eef5','#c9d3de','#b3bfcc');const c=P(i+.5,j+.9,0);for(const h of [30,62,94])for(const dx of [-12,0,12])s+=`<rect x="${c[0]+dx-4}" y="${c[1]-h-16}" width="8" height="16" rx="3" fill="${dx?'#e4572e':'#3fa35a'}"/>`;return s}},
  kicker:{n:'Tischkicker',fp:[2,1],g:'gross',p:1500,d:(i,j,z)=>{const w=quer(z)?.8:1.8,d=quer(z)?1.8:.8,i0=i+(quer(z)?.1:.1),j0=j+(quer(z)?.1:.1);let s=box(i0,j0,w,d,40,'#2f8f4a','#7a4f28','#6a4520');for(let t=.3;t<1.8;t+=.45){const a=quer(z)?P(i0-.2,j0+t,48):P(i0+t,j0-.2,48),b=quer(z)?P(i0+w+.2,j0+t,48):P(i0+t,j0+d+.2,48);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#c9ced8" stroke-width="3"/>`}return s}},
  // Öfen (Wirkung: mehr Schichten pro Tag)
  ofen2:{n:'Zweiter Pizzaofen',fp:[2,2],g:'ofen',p:2000,ofen:true,b:bild('pizzaofen-2',.95),d:(i,j)=>kleinOfen(i,j,'#c8562f')},
  ofen3:{n:'Dritter Pizzaofen',fp:[2,2],g:'ofen',p:5000,ofen:true,b:bild('pizzaofen-3',.95),d:(i,j)=>kleinOfen(i,j,'#2f6fd0')},
  schirm:{n:'Sonnenschirm',fp:[1,1],g:'klein',p:150,b:bild('sonnenschirm',1.9)},
  lichterkette:{n:'Lichterkette',fp:[2,1],g:'klein',p:120,b:bild('lichterkette',1.05)},
  // nur aus dem Pizzeria-Pass
  goldofen:{n:'Goldener Pizzaofen',fp:[2,2],g:'pass',b:bild('pizzaofen-3-gold',.95)},
  tomate:{n:'Tomatenpflanze',fp:[1,1],g:'pass',d:(i,j)=>{const c=P(i+.5,j+.5,26);return box(i+.25,j+.25,.5,.5,26,'#c46a3a','#a8572e','#924a26')+`<g transform="translate(${c[0]},${c[1]})"><path d="M0 0 V-70 M0 -30 L-18 -44 M0 -50 L16 -62" stroke="#2c7a40" stroke-width="4" fill="none"/><circle cx="-18" cy="-40" r="8" fill="#e4572e"/><circle cx="16" cy="-58" r="8" fill="#e4572e"/><circle cx="4" cy="-74" r="7" fill="#e4572e"/></g>`}},
  statue:{n:'Pizza-Statue',fp:[1,1],g:'pass',d:(i,j)=>{const c=P(i+.5,j+.5,40);return box(i+.15,j+.15,.7,.7,40,'#e9e6df','#cfcac0','#bdb8ae')+`<g transform="translate(${c[0]},${c[1]-40})"><path d="M0 -34 L28 28 Q0 38 -28 28Z" fill="#ffd36b" stroke="#c98a3a" stroke-width="3"/><path d="M-28 28 Q0 38 28 28" stroke="#d99a4e" stroke-width="8" fill="none"/><circle cx="0" cy="-4" r="5" fill="#dc2626"/><circle cx="9" cy="14" r="5" fill="#dc2626"/><circle cx="-10" cy="16" r="4.5" fill="#dc2626"/></g>`}},
  olive:{n:'Olivenbaum',fp:[1,1],g:'pass',b:bild('olivenbaum',1.25),d:(i,j)=>{const c=P(i+.5,j+.5,30);return box(i+.2,j+.2,.6,.6,30,'#ffffff','#dcdcdc','#c9c9c9')+`<g transform="translate(${c[0]},${c[1]})"><path d="M0 0 C-4 -30 6 -40 0 -64" stroke="#7a5a3a" stroke-width="6" fill="none"/><ellipse cx="0" cy="-78" rx="34" ry="22" fill="#8bab5a"/><ellipse cx="-14" cy="-86" rx="16" ry="11" fill="#a2c06e"/><circle cx="10" cy="-74" r="3" fill="#3a3d44"/><circle cx="-8" cy="-70" r="3" fill="#3a3d44"/></g>`}},
  uhr:{n:'Pizza-Standuhr',fp:[1,1],g:'pass',d:(i,j)=>{const c=P(i+.5,j+.85,96);return box(i+.25,j+.25,.5,.5,120,'#8a5a2b','#6e4520','#5c391a')+`<circle cx="${c[0]-6}" cy="${c[1]}" r="15" fill="#ffd36b" stroke="#c98a3a" stroke-width="3"/><path d="M${c[0]-6} ${c[1]} V${c[1]-10} M${c[0]-6} ${c[1]} L${c[0]+2} ${c[1]+4}" stroke="#7a1f16" stroke-width="2.5" stroke-linecap="round"/>`}},
  goldschieber:{n:'Goldener Pizzaschieber',fp:[1,1],g:'pass',d:(i,j)=>{const a=P(i+.5,j+.5,0),b=P(i+.5,j+.5,130);return box(i+.3,j+.3,.4,.4,20,'#3a3d44','#2b2d33','#1f2126')+`<line x1="${a[0]}" y1="${a[1]-20}" x2="${b[0]}" y2="${b[1]}" stroke="#d4a017" stroke-width="6" stroke-linecap="round"/><ellipse cx="${b[0]}" cy="${b[1]-14}" rx="20" ry="24" fill="#ffd23f" stroke="#b8860b" stroke-width="3"/>`}}
};
function kleinOfen(i,j,farbe){let o=box(i+.1,j+.1,1.8,1.8,44,'#d8c7b0','#b9a48c','#a8927a');const c=P(i+1,j+1,44),x=c[0],y=c[1];
  o+=`<ellipse cx="${x}" cy="${y}" rx="62" ry="28" fill="#8f3d24"/><path d="M${x-60} ${y} A60 70 0 0 1 ${x+60} ${y} A60 26 0 0 1 ${x-60} ${y} Z" fill="${farbe}"/><path d="M${x-60} ${y} A60 26 0 0 0 ${x+60} ${y}" fill="none" stroke="#ffd166" stroke-width="6" stroke-dasharray="6 7"/><g transform="translate(${x-20},${y+14})"><path d="M-20 0 L-20 -20 Q0 -46 20 -20 L20 0 Z" fill="#1e120c"/><path d="M-12 0 Q-8 -16 -2 -5 Q2 -20 8 -5 Q12 -14 14 0 Z" fill="#ff8a1f"/></g><rect x="${x+12}" y="${y-96}" width="14" height="40" fill="#4b4f57"/>`;return o}

/* Katalog für kern/einrichten.js: Zeichnung über die absoluten Koordinaten */
function katalog(liefer,monsterHtml){
  const K={};
  Object.keys(KAT).forEach(id=>{const x=KAT[id];K[id]=x.b?{n:x.n,fp:x.fp,boden:x.boden,bild:x.b}:{n:x.n,fp:x.fp,boden:x.boden,svg:z=>x.d(z.v0+VMIN,z.u0,z)}});
  K.ofen={n:'Pizzaofen',fp:[3,3],fest:true,bild:bild('pizzaofen-start',.82)};
  K.theke={n:'Theke',fp:[4,1],fest:true,svg:()=>zTheke()};
  K.monster={n:'Monster',fp:[2,1],fest:true,svg:()=>zMonster(monsterHtml)};
  K.roller=liefer?{n:'Pizza-Lieferroller',fp:[1,1],fest:true,bild:bild('motorroller',1.35)}:{n:'Tretroller',fp:[1,1],fest:true,bild:bild('tretroller',1.25)};
  K.pfeiler={n:'Pfeiler',fp:[1,1],fest:true,svg:()=>zPfeiler()};
  K.beet={n:'Kräuterbeet',fp:[2,1],fest:true,bild:bild('kraeuterbeet',1)};
  K.rutsche={n:'Rutsche',fp:[2,2],fest:true,bild:bild('rutsche-verbunden',1)};
  K.bank_g={n:'Gartenbank',fp:[1,2],fest:true,svg:()=>zBank()};
  return K;
}
window.PZRaum={hintergrund,vorne,ufo,ufoInnen,gast,karton,katalog,KAT,BODEN,WAND,P:(i,j,z)=>P(i,j,z),setzeUrsprung:(ox,oy)=>{OX=ox;OY=oy}};
})();
