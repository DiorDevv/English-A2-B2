const GOAL_KEY = 'eng_dailyGoals';
function gl() { return gll(GOAL_KEY)||{} }
function gs(d) { sll(GOAL_KEY,d) }

function getTodayGoals() {
  const all = gl();
  const today = new Date().toISOString().split('T')[0];
  if (!all[today]) {
    const s = (typeof gst === 'function' ? gst() : {});
    all[today] = {
      date: today,
      lessons: 0,
      lessonsTarget: s.dailyLessonsTarget || 1,
      speaking: 0,
      speakingTarget: s.dailySpeakingTarget || 2,
      srs: 0,
      srsTarget: s.dailySrsTarget || 10,
      quiz: 0,
      quizTarget: s.dailyQuizTarget || 1,
      writing: 0,
      writingTarget: s.dailyWritingTarget || 1,
      done: false
    };
    gs(all);
  }
  return all[today];
}

function updateGoal(type, val) {
  const all = gl();
  const today = new Date().toISOString().split('T')[0];
  if (!all[today]) all[today] = getTodayGoals();
  all[today][type] = val;
  gs(all);
}

function getGoalStats() {
  const all = gl();
  const today = new Date().toISOString().split('T')[0];
  const days = Object.keys(all).sort().reverse().slice(0, 7);
  const completed = days.filter(d => all[d]?.done).length;
  const streak = (() => {
    let r = 0;
    for (let i = 0; i < days.length; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = d.toISOString().split('T')[0];
      if (all[k]?.done) r++;
      else break;
    }
    return r;
  })();
  return { totalDays: days.length, completedDays: completed, streak, today: all[today] || getTodayGoals() };
}

function renderGoalBadge() {
  const g = getTodayGoals();
  const progress = [
    { label: 'Dars', current: g.lessons, target: g.lessonsTarget },
    { label: 'Speaking', current: g.speaking, target: g.speakingTarget },
    { label: 'SRS', current: g.srs, target: g.srsTarget },
    { label: 'Quiz', current: g.quiz, target: g.quizTarget },
    { label: 'Writing', current: g.writing, target: g.writingTarget },
  ];
  const totalPct = Math.round(progress.reduce((s, p) => s + Math.min(p.current / p.target, 1), 0) / progress.length * 100);
  const st = getGoalStats();
  return `
    <section class="goal" aria-label="Bugungi maqsad">
      <div class="dx-h"><span>Bugungi maqsad</span><span class="dx-hr">${g.done ? 'Bajarildi' : totalPct + '%'}${st.streak > 0 ? `, ${st.streak} kun ketma-ket` : ''}</span></div>
      <div class="goal-list">
        ${progress.map(p => {
          const pct = p.target ? Math.min(Math.round(p.current / p.target * 100), 100) : 100;
          return `<div><div class="goal-row"><span>${p.label}</span><b>${p.current}/${p.target}</b></div><div class="progress${pct >= 100 ? ' is-ok' : ''}" style="--v:${pct}%"><i></i></div></div>`;
        }).join('')}
      </div>
      <div class="goal-act">
        <button type="button" class="toolbar-btn" onclick="if(confirm('Bugungi maqsadni bajarildi deb belgilaysizmi?')){const g=getTodayGoals();g.done=true;gs((()=>{const a=gl();a[g.date]=g;return a})());renderGoalBadge();toast('Maqsad bajarildi!','success');celebrate()}">${g.done ? 'Bajarildi' : totalPct >= 80 ? 'Bajarildi deb belgilash' : 'Davom etmoqda'}</button>
        <button type="button" class="toolbar-btn" onclick="_showGoalSettings()">Sozlash</button>
      </div>
    </section>`;
}

window.renderGoalBadge = renderGoalBadge;

function _showGoalSettings() {
  const g = getTodayGoals();
  const html = `
    <div class="speaking-mode" style="text-align:left;padding:1rem">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <h2>Maqsad sozlash</h2>
        <button type="button" class="icon-btn" aria-label="Yopish" onclick="this.closest('#goalModal')?.remove()">${icon('x')}</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${[
          { key: 'lessonsTarget', label: 'Darslar', val: g.lessonsTarget },
          { key: 'speakingTarget', label: 'Speaking', val: g.speakingTarget },
          { key: 'srsTarget', label: 'SRS review', val: g.srsTarget },
          { key: 'quizTarget', label: 'Test', val: g.quizTarget },
          { key: 'writingTarget', label: 'Writing', val: g.writingTarget },
        ].map(item => `
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:var(--fs-s);color:var(--text2);min-width:100px">${item.label}</span>
            <input type="range" id="g_${item.key}" min="0" max="5" step="1" value="${item.val}" style="flex:1" oninput="document.getElementById('gv_${item.key}').textContent=this.value">
            <span style="font-size:var(--fs-s);color:var(--text);font-weight:600;min-width:20px;text-align:right" id="gv_${item.key}">${item.val}</span>
          </div>
        `).join('')}
        <button class="check-btn" onclick="const all=gl();const t=new Date().toISOString().split('T')[0];if(!all[t])all[t]=getTodayGoals();['lessonsTarget','speakingTarget','srsTarget','quizTarget','writingTarget'].forEach(k=>{all[t][k]=parseInt(document.getElementById('g_'+k).value)});gs(all);this.closest('#goalModal')?.remove();renderGoalBadge();toast('Maqsad saqlandi','success')">✓ Saqlash</button>
      </div>
    </div>`;
  let modal = document.getElementById('goalModal');
  if (!modal) { modal = document.createElement('div'); modal.id = 'goalModal'; modal.style.cssText = 'position:fixed;inset:0;z-index:1000;background:var(--c-overlay);display:flex;align-items:center;justify-content:center;padding:1rem'; document.body.appendChild(modal) }
  modal.innerHTML = `<div style="max-width:400px;width:100%">${html}</div>`;
  modal.onclick = e => { if (e.target === modal) modal.remove() };
}

(function() {
  const origSetDone = window.setDone;
  if (origSetDone) {
    window.setDone = function(id) {
      const r = origSetDone(id);
      if (r === false) return false;
      const g = getTodayGoals();
      g.lessons = (g.lessons || 0) + 1;
      updateGoal('lessons', g.lessons);
      return true;
    };
  }
})();

(function() {
  const origRecordActivity = window.recordActivity;
  if (origRecordActivity) {
    window.recordActivity = function(type) {
      origRecordActivity(type);
      const g = getTodayGoals();
      if (type === 'speaking') { g.speaking = (g.speaking || 0) + 1; updateGoal('speaking', g.speaking) }
    };
  }
})();
