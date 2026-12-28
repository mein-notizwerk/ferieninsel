// Baukasten: selbst gesetzte Wände, Fenster, Türen, Böden, Treppen und Dächer darstellen und begehbar machen
const BKG=REGELN.BKH,BKD=.2;   // Geschosshöhe und Wandstärke in Metern
const bkGlas=new T.MeshStandardMaterial({color:col('#cfe3e6'),transparent:true,opacity:.3,roughness:.06,metalness:.25,side:T.DoubleSide,depthWrite:false});bkGlas.userData.ohne=1;
const bkFarbe=(f,d)=>+f?REGELN.FARBEN[+f][1]:d;
const bkBoeden={k:3,p:4,m:7};
function bkStoffM(gruppe,s,f=0){const c=d=>bkFarbe(f,d);
  if(gruppe==='wand')return s==='h'?tmat('bretter',c('#cfa87c'),1.35,.8):s==='b'?tmat('stroh',c('#d8bf83'),.9,.9):s==='z'?wandMat(c('#c0705a'),4):s==='s'?tmat('pflaster',c('#d6cebd'),1.7,.92):s==='m'?tmat('marmor',c('#f6f3ec'),1.9,.25):tmat('putz',c('#efe4cf'),1.8,.92);
  if(gruppe==='boden')return s==='h'?tmat('altholz',c('#c9ab84'),1.7,.8):s==='s'?tmat('pflaster',c('#ddd5c6'),1.9,.92):+f?tmat({k:'marmor',p:'holz',m:'marmor'}[s],c('#fff'),1.4,.4):bodenMat(bkBoeden[s]);
  if(gruppe==='dach')return s==='h'?tmat('altholz',c('#a5794f'),1.5,.88):s==='t'?tmat('stroh',c('#d9c28f'),1.1,.95):s==='s'?tmat('schiefer',c('#66707a'),2.1,.75):tmat('dachziegel',c('#b9603f'),2.1,.85);
  return s==='e'?(+f?mt(c('#2a3034'),.45,.5):M.eisen):s==='s'?tmat('beton',c('#d6cebe'),1.6,.9):tmat('holz',c('#a87d54'),1.2,.8)}
const bkM=(v)=>bkStoffM(REGELN.BKART[v[0]].st,v[1],v[2]);
// Quader mit scharfen Kanten; die Textur läuft über Nachbarteile hinweg weiter
const _bp=new T.Vector3();function bkQuader(b,m,w,h,d,x,y,z){const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,M0=b.m.clone().multiply(mtx(x,y,z,0,0,0,1,1,1)),quer=Math.abs(b.m.elements[0])<.5;for(let i=0;i<24;i++){_bp.fromBufferAttribute(p,i).applyMatrix4(M0);const oben=Math.abs(n.getY(i))>.5,seite=(Math.abs(n.getX(i))>.5)!==quer;u.setXY(i,oben?_bp.x:seite?_bp.z:_bp.x,oben?_bp.z:_bp.y)}b.g(m,g,x,y,z)}
// Freie Fläche aus Vierecken, je Ecke [x,y,z]; Textur in Metern
function vierecke(L){const P=[],N=[],U=[];for(const q of L){const[a,b,c]=q,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n);if(l<1e-7)continue;n=n.map(k=>k/l);
    // Texturachsen: quer zum Gefälle und das Gefälle hinab
    let u=Math.abs(n[1])>.98?[1,0,0]:[n[2],0,-n[0]];const ul=Math.hypot(...u);u=u.map(k=>k/ul);const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
    for(const p of q){P.push(...p);N.push(...n);U.push(p[0]*u[0]+p[1]*u[1]+p[2]*u[2],p[0]*v[0]+p[1]*v[1]+p[2]*v[2])}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g}
const bkBogenG=(b,h,op)=>{const s=new T.Shape(),r=op/2,y=1.35;s.moveTo(-b/2,0);s.lineTo(-r,0);s.lineTo(-r,y);s.absarc(0,y,r,PI,0,true);s.lineTo(r,0);s.lineTo(b/2,0);s.lineTo(b/2,h);s.lineTo(-b/2,h);s.lineTo(-b/2,0);const g=new T.ExtrudeGeometry(s,{depth:BKD,bevelEnabled:false,curveSegments:14});g.translate(0,0,-BKD/2);return g};
/* Ein Wandstück: Mitte der Kante bei 0, Länge entlang x; l und r = Verlängerung an den Enden für saubere Ecken */
function bkWand(b,v,l=0,r=0){const a=v[0],m=bkM(v),H=BKG,x0=-1-l,x1=1+r,B=x1-x0,mx=(x0+x1)/2,st=(u,o,y0,y1)=>{if(o-u>.005)bkQuader(b,m,o-u,y1-y0,BKD,(u+o)/2,(y0+y1)/2,0)};
  if(a==='w')st(x0,x1,0,H);
  else if(a==='f'){const w=.62,u=.82,o=2.18;st(x0,-w,0,H);st(w,x1,0,H);st(-w,w,0,u);st(-w,w,o,H);for(const k of[-1,1]){b.b(M.weiss,.07,o-u,.13,k*(w-.035),(u+o)/2);b.b(M.weiss,w*2,.07,.13,0,k<0?u+.035:o-.035)}b.b(M.weiss,.045,o-u,.06,0,(u+o)/2);b.b(M.weiss,w*2,.04,.05,0,u+(o-u)*.62);b.g(bkGlas,ebene(w*2-.1,o-u-.1),0,(u+o)/2);b.b(M.weiss,w*2+.16,.05,BKD+.14,0,u-.02)}
  else if(a==='t'){const w=.55,o=2.12;st(x0,-w,0,H);st(w,x1,0,H);st(-w,w,o,H);for(const k of[-1,1])b.b(M.weiss,.06,o,BKD+.05,k*(w-.03),o/2);b.b(M.weiss,w*2,.06,BKD+.05,0,o-.03);b.auf(-w+.07,0,-BKD/2,1.42);const d=tmat('holz','#9b7048',1.1,.75);b.b(d,.96,o-.09,.05,.49,(o-.09)/2+.02);for(const[y,h]of[[.55,.75],[1.42,.8]])b.b(tmat('holz','#85603d',1.1,.75),.7,h,.062,.49,y);for(const k of[-1,1])b.g(M.gold,ball(.03,8,6),.88,1.02,k*.055);b.zu()}
  else if(a==='g'){for(const k of[-1,1])b.b(m,.08,H,.12,k*.96+(k<0?-l:r),H/2);b.b(m,.05,H,.09,0,H/2);b.b(m,B,.1,.12,mx,.05);b.b(m,B,.16,.12,mx,H-.08);b.g(bkGlas,ebene(1.9,H-.26),0,H/2-.03)}
  else if(a==='o'){b.g(m,bkBogenG(2,H,1.4));if(l>.005)st(x0,-1,0,H);if(r>.005)st(1,x1,0,H)}
  else if(a==='n'){st(x0,x1,0,.95);b.b(M.weiss,B+.04,.06,BKD+.08,mx,.98)}
  else if(a==='r'){for(const k of[-1,1])b.b(m,.08,1,.08,k*.95,.5);b.b(m,2,.06,.1,0,1.02);b.b(m,1.9,.04,.05,0,.12);for(let i=1;i<14;i++)b.b(m,.03,.86,.03,-.95+i*1.9/14,.56)}}
function bkSaeule(b,v){const m=bkM(v),H=BKG;if(v[1]==='s'){b.c(m,.13,.15,H-.3,0,H/2,0,18);b.b(m,.38,.15,.38,0,.075);b.b(m,.36,.15,.36,0,H-.075)}else if(v[1]==='e')b.b(m,.13,H,.13,0,H/2);else{b.b(m,.18,H,.18,0,H/2);b.b(m,.26,.12,.26,0,.06)}}
// Treppe über zwei Felder, unten bei 0/0, steigt nach +x
function bkTreppe(b,v){const m=bkM(v),n=15,h=BKG/n,t=4/n;for(let i=0;i<n;i++){b.b(m,t+.03,.06,1.7,-1+(i+.5)*t,(i+1)*h-.03);b.b(m,.03,h,1.66,-1+i*t+.015,(i+.5)*h-.02)}const w=Math.atan2(BKG,4),L=Math.hypot(4,BKG);for(const k of[-1,1])b.b(m,L-.1,.26,.07,1,BKG/2-.12,k*.84,0,0,w)}
/* Dächer: Die Form ergibt sich aus der gemalten Fläche. Höhe = Abstand zum Rand mal Neigung */
const BKNEIG={l:.62,x:.7,q:.7};
function bkDach(b,T0,e,L){const R0=new Map(L.map(([x,z,v])=>[x+','+z,v])),y0=e*BKG,O=.32,da=(x,z,a)=>{const v=R0.get(x+','+z);return!!v&&v[0]===a},ober=new Map(),unter=[],rand=[],gieb=new Map(),halb=new Map(),dach=(m,q)=>(ober.get(m)||ober.set(m,[]).get(m)).push(q);
  const hoehe=(a,cx,cz,i,j)=>{const X=cx*2+i,Y=cz*2+j;/* halbe Felder */const k=a+X+','+Y+(a==='l'?'':','+(a==='x'?cx:cz));let h=halb.get(k);if(h!==undefined)return h;h=99;
    if(a==='x'){let u=cz,o=cz;while(da(cx,u-1,a))u--;while(da(cx,o+1,a))o++;h=Math.min(Y-u*2,o*2+2-Y)}else if(a==='q'){let u=cx,o=cx;while(da(u-1,cz,a))u--;while(da(o+1,cz,a))o++;h=Math.min(X-u*2,o*2+2-X)}
    else for(let r=0;r<=7&&h>90;r++)for(let p=-r-1;p<=r;p++)for(let q=-r-1;q<=r;q++){const c=Math.floor(X/2)+p+(X%2?0:0),d=Math.floor(Y/2)+q;if(da(c,d,a))continue;const ax=Math.max(c*2-X,X-c*2-2,0),az=Math.max(d*2-Y,Y-d*2-2,0);h=Math.min(h,Math.max(ax,az))}
    h=Math.min(h,12);halb.set(k,h);return h};
  for(const[x,z,v]of L){const a=v[0],m=bkM(v),X=x*Z,Y=z*Z;
    if(a==='y'){const n=[!da(x-1,z,a),!da(x+1,z,a),!da(x,z-1,a),!da(x,z+1,a)],x0=X-(n[0]?.22:0),x1=X+Z+(n[1]?.22:0),z0=Y-(n[2]?.22:0),z1=Y+Z+(n[3]?.22:0);b.b(M.weiss,x1-x0,.16,z1-z0,(x0+x1)/2,y0+.08,(z0+z1)/2);b.b(m,x1-x0-.02,.05,z1-z0-.02,(x0+x1)/2,y0+.18,(z0+z1)/2);
      for(const[i,w,d,px,pz]of[[0,.12,z1-z0,x0+.06,(z0+z1)/2],[1,.12,z1-z0,x1-.06,(z0+z1)/2],[2,x1-x0,.12,(x0+x1)/2,z0+.06],[3,x1-x0,.12,(x0+x1)/2,z1-.06]])if(n[i])b.b(M.weiss,w,.2,d,px,y0+.26,pz);continue}
    const s=BKNEIG[a],offen={l:!da(x-1,z,a),r:!da(x+1,z,a),o:!da(x,z-1,a),u:!da(x,z+1,a)};
    // Eckpunkt mit Überstand: an der Traufe tiefer, am Giebel gleich hoch
    const P=(i,j)=>{let h=hoehe(a,x,z,i,j)*s,dx=0,dz=0;const li=i===0&&offen.l,re=i===2&&offen.r,ob=j===0&&offen.o,un=j===2&&offen.u;if(li)dx=-O;if(re)dx=O;if(ob)dz=-O;if(un)dz=O;
      // einspringende Ecke: nur schräg gegenüber ist kein Dach
      if(!dx&&!dz&&i!==1&&j!==1&&a==='l'){const c=x+(i?1:-1),d=z+(j?1:-1);if(!da(c,d,a)&&da(c,z,a)&&da(x,d,a)){dx=(i?1:-1)*O;dz=(j?1:-1)*O}}
      if(a==='l'?(dx||dz):a==='x'?dz:dx)h-=O*s;return[X+i+dx,y0+.1+h,Y+j+dz]};
    const p=[0,1,2].map(i=>[0,1,2].map(j=>P(i,j)));for(let i=0;i<2;i++)for(let j=0;j<2;j++){const A=p[i][j],B=p[i+1][j],C=p[i+1][j+1],D=p[i][j+1],h=(q,w)=>Math.abs(hoehe(a,x,z,...q)-hoehe(a,x,z,...w)),t=h([i,j],[i+1,j+1])>=h([i+1,j],[i,j+1])?[[A,D,C],[A,C,B]]:[[A,D,B],[B,D,C]];for(const q of t){dach(m,q);unter.push([q[0],q[2],q[1]].map(k=>[k[0],k[1]-.12,k[2]]))}}
    const kante=(A,B)=>rand.push([A,[A[0],A[1]-.14,A[2]],B],[B,[A[0],A[1]-.14,A[2]],[B[0],B[1]-.14,B[2]]]);
    for(let k=0;k<2;k++){if(offen.o)kante(p[k+1][0],p[k][0]);if(offen.u)kante(p[k][2],p[k+1][2]);if(offen.l)kante(p[0][k],p[0][k+1]);if(offen.r)kante(p[2][k+1],p[2][k])}
    // Giebelwand bis unter die Schräge
    if(a!=='l')for(const w of[0,1]){const nx=a==='x'?x+(w?1:-1):x,nz=a==='x'?z:z+(w?1:-1),h=k=>a==='x'?hoehe(a,x,z,w*2,k)*s:hoehe(a,x,z,k,w*2)*s,n=k=>da(nx,nz,a)?(a==='x'?hoehe(a,nx,nz,w?0:2,k):hoehe(a,nx,nz,k,w?0:2))*s:0;for(let k=0;k<2;k++){const h0=h(k),h1=h(k+1),n0=n(k),n1=n(k+1);if(h0<=n0+.01&&h1<=n1+.01)continue;const wv=[0,1,-1,2,-2,3,-3,4,-4,5,-5].map(o=>T0[(a==='x'?'v,'+(x+w)+','+(z+o):'h,'+(x+o)+','+(z+w))+','+(e-1)]).find(q=>q&&REGELN.BKART[q[0]].st==='wand'),gm=wv?bkM(wv):bkStoffM('wand',v[1]==='t'?'b':v[1]==='h'?'h':'p'),G=gieb.get(gm)||gieb.set(gm,[]).get(gm);
        for(const sd of[-1,1]){const f=sd*BKD/2,pt=(u,y)=>a==='x'?[(x+w)*Z+f,y0+y,Y+u]:[X+u,y0+y,(z+w)*Z+f],q=[pt(k,n0),pt(k+1,n1),pt(k+1,h1),pt(k,h0)],vor=(a==='x')===(sd<0);vor?G.push([q[0],q[1],q[2]],[q[0],q[2],q[3]]):G.push([q[0],q[2],q[1]],[q[0],q[3],q[2]])}}}}
  for(const[m,q]of ober)b.g(m,vierecke(q));if(unter.length)b.g(M.holz,vierecke(unter));if(rand.length)b.g(M.weiss,vierecke(rand));for(const[m,q]of gieb)b.g(m,vierecke(q))}
// Vorschaubild eines einzelnen Bauteils
const bkBilder={};function bkModell(v){if(bkBilder[v])return bkBilder[v];const b=new Bau(),A=REGELN.BKART[v[0]];if(A.ort==='hv')bkWand(b,v);else if(v[0]==='s')bkSaeule(b,v);else if(v[0]==='b')b.b(bkM(v),4,.14,4,0,.07);else if(A.ort==='t')bkTreppe(b,v);else if(A.ort==='d'){const L=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++)L.push(v[0]==='q'?[j,i,v]:[i,j,v]);bkDach(b,{},0,L)}return bkBilder[v]=b.fertig()}
// Zusammenstellung: ein kleines Haus als Bild für den Einstieg
function bkMusterhaus(){return bkBilder.haus||(bkBilder.haus=(()=>{const b=new Bau(),V0=(v,x,z,q)=>{b.auf(x,0,z,q?-PI/2:0);bkWand(b,v,.1,.1);b.zu()};V0('fz0',1,4);V0('tz0',3,4);V0('wz0',1,0);V0('wz0',3,0);V0('fz0',4,1,1);V0('gh0',4,3,1);V0('wz0',0,1,1);V0('fz0',0,3,1);b.b(bkM('bh0'),4,.12,4,2,.06,2);bkDach(b,{},1,[[0,0,'xz0'],[1,0,'xz0'],[0,1,'xz0'],[1,1,'xz0']]);return b.fertig()})())}

const ZU_WAND=v=>!!v&&'wftgon'.includes(v[0]);
Object.assign(Welt,{
  // Selbst Gebautes in Blöcken von 8×8 Feldern je Geschoss; nur geänderte Blöcke werden neu gebaut
  bkAbgleich(s){const B=s.bk;if(!this.bkG){if(!B)return false;this.bkG=new T.Group();this.sc.add(this.bkG);this.bkL=new Map();this.bkSicht={e:9,dach:true}}
    const sig=B?B.n+'|'+Object.keys(B.t).length+'|'+B.m.length+'|'+s.start:'';if(sig===this.bkSig&&this.bkAlt===B)return false;this.bkSig=sig;this.bkAlt=B;const F=new Map(),leg=(k,q,sg)=>{let f=F.get(k);if(!f)F.set(k,f={L:[],s:[]});if(q)f.L.push(q);f.s.push(sg)},T0=B?B.t:{};
    for(const k in T0){const[o,x,z,e]=REGELN.bkOrt(k),v=T0[k],q=[o,x,z,e,v],sg=k+v;if(o==='d'){leg('d,'+e,q,sg);continue}if(o==='h'||o==='v'){const i=Math.floor(x/8),j=Math.floor(z/8);leg('w,'+e+','+i+','+j,q,sg);const K=o+','+x+','+z+','+(e+1);if(T0['d,'+x+','+z+','+(e+1)]||T0['d,'+(x-1)+','+z+','+(e+1)]||T0['d,'+x+','+(z-1)+','+(e+1)])leg('d,'+(e+1),null,sg);
        // Nachbarblöcke hängen an den Ecken mit dran
        for(const[a,b]of[[x-1,z],[x+1,z],[x,z-1],[x,z+1],[x-1,z-1],[x+1,z+1],[x-1,z+1],[x+1,z-1]]){const p=Math.floor(a/8),r=Math.floor(b/8);if(p!==i||r!==j)leg('w,'+e+','+p+','+r,null,sg)}continue}
      leg('w,'+e+','+Math.floor(x/8)+','+Math.floor(z/8),q,sg)}
    if(B)for(const m of B.m)leg('m,'+m.e+','+Math.floor(m.x/16)+','+Math.floor(m.z/16),m,JSON.stringify(m));
    for(const[k,g]of this.bkL)if(!F.has(k)||F.get(k).s.sort().join()!==g.sig){this.bkG.remove(g.o);g.o.traverse(c=>{if(c.isMesh)c.geometry.dispose()});this.bkL.delete(k)}
    for(const[k,f]of F){if(this.bkL.has(k)||!f.L.length)continue;const[art,e]=k.split(','),b=new Bau();let o;
      if(art==='d')bkDach(b,T0,+e,f.L.map(q=>[q[1],q[2],q[4]]));
      if(art==='m'){o=this.bkMoebelNetz(f.L)}
      if(art==='w')for(const[ort,x,z,,v]of f.L){const y=+e*BKG,W=(...q)=>ZU_WAND(T0[q.join()+','+e]);
        if(ort==='b')bkQuader(b,bkM(v),Z,+e?.2:.12,Z,(x+.5)*Z,+e?y:y+.06,(z+.5)*Z);
        else if(ort==='p'){b.auf(x*Z,y,z*Z);bkSaeule(b,v);b.zu()}
        else if(ort==='t'){const d=REGELN.TREPPE_R[+v[0]];b.auf((x+.5)*Z,y+.1,(z+.5)*Z,-Math.atan2(d[1],d[0]));bkTreppe(b,v);b.zu()}
        else if(ort==='h'){const dick=ZU_WAND(v),end=(X,n)=>dick&&!W('h',X===x?x-1:x+1,z)&&(W('v',n,z-1)||W('v',n,z))?.1:0;b.auf((x+.5)*Z,y,z*Z);bkWand(b,v,end(x,x),end(x+1,x+1));b.zu()}
        else{const dick=ZU_WAND(v),end=n=>dick&&(W('h',x-1,n)||W('h',x,n))?.08:0;b.auf(x*Z,y,(z+.5)*Z,-PI/2);bkWand(b,v,end(z),end(z+1));b.zu()}}
      o=o||b.fertig();o.userData.e=+e;o.userData.art=art;this.bkG.add(o);this.bkL.set(k,{o,sig:f.s.sort().join()})}
    this.bkZeigen();this.schatten();return true},
  bkMoebelNetz(L){const g=new T.Group(),K=new Map(),P=new T.Object3D();for(const m of L){const v=moebelModell(m.t,m.v||0,m.f||0);this.bkMoebelOrt(P,m);P.updateMatrix();for(const c of v.children)if(c.isMesh){let k=K.get(c.material);if(!k)K.set(c.material,k={l:[],c});k.l.push([c.geometry,P.matrix.clone()])}}
    for(const[m,k]of K){const o=new T.Mesh(verschmelzen(k.l,m.vertexColors),m);o.castShadow=k.c.castShadow;o.receiveShadow=true;if(k.c.customDepthMaterial)o.customDepthMaterial=k.c.customDepthMaterial;g.add(o)}return g},
  bkMoebelOrt(o,m){const[a,c]=REGELN.masse(m);o.position.set(m.x+a/2,m.e?m.e*BKG+.1:.12,m.z+c/2);o.rotation.set(0,m.r*PI/2,0)},
  // Beim Bauen: alles über dem gewählten Geschoss ausblenden
  bkZeigen(e,dach){if(e!==undefined)this.bkSicht={e,dach};if(!this.bkG)return;const S0=this.bkSicht;for(const g of this.bkG.children){const u=g.userData;g.visible=u.art==='d'?u.e<=S0.e||(S0.dach&&u.e<=S0.e+1):u.e<=S0.e}this.schatten()},
  ebenenPunkt(nx,ny,y){const r=this.strahl(nx,ny),p=V(0,0,0);return r.intersectPlane(new T.Plane(V(0,1,0),-y),p)&&r.origin.distanceTo(p)<400?p:null},
  // Trifft der Finger etwas Selbstgebautes? Liefert Geschoss, Feld und Entfernung
  bkTreffer(s,nx,ny){if(!s.bk||!this.bkG)return null;const T0=s.bk.t,o=this.strahl(nx,ny).origin.clone();for(let i=12;i>=0;i--){const y=i*BKG/4+.1,e=Math.min(2,Math.floor(y/BKG)),p=this.ebenenPunkt(nx,ny,y);if(!p)continue;const x=Math.floor(p.x/Z),z=Math.floor(p.z/Z),k=x+','+z+',';if(T0['b,'+k+e]||T0['d,'+k+e]||T0['d,'+k+(e+1)]||T0['t,'+k+e]||T0['h,'+k+e]&&p.z-z*Z<.5||T0['v,'+k+e]&&p.x-x*Z<.5)return{e,x,z,p,d:p.distanceTo(o)}}return null},
  // Boden, Decke oder Treppe unter den Füßen
  bkBoden(s,x,z,max){const T0=s.bk.t,X=Math.floor(x/Z),Y=Math.floor(z/Z),k=X+','+Y;let h=-1;for(let e=0;e<3;e++){if(T0['b,'+k+','+e]){const y=e?e*BKG+.1:.12;if(y<=max)h=Math.max(h,y)}if(e<2){const q=REGELN.treppeUnter(T0,X,Y,e);if(q){const[,a,b]=REGELN.bkOrt(q),d=REGELN.TREPPE_R[+T0[q][0]],u=klemm(((x-(a+.5)*Z)*d[0]+(z-(b+.5)*Z)*d[1]+1)/4,0,1),y=e*BKG+.1+Math.ceil(u*15)/15*BKG;if(y<=max)h=Math.max(h,y)}}}return h},
  // Stoßen die Füße mit Radius r an Wände, Säulen oder Möbel?
  bkWandDa(s,x,z,h,r,kopf){const T0=s.bk.t,X=Math.floor(x/Z),Y=Math.floor(z/Z),R0=Math.min(r,.17)+BKD/2;
    for(let e=0;e<3;e++){const y=e*BKG;if(y+BKG<h+.35||y>h+kopf)continue;
      for(let i=X-1;i<=X+1;i++)for(let j=Y-1;j<=Y+1;j++)for(const o of['h','v']){const v=T0[o+','+i+','+j+','+e];if(!v)continue;const a=v[0];if((a==='n'||a==='r')&&y+1<h+.35)continue;const q=o==='h'?Math.abs(z-j*Z):Math.abs(x-i*Z);if(q>R0)continue;const l=o==='h'?x-i*Z:z-j*Z,st=a==='t'?[[0,.45],[1.55,2]]:a==='o'?[[0,.3],[1.7,2]]:[[0,2]];for(const[u,w]of st){const d=Math.max(u-l,l-w,0);if(Math.hypot(d,q)<R0)return true}}
      for(let i=X;i<=X+1;i++)for(let j=Y;j<=Y+1;j++)if(T0['p,'+i+','+j+','+e]&&Math.hypot(x-i*Z,z-j*Z)<.14+r)return true}
    const g=Math.min(r,.17);for(const m of s.bk.m){if(Math.abs(m.x-x)>4||Math.abs(m.z-z)>4||REGELN.schicht(m.t))continue;const b=m.e?m.e*BKG+.1:.1;if(Math.abs(h-b)>.7)continue;const F=REGELN.fuss(m);if(x>F[0]-g&&x<F[2]+g&&z>F[1]-g&&z<F[3]+g)return true}return false}
});
