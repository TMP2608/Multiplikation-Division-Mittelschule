// Würfelnetz-Falter – die eigene Kistenfabrik als Schrägansicht (wie in der Bruch-Pizzeria), draußen der Hafen.
// FabrikSzene.svg(bau, name, alt): bau = Zahl der gekauften Ausbauten (0…6, Reihenfolge wie BAU in spiel.js).
(function () {
'use strict';
const T=40,H=20,WALL=200;
const P=(i,j,z=0)=>[(i-j)*T,(i+j)*H-z];
const pt=a=>a.map(p=>p.join(',')).join(' ');
const poly=(a,f,s='#00000033',w=1.5)=>`<polygon points="${pt(a)}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
const fl=(i,j,w,d,f,s='none',sw=1.5,z=0)=>poly([P(i,j,z),P(i+w,j,z),P(i+w,j+d,z),P(i,j+d,z)],f,s,sw);
const box=(i,j,w,d,h,top,lf,rf,z=0)=>poly([P(i,j,z+h),P(i+w,j,z+h),P(i+w,j+d,z+h),P(i,j+d,z+h)],top)+poly([P(i,j+d,z),P(i+w,j+d,z),P(i+w,j+d,z+h),P(i,j+d,z+h)],lf)+poly([P(i+w,j,z),P(i+w,j+d,z),P(i+w,j+d,z+h),P(i+w,j,z+h)],rf);
const line=(a,b,c,w)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const E=(x,y,rx,ry,f,s='none',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const busch=(i,j,r=16)=>{const [x,y]=P(i,j);return E(x,y,r+4,r*.45,'#00000022')+E(x-r*.5,y-r*.6,r*.75,r*.75,'#3f9a4e')+E(x+r*.5,y-r*.6,r*.75,r*.75,'#3f9a4e')+E(x,y-r*1.05,r*.8,r*.8,'#4fae5c')};
const laterne=(i,j)=>{const [x,y]=P(i,j);return line([x,y],[x,y-170],'#4b4f57',5)+`<rect x="${x-22}" y="${y-176}" width="44" height="8" rx="3" fill="#4b4f57"/><rect x="${x-18}" y="${y-169}" width="36" height="4" rx="2" fill="#fff6c2"/>`};
const karton=(i,j,s=.8,h=30,z=0)=>box(i,j,s,s,h,'#eec893','#d9a866','#c08f50',z)+line(P(i+s/2,j,z+h),P(i+s/2,j+s,z+h),'#f7e3bd',7);
const palette=(i,j,n=3)=>box(i,j,1.8,1.4,8,'#d6a46a','#a8753f','#9a6a36')+karton(i+.1,j+.1,.75,30,8)+(n>1?karton(i+.95,j+.45,.75,30,8):'')+(n>2?karton(i+.35,j+.25,.75,28,38):'');
const zaun=(a,b,n,c='#8b939d')=>{let s='';for(let k=0;k<=n;k++){const i=a[0]+(b[0]-a[0])*k/n,j=a[1]+(b[1]-a[1])*k/n;s+=line(P(i,j),P(i,j,34),c,4)}return s+line(P(a[0],a[1],30),P(b[0],b[1],30),c,3)+line(P(a[0],a[1],16),P(b[0],b[1],16),c,3)};
const wolke=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k})" fill="#fff" opacity=".92"><ellipse rx="46" ry="17"/><circle cx="-16" cy="-12" r="19"/><circle cx="14" cy="-16" r="24"/></g>`;
const esc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const bild=(n,i,j,w,ar,down,dx=0)=>{const [x,y]=P(i,j),h=w/ar;return E(x+dx,y+down*.45,w*.36,w*.13,'#00000018')+`<image href="bilder/${n}.webp" x="${x-w/2}" y="${y+down-h}" width="${w}" height="${h}"/>`};
const himmel=(a,b)=>`<defs><linearGradient id="fabhimmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="-2000" y="-1400" width="4200" height="3000" fill="url(#fabhimmel)"/>`;
const gross=f=>fl(-40,-40,100,100,f);
const vorneTuer=()=>box(10,0,.18,3,28,'#fff7ea','#e8d9bd','#d6c4a2')+box(10,5.6,.18,2.4,28,'#fff7ea','#e8d9bd','#d6c4a2');

/* ----- Raum ----- */
function raum(name,blau){
  const W=blau?['#d6eef0','#c3e3e5','#4aa6a0','#3f938e','#35807b']:['#f6e7d8','#ecd9c8','#cdb6a6','#bfa595','#9c8272'];
  let s='';
  s+=box(-.35,-.35,10.55,8.55,14,'#b9b2a4','#8f897d','#7d776c',-14);
  for(let i=0;i<10;i++)for(let j=0;j<8;j++)s+=poly([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],['#e9dcc4','#dfd0b4'][(i+j)&1],'#c8b591',1);
  s+=poly([P(0,0),P(0,8),P(0,8,WALL),P(0,0,WALL)],W[0],W[4],2);
  const fi=[P(1,0,88),P(5.2,0,88),P(5.2,0,178),P(1,0,178)];
  const ring=(A,B)=>'M'+A.map(p=>p.join(' ')).join(' L')+' Z M'+B.map(p=>p.join(' ')).join(' L')+' Z';
  s+=`<path d="${ring([P(0,0),P(10,0),P(10,0,WALL),P(0,0,WALL)],fi)}" fill="${W[1]}" fill-rule="evenodd" stroke="#4f8f8c" stroke-width="2"/>`;
  s+=poly([P(0,0),P(0,8),P(0,8,62),P(0,0,62)],W[2],W[4],1.5)+poly([P(0,0),P(10,0),P(10,0,62),P(0,0,62)],W[3],W[4],1.5);
  s+=poly(fi,'#cfeaff33','#5b6b7a',6)+[2.4,3.8].map(i=>line(P(i,0,88),P(i,0,178),'#5b6b7a',4)).join('');
  s+=box(-.18,-.18,10.18,.18,8,'#fff7ea','#e8d9bd','#d6c4a2',WALL)+box(-.18,0,.18,8,8,'#fff7ea','#e8d9bd','#d6c4a2',WALL);
  const a=P(0,1.5,178),b=P(0,6.5,178),c=P(0,6.5,118),d=P(0,1.5,118);
  s+=poly([a,b,c,d],'#7a4f28','#4a2c12',3);
  const mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2;
  s+=`<g transform="translate(${mx},${my}) skewY(-26.6)"><text y="8" text-anchor="middle" font-family="'Comic Sans MS','Chalkboard SE',sans-serif" font-weight="900" font-size="${name.length>18?18:23}" fill="#ffe8bd">${esc(name)}</text></g>`;
  return s;
}
/* Draußen hinter dem Raum: Wasser, Schiff, Container, Kran */
function hinten(){ let s=himmel('#7fc8f5','#ffe9c9')+wolke(-380,-200)+E(440,-200,34,34,'#ffd86b');
    s+=gross('#4fa9d8');
    for(let k=0;k<26;k++){const i=-6+(k*3.7)%24,j=-6+(k*5.3)%7;const [x,y]=P(i,j);s+=`<path d="M${x-14} ${y}q7 -7 14 0t14 0" fill="none" stroke="#bfe6fa" stroke-width="3" stroke-linecap="round"/>`}
    s+=box(-6,-1.6,23,15,10,'#c9c4b8','#8f897d','#7d776c',-10)+line(P(-6,-1.6),P(17,-1.6),'#ffd23f',6);
    const [x,y]=P(6.5,-5.5);s+=`<g transform="translate(${x},${y})"><path d="M-110 -34H120L86 16H-80Z" fill="#c0392b" stroke="#7d241b" stroke-width="3" stroke-linejoin="round"/><rect x="40" y="-86" width="46" height="52" fill="#f4efe6" stroke="#8a8596" stroke-width="2"/><rect x="52" y="-112" width="18" height="26" fill="#33373f"/><rect x="-78" y="-66" width="50" height="32" fill="#e0a33b" stroke="#8a5a1b" stroke-width="2"/><rect x="-26" y="-66" width="50" height="32" fill="#3d8be0" stroke="#245a99" stroke-width="2"/><rect x="48" y="-76" width="10" height="10" fill="#8fd3ff"/><rect x="68" y="-76" width="10" height="10" fill="#8fd3ff"/></g>`;
    s+=box(-4.6,.4,2.6,1.3,55,'#e76f51','#d95d3f','#b94a30')+box(-4.6,2,2.6,1.3,55,'#4a90d9','#3a7cc2','#2f66a0')+box(-4.6,1.2,2.6,1.3,55,'#f2b134','#dd9d1f','#bc8414',55);
    {const [a,b]=P(12.6,-.8);s+=line([a-22,b+8],[a-22,b-230],'#e0a33b',9)+line([a+18,b-6],[a+18,b-230],'#e0a33b',9)+line([a-90,b-228],[a+90,b-228],'#e0a33b',11)+line([a-22,b-280],[a-90,b-228],'#8a5a1b',3)+line([a-22,b-280],[a-22,b-228],'#e0a33b',7)+line([a-22,b-280],[a+90,b-228],'#8a5a1b',3)+line([a-70,b-228],[a-70,b-168],'#33373f',3)+`<rect x="${a-90}" y="${b-168}" width="40" height="30" fill="#d9a866" stroke="#8a5a2b" stroke-width="2"/>`}
    s+=zaun([0,-1.3],[10,-1.3],10,'#4b4f57')+palette(10.8,.2,2);
    return s; }
/* Weiter draußen: nur auf breiten oder hohen Seiten zu sehen */
function weit(){
  const boot=(x,y,c)=>`<g transform="translate(${x},${y})"><path d="M-46 0H46L30 20H-32Z" fill="${c}" stroke="#00000055" stroke-width="2" stroke-linejoin="round"/><path d="M0 -66V0" stroke="#7a4f28" stroke-width="4"/><path d="M4 -64L38 -8H4Z" fill="#fff" stroke="#8a8596" stroke-width="1.5"/><path d="M-4 -52L-30 -8H-4Z" fill="#ffd86b" stroke="#c9952f" stroke-width="1.5"/></g>`;
  const welle=(x,y)=>`<path d="M${x-14} ${y}q7 -7 14 0t14 0" fill="none" stroke="#bfe6fa" stroke-width="3" stroke-linecap="round"/>`;
  let s=[[-560,-190],[-420,-240],[-650,-60],[-250,-260],[520,-170],[700,-60],[860,120],[760,260],[560,470],[800,430],[-560,430],[-380,520],[-720,360],[320,560],[30,-300],[380,-250],[-800,-250],[960,-150]].map(p=>welle(...p)).join('');
  s+=boot(-520,-110,'#c0392b')+boot(760,80,'#3d8be0')+boot(620,420,'#2fb389')+boot(-560,400,'#e0a33b');
  return s;
}
function uferLinks(){
  return box(-6,5.2,2.6,1.3,55,'#4a90d9','#3a7cc2','#2f66a0')+box(-6,6.6,2.6,1.3,55,'#e76f51','#d95d3f','#b94a30')+palette(-4.2,9,3)+palette(-2,10.6,2)+laterne(-4.8,4.4)+busch(-5.4,11.4,20)+busch(-4.4,12);
}
/* Vor dem Raum */
function vorne(da){ let s=vorneTuer()+fl(10.3,2.2,6,3.6,'#8d939b','#6f757d',2)+line(P(10.8,4),P(16,4),'#f7f7f2',3);
    if(da(5))s+=bild('lieferwagen',12.6,3.6,215,520/462,62);s+=''+palette(11.4,7.2,3)+palette(14,8,2)+laterne(15.6,1)+busch(.4,9.4);
    for(let i=1;i<=9;i+=2){const [a,b]=P(i,10.2);s+=E(a,b,9,4.5,'#2b2f36')+`<rect x="${a-7}" y="${b-18}" width="14" height="18" fill="#33373f"/>`+E(a,b-19,9,5,'#5b6b7a','#2b2f36')}
    s+=box(2,9,2.4,1,34,'#4aa6a0','#3f938e','#35807b');
    return s; }
function moebel(da){
  return (da(1)?bild('regal',7.4,.9,165,457/520,52):'')
    +(da(3)?bild('maschine-neu',1.9,2.4,205,520/479,66):bild('faltmaschine',1.9,2.4,250,512/510,100))
    +(da(2)?bild('foerderband',5.8,3.8,250,520/406,74):'')
    +(da(4)?bild('stapler',2.6,6.1,155,514/520,48):'');
}
window.FabrikSzene={svg:(bau,name,alt)=>{const da=i=>i<bau;
  return `<svg viewBox="-380 -235 1050 715" role="img" aria-label="${esc(alt)}">${hinten()}${weit()}${uferLinks()}${raum(name,da(0))}${moebel(da)}${vorne(da)}</svg>`}};
})();
