// Fotorealistische Grundlagen: Foto-Texturen laden, Relief und Gebrauchsspuren im Shader, weiche Schatten, fotografierter Himmel
// Texturen und Himmel: Poly Haven (CC0), umgerechnet mit ../texturen-backen.swift
const FOTOS=['putz','bretter','holz','altholz','dachziegel','schiefer','stroh','ziegelwand','beton','rinde','palmrinde','gras','gras2','sand','pflaster','asphalt','erde','stoff','fein','marmor','fels'];
// Fortschritt des Vorladens: LADEN.n von LADEN.von Dateien da, LADEN.fehlt = nicht bekommen
const LADEN={n:0,von:0,fehlt:0,auf:null};
// Bis zu drei Versuche je Datei, damit ein kurzer Funkaussetzer nichts kaputt macht
function holen(f){LADEN.von++;const los=v=>new Promise((ok,nein)=>{const z=setTimeout(nein,60000);f().then(q=>{clearTimeout(z);ok(q)},e=>{clearTimeout(z);nein(e)})}).catch(()=>v>2?Promise.reject():new Promise(r=>setTimeout(r,700*v)).then(()=>los(v+1)));return los(1).catch(()=>{LADEN.fehlt++}).then(()=>{LADEN.n++;if(LADEN.auf)LADEN.auf()})}
const TX={},TN={},HDRI={tex:null,horizont:null,dreh:0},OFFEN=[];
// Sofort nutzbare Texturen, deren Bild nachgeladen wird; das Spiel startet erst, wenn alle da sind
function fotoTex(url,srgb,ersatz){const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle=ersatz;x.fillRect(0,0,4,4);const t=new THREE.Texture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;
  OFFEN.push(holen(()=>new Promise((ok,nein)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>{t.image=i;t.needsUpdate=true;ok()});i.onerror=nein;i.src=url})));return t}
for(const n of FOTOS){TX[n]=fotoTex('tex/'+n+'.jpg',true,'#b5aa9a');TN[n]=fotoTex('tex/'+n+'-n.jpg',false,'rgb(128,128,205)')}
// Radiance-HDR lesen (RLE), als Halbfloat ablegen; dabei Sonnenstand und Horizontfarbe messen
OFFEN.push(holen(()=>fetch('tex/himmel.hdr').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(ab=>{const b=new Uint8Array(ab);let p=0,z='',W=0,H=0;for(;;){z='';while(b[p]!==10)z+=String.fromCharCode(b[p++]);p++;const m=z.match(/-Y (\d+) \+X (\d+)/);if(m){H=+m[1];W=+m[2];break}}
  const D=new Uint16Array(W*H*4),zeile=new Uint8Array(W*4),h=THREE.DataUtils.toHalfFloat,eins=h(1);let hell=0,sx=0,sy=0;const ho=[0,0,0];let hn=0;
  for(let y=0;y<H;y++){p+=4;for(let k=0;k<4;k++)for(let x=0;x<W;){let n=b[p++];if(n>128){n-=128;const v=b[p++];while(n--)zeile[k*W+x++]=v}else while(n--)zeile[k*W+x++]=b[p++]}
    for(let x=0;x<W;x++){const f=Math.pow(2,zeile[3*W+x]-136),i=((H-1-y)*W+x)*4,r=zeile[x]*f,g=zeile[W+x]*f,a=zeile[2*W+x]*f,l=r+g+a;if(l>hell){hell=l;sx=x;sy=y}D[i]=h(Math.min(r,40));D[i+1]=h(Math.min(g,40));D[i+2]=h(Math.min(a,40));D[i+3]=eins;if(y>H*.47&&y<H*.49){ho[0]+=r;ho[1]+=g;ho[2]+=a;hn++}}}
  const t=new THREE.DataTexture(D,W,H,THREE.RGBAFormat,THREE.HalfFloatType);t.wrapS=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;HDRI.tex=t;HDRI.horizont=ho.map(v=>v/hn);HDRI.sonne=[(sx+.5)/W,(1-(sy+.5)/H-.5)*Math.PI]})));
const BEREIT=Promise.all(OFFEN);
// Kachelbares Rauschbild: vier unabhängige Kanäle, ersetzt teures Rechnen im Shader
const RAUSCHBILD=(()=>{const W=256,d=new Uint8Array(W*W*4);for(let k=0;k<4;k++){const f=new Float32Array(W*W);let amp=.5;for(let o=0;o<5;o++){const n=4<<o,g=new Float32Array(n*n);let s=k*7919+o*131+17;for(let i=0;i<n*n;i++){s=(s*16807)%2147483647;g[i]=s/2147483647}for(let y=0;y<W;y++)for(let x=0;x<W;x++){const X=x/W*n,Y=y/W*n,a=X|0,b=Y|0;let u=X-a,v=Y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const a1=(a+1)%n,b1=(b+1)%n;f[y*W+x]+=amp*((g[b*n+a]*(1-u)+g[b*n+a1]*u)*(1-v)+(g[b1*n+a]*(1-u)+g[b1*n+a1]*u)*v)}amp*=.55}
  let mi=9,ma=-9;for(const v of f){mi=Math.min(mi,v);ma=Math.max(ma,v)}for(let i=0;i<W*W;i++)d[i*4+k]=(f[i]-mi)/(ma-mi)*255}
  const t=new THREE.DataTexture(d,W,W,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
// nutz: wie stark Gebrauchsspuren wirken (draußen 1, in Zimmern wenig)
const NUTZ={nutz:{value:1},tR:{value:RAUSCHBILD},nass:{value:0}};
const GEB_VS='varying vec3 vW;varying vec3 vO;varying vec3 vON;';
const GEB_VM='#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vO=position;vON=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvW=(modelMatrix*q).xyz;}';
const GEB_FS=`varying vec3 vW;varying vec3 vO;varying vec3 vON;uniform float nutz,nass;uniform sampler2D tR;float gRau=1.;float gW=0.;
vec3 gebraucht(vec3 c,float st){vec3 n=normalize(vON);float w=1.-smoothstep(.35,.8,abs(n.y));vec2 e=abs(n.y)>.6?vW.xz:vec2(vW.x+vW.z,vW.y);
 vec4 gr=texture2D(tR,e*.045),fe=texture2D(tR,e*.55+.37);float lauf=texture2D(tR,vec2(e.x*.42,e.y*.022)).b;
 float fl=smoothstep(.45,.85,gr.r*.7+fe.g*.3);
 c*=1.-st*nutz*(.26*w*smoothstep(.52,.9,lauf*.75+fe.r*.25)+.2*fl);
 c*=1.+st*nutz*.09*(gr.a-.5);
 float sp=w*smoothstep(.85,.0,vW.y+(fe.b-.5)*.7)*step(-.4,vW.y);c=mix(c,c*vec3(.56,.5,.41),sp*.6*nutz*st);
 float mo=smoothstep(.62,.9,gr.b)*smoothstep(.35,.7,fe.a)*(1.-.4*w);c=mix(c,c*vec3(.74,.8,.6),mo*.45*nutz*st);
 gRau=mix(1.,.82+.4*fl+.15*fe.r,nutz);gW=nass*(1.-.6*w)*smoothstep(.25,.6,gr.g+.25);gRau*=1.-.62*gW;return c*(1.-.36*gW);}
// Relief aus beliebigen Koordinaten, ohne Tangenten
vec3 relief(vec3 p,vec3 n,vec2 u,vec2 d){vec3 a=dFdx(p),b=dFdy(p);vec2 s=dFdx(u),t=dFdy(u);vec3 q1=cross(b,n),q0=cross(n,a);vec3 X=q1*s.x+q0*t.x,Y=q1*s.y+q0*t.y;float m=max(dot(X,X),dot(Y,Y));return m<1e-12?n:normalize(n+(X*d.x+Y*d.y)*inversesqrt(m));}
`;
// Foto-Material: Farbe + gepacktes Relief/Rauheit; "mass" = Kacheln je Meter
function fotoShader(s){s.uniforms.mass=this.userData.mass;Object.assign(s.uniforms,NUTZ);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 mass;'+GEB_VS).replace('#include <uv_vertex>','vUv=uv*mass;').replace('#include <project_vertex>',GEB_VM);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GEB_FS).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=gebraucht(diffuseColor.rgb,1.);')
    .replace('#include <roughnessmap_fragment>','vec4 rel=texture2D(normalMap,vUv);float roughnessFactor=clamp(roughness*(.45+.75*rel.b)*gRau,.05,1.);')
    .replace('#include <normal_fragment_maps>','{vec3 mapN=vec3((rel.xy*2.-1.)*normalScale,1.);normal=perturbNormal2Arb(-vViewPosition,normal,normalize(mapN),faceDirection);}')}
// Lack, Metall, Stoff: einfarbig, aber mit feinem Fotorelief aus Objektkoordinaten
function flachShader(s){const u=this.userData;Object.assign(s.uniforms,NUTZ,{tD:{value:u.stoff?TN.stoff:TN.fein},tF:{value:u.stoff?TX.stoff:TX.fein},dk:{value:u.stoff?3.2:u.metall?1.1:.9},ds:{value:u.sauber?.05:u.stoff?.6:u.metall?.05:.22},dn:{value:u.sauber?0:u.stoff?.35:1}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+GEB_VS).replace('#include <project_vertex>',GEB_VM);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tD,tF;uniform float dk,ds,dn;'+GEB_FS)
    .replace('#include <color_fragment>','#include <color_fragment>\nvec3 aN=abs(vON);vec2 dU=(aN.y>aN.x&&aN.y>aN.z?vO.xz:aN.x>aN.z?vO.zy:vO.xy)*dk;float dF=texture2D(tF,dU).g;diffuseColor.rgb*=mix(1.,.55+.72*dF,.55*max(dn,.3));diffuseColor.rgb=gebraucht(diffuseColor.rgb,dn);')
    .replace('#include <roughnessmap_fragment>','vec4 rel=texture2D(tD,dU);float roughnessFactor=clamp(roughness*(.7+.42*rel.b)*gRau,.05,1.);')
    .replace('#include <normal_fragment_maps>','normal=relief(-vViewPosition,normal,dU,(rel.xy*2.-1.)*ds);')}
/* ---------- Weiche Schatten: Halbschatten wächst mit dem Abstand zum Schattenwerfer ---------- */
(()=>{const C=THREE.ShaderChunk,a='bool frustumTest = all( frustumTestVec );';if(!C.shadowmap_pars_fragment.includes(a))return;
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace('float getShadow( sampler2D shadowMap,',`
 float weich(sampler2D sm,vec2 gr,float rad,vec3 c,vec2 nei){float px=1./gr.x,ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853;
  float su=clamp(rad*.045,px*1.5,px*14.),zb=0.,nb=0.;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.),t=float(i)*2.399963+ig;vec2 o=vec2(cos(t),sin(t))*r*su;float d=unpackRGBAToDepth(texture2D(sm,c.xy+o));if(d<c.z+dot(o,nei)){zb+=d;nb+=1.;}}
  if(nb<.5)return 1.;float hw=clamp((c.z-zb/nb)*rad,px*1.1,px*16.),s=0.;for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.),t=float(i)*2.399963+ig;vec2 o=vec2(cos(t),sin(t))*r*hw;s+=step(c.z+dot(o,nei),unpackRGBAToDepth(texture2D(sm,c.xy+o)));}
  return s/14.;}
 float getShadow( sampler2D shadowMap,`).replace(a,a+`
  vec3 sdx=dFdx(shadowCoord.xyz),sdy=dFdy(shadowCoord.xyz);float sde=sdx.x*sdy.y-sdx.y*sdy.x;vec2 nei=abs(sde)<1e-14?vec2(0.):clamp(vec2(sdy.y*sdx.z-sdx.y*sdy.z,sdx.x*sdy.z-sdy.x*sdx.z)/sde,-1.2,1.2);
  if(frustumTest)return weich(shadowMap,shadowMapSize,shadowRadius,shadowCoord.xyz,nei);`)})();
