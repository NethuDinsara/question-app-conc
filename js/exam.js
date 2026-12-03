/* ===== Timed tests in a Blackboard-Ultra-style test screen ===== */
(function(){
'use strict';
const CP = window.CP;
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));
const esc = s => CP.esc(s);
const MODULE = 'MODULE: (2026) 6SENG006C.1 Concurrent Programming (IIT Sri Lanka)';
let tickTimer = null;

function shuffle(a){ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function pickDistinct(pool, n, usedT, usedI){
  const out = [];
  for(const q of shuffle(pool)){ if(out.length>=n) break; if(usedI.has(q.id) || usedT.has(q.topic)) continue; out.push(q); usedI.add(q.id); usedT.add(q.topic); }
  for(const q of shuffle(pool)){ if(out.length>=n) break; if(usedI.has(q.id)) continue; out.push(q); usedI.add(q.id); }
  return out;
}
function randomItems(){
  const Q = CP.questions.filter(q => !q.id.startsWith('pp-')), uT = new Set(), uI = new Set();
  const A = pickDistinct(Q.filter(q=>q.kind==='theory' && q.marks>=6 && q.marks<=10), 4, uT, uI);
  const B1 = pickDistinct(Q.filter(q=>q.kind==='theory' && q.marks>=9), 1, uT, uI);
  const B2 = pickDistinct(Q.filter(q=>q.kind==='code' && q.marks===15), 3, uT, uI);
  return A.concat(B1, B2).map(q => [q.id]);
}
const qById = id => CP.questions.find(q => q.id === id);
const itemQs = it => it.map(qById).filter(Boolean);
const itemMarks = it => itemQs(it).reduce((a,q)=>a+q.marks,0);
const paperMarks = items => items.reduce((a,it)=>a+itemMarks(it),0);
const attemptsOf = id => CP.state.exams.filter(e => e.paperId === id).length;

CP.pageExam = function(view, setWide){
  setWide(false);
  clearInterval(tickTimer);
  let cur = CP.state.examCur;
  if(cur && !Array.isArray(cur.items)){ CP.state.examCur = cur = null; CP.save(); }   // attempt saved by an older version
  if(cur && cur.submitted) return review(view);
  landing(view);
  if(cur && !cur.submitted && cur.open) openAttempt(view);
};

/* ---------- landing: list of tests ---------- */
function landing(view){
  const S = CP.state, cur = S.examCur;
  view.innerHTML = `<h1>Timed tests</h1>
  <p class="muted">Practise in a screen laid out like the Blackboard test page: one long page of questions, a countdown, a Questions Filter, Save and Close, and automatic submission when time runs out. Type code straight into the answer boxes, as you will on the day.</p>
  ${cur && !cur.submitted ? `<div class="tip"><b>Attempt in progress:</b> ${esc(cur.title)} – the timer is still running. <button class="btn small" id="bbResume">Continue attempt</button></div>` : ''}
  <div class="bbpapers">${CP.papers.map(p => { const items = p.random ? null : p.items; return `
    <div class="bbpaper"><div><h3>${esc(p.title)}</h3><p class="muted">${esc(p.note)}</p>
      <div class="row" style="gap:6px"><span class="chip">${p.minutes} minutes</span>${items?`<span class="chip">${items.length} question${items.length>1?'s':''}</span><span class="chip">${paperMarks(items)} points</span>`:'<span class="chip">8 questions</span>'}<span class="chip">${attemptsOf(p.id)} submitted</span></div></div>
      <div class="bbstart"><select data-min="${p.id}">${[p.minutes, ...[120,90,60,45,15].filter(m=>m!==p.minutes)].map(m=>`<option value="${m}">${m} min</option>`).join('')}</select><button class="btn" data-start="${p.id}" ${cur && !cur.submitted ? 'disabled' : ''}>Start attempt</button></div></div>`; }).join('')}</div>
  ${S.exams.length?`<h2>Your attempts</h2><table class="history"><tr><th>When</th><th>Test</th><th>Score</th></tr>${S.exams.slice().reverse().map(e=>`<tr><td>${new Date(e.date).toLocaleString()}</td><td>${esc(e.style)}</td><td><b>${e.score}/${e.total}</b> (${e.pct}%)</td></tr>`).join('')}</table>`:''}`;
  $$('[data-start]', view).forEach(b => b.onclick = () => {
    const p = CP.papers.find(x => x.id === b.dataset.start);
    S.examCur = { paperId:p.id, title:p.title, minutes:+$(`[data-min="${p.id}"]`, view).value, start:Date.now(),
                  items: p.random ? randomItems() : p.items, answers:{}, ticks:{}, submitted:false, open:true };
    CP.save(); openAttempt(view);
  });
  const r = $('#bbResume', view); if(r) r.onclick = () => { S.examCur.open = true; CP.save(); openAttempt(view); };
}

/* ---------- the attempt screen ---------- */
function openAttempt(view){
  const S = CP.state, cur = S.examCur;
  const total = paperMarks(cur.items), n = cur.items.length;
  const ov = $('#bb'); ov.classList.add('open'); document.body.style.overflow = 'hidden';
  const qHtml = (it, i) => { const qs = itemQs(it);
    return `<section class="bbq" id="bbq${i}"><div class="bbqhead"><h3>Question ${i+1}</h3><span class="bbpts">${itemMarks(it)} Points</span></div>
      ${qs.map((q, k) => `<div class="bbqtext">${qs.length>1?`<b>${String.fromCharCode(97+k)})</b> `:''}${CP.inline(q.q)} ${qs.length>1?`(${q.marks} marks)`:''}</div>`).join('')}
      <textarea class="bbans" data-i="${i}" spellcheck="false" placeholder="Use the editor to format your answer">${esc(cur.answers[i]||'')}</textarea></section>`; };
  ov.innerHTML = `
   <div class="bbtop"><button class="bbx" id="bbClose" aria-label="Save and close">✕</button><div class="bbcrumb"><span class="bbmod">${esc(MODULE)}</span><i class="bbmod">›</i><span class="dim bbmod">Practice tests</span><i class="bbmod">›</i><b>${esc(cur.title)}</b></div></div>
   <div class="bbscroll">
    <div class="bbtitle"><h1>${esc(cur.title)}</h1></div>
    <div class="bbbody">
     <div class="bbmain">
      <div class="bbbar"><i id="bbFill"></i></div>
      <div class="bbstatus"><span class="bbtime"><svg class="bbclock" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 1-8.5 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg> <span id="bbTime"></span> <button class="bbeye" id="bbEye" aria-label="Hide or show timer"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 20 20 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></span><span id="bbLeft"></span></div>
      <h2 class="bbtc">Test Content</h2>
      ${cur.items.map(qHtml).join('')}
     </div>
     <aside class="bbside"><h2>Details &amp; Information</h2>
      <div class="bbdet"><span class="bbic">▦</span><div><b>Assessment due date</b><br>No due date</div></div>
      <div class="bbdet"><span class="bbic">⧗</span><div><b>Time limit</b><br>${cur.minutes} minutes | Automatic submission</div></div>
      <div class="bbdet"><span class="bbic">☑</span><div><b>Attempts</b><br>Unlimited | ${attemptsOf(cur.paperId)} submitted</div></div>
      <h3>Marking</h3><div class="bbmark"><span>Maximum points</span><b>${total} points</b></div>
     </aside>
    </div>
   </div>
   <div class="bbfoot"><div class="bbfilter"><button class="bbfbtn" id="bbFilter">Questions Filter (${n}) ▾</button><div class="bbmenu" id="bbMenu" hidden></div></div>
     <div class="row"><button class="bbsave" id="bbSave">Save and Close</button><button class="bbsubmit" id="bbSubmit">Submit</button></div></div>
   <div class="bbmodal" id="bbModal" hidden></div>`;

  const remaining = () => cur.items.filter((_,i) => !(cur.answers[i]||'').trim()).length;
  const updLeft = () => { $('#bbLeft', ov).innerHTML = `<b>${remaining()}</b> OF ${n} QUESTIONS REMAINING`; };
  $$('.bbans', ov).forEach(ta => {
    ta.addEventListener('input', () => { cur.answers[ta.dataset.i] = ta.value; CP.save(); updLeft(); });
    ta.addEventListener('keydown', e => { if(e.key==='Tab'){ e.preventDefault(); const s = ta.selectionStart; ta.value = ta.value.slice(0,s)+'    '+ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s+4; cur.answers[ta.dataset.i] = ta.value; CP.save(); } });
  });
  updLeft();

  let hidden = false;
  $('#bbEye', ov).onclick = () => { hidden = !hidden; $('#bbTime', ov).style.visibility = hidden ? 'hidden' : 'visible'; };
  const end = cur.start + cur.minutes*60000;
  const tick = () => {
    if(!$('#bbTime')){ clearInterval(tickTimer); return; }
    const left = Math.max(0, end - Date.now());
    const m = Math.ceil(left/60000), s = Math.ceil(left/1000);
    $('#bbTime', ov).textContent = left > 60000 ? `${m} minutes remaining` : `${s} seconds remaining`;
    $('#bbFill', ov).style.width = (left / (cur.minutes*60000) * 100) + '%';
    $('#bbFill', ov).classList.toggle('low', left < 5*60000);
    if(left <= 0){ clearInterval(tickTimer); CP.toast('Time is up – your attempt was submitted automatically'); submit(view); }
  };
  tick(); clearInterval(tickTimer); tickTimer = setInterval(tick, 1000);

  // questions filter
  const menu = $('#bbMenu', ov);
  $('#bbFilter', ov).onclick = () => {
    if(!menu.hidden){ menu.hidden = true; return; }
    menu.innerHTML = cur.items.map((it, i) => { const done = (cur.answers[i]||'').trim(); return `<button data-go="${i}"><span>Question ${i+1}</span><small>${done?'Answered':'Not answered'} · ${itemMarks(it)} pts</small></button>`; }).join('');
    menu.hidden = false;
    $$('[data-go]', menu).forEach(b => b.onclick = () => { menu.hidden = true; document.getElementById('bbq'+b.dataset.go).scrollIntoView({behavior:'smooth', block:'start'}); });
  };
  const close = () => { cur.open = false; CP.save(); clearInterval(tickTimer); ov.classList.remove('open'); ov.innerHTML=''; document.body.style.overflow=''; CP.pageExam(view, ()=>{}); };
  $('#bbSave', ov).onclick = () => { CP.toast('Saved – the timer keeps running'); close(); };
  $('#bbClose', ov).onclick = () => { CP.toast('Saved – the timer keeps running'); close(); };
  $('#bbSubmit', ov).onclick = () => {
    const r = remaining(), md = $('#bbModal', ov);
    md.hidden = false;
    md.innerHTML = `<div class="bbdlg" role="dialog" aria-modal="true"><h2>Submit your attempt?</h2>
      <p>${r ? `You have <b>${r}</b> unanswered question${r>1?'s':''}. ` : 'You answered every question. '}You can’t change your answers after you submit.</p>
      <div class="row" style="justify-content:flex-end"><button class="bbsave" id="bbCancel">Cancel</button><button class="bbsubmit" id="bbConfirm">Submit</button></div></div>`;
    $('#bbCancel', md).onclick = () => { md.hidden = true; };
    $('#bbConfirm', md).onclick = () => submit(view);
  };
}

function submit(view){
  clearInterval(tickTimer);
  const cur = CP.state.examCur; cur.submitted = true; cur.open = false; cur.used = Math.round((Date.now()-cur.start)/60000); CP.save();
  const ov = $('#bb'); ov.classList.remove('open'); ov.innerHTML = ''; document.body.style.overflow = '';
  CP.pageExam(view, ()=>{}); window.scrollTo(0,0);
}

/* ---------- review and self-marking ---------- */
function review(view){
  const S = CP.state, cur = S.examCur;
  const total = paperMarks(cur.items);
  view.innerHTML = `<h1>Attempt submitted</h1><p class="muted">${esc(cur.title)} · time used ${cur.used||'?'} of ${cur.minutes} minutes. Now mark it: compare each answer with the model, then tick only the points you really made.</p>
   <div class="examtimer"><span>Running total</span><span class="t" id="exTotal">0 / ${total}</span></div>
   ${cur.items.map((it, i) => { const qs = itemQs(it); return `<section class="exam-q"><h3>Question ${i+1} <span class="chip">${itemMarks(it)} marks</span></h3>
     ${qs.map((q,k)=>`<div class="qtext" style="margin-bottom:8px">${qs.length>1?`<b>${String.fromCharCode(97+k)})</b> `:''}${CP.inline(q.q)}</div>`).join('')}
     <h4>Your answer</h4>${(cur.answers[i]||'').trim()?`<pre class="youans">${esc(cur.answers[i])}</pre>`:'<p class="muted">(blank)</p>'}
     ${qs.map((q,k)=>`<div class="rq" data-q="${q.id}"><details><summary>Model answer${qs.length>1?' – part '+String.fromCharCode(97+k):''} <a class="chip" href="#/learn/${q.topic}">revise topic</a></summary><div class="answer">${CP.inline(q.answer)}${q.code?CP.codeBox(q.code,'Model solution'):''}</div></details>
       <h4>Marking points${qs.length>1?' – part '+String.fromCharCode(97+k):''} (${q.marks} marks)</h4><ul class="checklist">${q.points.map((p,j)=>`<li><label><input type="checkbox" data-pt="${j}" ${(cur.ticks[q.id]||[]).includes(j)?'checked':''}> <span>${CP.inline(p)}</span></label></li>`).join('')}</ul>
       <p class="score" data-qs>0 / ${q.marks}</p></div>`).join('')}</section>`; }).join('')}
   <div class="row"><button class="btn ok" id="exFinish">Save result</button><button class="btn ghost" id="exNew">Back to tests</button></div><div id="exOut"></div>`;
  const allQ = cur.items.flat().map(qById).filter(Boolean);
  const calc = () => { let sum = 0;
    allQ.forEach(q => { const sec = $(`.rq[data-q="${q.id}"]`); const t = $$('input[data-pt]:checked', sec).map(c=>+c.dataset.pt); cur.ticks[q.id] = t; const sc = Math.round(t.length/q.points.length*q.marks); $('[data-qs]', sec).textContent = `${sc} / ${q.marks}`; sum += sc; });
    $('#exTotal').textContent = `${sum} / ${total} (${Math.round(sum/total*100)}%)`; CP.save(); return sum; };
  $$('input[data-pt]').forEach(c => c.addEventListener('change', calc));
  calc();
  $('#exFinish').onclick = () => { const sum = calc(); const pct = Math.round(sum/total*100);
    S.exams.push({date:Date.now(), paperId:cur.paperId, style:cur.title, score:sum, total, pct});
    allQ.forEach(q => { S.qscore[q.id] = Math.round((cur.ticks[q.id]||[]).length/q.points.length*q.marks); });
    const weak = allQ.filter(q => (cur.ticks[q.id]||[]).length/q.points.length < .6);
    const topics = [...new Set(weak.map(q=>q.topic))];
    S.examCur = null; CP.save();
    $('#exOut').innerHTML = `<div class="tip" style="margin-top:16px"><p class="score">Saved: ${sum}/${total} – ${pct}%</p>${topics.length?`<p>Revise these next:</p><ul>${topics.map(t=>`<li><a href="#/learn/${t}">${esc(CP.lessons.find(l=>l.id===t).title)}</a></li>`).join('')}</ul>`:'<p>Strong attempt – no topic under 60%.</p>'}<button class="btn" id="exBack">Back to tests</button></div>`;
    $('#exBack').onclick = () => { CP.pageExam(view, ()=>{}); window.scrollTo(0,0); };
    $('#exFinish').disabled = true; };
  $('#exNew').onclick = () => { S.examCur = null; CP.save(); CP.pageExam(view, ()=>{}); };
}

/* shared helper (used by the code tasks' Reset button) */
function twoStep(btn, ask, act){ const orig = btn.textContent; let armed = false, t;
  btn.onclick = () => { if(armed){ clearTimeout(t); act(); return; } armed = true; btn.textContent = ask; t = setTimeout(() => { armed = false; btn.textContent = orig; }, 4000); }; }
CP.twoStep = twoStep;
})();
