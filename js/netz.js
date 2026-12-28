// Verbindung zwischen zwei Geräten. Transport austauschbar: lokal (zwei Tabs) oder Supabase Realtime.
// Inhalte sind mit einem Schlüssel aus dem Insel-Code verschlüsselt, der Server sieht nur Zufallsdaten.
class TransportLokal{constructor(k,an,st){this.k=new BroadcastChannel('ferieninsel-'+k);this.k.onmessage=e=>an(e.data);setTimeout(()=>st(true),0)}sende(m){this.k.postMessage(m)}zu(){this.k.close()}}
class TransportSupabase{
  constructor(code,an,st){this.an=an;this.st=st;this.nr=1;this.aus=false;this.start(code)}
  async start(code){const e=new TextEncoder(),h=x=>crypto.subtle.digest('SHA-256',e.encode(x));const kanal=[...new Uint8Array(await h('kanal:'+code))].slice(0,16).map(b=>b.toString(16).padStart(2,'0')).join('');this.key=await crypto.subtle.importKey('raw',await h('inhalt:'+code),'AES-GCM',false,['encrypt','decrypt']);this.topic='realtime:insel-'+kanal;this.verbinde()}
  verbinde(){if(this.aus||(this.ws&&this.ws.readyState<2))return;const c=window.INSEL_NETZ;let ws;try{ws=this.ws=new WebSocket(c.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(c.key)+'&vsn=1.0.0')}catch(e){return this.spaeter()}
    const roh=(topic,event,payload)=>ws.readyState===1&&ws.send(JSON.stringify({topic,event,payload,ref:String(this.nr++),join_ref:'1'}));this.roh=roh;
    ws.onopen=()=>{roh(this.topic,'phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}});clearInterval(this.hb);this.hb=setInterval(()=>roh('phoenix','heartbeat',{}),25000)};
    ws.onmessage=async e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(m.topic!==this.topic)return;if(m.event==='phx_reply'&&m.payload&&!this.drin){if(m.payload.status==='ok'){this.drin=true;this.versuch=0;this.st(true)}else{this.st(false,'abgelehnt');ws.close()}}else if(m.event==='broadcast'&&m.payload&&m.payload.payload){try{const d=Uint8Array.from(atob(m.payload.payload.d),c=>c.charCodeAt(0));const t=await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},this.key,d.slice(12));this.an(JSON.parse(new TextDecoder().decode(t)))}catch(_){}}else if(m.event==='phx_error'||m.event==='phx_close')ws.close()};
    ws.onclose=()=>{clearInterval(this.hb);if(ws!==this.ws)return;this.drin=false;this.st(false);this.spaeter()}}
  spaeter(){if(this.aus)return;clearTimeout(this.tm);this.versuch=(this.versuch||0)+1;this.tm=setTimeout(()=>this.verbinde(),Math.min(15000,800*this.versuch))}
  wach(){clearTimeout(this.tm);this.verbinde()}
  async sende(m){if(!this.drin)return;const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,new TextEncoder().encode(JSON.stringify(m))));const d=new Uint8Array(12+c.length);d.set(iv);d.set(c,12);let s='';for(let i=0;i<d.length;i+=8192)s+=String.fromCharCode(...d.subarray(i,i+8192));this.roh(this.topic,'broadcast',{type:'broadcast',event:'m',payload:{d:btoa(s)}})}
  zu(){this.aus=true;clearTimeout(this.tm);clearInterval(this.hb);if(this.ws)this.ws.close()}
}
// Ein Gerät (kleinste Kennung) ordnet alle Aktionen; das andere schickt Wünsche dorthin.
class Netz{
  constructor(o){Object.assign(this,o);this.id=Math.random().toString(36).slice(2,10).padEnd(8,'0');this.p=null;this.offen=new Map();this.fertig=new Set();this.versatz=0;this.nr=0;this.online=false;
    const an=m=>{try{this.empfang(m)}catch(e){console.error(e)}},st=(ok,g)=>{this.online=ok;if(ok)this.hallo();this.aufStatus(ok,g)};this.t=this.lokal?new TransportLokal(this.code,an,st):new TransportSupabase(this.code,an,st);this.tk=setInterval(()=>this.takt(),2500)}
  get chef(){return !this.p||this.id<this.p.id}
  jetzt(){return Date.now()+(this.chef?0:this.versatz)}
  sende(a,d){if(this.online)this.t.sende({von:this.id,a,...d})}
  hallo(antwort){const s=this.stand();this.sende('hallo',{rev:s?s.rev:-1,um:s?s.umsatz:-1,figur:this.figur,name:this.name,uhr:Date.now(),antwort:!!antwort})}
  takt(){this.hallo(true);if(this.p&&Date.now()-this.p.zuletzt>9000)this.verloren();for(const[k,q]of this.offen)if(Date.now()-q.seit>3500){if(q.n++>3){this.offen.delete(k);q.fertig({ok:false,fehler:'Keine Verbindung zur anderen Person'})}else{q.seit=Date.now();if(this.chef){this.offen.delete(k);q.fertig(this.fuehre(q.akt,k,true))}else this.sende('akt',{k,akt:q.akt})}}}
  verloren(){this.p=null;this.aufPartner(null)}
  fuehre(akt,k,selbst){if(k&&this.fertig.has(k))return{ok:true,doppelt:true};const s=this.stand(),now=Math.max(Date.now(),s.zeit),e=REGELN.apply(s,akt,now);if(e.ok){if(k){this.fertig.add(k);if(this.fertig.size>400)this.fertig.delete(this.fertig.values().next().value)}this.sende('neu',{akt,now,rev:s.rev,k,uhr:Date.now()});this.geaendert(e,selbst)}return e}
  tue(akt){if(this.chef)return Promise.resolve(this.fuehre(akt,null,true));return new Promise(f=>{const k=this.id+'-'+this.nr++;this.offen.set(k,{akt,seit:Date.now(),n:0,fertig:f});this.sende('akt',{k,akt})})}
  ende(k,e){const q=this.offen.get(k);if(q){this.offen.delete(k);q.fertig(e);return true}return false}
  besser(r,u){const s=this.stand();return !s||u>s.umsatz||(u===s.umsatz&&r>s.rev)}
  empfang(m){if(!m||typeof m.von!=='string'||m.von===this.id)return;
    if(this.p&&m.von!==this.p.id){if(m.a==='hallo'&&Date.now()-this.p.zuletzt>5000)this.verloren();else return}
    if(!this.p){if(m.a==='tschuess')return;const war=this.chef;this.p={id:m.von,zuletzt:Date.now(),name:'Mitspieler',figur:null};this.synchron=false;this.hallo(true);this.aufPartner(this.p)}
    const p=this.p,s=this.stand();p.zuletzt=Date.now();
    switch(m.a){
    case'hallo':{const f=JSON.stringify(m.figur);p.name=String(m.name||'Mitspieler').replace(/[<>&"]/g,'').slice(0,16);if(f!==p.fs&&m.figur&&typeof m.figur==='object'){p.fs=f;p.figur=m.figur;this.aufPartner(p)}if(Number.isFinite(m.uhr)&&!this.chef)this.versatz=m.uhr-Date.now();if(!m.antwort)this.hallo(true);
      if(!this.synchron){if(this.besser(m.rev,m.um)){if(m.rev>=0)this.sende('gib',{})}else if(s&&(m.rev!==s.rev||m.um!==s.umsatz))this.sende('stand',{s,uhr:Date.now()});if(s&&m.rev===s.rev&&m.um===s.umsatz)this.synchron=true}
      else if(!this.chef&&s&&m.rev!==s.rev){if(this.abw===m.rev)this.sende('gib',{});this.abw=m.rev}else this.abw=null;break}
    case'gib':if(s)this.sende('stand',{s,uhr:Date.now()});break;
    case'stand':REGELN.wandle(m.s);if(!REGELN.gueltig(m.s))break;if(this.synchron?!this.chef:this.besser(m.s.rev,m.s.umsatz)){this.setzeStand(m.s);this.hallo(true)}this.synchron=true;break;
    case'akt':if(!this.chef||!s)break;{const doppelt=this.fertig.has(m.k),e=this.fuehre(m.akt,String(m.k),false);if(!e.ok)this.sende('nein',{k:m.k,fehler:e.fehler});else if(doppelt)this.sende('ok',{k:m.k})}break;
    case'nein':this.ende(m.k,{ok:false,fehler:String(m.fehler).slice(0,90)});break;case'ok':this.ende(m.k,{ok:true});break;
    case'neu':if(this.chef||!s)break;if(Number.isFinite(m.uhr))this.versatz=m.uhr-Date.now();if(m.rev!==s.rev+1){this.ende(m.k,{ok:true});this.sende('gib',{});break}{const e=REGELN.apply(s,m.akt,m.now);if(!e.ok||s.rev!==m.rev)this.sende('gib',{});const selbst=this.offen.has(m.k);this.geaendert(e,selbst);this.ende(m.k,e)}break;
    case'pos':if([m.x,m.z,m.r].every(Number.isFinite)){p.pos={x:m.x,z:m.z,r:m.r,g:!!m.g,o:!!m.o,w:REGELN.eigen(REGELN.WARE,m.w)?m.w:null,h:Number.isFinite(m.h)?Math.max(-2,Math.min(4,m.h)):null,f:[1,2,3].includes(m.f)?m.f:0,c:Array.isArray(m.c)&&m.c.length===6&&m.c.every(Number.isFinite)?m.c:null,i:typeof m.i==='string'&&/^b\d+$/.test(m.i)?m.i:null,n:Array.isArray(m.n)&&m.n.length===4&&m.n.every(Number.isFinite)?m.n:null,e:Number.isInteger(m.e)?m.e:0}}break;
    case'wink':this.aufWink(p);break;case'spiel':if(m.s&&typeof m.s==='object'&&this.aufSpiel)this.aufSpiel(m.s,p);break;
    case'tschuess':this.verloren()}}
  wach(){if(this.t.wach)this.t.wach();this.hallo()}
  zu(){this.sende('tschuess',{});clearInterval(this.tk);const t=this.t;setTimeout(()=>t.zu(),150)}
}
