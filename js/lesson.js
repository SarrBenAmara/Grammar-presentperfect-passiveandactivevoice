/* The Grammar Laboratory – Present Perfect Active & Passive
   Year 9 · Cambridge Global English · Unit 4: Science · Mrs Sarra Ben Amara
   Every scene is a list of small steps: act (picture), say (narration), quiz. */
(function(){
'use strict';

/* ---------- small builders ---------- */
const F=(...boxes)=>`<div class="formula" data-id="${boxes.id||''}">`+boxes.map((b,i)=>(i?'<span class="plus">+</span>':'')+`<div class="fb ${b[0]}" ${b[2]?`data-id="${b[2]}"`:''}>${b[1]}</div>`).join('')+'</div>';
const card=(tag,inner,extra='')=>`<div class="card in" ${extra}><div class="tag">${tag}</div>${inner}</div>`;
function recolor(S,id,to,label){const el=S.c(id);if(!el)return;if(!S.fast)el.style.transitionDelay='1.2s';
  el.classList.remove('s','h','b','v','o','x','n','t','k');el.classList.add(to);
  if(label!=null){const em=el.querySelector('em');if(em)em.textContent=label;}
  if(!S.fast)setTimeout(()=>{el.style.transitionDelay='';},1500);}
function setLabel(S,id,label){const el=S.c(id);if(el){let em=el.querySelector('em');if(!em){em=document.createElement('em');el.appendChild(em);}em.textContent=label;}}

const ENGINEER=`<svg viewBox="0 0 200 300" width="230"><circle cx="100" cy="70" r="42" fill="#f1c7a3"/><path d="M52 62 q48 -60 96 0 z" fill="#f59e0b"/><rect x="48" y="58" width="104" height="12" rx="6" fill="#d97706"/>
<circle cx="86" cy="76" r="5" fill="#1e293b"/><circle cx="114" cy="76" r="5" fill="#1e293b"/><path d="M86 94 q14 10 28 0" stroke="#1e293b" stroke-width="4" fill="none"/>
<path d="M40 300 v-120 q0 -60 60 -60 q60 0 60 60 v120z" fill="#2563eb"/><rect x="92" y="125" width="16" height="80" fill="#1d4ed8"/>
<g class="loop" style="transform-origin:160px 190px;animation:arm 1.6s ease-in-out infinite"><rect x="150" y="150" width="20" height="80" rx="10" fill="#2563eb"/><path d="M158 225 l26 30 l-10 8 l-26 -30z" fill="#94a3b8"/><circle cx="182" cy="260" r="12" fill="none" stroke="#94a3b8" stroke-width="6"/></g></svg>`;
const ROBOT=`<svg viewBox="0 0 200 300" width="230"><line x1="100" y1="30" x2="100" y2="0" stroke="#94a3b8" stroke-width="6"/><circle cx="100" cy="0" r="10" fill="#f59e0b"/><rect x="30" y="30" width="140" height="100" rx="26" fill="#cbd5e1" stroke="#64748b" stroke-width="5"/>
<rect x="48" y="52" width="104" height="54" rx="16" fill="#0f172a"/><circle cx="78" cy="79" r="10" fill="#38bdf8"/><circle cx="122" cy="79" r="10" fill="#38bdf8"/>
<rect x="45" y="140" width="110" height="110" rx="22" fill="#e2e8f0" stroke="#64748b" stroke-width="5"/><rect x="72" y="162" width="56" height="32" rx="8" fill="#0f172a"/><path d="M76 178 h12 l6 -10 l8 20 l6 -10 h18" stroke="#34d399" stroke-width="3" fill="none"/>
<rect x="18" y="150" width="22" height="80" rx="11" fill="#94a3b8"/><rect x="160" y="150" width="22" height="80" rx="11" fill="#94a3b8"/><rect x="60" y="250" width="28" height="45" fill="#64748b"/><rect x="112" y="250" width="28" height="45" fill="#64748b"/></svg>`;

const TIMELINE=`<div class="tl"><svg viewBox="0 0 1250 330">
<defs><marker id="ah" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0 L12 6 L0 12z" fill="#5eead4"/></marker></defs>
<line class="draw" x1="40" y1="200" x2="1210" y2="200" stroke="#7dd3fc" stroke-width="8" stroke-linecap="round"/>
<text x="40" y="260" fill="#93a8cc" font-size="34" font-weight="700">PAST</text>
<g data-id="now"><line x1="1010" y1="140" x2="1010" y2="260" stroke="#fbbf24" stroke-width="8"/><text x="1010" y="300" fill="#fbbf24" font-size="38" font-weight="900" text-anchor="middle">NOW</text></g>
<g data-id="ev" style="opacity:0"><circle cx="360" cy="200" r="22" fill="#5eead4"/><path d="M360 140 l10 28 h30 l-24 18 l9 28 l-25 -17 l-25 17 l9 -28 l-24 -18 h30z" fill="#fbbf24" transform="translate(0 -70)"/>
<text x="360" y="260" fill="#5eead4" font-size="30" font-weight="700" text-anchor="middle">the discovery</text><text x="360" y="296" fill="#93a8cc" font-size="24" text-anchor="middle">(time not important)</text></g>
<g data-id="arc" style="opacity:0"><path class="draw" d="M380 175 Q690 -20 990 165" stroke="#5eead4" stroke-width="6" fill="none" stroke-dasharray="14 10" marker-end="url(#ah)"/>
<circle cx="1090" cy="95" r="44" fill="#e2793f"/><ellipse cx="1090" cy="97" rx="78" ry="15" fill="none" stroke="#fcd9b0" stroke-width="5" transform="rotate(-14 1090 97)"/>
<text x="690" y="50" fill="#e2e8f0" font-size="30" font-weight="700" text-anchor="middle">result: we know about it NOW</text></g>
</svg></div>`;

function screens(defs){return `<div class="screens">`+defs.map(d=>`<div class="screen" data-id="${d.id}" style="opacity:.0"><div style="display:flex;align-items:center;gap:16px"><div class="sym ${d.sym}">${d.s}</div><div class="ft">${d.f}</div></div><div data-id="${d.id}b"></div></div>`).join('')+'</div>';}
function showScreen(S,id,markup){const sc=S.c(id);sc.style.opacity=1;sc.classList.add('zoom');S.add(S.sent(markup,'xs left',id+'s'),S.c(id+'b'));S.sfx('pop');}

/* ===================================================== */
const scenes=[];

/* ---------- INTRO ---------- */
scenes.push({id:'intro',title:'Welcome & lesson title',board:false,
 setup(S){S.sarra('off');},
 steps:[
  {act(S){S.add(`<div class="titlebg"></div>`,S.full);S.add(`<div class="title in"><div class="badge">YEAR 9 · UNIT 4: SCIENCE</div><h1>The Grammar Laboratory</h1><h2 data-id="t2">Present Perfect Active &amp; Passive Voice</h2><div class="meta">Cambridge Lower Secondary Global English · with Mrs Sarra Ben Amara</div></div>`,S.full);
     S.sarra('pbig');if(!S.fast)S.$('#sarra').classList.add('enter');},
   bubble:'Hello, Year 9!',
   say:"Hello, Year 9, and welcome to the Grammar Laboratory! I'm Mrs Sarra, and today, you are my team of grammar scientists."},
  {act(S){S.bubble(null);S.anim('t2','zoom');},
   say:"Today's lesson: the present perfect, active and passive voice."},
  {act(S){S.full.innerHTML='';S.add(`<div class="titlebg"></div>`,S.full);
     S.add(`<div class="title" style="top:150px"><div class="badge in">LESSON PLAN</div><h2 class="in" style="color:#fff;font-size:70px">Today, you will…</h2><div data-id="objs"></div></div>`,S.full);},
   say:"Here's our plan for today."},
  {act(S){S.add(`<div class="obj inL"><span class="n">1</span>Understand when and why we use the present perfect</div>`,'objs');S.sfx('pop');},
   say:"First: when and why we use the present perfect."},
  {act(S){S.add(`<div class="obj inL"><span class="n">2</span>Build affirmative, negative and question forms</div>`,'objs');S.sfx('pop');},
   say:"Next: affirmatives, negatives and questions."},
  {act(S){S.add(`<div class="obj inL"><span class="n">3</span>Change active sentences into passive sentences</div>`,'objs');S.sfx('pop');},
   say:"Then: changing active into passive, step by step."},
  {act(S){S.add(`<div class="obj inL"><span class="n">4</span>Write like a scientist and avoid common mistakes</div>`,'objs');S.sfx('pop');},
   say:"Finally: writing like a scientist, and avoiding common mistakes."},
  {act(S){if(!S.fast){S.add(`<div class="door l"></div>`,S.full);S.add(`<div class="door r"></div>`,S.full);S.sfx('whoosh');}},
   say:"So, put on your lab coats and your safety goggles. Let's go in!",hold:1.6}
 ]});

/* ---------- 1. WELCOME ---------- */
const LABELS=[['Astronomy',300,40],['Research',210,470],['Experiments',760,460],['Robotics',1090,380]];
scenes.push({id:'s1',num:'1',title:'Welcome to the Grammar Laboratory',chap:'Welcome to the Grammar Laboratory',board:false,
 setup(S){S.sarra('');},
 steps:[
  {act(S){LABELS.forEach((l,i)=>S.add(`<div class="lablbl zoom" style="left:${l[1]}px;top:${l[2]}px;animation-delay:${.3+i*.45}s">${l[0]}</div>`,S.full));S.sfx('bubbles');},
   say:"Welcome to the Grammar Laboratory! Science is all about discoveries, experiments and inventions."},
  {say:"But have you ever wondered how scientists communicate their discoveries in English?"},
  {act(S){S.full.innerHTML='';S.board(true);S.set(`<div class="h1 center in">Two ways to report one discovery</div><div data-id="ab" class="cards" style="margin-top:30px"></div>`);},
   say:"Today, we'll explore two structures: the present perfect active, and the present perfect passive."},
  {act(S){S.add(card('Sentence A',S.sent('s:Scientists|h:have|v:discovered|o:a new planet.','sm'),'data-id="cA"'),'ab');},
   say:"Look at sentence A. Scientists have discovered a new planet."},
  {act(S){S.add(card('Sentence B',S.sent('s:A new planet|h:has|b:been|v:discovered.','sm'),'data-id="cB"'),'ab');},
   say:"Now, sentence B. A new planet has been discovered."},
  {act(S){S.$$('#bc .chip.h,#bc .chip.b').forEach(c=>S.anim(c,'hl'));},
   say:"They describe the same discovery, but they're built differently. By the end of this lesson, you'll know exactly why!"},
  {quiz:{id:'q1',type:'choice',ask:"Which sentence tells us who made the discovery?",prompt:'Which sentence tells us <u>who</u> made the discovery?',
    opts:['A: Scientists have discovered a new planet.','B: A new planet has been discovered.'],ans:0,cd:5,
    why:['It names the people who did it: scientists.','It focuses on the planet. We don’t know who discovered it.'],
    explain:"Sentence A tells us who: the scientists. Sentence B doesn't."}}
 ]});

/* ---------- 2. UNDERSTANDING THE PRESENT PERFECT ---------- */
scenes.push({id:'s2',num:'2',title:'Understanding the present perfect',chap:'Past action → present result',
 steps:[
  {act(S){S.set(`<div class="h1 in">The present perfect</div>${TIMELINE}<div data-id="s2s" style="margin-top:6px"></div>`);},
   say:"The present perfect describes an action that happened in the past, but has a connection with the present."},
  {act(S){const e=S.c('ev');e.style.transition='opacity .8s';e.style.opacity=1;S.sfx('pop');},
   say:"Imagine that scientists discovered a new planet at some moment in the past. We don't know exactly when."},
  {act(S){const a=S.c('arc');a.style.transition='opacity .6s';a.style.opacity=1;S.sfx('whoosh');},
   say:"But the result matters now: the planet is on our star map today. That's the link between past and present."},
  {act(S){S.add(S.sent('s:Scientists|h:have|v:discovered|o:a new planet.','sm in'),'s2s');},
   say:"Scientists have discovered a new planet. It happened in the past, but we know about it now."},
  {act(S){S.add(`<div class="p center in" style="margin-top:14px">🔎 No exact time: we focus on the <b style="color:#5eead4">result</b>, not on <i>when</i>.</div>`,'s2s');},
   say:"No exact time: we focus on the result."},
  {act(S){S.set(`<div class="h2 in">We use the present perfect for…</div><div class="cards" data-id="uses"></div>`);
     S.add(card('1 · Recent actions',S.sent('s:Researchers|h:have|t:recently|v:developed|o:a new technology.','xs left')),'uses');},
   say:"Recent actions: Researchers have recently developed a new technology. It's news!"},
  {act(S){S.add(card('2 · Unfinished time periods',S.sent('s:Scientists|h:have|v:conducted|o:several experiments|t:this week.','xs left')),'uses');},
   say:"Unfinished time: Scientists have conducted several experiments this week. And the week isn't over yet!"},
  {act(S){S.add(card('3 · Experiences & situations up to now',S.sent('s:Humans|h:have|v:explored|o:space|t:for decades.','xs left')+`<div data-id="exp"></div>`),'uses');},
   say:"Situations up to now: Humans have explored space for decades, and they still do."},
  {act(S){S.add(`<div class="sent xs left in" style="margin-top:10px"><span class="chip h"><span class="ci"><b>Have</b></span></span><span class="chip s"><span class="ci"><b>you</b></span></span><span class="w">ever</span><span class="chip v"><span class="ci"><b>looked</b></span></span><span class="w">through a microscope?</span></div>`,'exp');},
   say:"And experiences in your life: have you ever looked through a microscope?"},
  {quiz:{id:'q2',type:'choice',ask:"Which sentence is in the present perfect?",prompt:'Which sentence is in the <b>present perfect</b>?',
    opts:['Scientists discovered the planet in 2019.','Scientists have discovered a new planet.','Scientists discover new planets every year.'],ans:1,
    why:['Past simple: finished time, in 2019.','Present perfect: have + V3 (discovered).','Present simple: a regular fact.'],
    explain:"B: have plus discovered. A is the past simple, and C is the present simple."}}
 ]});

/* ---------- 3. BUILDING THE PRESENT PERFECT ACTIVE ---------- */
scenes.push({id:'s3',num:'3',title:'Building the present perfect active',chap:'Building the present perfect active',
 steps:[
  {act(S){S.set(`<div class="formula" data-id="f3" style="min-height:96px"></div>
     <div style="display:flex;justify-content:center;margin:24px 0 6px"><div class="machine in" style="height:150px;width:300px"><span class="gear" style="left:30px;top:22px">⚙</span><span class="gear g2" style="right:40px;top:44px">⚙</span><div class="lamp" style="position:absolute;right:16px;top:12px"></div></div></div>
     <div class="belt" style="margin:0 120px"></div><div style="height:30px"></div>
     <div class="sent lbl" data-id="m3"></div>`);},
   say:"Welcome to the grammar machine! Let's build a sentence, piece by piece."},
  {act(S){S.add(`<div class="fb s zoom">Subject</div>`,'f3');S.insert('m3',S.chip('Scientists','s','Subject'),null,'dropin');},
   say:"First, we need a subject: the person or thing that performs the action. Here: scientists."},
  {act(S){S.add(`<span class="plus">+</span><div class="fb h zoom">have / has</div>`,'f3');S.insert('m3',S.chip('have','h','have / has'),null,'dropin');},
   say:"Next, the auxiliary verb: have, or has."},
  {act(S){S.add(`<span class="plus">+</span><div class="fb v zoom">V3<small>past participle</small></div>`,'f3');S.insert('m3',S.chip('developed','v','V3'),null,'dropin');},
   say:"Then, the past participle of the main verb. We also call it V3. Here: developed."},
  {act(S){S.insert('m3',S.chip('a robot.','o','Object'),null,'dropin');},
   say:"Then the rest: a robot. Scientists have developed a robot."},
  {act(S){S.$$('#bc .fb').forEach(b=>S.anim(b,'zoom'));},
   say:"So: subject, plus have or has, plus V3. In the active voice, the subject performs the action."},
  {act(S){S.set(`<div class="h1 in">have or has?</div><div class="tbl" data-id="t3" style="grid-template-columns:1fr;max-width:900px">
     <div class="tr" style="grid-template-columns:2fr 1fr"><div class="th">Subject</div><div class="th">Auxiliary</div></div></div>`);},
   say:"Have or has? It depends on the subject. We call this subject–verb agreement."},
  {act(S){S.add(`<div class="tr inL" style="grid-template-columns:2fr 1fr"><div class="td">I, you, we, they</div><div class="td hcol">have</div></div>`,'t3');},
   say:"With I, you, we and they, we use have."},
  {act(S){S.add(`<div class="tr inL" style="grid-template-columns:2fr 1fr"><div class="td">he, she, it</div><div class="td hcol">has</div></div>`,'t3');},
   say:"With he, she and it, we use has."},
  {act(S){S.add(`<div class="tr inL" style="grid-template-columns:2fr 1fr"><div class="td">The scientist <span class="muted">(one = he/she)</span></div><div class="td hcol">has</div></div>`,'t3');
          S.add(`<div class="tr inL" style="grid-template-columns:2fr 1fr;animation-delay:1.2s"><div class="td">The scientists <span class="muted">(many = they)</span></div><div class="td hcol">have</div></div>`,'t3');},
   say:"One scientist is like he or she: the scientist has. Many scientists are like they: the scientists have."},
  {act(S){S.set(`<div class="h2 in">Examples from the lab</div><div class="cards" data-id="e3"></div>`);S.add(card('One scientist → has',S.sent('s:The scientist|h:has|v:completed|o:the experiment.','sm left')),'e3');},
   say:"The scientist has completed the experiment. One scientist, so has."},
  {act(S){S.add(card('Plural → have',S.sent('s:The researchers|h:have|v:collected|o:the samples.','sm left')),'e3');},
   say:"The researchers have collected the samples. A plural subject, so have."},
  {act(S){S.add(card('Plural → have',S.sent('s:Engineers|h:have|v:built|o:a robot.','sm left')),'e3');},
   say:"Engineers have built a robot. Plural again, so have."},
  {quiz:{id:'q3',type:'choice',ask:"Choose the correct auxiliary.",prompt:'The engineer <span class="gap">?</span> built a new robot.',opts:['has','have'],ans:0,cd:5,
    why:['The engineer = one person (he/she).','Have is for I, you, we, they and plural nouns.'],
    explain:"One engineer: like he or she, so has."}},
  {quiz:{id:'q4',type:'choice',ask:"And this one?",prompt:'The researchers <span class="gap">?</span> collected the samples.',opts:['has','have'],ans:1,cd:5,
    why:['Has is only for singular subjects.','The researchers = plural (they).'],
    explain:"Researchers is plural, like they, so have."}}
 ]});

/* ---------- 4. PAST PARTICIPLE ---------- */
const reg=[['discover','discovered','discovered'],['invent','invented','invented'],['test','tested','tested']];
const irr1=[['write','wrote','written'],['build','built','built'],['find','found','found'],['make','made','made']];
const irr2=[['break','broke','broken'],['take','took','taken'],['see','saw','seen']];
const vrow=(r,d)=>`<div class="tr inL" style="grid-template-columns:1fr 1fr 1fr;animation-delay:${d}s"><div class="td">${r[0]}</div><div class="td">${r[1]}</div><div class="td v3">${r[2]}</div></div>`;
const vhead=`<div class="tr" style="grid-template-columns:1fr 1fr 1fr"><div class="th">V1</div><div class="th">V2</div><div class="th" style="color:#4ade80">V3</div></div>`;
scenes.push({id:'s4',num:'4',title:'The past participle (V3)',chap:'The past participle (V3)',
 steps:[
  {act(S){S.set(`<div class="h1 in">The verb converter</div><div style="display:flex;align-items:center;justify-content:center;gap:40px;margin-top:70px">
     <div class="sent">${S.chip('discover','n','V1 · base','lb')}</div>
     <div class="machine" style="width:260px;height:180px"><span class="gear">⚙</span><span class="gear g2" style="right:22px;top:20px">⚙</span></div>
     <div class="sent">${S.chip('discovered','v dropin','V3 · past participle','lb').replace('dropin','dropin" style="animation-delay:1.2s')}</div></div>
     <div class="p center in" style="margin-top:90px;animation-delay:1.8s">V3 = the <b style="color:#4ade80">third form</b> of the verb</div>`);S.sfx('scan');},
   say:"The past participle is the third form of the verb, or V3. Every present perfect sentence needs one."},
  {act(S){S.set(`<div class="col2"><div><div class="h2 in">Regular <span class="muted" style="font-size:30px">(-ed)</span></div><div class="tbl" data-id="tr4" style="font-size:33px">${vhead}${reg.map((r,i)=>vrow(r,.4+i*.9)).join('')}</div></div>
     <div><div class="h2 in" data-id="irh" style="opacity:0">Irregular <span class="muted" style="font-size:30px">(learn them!)</span></div><div class="tbl" data-id="ti4" style="font-size:33px"></div></div></div>`);},
   say:"Regular verbs end in -ed: discover, discovered. Invent, invented. Test, tested.",tts:null},
  {act(S){S.c('irh').style.opacity=1;S.add(vhead,'ti4');irr1.forEach((r,i)=>S.add(vrow(r,.3+i*1.3),'ti4'));},
   say:"Irregular verbs change, so we must learn them. Write, wrote, written. Build, built. Find, found. Make, made."},
  {act(S){irr2.forEach((r,i)=>S.add(vrow(r,.3+i*1.3),'ti4'));},
   say:"Break, broke, broken. Take, took, taken. See, saw, seen."},
  {act(S){S.$$('#bc .td.v3').forEach(c=>c.classList.add('colhl'));S.sfx('pop');},
   say:"Look at the green column: active and passive both need V3, never V2."},
  {quiz:{id:'q5',type:'choice',ask:"Choose the correct past participle.",prompt:'The scientists have <span class="gap">?</span> a report.',opts:['wrote','written','writed'],ans:1,
    why:['Wrote is V2 (past simple).','Written is V3 (past participle).','Writed does not exist: write is irregular.'],
    explain:"After have, we need V3: written."}}
 ]});

/* ---------- 5. FORMS ---------- */
scenes.push({id:'s5',num:'5',title:'Affirmative, negative and questions',chap:'Affirmative · negative · question',
 setup(S){S.set(`<div class="h1 in" style="margin-bottom:24px">Three forms, one tense</div>`+screens([
   {id:'A5',sym:'plus',s:'+',f:'Subject + have/has + V3'},{id:'N5',sym:'minus',s:'−',f:'Subject + have/has + <span style="color:#f472b6">not</span> + V3'},{id:'Q5',sym:'qm',s:'?',f:'Have/Has + subject + V3?'}]));},
 steps:[
  {act(S){showScreen(S,'A5','s:The scientist|h:has|v:completed|o:the experiment.');},
   say:"Here's an affirmative sentence: The scientist has completed the experiment."},
  {act(S){showScreen(S,'N5','s:The scientist|h#n5h:has|v#n5v:completed|o:the experiment.');},
   say:"To make it negative, we simply add not after have or has."},
  {act(S){S.insert('N5s',S.chip('not','k',''),'n5v','dropin');},
   say:"The scientist has not completed the experiment. Or, in short: hasn't."},
  {act(S){showScreen(S,'Q5','s#q5s:The scientist|h#q5h:has|v:completed|o#q5o:the experiment.');},
   say:"To ask a question, we move have or has to the beginning."},
  {act(S){S.moveTo('q5h','q5s');S.swap('q5h','Has');S.swap('q5s','the scientist');S.swap('q5o','the experiment?');},
   say:"Has the scientist completed the experiment?"},
  {act(S){S.$$('#bc .chip.v').forEach(c=>S.anim(c,'hl'));},
   say:"Notice: the past participle never changes."},
  {quiz:{id:'q6',type:'order',ask:"Turn this sentence into a question. Put the words in the correct order.",
    prompt:'Make a question:<br><span style="font-size:36px;color:#cbd5e1">The engineers have tested the robot.</span>',
    tiles:'h:Have|s:the engineers|v:tested|o:the robot?|h:Has|n:test',ans:[0,1,2,3],shuffle:[2,4,1,5,3,0],cd:7,
    explain:"Have moves to the front: Have the engineers tested the robot?"}}
 ]});

/* ---------- 6. ACTIVE vs PASSIVE ---------- */
scenes.push({id:'s6',num:'6',title:'Active voice vs passive voice',chap:'Changing the focus',
 setup(S){S.set(`<div style="position:relative;height:440px">
   <div class="spot" data-id="spot" style="left:120px;top:0"></div>
   <div class="abs in" style="left:210px;top:40px">${ENGINEER}<div class="p center" style="margin-top:-10px">engineers</div></div>
   <div class="abs in" style="left:820px;top:40px;animation-delay:.4s">${ROBOT}<div class="p center" style="margin-top:-10px">robot</div></div>
   <div class="abs" style="left:520px;top:150px;font-size:80px;color:#5eead4">➜</div>
   <div class="abs center" data-id="foc" style="left:0;right:0;top:-10px"></div></div>
   <div data-id="s6s" class="cards"></div>`);},
 steps:[
  {act(S){S.add(`<div class="tag in" style="font-size:30px;color:#3b82f6;font-weight:900;letter-spacing:.1em">ACTIVE · focus on WHO performs the action</div>`,'foc');S.add(S.sent('s:Engineers|h:have|v:built|o:a robot.','sm in'),'s6s');},
   say:"In the active voice, we focus on who performs the action: the engineers are in the spotlight."},
  {act(S){const sp=S.c('spot');sp.style.left='730px';S.c('foc').innerHTML=`<div class="tag in" style="font-size:30px;color:#14b8a6;font-weight:900;letter-spacing:.1em">PASSIVE · focus on the RECEIVER of the action</div>`;
     S.$$('#bc [data-id="s6s"] .sent').forEach(e=>e.classList.add('dim'));S.add(S.sent('s:A robot|h:has|b:been|v:built.','sm in'),'s6s');S.sfx('whoosh');},
   say:"In the passive voice, we focus on the receiver of the action. Now the robot is in the spotlight: A robot has been built."},
  {act(S){S.add(`<div class="p center in" style="margin-top:10px">🔬 In science, the <b style="color:#5eead4">result</b> is often more important than <i>who</i> did it.</div>`,'s6s');},
   say:"Scientists love the passive, because the result is often more important than the person who did it."},
  {quiz:{id:'q7',type:'choice',ask:"What is the focus of this sentence?",prompt:'<i>A robot has been built.</i><br>What is the focus?',opts:['The engineers who built it','The robot, which received the action'],ans:1,cd:5,
    why:['The engineers are not even mentioned.','Passive voice: the receiver comes first.'],
    explain:"It's passive, so the focus is on the robot, the receiver."}}
 ]});

/* ---------- 7. PRESENT PERFECT PASSIVE ---------- */
scenes.push({id:'s7',num:'7',title:'Building the present perfect passive',chap:'Building the present perfect passive',
 steps:[
  {act(S){S.set(`<div class="h1 in center">The present perfect passive</div>
     <div class="formula in" style="margin-top:20px"><div class="fb s">Subject</div><span class="plus">+</span><div class="fb h">have / has</div><span class="plus">+</span><div class="fb gapbox" data-id="gap">?</div><span class="plus">+</span><div class="fb v">V3</div></div>
     <div data-id="s7a" style="margin-top:40px"></div>`);},
   say:"The present perfect passive is very similar to the active. But we need one extra word."},
  {act(S){const g=S.c('gap');g.className='fb b'+(S.fast?'':' beenin');g.innerHTML='been<i class="ring"></i>';S.sfx('been');S.bubble('BEEN!');},
   say:"Been! Been is the star of today's lesson.",bubbleOff:true},
  {act(S){S.add(`<div class="center in"><div class="sent sm">${S.chip('be','n','base')}<span class="w">→</span>${S.chip('was / were','n','past simple')}<span class="w">→</span>${S.chip('been','b','past participle')}</div></div>`.replace(/class="sent sm"/,'class="sent sm lbl"'),'s7a');},
   say:"Been is the past participle of be: be, was or were, been. No been, no passive!"},
  {act(S){S.c('s7a').innerHTML='';S.add(S.sent('s:The experiment|h:has|b:been|v:completed.','lbl in'),'s7a');},
   say:"Let's build one: The experiment has been completed."},
  {act(S){S.$$('#bc [data-id="s7a"] .chip.h, #bc [data-id="s7a"] .chip.b, #bc [data-id="s7a"] .chip.v').forEach(c=>S.anim(c,'hl'));},
   say:"Remember: have or has, then been, then V3!"},
  {act(S){S.set(`<div class="h2 in">More discoveries</div><div class="cards" data-id="e7"></div>`);S.add(card('Medicine',S.sent('s:A new medicine|h:has|b:been|v:developed.','sm left')),'e7');},
   say:"A new medicine has been developed. One medicine, so has."},
  {act(S){S.add(card('Field research',S.sent('s:Several samples|h:have|b:been|v:collected.','sm left')),'e7');},
   say:"Several samples have been collected. Plural, so have."},
  {act(S){S.add(card('Laboratory',S.sent('s:The results|h:have|b:been|v:recorded.','sm left')),'e7');},
   say:"The results have been recorded."},
  {act(S){S.add(card('Astronomy',S.sent('s:A new planet|h:has|b:been|v:discovered.','sm left')),'e7');},
   say:"And our planet: a new planet has been discovered!"},
  {quiz:{id:'q8',type:'choice',ask:"Complete the sentence.",prompt:'A new vaccine has <span class="gap">?</span> developed.',opts:['be','been','being'],ans:1,
    why:['Be is the base form.','Been is the past participle of be.','Being is the -ing form.'],
    explain:"After has, we need been: A new vaccine has been developed."}}
 ]});

/* ---------- 8. TRANSFORMATION ---------- */
const stepbar=n=>[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('');
function tfStep(S,n,txt){S.c('bar').innerHTML=stepbar(n);const t=S.c('stxt');t.textContent=txt;S.anim(t,'in');}
scenes.push({id:'s8',num:'8',title:'Transforming active into passive',chap:'From active to passive in 5 steps',
 setup(S){S.set(`<div class="stepbar" data-id="bar">${stepbar(0)}</div><div class="steptxt" data-id="stxt">Original active sentence</div>
   <div style="height:70px"></div><div class="sent lbl" data-id="tf" style="min-height:150px;font-size:47px">${S.part('s#S:The researchers')}${S.part('h#H@verb:have')}${S.part('v#V@verb:collected')}${S.part('o#O:the samples.')}</div>
   <div data-id="note" class="p center" style="margin-top:20px;min-height:110px"></div>`);
   S.c('tf').classList.remove('lbl');},
 steps:[
  {say:"Now, our most exciting experiment: changing active into passive. Here's our active sentence: The researchers have collected the samples."},
  {act(S){tfStep(S,1,'Step 1 of 5 · Identify the subject, verb and object');S.c('tf').classList.add('lbl');S.c('note').innerHTML='<span class="in" style="display:inline-block">The researchers <b>perform</b> the action. The samples <b>receive</b> the action.</span>';},
   say:"Step one: identify the subject, verb and object. The researchers perform the action: the subject. Have collected: the verb. The samples receive the action: the object."},
  {act(S){tfStep(S,2,'Step 2 of 5 · Move the object to the beginning');S.c('note').innerHTML='';
     const box=S.c('tf');S.flip(box,()=>{box.insertBefore(S.c('O'),S.c('S'));box.appendChild(S.c('S'));});S.anim('O','arc');S.sfx('whoosh');
     S.swap('O','The samples');S.swap('S','the researchers');recolor(S,'O','s','New subject');S.cls('S','optn');setLabel(S,'S','');},
   say:"Step two: move the object to the beginning. The samples become the new subject."},
  {act(S){tfStep(S,3,'Step 3 of 5 · Check have / has');S.hl('H');S.c('note').innerHTML='<span class="in" style="display:inline-block">the samples = plural → <b style="color:#f59e0b">have</b> ✓</span>';setLabel(S,'H','have / has');},
   say:"Step three: check the auxiliary. The samples are plural, so we keep have. A singular subject would need has."},
  {act(S){tfStep(S,4,'Step 4 of 5 · Add been');S.c('note').innerHTML='';S.insert('tf',S.chip('been','b','been','','')+'','V','beenin');S.c('tf').lastElementChild;
     const b=S.$$('#bc [data-id="tf"] .chip.b')[0];if(b)b.setAttribute('data-id','B');},
   say:"Step four: add been after have. This is the key to the passive!"},
  {act(S){tfStep(S,5,'Step 5 of 5 · Keep V3 · add by + agent (optional)');S.hl('V');setLabel(S,'V','V3');S.swap('V','collected');
     S.insert('tf',S.chip('by','n','',''),'S','dropin');recolor(S,'S','n','agent');S.cls('S','optn',false);},
   say:"Step five: the past participle doesn't change. To say who did it, add by and the old subject: by the researchers."},
  {act(S){S.swap('S','the researchers.');S.c('note').innerHTML='<span class="in" style="display:inline-block">✨ In science, we often <b>leave out</b> the by-phrase.</span>';},
   say:"In science, we often leave out the by-phrase, because who did it isn't important."},
  {act(S){const by=S.$$('#bc [data-id="tf"] .chip.n');by.forEach(e=>e.classList.add('optn'));S.swap('V','collected.');S.anim('V','hl');},
   say:"So we simply write: The samples have been collected."},
  {act(S){S.c('bar').innerHTML=stepbar(0);S.c('stxt').textContent='Watch out: have / has can change!';S.c('note').innerHTML='';
     const tf=S.c('tf');tf.innerHTML=`${S.part('s#S2:The scientist')}${S.part('h#H2:has')}${S.part('v#V2:tested')}${S.part('o#O2:the samples.')}`;S.anim(tf,'in');},
   say:"Sometimes the auxiliary changes. Active: The scientist has tested the samples."},
  {act(S){const box=S.c('tf');S.flip(box,()=>{box.insertBefore(S.c('O2'),S.c('S2'));box.appendChild(S.c('S2'));});S.anim('O2','arc');S.sfx('whoosh');
     S.swap('O2','The samples');recolor(S,'O2','s','New subject');S.cls('S2','optn');setLabel(S,'S2','');},
   say:"The samples move to the front. They're the new subject."},
  {act(S){S.swap('H2','have');S.anim('H2','hl');S.c('note').innerHTML='<span class="in" style="display:inline-block">the samples = plural → <b style="color:#f59e0b">has → have</b></span>';},
   say:"The samples are plural, so has becomes have!"},
  {act(S){S.remove('S2');S.insert('tf',S.chip('been','b','been'),'V2','beenin');S.swap('V2','tested.');S.c('note').innerHTML='';},
   say:"Then we add been. The samples have been tested."},
  {act(S){S.set(`<div class="h2 in">Active → passive</div><div class="tbl" data-id="t8" style="grid-template-columns:1fr;font-size:30px">
     <div class="tr" style="grid-template-columns:1fr 1fr"><div class="th">Active</div><div class="th">Passive</div></div></div>`);
     [['s:Scientists|h:have|v:discovered|o:a planet.','s:A planet|h:has|b:been|v:discovered.','have → has'],
      ['s:The scientist|h:has|v:tested|o:the samples.','s:The samples|h:have|b:been|v:tested.','has → have'],
      ['s:Engineers|h:have|v:built|o:a robot.','s:A robot|h:has|b:been|v:built.','have → has']].forEach((r,i)=>
      S.add(`<div class="tr inL" style="grid-template-columns:1fr 1fr;animation-delay:${i*2.2}s"><div class="td">${S.sent(r[0],'xs left')}</div><div class="td">${S.sent(r[1],'xs left')}<div style="font-size:22px;color:#fbbf24;margin-top:4px">${r[2]}</div></div></div>`,'t8'));},
   say:"Here are three more. Notice how have and has change."},
  {quiz:{id:'q9',type:'order',ask:"Now it's your turn. Make this sentence passive.",prompt:'Make it passive:<br><span style="font-size:36px;color:#cbd5e1">Engineers have built a robot.</span>',
    tiles:'s:A robot|h:has|b:been|v:built.|h:have|v:build.',ans:[0,1,2,3],shuffle:[4,2,0,5,3,1],cd:8,
    explain:"A robot is singular, so has. Add been, then built."}}
 ]});

/* ---------- 9. PASSIVE NEGATIVE & QUESTION ---------- */
scenes.push({id:'s9',num:'9',title:'Negative and interrogative passive forms',chap:'Passive: negatives & questions',
 setup(S){S.set(`<div class="h1 in" style="margin-bottom:24px">Passive: three forms</div>`+screens([
   {id:'A9',sym:'plus',s:'+',f:'Subject + have/has + been + V3'},{id:'N9',sym:'minus',s:'−',f:'Subject + have/has + <span style="color:#f472b6">not</span> + been + V3'},{id:'Q9',sym:'qm',s:'?',f:'Have/Has + subject + been + V3?'}]));},
 steps:[
  {act(S){showScreen(S,'A9','s:The samples|h:have|b:been|v:tested.');},
   say:"Here's an affirmative passive sentence: The samples have been tested."},
  {act(S){showScreen(S,'N9','s:The samples|h:have|b#n9b:been|v:tested.');S.insert('N9s',S.chip('not','k',''),'n9b','dropin');},
   say:"For the negative, add not: The samples have not been tested."},
  {act(S){showScreen(S,'Q9','s#q9s:The samples|h#q9h:have|b:been|v#q9v:tested.');},
   say:"For a question, move have or has before the subject."},
  {act(S){S.moveTo('q9h','q9s');S.swap('q9h','Have');S.swap('q9s','the samples');S.swap('q9v','tested?');},
   say:"Have the samples been tested?"},
  {act(S){S.$$('#bc .chip.b').forEach(c=>S.anim(c,'hl'));},
   say:"Notice: been stays in every form. It never disappears!"},
  {quiz:{id:'q10',type:'choice',ask:"Complete the question.",prompt:'<span class="gap">?</span> the results been recorded?',opts:['Has','Have','Been'],ans:1,
    why:['Has is for singular subjects.','Have agrees with “the results” (plural).','Questions start with have/has, not been.'],
    explain:"The results is plural, so: Have the results been recorded?"}}
 ]});

/* ---------- 10. TIME EXPRESSIONS ---------- */
const trow=(w,m)=>`<div class="tr inL" style="grid-template-columns:220px 1fr"><div class="td" style="color:#fde68a;font-weight:800">${w}</div><div class="td">${m}</div></div>`;
const T10=(m)=>`<div class="sent xs left" style="justify-content:flex-start">${m.split('|').map(p=>window.S?window.S.part(p):p).join('')}</div>`;
scenes.push({id:'s10',num:'10',title:'Time expressions',chap:'Time expressions',
 setup(S){S.set(`<div class="tbl" data-id="t10" style="grid-template-columns:1fr;font-size:30px"><div class="tr" style="grid-template-columns:220px 1fr"><div class="th">Expression</div><div class="th">Scientific example</div></div></div>`);},
 steps:[
  {say:"These time expressions often go with the present perfect."},
  {act(S){S.add(trow('just',S.sent('s:The experiment|h:has|t:just|b:been|v:completed.','xs left')),'t10');},
   say:"Just means a very short time ago: The experiment has just been completed."},
  {act(S){S.add(trow('already',S.sent('s:The results|h:have|t:already|b:been|v:recorded.','xs left')),'t10');},
   say:"Already means sooner than expected: The results have already been recorded."},
  {act(S){S.add(trow('yet',S.sent('s:The samples|h:have|k:not|b:been|v:tested|t:yet.','xs left')),'t10');},
   say:"Yet goes at the end of negatives and questions: The samples have not been tested yet."},
  {act(S){S.add(trow('recently',S.sent('s:A new species|h:has|t:recently|b:been|v:discovered.','xs left')),'t10');S.add(trow('so far',S.sent('s:Three experiments|h:have|b:been|v:conducted|t:so far.','xs left')),'t10');},
   say:"Recently means not long ago. So far means up to now: Three experiments have been conducted so far."},
  {act(S){S.add(trow('since',S.sent('s:The laboratory|h:has|b:been|v:used|t:since 2020.','xs left')),'t10');S.add(trow('for',S.sent('s:The equipment|h:has|b:been|v:used|t:for five years.','xs left')),'t10');},
   say:"Since gives the starting point: since 2020. For gives the length of time: for five years."},
  {act(S){S.set(`<div class="h1 in" style="color:#fca5a5">⚠ Careful: finished time!</div>
     <div class="sent sm in" style="justify-content:flex-start;margin:20px 0 34px">${S.chip('yesterday','x','')}${S.chip('last year','x','')}${S.chip('in 2010','x','')}<span class="w" style="font-size:40px">→ past simple</span></div>
     <div data-id="w10"></div>`);},
   say:"But careful! Finished times, like yesterday, last year or in 2010, need the past simple."},
  {act(S){S.add(`<div class="fixrow in"><span class="mark no">✗</span>${S.sent('s:The planet|h:has|b:been|v:discovered|x:in 2010.','sm left')}</div>`,'w10');
     S.add(`<div class="fixrow in" style="animation-delay:2.4s"><span class="mark ok">✓</span>${S.sent('s:The planet|n@past simple:was|v:discovered|t:in 2010.','sm left')}</div>`,'w10');},
   say:"So we don't say: The planet has been discovered in 2010. We say: The planet was discovered in 2010."},
  {quiz:{id:'q11',type:'choice',ask:"Choose the best time expression.",prompt:'The samples haven’t been tested <span class="gap">?</span>.',opts:['already','yet','yesterday'],ans:1,
    why:['Already is for affirmative sentences.','Yet goes at the end of negatives and questions.','Yesterday is a finished time: past simple.'],
    explain:"It's negative, so yet goes at the end."}}
 ]});

/* ---------- 11. WHY SCIENTISTS USE THE PASSIVE ---------- */
const lines11=[['Several water samples ','have been collected',' from a river.'],['The samples ','have been examined',' in a laboratory.'],['Different substances ','have been identified',', and the results '],['','have been recorded','.'],['A scientific report ','has been prepared','.']];
scenes.push({id:'s11',num:'11',title:'Why scientists use the passive',chap:'Why scientists use the passive',
 steps:[
  {act(S){S.set(`<div class="cards" data-id="c11"></div>`);['s:The samples|h:have|b:been|v:collected.','s:The samples|h:have|b:been|v:examined.','s:The results|h:have|b:been|v:recorded.','s:The report|h:has|b:been|v:written.'].forEach((m,i)=>S.add(`<div class="card inL" style="animation-delay:${i*1.4}s">${S.sent(m,'sm left')}</div>`,'c11'));},
   say:"In a scientific report, we want to know what has been done, and what results have been obtained."},
  {act(S){S.$$('#bc .chip.b').forEach(c=>S.anim(c,'hl'));},
   say:"Who collected the samples? It doesn't really matter! That's why the passive is so useful in science."},
  {act(S){S.set(`<div class="paper in"><h3>LAB REPORT · River water analysis</h3><div data-id="rep">${
     `<span class="ln" data-id="L0">${lines11[0].map((t,i)=>i===1?`<span class="pp">${t}</span>`:t).join('')}</span> <span class="ln" data-id="L1">${lines11[1].map((t,i)=>i===1?`<span class="pp">${t}</span>`:t).join('')}</span> <span class="ln" data-id="L2">${lines11[2].map((t,i)=>i===1?`<span class="pp">${t}</span>`:t).join('')}<span class="pp">have been recorded</span>.</span> <span class="ln" data-id="L4">${lines11[4].map((t,i)=>i===1?`<span class="pp">${t}</span>`:t).join('')}</span>`}</div></div>`);},
   say:"Let's read a short report together."},
  {act(S){S.cls('L0','on');S.cls('L0','hl');}, say:"Several water samples have been collected from a river."},
  {act(S){S.cls('L1','on');S.cls('L1','hl');}, say:"The samples have been examined in a laboratory."},
  {act(S){S.cls('L2','on');S.cls('L2','hl');}, say:"Different substances have been identified, and the results have been recorded."},
  {act(S){S.cls('L4','on');S.cls('L4','hl');}, say:"A scientific report has been prepared."},
  {say:"Every sentence uses have been or has been, plus V3. That's how scientists write!"},
  {quiz:{id:'q12',type:'choice',ask:"Why is the passive so common in scientific reports?",prompt:'Why is the passive common in scientific reports?',
    opts:['The actions and results matter more than who did them.','The passive is always shorter.','The passive never uses a past participle.'],ans:0,
    why:['Yes: the focus is on the science.','Not true: by + agent can make it longer.','False: the passive always needs V3.'],
    explain:"The actions and results matter more than who did them."}}
 ]});

/* ---------- 12. COMMON MISTAKES ---------- */
const mistakes=[
 {w:'s:The experiment|h:has|x:___|v:completed|by scientists.',r:'s:The experiment|h:has|b:been|v:completed|by scientists.',why:'Missing been',
  sw:"Error detected! The experiment has completed by scientists.",sr:"Been is missing. The experiment has been completed by scientists."},
 {w:'s:The samples|x:has|b:been|v:tested.',r:'s:The samples|h:have|b:been|v:tested.',why:'Incorrect auxiliary',
  sw:"Next: The samples has been tested.",sr:"The samples is plural, so we need have: The samples have been tested."},
 {w:'s:The robot|h:has|b:been|x:build.',r:'s:The robot|h:has|b:been|v:built.',why:'Incorrect past participle',
  sw:"Next: The robot has been build.",sr:"Build is the base form. We need V3: The robot has been built."},
 {w:'s:Scientists|h:have|x:been|v:discovered|o:a planet.',r:'s:Scientists|h:have|v:discovered|o:a planet.',why:'Unnecessary been in active voice',
  sw:"And: Scientists have been discovered a planet.",sr:"The scientists perform the action, so no been: Scientists have discovered a planet."}];
const steps12=[{act(S){S.set(`<div class="detector in"><span class="lamp" style="background:#f43f5e;box-shadow:0 0 20px #f43f5e"></span>ERROR DETECTOR<span class="lamp" style="background:#f43f5e;box-shadow:0 0 20px #f43f5e"></span></div><div class="scanzone" data-id="z12"></div>`);},
 say:"Time to switch on the error detector!"}];
mistakes.forEach((m,i)=>{
 steps12.push({act(S){const z=S.c('z12');z.innerHTML='';if(!S.fast){S.add('<div class="scanline"></div>',z);S.sfx('scan');}
   S.add(`<div class="steptxt in" style="text-align:left;margin-bottom:18px">Mistake ${i+1} of 4</div>`,z);
   S.add(`<div class="fixrow in" style="animation-delay:.8s"><span class="mark no">✗</span>${S.sent(m.w,'sm left')}</div>`,z);setTimeout(()=>!S.fast&&S.sfx('buzz'),1100);},
  say:m.sw});
 steps12.push({act(S){const z=S.c('z12');S.add(`<div class="fixrow in"><span class="mark ok">✓</span>${S.sent(m.r,'sm left')}</div>`,z);S.add(`<div class="why in" style="animation-delay:.6s">${m.why}</div>`,z);S.sfx('ding');},
  say:m.sr});
});
steps12.push({quiz:{id:'q13',type:'tap',ask:"Find the mistake.",prompt:'Find the mistake:',sent:'s:The rocket|h:has|b:been|v:launch.',ans:3,fix:'s:The rocket|h:has|b:been|v:launched.',cd:6,
  explain:"After been, we need V3: launched."}});
scenes.push({id:'s12',num:'12',title:'Common mistakes',chap:'Error detector: common mistakes',steps:steps12});

/* ---------- 13. CHALLENGE ---------- */
const Q=[
 {prompt:'Scientists <span class="gap">?</span> discovered a new species.',opts:['has','have','have been'],ans:1,
  why:['Has is for singular subjects.','Scientists = plural → have.','The scientists did the action: active, so no been.'],
  explain:"Scientists is plural and active: have."},
 {prompt:'The vaccine <span class="gap">?</span> tested on volunteers.',opts:['has','has been','have been'],ans:1,
  why:['Without been, the vaccine would do the testing!','Singular receiver → has been.','Have is for plural subjects.'],
  explain:"The vaccine receives the action, and it's singular: has been."},
 {prompt:'The results have been <span class="gap">?</span>.',opts:['record','recorded','recording'],ans:1,
  why:['Record is the base form (V1).','Recorded is V3.','Recording is the -ing form.'],
  explain:"After been, we need V3: recorded."},
 {prompt:'Choose the passive of:<br><i style="color:#cbd5e1">The team has launched a satellite.</i>',opts:['A satellite has launched by the team.','A satellite has been launched by the team.','A satellite have been launched by the team.'],ans:1,
  why:['Been is missing.','Correct: has + been + V3.','A satellite is singular: has, not have.'],
  explain:"Singular, so has, then been, then launched."},
 {prompt:'<span class="gap">?</span> the samples been examined?',opts:['Has','Have','Been'],ans:1,
  why:['Has is for singular subjects.','The samples = plural → Have.','A question starts with have/has.'],
  explain:"Plural, so: Have the samples been examined?"},
 {prompt:'The robot <span class="gap">?</span> repaired yet.',opts:['hasn’t been','haven’t been','hasn’t'],ans:0,
  why:['Singular + passive + negative.','The robot is singular: has, not have.','Been is missing: the robot doesn’t repair itself!'],
  explain:"Singular and passive: hasn't been repaired."}];
scenes.push({id:'s13',num:'13',title:'The Science Grammar Challenge',chap:'The Science Grammar Challenge',
 steps:[
  {act(S){S.set(`<div class="center" style="padding-top:90px"><div class="h1 zoom" style="font-size:90px;color:#fde68a">🧪 Science Grammar Challenge</div><div class="p in" style="animation-delay:.6s">6 questions · think before you answer!</div></div>`);S.sfx('been');},
   say:"It's time for the Science Grammar Challenge! Six questions. Think carefully!"},
  ...Q.map((q,i)=>({quiz:Object.assign({id:'c'+i,type:'choice',head:'Challenge',num:`QUESTION ${i+1} / 6`,cd:8,ask:`Question ${i+1}.`},q)}))
 ]});

/* ---------- 14. SUMMARY ---------- */
scenes.push({id:'s14',num:'14',title:'Final summary',chap:'Remember the difference!',
 setup(S){document.getElementById('stage').classList.add('clean');},
 steps:[
  {act(S){S.set(`<div class="h1 in center">Remember the difference!</div><div class="col2" style="margin-top:20px"><div data-id="ca"></div><div data-id="cp"></div></div><div data-id="ban"></div>`);},
   say:"Let's put everything together. Remember the difference!"},
  {act(S){S.add(`<div class="sumbox inL" style="border-color:#3b82f6"><h3 style="color:#93c5fd">PRESENT PERFECT ACTIVE</h3><div class="formula" style="font-size:28px;justify-content:flex-start;gap:8px"><div class="fb s">Subject</div><span class="plus">+</span><div class="fb h">have/has</div><span class="plus">+</span><div class="fb v">V3</div></div><div style="margin-top:22px">${S.sent('s:Scientists|h:have|v:discovered|o:a planet.','xs left')}</div><div class="focus">Focus: <b style="color:#93c5fd">who performs</b> the action</div></div>`,'ca');},
   say:"Active: subject, have or has, V3. Scientists have discovered a planet. Focus: who performs the action."},
  {act(S){S.add(`<div class="sumbox inL" style="border-color:#a855f7"><h3 style="color:#d8b4fe">PRESENT PERFECT PASSIVE</h3><div class="formula" style="font-size:28px;justify-content:flex-start;gap:8px"><div class="fb s">Subject</div><span class="plus">+</span><div class="fb h">have/has</div><span class="plus">+</span><div class="fb b">been</div><span class="plus">+</span><div class="fb v">V3</div></div><div style="margin-top:22px">${S.sent('s:A planet|h:has|b:been|v:discovered.','xs left')}</div><div class="focus">Focus: <b style="color:#d8b4fe">what receives</b> the action</div></div>`,'cp');},
   say:"Passive: subject, have or has, been, V3. A planet has been discovered. Focus: what receives the action."},
  {act(S){S.add(`<div class="banner zoom">Same tense. Same action. Different focus.</div>`,'ban');},
   say:"Same tense. Same action. Different focus."},
  {act(S){S.board(false);document.getElementById('stage').classList.remove('clean');S.sarra('pbig');S.full.innerHTML='';S.add('<div class="titlebg"></div>',S.full);
     const inter=S.P.mode==='inter';
     S.add(`<div class="endcard in"><div class="badge" style="font-size:28px;font-weight:800;letter-spacing:.18em;color:#5eead4">LESSON COMPLETE</div><h1>Congratulations!</h1>
       <div class="p" data-id="pv">You have successfully completed today’s Grammar Laboratory lesson.</div>
       ${inter?`<div class="score">★ ${S.P.stars} / ${window.LESSON.quizCount} stars</div>`:''}</div>`,S.full);S.confetti();S.sfx('ding');},
   bubble:'Well done, scientists!',
   say:"Congratulations! You have successfully completed today's Grammar Laboratory lesson."},
  {act(S){S.bubble(null);S.add(`<div class="p in" style="margin-top:26px;color:#d8b4fe">Today’s Grammar Laboratory lesson <b>has been successfully completed</b>!</div>`,'pv');},
   say:"Or, using the passive voice: today's Grammar Laboratory lesson has been successfully completed!"},
  {act(S){S.add(`<div class="p in" style="margin-top:40px;color:#5eead4;font-weight:800">Keep exploring · keep experimenting · keep learning!</div>`,'pv');},
   bubble:'See you next time!',
   say:"Grammar is a tool that helps us share scientific knowledge clearly. Keep exploring, keep experimenting, and keep learning!",hold:2}
 ]});

const quizCount=scenes.reduce((n,s)=>n+s.steps.filter(st=>st.quiz).length,0);
window.LESSON={scenes,quizCount};
})();
