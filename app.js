'use strict';
const $=(s,e=document)=>e.querySelector(s),enc=new TextEncoder,dec=new TextDecoder;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let KEY,D,P,V=document.querySelector('meta[name=v]')?.content||'';
/* ключ */
const norm=s=>s.normalize('NFC').replace(/[\u2019\u02BC`\u2018]/g,"'").trim().replace(/\s+/g,' ');
async function meta(){return (await fetch('m.json',{cache:'no-cache'})).json()}
async function derive(pw,m){const b=Uint8Array.from(atob(m.s),c=>c.charCodeAt(0));
  const k=await crypto.subtle.importKey('raw',enc.encode(norm(pw)),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b,iterations:m.n},k,{name:'AES-GCM',length:256},false,['decrypt'])}
async function open_(path,key,opt){const r=await fetch(path,opt);if(!r.ok)throw Error('net');const b=new Uint8Array(await r.arrayBuffer());
  return crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},key,b.subarray(12))}
const db=()=>new Promise((y,n)=>{const r=indexedDB.open('r',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
async function store(op,...a){try{const d=await db();return await new Promise((y,n)=>{const q=d.transaction('k','readwrite').objectStore('k')[op](...a);q.onsuccess=()=>y(q.result);q.onerror=()=>n(q.error)})}catch{return}}
async function load(key,m){const z=await open_(m.d,key);const s=new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip')));D=JSON.parse(await s.text());P=D.p;KEY=key}
async function boot(){
  const m=await meta().catch(()=>null);
  if(m){const k=await store('get','k');if(k&&k.s===m.s){try{await load(k.k,m);return start()}catch{await store('delete','k')}}}
  $('#eye').onclick=()=>{const i=$('#pw'),on=i.type==='password';i.type=on?'text':'password';$('#eye').textContent=on?'Сховати':'Показати';$('#eye').setAttribute('aria-pressed',on)};
  $('#lf').onsubmit=async e=>{e.preventDefault();const g=$('#go'),t=$('#msg');g.disabled=true;g.textContent='Відкриваю…';t.textContent='';
    try{const mm=await meta();const k=await derive($('#pw').value,mm);await load(k,mm);KEEP=$('#rem').checked;if(KEEP)await store('put',{k,s:mm.s},'k');start()}
    catch(x){t.textContent=x.name==='OperationError'?'Пароль не підходить. Перевір літери та мову клавіатури.':'Не вдалося завантажити сайт. Перевір інтернет і спробуй ще раз.';g.disabled=false;g.textContent='Увійти'}}
}
/* картинки */
const urls={};const pic=id=>urls[id]??=open_('i/'+id,KEY).then(b=>URL.createObjectURL(new Blob([b],{type:'image/webp'})));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);pic(e.target.dataset.i).then(u=>{e.target.src=u}).catch(()=>{e.target.alt='Скан не завантажився'})}}),{rootMargin:'300px'});
const lazy=r=>r.querySelectorAll('img[data-i]').forEach(i=>io.observe(i));
/* хто зайшов */
let ME,PV,AN;const mem=v=>{for(const q of ['localStorage','sessionStorage'])try{if(v===undefined){const x=window[q].getItem('me');if(x)return x}else if(v===null)window[q].removeItem('me')}catch{}};
const keep=k=>{try{(KEEP?localStorage:sessionStorage).setItem('me',k)}catch{}};let KEEP=true;
const ups=k=>{const m=new Map([[k,0]]),q=[k];for(let u;u=q.shift();)for(const x of P[u].p)if(!m.has(x)){m.set(x,m.get(u)+1);q.push(x)}return m};
function setMe(k){ME=k;AN=ups(k);PV={[k]:null};const q=[k],w=(x,a,b)=>P[x].x==='F'?b:a;
  for(let u;u=q.shift();){const p=P[u];for(const[v,l]of[...p.p.map(v=>[v,w(v,'батько','мати')]),...p.b.map(v=>[v,w(v,'брат','сестра')]),...p.f.flatMap(F=>F.s).map(v=>[v,w(v,'чоловік','дружина')]),...p.f.flatMap(F=>F.c).map(v=>[v,w(v,'син','донька')])])if(!(v in PV)){PV[v]=[u,l];q.push(v)}}}
const way=k=>{const c=[];for(let x=k;PV[x];x=PV[x][0])c.unshift([PV[x][1],x]);return c};
const DEG=['','','дво','тро','чотири','п’яти','шести','семи'];
function rel(k){if(k===ME)return'';const F=P[k].x==='F';let best;for(const[x,b]of ups(k))if(AN.has(x)){const a=AN.get(x);if(!best||a+b<best[0]+best[1])best=[a,b]}
  let t='';if(best){const[a,b]=best,d=a-b,pr=n=>'пра'.repeat(n),j=(n,m,f)=>n>7?'':(n<2?'':DEG[n]+'юрідн'+(F?'а ':'ий '))+(F?f:m);
    if(b===0)t=a===1?(F?'мати':'батько'):pr(a-2)+(F?'баба':'дід');
    else if(a===0)t=b===1?(F?'донька':'син'):pr(b-2)+(F?'онука':'онук');
    else if(d===0)t=j(a,'брат','сестра');else if(d===1)t=j(b,'дядько','тітка');else if(d===-1)t=j(a,'племінник','племінниця');
    else if(d>1)t=j(b+1,pr(d-2)+'дід',pr(d-2)+'баба');else t=j(a+1,pr(-d-2)+'онук',pr(-d-2)+'онука')}
  else if(P[ME].f.some(F=>F.s.includes(k)))t=F?'дружина':'чоловік';
  return t&&t[0].toUpperCase()+t.slice(1)}
function who(){$('#big')?.remove();$('#lock').hidden=true;const a=$('#app');a.hidden=false;a.innerHTML=`<div id="view"><div class="page ask"><h1>Хто ти?</h1><p>Вибери себе, і дерево відкриється від тебе. Змінити це можна будь-коли.</p><div class="find"><input type="search" id="wq" placeholder="Напиши своє ім’я" aria-label="Знайти себе"></div><div id="wr"></div></div></div>`;
  if(!PV)setMe(D.r);const dist={};D.o.forEach(k=>dist[k]=k in PV?way(k).length:99);const near=D.o.filter(k=>!P[k].D&&P[k].g).sort((x,y)=>dist[x]-dist[y]);
  const draw=()=>{const w=fold($('#wq').value).split(/\s+/).filter(Boolean);const ks=w.length?D.o.filter(k=>P[k].g&&w.every(x=>fold(P[k].g+' '+P[k].s+' '+P[k].m).includes(x))).slice(0,40):near.slice(0,14);
    $('#wr').innerHTML=ks.length?ks.map(k=>{const p=P[k],pp=p.p.map(x=>P[x].g).filter(Boolean),sp=p.f.flatMap(F=>F.s).map(x=>P[x].g).filter(Boolean);
      const h=pp.length?'батьки: '+pp.join(' і '):sp.length?(p.x==='F'?'дружина: ':'чоловік: ')+sp.join(', '):'';
      return`<button class="row me" data-k="${k}"><b>${esc(nm(k))}${p.m&&p.m!==p.s?` (${esc(p.m)})`:''}</b><span>${esc([h,p.l].filter(Boolean).join(', '))}</span></button>`}).join(''):'<p>Такого імені в дереві немає. Спробуй інакше: лише ім’я або прізвище.</p>';
    document.querySelectorAll('.me').forEach(b=>b.onclick=()=>{setMe(b.dataset.k);keep(ME);FULL=false;shell();if(location.hash==='#/d'||!location.hash)route();else location.hash='#/d'})};
  $('#wq').oninput=draw;draw()}
/* утиліти */
const nm=k=>{const p=P[k];return (p.g||'Ім’я невідоме')+(p.s?' '+p.s:'')};
const lk=k=>`<a href="#/l/${k}">${esc(nm(k))}</a>${P[k].l?' <span style="color:var(--soft)">'+esc(P[k].l)+'</span>':''}`;
const TABS=[['d','Дерево'],['s','Люди'],['q','Питання'],['a','Додати'],['i','Історія'],['m','Села']];
async function start(){await Promise.all(['700 16px OS','400 16px OS'].map(f=>document.fonts.load(f,'АбвAb'))).catch(()=>{});
  addEventListener('hashchange',()=>{if($('nav'))route()});const k=mem();if(k&&P[k]){setMe(k);shell();route()}else who()}
function shell(){$('#lock').hidden=true;const a=$('#app');a.hidden=false;a.innerHTML=`<div id="view" tabindex="-1"></div><nav aria-label="Розділи">${TABS.map(t=>`<a href="#/${t[0]}">${t[1]}</a>`).join('')}</nav>`}
function route(){const h=location.hash.split('/'),r=h[1]||'d',x=h[2]&&decodeURIComponent(h[2]);$('#big')?.remove();
  const v=$('#view');v.innerHTML='';v.scrollTop=0;
  document.querySelectorAll('nav a').forEach(a=>{const on=a.hash==='#/'+(r==='l'?'s':r==='p'?'i':r);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  ({d:tree,s:list,l:person,i:story,m:map,p:todo,a:add,q:asks}[r]||tree)(v,x);lazy(v)}
/* дерево */
let W=158,GX=16,FULL=false;const H=66,GY=46;
const cx2=document.createElement('canvas').getContext('2d');
function fitT(s,w,font){cx2.font=font;let q=s;while(q&&cx2.measureText(q).width>w&&q.includes(' '))q=q.slice(0,q.lastIndexOf(' '));if(cx2.measureText(q).width<=w)return q;while(q&&cx2.measureText(q+'…').width>w)q=q.slice(0,-1);return q+'…'}
function layout(f,dep=99){const N=[],L=[];const seen=new Set;
  const put=(k,x,y,c='')=>{N.push({k,x,y,c});seen.add(k)};
  const up=(k,d)=>d<1?[]:P[k].p.map(q=>({k:q,c:up(q,d-1)}));
  const wid=t=>t.w=Math.max(W+GX,t.c.reduce((s,c)=>s+wid(c),0));
  const root={k:f,c:up(f,dep)};wid(root);
  const place=(t,x,y)=>{if(t.k!==f)put(t.k,x-W/2,y,'a');let s=t.c.reduce((a,c)=>a+c.w,0),l=x-s/2;
    const xs=t.c.map(c=>{const cx=l+c.w/2;l+=c.w;return cx});
    t.c.forEach((c,i)=>place(c,xs[i],y-H-GY));
    if(xs.length){const m=y-GY/2;L.push({a:1,d:`M${x} ${y}V${m}`});xs.forEach(cx=>L.push({a:1,d:`M${x} ${m}H${cx}V${y-GY}`}))}};
  place(root,0,0);put(f,-W/2,0,'f');
  const sib=P[f].b.filter(k=>!seen.has(k));sib.forEach((k,i)=>{const x=-W/2-(i+1)*(W+GX);put(k,x,0);if(P[f].p.length)L.unshift({d:`M0 ${-GY/2}H${x+W/2}V0`})});
  let sx=W/2+GX*2,fx=[];P[f].f.forEach(F=>{const s=F.s[0];let cx=0;
    if(s&&!seen.has(s)){put(s,sx,0);L.push({d:`M${sx-GX*2} ${H/2}H${sx}`});cx=sx-GX;sx+=W+GX*2}
    fx.push([cx,F.c,s])});
  const all=fx.reduce((n,x)=>n+x[1].length,0);if(all){let tot=all*(W+GX),cen=fx.reduce((n,x)=>n+x[0]*x[1].length,0)/all,l=cen-tot/2;
    fx.forEach(([cx,ch,s],i)=>{const y0=s?H/2:H,m=H+GY/2+i*7;ch.forEach(k=>{const x=l+GX/2;l+=W+GX;L.push({d:`M${cx} ${y0}V${m}H${x+W/2}V${H+GY}`});if(!seen.has(k))put(k,x,H+GY)})})}
  return{N,L}}
/* повне дерево: предки, їхні брати й сестри та всі нащадки; блоки не накладаються */
function whole(f){const U=W+GX,V=H+84,seen=new Set(ups(f).keys());
  const mk=()=>({n:[],l:[],c:{}}),card=(b,k,x,c='')=>{b.n.push({k,x,r:0,c});ext(b,0,x-W/2,x+W/2);seen.add(k)},ext=(b,r,x,X)=>{const o=b.c[r];b.c[r]=o?[Math.min(o[0],x),Math.max(o[1],X)]:[x,X]};
  const add=(a,b,dx,dr)=>{b.n.forEach(n=>a.n.push({...n,x:n.x+dx,r:n.r+dr}));b.l.forEach(l=>a.l.push({a:l.a,p:l.p.map(([x,y])=>[x+dx,y+dr*V])}));for(const r in b.c)ext(a,+r+dr,b.c[r][0]+dx,b.c[r][1]+dx)};
  const right=(a,b,dr)=>{let d=-1e9;for(const r in b.c){const o=a.c[+r+dr];if(o)d=Math.max(d,o[1]+GX-b.c[r][0])}return d};
  const left=(a,b,dr)=>{let d=1e9;for(const r in b.c){const o=a.c[+r+dr];if(o)d=Math.min(d,o[0]-GX-b.c[r][1])}return d};
  const down=(k,c)=>{const b=mk();card(b,k,0,c);let sx=0,ks=[];P[k].f.forEach(F=>{const s=F.s.find(q=>!seen.has(q));let cx=0;if(s){const px=sx;sx+=U;card(b,s,sx);b.l.push({p:[[px+W/2,H/2],[sx-W/2,H/2]]});cx=sx-U/2}ks.push([cx,F.c.filter(q=>!seen.has(q)),!!s]);F.c.forEach(q=>seen.add(q))});
    const row=mk(),at=[];ks.forEach(([cx,ch,s],i)=>ch.forEach(q=>{const d=down(q,''),x=row.n.length?right(row,d,0):0;add(row,d,x,0);at.push([cx,x,s,i])}));
    if(at.length){const mid=(at[0][1]+at.at(-1)[1])/2,cen=at.reduce((n,a)=>n+a[0],0)/at.length,o=cen-mid;add(b,row,o,1);at.forEach(([cx,x,s,i])=>{const m=V-16-(i%3)*7;b.l.push({p:[[cx,s?H/2:H],[cx,m],[x+o,m],[x+o,V]]})})}return b};
  const pyr=k=>{const c=P[k].p.map(pyr);return{k,c,w:Math.max(U,c.reduce((n,x)=>n+x.w,0))}},b=down(f,'f'),T=[],m=-40;
  const place=(t,x,r,sd)=>{if(r){b.n.push({k:t.k,x,r:-r,c:'a'});ext(b,-r,x-W/2,x+W/2)}T.push({k:t.k,x,r,sd});let l=x-t.c.reduce((n,c)=>n+c.w,0)/2;const y=-r*V;
    t.c.forEach((c,i)=>{const cx=l+c.w/2;l+=c.w;b.l.push({a:1,p:[[x,y],[x,y+m],[cx,y+m],[cx,y+H-V]]});place(c,cx,r+1,r?sd:t.c.length>1?(i?1:-1):P[c.k].x==='F'?1:-1)})};
  place(pyr(f),0,0,-1);const ln={};
  const kin=(t,F)=>{const s=F.s.find(z=>!seen.has(z)),ch=F.c.filter(z=>!seen.has(z));if(!s&&!ch.length)return;if(!s&&F.c.length!==ch.length)return;const d=mk();F.c.forEach(z=>seen.add(z));if(s)card(d,s,0);
      const row=mk(),at=[];ch.forEach(z=>{const e=down(z,''),x=row.n.length?right(row,e,0):0;add(row,e,x,0);at.push(x)});if(at.length){const o=-(at[0]+at.at(-1))/2;add(d,row,o,1);at.forEach(x=>d.l.push({p:[[0,H+8],[0,V-16],[x+o,V-16],[x+o,V]]}))}
      const x=t.sd<0?left(b,d,-t.r):right(b,d,-t.r),y=-t.r*V;add(b,d,x,-t.r);b.l.push({p:[[t.x+t.sd*20,y+H],[t.x+t.sd*20,y+H+8],[x,y+H+8],[x,y+(s?H:H+8)]]})};
  T.sort((a,c)=>a.r-c.r||Math.abs(c.x)-Math.abs(a.x)).forEach(t=>{if(t.r)P[t.k].f.forEach(F=>kin(t,F));const q=P[t.k].b.filter(z=>!seen.has(z));if(!q.length)return;const key=t.r+'/'+t.sd,n=ln[key]=(ln[key]??-1)+1,y=-t.r*V,Y=y+m-8-(n%5)*6;q.forEach(z=>seen.add(z));
    q.forEach(z=>{const d=down(z,''),x=t.sd<0?left(b,d,-t.r):right(b,d,-t.r);add(b,d,x,-t.r);if(P[t.k].p.length)b.l.push({p:[[t.x,y],[t.x,Y],[x,Y],[x,y]]})})});
  return{N:b.n.map(n=>({k:n.k,x:n.x-W/2,y:n.r*V,c:n.c})),L:b.l.sort((x,y)=>(x.a||0)-(y.a||0)).map(l=>({a:l.a,d:'M'+l.p.map(q=>q.join(' ')).join('L')}))}}
function tree(v,f){f=P[f]?f:ME;const ph=innerWidth<820;W=ph&&!FULL?120:158;GX=ph&&!FULL?8:16;const{N,L}=FULL?whole(f):layout(f,ph?2:99);
  const extra=n=>{const p=P[n.k];return n.k===f?'':((n.c!=='a'||N.length&&!p.p.some(q=>N.some(m=>m.k===q)))&&(p.p.some(q=>!N.some(m=>m.k===q))||(n.c!=='a'&&p.f.some(F=>F.c.some(c=>!N.some(m=>m.k===c))))))};
  v.innerHTML=`<div id="tree"><svg role="group" aria-label="Дерево: ${esc(nm(f))}"><g id="g">${L.map(l=>`<path class="ln${l.a?' a':''}" d="${l.d}"/>`).join('')}${N.map(n=>{const p=P[n.k];return`<g class="nd ${n.c}" data-k="${n.k}" tabindex="0" role="button" aria-label="${esc(nm(n.k)+' '+p.l)}" transform="translate(${n.x} ${n.y})"><rect width="${W}" height="${H}"/><text class="n" x="10" y="20">${esc(fitT(p.g||'Невідомо',W-18,'700 16px OS'))}</text><text x="10" y="39">${esc(fitT(p.s||(p.m?'('+p.m+')':''),W-18,'400 16px OS'))}</text><line class="u" x1="10" x2="${W-10}" y1="46" y2="46"/><text class="y" x="10" y="60">${esc(p.l||(W<150?'без дат':'дати невідомі'))}</text>${extra(n)?`<text class="more" x="${W-10}" y="60" text-anchor="end">далі</text>`:''}</g>`}).join('')}</g></svg></div>
  <div class="hint">${f!==ME?'<a class="tb" style="display:inline-flex;align-items:center;text-decoration:none;color:inherit" href="#/d">До мене</a>':'<button class="tb" id="chg">Це не я</button>'}<span class="zoom"><button class="tb" id="zo" aria-label="Зменшити">−</button><button class="tb" id="za">${FULL?"Ближче":"Усе"}</button><button class="tb" id="zi" aria-label="Збільшити">+</button></span></div>
  <div id="card"><div><h3>${esc(nm(f))}</h3><p>${esc([f===ME?'Це ти':rel(f),P[f].l].filter(Boolean).join(', '))}</p></div><a href="#/l/${f}">Досьє</a></div>`;
  const box=$('#tree'),g=$('#g');let t={x:0,y:0,s:1};const ap=()=>g.setAttribute('transform',`translate(${t.x} ${t.y}) scale(${t.s})`);
  const xs=N.map(n=>n.x),ys=N.map(n=>n.y),b={x:Math.min(...xs),y:Math.min(...ys),X:Math.max(...xs)+W,Y:Math.max(...ys)+H};
  const R=()=>{const r=box.getBoundingClientRect();return{w:r.width,h:r.height-($('#card')?.offsetHeight||0)*(innerWidth<820?1:0)}};
  const fit=()=>{const r=R(),s=Math.min((r.w-24)/(b.X-b.x),(r.h-90)/(b.Y-b.y),1);t={s,x:r.w/2-s*(b.x+b.X)/2,y:66+(r.h-78-s*(b.Y-b.y))/2-s*b.y};ap()};
  const home=()=>{const r=R(),s=ph?Math.max(.72,Math.min(1,(r.w-16)/(4*(W+GX)))):1,low=b.Y>H?H+GY+H:H;t={s,x:r.w/2,y:r.h-18-s*low};if(s*(0-b.y)<t.y-70)t.y=70-s*b.y+(t.y-70+s*b.y)/2;ap()};home();
  const zoom=(k,cx,cy)=>{const s=Math.min(2.5,Math.max(.03,t.s*k)),q=s/t.s;t.x=cx-(cx-t.x)*q;t.y=cy-(cy-t.y)*q;t.s=s;ap()};
  const mid=k=>{const r=R();zoom(k,r.w/2,r.h/2)};$('#zi').onclick=()=>mid(1.35);$('#zo').onclick=()=>mid(1/1.35);$('#za').onclick=()=>{FULL=!FULL;v.innerHTML='';tree(v,f)};if(FULL){const r=R(),pr=N.filter(n=>P[f].p.includes(n.k)).map(n=>Math.abs(n.x+W/2)),s=Math.max(.2,Math.min(ph?.5:.7,(r.w-20)/(2*Math.max(0,...pr)+W)));t={s,x:r.w/2,y:r.h*.62};ap()}
  pan(box,()=>t,ap,zoom,e=>{const n=e.target.closest?.('.nd');if(n)go(n.dataset.k)});
  $('#chg')&&($('#chg').onclick=who);const go=k=>{if(FULL){g.querySelector('.sel')?.classList.remove('sel');g.querySelector(`[data-k="${k}"]`).classList.add('sel');$('#card').innerHTML=`<div><h3>${esc(nm(k))}</h3><p>${esc([k===ME?'Це ти':rel(k),P[k].l].filter(Boolean).join(', '))}</p>${k===f?'':`<a class="re" href="#/d/${k}">Дерево від цієї людини</a>`}</div><a href="#/l/${k}">Досьє</a>`;return}location.hash=k===f?'#/l/'+k:'#/d/'+k};
  g.onkeydown=e=>{const n=e.target.closest('.nd');if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go(n.dataset.k)}}}
function pan(el,T,ap,zoom,tap){const pt=new Map;let mv=0,d0=0;
  el.onpointerdown=e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1)mv=0;el._t=e;};
  el.onpointermove=e=>{const o=pt.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];const r=el.getBoundingClientRect(),t=T();
    if(pt.size===1){const dx=n[0]-o[0],dy=n[1]-o[1];mv+=Math.abs(dx)+Math.abs(dy);if(mv>6&&!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);t.x+=dx;t.y+=dy;ap()}
    else{mv=99;const q=[...pt.entries()].find(x=>x[0]!==e.pointerId)[1];const a=Math.hypot(o[0]-q[0],o[1]-q[1]),b=Math.hypot(n[0]-q[0],n[1]-q[1]);if(a>0)zoom(b/a,(n[0]+q[0])/2-r.left,(n[1]+q[1])/2-r.top);T().x+=(n[0]-o[0])/2;T().y+=(n[1]-o[1])/2;ap()}
    pt.set(e.pointerId,n)};
  const end=e=>{if(!pt.delete(e.pointerId))return;if(e.type==='pointerup'&&!pt.size&&mv<=6)tap&&tap(e)};
  el.onpointerup=end;el.onpointercancel=end;
  el.onwheel=e=>{e.preventDefault();const r=el.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)}}
/* список */
let Q='';
const fold=s=>s.toLowerCase().replace(/[’'ʼ`]/g,'').replace(/ё/g,'е').replace(/ы/g,'и').replace(/э/g,'е');
function list(v){v.innerHTML=`<div class="page" style="padding-top:0"><div class="find"><input type="search" id="q" placeholder="Ім’я, прізвище, село або рік" aria-label="Пошук людей" value="${esc(Q)}"><p id="c"></p></div><div id="r"></div></div>`;
  const draw=()=>{Q=$('#q').value;const w=fold(Q).split(/\s+/).filter(Boolean);const ks=D.o.filter(k=>{const t=P[k].t??=fold(P[k].q);return w.every(x=>t.includes(x))});
    $('#c').textContent=w.length?`Знайдено: ${ks.length}`:`Усього ${ks.length}. Твої прямі предки виділені фіолетовим.`;
    const gs={};ks.forEach(k=>(gs[P[k].r]??=[]).push(k));
    $('#r').innerHTML=ks.length?Object.entries(gs).map(([s,a])=>`<section class="grp"><h2>${esc(s)}</h2>${a.map(k=>`<a class="row${AN.has(k)?' anc':''}" href="#/l/${k}"><b>${esc(P[k].g||'Ім’я невідоме')}${!P[k].s&&P[k].m?' ('+esc(P[k].m)+')':''}</b><span>${esc(P[k].l)}${P[k].d.length?(P[k].l?', ':'')+'є документ':''}</span></a>`).join('')}</section>`).join(''):'<p>Нікого не знайдено. Спробуй лише прізвище або частину імені.</p>'};
  $('#q').oninput=draw;draw()}
/* людина */
function person(v,k){const p=P[k];if(!p){location.hash='#/s';return}
  const rows=[['Народження',p.B],['Смерть',p.D],['Поховання',p.U],['Прізвище в шлюбі',p.m!==p.s&&p.m]].filter(r=>r[1]);
  const sc=p.i.map((s,n)=>s.i.map((id,j)=>`<button class="scan" data-n="${n}" data-j="${j}"><img data-i="${id}" alt="Скан: ${esc(s.t)}"><span>${esc(s.t)}${s.i.length>1?` (${j+1} з ${s.i.length})`:''}</span></button>`).join('')).join('');
  v.innerHTML=`<article class="page who"><h1>${esc(nm(k))}</h1><p class="rel">${k===ME?'Це ти.':!(k in PV)?'Зв’язок у дереві не простежується.':(rel(k)?`<strong>${esc(rel(k))}.</strong> `:'')+'Зв’язок: '+way(k).map(([r,x])=>`${esc(r)} <a href="#/l/${x}">${esc(P[x].g||'(ім’я невідоме)')}</a>`).join(', ')}</p>
  ${rows.length?`<dl class="sheet">${rows.map(r=>`<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>`:''}
  <div class="acts"><a class="btn" href="#/d/${k}">Показати на дереві</a><a class="btn" href="#/a/${k}">Додати про цю людину</a>${k===ME||p.D?'':'<button class="btn" id="iam">Це я</button>'}</div><p class="tip">Є помилка або знаєш точніше? Натисни олівець біля потрібного рядка.</p>
  <section class="sec"><h2>Родина</h2>${p.p.length?`<div class="fam"><h3>Батьки</h3><ul>${p.p.map(x=>`<li>${lk(x)}</li>`).join('')}</ul></div>`:''}${p.f.map(F=>`<div class="fam"><h3>${p.x==='F'?'Чоловік':'Дружина'}</h3><ul><li>${F.s.length?F.s.map(lk).join(', '):'не вказано'}${F.m?`<br>Шлюб: ${esc(F.m)}`:''}</li></ul>${F.c.length?`<h3>Діти</h3><ul>${F.c.map(x=>`<li>${lk(x)}</li>`).join('')}</ul>`:''}</div>`).join('')}${p.b.length?`<div class="fam"><h3>Брати й сестри</h3><ul>${p.b.map(x=>`<li>${lk(x)}</li>`).join('')}</ul></div>`:''}${!p.p.length&&!p.f.length&&!p.b.length?'<p>Родичів у дереві ще немає.</p>':''}</section>
  ${p.z.length?`<section class="sec"><h2>За записом і в дереві</h2>${p.z.map(z=>`<div class="zv"><strong>${esc(z[0])}</strong>${z[1]?`За записом: ${esc(z[1])}<br><span class="old">У дереві було: ${esc(z[2])}</span>`:esc(z[2])}</div>`).join('')}</section>`:''}
  ${p.n.length?`<section class="sec"><h2>Що ще відомо</h2><ul>${p.n.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></section>`:''}
  ${p.h?`<section class="sec md"><h2>Записи родини</h2>${p.h}</section>`:''}
  ${sc?`<section class="sec"><h2>Скани</h2>${sc}</section>`:''}
  ${p.d.length?`<section class="sec"><h2>Джерела</h2><ul>${p.d.map(d=>`<li>${esc(d[0])}: ${d[2]?`<a href="${esc(d[2])}" target="_blank" rel="noopener noreferrer">${esc(d[1])}</a>`:esc(d[1])}</li>`).join('')}</ul></section>`:''}
  ${p.e.length?`<section class="sec"><h2>Чого бракує</h2><p>${esc(p.e)}</p></section>`:''}</article>`;
  edits(v,k);
  $('#iam')&&($('#iam').onclick=()=>{setMe(k);keep(k);location.hash='#/d'});
  v.querySelectorAll('.scan').forEach(b=>b.onclick=()=>{const s=p.i[b.dataset.n];big(s.i[b.dataset.j],s.t,s.u,b)})}
function big(id,cap,u,back){const o=document.createElement('div');o.id='big';o.setAttribute('role','dialog');o.setAttribute('aria-label','Скан');o.innerHTML=`<div class="bar"><p>${esc(cap)}${u?` <a style="color:#cfc4f5" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Оригінал в архіві</a>`:''}</p><button>Закрити</button></div><div class="im"><img alt="${esc(cap)}"></div>`;document.body.append(o);
  const im=$('img',o),b=$('.im',o);let t={x:0,y:0,s:1};const ap=()=>im.style.transform=`translate(${t.x}px,${t.y}px) scale(${t.s})`;
  const zoom=(k,cx,cy)=>{const s=Math.min(6,Math.max(.1,t.s*k)),q=s/t.s;t.x=cx-(cx-t.x)*q;t.y=cy-(cy-t.y)*q;t.s=s;ap()};
  pic(id).then(x=>{im.onload=()=>{const r=b.getBoundingClientRect(),s=Math.min(r.width/im.naturalWidth,r.height/im.naturalHeight);t={s,x:(r.width-s*im.naturalWidth)/2,y:(r.height-s*im.naturalHeight)/2};ap()};im.src=x});
  pan(b,()=>t,ap,zoom);let l=0;b.addEventListener('click',e=>{const n=Date.now();if(n-l<300){const r=b.getBoundingClientRect();zoom(2.2,e.clientX-r.left,e.clientY-r.top)}l=n});
  const close=()=>{o.remove();removeEventListener('keydown',esc_);back?.focus()},esc_=e=>{if(e.key==='Escape')close()};$('button',o).onclick=close;addEventListener('keydown',esc_);$('button',o).focus()}
/* тексти */
function story(v,pk){const my=pk==='vsi'?null:D.pe[pk]||D.pe[ME];if(my){v.innerHTML=`<article class="page md mine">${my.h}<p><a class="btn" href="#/a">Додати спогад</a></p><p><a class="btn" href="#/i/vsi">Історія всього роду</a></p></article>`;v.querySelectorAll('img[data-i]').forEach(m=>{const b=document.createElement('button');b.type='button';b.className='scan';b.setAttribute('aria-label','Збільшити: '+m.alt);m.replaceWith(b);b.append(m);b.onclick=()=>big(m.dataset.i,m.alt,'',b)});return}
  v.innerHTML=`<article class="page md">${ME===D.r?'':`<p class="from">${esc(D.hv)}</p>`}<p><a class="btn" href="#/p">Що знайшли й що шукаємо</a></p>${D.pe[ME]?`<p><a class="btn" href="#/i/${ME}">Історія для тебе</a></p>`:''}${ME===D.r?Object.entries(D.pe).map(([k,q])=>`<p><a class="btn" href="#/i/${k}">${esc(q.t)}</a></p>`).join(''):''}${D.hi}<button class="out" id="chg">Змінити, хто я</button><br><button class="out" id="out" style="margin-top:0">Вийти й забути пароль на цьому пристрої</button></article>`;$('#chg').onclick=who;$('#out').onclick=async()=>{mem(null);await store('delete','k');location.hash='';location.reload()}}
function todo(v){v.innerHTML=`<article class="page md">${D.td}<p><a class="btn" href="#/q">Не розпізнане і спірне</a></p><p><a class="btn" href="#/a">Додати, що знаю</a></p></article>`}
/* питання: нерозпізнане і спірне */
function asks(v,k0){const Q=D.qu,cnt=Q.n.filter(q=>!q.o).length+Q.r.reduce((n,x)=>n+x.i.filter(y=>!y.o).length,0),open=Q.s.filter(q=>/^чекає/i.test(q.r)),done=Q.s.filter(q=>!/^чекає/i.test(q.r)),tell=(t='Підказати')=>`<button type="button" class="btn tell">${t}</button>`;
  const dis=q=>`<section class="ask1" data-t="Спірне"><h3>${esc(q.w)}</h3><div class="two2"><p><b>Одна версія</b>${esc(q.a)}</p><p><b>Інша версія</b>${esc(q.b)}</p></div><p class="tip">${esc(q.r.replace(/^чекає:\s*(.)/i,(m,a)=>'Що зробити: '+a))}</p><div class="acts">${tell()}${q.k.map(k=>`<a class="btn" href="#/l/${k}">${esc(P[k].g?nm(k):'Безіменна дружина')}</a>`).join('')}</div></section>`;
  v.innerHTML=`<div class="page qs"><h1>Питання</h1><p>Тут те, чого ми ще не розібрали або про що не певні. Якщо знаєш чи можеш прочитати, натисни «Підказати».</p>
  <div class="jump"><a href="#/q/n">Не розпізнано <b>${cnt}</b></a><a href="#/q/s">Спірне <b>${open.length}</b></a></div>
  <h2 id="qn">Не розпізнано</h2>${Q.n.map((q,n)=>`<section class="ask1" data-t="Не розпізнано"><h3>${esc(q.t)}</h3>${q.o?'<p class="ok1">Відповідь уже є, чекає перевірки.</p>':''}<div class="md">${q.w}</div>${q.i.map((id,j)=>`<button class="scan" data-n="${n}" data-j="${j}"><img data-i="${id}" alt="Скан: ${esc(q.t)}"></button>`).join('')}<details><summary>Як прочитано зараз</summary><div class="md">${q.y}</div></details>${tell()}</section>`).join('')}
  <h3 class="rh">Ревізія 1795 року</h3><p>Прізвища, прочитані непевно. Натисни рядок, щоб відкрити сторінку: ліворуч текст російською, праворуч той самий польською.</p>${Q.r.map((x,n)=>`<details class="rv"><summary>${esc(x.t)} <span>${x.i.length}</span></summary>${x.i.map((y,j)=>`<div class="rr" data-t="Не розпізнано"><button type="button" class="pg" data-n="${n}" data-j="${j}"><b>${esc(y.x)}</b><span>${esc(y.p)}, ${/^\d/.test(y.h)?'хата '+esc(y.h):esc(y.h)}${y.o?'. Є відповідь: '+esc(y.o):''}</span></button><button type="button" class="tell ed" aria-label="Підказати: ${esc(y.x)}">${PEN}</button></div>`).join('')}</details>`).join('')}
  ${Q.z?`<details class="rv"><summary>Сторінки, яких ще ніхто не дивився</summary><div class="md">${Q.z}</div></details>`:''}
  <h2 id="qs">Спірне</h2>${open.map(dis).join('')||'<p>Зараз спірних питань немає.</p>'}${done.length?`<details class="rv"><summary>Уже вирішено <span>${done.length}</span></summary>${done.map(dis).join('')}</details>`:''}</div>`;
  const go=x=>x&&$('#q'+x)?.scrollIntoView();v.querySelectorAll('.jump a').forEach(a=>a.onclick=e=>{e.preventDefault();go(a.hash.slice(-1))});go(k0);
  v.querySelectorAll('.scan').forEach(b=>b.onclick=()=>{const q=Q.n[b.dataset.n];big(q.i[b.dataset.j],q.t,q.u,b)});
  v.querySelectorAll('.pg').forEach(b=>b.onclick=()=>{const x=Q.r[b.dataset.n],y=x.i[b.dataset.j];big(y.i,`${x.t}, ${y.p}. ${y.x}`,y.u,b)});
  v.querySelectorAll('.tell').forEach(b=>{const el=b.closest('.ask1,.rr'),pg=el.querySelector('.pg'),dz=el.dataset.t==='Спірне',sc=pg&&Q.r[pg.dataset.n];
    b.onclick=()=>fix({el,rozdil:el.dataset.t,nazva:pg?`Ревізія 1795, ${sc.t}, ${sc.i[pg.dataset.j].p}`:el.querySelector('h3').innerText,tekst:pg?pg.innerText.replace(/\s+/g,' ').trim():dz?el.querySelector('.two2').innerText.replace(/\s+/g,' ').trim():'',rid:null,lb:dz?'Що ти про це знаєш?':'Що тут написано?'},null,b)})}
/* правки до окремих рядків досьє */
const PEN='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const stamp=()=>{const d=new Date,z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}_${[...crypto.getRandomValues(new Uint8Array(3))].map(x=>x.toString(16).padStart(2,'0')).join('')}`};
function edits(v,k){const it=[],add=(el,rozdil,nazva='')=>{if(el)it.push({el,rozdil,nazva,tekst:el.innerText.replace(/\s+/g,' ').trim(),rid:el.querySelector('a[href^="#/l/"]')?.getAttribute('href').slice(4)||null})};
  add(v.querySelector('h1'),'Ім’я');add(v.querySelector('.rel'),'Ким доводиться');
  v.querySelectorAll('dl.sheet>div').forEach(e=>add(e,'Основне',e.querySelector('dt').innerText));
  v.querySelectorAll('.sec').forEach(q=>{const h=q.querySelector('h2').innerText;
    if(q.querySelector('.fam'))q.querySelectorAll('.fam li').forEach(e=>add(e,h,e.parentNode.previousElementSibling?.innerText||''));
    else if(q.querySelector('.zv'))q.querySelectorAll('.zv').forEach(e=>add(e,h,e.querySelector('strong').innerText));
    else if(q.querySelector('.scan'))q.querySelectorAll('.scan').forEach(e=>{const w=document.createElement('div');w.className='sw';e.before(w);w.append(e);add(w,h)});
    else q.querySelectorAll(q.classList.contains('md')?':scope>p,li':'li,:scope>p').forEach(e=>add(e,h))});
  it.forEach(t=>{const b=document.createElement('button');b.type='button';b.className='ed';b.innerHTML=PEN;b.setAttribute('aria-label','Запропонувати правку: '+(t.nazva||t.tekst).slice(0,80));b.title='Запропонувати правку';t.el.classList.add('ehost');t.el.append(b);b.onclick=()=>fix(t,k,b)})}
function fix(t,k,b){const old=$('.fx');if(old){const same=old.previousElementSibling===t.el;if(!same&&old.querySelector('textarea')?.value.trim()&&!confirm('Закрити почату правку? Текст зникне.'))return;old.remove();document.querySelector('.ehost.on')?.classList.remove('on');if(same)return}
  const li=t.el.tagName==='LI',f=document.createElement(li?'li':'div');f.className='fx add';t.el.classList.add('on');const end=()=>{f.remove();t.el.classList.remove('on');b.focus()};
  f.innerHTML=`<form novalidate><label for="fxt">${t.lb||'Що тут виправити?'}</label><textarea id="fxt" rows="3" placeholder="${t.lb?'':'Напиши, як правильно'}"></textarea><label for="fxs">Звідки це відомо</label><input id="fxs" type="text" placeholder="Можна не заповнювати"><div class="acts"><button class="main">${k?'Надіслати правку':'Надіслати'}</button><button type="button" class="btn">Скасувати</button></div><p class="am" role="status"></p></form>`;
  t.el.after(f);const T=$('#fxt',f),S=$('#fxs',f),m=$('.am',f),snd=$('.main',f);T.focus();f.scrollIntoView({block:'nearest'});$('.btn',f).onclick=end;let id,sent;
  $('form',f).onsubmit=async e=>{e.preventDefault();const say=x=>m.textContent=x;if(!T.value.trim()){say('Напиши, що треба виправити.');return T.focus()}if(!D.bx)return say('Надсилання ще не ввімкнено. Напиши поки що особисто: '+D.hn+'.');
    const key=T.value+'|'+S.value;if(key!==sent){sent=key;id=stamp()}snd.disabled=true;say('Надсилаю…');
    const J={id,nadislav:{id:ME,imia:nm(ME)},chas:new Date().toISOString(),typ:k?'pravka':'vidpovid',liudyna:k?{id:k,imia:nm(k)}:null,punkt:{rozdil:t.rozdil,nazva:t.nazva||null,zaraz:t.tekst,pro_koho:t.rid?{id:t.rid,imia:nm(t.rid)}:null},tekst:T.value.trim(),zvidky:S.value.trim(),faily:[]};
    try{await put(id+'/dani.json',await B64(new Blob([JSON.stringify(J,null,1)])));f.innerHTML=`<p class="done" role="status" tabindex="-1">Дякую! ${k?'Правку':'Відповідь'} надіслано. Вона з’явиться на сайті після перевірки.</p>`;f.className='fx';$('.done',f).focus();t.el.classList.remove('on')}
    catch(x){snd.disabled=false;say(x.message==='auth'?'Скринька не приймає повідомлення. Напиши про це: '+D.hn+'.':'Не вдалося надіслати. Перевір інтернет і натисни ще раз. Текст залишився тут.')}}}
/* додати */
const B64=b=>new Promise((y,n)=>{const f=new FileReader;f.onload=()=>y(f.result.split(',')[1]);f.onerror=n;f.readAsDataURL(b)});
async function shrink(f){if(!/^image\//.test(f.type)||f.type==='image/gif')return[f,(f.name.match(/\.([a-z0-9]{2,5})$/i)?.[1]||'bin').toLowerCase()];
  try{const b=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,3000/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);
    const o=await new Promise(y=>c.toBlob(y,'image/jpeg',.88));if(o)return[o,'jpg']}catch{}return[f,(f.name.match(/\.([a-z0-9]{2,5})$/i)?.[1]||'img').toLowerCase()]}
async function put(path,b64){const B=D.bx,u=`https://api.github.com/repos/${B.r}/contents/${path}`,h={Authorization:'Bearer '+B.t,Accept:'application/vnd.github+json'};
  for(let n=0;;n++){let q;try{q=await fetch(u,{method:'PUT',headers:h,body:JSON.stringify({message:'Нове від рідні',content:b64})})}catch{throw Error('net')}
    if(q.ok||q.status===422)return;if((q.status===409||q.status>=500)&&n<4){await new Promise(y=>setTimeout(y,600*(n+1)));continue}throw Error(q.status===401||q.status===403||q.status===404?'auth':'net')}}
function choose(box,label,init,cb){let cur=init;const show=()=>{box.innerHTML=cur?`<div class="chosen"><span><b>${esc(nm(cur))}</b> ${esc(P[cur].l)}</span><button type="button">Змінити</button></div>`:`<input type="search" placeholder="Почни писати ім’я" aria-label="${esc(label)}"><div class="opts"></div>`;cb(cur);
    if(cur)return box.querySelector('button').onclick=()=>{cur=null;show();box.querySelector('input').focus()};
    const o=box.querySelector('.opts');box.querySelector('input').oninput=e=>{const w=fold(e.target.value).split(/\s+/).filter(Boolean);
      o.innerHTML=w.length?D.o.filter(k=>w.every(x=>fold(P[k].q).includes(x))).slice(0,8).map(k=>`<button type="button" class="row me" data-k="${k}"><b>${esc(nm(k))}</b><span>${esc(P[k].l||P[k].p.map(x=>P[x].g).join(' і '))}</span></button>`).join('')||'<p>Не знайдено. Вибери «Нова людина».</p>':'';
      o.querySelectorAll('.me').forEach(b=>b.onclick=()=>{cur=b.dataset.k;show()})}};show()}
function add(v,k0){const st={who:P[k0]?k0:null,rel:null,files:[],id:null,done:new Set};
  const fld=(id,t,h='',x='')=>`<label for="${id}">${t}</label>${h?`<p class="tip">${h}</p>`:''}<input id="${id}" type="text" ${x}>`;
  v.innerHTML=`<form class="page add" id="af" novalidate><h1>Додати</h1><p>Напиши, що знаєш, або додай фото й документи. Усе спершу перевірять, а потім внесуть у дерево.</p>
  <fieldset><legend>Про кого це?</legend><div class="seg"><label><input type="radio" name="t" value="old" checked><span>Людина з дерева</span></label><label><input type="radio" name="t" value="new"><span>Нова людина</span></label></div></fieldset>
  <div id="told"></div>
  <div id="tnew" hidden>${fld('n1','Ім’я та по батькові')}${fld('n2','Прізвище')}${fld('n3','Дівоче прізвище','Якщо знаєш і воно інше.')}<label for="n4">Ким доводиться</label><div class="two"><select id="n4"><option value="">Вибери</option><option>син</option><option>донька</option><option>батько</option><option>мати</option><option>брат</option><option>сестра</option><option>чоловік</option><option>дружина</option><option>інше</option></select></div><label>Кому саме</label><div id="trel"></div>${fld('n5','Коли народилася людина','Можна приблизно: «1935» або «перед війною».')}${fld('n6','Де народилася')}${fld('n7','Коли померла','Якщо людина жива, лиши порожнім.')}</div>
  <label for="tx">Що знаєш</label><p class="tip">Дати, імена, спогади, професія, переїзди. Пиши як розповідаєш.</p><textarea id="tx" rows="6"></textarea>
  ${fld('sr','Звідки це відомо','Наприклад: пам’ятаю сама, паспорт, напис на пам’ятнику.')}
  <label for="fl">Фото й документи</label><p class="tip">Можна кілька одразу, до 20 МБ кожен.</p><label class="btn pick" for="fl">Вибрати файли</label><input id="fl" type="file" multiple accept="image/*,application/pdf" class="vh"><ul id="fs"></ul>
  <p class="from">Надсилає: ${esc(nm(ME))}. <button type="button" class="out" id="chg" style="margin:0;padding:0">Це не я</button></p>
  <button class="main" id="snd">Надіслати</button><p id="am" role="status"></p></form>`;
  choose($('#told'),'Людина з дерева',st.who,k=>st.who=k);choose($('#trel'),'Кому доводиться',null,k=>st.rel=k);$('#chg').onclick=who;
  const isNew=()=>$('#af').t.value==='new';$('#af').querySelectorAll('[name=t]').forEach(x=>x.onchange=()=>{$('#tnew').hidden=!isNew();$('#told').hidden=isNew()});
  const draw=()=>{$('#fs').innerHTML=st.files.map((f,i)=>`<li><span>${esc(f.name)}</span><button type="button" data-n="${i}" aria-label="Прибрати ${esc(f.name)}">Прибрати</button></li>`).join('');$('#fs').querySelectorAll('button').forEach(b=>b.onclick=()=>{st.files.splice(b.dataset.n,1);st.id=null;st.done.clear();draw()})};
  $('#fl').onchange=e=>{const big=[];for(const f of e.target.files)f.size>20*1048576?big.push(f.name):st.files.push(f);e.target.value='';st.id=null;st.done.clear();say(big.length?'Завеликі файли не додано: '+big.join(', '):'');draw()};
  const say=(t,ok)=>{const m=$('#am');m.textContent=t;m.className=ok?'ok':''};const val=i=>$('#'+i).value.trim();
  $('#af').onsubmit=async e=>{e.preventDefault();if(!D.bx)return say('Надсилання ще не ввімкнено. Напиши поки що особисто: '+D.hn+'.');
    const nw=isNew();if(!nw&&!st.who)return say('Вибери, про кого це, або познач «Нова людина».');if(nw&&!val('n1')&&!val('n2'))return say('Напиши ім’я або прізвище нової людини.');if(!nw&&!val('tx')&&!st.files.length)return say('Напиши щось або додай файл.');
    const b=$('#snd');b.disabled=true;const d=new Date,z=n=>String(n).padStart(2,'0');
    st.id??=`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}_${[...crypto.getRandomValues(new Uint8Array(3))].map(x=>x.toString(16).padStart(2,'0')).join('')}`;
    const J={id:st.id,nadislav:{id:ME,imia:nm(ME)},chas:d.toISOString(),typ:nw?'nova_liudyna':'pro_liudynu',liudyna:nw?null:{id:st.who,imia:nm(st.who)},nova:nw?{imia:val('n1'),prizvyshche:val('n2'),divoche:val('n3'),kym:val('n4'),komu:st.rel&&{id:st.rel,imia:nm(st.rel)},narodzhennia:val('n5'),de:val('n6'),smert:val('n7')}:null,tekst:val('tx'),zvidky:val('sr'),faily:[]};
    try{for(let i=0;i<st.files.length;i++){say(`Надсилаю файл ${i+1} з ${st.files.length}…`,1);const[o,x]=await shrink(st.files[i]),n=`${z(i+1)}.${x}`;if(!st.done.has(n)){await put(st.id+'/'+n,await B64(o));st.done.add(n)}J.faily.push({fail:n,nazva:st.files[i].name})}
      say('Зберігаю…',1);await put(st.id+'/dani.json',await B64(new Blob([JSON.stringify(J,null,1)])));
      v.innerHTML=`<div class="page add"><h1>Дякую!</h1><p>Надіслано про: ${esc(nw?[J.nova.imia,J.nova.prizvyshche].filter(Boolean).join(' '):nm(st.who))}. На сайті це з’явиться після перевірки.</p><div class="acts"><button class="btn" id="more">Додати ще</button><a class="btn" href="#/d">До дерева</a></div></div>`;v.scrollTop=0;$('#more').onclick=()=>add(v)}
    catch(x){say(x.message==='auth'?'Скринька не приймає повідомлення. Напиши про це: '+D.hn+'. Текст залишився тут.':'Не вдалося надіслати. Перевір інтернет і натисни «Надіслати» ще раз. Усе, що ти ввів, залишилося тут.');b.disabled=false}}}
function map(v){const M=D.mp,pj=(a,o)=>[(o-30.135)*1434,(49.405-a)*2200],near=M.v.filter(x=>!x.off).map(x=>({...x,c:pj(x.a,x.o)}));
  v.innerHTML=`<div class="page"><h1>Наші села</h1><p>${esc(M.in)}</p><div class="sheet map"><svg viewBox="0 0 470 285" role="img" aria-label="Схема розташування сіл"><path d="M${M.rv.map(r=>pj(...r).map(n=>n.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="#6f9fb5" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${near.map((p,i)=>`<g class="pl" data-v="${i}"><circle cx="${p.c[0]}" cy="${p.c[1]}" r="${p.big?9:6}" fill="${p.big?'#452c8c':'#4c6153'}"/><text x="${p.c[0]+(p.dx||0)}" y="${p.c[1]+6+(p.dy||0)}" font-size="${p.big?20:16}" text-anchor="${p.an||'start'}">${esc(p.n)}</text></g>`).join('')}</svg>${M.v.map((p,i)=>`<div class="vil" id="v${i}"><h2>${esc(p.n)}</h2><p>${esc(p.t)}</p>${p.q?`<a href="#/s" data-q="${esc(p.q)}">Люди з цього села</a> &nbsp; `:''}<a href="https://www.openstreetmap.org/?mlat=${p.a}&mlon=${p.o}#map=14/${p.a}/${p.o}" target="_blank" rel="noopener noreferrer">Відкрити карту</a></div>`).join('')}</div></div>`;
  v.querySelectorAll('[data-q]').forEach(a=>a.onclick=()=>{Q=a.dataset.q});
  v.querySelectorAll('.pl').forEach(g=>g.onclick=()=>$('#v'+g.dataset.v).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'}))}
boot();
