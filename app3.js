/* نور الأئمة — منطق اللعبة */
const $=id=>document.getElementById(id);
let L=[],G,S={stars:{},coins:50,hints:3,snd:1};
try{Object.assign(S,JSON.parse(localStorage.getItem('nq')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('nq',JSON.stringify(S))}catch(e){}};
const norm=s=>s.replace(/\s/g,'');
const D=n=>n<=33?0:n<=66?1:2;
const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ===== الصوت (WebAudio) ===== */
let AC;
function tone(f,d=.15,ty='sine',v=.15,t0=0){if(!S.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+t0;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
const SFX={
 tap:()=>tone(520,.07,'triangle'),btn:()=>tone(400,.06,'square',.05),
 ok:()=>{tone(660,.12);tone(880,.18,'sine',.15,.1)},
 bad:()=>tone(180,.25,'sawtooth',.08),
 win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.25,'triangle',.15,i*.1)),
 chime:()=>[880,1175,1568,2093].forEach((f,i)=>tone(f,.5,'sine',.1,i*.12))};

/* ===== شاشة البداية ===== */
for(let i=0;i<26;i++){const s=document.createElement('span');s.className='sp';s.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${1+Math.random()*2}s`;$('splash').appendChild(s)}
setTimeout(SFX.chime,500);
$('go').onclick=()=>{SFX.chime();$('splash').style.opacity=0;setTimeout(()=>$('splash').remove(),500);home()};

const show=id=>document.querySelectorAll('.scr').forEach(e=>e.classList.toggle('on',e.id==id));
function toast(t){const e=$('ts');e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2200)}

/* ===== القائمة والمراحل ===== */
function home(){
 show('home');
 $('co').textContent=S.coins;$('hi').textContent=S.hints;
 $('st').textContent=Object.values(S.stars).reduce((a,b)=>a+b,0);
 $('sn').textContent=S.snd?'🔊':'🔇';
 if(!L.length){$('lvs').innerHTML='<p class="q">تعذّر تحميل levels.json — شغّل اللعبة عبر GitHub Pages أو خادم محلي.</p>';return}
 let h='';
 ['سهل','متوسط','متقدم'].forEach((nm,g)=>{
  h+=`<h3>${nm}</h3><div class="grid">`;
  L.filter(l=>D(l.id)==g).forEach(l=>{
   const s=S.stars[l.id]||0,u=l.id==1||S.stars[l.id-1];
   h+=`<button class="lv ${u?(s?'':'cur'):'lock'}" data-i="${l.id}">${u?l.id:'🔒'}<small>${'★'.repeat(s)}</small></button>`});
  h+='</div>'});
 $('lvs').innerHTML=h}
$('lvs').onclick=e=>{const b=e.target.closest('.lv');if(!b)return;
 if(b.classList.contains('lock')){SFX.bad();return toast('أكمل المرحلة السابقة أولاً')}
 SFX.btn();play(+b.dataset.i)};
$('sn').onclick=()=>{S.snd=S.snd?0:1;save();$('sn').textContent=S.snd?'🔊':'🔇';SFX.btn()};
$('back').onclick=()=>{SFX.btn();home()};

/* ===== بناء المرحلة ===== */
function play(n){
 const l=L[n-1];G={l,n,wrong:0,sel:[],found:[],hid:[]};
 let T=[];
 if(l.type=='syllables')T=l.elements.slice();
 else if(l.type!='proverb'){
  const cnt=a=>{const m={};[...a].forEach(c=>m[c]=(m[c]||0)+1);return m},need={};
  l.answers.forEach(a=>{const m=cnt(norm(a));for(const c in m)need[c]=Math.max(need[c]||0,m[c])});
  if(l.type=='wheel'||l.type=='scattered'){const m=cnt(l.elements);for(const c in m)need[c]=Math.max(need[c]||0,m[c])}
  if(l.type=='image_clue'){let k=3;const ds=/\d/.test(l.answers[0])?'0123456789':'ابتجحدرسشعفقكلمنهوي';sh([...ds]).forEach(c=>{if(k>0&&!need[c]){need[c]=1;k--}})}
  for(const c in need)for(let i=0;i<need[c];i++)T.push(c)}
 G.T=sh(T).map(t=>({t,u:0}));
 $('gt').textContent='المرحلة '+n;$('hint').textContent='💡 '+S.hints;
 show('game');draw()}

function draw(){
 const l=G.l;$('q').textContent=l.question;let h='';
 if(l.type=='image_clue')h+='<div class="row">'+l.elements.map(e=>`<span class="chip">🔍 ${e}</span>`).join('')+'</div>';
 if(l.type=='proverb'){
  h+='<div class="opts">'+l.elements.map((e,i)=>G.hid.includes(i)?'':`<button class="b g op" data-i="${i}">${e}</button>`).join('')+'</div>';
 }else{
  h+=l.answers.map((a,i)=>`<div class="row">${[...norm(a)].map(c=>G.found.includes(i)?`<i class="bx f">${c}</i>`:'<i class="bx"></i>').join('')}</div>`).join('');
  h+=`<div id="cur" class="cur">${G.sel.map(i=>`<span class="chip">${G.T[i].t}</span>`).join('')||'<span class="ph">اضغط على الحروف…</span>'}</div>`;
  h+='<div class="tray">'+G.T.map((k,i)=>`<button class="tk ${k.u?'u':''}" data-i="${i}">${k.t}</button>`).join('')+'</div>';
  h+='<div class="row"><button class="b g" id="clr">مسح ✕</button><button class="b" id="ok">تأكيد ✓</button></div>'}
 $('gb').innerHTML=h}

$('gb').onclick=e=>{const t=e.target.closest('button');if(!t)return;
 if(t.classList.contains('op')){
  const i=+t.dataset.i;
  if(norm(G.l.elements[i])==norm(G.l.answers[0])){SFX.ok();setTimeout(win,400)}
  else{G.wrong++;SFX.bad();t.classList.add('x','shake');t.disabled=true}
 }else if(t.classList.contains('tk')){
  const i=+t.dataset.i;if(G.T[i].u)return;G.T[i].u=1;G.sel.push(i);SFX.tap();draw()
 }else if(t.id=='clr'){G.sel.forEach(i=>G.T[i].u=0);G.sel=[];SFX.btn();draw()}
 else if(t.id=='ok')check()};

function check(){
 const l=G.l,s=G.sel.map(i=>G.T[i].t).join('');if(!s)return;
 const j=l.answers.findIndex((a,i)=>norm(a)==s&&!G.found.includes(i));
 G.sel.forEach(i=>G.T[i].u=0);G.sel=[];
 if(j>=0){G.found.push(j);SFX.ok();draw();if(G.found.length==l.answers.length)setTimeout(win,500)}
 else{G.wrong++;SFX.bad();draw();$('cur').classList.add('shake')}}

/* ===== التلميح ===== */
$('hint').onclick=()=>{
 const l=G.l;
 if(S.hints>0)S.hints--;else if(S.coins>=20)S.coins-=20;else return toast('لا تلميحات ولا عملات كافية');
 save();G.wrong++;$('hint').textContent='💡 '+S.hints;
 if(l.type=='proverb'){
  const w=l.elements.map((e,i)=>i).filter(i=>norm(l.elements[i])!=norm(l.answers[0])&&!G.hid.includes(i));
  if(w.length)G.hid.push(w[0]);draw()
 }else if(l.answers.length>1){
  const j=l.answers.findIndex((a,i)=>!G.found.includes(i));
  if(j>=0)G.found.push(j);SFX.ok();draw();
  if(G.found.length==l.answers.length)setTimeout(win,500)
 }else{const a=norm(l.answers[0]);toast(`تبدأ بـ «${a.slice(0,2)}» وعدد حروفها ${a.length}`)}};

/* ===== الفوز والمكافآت ===== */
function win(){
 const s=G.wrong==0?3:G.wrong<=2?2:1;
 S.stars[G.n]=Math.max(S.stars[G.n]||0,s);S.coins+=s*10;save();SFX.win();confet();
 $('mc').innerHTML=`<div class="ttl" style="font-size:1.8rem">أحسنت! 🎉</div>
 <div style="font-size:2rem;color:var(--gold)">${'★'.repeat(s)}${'☆'.repeat(3-s)}</div>
 <p>${G.l.info}</p><p>+${s*10} 🪙</p>
 <button id="gift" class="b g" style="font-size:2.2rem">🎁</button><p id="gm">افتح الهدية!</p>
 <div class="row"><button class="b g" id="mh">القائمة</button>${G.n<L.length?'<button class="b" id="nx">التالية ➜</button>':''}</div>`;
 $('md').classList.add('on')}
$('md').onclick=e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id=='gift'&&!t.dataset.o){
  t.dataset.o=1;const hint=Math.random()<.4;
  if(hint)S.hints++;else S.coins+=25;save();
  t.textContent=hint?'💡':'🪙';t.classList.add('pop');
  $('gm').textContent=hint?'+1 تلميح!':'+25 عملة!';SFX.ok();confet()
 }else if(t.id=='mh'){$('md').classList.remove('on');home()}
 else if(t.id=='nx'){$('md').classList.remove('on');play(G.n+1)}};

function confet(){
 const c=$('cv'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
 const P=Array.from({length:130},()=>({x:Math.random()*c.width,y:-Math.random()*c.height/2,vx:Math.random()*4-2,vy:2+Math.random()*4,s:6+Math.random()*6,c:`hsl(${Math.random()*360},80%,60%)`,r:Math.random()*6}));
 let f=0;(function a(){x.clearRect(0,0,c.width,c.height);
  P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.r+=.2;x.fillStyle=p.c;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore()});
  if(++f<170)requestAnimationFrame(a);else x.clearRect(0,0,c.width,c.height)})()}

/* ===== تحميل المراحل ===== */
fetch('levels.json').then(r=>r.json()).then(d=>{L=d;if($('home').classList.contains('on'))home()}).catch(()=>{});
/* تم تصميم هذه اللعبة بواسطة: عمار عبد الله العبد الله كمصمم ومطور للعبة. */
