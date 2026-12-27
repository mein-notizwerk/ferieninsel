// Kamera-Optik nach dem Zeichnen: Umgebungsverdeckung (AO), Tiefenunschärfe wie bei einer echten Linse, Lichtschein, Filmkorn
// stufe 3 = alles, 2 = ohne Tiefenunschärfe, 1 = nur AO, 0 = direkt auf den Schirm. Sinkt von selbst, wenn das Gerät nicht mitkommt.
const Optik={stufe:3,w:0,h:0,
 bereit(R){if(this.R)return;this.R=R;if(!R.capabilities.isWebGL2){this.stufe=0;return}
  this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new T.Scene();this.netz=new T.Mesh(new T.PlaneGeometry(2,2));this.netz.frustumCulled=false;this.sc.add(this.netz);
  const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',kopf='precision highp float;varying vec2 u;uniform vec2 px;uniform float na,fe;float lin(float d){return na*fe/(fe-d*(fe-na));}float ig(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}\n';
  const M=(uni,fs)=>new T.ShaderMaterial({uniforms:Object.assign({px:{value:new T.Vector2()},na:{value:.1},fe:{value:1000}},uni),vertexShader:vs,fragmentShader:kopf+fs,depthTest:false,depthWrite:false});
  // AO in halber Auflösung, Normale aus der Tiefe
  this.mAO=M({tT:{value:null},ta:{value:new T.Vector2()},ra:{value:1},st:{value:1}},`uniform sampler2D tT;uniform vec2 ta;uniform float ra,st;vec3 P(vec2 q){float z=lin(texture2D(tT,q).r);return vec3((q*2.-1.)*ta*z,-z);}
void main(){float d0=texture2D(tT,u).r;vec3 p=P(u);float z=-p.z;if(d0>.99999||z>500.){gl_FragColor=vec4(1.,1.,1.,1.);return;}
 vec3 l=p-P(u-vec2(px.x,0.)),r=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(0.,px.y)),o=P(u+vec2(0.,px.y))-p;vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(o.z)?b:o));
 float R=ra*(1.+z*.012),sr=min(R/(z*ta.y*2.),.12),s=0.,t0=ig()*6.2831853;vec2 as=vec2(px.x/px.y,1.);
 for(int i=0;i<12;i++){float a=(float(i)+.5)/12.,t=t0+float(i)*2.399963;vec2 q=u+vec2(cos(t),sin(t))*as*sr*a;vec3 v=P(q)-p;float vv=dot(v,v),vn=dot(v,n)-.012-z*.0012;float f=max(R*R-vv,0.)/(R*R);s+=f*f*f*max(vn/(sqrt(vv)+.02),0.);}
 float ao=clamp(1.-s/12.*st*3.4,0.,1.);float zk=clamp(z/500.,0.,1.);gl_FragColor=vec4(ao,floor(zk*255.)/255.,fract(zk*255.),1.);}`);
  this.mW=M({tA:{value:null},ri:{value:new T.Vector2()}},`uniform sampler2D tA;uniform vec2 ri;float Z(vec4 c){return c.g+c.b/255.;}void main(){vec4 c=texture2D(tA,u);float z=Z(c),s=c.r*1.5,g=1.5;for(int i=1;i<=3;i++)for(int k=0;k<2;k++){vec4 q=texture2D(tA,u+ri*px*(k==0?float(i):-float(i)));float w=exp(-float(i*i)*.14)*exp(-abs(Z(q)-z)/(z*.02+.0004));s+=q.r*w;g+=w;}gl_FragColor=vec4(s/g,c.gba);}`);
  // Zerstreuungskreis nach Linsenformel: |z-f|/z
  const coc='uniform float fo,bl;float C(float z){float c=z<fo?min((fo-z)/z*.22,.8):(z-fo)/z;return clamp((c-.3)*bl,0.,1.);}\n';
  this.mU=M({tB:{value:null},tT:{value:null},fo:{value:10},bl:{value:1},rm:{value:9}},coc+`uniform sampler2D tB,tT;uniform float rm;void main(){float z=lin(texture2D(tT,u).r),c0=C(z)*rm;vec3 s=texture2D(tB,u).rgb;s*=s;float g=1.,cs=c0,r=.7,t=ig()*6.2831853;
 for(int i=0;i<34;i++){t+=2.399963;r+=rm*.0295*(1.+.0*float(i));vec2 q=u+vec2(cos(t),sin(t))*px*r;vec3 k=texture2D(tB,q).rgb;k*=k;float zz=lin(texture2D(tT,q).r),c=C(zz)*rm;if(zz>z)c=min(c,c0*2.);float m=smoothstep(r-.7,r+.7,c);s+=mix(s/g,k,m);cs+=mix(cs/g,c,m);g+=1.;}
 gl_FragColor=vec4(sqrt(s/g),clamp(cs/g/rm,0.,1.));}`);
  this.mG=M({tB:{value:null},ri:{value:new T.Vector2()},an:{value:0}},`uniform sampler2D tB;uniform vec2 ri;uniform float an;vec3 k(vec2 q){vec3 c=texture2D(tB,q).rgb;if(an>.5){c*=c;float l=max(c.r,max(c.g,c.b));c*=smoothstep(.72,1.,l);}return c;}void main(){vec3 s=k(u)*.2;for(int i=1;i<=5;i++){float w=.16*exp(-float(i*i)*.09);s+=(k(u+ri*px*float(i)*1.6)+k(u-ri*px*float(i)*1.6))*w;}gl_FragColor=vec4(s,1.);}`);
  this.mE=M({tB:{value:null},tA:{value:null},tU:{value:null},tG:{value:null},uf:{value:0},gl:{value:0},ze:{value:0}},`uniform sampler2D tB,tA,tU,tG;uniform float uf,gl,ze;void main(){vec3 c=texture2D(tB,u).rgb;c*=c;float ao=texture2D(tA,u).r;if(uf>.5){vec4 q=texture2D(tU,u);c=mix(c,q.rgb*q.rgb,smoothstep(.06,.3,q.a));}
 float l=dot(c,vec3(.3,.6,.1));float a=mix(ao,1.,smoothstep(.55,1.,l)*.55);c*=mix(vec3(1.),vec3(a,a,a)+(1.-a)*c*.35,.92);if(gl>.5)c+=texture2D(tG,u).rgb*.16;
 vec2 v=u-.5;c*=1.-dot(v,v)*.34;c=sqrt(max(c,0.));c+=(fract(sin(dot(gl_FragCoord.xy+ze,vec2(12.9898,78.233)))*43758.5)-.5)*.012;gl_FragColor=vec4(c,1.);}`);
 },
 groesse(w,h){if(w===this.w&&h===this.h)return;this.w=w;this.h=h;for(const k of['zB','zA','zA2','zU','zG','zG2'])if(this[k]){this[k].dispose();if(this[k].depthTexture)this[k].depthTexture.dispose()}
  const o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,depthBuffer:false,stencilBuffer:false},n=(a,b)=>new T.WebGLRenderTarget(Math.max(1,a),Math.max(1,b),o),hw=w>>1,hh=h>>1;
  const B=this.zB=new T.WebGLMultisampleRenderTarget(w,h,{...o,depthBuffer:true});B.samples=4;B.texture.encoding=T.sRGBEncoding;B.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);B.depthTexture.format=T.DepthFormat;
  this.zA=n(hw,hh);this.zA2=n(hw,hh);this.zU=n(hw,hh);this.zG=n(w>>3,h>>3);this.zG2=n(w>>3,h>>3)},
 lauf(m,ziel,f){for(const k in f)if(m.uniforms[k].value&&m.uniforms[k].value.isVector2)m.uniforms[k].value.set(...f[k]);else m.uniforms[k].value=f[k];this.netz.material=m;this.R.setRenderTarget(ziel);this.R.render(this.sc,this.cam)},
 // fokus in Metern, blende = Stärke der Unschärfe (0 = alles scharf), ao = Radius in Metern
 malen(R,sc,cam,{fokus=10,blende=0,ao=.9,nutz=1}={}){this.bereit(R);NUTZ.nutz.value=nutz;if(!this.stufe){R.setRenderTarget(null);R.render(sc,cam);return}
  const v=R.getDrawingBufferSize(this._v||(this._v=new T.Vector2()));this.groesse(v.x,v.y);const w=v.x,h=v.y,na=cam.near,fe=cam.far,ta=Math.tan(cam.fov*PI/360),B=this.zB;
  R.setRenderTarget(B);R.clear();R.render(sc,cam);const au=R.shadowMap.needsUpdate,ac=R.autoClear;R.autoClear=false;const hp=[1/(w>>1),1/(h>>1)],gp=[1/(w>>3),1/(h>>3)];
  this.lauf(this.mAO,this.zA,{tT:B.depthTexture,px:hp,na,fe,ta:[ta*cam.aspect,ta],ra:ao});this.lauf(this.mW,this.zA2,{tA:this.zA.texture,px:hp,ri:[1,0]});this.lauf(this.mW,this.zA,{tA:this.zA2.texture,px:hp,ri:[0,1]});
  const uf=this.stufe>2&&blende>.01,gl=this.stufe>1;if(uf)this.lauf(this.mU,this.zU,{tB:B.texture,tT:B.depthTexture,px:hp,na,fe,fo:fokus,bl:blende,rm:Math.max(4,h*.0068)});
  if(gl){this.lauf(this.mG,this.zG,{tB:B.texture,px:gp,ri:[1,0],an:1});this.lauf(this.mG,this.zG2,{tB:this.zG.texture,px:gp,ri:[0,1],an:0})}
  this.lauf(this.mE,null,{tB:B.texture,tA:this.zA.texture,tU:this.zU.texture,tG:this.zG2.texture,uf:uf?1:0,gl:gl?1:0,ze:performance.now()%97});R.autoClear=ac;R.shadowMap.needsUpdate=au}
};
