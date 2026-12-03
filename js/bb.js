/* Standalone Blackboard-style test player (uses CP.questions + CP.papers) */
(function(){
'use strict';
const CP = window.CP;
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const inline = s => String(s).replace(/\[\[([\s\S]+?)\]\]/g, (m,c) => '<code>'+esc(c)+'</code>');
const MODULE = 'MODULE: (2026) 6SENG006C.1 Concurrent Programming (IIT Sri Lanka)';
const KEY = 'bb-practice-v1';
let S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){ S = {}; }
S.history = S.history || [];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };
const qById = id => CP.questions.find(q => q.id === id);
const itemQs = it => it.map(qById).filter(Boolean);
const itemMarks = it => itemQs(it).reduce((a,q)=>a+q.marks,0);
const paperMarks = items => items.reduce((a,it)=>a+itemMarks(it),0);
const papers = CP.papers.filter(p => !p.random);
const attempts = id => S.history.filter(h => h.paper === id).length;
let timer = null;
const app = $('#app');

const ICON = {
  cal:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 9h18M8 3v4M16 3v4"/><path d="M7 13h2M11 13h2M15 13h2M7 17h2M11 17h2M15 17h2" stroke-width="2"/></svg>',
  glass:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9"/></svg>',
  att:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="6" width="15" height="15" rx="1"/><path d="M6 3h15v15"/><path d="m7 13 3 3 5-6"/></svg>',
  mark:'<svg width="44" height="50" viewBox="0 0 24 28" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M5 2h14v24H5z"/><path d="M5 2c-2 0-2 3 0 3"/><rect x="8" y="7" width="3" height="3"/><rect x="13" y="7" width="3" height="3"/><rect x="8" y="12" width="3" height="3"/><rect x="13" y="12" width="3" height="3"/><rect x="8" y="17" width="3" height="3"/><rect x="13" y="17" width="3" height="3"/></svg>',
  clock:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8a2da5" stroke-width="2.2" stroke-linecap="round"><path d="M12 3a9 9 0 1 1-8.5 6"/><path d="M12 7v5l3 2"/></svg>',
  eye:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 20 20 4"/></svg>'
};

function top(title){
  return `<header class="top"><button class="x" data-home aria-label="Close">✕</button><nav class="crumb"><span class="m">${esc(MODULE)}</span><i class="m">›</i><span class="dim m">2026 New Learning Resources</span><i class="m">›</i><span class="dim m">Practice</span><i class="m">›</i><b>${esc(title)}</b></nav></header>`;
}
function side(p, minutes, items){
  return `<aside class="side"><h2>Details &amp; Information</h2>
    <div class="det">${ICON.cal}<div><b>Assessment due date</b><span>No due date</span></div></div>
    <div class="det">${ICON.glass}<div><b>Time limit</b><span>${minutes} minutes | Automatic submission</span></div></div>
    <div class="det">${ICON.att}<div><b>Attempts</b><span>Unlimited | ${attempts(p.id)} submitted</span></div></div>
    <h3>Marking</h3><div class="markbox"><span>${ICON.mark}Maximum points</span><b>${paperMarks(items)} points</b></div></aside>`;
}
function wireHome(){ $$('[data-home]').forEach(b => b.onclick = () => { if(S.cur && !S.cur.done){ S.cur.closed = true; save(); } clearInterval(timer); overview(S.cur && !S.cur.done ? S.cur.paper : (S.sel || papers[0].id)); }); }

/* ---------- 1. assessment overview (before starting) ---------- */
function overview(pid){
  clearInterval(timer);
  const p = papers.find(x => x.id === pid) || papers[0]; S.sel = p.id; save();
  const inProg = S.cur && !S.cur.done && S.cur.paper === p.id;
  const minutes = inProg ? S.cur.minutes : (S.min && S.min[p.id]) || p.minutes;
  app.innerHTML = top(p.title) + `<div class="scroll"><div class="title"><h1>${esc(p.title)}</h1></div>
   <div class="body"><main class="main">
     <div class="pick"><label for="paper">Practice test</label><select id="paper">${papers.map(x=>`<option value="${x.id}" ${x.id===p.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select>
       <label for="mins">Time limit</label><select id="mins" ${inProg?'disabled':''}>${[...new Set([p.minutes,120,90,60,45,30,15])].map(m=>`<option value="${m}" ${m===minutes?'selected':''}>${m} minutes</option>`).join('')}</select></div>
     <h2 class="tc">Instructions</h2>
     <div class="instr"><p>${esc(p.note)}</p><p>There ${p.items.length>1?`are <b>${p.items.length}</b> questions`:'is <b>1</b> question'} worth <b>${paperMarks(p.items)} points</b> in total. Answer ALL questions.</p>
       <p>This is a timed assessment. Once you start, the timer runs even if you leave the test. When time runs out, your work is <b>submitted automatically</b>.</p></div>
     <div class="startrow">${inProg ? `<button class="primary" id="go">Continue attempt</button><span class="muted">Attempt in progress</span>` : `<button class="primary" id="go">Start attempt</button>`}</div>
     ${S.history.filter(h=>h.paper===p.id).length ? `<h2 class="tc">Submitted attempts</h2><table class="hist"><tr><th>Attempt</th><th>Submitted</th><th>Self-marked score</th></tr>${S.history.filter(h=>h.paper===p.id).map((h,i)=>`<tr><td>Attempt ${i+1}</td><td>${new Date(h.date).toLocaleString()}</td><td>${h.score==null?'not marked':`${h.score} / ${h.total}`}</td></tr>`).join('')}</table>` : ''}
   </main>${side(p, minutes, p.items)}</div></div>
   <div class="modal" id="modal" hidden></div>`;
  wireHome();
  $('#paper').onchange = e => overview(e.target.value);
  $('#mins').onchange = e => { S.min = S.min || {}; S.min[p.id] = +e.target.value; save(); overview(p.id); };
  $('#go').onclick = () => {
    if(inProg){ S.cur.closed = false; save(); attempt(); return; }
    const md = $('#modal'); md.hidden = false;
    md.innerHTML = `<div class="dlg" role="dialog" aria-modal="true"><h2>Timed assessment</h2>
      <p>This assessment has a time limit of <b>${minutes} minutes</b>. The timer starts as soon as you select <b>Start attempt</b> and continues even if you leave the assessment.</p>
      <p>Your work is saved and submitted automatically when time is up.</p>
      <div class="btns"><button class="secondary" id="cancel">Cancel</button><button class="primary" id="start">Start attempt</button></div></div>`;
    $('#cancel').onclick = () => { md.hidden = true; };
    $('#start').onclick = () => { S.cur = { paper:p.id, title:p.title, minutes, items:p.items, start:Date.now(), answers:{}, done:false }; save(); attempt(); };
  };
}

/* ---------- 2. the test ---------- */
function attempt(){
  const cur = S.cur, p = papers.find(x => x.id === cur.paper), n = cur.items.length;
  const qHtml = (it, i) => { const qs = itemQs(it); return `<section class="q" id="q${i}"><div class="qh"><h3>Question ${i+1}</h3><span class="pts">${itemMarks(it)} Points</span></div>
    ${qs.map((q,k)=>`<div class="qt">${qs.length>1?`${String.fromCharCode(97+k)}) `:''}${inline(q.q)}${qs.length>1?` (${q.marks} marks)`:''}</div>`).join('')}
    <textarea class="ans" data-i="${i}" spellcheck="false" placeholder="Use the editor to format your answer">${esc(cur.answers[i]||'')}</textarea></section>`; };
  app.innerHTML = top(cur.title) + `<div class="scroll"><div class="title"><h1>${esc(cur.title)}</h1></div>
   <div class="body"><main class="main">
    <div class="bar"><i id="fill"></i></div>
    <div class="status"><span class="time">${ICON.clock}<span id="time"></span><button class="eye" id="eye" aria-label="Hide timer">${ICON.eye}</button></span><span id="left"></span></div>
    <h2 class="tc">Test Content</h2>${cur.items.map(qHtml).join('')}
   </main>${side(p, cur.minutes, cur.items)}</div></div>
   <footer class="foot"><div class="filter"><button class="fbtn" id="filter">Questions Filter (${n}) <span class="caret">▼</span></button><div class="menu" id="menu" hidden></div></div>
    <div class="fr"><button class="secondary big" id="saveclose">Save and Close</button><button class="submit big" id="submit">Submit</button></div></footer>
   <div class="modal" id="modal" hidden></div>`;
  wireHome();
  const remaining = () => cur.items.filter((_,i)=>!(cur.answers[i]||'').trim()).length;
  const upd = () => { $('#left').innerHTML = `<b>${remaining()}</b> OF ${n} QUESTIONS REMAINING`; };
  $$('.ans').forEach(ta => {
    ta.oninput = () => { cur.answers[ta.dataset.i] = ta.value; save(); upd(); };
    ta.onkeydown = e => { if(e.key==='Tab'){ e.preventDefault(); const s = ta.selectionStart; ta.value = ta.value.slice(0,s)+'    '+ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s+4; cur.answers[ta.dataset.i] = ta.value; save(); } };
  });
  upd();
  let hide = false; $('#eye').onclick = () => { hide = !hide; $('#time').style.visibility = hide ? 'hidden' : 'visible'; };
  const end = cur.start + cur.minutes*60000;
  const tick = () => { const t = $('#time'); if(!t){ clearInterval(timer); return; }
    const left = Math.max(0, end - Date.now());
    t.textContent = left > 60000 ? `${Math.ceil(left/60000)} minutes remaining` : `${Math.ceil(left/1000)} seconds remaining`;
    $('#fill').style.width = (left/(cur.minutes*60000)*100) + '%'; $('#fill').classList.toggle('low', left < 5*60000);
    if(left <= 0){ clearInterval(timer); finish(true); } };
  tick(); clearInterval(timer); timer = setInterval(tick, 1000);
  const menu = $('#menu');
  $('#filter').onclick = () => { if(!menu.hidden){ menu.hidden = true; return; }
    menu.innerHTML = `<div class="mh">Jump to</div>` + cur.items.map((it,i)=>`<button data-go="${i}"><span>Question ${i+1}</span><small>${(cur.answers[i]||'').trim()?'Answered':'Not answered'} · ${itemMarks(it)} points</small></button>`).join('');
    menu.hidden = false;
    $$('[data-go]', menu).forEach(b => b.onclick = () => { menu.hidden = true; $('#q'+b.dataset.go).scrollIntoView({behavior:'smooth', block:'start'}); }); };
  $('#saveclose').onclick = () => { cur.closed = true; save(); clearInterval(timer); overview(cur.paper); };
  $('#submit').onclick = () => { const r = remaining(), md = $('#modal'); md.hidden = false;
    md.innerHTML = `<div class="dlg" role="dialog" aria-modal="true"><h2>Submit assessment?</h2>
      <p>${r ? `You have <b>${r}</b> unanswered question${r>1?'s':''}.` : 'All questions have an answer.'} After you submit, you can’t change your answers.</p>
      <div class="btns"><button class="secondary" id="cancel">Cancel</button><button class="primary" id="ok">Submit</button></div></div>`;
    $('#cancel').onclick = () => { md.hidden = true; }; $('#ok').onclick = () => finish(false); };
}

/* ---------- 3. submission confirmation ---------- */
function finish(auto){
  clearInterval(timer);
  const cur = S.cur; cur.done = true; cur.used = Math.min(cur.minutes, Math.round((Date.now()-cur.start)/60000));
  const total = paperMarks(cur.items);
  S.history.push({paper:cur.paper, date:Date.now(), score:null, total, answers:cur.answers, items:cur.items, minutes:cur.minutes, used:cur.used}); save();
  const idx = S.history.length - 1;
  app.innerHTML = top(cur.title) + `<div class="scroll"><div class="title"><h1>${esc(cur.title)}</h1></div>
   <div class="body"><main class="main"><div class="done">
     <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#2e7d32" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="m7 12 3.5 3.5L17 9"/></svg>
     <h2>${auto ? 'Time is up – your attempt was submitted automatically' : 'Attempt submitted'}</h2>
     <p>Submitted ${new Date().toLocaleString()} · time used ${cur.used} of ${cur.minutes} minutes · ${cur.items.filter((_,i)=>(cur.answers[i]||'').trim()).length} of ${cur.items.length} questions answered.</p>
     <p class="muted">There is no real marker here, so the next step is to mark it yourself against the model answers.</p>
     <div class="btns" style="justify-content:flex-start"><button class="primary" id="markit">Mark my attempt</button><button class="secondary" id="back">Back to the test</button></div>
   </div></main>${side(papers.find(x=>x.id===cur.paper), cur.minutes, cur.items)}</div></div>`;
  S.cur = null; save(); wireHome();
  $('#back').onclick = () => overview(cur.paper);
  $('#markit').onclick = () => marking(idx);
}

/* ---------- 4. self-marking ---------- */
function marking(idx){
  const h = S.history[idx], p = papers.find(x=>x.id===h.paper); h.ticks = h.ticks || {};
  const all = h.items.flat().map(qById).filter(Boolean);
  app.innerHTML = top(p.title) + `<div class="scroll"><div class="title"><h1>Mark: ${esc(p.title)}</h1></div>
   <div class="body one"><main class="main">
    <div class="total">Score <b id="tot">0 / ${h.total}</b></div>
    ${h.items.map((it,i)=>{ const qs = itemQs(it); return `<section class="q"><div class="qh"><h3>Question ${i+1}</h3><span class="pts">${itemMarks(it)} Points</span></div>
      ${qs.map((q,k)=>`<div class="qt">${qs.length>1?`${String.fromCharCode(97+k)}) `:''}${inline(q.q)}</div>`).join('')}
      <h4>Your answer</h4>${(h.answers[i]||'').trim()?`<pre class="yours">${esc(h.answers[i])}</pre>`:'<p class="muted">No answer</p>'}
      ${qs.map((q,k)=>`<div class="rq" data-q="${q.id}"><details><summary>Model answer${qs.length>1?' – part '+String.fromCharCode(97+k):''}</summary><div class="model">${inline(q.answer)}${q.code?`<pre class="code">${esc(q.code)}</pre>`:''}</div></details>
        <h4>Marking points${qs.length>1?' – part '+String.fromCharCode(97+k):''} (${q.marks})</h4>
        <ul class="ck">${q.points.map((pt,j)=>`<li><label><input type="checkbox" data-pt="${j}" ${(h.ticks[q.id]||[]).includes(j)?'checked':''}> ${inline(pt)}</label></li>`).join('')}</ul>
        <p class="qs">0 / ${q.marks}</p></div>`).join('')}</section>`; }).join('')}
    <div class="btns" style="justify-content:flex-start;margin:20px 0 60px"><button class="primary" id="savemark">Save score</button><button class="secondary" id="back">Back to the test</button></div>
   </main></div></div>`;
  wireHome();
  const calc = () => { let sum = 0; all.forEach(q => { const sec = $(`.rq[data-q="${q.id}"]`); const t = $$('input[data-pt]:checked', sec).map(c=>+c.dataset.pt); h.ticks[q.id] = t; const sc = Math.round(t.length/q.points.length*q.marks); $('.qs', sec).textContent = `${sc} / ${q.marks}`; sum += sc; }); $('#tot').textContent = `${sum} / ${h.total}`; save(); return sum; };
  $$('input[data-pt]').forEach(c => c.onchange = calc); calc();
  $('#savemark').onclick = () => { h.score = calc(); save(); overview(p.id); };
  $('#back').onclick = () => overview(p.id);
}

if(S.cur && !S.cur.done && !S.cur.closed && (S.cur.start + S.cur.minutes*60000 > Date.now())) attempt();
else if(S.cur && !S.cur.done && (S.cur.start + S.cur.minutes*60000 <= Date.now())) finish(true);
else overview(S.sel || 'mock1');
})();
