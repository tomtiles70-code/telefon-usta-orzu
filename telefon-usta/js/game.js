// ==================== GAME STATE ====================
let game = {
  money: 100, xp: 0, level: 1, totalFixed: 0, totalEarned: 0,
  tools: ['screwdriver'], parts: {screen:2,battery:2,camera:1,speaker:1,microphone:1,chargeport:1},
  workshopItems: [], upgradeLevels: {speed:0,quality:0,patience:0,reputation:0,multitask:0,haggle:0},
  missionProgress: {}, dailyStreak: 0, lastDaily: null, settings: {sound:true,vibration:true,language:'uz'},
  currentPhone: null, repairStep: 0, timerInterval: null, timeLeft: 0
};

function saveGame() { localStorage.setItem('telefonUsta', JSON.stringify(game)); }
function loadGame() {
  const d = localStorage.getItem('telefonUsta');
  if (d) { const parsed = JSON.parse(d); Object.assign(game, parsed); }
}

// ==================== NAVIGATION ====================
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navBtn = document.querySelector(`[data-screen="${id}"]`);
  if (navBtn) navBtn.classList.add('active');
  const nav = document.getElementById('bottom-nav');
  nav.style.display = id === 'menu-screen' ? 'none' : 'flex';
  updateTopBars();
  if (id === 'shop-screen') renderShop();
  if (id === 'upgrade-screen') renderUpgrades();
  if (id === 'workshop-screen') renderWorkshop();
}

function updateTopBars() {
  document.querySelectorAll('.money-val').forEach(e => e.textContent = '$' + game.money);
  document.querySelectorAll('.xp-val').forEach(e => e.textContent = game.xp + '/' + xpForLevel(game.level));
  document.querySelectorAll('.level-val').forEach(e => e.textContent = 'Lv.' + game.level);
  document.querySelectorAll('.xp-bar-fill').forEach(e => e.style.width = (game.xp / xpForLevel(game.level) * 100) + '%');
}

function toast(msg, type = 'info') {
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

// ==================== WORKSHOP ====================
function renderWorkshop() {
  const area = document.getElementById('workshop-content');
  if (game.currentPhone) { renderRepairView(area); }
  else { renderWaitingView(area); }
}

function renderWaitingView(area) {
  area.innerHTML = `
    <div class="workbench">
      <div class="waiting-state">
        <div class="wait-icon">📱</div>
        <p>Mijoz kutilmoqda...</p>
        <button class="btn btn-primary" onclick="newCustomer()">
          <span class="icon">👋</span> Mijozni chaqir
        </button>
      </div>
    </div>
    <div class="section-title">📋 Missiyalar</div>
    <div id="missions-area"></div>`;
  renderMissions();
}

function newCustomer() {
  const availBrands = BRANDS.filter(b => b.minLv <= game.level);
  const brand = availBrands[Math.floor(Math.random() * availBrands.length)];
  const availProblems = PROBLEMS.filter(p => p.difficulty <= Math.ceil(game.level / 5) + 1);
  const numProblems = Math.min(1 + Math.floor(game.level / 8), 3);
  const selected = [];
  const shuffled = [...availProblems].sort(() => Math.random() - 0.5);
  for (let i = 0; i < Math.min(numProblems, shuffled.length); i++) selected.push(shuffled[i]);

  const isVip = game.upgradeLevels.reputation > 0 && Math.random() < game.upgradeLevels.reputation * 0.1;
  const baseReward = selected.reduce((s, p) => s + (20 + p.difficulty * 15), 0);
  const reward = Math.floor(baseReward * (1 + game.upgradeLevels.haggle * 0.1) * (1 + game.upgradeLevels.quality * 0.05) * (isVip ? 2 : 1));
  const baseTime = selected.reduce((s, p) => s + p.timeBonus, 0) + 20 + game.upgradeLevels.patience * 5;
  const hasAC = game.workshopItems.includes('ac_unit');
  const hasTV = game.workshopItems.includes('tv');
  const totalTime = baseTime + (hasAC ? 10 : 0) + (hasTV ? 15 : 0);

  game.currentPhone = {
    brand: brand.name, brandIcon: brand.img, problems: selected,
    customer: CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)],
    avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
    reward, isVip, totalTime, fixedProblems: [], currentStep: 'inspect', tested: false
  };
  game.timeLeft = totalTime;
  startTimer();
  renderWorkshop();
  saveGame();
}

function startTimer() {
  clearInterval(game.timerInterval);
  game.timerInterval = setInterval(() => {
    game.timeLeft--;
    const bar = document.getElementById('timer-fill');
    if (bar) bar.style.width = (game.timeLeft / game.currentPhone.totalTime * 100) + '%';
    const label = document.getElementById('timer-label');
    if (label) label.textContent = game.timeLeft + 's';
    if (game.timeLeft <= 0) { customerLeft(); }
  }, 1000);
}

function customerLeft() {
  clearInterval(game.timerInterval);
  game.currentPhone = null;
  toast("⏰ Mijoz ketdi! Vaqt tugadi.", 'error');
  renderWorkshop();
  saveGame();
}

function renderRepairView(area) {
  const p = game.currentPhone;
  const stepsHTML = getStepsHTML();
  const problemsHTML = p.problems.map((pr, i) => {
    const fixed = p.fixedProblems.includes(pr.id);
    return `<span class="problem-tag" style="${fixed ? 'background:rgba(16,185,129,.15);color:var(--green)' : ''}">${pr.icon} ${pr.name} ${fixed ? '✅' : ''}</span>`;
  }).join(' ');

  const phoneClass = p.currentStep === 'done' ? 'fixed' : (p.currentStep !== 'inspect' ? 'opened' : '');
  const screenIcon = p.problems[0]?.icon || '📱';
  const crackOverlay = p.problems.some(pr => pr.id.includes('screen') || pr.id === 'cracked_screen') && !p.fixedProblems.includes('cracked_screen') ? '<div class="crack-overlay"></div>' : '';

  area.innerHTML = `
    <div class="customer-panel">
      <div class="customer-info">
        <div class="customer-avatar">${p.avatar}</div>
        <div class="customer-details">
          <h3>${p.customer} ${p.isVip ? '👑 VIP' : ''}</h3>
          <p>${p.brand} ${p.brandIcon}</p>
        </div>
        <div class="reward-display">💰 $${p.reward}</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">${problemsHTML}</div>
      <div class="timer-bar"><div class="timer-bar-fill" id="timer-fill" style="width:${game.timeLeft/p.totalTime*100}%"></div></div>
      <div style="text-align:right;margin-top:4px"><span style="font-size:12px;color:var(--text-dim)" id="timer-label">${game.timeLeft}s</span></div>
    </div>
    <div class="repair-steps">${stepsHTML}</div>
    <div class="workbench">
      <div class="phone-on-bench ${phoneClass}">
        ${crackOverlay}
        <div class="phone-screen-area"><div class="screen-content">${p.currentStep==='done'?'✅':screenIcon}</div></div>
        <div class="phone-home-btn"></div>
        <div class="phone-brand">${p.brand}</div>
      </div>
    </div>
    <div class="repair-tools" id="tools-area"></div>
    ${p.currentStep === 'done' ? `<button class="btn btn-green" onclick="completeRepair()" style="margin-top:8px"><span class="icon">✅</span> Topshirish</button>` : ''}`;
  renderTools();
}

function getStepsHTML() {
  const steps = ['inspect','open','repair','test','done'];
  const labels = ['Tekshirish','Ochish','Tuzatish','Test','Tayyor'];
  const p = game.currentPhone;
  const ci = steps.indexOf(p.currentStep);
  return steps.map((s, i) => {
    let cls = 'step-pill';
    if (i < ci) cls += ' done';
    if (i === ci) cls += ' active';
    return `<div class="${cls}">${labels[i]}</div>`;
  }).join('');
}

function renderTools() {
  const p = game.currentPhone;
  const area = document.getElementById('tools-area');
  if (!area) return;

  let btns = '';
  if (p.currentStep === 'inspect') {
    btns = `<div class="tool-btn active" onclick="doStep('inspect')"><div class="tool-icon">🔍</div>Tekshir</div>`;
  } else if (p.currentStep === 'open') {
    btns = `<div class="tool-btn active" onclick="doStep('open')"><div class="tool-icon">🪛</div>Ochish</div>`;
  } else if (p.currentStep === 'repair') {
    const unfixed = p.problems.filter(pr => !p.fixedProblems.includes(pr.id));
    unfixed.forEach(pr => {
      const hasTool = game.tools.includes(pr.tool);
      const hasPart = !pr.part || game.parts[pr.part] > 0;
      const disabled = (!hasTool || !hasPart) ? 'disabled' : '';
      const label = !hasTool ? '🔒 Asbob kerak' : (!hasPart ? '📦 Qism kerak' : pr.name);
      btns += `<div class="tool-btn ${disabled}" onclick="fixProblem('${pr.id}')"><div class="tool-icon">${pr.icon}</div>${label}</div>`;
    });
    if (unfixed.length === 0) {
      btns = `<div class="tool-btn active" onclick="doStep('toTest')"><div class="tool-icon">✅</div>Testga o't</div>`;
    }
  } else if (p.currentStep === 'test') {
    btns = `<div class="tool-btn active" onclick="doStep('test')"><div class="tool-icon">🧪</div>Test qilish</div>`;
  }
  area.innerHTML = btns;
}

function doStep(step) {
  const p = game.currentPhone;
  if (!p) return;
  if (step === 'inspect') { p.currentStep = 'open'; toast('📋 Nosozliklar aniqlandi!', 'info'); }
  else if (step === 'open') { p.currentStep = 'repair'; toast('🪛 Telefon ochildi!', 'info'); }
  else if (step === 'toTest') { p.currentStep = 'test'; toast('🧪 Testga tayyor!', 'info'); }
  else if (step === 'test') { p.currentStep = 'done'; p.tested = true; toast('✅ Barcha testlar o\'tdi!', 'success'); }
  renderWorkshop();
  saveGame();
}

function fixProblem(probId) {
  const p = game.currentPhone;
  const prob = p.problems.find(pr => pr.id === probId);
  if (!prob || p.fixedProblems.includes(probId)) return;
  if (!game.tools.includes(prob.tool)) { toast('🔒 ' + prob.tool + ' asbob kerak!', 'error'); return; }
  if (prob.part && game.parts[prob.part] <= 0) { toast('📦 ' + prob.part + ' qismi kerak!', 'error'); return; }
  if (prob.part) game.parts[prob.part]--;
  p.fixedProblems.push(probId);
  toast('✅ ' + prob.name + ' tuzatildi!', 'success');
  // mission tracking
  if (prob.id === 'virus' || prob.id === 'slow_phone') trackMission('virus', 1);
  if (prob.part === 'screen') trackMission('part_screen', 1);
  renderWorkshop();
  saveGame();
}

function completeRepair() {
  clearInterval(game.timerInterval);
  const p = game.currentPhone;
  const allFixed = p.problems.every(pr => p.fixedProblems.includes(pr.id));
  let earned = allFixed ? p.reward : Math.floor(p.reward * 0.5);
  const speedBonus = game.upgradeLevels.speed * 0.1;
  const hasChair = game.workshopItems.includes('chair');
  if (hasChair) earned = Math.floor(earned * 1.1);
  const fast = game.timeLeft > p.totalTime * 0.5;

  game.money += earned;
  game.totalEarned += earned;
  game.totalFixed++;
  const xpGain = 15 + p.problems.length * 10;
  game.xp += xpGain;

  // Level up check
  while (game.xp >= xpForLevel(game.level)) { game.xp -= xpForLevel(game.level); game.level++; toast('🎉 Level ' + game.level + '!', 'success'); }

  // Mission tracking
  trackMission('fix', 1);
  trackMission('earn', earned);
  if (fast) trackMission('fast', 1);
  if (allFixed && p.tested) trackMission('perfect', 1);
  trackMission('brand_' + p.brand, 1);

  showModal('💰 Tuzatish tugadi!', allFixed ? 'Mukammal ish!' : 'Qisman tuzatildi', '+$' + earned + '\n+' + xpGain + ' XP' + (fast ? '\n⚡ Tezlik bonusi!' : ''));

  game.currentPhone = null;
  updateTopBars();
  saveGame();
}

// ==================== SHOP ====================
let currentShopTab = 'parts';

function renderShop() {
  renderShopTabs();
  renderShopItems();
}

function renderShopTabs() {
  document.querySelectorAll('.shop-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === currentShopTab);
  });
}

function switchShopTab(tab) { currentShopTab = tab; renderShop(); }

function renderShopItems() {
  const grid = document.getElementById('shop-grid');
  const items = SHOP_ITEMS[currentShopTab] || [];
  grid.innerHTML = items.map(item => {
    let owned = false, stock = '';
    if (currentShopTab === 'tools') { owned = game.tools.includes(item.id); }
    else if (currentShopTab === 'parts') { stock = `(${game.parts[item.id] || 0} ta)`; }
    else if (currentShopTab === 'workshop') { owned = game.workshopItems.includes(item.id); }
    return `<div class="shop-item ${owned ? 'owned' : ''}" onclick="buyItem('${currentShopTab}','${item.id}')">
      <div class="item-icon">${item.icon}</div>
      <div class="item-info"><h4>${item.name}</h4><p>${item.desc}</p></div>
      <div style="text-align:right">
        <div class="item-price">${owned ? '✅' : '$' + item.price}</div>
        ${stock ? `<div class="item-stock">${stock}</div>` : ''}
      </div></div>`;
  }).join('');
}

function buyItem(cat, id) {
  const item = SHOP_ITEMS[cat].find(i => i.id === id);
  if (!item) return;
  if (cat === 'tools') {
    if (game.tools.includes(id)) { toast('Allaqachon bor!', 'info'); return; }
    if (game.money < item.price) { toast('💸 Pul yetarli emas!', 'error'); return; }
    game.money -= item.price; game.tools.push(id);
    toast('✅ ' + item.name + ' sotib olindi!', 'success');
  } else if (cat === 'parts') {
    if (game.money < item.price) { toast('💸 Pul yetarli emas!', 'error'); return; }
    game.money -= item.price;
    game.parts[id] = (game.parts[id] || 0) + 1;
    toast('✅ ' + item.name + ' +1', 'success');
  } else if (cat === 'workshop') {
    if (game.workshopItems.includes(id)) { toast('Allaqachon bor!', 'info'); return; }
    if (game.money < item.price) { toast('💸 Pul yetarli emas!', 'error'); return; }
    game.money -= item.price; game.workshopItems.push(id);
    toast('✅ ' + item.name + ' o\'rnatildi!', 'success');
  }
  updateTopBars(); renderShop(); saveGame();
}

// ==================== UPGRADES ====================
function renderUpgrades() {
  const area = document.getElementById('upgrades-list');
  area.innerHTML = UPGRADES.map(u => {
    const lv = game.upgradeLevels[u.id] || 0;
    const cost = Math.floor(u.baseCost * Math.pow(u.mult, lv));
    const pct = (lv / u.maxLv * 100);
    const maxed = lv >= u.maxLv;
    return `<div class="upgrade-card">
      <div class="upgrade-header">
        <span class="icon">${u.icon}</span>
        <div><h4>${u.name}</h4><span>${u.desc}</span></div>
      </div>
      <div class="upgrade-bar"><div class="upgrade-bar-fill" style="width:${pct}%"></div></div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:12px;color:var(--text-dim)">Level ${lv}/${u.maxLv}</span>
        ${maxed ? '<span style="color:var(--green);font-size:13px;font-weight:600">MAX ✅</span>' : 
        `<button class="btn btn-small btn-orange" onclick="buyUpgrade('${u.id}')">⬆️ $${cost}</button>`}
      </div></div>`;
  }).join('');
}

function buyUpgrade(id) {
  const u = UPGRADES.find(u => u.id === id);
  const lv = game.upgradeLevels[id] || 0;
  if (lv >= u.maxLv) { toast('Maksimal darajada!', 'info'); return; }
  const cost = Math.floor(u.baseCost * Math.pow(u.mult, lv));
  if (game.money < cost) { toast('💸 Pul yetarli emas!', 'error'); return; }
  game.money -= cost;
  game.upgradeLevels[id] = lv + 1;
  toast('⬆️ ' + u.name + ' → Level ' + (lv + 1), 'success');
  updateTopBars(); renderUpgrades(); saveGame();
}

// ==================== MISSIONS ====================
function renderMissions() {
  const area = document.getElementById('missions-area');
  if (!area) return;
  area.innerHTML = MISSIONS.slice(0, 4).map(m => {
    const progress = game.missionProgress[m.id] || 0;
    const pct = Math.min(progress / m.target * 100, 100);
    const done = progress >= m.target;
    return `<div class="mission-card">
      <h4>${m.icon} ${m.name} ${done ? '✅' : ''}</h4>
      <div class="mission-progress">
        <div class="mission-bar"><div class="mission-bar-fill" style="width:${pct}%"></div></div>
        <span class="mission-count">${Math.min(progress, m.target)}/${m.target}</span>
      </div>
      ${done ? `<button class="btn btn-small btn-green" onclick="claimMission('${m.id}')" style="margin-top:8px">🎁 $${m.reward} olish</button>` : ''}
    </div>`;
  }).join('');
}

function trackMission(type, amount) {
  MISSIONS.forEach(m => {
    if (m.type === type) { game.missionProgress[m.id] = (game.missionProgress[m.id] || 0) + amount; }
  });
}

function claimMission(id) {
  const m = MISSIONS.find(m => m.id === id);
  if (!m || (game.missionProgress[id] || 0) < m.target) return;
  game.money += m.reward;
  game.missionProgress[id] = -9999; // mark claimed
  toast('🎁 +$' + m.reward + ' bonus!', 'success');
  updateTopBars(); renderMissions(); saveGame();
}

// ==================== DAILY BONUS ====================
function checkDailyBonus() {
  const today = new Date().toDateString();
  if (game.lastDaily === today) return;
  showDailyModal();
}

function showDailyModal() {
  const day = game.dailyStreak % 7;
  const reward = DAILY_REWARDS[day];
  const hasCoffee = game.workshopItems.includes('coffee');
  const finalReward = hasCoffee ? reward * 2 : reward;
  showModal('🎁 Kundalik bonus!', `${game.dailyStreak + 1}-kun`, '+$' + finalReward, () => {
    game.money += finalReward;
    game.dailyStreak++;
    game.lastDaily = new Date().toDateString();
    updateTopBars(); saveGame();
  });
}

// ==================== MODAL ====================
function showModal(title, subtitle, rewardText, onClose) {
  const overlay = document.getElementById('modal-overlay');
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-subtitle').textContent = subtitle;
  document.getElementById('modal-reward').textContent = rewardText;
  overlay.classList.add('active');
  document.getElementById('modal-close-btn').onclick = () => {
    overlay.classList.remove('active');
    if (onClose) onClose();
    renderWorkshop();
  };
}

// ==================== REWARD AD (SIMULATED) ====================
function watchAd() {
  const adReward = 50 + game.level * 10;
  showModal('🎬 Reklama bonusi!', 'Reklama ko\'rildi', '+$' + adReward, () => {
    game.money += adReward; updateTopBars(); saveGame();
  });
}

// ==================== SETTINGS ====================
function toggleSetting(key) {
  game.settings[key] = !game.settings[key];
  const btn = document.getElementById('toggle-' + key);
  if (btn) btn.classList.toggle('on', game.settings[key]);
  saveGame();
}

function resetGame() {
  if (confirm("O'yinni qayta boshlaysizmi? Barcha ma'lumotlar o'chadi!")) {
    localStorage.removeItem('telefonUsta');
    location.reload();
  }
}

// ==================== INIT ====================
window.addEventListener('DOMContentLoaded', () => {
  loadGame();
  showScreen('menu-screen');
  updateTopBars();
});
