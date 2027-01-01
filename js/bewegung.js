// Laufen und Fahren: feste Gegenstände und Draufsteigen
/* ---------- Form eines Modells: je 20-cm-Feld, was im Weg steht und worauf man stehen kann ---------- */
const FZ=.2,FH=32,formen=new Map();   // FH Schichten zu 10 cm
const formName=(t,s,v)=>t+(REGELN.BAUTEN[t].kat==='deko'?1:s)+'.'+(v||0);
// Dreieck auf ein Rasterfeld zuschneiden, liefert die Höhen darin
function schnittHoehe(T3,x0,z0){let p=T3;for(const[a,g,k]of[[0,x0,1],[0,x0+FZ,-1],[2,z0,1],[2,z0+FZ,-1]]){const n=[];for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],u=(A[a]-g)*k,v=(B[a]-g)*k;if(u>=0)n.push(A);if((u<0)!==(v<0)){const t=u/(u-v);n.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t])}}if(!(p=n).length)return null}let a=1e9,b=-1e9;for(const q of p){if(q[1]<a)a=q[1];if(q[1]>b)b=q[1]}return[a,b]}
const schichten=(a,b)=>{const u=Math.max(0,Math.floor(a*10+1e-4)),o=Math.min(FH-1,Math.max(u,Math.ceil(b*10-1e-4)-1));return o<u?0:((o-u===31?-1:((1<<(o-u+1))-1))<<u)>>>0};
const formB=b=>formName(b.t,b.s,b.v)+(b.e||b.a||b.n?'.'+(b.e||0)+'.'+(b.n?1:0)+(b.a?JSON.stringify([b.a.n,b.a.m]):''):'');
function formVon(b){const k=formB(b);let F=formen.get(k);if(!F){const[w,d]=REGELN.mass(b.t,0,b.e||0,b.a?b.a.n:0),g=modellB(b);let o=g,weg=[];
  if(b.a){o={children:g.children.slice(),userData:g.userData};const G=gartenBau(b);G.updateMatrixWorld(true);G.traverse(q=>{if(q.isMesh){const h=new T.Mesh(q.geometry.clone().applyMatrix4(q.matrixWorld),q.material);if(q.customDepthMaterial)h.customDepthMaterial=q.customDepthMaterial;weg.push(h.geometry);o.children.unshift(h)}})}
  F=formAus(o,w*Z+1,d*Z+1);for(const q of weg)q.dispose();if(formen.size>260)formen.delete(formen.keys().next().value);formen.set(k,F)}return F}
function formAus(g,w,d){const nx=Math.ceil(w/FZ),nz=Math.ceil(d/FZ),x0=-nx*FZ/2,z0=-nz*FZ/2;
  const F={nx,nz,x0,z0,voll:new Uint32Array(nx*nz),boden:new Float32Array(nx*nz*3).fill(-1),nass:new Float32Array(nx*nz)};const L=g.children,ende=g.userData.dreh?L.length-1:L.length;
  for(let c=0;c<ende;c++){const o=L[c];if(!o.isMesh||o.customDepthMaterial)continue;const P=o.geometry.attributes.position,I=o.geometry.index.array,wasser=o.material===M.wasser;
    for(let i=0;i<I.length;i+=3){const T3=[0,1,2].map(j=>[P.getX(I[i+j]),P.getY(I[i+j]),P.getZ(I[i+j])]),[A,B,C]=T3,u=Math.min(A[1],B[1],C[1]),h=Math.max(A[1],B[1],C[1]);if(u>3.2||h<.03)continue;
      const X0=Math.min(A[0],B[0],C[0]),X1=Math.max(A[0],B[0],C[0]),Z0=Math.min(A[2],B[2],C[2]),Z1=Math.max(A[2],B[2],C[2]),a0=Math.max(0,Math.floor((X0-x0)/FZ)),a1=Math.min(nx-1,Math.floor((X1-x0)/FZ)),b0=Math.max(0,Math.floor((Z0-z0)/FZ)),b1=Math.min(nz-1,Math.floor((Z1-z0)/FZ)),eins=a0===a1&&b0===b1;
      const e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],q=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],ny=e[2]*q[0]-e[0]*q[2],nl=Math.hypot(e[1]*q[2]-e[2]*q[1],ny,e[0]*q[1]-e[1]*q[0]),oben=ny>.6*nl;
      for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){const n=b*nx+a;if(!wasser){const r=eins?[u,h]:schnittHoehe(T3,x0+a*FZ,z0+b*FZ);if(!r)continue;F.voll[n]|=schichten(Math.max(0,r[0]),r[1])}
        if(oben){const x=x0+(a+.5)*FZ-A[0],z=z0+(b+.5)*FZ-A[2],det=e[0]*q[2]-e[2]*q[0],m=(x*q[2]-z*q[0])/det,l=(e[0]*z-e[2]*x)/det;if(m<-1e-6||l<-1e-6||m+l>1+1e-6)continue;const y=A[1]+m*e[1]+l*q[1];if(y>3.2||y<0)continue;if(wasser){F.nass[n]=Math.max(F.nass[n],y);continue}
          for(let j=0;j<3;j++){const w0=F.boden[n*3+j];if(w0<0||Math.abs(w0-y)<.06){F.boden[n*3+j]=Math.max(w0,y);break}}}}}}
  return F}
const KREIS=Array.from({length:8},(_,i)=>[Math.cos(i*PI/4),Math.sin(i*PI/4)]);

Object.assign(Welt,{
  // Was liegt an diesem Punkt? null = tiefes Wasser
  punkt(s,x,z,q){const st=this.steg.position.z;q.F=null;q.y0=0;q.steg=false;if(Math.abs(x-STEGX)<1.4&&z>st&&z<st+12.6){q.grund=.1;q.steg=true;return q}const d=this.sd(x,z);if(d>5.2)return null;q.grund=Math.max(-.5,this.hoehe(d));
    const id=this.bel.get(Math.floor(x/Z)+','+Math.floor(z/Z));if(!id)return q;const b=s.bauten[id];if(!b||['weg','strasse','blumen','palme','baum','laterne'].includes(b.t))return q;const F=formVon(b),[w,t]=REGELN.massB(b),dx=x-(b.x+w/2)*Z,dz=z-(b.z+t/2)*Z,c=Math.cos(b.r*PI/2+(b.dw||0)*PI/180),n=Math.sin(b.r*PI/2+(b.dw||0)*PI/180),i=Math.floor((dx*c-dz*n-F.x0)/FZ),j=Math.floor((dx*n+dz*c-F.z0)/FZ);
    if(i<0||j<0||i>=F.nx||j>=F.nz)return q;q.F=F;q.n=j*F.nx+i;q.t=b.t;q.a=!!b.a;if(REGELN.BAUTEN[b.t].strand)q.y0=this.strandHoehe(b);return q},
  strandHoehe(b){const[w,d]=REGELN.mass(b.t,b.r),e=this.sd((b.x+w/2)*Z,(b.z+d/2)*Z);return e>1.2?this.hoehe(e):0},
  _q:{},_e:{},
  // Kann man hier stehen? fuss = jetzige Höhe, stufe = so hoch kommt man hinauf. Liefert die neue Höhe oder null
  stand(s,x,z,fuss=0,r=.22,stufe=.5,kopf=1.55){const q=this.punkt(s,x,z,this._q);if(!q)return null;let h=q.grund,tief=0;if(s.bk)h=Math.max(h,this.bkBoden(s,x,z,fuss+stufe+.005));if(q.F){const o=fuss+stufe+.005-q.y0;for(let j=0;j<3;j++){const y=q.F.boden[q.n*3+j];if(y>=0&&y<=o)h=Math.max(h,y+q.y0)}const w=q.F.nass[q.n];if(w&&w<=o&&w+q.y0>h-.05&&(q.t==='pool'||q.t==='anlage'||q.a)){h=w+q.y0;tief=q.a&&q.t!=='anlage'?.32:.85}}
    for(let k=-1;k<8;k++){const e=k<0?q:this.punkt(s,x+KREIS[k][0]*r,z+KREIS[k][1]*r,this._e);if(!e||e.steg!==q.steg&&e.grund<-.2)return null;if(e.F){const a=Math.ceil((h+stufe-e.y0)*10-1e-3),b=Math.min(FH,Math.ceil((h+kopf-e.y0)*10));for(let i=Math.max(0,a);i<b;i++)if(e.F.voll[e.n]>>>i&1)return null}}
    if(s.bk&&this.bkWandDa(s,x,z,h,r,kopf))return null;
    const X=Math.floor(x/Z),Y=Math.floor(z/Z);for(const H of[this.hartW,this.hartN])if(H)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=H.get((X+i)+','+(Y+j));if(l)for(const o of l)if(!o.weg&&Math.hypot(x-o[0],z-o[1])<o[2]+r)return null}
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const id=this.bel.get((X+i)+','+(Y+j)),b=id&&s.bauten[id];if(b&&['palme','baum','laterne'].includes(b.t)&&Math.hypot(x-(b.x+.5)*Z,z-(b.z+.5)*Z)<(b.t==='laterne'?.12:.26)+r)return null}
    this._tief=tief;return h},
  // Steine und Bäume der Natur als Kreise merken; große Steine zählen in mehreren Feldern
  hart(l){const H=new Map();for(const o of l){const R0=o[2];for(let i=Math.floor((o[0]-R0)/Z);i<=Math.floor((o[0]+R0)/Z);i++)for(let j=Math.floor((o[1]-R0)/Z);j<=Math.floor((o[1]+R0)/Z);j++){const k=i+','+j;(H.get(k)||H.set(k,[]).get(k)).push(o)}}return H},
  // Wo etwas am Strand steht, verschwinden dort Palmen, Gras und Steine der Natur
  naturFrei(){const N=this._null||(this._null=new T.Matrix4().makeScale(0,0,0));for(const g of this.natL||[])g.l.forEach((q,i)=>{let zu=false;for(const[a,b]of g.gross?[[0,0],[.9,0],[-.9,0],[0,.9],[0,-.9]]:[[0,0]])if(this.bel.has(Math.floor((q[0]+a)/Z)+','+Math.floor((q[2]+b)/Z)))zu=true;if(zu===!!g.zu[i])return;g.zu[i]=zu;if(g.kreis)g.kreis[i].weg=zu;for(const im of g.ims){if(!im.alt)im.alt=im.instanceMatrix.array.slice();if(zu)im.setMatrixAt(i,N);else im.instanceMatrix.array.set(im.alt.subarray(i*16,i*16+16),i*16);im.instanceMatrix.needsUpdate=true}})},
  // Formen nach und nach vorbereiten, damit beim Loslaufen nichts stockt
  formSchritt(s){for(const id in s.bauten){const b=s.bauten[id];if(['weg','strasse','blumen','palme','baum','laterne'].includes(b.t))continue;if(!formen.has(formB(b))){formVon(b);return true}}return false},
  wagenNeu(i){const o=wagen((Math.abs(i|0))%5);o.traverse(q=>{q.castShadow=false});const sch=add(o,new T.PlaneGeometry(2.3,3.3),this.schattenM,.15,.012,0,-PI/2);sch.renderOrder=2;this.sc.add(o);return o},
  untergrund(s,x,z){const id=this.bel.get(Math.floor(x/Z)+','+Math.floor(z/Z)),t=id&&s.bauten[id]&&s.bauten[id].t;return t==='strasse'?'strasse':t==='weg'?'weg':this.sd(x,z)>.6?'sand':'wiese'}
});
