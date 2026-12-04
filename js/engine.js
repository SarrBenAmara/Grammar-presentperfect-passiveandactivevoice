/* The Grammar Laboratory – playback engine
   Scenes are sequences of small steps. Each step may change the picture (act),
   speak a line (say) or run a question (quiz). Seeking rebuilds a scene by
   replaying earlier acts instantly, so every control stays in sync. */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const stage=$('#stage'), viewport=$('#viewport'), player=$('#player');
const bc=$('#bc'), full=$('#full'), qz=$('#qz'), sarra=$('#sarra'), bubbleEl=$('#bubble');
const subsEl=$('#subs'), subSpan=$('#subs span');
const SCENES=window.LESSON.scenes;
const AUDIO=window.AUDIO_MANIFEST||{};

/* ---------- state ---------- */
const P={si:0,k:0,acted:false,playing:false,started:false,mode:'watch',speed:1,vol:1,muted:false,subs:true,
  token:0,stars:0,answered:{},stepT0:0,frozen:0,ended:false};
let scale=1;

/* ---------- helpers ---------- */
const words=t=>String(t).replace(/<[^>]+>/g,' ').trim().split(/\s+/).filter(Boolean).length;
const estSay=t=>words(t)/2.45+0.35;
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(16);}
function splitSentences(t){
  const out=[];let cur='';
  const parts=t.split(/([.!?…]+["”’]?\s+)/);
  for(let i=0;i<parts.length;i+=2){cur+=parts[i]+(parts[i+1]||'');
    if(parts[i+1]&&(cur.length>28||i+2>=parts.length)){out.push(cur.trim());cur='';}}
  if(cur.trim())out.push(cur.trim());
  return out.length?out:[t];
}
const DUR=window.AUDIO_DUR||{};
function lineEst(t){const d=DUR[hash(t)];return d?d+0.25:estSay(t);}
function stepEst(st){
  if(st.quiz){const q=st.quiz;return (q.ask?lineEst(q.ask):0)+(q.cd||6)+(q.explain?lineEst(q.explain):0)+2.5;}
  let e=0; if(st.say)e+=lineEst(st.say); if(st.wait)e+=st.wait; e+=(st.hold!=null?st.hold:(st.say?0.5:0));
  return Math.max(e,0.4);
}
/* timeline */
const T=[];let TOTAL=0;
SCENES.forEach((sc,i)=>{const row={start:TOTAL,steps:[]};sc.steps.forEach(st=>{row.steps.push(TOTAL);TOTAL+=stepEst(st);});TOTAL+=1.4;row.end=TOTAL;T.push(row);});
const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};

/* cancellable waits */
const pend=new Set();
function sleep(sec,tok,raw){return new Promise(res=>{
  if(tok!==P.token)return res(false);
  const o={res};o.t=setTimeout(()=>{pend.delete(o);res(tok===P.token);},sec*1000/(raw?1:P.speed));pend.add(o);});}
function cancelWaits(){pend.forEach(o=>{clearTimeout(o.t);o.res(false);});pend.clear();if(P.answer){const a=P.answer;P.answer=null;a(null);}}

/* ---------- sound effects (Web Audio, generated) ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC;}
function tone(f,d,type,g,when=0,f2){const a=ac();if(!a||P.muted)return;const o=a.createOscillator(),G=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,a.currentTime+when);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a.currentTime+when+d);
  G.gain.setValueAtTime(0,a.currentTime+when);G.gain.linearRampToValueAtTime(g*P.vol,a.currentTime+when+.015);G.gain.exponentialRampToValueAtTime(.0001,a.currentTime+when+d);o.connect(G).connect(a.destination);o.start(a.currentTime+when);o.stop(a.currentTime+when+d+.05);}
function noise(d,g,f1,f2){const a=ac();if(!a||P.muted)return;const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;
  const s=a.createBufferSource();s.buffer=b;const F=a.createBiquadFilter();F.type='bandpass';F.Q.value=1.2;F.frequency.setValueAtTime(f1,a.currentTime);F.frequency.exponentialRampToValueAtTime(f2,a.currentTime+d);
  const G=a.createGain();G.gain.setValueAtTime(0,a.currentTime);G.gain.linearRampToValueAtTime(g*P.vol,a.currentTime+d*.4);G.gain.linearRampToValueAtTime(0,a.currentTime+d);s.connect(F).connect(G).connect(a.destination);s.start();}
const SFX={
  whoosh:()=>noise(1.1,.16,300,3000),
  blip:()=>tone(880,.12,'sine',.05),
  pop:()=>tone(520,.12,'triangle',.07,0,980),
  been:()=>{tone(392,.5,'sine',.06);tone(587,.5,'sine',.05,.1);tone(784,.7,'sine',.05,.2);},
  ding:()=>{tone(784,.35,'sine',.08);tone(1175,.5,'sine',.07,.12);},
  buzz:()=>tone(140,.35,'square',.04),
  tick:()=>tone(1300,.05,'square',.025),
  scan:()=>tone(300,1.2,'sawtooth',.02,0,900),
  bubbles:()=>{for(let i=0;i<5;i++)tone(500+Math.random()*500,.08,'sine',.03,i*.09,900+Math.random()*400);}
};
function sfx(n){if(!S.fast&&SFX[n])SFX[n]();}

/* ---------- voice ---------- */
let voice=null;
function pickVoice(){
  if(!('speechSynthesis' in window))return;
  const vs=speechSynthesis.getVoices();if(!vs.length)return;
  const pref=['Sonia','Libby','Hazel','Google UK English Female','Serena','Kate','Martha','Stephanie','Moira','Fiona'];
  const gb=vs.filter(v=>/en[-_]GB/i.test(v.lang));
  voice=null;
  for(const p of pref){const v=gb.find(v=>v.name.includes(p))||vs.find(v=>v.name.includes(p)&&/^en/i.test(v.lang));if(v){voice=v;break;}}
  if(!voice)voice=gb.find(v=>/female/i.test(v.name))||gb[0]||vs.find(v=>/^en/i.test(v.lang))||null;
}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}
let curAudio=null;
function stopVoice(){try{if('speechSynthesis' in window)speechSynthesis.cancel();}catch(e){}if(curAudio){voGen++;curAudio.pause();curAudio=null;}sarra.classList.remove('talk');}
function setSub(t){subSpan.innerHTML=t||'';subSpan.classList.toggle('has',!!t);}
function ttsText(t){return t.replace(/<[^>]+>/g,'').replace(/\bV3\b/g,'V three').replace(/\bV2\b/g,'V two').replace(/\bV1\b/g,'V one').replace(/have\s*\/\s*has/gi,'have or has').replace(/\s*\+\s*/g,', plus, ').replace(/→/g,' becomes ').replace(/-ed\b/g,' E D').replace(/✗/g,'').replace(/✓/g,'');}

async function say(text,tok,spoken){
  if(!text)return true;
  const chunks=splitSentences(text);
  sarra.classList.add('talk');
  let ok=true;
  const key=hash(text), file=AUDIO[key];
  if(file&&!P.muted){ok=await playFile(file.startsWith('data:')?file:'audio/'+file,chunks,tok);if(ok==='fail')ok=await speakChunks(chunks,tok,spoken);}
  else ok=await speakChunks(chunks,tok,spoken);
  if(tok===P.token){sarra.classList.remove('talk');}
  return ok;
}
const VO=new Audio();VO.preload='auto';
function unlockVO(){try{const f=Object.values(AUDIO)[0];if(!f)return;const g=voGen;VO.muted=true;VO.src=f.startsWith('data:')?f:'audio/'+f;const p=VO.play();const done=()=>{if(voGen===g)VO.pause();VO.muted=false;};if(p&&p.then)p.then(done).catch(()=>{VO.muted=false;});else done();}catch(e){}}
let voGen=0;
function playFile(src,chunks,tok){return new Promise(res=>{
  const a=VO;const my=++voGen;a.onended=a.onerror=a.onplaying=a.onpause=a.ontimeupdate=null;a.src=src;curAudio=a;a.playbackRate=P.speed;a.volume=P.vol;
  const lens=chunks.map(c=>c.length),tot=lens.reduce((x,y)=>x+y,0);let started=false;
  setSub(chunks[0]);
  a.ontimeupdate=()=>{if(!a.duration)return;const f=a.currentTime/a.duration*tot;let acc=0;for(let i=0;i<chunks.length;i++){acc+=lens[i];if(f<=acc){setSub(chunks[i]);break;}}};
  a.onplaying=()=>{started=true;};
  a.onended=()=>{if(my!==voGen)return;curAudio=null;setTimeout(()=>res(tok===P.token),180/P.speed);};
  a.onerror=()=>{if(my!==voGen)return;curAudio=null;res(started?tok===P.token:'fail');};
  a.onpause=()=>{if(my===voGen&&tok!==P.token)res(false);};
  a.play().catch(()=>res('fail'));
  const chk=setInterval(()=>{if(my!==voGen){clearInterval(chk);res(false);return;}if(tok!==P.token){clearInterval(chk);a.pause();res(false);} if(a.ended)clearInterval(chk);},250);
});}
function speakChunks(chunks,tok,spoken){return new Promise(res=>{
  const canTTS=('speechSynthesis' in window)&&!P.muted&&P.vol>0;
  let i=0;
  const next=async()=>{
    if(tok!==P.token)return res(false);
    if(i>=chunks.length)return res(true);
    const c=chunks[i++];setSub(c);
    const est=estSay(c);
    if(!canTTS){const ok=await sleep(est,tok);return ok?next():res(false);}
    const u=new SpeechSynthesisUtterance(ttsText(spoken&&chunks.length===1?spoken:c));
    u.lang='en-GB';if(voice)u.voice=voice;u.rate=Math.min(2,0.93*P.speed);u.pitch=1.03;u.volume=P.vol;
    let done=false,t0=performance.now();
    const fin=()=>{if(done)return;done=true;clearTimeout(to);
      /* if speech engine returned instantly (broken voice), keep reading time */
      const el=(performance.now()-t0)/1000*P.speed;const rest=Math.max(0,est*0.8-el);
      if(rest>0.3)sleep(rest,tok).then(ok=>ok?next():res(false));else setTimeout(next,140);};
    u.onend=fin;u.onerror=fin;
    const to=setTimeout(fin,(est*2.4+3)*1000/P.speed);
    try{speechSynthesis.speak(u);}catch(e){fin();}
  };
  next();
});}

/* ---------- scene toolkit (S) ---------- */
const DEF={s:'Subject',h:'have / has',b:'been',v:'V3',o:'Object',x:'',n:'',t:'',k:'',p:''};
function chip(t,c,lab,id,extra){return `<span class="chip ${c==='p'?'plain':c} ${extra||''}"${id?` data-id="${id}"`:''}><span class="ci"><b>${t}</b></span>${lab?`<em>${lab}</em>`:''}</span>`;}
function part(p){const m=p.match(/^([shbvoxntkp])(#[\w-]+)?(@[^:]*)?:([\s\S]*)$/);if(!m)return `<span class="w">${p}</span>`;
  return chip(m[4],m[1],m[3]!=null?m[3].slice(1):DEF[m[1]],m[2]?m[2].slice(1):'');}
function sent(m,cls,id){return `<div class="sent ${cls||''}"${id?` data-id="${id}"`:''}>${m.split('|').map(part).join('')}</div>`;}
function frag(html){const t=document.createElement('template');t.innerHTML=html.trim();return t.content;}
const S={
  fast:false,P,
  get bc(){return bc;},get full(){return full;},
  $:sel=>stage.querySelector(sel),$$:sel=>[...stage.querySelectorAll(sel)],
  c:id=>stage.querySelector(`[data-id="${id}"]`),
  sent,chip,part,
  add(html,parent){parent=typeof parent==='string'?S.c(parent)||S.$(parent):(parent||bc);const f=frag(html);const els=[...f.children];parent.appendChild(f);if(!S.fast)els.forEach(e=>{if(e.querySelector&&e.querySelector('.chip'))sfx('blip');});return els.length===1?els[0]:els;},
  set(html,parent){parent=parent||bc;parent.innerHTML='';return S.add(html,parent);},
  clear(){bc.innerHTML='';},
  board(on){stage.classList.toggle('boardOn',!!on);},
  sarra(pos){sarra.className=(pos||'');},
  bubble(t,turn){if(!t){bubbleEl.classList.remove('on');return;}bubbleEl.innerHTML=t;bubbleEl.classList.toggle('turn',!!turn);bubbleEl.classList.add('on');},
  anim(el,cls,keep){el=typeof el==='string'?S.c(el):el;if(!el)return;if(S.fast){if(keep)el.classList.add(cls);return;}
    el.style.animation='';el.querySelectorAll('.ci').forEach(c=>c.style.animation='');el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
    if(!keep)setTimeout(()=>el.classList.remove(cls),4200);},
  hl(...ids){ids.forEach(id=>S.anim(id,'hl'));sfx('pop');},
  cls(id,c,on=true){const el=typeof id==='string'?S.c(id):id;if(el)el.classList.toggle(c,on);return el;},
  flip(container,mutate,ms=1400){
    container=typeof container==='string'?S.c(container):container;
    if(S.fast){mutate();return;}
    const kids=[...container.children];const first=new Map(kids.map(k=>[k,k.getBoundingClientRect()]));
    mutate();
    [...container.children].forEach(k=>{const f=first.get(k);if(!f)return;const l=k.getBoundingClientRect();const dx=(f.left-l.left)/scale,dy=(f.top-l.top)/scale;if(Math.abs(dx)<1&&Math.abs(dy)<1)return;
      k.style.transition='none';k.style.transform=`translate(${dx}px,${dy}px)`;void k.offsetWidth;k.style.transition=`transform ${ms}ms cubic-bezier(.6,.05,.25,1)`;k.style.transform='';});
  },
  moveTo(id,beforeId,arc=true){const el=S.c(id),ref=beforeId?S.c(beforeId):null;const box=el.parentNode;
    S.flip(box,()=>{box.insertBefore(el,ref);});if(arc)S.anim(el,'arc');sfx('whoosh');},
  insert(containerId,html,beforeId,anim){const box=S.c(containerId)||S.$(containerId);const ref=beforeId?S.c(beforeId):null;const el=frag(html).firstElementChild;
    if(anim&&!S.fast)el.classList.add(anim);
    S.flip(box,()=>box.insertBefore(el,ref));if(anim==='beenin'&&!S.fast){el.querySelector('.ci').insertAdjacentHTML('beforeend','<i class="ring"></i>');sfx('been');}else sfx('pop');return el;},
  swap(id,txt,newCls){const el=S.c(id);const b=el.querySelector('b');const box=el.parentNode;
    if(S.fast){b.textContent=txt;}else{S.flip(box,()=>{b.innerHTML=`<span class="oldt">${b.textContent}</span><span class="newt" style="display:inline-block">${txt}</span>`;},900);sfx('pop');}
    if(newCls){el.classList.remove('s','h','b','v','o','x','n','t','k');el.classList.add(newCls);}},
  remove(id){const el=typeof id==='string'?S.c(id):id;if(!el)return;const box=el.parentNode;S.flip(box,()=>el.remove(),900);},
  sfx,
  confetti(){if(S.fast)return;const fx=$('#fx');const cols=['#3b82f6','#f59e0b','#a855f7','#22c55e','#14b8a6','#f472b6'];
    for(let i=0;i<70;i++){const d=document.createElement('i');d.className='confetti';d.style.left=(Math.random()*1920)+'px';d.style.background=cols[i%cols.length];d.style.animationDelay=(Math.random()*.6)+'s';d.style.animationDuration=(1.6+Math.random()*1.2)+'s';fx.appendChild(d);setTimeout(()=>d.remove(),3600);}},
  get mode(){return P.mode;}
};
window.S=S;

/* ---------- scene building & seeking ---------- */
function resetStage(){
  stage.classList.remove('clean');
  bc.innerHTML='';full.innerHTML='';qz.innerHTML='';qz.classList.remove('on');
  S.bubble(null);sarra.className='';setSub('');
}
function settle(){ /* freeze entrance animations of elements created during an instant rebuild */
  stage.querySelectorAll('#bc *, #full *').forEach(el=>{
    if(el.matches('.gear,.belt,.lamp,.loop,.loop *'))return;
    el.style.animation='none';
    if(el.classList.contains('draw')){el.style.strokeDashoffset='0';}
  });
}
function setScene(i){
  const sc=SCENES[i];resetStage();
  S.board(sc.board!==false);
  $('#chap').innerHTML=sc.chap?`<b>${sc.num||''}</b>${sc.chap}`:'';
  if(sc.setup)sc.setup(S);
  $('#sceneName').textContent=sc.title;
  buildChapMenu();
}
function seek(si,k,autoplay){
  const was=autoplay==null?P.playing:autoplay;
  stopAll();
  si=Math.max(0,Math.min(SCENES.length-1,si));
  const sc=SCENES[si];k=Math.max(0,Math.min(sc.steps.length,k));
  stage.classList.add('instant');
  S.fast=true;
  setScene(si);
  for(let j=0;j<k;j++){const st=sc.steps[j];if(st.act)st.act(S);if(st.quiz&&st.quiz.after)st.quiz.after(S);if(st.bubbleOff)S.bubble(null);}
  S.fast=false;
  settle();void stage.offsetWidth;
  requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.remove('instant')));
  P.si=si;P.k=k;P.acted=false;P.ended=false;P.frozen=(T[si].steps[k]!=null?T[si].steps[k]:T[si].end-1.4);
  updateUI();
  if(was)play();else showBigPlay(true);
}

/* ---------- main loop ---------- */
async function loop(tok){
  while(P.playing&&tok===P.token){
    const sc=SCENES[P.si];
    if(P.k>=sc.steps.length){
      if(P.si>=SCENES.length-1){finish();return;}
      const ok=await transition(P.si+1,tok);if(!ok)return;continue;
    }
    const st=sc.steps[P.k];
    if(!P.acted){if(st.act)st.act(S);P.acted=true;}
    P.stepT0=performance.now();
    let ok=true;
    if(st.bubble)S.bubble(st.bubble);
    if(st.quiz)ok=await runQuiz(st.quiz,tok);
    else{
      if(st.say)ok=await say(st.say,tok,st.tts);
      if(ok&&st.wait)ok=await sleep(st.wait,tok);
      if(ok)ok=await sleep(st.hold!=null?st.hold:(st.say?0.45:0),tok);
    }
    if(!ok||tok!==P.token)return;
    if(st.bubbleOff)S.bubble(null);
    if(!st.keepSub)setSub('');
    P.k++;P.acted=false;
  }
}
async function transition(ni,tok){
  const fx=$('#fx');const w=document.createElement('div');w.className='wipe';fx.appendChild(w);sfx('whoosh');
  let ok=await sleep(.55,tok,true);
  if(!ok){w.remove();return false;}
  setScene(ni);P.si=ni;P.k=0;P.acted=false;updateUI();
  ok=await sleep(.85,tok,true);setTimeout(()=>w.remove(),200);
  return ok;
}
function play(){
  if(P.playing)return;ac();
  if(P.ended){P.ended=false;seek(0,0,true);return;}
  P.playing=true;stage.classList.remove('paused');showBigPlay(false);updatePlayBtn();
  const tok=++P.token;loop(tok);
}
function stopAll(){P.playing=false;P.token++;cancelWaits();stopVoice();P.frozen=curTime();updatePlayBtn();}
function pause(){if(!P.playing)return;stopAll();stage.classList.add('paused');showBigPlay(true);}
function toggle(){P.playing?pause():play();}
function finish(){P.playing=false;P.ended=true;P.token++;updatePlayBtn();P.frozen=TOTAL;showBigPlay(false);
  const b=document.querySelector('#bigplay');b.classList.remove('hidden');b.querySelector('button').textContent='↺';}
function showBigPlay(on){const b=$('#bigplay');if(!P.started){b.classList.add('hidden');return;}b.querySelector('button').textContent='▶';b.classList.toggle('hidden',!on);}

/* ---------- quizzes ---------- */
const PRAISE=['Well done!','Excellent!','Brilliant!','Great job!','Perfect!'];
let praiseI=0;
function cdHTML(){return `<div class="cd"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" stroke-dasharray="314" stroke-dashoffset="0"/></svg><b></b></div>`;}
async function countdown(n,tok){
  const el=qz.querySelector('.cd');if(!el)return sleep(n,tok);el.style.display='';
  const fg=el.querySelector('.fg'),b=el.querySelector('b');
  for(let i=n;i>0;i--){b.textContent=i;fg.style.transition='none';fg.style.strokeDashoffset=314*(1-i/n);void fg.offsetWidth;fg.style.transition=`stroke-dashoffset ${1/P.speed}s linear`;fg.style.strokeDashoffset=314*(1-(i-1)/n);sfx('tick');
    const ok=await sleep(1,tok);if(!ok)return false;}
  b.textContent='0';return true;
}
function renderQuiz(q){
  qz.innerHTML='';qz.classList.add('on');
  const inter=P.mode==='inter';
  const head=`<div class="qhead">${inter?'<span class="yt">YOUR TURN</span>':'<span class="yt">THINK!</span>'}<span>${q.head||'Quick check'}</span></div>`;
  let body='';
  if(q.type==='choice'){
    body=`<div class="qprompt">${q.prompt}</div><div class="opts">${q.opts.map((o,i)=>`<button class="opt${inter?' live':''}" data-i="${i}"><span class="L">${'ABCD'[i]}</span><span class="tx">${o}<span class="why2"></span></span></button>`).join('')}</div>`;
  }else if(q.type==='order'){
    const tiles=q.tiles.split('|').map((t,i)=>`<button class="tile" data-i="${i}">${part(t)}</button>`);
    const order=q.shuffle||tiles.map((_,i)=>i);
    body=`<div class="qprompt">${q.prompt}</div><div class="slots"></div><div class="tray">${order.map(i=>tiles[i]).join('')}</div>`;
  }else if(q.type==='tap'){
    const ps=q.sent.split('|');
    body=`<div class="qprompt">${q.prompt}</div><div class="sent sm tapbox">${ps.map((p,i)=>`<span class="tapw${inter?' live':''}" data-i="${i}">${part(p)}</span>`).join('')}</div><div class="fixbox" style="margin-top:40px"></div>`;
  }
  const btns=inter?`<div class="qbtns"><button class="qbtn" data-a="show">Show me the answer</button>${q.type==='order'?'<button class="qbtn" data-a="reset">Clear</button>':''}</div>`:'';
  qz.innerHTML=`<div class="qcard">${q.num?`<div class="qscore">${q.num}</div>`:''}${head}${cdHTML()}${body}<div class="qend"></div>${btns}</div>`;
  if(inter)qz.querySelector('.cd').style.display='none';
}
function revealQuiz(q,chosenWrong){
  if(q.type==='choice'){
    qz.querySelectorAll('.opt').forEach((b,i)=>{b.classList.remove('live');
      if(i===q.ans)b.classList.add('right');else b.classList.add(chosenWrong&&chosenWrong.includes(i)?'wrong':'faded');
      if(q.why&&q.why[i])b.querySelector('.why2').innerHTML=(i===q.ans?'✓ ':'✗ ')+q.why[i];});
  }else if(q.type==='order'){
    const slots=qz.querySelector('.slots'),tray=qz.querySelector('.tray');
    qz.querySelectorAll('.slots .tile').forEach(t=>tray.appendChild(t));
    q.ans.forEach(i=>slots.appendChild(qz.querySelector(`.tile[data-i="${i}"]`)));
    slots.classList.add('ok');qz.querySelectorAll('.tray .tile').forEach(t=>t.style.opacity=.3);
  }else if(q.type==='tap'){
    const w=qz.querySelector(`.tapw[data-i="${q.ans}"] .chip`);if(w){w.classList.add('x','strike');}
    if(q.fix)qz.querySelector('.fixbox').innerHTML=`<div class="fixrow" style="justify-content:center"><span class="mark ok">✓</span>${sent(q.fix,'sm')}</div>`;
  }
  qz.querySelectorAll('.qbtns').forEach(b=>b.remove());
  if(q.explainShow!==false&&q.explain){qz.querySelector('.qend').innerHTML=`<div class="qexp">${q.show||q.explain}</div>`;}
}
async function animateOrder(q,tok){
  const slots=qz.querySelector('.slots');
  for(const i of q.ans){const t=qz.querySelector(`.tile[data-i="${i}"]`);S.flip(slots.parentNode,()=>slots.appendChild(t),700);sfx('blip');if(!await sleep(.6,tok))return false;}
  qz.querySelectorAll('.tray .tile').forEach(t=>t.style.opacity=.3);slots.classList.add('ok');return true;
}
function waitAnswer(q,tok){return new Promise(res=>{
  P.answer=res;let tries=0;const wrongs=[];
  const done=(v)=>{if(P.answer===res){P.answer=null;res(v);}};
  const miss=()=>{tries++;sfx('buzz');if(tries>=2){done({first:false,wrongs});}else{say('Not quite. Try again!',tok);}};
  qz.querySelector('[data-a="show"]')?.addEventListener('click',()=>done({first:false,wrongs,shown:true}));
  if(q.type==='choice'){
    qz.querySelectorAll('.opt').forEach(b=>b.addEventListener('click',()=>{if(!b.classList.contains('live'))return;const i=+b.dataset.i;
      if(i===q.ans)done({first:tries===0,correct:true,wrongs});else{b.classList.add('wrong');b.classList.remove('live');wrongs.push(i);S.anim(b,'shake');miss();}}));
  }else if(q.type==='order'){
    const slots=qz.querySelector('.slots'),tray=qz.querySelector('.tray');
    qz.querySelector('[data-a="reset"]')?.addEventListener('click',()=>{qz.querySelectorAll('.slots .tile').forEach(t=>tray.appendChild(t));});
    qz.querySelectorAll('.tile').forEach(t=>t.addEventListener('click',()=>{
      if(t.parentNode===slots){tray.appendChild(t);sfx('blip');return;}
      slots.appendChild(t);sfx('blip');
      const seq=[...slots.children].map(x=>+x.dataset.i);
      if(seq.length===q.ans.length){
        const txt=a=>a.map(i=>q.tiles.split('|')[i].replace(/^[a-z#@\w-]*:/,'').trim().toLowerCase()).join(' ');
        if(txt(seq)===txt(q.ans)){done({first:tries===0,correct:true,wrongs});}
        else{slots.classList.add('bad');setTimeout(()=>{slots.classList.remove('bad');if(P.answer===res)qz.querySelectorAll('.slots .tile').forEach(x=>tray.appendChild(x));},900);miss();}
      }}));
  }else if(q.type==='tap'){
    qz.querySelectorAll('.tapw').forEach(w=>w.addEventListener('click',()=>{if(!w.classList.contains('live'))return;const i=+w.dataset.i;
      if(i===q.ans)done({first:tries===0,correct:true,wrongs});else{S.anim(w.querySelector('.chip'),'shake');miss();}}));
  }
});}
async function runQuiz(q,tok){
  renderQuiz(q);S.board(true);
  const inter=P.mode==='inter';
  S.bubble(inter?'Your turn!':'Have a think…',inter);
  if(q.ask&&!await say(q.ask,tok))return false;
  let res;
  if(inter){
    res=await waitAnswer(q,tok);
    if(res===null)return false;
    const key=q.id||q.prompt;
    if(res.correct){if(res.first&&!P.answered[key]){P.answered[key]=1;P.stars++;const st=$('#stars');$('#starN').textContent=P.stars;S.anim(st,'pop');}
      sfx('ding');if(res.first)S.confetti();revealQuiz(q);S.bubble(PRAISE[praiseI%PRAISE.length]);if(!await say(PRAISE[praiseI++%PRAISE.length],tok))return false;}
    else{P.answered[key]=P.answered[key]||-1;if(q.type==='order'){qz.querySelectorAll('.slots .tile').forEach(t=>qz.querySelector('.tray').appendChild(t));if(!await animateOrder(q,tok))return false;}
      revealQuiz(q,res.wrongs);sfx('ding');S.bubble('Here’s the answer');if(!res.shown){if(!await say('Let’s look at the answer together.',tok))return false;}}
  }else{
    if(!await countdown(q.cd||6,tok))return false;
    qz.querySelector('.cd').style.display='none';
    if(q.type==='order'){if(!await animateOrder(q,tok))return false;}
    revealQuiz(q);sfx('ding');S.bubble('Answer');
  }
  if(q.type==='choice'||q.type==='tap'){}
  if(q.explain&&!await say(q.explain,tok))return false;
  if(!await sleep(q.post!=null?q.post:1.4,tok))return false;
  qz.classList.remove('on');qz.innerHTML='';S.bubble(null);
  if(q.after)q.after(S);
  return true;
}

/* ---------- UI ---------- */
function curTime(){
  if(!P.playing)return P.frozen;
  const base=T[P.si].steps[P.k]!=null?T[P.si].steps[P.k]:T[P.si].end-1.4;
  const st=SCENES[P.si].steps[P.k];const e=st?stepEst(st):1.4;
  return base+Math.min(e*0.98,(performance.now()-P.stepT0)/1000*P.speed);
}
function updatePlayBtn(){$('#cPlay').textContent=P.playing?'❚❚':'▶';}
function updateUI(){updatePlayBtn();buildChapMenu();$('#sceneName').textContent=SCENES[P.si].title;}
function tick(){
  const t=curTime();const f=Math.min(1,t/TOTAL);
  $('#pfill').style.width=(f*100)+'%';$('#pknob').style.left=(f*100)+'%';
  $('#time').textContent=fmt(t)+' / '+fmt(TOTAL);
  requestAnimationFrame(tick);
}
function timeToPos(t){
  for(let i=T.length-1;i>=0;i--)if(t>=T[i].start){const steps=T[i].steps;let k=0;for(let j=steps.length-1;j>=0;j--)if(t>=steps[j]){k=j;break;}return [i,k];}
  return [0,0];
}
(function progress(){
  const bar=$('#prog'),tip=$('#ptip');
  const ticks=$('#ticks');T.forEach((r,i)=>{if(!i)return;const e=document.createElement('i');e.style.left=(r.start/TOTAL*100)+'%';ticks.appendChild(e);});
  const at=e=>{const r=bar.getBoundingClientRect();const x=((e.touches?e.touches[0].clientX:e.clientX)-r.left)/r.width;return Math.max(0,Math.min(1,x))*TOTAL;};
  let drag=false;
  const go=t=>{if(!P.started)begin(P.mode,false);const [i,k]=timeToPos(t);seek(i,k);};
  bar.addEventListener('pointerdown',e=>{drag=true;bar.setPointerCapture(e.pointerId);});
  bar.addEventListener('pointerup',e=>{if(drag){drag=false;go(at(e));}});
  bar.addEventListener('pointermove',e=>{const t=at(e);const [i]=timeToPos(t);tip.style.display='block';tip.style.left=(t/TOTAL*100)+'%';tip.textContent=fmt(t)+' · '+SCENES[i].title;});
  bar.addEventListener('pointerleave',()=>{tip.style.display='none';});
  bar.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();stepBy(1);}if(e.key==='ArrowLeft'){e.preventDefault();stepBy(-1);}});
})();
function stepBy(d){let si=P.si,k=P.k+d;if(k<0){if(si>0){si--;k=SCENES[si].steps.length-1;}else k=0;}if(k>=SCENES[si].steps.length){if(si<SCENES.length-1){si++;k=0;}else k=SCENES[si].steps.length-1;}seek(si,k);}
function buildChapMenu(){const m=$('#chapMenu');m.innerHTML=SCENES.map((s,i)=>`<button data-i="${i}" class="${i===P.si?'cur':''}">${s.num?s.num+' · ':''}${s.title}</button>`).join('');}
$('#chapMenu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('#chapMenu').classList.add('hidden');if(!P.started)begin(P.mode,false);seek(+b.dataset.i,0,true);});
$('#cChap').onclick=e=>{e.stopPropagation();$('#chapMenu').classList.toggle('hidden');};
document.addEventListener('click',e=>{if(!e.target.closest('#chapMenu,#cChap'))$('#chapMenu').classList.add('hidden');});
$('#cPlay').onclick=()=>{if(!P.started)return begin('watch');toggle();};
$('#bigplay button').onclick=()=>play();
$('#cPrev').onclick=()=>{if(!P.started)begin(P.mode,false);seek(P.k>2?P.si:P.si-1,0);};
$('#cNext').onclick=()=>{if(!P.started)begin(P.mode,false);if(P.si<SCENES.length-1)seek(P.si+1,0);};
$('#cReplay').onclick=()=>{if(!P.started)begin(P.mode,false);seek(P.si,0,true);};
$('#cRestart').onclick=()=>{P.stars=0;P.answered={};$('#starN').textContent=0;if(!P.started)begin(P.mode,false);seek(0,0,true);};
$('#cMute').onclick=()=>{P.muted=!P.muted;$('#cMute').textContent=P.muted?'🔇':'🔊';if(P.muted){stopVoice();if(P.playing){stopAll();play();}}else if(P.playing){stopAll();play();}};
$('#cVol').oninput=e=>{P.vol=+e.target.value;if(curAudio)curAudio.volume=P.vol;$('#cMute').textContent=P.vol==0?'🔇':'🔊';};
$('#cCC').onclick=()=>{P.subs=!P.subs;$('#cCC').classList.toggle('on',P.subs);subsEl.classList.toggle('on',P.subs);};
$('#cSpeed').onchange=e=>{P.speed=+e.target.value;if(curAudio)curAudio.playbackRate=P.speed;else if(P.playing){P.frozen=curTime();stopAll();play();}};
function setMode(m){P.mode=m;player.classList.toggle('inter',m==='inter');stage.classList.toggle('inter',m==='inter');$('#cMode').textContent='Mode: '+(m==='inter'?'Interactive':'Watch');}
$('#cMode').onclick=()=>{setMode(P.mode==='inter'?'watch':'inter');if(qz.classList.contains('on')&&P.playing){stopAll();play();}};
$('#cFull').onclick=()=>{
  const d=document;
  if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return;}
  if(player.classList.contains('pfs')){player.classList.remove('pfs');fit();return;}
  const rq=player.requestFullscreen||player.webkitRequestFullscreen;
  if(rq){Promise.resolve(rq.call(player)).catch(()=>{player.classList.add('pfs');fit();});}else{player.classList.add('pfs');fit();}
};
document.addEventListener('fullscreenchange',()=>setTimeout(fit,50));
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,select'))return;
  const k=e.key.toLowerCase();
  if(k===' '){e.preventDefault();if(!P.started)begin('watch');else toggle();}
  else if(k==='n')$('#cNext').click();else if(k==='p')$('#cPrev').click();else if(k==='r')$('#cReplay').click();
  else if(k==='m')$('#cMute').click();else if(k==='c')$('#cCC').click();else if(k==='f')$('#cFull').click();
  else if(k==='arrowright'&&e.target!==$('#prog'))stepBy(1);else if(k==='arrowleft'&&e.target!==$('#prog'))stepBy(-1);
  else if(/^[abcd]$/.test(k)&&P.answer){const b=qz.querySelector(`.opt[data-i="${'abcd'.indexOf(k)}"]`);if(b)b.click();}
});

function fit(){scale=viewport.clientWidth/1920;stage.style.transform=`scale(${scale})`;}
window.addEventListener('resize',fit);fit();
if(window.ResizeObserver)new ResizeObserver(fit).observe(viewport);

function begin(mode,autoplay=true){
  setMode(mode);P.started=true;$('#start').classList.add('hidden');ac();unlockVO();
  if('speechSynthesis' in window){try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}catch(e){}}
  subsEl.classList.toggle('on',P.subs);
  if(autoplay)seek(0,0,true);
}
$('#bWatch').onclick=()=>begin('watch');
$('#bInter').onclick=()=>begin('inter');
subsEl.classList.add('on');
setScene(0);P.frozen=0;tick();
/* test hook */
window.__lab={P,seek,T,TOTAL,SCENES,play,pause,begin,stepEst};
})();
