// Scrollen überall gleich: Finger (mit Ersatz, falls der Browser nicht selbst scrollt), Maus ziehen, Mausrad
const Wischen=(()=>{const FELD='.band,.kr,.karten,.liste,.blatt,#editor,.voll';let g=null,lauf=0,zuletzt=0,sperr=0;
  const kann=(e,x)=>x?e.scrollWidth-e.clientWidth>2:e.scrollHeight-e.clientHeight>2&&/auto|scroll/.test(getComputedStyle(e).overflowY);
  // Nächstes Feld nach oben, das in diese Richtung wirklich scrollen kann
  const suche=(e,x)=>{for(let f=e.closest(FELD);f;f=f.parentElement&&f.parentElement.closest(FELD))if(kann(f,x))return f;return null};
  const lies=(f,x)=>x?f.scrollLeft:f.scrollTop,setz=(f,x,w)=>{x?f.scrollLeft=w:f.scrollTop=w};
  const los=(e,X,Y,maus)=>{cancelAnimationFrame(lauf);g=e.closest&&e.closest(FELD)&&!e.closest('input')?{e,X,Y,x:X,y:Y,t:performance.now(),v:0,maus,n:0}:null};
  function zieh(X,Y){const dx=X-g.X,dy=Y-g.Y;if(!g.f){if(Math.hypot(dx,dy)<6)return false;g.q=Math.abs(dx)>Math.abs(dy);g.f=suche(g.e,g.q);if(!g.f&&g.maus){g.q=!g.q;g.f=suche(g.e,g.q)}if(!g.f){g=null;return false}g.w=lies(g.f,g.q)}
    if(!g.an){if(!g.maus&&(Math.abs(g.q?dx:dy)<26||++g.n<3))return false;if(!g.maus&&Math.abs(lies(g.f,g.q)-g.w)>1){g=null;return false}g.an=1;g.X0=g.q?X:Y;if(g.maus)g.X0-=g.q?dx:dy}
    const j=performance.now(),p=g.q?X:Y,alt=g.q?g.x:g.y,dt=Math.max(1,j-g.t);g.v=g.v*.6+(alt-p)/dt*.4;g.t=j;g.x=X;g.y=Y;setz(g.f,g.q,g.w-(p-g.X0));zuletzt=j;return true}
  function ende(){const a=g;g=null;if(!a||!a.an)return;sperr=performance.now()+(a.maus?60:0);if(performance.now()-a.t>90)return;let v=a.v,t=performance.now();const s=j=>{const d=Math.min(40,j-t);t=j;setz(a.f,a.q,lies(a.f,a.q)+v*d);v*=Math.exp(-d/320);zuletzt=performance.now();if(Math.abs(v)>.03&&a.f.isConnected)lauf=requestAnimationFrame(s)};lauf=requestAnimationFrame(s)}
  let finger=false;
  addEventListener('touchstart',e=>{finger=true;e.touches.length===1?los(e.target,e.touches[0].clientX,e.touches[0].clientY,false):g=null},{passive:true,capture:true});
  addEventListener('touchmove',e=>{if(!g||g.maus)return;if(!e.cancelable){g=null;return}if(zieh(e.touches[0].clientX,e.touches[0].clientY))e.preventDefault()},{passive:false,capture:true});
  for(const n of['touchend','touchcancel'])addEventListener(n,e=>{finger=e.touches.length>0;if(g&&!g.maus)ende()},{passive:true,capture:true});
  addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)los(e.target,e.clientX,e.clientY,true)},true);
  addEventListener('pointermove',e=>{if(g&&g.maus){if(!e.buttons)ende();else zieh(e.clientX,e.clientY)}},true);
  addEventListener('pointerup',()=>{if(g&&g.maus)ende()},true);
  addEventListener('click',e=>{if(performance.now()<sperr){e.stopPropagation();e.preventDefault()}},true);
  addEventListener('scroll',()=>{zuletzt=performance.now()},{passive:true,capture:true});
  addEventListener('wheel',e=>{const f=e.target.closest&&e.target.closest('.band,.karten');if(!f||!kann(f,true)||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;const w=f.scrollLeft;f.scrollLeft+=e.deltaY;if(f.scrollLeft!==w)e.preventDefault()},{passive:false,capture:true});
  // Solange gewischt wird, darf keine Leiste neu aufgebaut werden
  return{aktiv:()=>finger||!!g||performance.now()-zuletzt<350}})();
