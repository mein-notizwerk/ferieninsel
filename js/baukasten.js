// Baukasten: selbst gesetzte Wände, Fenster, Türen, Böden, Treppen und Dächer darstellen und begehbar machen
const BKG=REGELN.BKH,BKD=.2;   // Geschosshöhe und Wandstärke in Metern
const bkGlas=new T.MeshStandardMaterial({color:col('#cfe3e6'),transparent:true,opacity:.3,roughness:.06,metalness:.25,side:T.DoubleSide,depthWrite:false});bkGlas.userData.ohne=1;
const farbN=REGELN.farbN,bkFarbe=(f,d)=>farbN(f)?REGELN.FARBEN[farbN(f)][1]:d;
// Boden oder Muster mit eigener Textur einfärben
const bkTint=(i,f,d)=>farbN(f)||d?bkMt('bt'+i+f,()=>{const m=bodenMat(i).clone();m.color=col(bkFarbe(f,d));return m}):bodenMat(i);
const bkBoeden={k:3,p:4,m:7},bkMerk={},bkMt=(k,f)=>bkMerk[k]||(bkMerk[k]=f());
function bkStoffM(gruppe,s,f=0){const c=d=>bkFarbe(f,d);
  if(gruppe==='wand'&&'dwgeiqont'.includes(s))return s==='d'?tmat('dachziegel',c('#b58c62'),1.5,.9):s==='w'?tmat('bretter',c('#f3f1ea'),1.1,.7):s==='g'?tmat('putz',c('#cd9a6c'),2.8,.98):s==='e'?wandMat(c('#ece0c8'),4):s==='i'?wandMat(c('#8fc0c2'),9):s==='q'?tmat('pflaster',c('#8b8882'),1.25,.95):s==='o'?tmat('altholz',c('#94785a'),1.15,.92):s==='n'?tmat('bretter',c('#34312f'),.85,.75):tmat('marmor',c('#dfcba6'),2.8,.55);
  if(gruppe==='boden'&&'wlrunex'.includes(s))return s==='w'?tmat('stoff',c('#cdbfa9'),.7,1):s==='l'?tmat('altholz',c('#ece2d0'),1.7,.7):s==='r'?bkTint(6,f):s==='u'?bkTint(9,f):s==='x'?bkTint(8,f):s==='n'?tmat('schiefer',c('#50575c'),1.7,.7):tmat('altholz',c('#5f4231'),1.05,.5);
  if(gruppe==='dach'&&'rcwk'.includes(s))return s==='r'?tmat('dachziegel',c('#90704f'),1.5,.9):s==='c'?tmat('sand',c('#bdb8ac'),.7,1):s==='w'?bkMt('dw'+f,()=>mt(c('#d9dddd'),.4,.5)):bkMt('dk'+f,()=>mt(c('#4f8f78'),.62,.3));
  if(gruppe==='stab'&&'ublrmn'.includes(s))return s==='u'?tmat('holz',c('#cdb468'),.7,.55):s==='b'?tmat('beton',c('#c2c0ba'),2,.88):s==='l'?bkMt('sl'+f,()=>mt(c('#f2f3f1'),.38,.45)):s==='r'?tmat('beton',c('#8a4f32'),1.6,.9):s==='m'?bkMt('sm'+f,()=>mt(c('#c9a24a'),.35,.7)):tmat('marmor',c('#f6f3ec'),1.6,.25);
  if(gruppe==='wand'&&'lckar'.includes(s))return s==='l'?tmat('bretter',c('#6b5644'),.72,.75):s==='c'?tmat('beton',c('#b9b8b3'),2.6,.85):s==='k'?wandMat(c('#4a474a'),4):s==='a'?tmat('schiefer',c('#565d63'),1.5,.8):tmat('beton',c('#8a4f32'),2.2,.9);
  if(gruppe==='boden'&&'tbgf'.includes(s))return s==='t'?tmat('bretter',c('#9a7654'),1.1,.8):s==='b'?tmat('beton',c('#bdbbb5'),2.4,.7):s==='g'?tmat('marmor',c('#d9d6cf'),2.6,.35):tmat('altholz',c('#c79f6d'),1.05,.55);
  if(gruppe==='dach'&&'agb'.includes(s))return s==='a'?tmat('dachziegel',c('#45494e'),2.1,.8):s==='g'?tmat('gras',c('#b9c98a'),1.7,1):bkMt('db'+f,()=>mt(c('#383e43'),.42,.55));
  if(gruppe==='stab'&&'dwa'.includes(s))return s==='a'?bkMt('sa'+f,()=>mt(c('#33393d'),.42,.5)):s==='w'?bkMt('sw'+f,()=>mt(c('#f1efe9'),.55)):tmat('holz',c('#5b4334'),1.2,.7);
  if(gruppe==='wand')return s==='h'?tmat('bretter',c('#cfa87c'),1.35,.8):s==='b'?tmat('stroh',c('#d8bf83'),.9,.9):s==='z'?wandMat(c('#c0705a'),4):s==='s'?tmat('pflaster',c('#d6cebd'),1.7,.92):s==='m'?tmat('marmor',c('#f6f3ec'),1.9,.25):tmat('putz',c('#efe4cf'),1.8,.92);
  if(gruppe==='boden')return s==='h'?tmat('altholz',c('#c9ab84'),1.7,.8):s==='s'?tmat('pflaster',c('#ddd5c6'),1.9,.92):farbN(f)?tmat({k:'marmor',p:'holz',m:'marmor'}[s],c('#fff'),1.4,.4):bodenMat(bkBoeden[s]);
  if(gruppe==='dach')return s==='h'?tmat('altholz',c('#a5794f'),1.5,.88):s==='t'?tmat('stroh',c('#d9c28f'),1.1,.95):s==='s'?tmat('schiefer',c('#66707a'),2.1,.75):tmat('dachziegel',c('#b9603f'),2.1,.85);
  return s==='e'?(farbN(f)?mt(c('#2a3034'),.45,.5):M.eisen):s==='s'?tmat('beton',c('#d6cebe'),1.6,.9):tmat('holz',c('#a87d54'),1.2,.8)}
const bkM=(v)=>bkStoffM(REGELN.BKART[v[0]].st,v[1],v[2]);
// Quader mit scharfen Kanten; die Textur läuft über Nachbarteile hinweg weiter
const _bp=new T.Vector3();function bkQuader(b,m,w,h,d,x,y,z){const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,M0=b.m.clone().multiply(mtx(x,y,z,0,0,0,1,1,1)),quer=Math.abs(b.m.elements[0])<.5;for(let i=0;i<24;i++){_bp.fromBufferAttribute(p,i).applyMatrix4(M0);const oben=Math.abs(n.getY(i))>.5,seite=(Math.abs(n.getX(i))>.5)!==quer;u.setXY(i,oben?_bp.x:seite?_bp.z:_bp.x,oben?_bp.z:_bp.y)}b.g(m,g,x,y,z)}
// Freie Fläche aus Vierecken, je Ecke [x,y,z]; Textur in Metern
function vierecke(L){const P=[],N=[],U=[];for(const q of L.flatMap(q=>q.length>3?[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]:[q])){const[a,b,c]=q,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n);if(l<1e-7)continue;n=n.map(k=>k/l);
    // Texturachsen: quer zum Gefälle und das Gefälle hinab
    let u=Math.abs(n[1])>.98?[1,0,0]:[n[2],0,-n[0]];const ul=Math.hypot(...u);u=u.map(k=>k/ul);const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
    for(const p of q){P.push(...p);N.push(...n);U.push(p[0]*u[0]+p[1]*u[1]+p[2]*u[2],p[0]*v[0]+p[1]*v[1]+p[2]*v[2])}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g}
const bkBogenG=(b,h,op)=>{const s=new T.Shape(),r=op/2,y=1.35;s.moveTo(-b/2,0);s.lineTo(-r,0);s.lineTo(-r,y);s.absarc(0,y,r,PI,0,true);s.lineTo(r,0);s.lineTo(b/2,0);s.lineTo(b/2,h);s.lineTo(-b/2,h);s.lineTo(-b/2,0);const g=new T.ExtrudeGeometry(s,{depth:BKD,bevelEnabled:false,curveSegments:14});g.translate(0,0,-BKD/2);return g};
const bkPutz=()=>bkMt('pz',()=>tmat('putz','#f4f2ec',1.8,.92)),bkRahmen=()=>bkMt('ra',()=>mt('#33393d',.42,.5));
/* Frei gesetzte Wand in Metern auf der Insel */
function bkFreiBau(b,q,y){const R=REGELN,m=bkM(q.v),v=q.o==='v',H=BKG,k=(mm,a,e,y0,y1,d)=>{if(e-a>.004)bkQuader(b,mm,v?d:e-a,y1-y0,v?e-a:d,v?q.p:(a+e)/2,y+(y0+y1)/2,v?(a+e)/2:q.p)};
  for(const[a,e]of R.fwStuecke(q)){if(q.v[0]==='g'){k(m,a,e,0,.1,.1);k(m,a,e,H-.16,H,.1);const n=Math.max(1,Math.round((e-a)/1.2));for(let i=0;i<=n;i++){const p=a+(e-a)*i/n;k(m,Math.max(a,p-.03),Math.min(e,p+.03),0,H,.1)}b.g(bkGlas,ebene(e-a,H-.26),v?q.p:(a+e)/2,y+H/2-.03,v?(a+e)/2:q.p,0,v?PI/2:0)}else{k(m,a,e,0,H,.1);if(e-a>.03)k(M.weiss,a,e,0,.08,.13)}}
  if(q.t!==undefined){const o=q.t+R.FW_TUER;k(m,q.t,o,2.1,H,.1);k(M.weiss,q.t,o,2.05,2.11,.15);for(const p of[q.t,o])k(M.weiss,p-.03,p+.03,0,2.1,.15);b.auf(v?q.p+.06:q.t+.04,y+.1,v?q.t+.04:q.p+.06,v?-.12:-PI/2+.12);blattBau(b,0,0,0,2,tmat('holz','#9b7048',1.1,.75),tmat('holz','#85603d',1.1,.75));b.zu()}}
/* Ein Wandstück: Mitte der Kante bei 0, Länge entlang x; l und r = Verlängerung an den Enden für saubere Ecken */
function bkWand(b,v,l=0,r=0,aus=1){const a=v[0],m=bkM(v),H=BKG,x0=-1-l,x1=1+r,B=x1-x0,mx=(x0+x1)/2,st=(u,o,y0,y1)=>{if(o-u>.005)bkQuader(b,m,o-u,y1-y0,BKD,(u+o)/2,(y0+y1)/2,0)};
  if(BKNEU[a])BKNEU[a](b,{v,m,H,l,r,x0,x1,B,mx,st,aus});
  else if(a==='w')st(x0,x1,0,H);
  else if(a==='f'){const w=.62,u=.82,o=2.18;st(x0,-w,0,H);st(w,x1,0,H);st(-w,w,0,u);st(-w,w,o,H);for(const k of[-1,1]){b.b(M.weiss,.07,o-u,.13,k*(w-.035),(u+o)/2);b.b(M.weiss,w*2,.07,.13,0,k<0?u+.035:o-.035)}b.b(M.weiss,.045,o-u,.06,0,(u+o)/2);b.b(M.weiss,w*2,.04,.05,0,u+(o-u)*.62);b.g(bkGlas,ebene(w*2-.1,o-u-.1),0,(u+o)/2);b.b(M.weiss,w*2+.16,.05,BKD+.14,0,u-.02)}
  else if(a==='t'){const w=.55,o=2.12;st(x0,-w,0,H);st(w,x1,0,H);st(-w,w,o,H);for(const k of[-1,1])b.b(M.weiss,.06,o,BKD+.05,k*(w-.03),o/2);b.b(M.weiss,w*2,.06,BKD+.05,0,o-.03);b.auf(-w+.07,0,-BKD/2,1.42);const d=tmat('holz','#9b7048',1.1,.75);b.b(d,.96,o-.09,.05,.49,(o-.09)/2+.02);for(const[y,h]of[[.55,.75],[1.42,.8]])b.b(tmat('holz','#85603d',1.1,.75),.7,h,.062,.49,y);for(const k of[-1,1])b.g(M.gold,ball(.03,8,6),.88,1.02,k*.055);b.zu()}
  else if(a==='g'){for(const k of[-1,1])b.b(m,.08,H,.12,k*.96+(k<0?-l:r),H/2);b.b(m,.05,H,.09,0,H/2);b.b(m,B,.1,.12,mx,.05);b.b(m,B,.16,.12,mx,H-.08);b.g(bkGlas,ebene(1.9,H-.26),0,H/2-.03)}
  else if('pdke'.includes(a)){const pf=k=>b.b(m,.12,H,.16,k*.94+(k<0?-l:r),H/2),rg=(y,h)=>b.b(m,B,h,.14,mx,y),gl=(x,w,y0,y1,z=0)=>b.g(bkGlas,ebene(w,y1-y0),x,(y0+y1)/2,z),putz=(x,w,y0,y1)=>b.b(a==='e'&&farbN(v[2])?M.weiss:bkPutz(),w,y1-y0,.1,x,(y0+y1)/2);pf(-1);pf(1);rg(.05,.1);rg(H-.09,.18);
    if(a==='p')gl(0,1.76,.1,H-.18);
    if(a==='d'){gl(.47,.9,.1,H-.18,.03);b.b(m,.06,H-.28,.07,.03,(H-.08)/2,.03);b.auf(.4,0,-.05);b.b(m,.07,H-.3,.05,-.46,(H-.08)/2);b.b(m,.07,H-.3,.05,.44,(H-.08)/2);for(const y of[.14,H-.22])b.b(m,.94,.07,.05,0,y);gl(0,.86,.15,H-.24);b.b(M.chrom,.02,.4,.05,-.4,1.1,-.05);b.zu()}
    if(a==='k'){rg(2.12,.13);rg(.72,.1);b.b(m,.1,H-.2,.14,0,H/2);putz(-.46,.82,.1,.67);putz(.46,.82,.1,.67);gl(0,1.76,.77,2.06);gl(0,1.76,2.18,H-.18)}
    if(a==='e'){rg(2.12,.13);b.b(m,.1,H-.2,.14,0,H/2);for(const x of[-.46,.46]){putz(x,.82,.1,2.06);putz(x,.82,2.18,H-.18)}}}
  else if(a==='u'||a==='a'){const w=a==='u'?.7:1,u=a==='u'?.04:1.45,o=a==='u'?2.3:2.25,rm=bkRahmen();if(w<1){st(x0,-w,0,H);st(w,x1,0,H)}else{if(l>.005)st(x0,-1,0,H);if(r>.005)st(1,x1,0,H)}st(-w,w,0,u);st(-w,w,o,H);for(const k of[-1,1]){b.b(rm,.05,o-u,.12,k*(w-.025),(u+o)/2);b.b(rm,w*2,.05,.12,0,k<0?u+.025:o-.025)}b.b(rm,.04,o-u,.07,a==='u'?.1:0,(u+o)/2);b.g(bkGlas,ebene(w*2-.08,o-u-.08),0,(u+o)/2)}
  else if(a==='m'){for(const k of[-1,1])b.b(m,.09,H,.12,k*.95,H/2);b.b(m,2,.07,.1,0,H-.05);b.b(m,2,.07,.1,0,.05);for(let i=0;i<14;i++)b.b(m,.035,H-.2,.11,-.83+i*.1277,H/2,0,0,.45)}
  else if(a==='j'){b.b(m,2,.09,.1,0,.05);b.b(m,2,.04,.06,0,1.03);b.g(bkGlas,ebene(1.96,.92),0,.55);for(const k of[-1,1])b.b(m,.04,1,.06,k*.97,.5)}
  else if(a==='o'){b.g(m,bkBogenG(2,H,1.4));if(l>.005)st(x0,-1,0,H);if(r>.005)st(1,x1,0,H)}
  else if(a==='n'){st(x0,x1,0,.95);b.b(M.weiss,B+.04,.06,BKD+.08,mx,.98)}
  else if(a==='r'){for(const k of[-1,1])b.b(m,.08,1,.08,k*.95,.5);b.b(m,2,.06,.1,0,1.02);b.b(m,1.9,.04,.05,0,.12);for(let i=1;i<14;i++)b.b(m,.03,.86,.03,-.95+i*1.9/14,.56)}}
function bkSaeule(b,v){if(v[0]!=='s')return bkSaeuleNeu(b,v);const m=bkM(v),H=BKG;if('sbn'.includes(v[1])){b.c(m,.13,.15,H-.3,0,H/2,0,18);b.b(m,.38,.15,.38,0,.075);b.b(m,.36,.15,.36,0,H-.075)}else if('ealrm'.includes(v[1]))b.b(m,.13,H,.13,0,H/2);else if(v[1]==='u')for(const[x,z]of[[-.05,-.05],[.05,-.04],[0,.05]])b.c(m,.045,.05,H,x,H/2,z,10);else if(v[1]==='d'||v[1]==='w')b.b(m,.2,H,.2,0,H/2);else{b.b(m,.18,H,.18,0,H/2);b.b(m,.26,.12,.26,0,.06)}}
// Treppe über zwei Felder, unten bei 0/0, steigt nach +x
function bkTreppe(b,v){if(v[0]>'3')return bkTreppeNeu(b,v);const m=bkM(v),n=15,h=BKG/n,t=4/n;for(let i=0;i<n;i++){b.b(m,t+.03,.06,1.7,-1+(i+.5)*t,(i+1)*h-.03);b.b(m,.03,h,1.66,-1+i*t+.015,(i+.5)*h-.02)}const w=Math.atan2(BKG,4),L=Math.hypot(4,BKG);for(const k of[-1,1])b.b(m,L-.1,.26,.07,1,BKG/2-.12,k*.84,0,0,w)}
/* Dächer: Die Form ergibt sich aus der gemalten Fläche. Höhe = Abstand zum Rand mal Neigung */
const bkLaengs=a=>'xhêø'.includes(a),bkQuer=a=>'qcîå'.includes(a);
function bkDach(b,T0,e,L){const R0=new Map(L.map(([x,z,v])=>[x+','+z,v])),y0=e*BKG,da=(x,z,a)=>{const v=R0.get(x+','+z);return!!v&&v[0]===a},ober=new Map(),unter=[],rand=[],gieb=new Map(),halb=new Map(),dach=(m,q)=>(ober.get(m)||ober.set(m,[]).get(m)).push(q);
  const abstand=(a,X,Y)=>{let h=99;for(let r=0;r<=7&&h>90;r++)for(let p=-r-1;p<=r;p++)for(let q=-r-1;q<=r;q++){const c=Math.floor(X/2)+p,d=Math.floor(Y/2)+q;if(da(c,d,a))continue;h=Math.min(h,Math.max(c*2-X,X-c*2-2,0,d*2-Y,Y-d*2-2))}return Math.min(h,12)};
  // Kuppel: runder Querschnitt in beide Richtungen, Ecken laufen flach aus
  const kuppel=(cx,cz,X,Y)=>{const lauf=(dx,dz)=>{let n=0;while(n<12&&da(cx+dx*(n+1),cz+dz*(n+1),'ü'))n++;return n},l=(cx-lauf(-1,0))*2,r=(cx+lauf(1,0)+1)*2,o=(cz-lauf(0,-1))*2,u=(cz+lauf(0,1)+1)*2,p=Math.abs(X-(l+r)/2)/((r-l)/2),q=Math.abs(Y-(o+u)/2)/((u-o)/2),k=Math.min(1,(p**3+q**3)**(1/3));return .9*Math.min(r-l,u-o)/2*Math.sqrt(1-k*k)};
  // Höhe über der Traufe; i, j = Meter im Feld
  const hoehe=(a,cx,cz,i,j)=>{const X=cx*2+i,Y=cz*2+j,LG=bkLaengs(a),QU=bkQuer(a),pu=BKPULT[a],k=a+X+','+Y+(LG||pu%2===1?','+cx:QU||pu!==undefined?','+cz:'');let h=halb.get(k);if(h!==undefined)return h;const F=BKFORM[a];let w=1;
    if(pu!==undefined){const[dx,dz]=REGELN.TREPPE_R[pu];let n=0;while(n<12&&da(cx-dx*(n+1),cz-dz*(n+1),a))n++;h=dx>0?X-(cx-n)*2:dx<0?(cx+n+1)*2-X:dz>0?Y-(cz-n)*2:(cz+n+1)*2-Y}
    else if(LG){let u=cz,o=cz;while(da(cx,u-1,a))u--;while(da(cx,o+1,a))o++;h=Math.min(Y-u*2,o*2+2-Y);w=o-u+1}else if(QU){let u=cx,o=cx;while(da(u-1,cz,a))u--;while(da(o+1,cz,a))o++;h=Math.min(X-u*2,o*2+2-X);w=o-u+1}
    else h=a==='ü'?kuppel(cx,cz,X,Y):abstand(a,X,Y);
    h=F.f?F.f(h,w):Math.min(h,a==='l'||pu!==undefined?12:12)*F.s;halb.set(k,h);return h};
  for(const[x,z,v]of L){const a=v[0],m=bkM(v),X=x*Z,Y=z*Z;
    if(a==='9'||a==='8'){const n=[!da(x-1,z,a),!da(x+1,z,a),!da(x,z-1,a),!da(x,z+1,a)];a==='9'?bkPergola(b,v,x,z,n,y0):bkSegel(b,v,x,z,n,y0,(i,j)=>.16*Math.sin(Math.min(3,abstand(a,x*2+i,z*2+j))*PI/6));continue}
    if(a==='z'){const n=[!da(x-1,z,a),!da(x+1,z,a),!da(x,z-1,a),!da(x,z+1,a)];b.g(bkGlas,ebene(Z,Z),X+1,y0+.16,Y+1,-PI/2);for(const i of[0,1,2])if(i<2||n[1])b.b(m,.07,.12,Z,X+i*Z/2+(i?0:.035),y0+.09,Y+1);if(n[2])b.b(m,Z,.16,.09,X+1,y0+.09,Y);b.b(m,Z,.14,.08,X+1,y0+.085,Y+Z);continue}
    if(a==='v'){const O=.9,n=[!da(x-1,z,a),!da(x+1,z,a),!da(x,z-1,a),!da(x,z+1,a)],x0=X-(n[0]?O:0),x1=X+Z+(n[1]?O:0),z0=Y-(n[2]?O:0),z1=Y+Z+(n[3]?O:0),bl=bkRahmen();bkQuader(b,tmat('bretter','#b98d62',.8,.75),x1-x0,.03,z1-z0,(x0+x1)/2,y0+.045,(z0+z1)/2);b.b(bl,x1-x0-.01,.18,z1-z0-.01,(x0+x1)/2,y0+.15,(z0+z1)/2);bkQuader(b,m,x1-x0-.1,.05,z1-z0-.1,(x0+x1)/2,y0+.25,(z0+z1)/2);
      for(const[i,w,d,px,pz]of[[0,.06,z1-z0,x0+.02,(z0+z1)/2],[1,.06,z1-z0,x1-.02,(z0+z1)/2],[2,x1-x0,.06,(x0+x1)/2,z0+.02],[3,x1-x0,.06,(x0+x1)/2,z1-.02]])if(n[i])b.b(bl,w,.3,d,px,y0+.17,pz);continue}
    if(a==='y'){const n=[!da(x-1,z,a),!da(x+1,z,a),!da(x,z-1,a),!da(x,z+1,a)],x0=X-(n[0]?.22:0),x1=X+Z+(n[1]?.22:0),z0=Y-(n[2]?.22:0),z1=Y+Z+(n[3]?.22:0);b.b(M.weiss,x1-x0,.16,z1-z0,(x0+x1)/2,y0+.08,(z0+z1)/2);b.b(m,x1-x0-.02,.05,z1-z0-.02,(x0+x1)/2,y0+.18,(z0+z1)/2);
      for(const[i,w,d,px,pz]of[[0,.12,z1-z0,x0+.06,(z0+z1)/2],[1,.12,z1-z0,x1-.06,(z0+z1)/2],[2,x1-x0,.12,(x0+x1)/2,z0+.06],[3,x1-x0,.12,(x0+x1)/2,z1-.06]])if(n[i])b.b(M.weiss,w,.2,d,px,y0+.26,pz);continue}
    const F=BKFORM[a],s=F.s,O=F.O||.32,N=F.n||2,pu=BKPULT[a],rund=a==='l'||a==='ö'||a==='ü',offen={l:!da(x-1,z,a),r:!da(x+1,z,a),o:!da(x,z-1,a),u:!da(x,z+1,a)};
    // Eckpunkt mit Überstand: an der Traufe tiefer, am Giebel gleich hoch
    const P=(i,j)=>{let h=hoehe(a,x,z,i*2/N,j*2/N),dx=0,dz=0;const li=i===0&&offen.l,re=i===N&&offen.r,ob=j===0&&offen.o,un=j===N&&offen.u;if(li)dx=-O;if(re)dx=O;if(ob)dz=-O;if(un)dz=O;
      // einspringende Ecke: nur schräg gegenüber ist kein Dach
      if(!dx&&!dz&&(i===0||i===N)&&(j===0||j===N)&&rund){const c=x+(i?1:-1),d=z+(j?1:-1);if(!da(c,d,a)&&da(c,z,a)&&da(x,d,a)){dx=(i?1:-1)*O;dz=(j?1:-1)*O}}
      if(pu!==undefined){const[p,q]=REGELN.TREPPE_R[pu];h+=s*(dx*p+dz*q)}else if(rund?(dx||dz):bkLaengs(a)?dz:dx)h-=O*s;return[X+i*2/N+dx,y0+.1+h,Y+j*2/N+dz]};
    const nr=[...Array(N+1).keys()],p=nr.map(i=>nr.map(j=>P(i,j)));for(let i=0;i<N;i++)for(let j=0;j<N;j++){const A=p[i][j],B=p[i+1][j],C=p[i+1][j+1],D=p[i][j+1],h=(q,w)=>Math.abs(hoehe(a,x,z,q[0]*2/N,q[1]*2/N)-hoehe(a,x,z,w[0]*2/N,w[1]*2/N)),t=h([i,j],[i+1,j+1])+1e-6>=h([i+1,j],[i,j+1])?[[A,D,C],[A,C,B]]:[[A,D,B],[B,D,C]];for(const q of t){dach(m,q);unter.push([q[0],q[2],q[1]].map(k=>[k[0],k[1]-.12,k[2]]))}}
    const kante=(A,B)=>rand.push([A,[A[0],A[1]-.14,A[2]],B],[B,[A[0],A[1]-.14,A[2]],[B[0],B[1]-.14,B[2]]]);
    for(let k=0;k<N;k++){if(offen.o)kante(p[k+1][0],p[k][0]);if(offen.u)kante(p[k][N],p[k+1][N]);if(offen.l)kante(p[0][k],p[0][k+1]);if(offen.r)kante(p[N][k+1],p[N][k])}
    // Giebelwand bis unter die Schräge; beim Pultdach auch an der hohen Seite
    if(!rund)for(const LG of pu!==undefined?[true,false]:[bkLaengs(a)])for(const w of[0,1]){const nx=LG?x+(w?1:-1):x,nz=LG?z:z+(w?1:-1),h=k=>LG?hoehe(a,x,z,w*2,k*2/N):hoehe(a,x,z,k*2/N,w*2),n=k=>da(nx,nz,a)?(LG?hoehe(a,nx,nz,w?0:2,k*2/N):hoehe(a,nx,nz,k*2/N,w?0:2)):0;for(let k=0;k<N;k++){const h0=h(k),h1=h(k+1),n0=n(k),n1=n(k+1);if(h0<=n0+.01&&h1<=n1+.01)continue;const wv=(w?[0,-1,-2,-3]:[0,1,2,3]).flatMap(t=>[0,1,-1,2,-2,3,-3,4,-4,5,-5].map(o=>T0[(LG?'v,'+(x+w+t)+','+(z+o):'h,'+(x+o)+','+(z+w+t))+','+(e-1)])).find(q=>q&&(REGELN.BKART[q[0]].st==='wand'||'pkdeg'.includes(q[0]))),gm=wv?REGELN.BKART[wv[0]].st==='wand'?bkM(wv):wv[0]==='e'?bkPutz():bkGlas:bkStoffM('wand',v[1]==='t'?'b':'hr'.includes(v[1])?'h':'p'),G=gieb.get(gm)||gieb.set(gm,[]).get(gm);
        for(const sd of gm===bkGlas?[1]:[-1,1]){const f=sd*(gm===bkGlas?0:BKD/2),pt=(u,y)=>LG?[(x+w)*Z+f,y0+y,Y+u*2/N]:[X+u*2/N,y0+y,(z+w)*Z+f],q=[pt(k,n0),pt(k+1,n1),pt(k+1,h1),pt(k,h0)],vor=LG===(sd<0);vor?G.push([q[0],q[1],q[2]],[q[0],q[2],q[3]]):G.push([q[0],q[2],q[1]],[q[0],q[3],q[2]])}}}}
  for(const[m,q]of ober)b.g(m,vierecke(q));if(unter.length)b.g(L.some(q=>'agbwkc'.includes(q[2][1]))?bkMt('decke',()=>tmat('putz','#f3f0e9',2.4,.9)):M.holz,vierecke(unter));if(rand.length)b.g(M.weiss,vierecke(rand));for(const[m,q]of gieb)b.g(m,vierecke(q))}
// Kleines Haus, an dem man einen Hausstil erkennt
const BKPROBE=[];for(let x=0;x<3;x++)for(let z=0;z<2;z++)BKPROBE.push(['b,'+x+','+z+',0','bh0'],['d,'+x+','+z+',1','hz0']);BKPROBE.push(['h,0,2,0','wp0'],['h,1,2,0','ph0'],['h,2,2,0','dh0'],['v,3,0,0','wp0'],['v,3,1,0','ap0'],['h,0,0,0','wp0'],['h,1,0,0','wp0'],['h,2,0,0','wp0'],['v,0,0,0','wp0'],['v,0,1,0','wp0'],['p,0,2,0','sh0'],['p,3,2,0','sh0']);
// Vorschaubild eines einzelnen Bauteils
const bkBilder={};function bkModell(v){if(bkBilder[v])return bkBilder[v];if(v.startsWith('stil-')||v.startsWith('plan-')){const[,n,st]=v.split('-'),b=new Bau(),p=v[0]==='p',P=(p?REGELN.bkPlanTeile(n):BKPROBE).map(([k,a])=>[k,p&&!st?a:REGELN.bkImStil(a,p?st:n)]),T0=Object.fromEntries(P),D={};for(const[k,a]of P){const[o,x,z,e]=REGELN.bkOrt(k);if(o==='d'){(D[e]=D[e]||[]).push([x,z,a]);continue}const y=e*BKG;if(o==='b'){bkQuader(b,bkM(a),Z,.12,Z,(x+.5)*Z,y+.06,(z+.5)*Z);continue}if(o==='t'){const d=REGELN.TREPPE_R[+a[0]%4];b.auf((x+.5)*Z,y+.1,(z+.5)*Z,-Math.atan2(d[1],d[0]));bkTreppe(b,a);b.zu();continue}o==='p'?b.auf(x*Z,y,z*Z):o==='h'?b.auf((x+.5)*Z,y,z*Z):b.auf(x*Z,y,(z+.5)*Z,-PI/2);o==='p'?bkSaeule(b,a):bkWand(b,a,0,0,bkAus(T0,o,x,z,e));b.zu()}for(const e in D)bkDach(b,T0,+e,D[e]);return bkBilder[v]=b.fertig()}const b=new Bau(),A=REGELN.BKART[v[0]];if(A.ort==='hv')bkWand(b,v,0,0,v[0]==='N'?-1:1);else if(A.ort==='p')bkSaeule(b,v);else if(v[0]==='b')b.b(bkM(v),4,.14,4,0,.07);else if(A.ort==='t')bkTreppe(b,v);else if(A.ort==='d'){const L=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++)L.push(bkQuer(v[0])?[j,i,v]:[i,j,v]);bkDach(b,{},0,L)}return bkBilder[v]=b.fertig()}
// Zusammenstellung: ein kleines Haus als Bild für den Einstieg
function bkMusterhaus(){return bkBilder.haus||(bkBilder.haus=(()=>{const b=new Bau(),V0=(v,x,z,q)=>{b.auf(x,0,z,q?-PI/2:0);bkWand(b,v,.1,.1);b.zu()};V0('fz0',1,4);V0('tz0',3,4);V0('wz0',1,0);V0('wz0',3,0);V0('fz0',4,1,1);V0('gh0',4,3,1);V0('wz0',0,1,1);V0('fz0',0,3,1);b.b(bkM('bh0'),4,.12,4,2,.06,2);bkDach(b,{},1,[[0,0,'xz0'],[1,0,'xz0'],[0,1,'xz0'],[1,1,'xz0']]);return b.fertig()})())}

const ZU_WAND=v=>!!v&&'wftgonpdkeuaKNBVQSLROHFEJMDTPCZUiGX'.includes(v[0]);
Object.assign(Welt,{
  // Selbst Gebautes in Blöcken von 8×8 Feldern je Geschoss; nur geänderte Blöcke werden neu gebaut
  bkAbgleich(s){const B=s.bk;if(!this.bkG){if(!B)return false;this.bkG=new T.Group();this.sc.add(this.bkG);this.bkL=new Map();this.bkSicht={e:9,dach:true}}
    const sig=B?B.n+'|'+Object.keys(B.t).length+'|'+B.m.length+'|'+(B.f||[]).length+'|'+(this.bkOhne??'')+'|'+s.start:'';if(sig===this.bkSig&&this.bkAlt===B)return false;this.bkSig=sig;this.bkAlt=B;const F=new Map(),leg=(k,q,sg)=>{let f=F.get(k);if(!f)F.set(k,f={L:[],s:[]});if(q)f.L.push(q);f.s.push(sg)},T0=B?B.t:{};
    for(const k in T0){const[o,x,z,e]=REGELN.bkOrt(k),v=T0[k],q=[o,x,z,e,v],sg=k+v;if(o==='d'){leg('d,'+e,q,sg);continue}if(o==='h'||o==='v'){const i=Math.floor(x/8),j=Math.floor(z/8);leg('w,'+e+','+i+','+j,q,sg);const K=o+','+x+','+z+','+(e+1);if(T0['d,'+x+','+z+','+(e+1)]||T0['d,'+(x-1)+','+z+','+(e+1)]||T0['d,'+x+','+(z-1)+','+(e+1)])leg('d,'+(e+1),null,sg);
        // Nachbarblöcke hängen an den Ecken mit dran
        for(const[a,b]of[[x-1,z],[x+1,z],[x,z-1],[x,z+1],[x-1,z-1],[x+1,z+1],[x-1,z+1],[x+1,z-1]]){const p=Math.floor(a/8),r=Math.floor(b/8);if(p!==i||r!==j)leg('w,'+e+','+p+','+r,null,sg)}continue}
      leg('w,'+e+','+Math.floor(x/8)+','+Math.floor(z/8),q,sg)}
    if(B)for(const q of B.f||[])leg('f,'+q.e+','+Math.floor((q.o==='v'?q.p:q.a)/16)+','+Math.floor((q.o==='v'?q.a:q.p)/16),q,JSON.stringify(q));
    if(B)for(const m of B.m)if(m!==B.m[this.bkOhne??-1])leg('m,'+m.e+','+Math.floor(m.x/16)+','+Math.floor(m.z/16),m,JSON.stringify(m));
    for(const[k,g]of this.bkL)if(!F.has(k)||F.get(k).s.sort().join()!==g.sig){this.bkG.remove(g.o);g.o.traverse(c=>{if(c.isMesh)c.geometry.dispose()});this.bkL.delete(k)}
    for(const[k,f]of F){if(this.bkL.has(k)||!f.L.length)continue;const[art,e]=k.split(','),b=new Bau();let o;
      if(art==='d')bkDach(b,T0,+e,f.L.map(q=>[q[1],q[2],q[4]]));
      if(art==='f')for(const q of f.L)bkFreiBau(b,q,+e*BKG);
      if(art==='m'){o=this.bkMoebelNetz(f.L)}
      if(art==='w')for(const[ort,x,z,,v]of f.L){const y=+e*BKG,W=(...q)=>ZU_WAND(T0[q.join()+','+e]);
        if(ort==='b'){bkQuader(b,bkM(v),Z,+e?.2:.12,Z,(x+.5)*Z,+e?y:y+.06,(z+.5)*Z);if(+e&&v[1]!=='h')bkQuader(b,bkMt('decke',()=>tmat('putz','#f3f0e9',2.4,.9)),Z,.03,Z,(x+.5)*Z,y-.112,(z+.5)*Z)}
        else if(ort==='p'){b.auf(x*Z,y,z*Z);bkSaeule(b,v);b.zu()}
        else if(ort==='t'){const d=REGELN.TREPPE_R[+v[0]%4];b.auf((x+.5)*Z,y+.1,(z+.5)*Z,-Math.atan2(d[1],d[0]));bkTreppe(b,v);b.zu()}
        else if(ort==='h'){const dick=ZU_WAND(v),end=(X,n)=>dick&&!W('h',X===x?x-1:x+1,z)&&(W('v',n,z-1)||W('v',n,z))?.1:0;b.auf((x+.5)*Z,y,z*Z);bkWand(b,v,end(x,x),end(x+1,x+1),bkAus(T0,'h',x,z,+e));b.zu()}
        else{const dick=ZU_WAND(v),end=n=>dick&&(W('h',x-1,n)||W('h',x,n))?.08:0;b.auf(x*Z,y,(z+.5)*Z,-PI/2);bkWand(b,v,end(z),end(z+1),bkAus(T0,'v',x,z,+e));b.zu()}}
      o=o||b.fertig();o.userData.e=+e;o.userData.art=art;this.bkG.add(o);this.bkL.set(k,{o,sig:f.s.sort().join()})}
    this.bkZeigen();this.schatten();return true},
  bkMoebelNetz(L){const g=new T.Group(),K=new Map(),P=new T.Object3D();for(const m of L){const v=moebelModell(m.t,m.v||0,m.f||0);this.bkMoebelOrt(P,m);P.updateMatrix();for(const c of v.children)if(c.isMesh){let k=K.get(c.material);if(!k)K.set(c.material,k={l:[],c});k.l.push([c.geometry,P.matrix.clone()])}}
    for(const[m,k]of K){const o=new T.Mesh(verschmelzen(k.l,m.vertexColors),m);o.castShadow=k.c.castShadow;o.receiveShadow=true;if(k.c.customDepthMaterial)o.customDepthMaterial=k.c.customDepthMaterial;g.add(o)}return g},
  bkMoebelOrt(o,m){const[a,c]=REGELN.masse(m);o.position.set(m.x+a/2,m.e?m.e*BKG+.1:.12,m.z+c/2);o.rotation.set(0,m.r*PI/2+(m.w||0)*PI/180,0)},
  // Beim Bauen: alles über dem gewählten Geschoss ausblenden
  bkZeigen(e,dach){if(e!==undefined)this.bkSicht={e,dach};if(!this.bkG)return;const S0=this.bkSicht;for(const g of this.bkG.children){const u=g.userData;g.visible=u.art==='d'?u.e<=S0.e||(S0.dach&&u.e<=S0.e+1):u.e<=S0.e}this.schatten()},
  ebenenPunkt(nx,ny,y){const r=this.strahl(nx,ny),p=V(0,0,0);return r.intersectPlane(new T.Plane(V(0,1,0),-y),p)&&r.origin.distanceTo(p)<400?p:null},
  // Trifft der Finger etwas Selbstgebautes? Liefert Geschoss, Feld und Entfernung
  bkTreffer(s,nx,ny){if(!s.bk||!this.bkG)return null;const T0=s.bk.t,o=this.strahl(nx,ny).origin.clone();for(let i=12;i>=0;i--){const y=i*BKG/4+.1,e=Math.min(2,Math.floor(y/BKG)),p=this.ebenenPunkt(nx,ny,y);if(!p)continue;const x=Math.floor(p.x/Z),z=Math.floor(p.z/Z),k=x+','+z+',';if(T0['b,'+k+e]||T0['d,'+k+e]||T0['d,'+k+(e+1)]||T0['t,'+k+e]||T0['h,'+k+e]&&p.z-z*Z<.5||T0['v,'+k+e]&&p.x-x*Z<.5)return{e,x,z,p,d:p.distanceTo(o)}}return null},
  // Boden, Decke oder Treppe unter den Füßen
  bkBoden(s,x,z,max){const T0=s.bk.t,X=Math.floor(x/Z),Y=Math.floor(z/Z),k=X+','+Y;let h=-1;for(let e=0;e<3;e++){if(T0['b,'+k+','+e]){const y=e?e*BKG+.1:.12;if(y<=max)h=Math.max(h,y)}if(e<2){const q=REGELN.treppeUnter(T0,X,Y,e);if(q){const[,a,b]=REGELN.bkOrt(q),d=REGELN.TREPPE_R[+T0[q][0]%4],u=klemm(((x-(a+.5)*Z)*d[0]+(z-(b+.5)*Z)*d[1]+1)/4,0,1),y=e*BKG+.1+Math.ceil(u*15)/15*BKG;if(y<=max)h=Math.max(h,y)}}}return h},
  // Stoßen die Füße mit Radius r an Wände, Säulen oder Möbel?
  bkWandDa(s,x,z,h,r,kopf){const T0=s.bk.t,X=Math.floor(x/Z),Y=Math.floor(z/Z),R0=Math.min(r,.17)+BKD/2;
    for(let e=0;e<3;e++){const y=e*BKG;if(y+BKG<h+.35||y>h+kopf)continue;
      for(let i=X-1;i<=X+1;i++)for(let j=Y-1;j<=Y+1;j++)for(const o of['h','v']){const v=T0[o+','+i+','+j+','+e];if(!v)continue;const a=v[0];if(REGELN.BKART[a].nied&&y+1<h+.35)continue;const q=o==='h'?Math.abs(z-j*Z):Math.abs(x-i*Z);if(q>R0)continue;const l=o==='h'?x-i*Z:z-j*Z,tr=REGELN.BKART[a].tor,st=tr?[[0,tr[0]],[tr[1],2]]:[[0,2]];for(const[u,w]of st){const d=Math.max(u-l,l-w,0);if(Math.hypot(d,q)<R0)return true}}
      for(let i=X;i<=X+1;i++)for(let j=Y;j<=Y+1;j++)if(T0['p,'+i+','+j+','+e]&&Math.hypot(x-i*Z,z-j*Z)<.14+r)return true;
      for(const q of s.bk.f||[]){if(q.e!==e)continue;const a=q.o==='v'?z:x,d=Math.abs((q.o==='v'?x:z)-q.p);if(d<Math.min(r,.17)+.05)for(const[u,w]of REGELN.fwStuecke(q))if(Math.hypot(Math.max(u-a,a-w,0),d)<Math.min(r,.17)+.05)return true}}
    const g=Math.min(r,.17);for(const m of s.bk.m){if(Math.abs(m.x-x)>4||Math.abs(m.z-z)>4||REGELN.schicht(m.t))continue;const b=m.e?m.e*BKG+.1:.1;if(Math.abs(h-b)>.7)continue;if(REGELN.imWeg(m,[x-g,z-g,x+g,z+g]))return true}return false}
});
