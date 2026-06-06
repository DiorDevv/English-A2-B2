const GOAL_KEY = 'dailyGoals';
function gl() { try { return JSON.parse(localStorage.getItem(GOAL_KEY) || '{}') } catch { return {} } }
function gs(d) { localStorage.setItem(GOAL_KEY, JSON.stringify(d)) }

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
    { label: '📚 Dars', current: g.lessons, target: g.lessonsTarget },
    { label: '🎤 Speaking', current: g.speaking, target: g.speakingTarget },
    { label: '🧠 SRS', current: g.srs, target: g.srsTarget },
    { label: '🎯 Quiz', current: g.quiz, target: g.quizTarget },
    { label: '✍️ Writing', current: g.writing, target: g.writingTarget },
  ];
  const totalPct = Math.round(progress.reduce((s, p) => s + Math.min(p.current / p.target, 1), 0) / progress.length * 100);
  return `
    <div style="background:var(--bg2);border:1px solid ${g.done ? 'rgba(74,222,128,.2)' : 'var(--border2)'};border-radius:var(--radius-lg);padding:1rem 1.4rem;margin-bottom:1rem">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem">
        <span style="font-size:12px;font-weight:600;color:var(--text)">🎯 Bugungi maqsad</span>
        <span style="font-size:11px;color:${totalPct >= 100 ? 'var(--green)' : 'var(--text3)'}">${totalPct}% ${g.done ? '✅' : ''}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:4px;margin-bottom:.5rem">
        ${progress.map(p => {
          const pct = Math.min(Math.round(p.current / p.target * 100), 100);
          return `<div style="background:var(--bg3);border:1px solid var(--border2);border-radius:8px;padding:6px 8px">
            <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text3)">
              <span>${p.label}</span>
              <span style="font-weight:600;color:${pct >= 100 ? 'var(--green)' : 'var(--text)'}">${p.current}/${p.target}</span>
            </div>
            <div style="height:3px;background:rgba(255,255,255,.05);border-radius:2px;margin-top:4px;overflow:hidden">
              <div style="height:100%;width:${pct}%;background:${pct >= 100 ? 'var(--green)' : 'var(--gold)'};border-radius:2px;transition:width.4s"></div>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="toolbar-btn" style="font-size:11px;${!g.done && totalPct >= 80 ? 'background:rgba(74,222,128,.1);color:var(--green);border-color:rgba(74,222,128,.2)' : ''}" onclick="if(confirm('Bugungi maqsadni bajarildi deb belgilaysizmi?')){const g=getTodayGoals();g.done=true;gs((()=>{const a=gl();a[g.date]=g;return a})());renderGoalBadge();toast('🎉 Maqsad bajarildi!','success');celebrate()}">${g.done ? '✅ Bajarildi' : totalPct >= 80 ? '✅ Bajarildi deb belgilash' : '📝 Davom etmoqda'}</button>
        <button class="toolbar-btn" style="font-size:11px" onclick="_showGoalSettings()">⚙️ Sozlash</button>
      </div>
      ${(() => { const s = getGoalStats(); return s.streak > 0 ? `<div style="margin-top:6px;font-size:10px;color:var(--text3)">🔥 ${s.streak} kunlik streak · ${s.completedDays}/${s.totalDays} kun bajarilgan</div>` : '' })()}
    </div>`;
}

window.renderGoalBadge = renderGoalBadge;

function _showGoalSettings() {
  const g = getTodayGoals();
  const html = `
    <div class="speaking-mode" style="text-align:left;padding:1rem">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem">
        <span style="font-size:13px;font-weight:600">⚙️ Maqsad sozlash</span>
        <button class="toolbar-btn" onclick="this.closest('#goalModal')?.remove()">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${[
          { key: 'lessonsTarget', label: '📚 Darslar', val: g.lessonsTarget },
          { key: 'speakingTarget', label: '🎤 Speaking', val: g.speakingTarget },
          { key: 'srsTarget', label: '🧠 SRS review', val: g.srsTarget },
          { key: 'quizTarget', label: '🎯 Test', val: g.quizTarget },
          { key: 'writingTarget', label: '✍️ Writing', val: g.writingTarget },
        ].map(item => `
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:12px;color:var(--text2);min-width:100px">${item.label}</span>
            <input type="range" id="g_${item.key}" min="0" max="5" step="1" value="${item.val}" style="flex:1" oninput="document.getElementById('gv_${item.key}').textContent=this.value">
            <span style="font-size:12px;color:var(--text);font-weight:600;min-width:20px;text-align:right" id="gv_${item.key}">${item.val}</span>
          </div>
        `).join('')}
        <button class="check-btn" onclick="const all=gl();const t=new Date().toISOString().split('T')[0];if(!all[t])all[t]=getTodayGoals();['lessonsTarget','speakingTarget','srsTarget','quizTarget','writingTarget'].forEach(k=>{all[t][k]=parseInt(document.getElementById('g_'+k).value)});gs(all);this.closest('#goalModal')?.remove();renderGoalBadge();toast('Maqsad saqlandi','success')">✓ Saqlash</button>
      </div>
    </div>`;
  let modal = document.getElementById('goalModal');
  if (!modal) { modal = document.createElement('div'); modal.id = 'goalModal'; modal.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:1rem'; document.body.appendChild(modal) }
  modal.innerHTML = `<div style="max-width:400px;width:100%">${html}</div>`;
  modal.onclick = e => { if (e.target === modal) modal.remove() };
}

(function() {
  const origSetDone = window.setDone;
  if (origSetDone) {
    window.setDone = function(id) {
      origSetDone(id);
      const g = getTodayGoals();
      g.lessons = (g.lessons || 0) + 1;
      updateGoal('lessons', g.lessons);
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
