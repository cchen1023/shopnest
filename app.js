/* =====================================================================
   app.js：問卷流程、情境互動、隨機分組與資料儲存
   ---------------------------------------------------------------------
   一般只需要改最上面「0. 設定」的兩個值：
     SCRIPT_URL  Google Apps Script 部署後的網址（空白 = 預覽模式，不存資料）
     CONTACT     研究者聯絡信箱（顯示在研究說明頁）
   ===================================================================== */
{
/* ========== 0. 設定 ========== */
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxlIJOOkVt2prUkRcdyq3H4D7IbRkoYFnEKWswu4MlQWWWCh5RDinYcj4L95xFvdextlg/exec';   // ← 部署 Apps Script 之後，把網址貼在這裡
const CONTACT = 'chienyuwang@g.ncu.edu.tw';      // ← 研究者聯絡信箱，例如 'xxx@g.ncu.edu.tw'

// 六個組別：歷史（new 初客／reg 熟客）× 補救（basic／cash／fix）
const GROUPS = ['new-basic', 'new-cash', 'new-fix', 'reg-basic', 'reg-cash', 'reg-fix'];
// 頁面順序
// 12/16：篩選題與基本資料合併成同一頁（screen），放在情境之前
// 12/31 許老師：結尾檢核頁（checks）的題目移到各情境之後，流程拿掉 checks
const FLOW = ['lang', 'consent', 'screen', 'pre', 's1', 't0', 's2', 't1', 's3', 't2', 't3', 'end'];
// 沒有填 SCRIPT_URL，或網址最後是 #preview，就是預覽模式
const PREVIEW = !SCRIPT_URL || location.hash.startsWith('#preview');
// 12/30：前測收齊，暫停收件。改成 false 就會重新開放；預覽版（#preview）不受影響
const CLOSED = true;

/* ========== 1. 介面文字 ========== */
const UI = {
  zh: {
    next: '下一頁', back: '上一頁', lockNext: '確認送出，下一頁 ›', cfmText: '送出之後，就不能再回來修改這一頁的答案。確定要送出嗎？', cfmNo: '再檢查一下', cfmYes: '確定送出', lockNote: '⚠ 這一頁按下「確認送出」之後，就不能再回來修改。請確認每一題都是你真實的想法。', reviewNote: '此頁答案已送出，僅供查看，無法修改。', reviewScene: '這是剛才的情境，可以再看一次，但不能重新操作。', jumpTo: { s1: '查看情境 1／3 ›', s3: '查看情境 3／3 ›' }, returnQ: '‹ 回到剛才的題目', yes: '是', no: '否', agree: '同意並開始', decline: '不同意',
    required: '還有題目沒有回答，已用紅框標示。', slide: '請拖曳滑桿作答',
    consentTitle: '研究說明',
    consent: [
      '你好！這是國立中央大學 IMBA 碩士論文的研究問卷，主題是消費者使用 AI 購物助理的經驗。',
      '問卷大約需要 10 分鐘。過程中你會看到一個購物網站的情境，並親自操作幾個步驟，之後回答一些問題。答案沒有對錯，請依照你真實的感受作答。部分題目頁按下「確認送出」後就無法返回修改，請看清楚再作答。',
      '你的作答資料將予以保密，只有研究者與指導教授可以看到，僅用於本碩士論文及相關學術發表，並以整體統計結果呈現，不會單獨呈現任何個人的回答。資料將保存至論文完成後五年，之後刪除。',  // 12/16：匿名改為保密；12/31：補誰能看到、保存年限
      '[[🎁 抽獎：完成有效問卷，即可參加抽獎，共抽出 20 位，各贈全家便利商店 100 元虛擬禮物卡！]]收件結束後兩週內抽出，以電子郵件寄送。完整且認真作答的問卷才算有效；重複填答或明顯未認真作答者不列入。問卷最後可自由選擇是否留下電子郵件參加抽獎，信箱只用於抽獎通知，抽獎結束後即刪除。',  // 12/31 第三階段新增；[[ ]] 內顯示紅字粗體
      '參與完全自願，你可以隨時關閉網頁停止作答，不會有任何不利影響。問卷不會記錄你的姓名，送出後無法撤回。'   // 12/31：補送出後無法撤回
    ],
    // 研究者與指導教授（顯示在研究說明頁最下方）
    team: ['研究者：國立中央大學 IMBA 碩士生 王芊渝', '指導教授：許文錦 教授'],
    contact: '研究者聯絡信箱：',
    screenTitle: '開始之前',
    screenedTitle: '謝謝你的參與', screened: '本研究需要年滿 18 歲、且有網路購物經驗的受試者。你不符合條件，問卷到此結束，謝謝！',
    declined: '你選擇不參加本研究，問卷到此結束，謝謝！',
    nextPage: '下一頁', sending: '資料儲存中，請稍候……',
    endTitle: '問卷完成，謝謝你的參與！', endText: '你的回答已經儲存。剛才的購物情境是為研究設計的虛構情境，ShopNest 與 Mia 並不存在。',
    lottery: '如果想參加抽獎（20 位，各贈全家 100 元虛擬禮物卡），請留下電子郵件（非必填）。信箱只用來確認你的問卷是否有效、寄送中獎通知，不會用於其他用途，抽獎結束後即刪除。', lotterySend: '登記抽獎', lotteryOk: '已登記，謝謝！', lotteryBad: '請輸入正確的電子郵件格式，例如 name@gmail.com。',
    assignFail: '連線不穩，請再按一次「同意並開始」。', saveFail: '資料傳送可能沒有成功。請不要關閉網頁，按下方按鈕再試一次。', retry: '再試一次'
  },
  en: {
    next: 'Next', back: 'Back', lockNext: 'Submit and continue ›', cfmText: 'After you submit, you cannot come back to change your answers on this page. Are you sure you want to submit?', cfmNo: 'Let me check again', cfmYes: 'Submit', lockNote: '⚠ After you click “Submit and continue,” you cannot come back to change your answers on this page. Please make sure each answer reflects how you really feel.', reviewNote: 'Your answers on this page have been submitted and can be viewed but not changed.', reviewScene: 'This is the scenario you just saw. You can look at it again, but you cannot redo it.', jumpTo: { s1: 'See Scenario 1/3 ›', s3: 'See Scenario 3/3 ›' }, returnQ: '‹ Back to the questions', yes: 'Yes', no: 'No', agree: 'I agree, start', decline: 'I do not agree',
    required: 'Some questions are not answered yet (marked in red).', slide: 'Please drag the slider',
    consentTitle: 'About this study',
    consent: [
      'Hello! This survey is part of a master’s thesis at the IMBA program, National Central University, Taiwan. It is about consumers’ experiences with AI shopping assistants.',
      'The survey takes about 10 minutes. You will see a scenario on a shopping website, try a few steps yourself, and answer some questions. There are no right or wrong answers; please answer based on how you really feel. On some pages, once you click “Submit and continue,” you cannot go back to change your answers, so please read carefully.',
      'Your answers will be kept confidential. Only the researcher and the advisor can see them. They will be used only for this master’s thesis and related academic publications, reported only as group-level statistics. The data will be kept for five years after the thesis is completed and then deleted.',
      '[[🎁 Prize draw: complete a valid response to enter a draw for 20 FamilyMart NT$100 e-gift cards!]] Winners will be drawn within two weeks after data collection ends and contacted by email. Only complete and careful responses are valid; duplicate or clearly careless responses are not included. At the end, you may choose to leave your email to enter the draw. Your email will be used only to contact winners and will be deleted after the draw.',
      'Taking part is completely voluntary. You may close the page and stop at any time without any consequences. The survey does not record your name, and responses cannot be withdrawn after submission.'
    ],
    team: ['Researcher: Chien-Yu Wang, IMBA master’s student, National Central University', 'Advisor: Prof. Allen Hsu'],
    contact: 'Researcher’s email: ',
    screenTitle: 'Before we start',
    screenedTitle: 'Thank you', screened: 'This study requires participants who are 18 or older and have online shopping experience. You do not meet the criteria, so the survey ends here. Thank you!',
    declined: 'You chose not to take part in this study. The survey ends here. Thank you!',
    nextPage: 'Next', sending: 'Saving your answers…',
    endTitle: 'All done. Thank you for taking part!', endText: 'Your answers have been saved. The shopping scenario was designed for this study; ShopNest and Mia do not exist.',
    lottery: 'If you would like to enter the prize draw (20 winners, a FamilyMart NT$100 e-gift card each), leave your email (optional). It will be used only to check that your response is valid and to contact you if you win, and it will be deleted after the draw.', lotterySend: 'Enter the draw', lotteryOk: 'Entered. Thank you!', lotteryBad: 'Please enter a valid email address, e.g., name@gmail.com.',
    assignFail: 'The connection is unstable. Please click “I agree, start” again.', saveFail: 'Your answers may not have been sent. Please keep this page open and try again.', retry: 'Try again'
  }
};

/* ========== 2. 受試者狀態 ========== */
const S = {
  id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), // 隨機編號
  lang: null, group: null, hist: null, rec: null,
  a: {},          // 作答
  t: {},          // 每頁停留秒數
  ev: {},         // 互動紀錄（點了哪筆訂單、有沒有按回報）
  start: Date.now(), step: 0, enter: Date.now()
};
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 12/23 老師討論後：操弄的句子在文字中用 [[ ]] 標出，畫面上顯示紅字粗體（六組都有，只是內容不同）
const mkr = s => esc(s).replace(/\[\[/g, '<b class="mk">').replace(/\]\]/g, '</b>');
const U = () => UI[S.lang || 'zh'];
const tx = o => o[S.lang || 'zh'];
const wait = ms => new Promise(r => setTimeout(r, ms));
const app = $('app');
let GEN = 0; // 換頁時加一，用來中止上一頁還在跑的對話動畫

function setGroup(g) { S.group = g; [S.hist, S.rec] = g.split('-'); }

/* ========== 3. 換頁與進度 ========== */
function go(i) {
  const id = FLOW[S.step];
  S.t['time_' + id] = Math.round((S.t['time_' + id] || 0) + (Date.now() - S.enter) / 1000);
  S.step = i; S.enter = Date.now(); GEN++;
  if (FLOW[i][0] !== 's') S.returnTo = null;        // 12/23：離開情境頁就清掉返回記號
  S.maxStep = Math.max(S.maxStep || 0, i);          // 走到過最遠的頁
  render(); window.scrollTo(0, 0);
}
const next = () => go(S.step + 1);
// 12/16 新增：上一頁。情境開始（s1）之前的頁面回去可以修改；情境開始後回去「只能看、不能改」
const back = () => { S.ev.back_clicks = (S.ev.back_clicks || 0) + 1; go(S.step - 1); };
const FIRST_BACK = FLOW.indexOf('screen');            // 12/16 修改：從基本資料那頁開始就有上一頁（語言、同意頁除外）
const LOCK_FROM = FLOW.indexOf('s1');                 // 這頁（含）之後的頁面，回頭時唯讀
// 12/21 修改（芊渝決定）：所有題目頁回頭都可以修改；只有情境頁（s1～s3）回頭時只能看，不能重新操作
// 受試者按「上一頁」的次數記在 back_clicks 欄，分析時可用來檢查
const reviewing = () => S.step < (S.maxStep || 0) && S.step >= LOCK_FROM && FLOW[S.step][0] === 's';
// 12/23 老師討論後：情境前（pre）、T0、T1、T2 四頁送出後鎖住，不能再回去修改，避免看到後面的情境後回頭改答案
// 這四頁上方顯示提醒，按鈕改為「確認送出，下一頁」；上一頁如果會回到這四頁，就不顯示上一頁按鈕
// 12/24：網站版本（每次改題目都要更新，並同步 index.html 的 ?v=）；1224d＝專家審查版
const VERSION = '1231h';   // 12/31：同一台裝置不能重複填      // 12/31：收滿 360 自動暫停      // 12/31：抽獎信箱對應作答編號，只抽有效問卷      // 12/31：AISHOP 加選項      // 12/31：RESP1、RE1 加題幹      // 12/31 許老師：檢核題移到各情境之後、刪 RC3      // 12/31：同意頁抽獎改紅字      // 12/31 第三階段：MC2 選擇題、補救頁確認題＋進度條、摘要框、RC3 移位、同意頁、取號重試（仍暫停收件）   // 12/30：前測收齊，暫停收件   // 12/28：初客紅字、MC1、RCM 選項、補救摘要框
const LOCKED = ['pre', 't0', 't1', 't2'];
const backBtn = () => S.step >= FIRST_BACK && !LOCKED.includes(FLOW[S.step - 1]) ? `<button class="btn alt" id="bk">${esc(U().back)}</button>` : '';
// 12/20：題目一作答就移除紅框（原本要再按一次「下一頁」才會消失）
document.addEventListener('input', e => { const q = e.target.closest && e.target.closest('.q'); if (q) q.classList.remove('err'); });
const bindBack = () => { const b = $('bk'); if (b) b.onclick = back; };

/* 12/30：進度條下方顯示「第幾部分／共 5 部分」；語言、說明、篩選、結束頁不顯示 */
const STAGE = { pre: 1, s1: 2, t0: 2, s2: 3, t1: 3, s3: 4, t2: 4, t3: 5 };
const STAGE_NAME = { zh: ['', '基本問題', '情境一：你和 Mia', '情境二：請 Mia 買鞋', '情境三：Mia 的處理', '最後幾題'],
                     en: ['', 'Basic questions', 'Scenario 1: You and Mia', 'Scenario 2: Asking Mia to buy shoes', 'Scenario 3: How Mia handled it', 'Final questions'] };
function showStage() {
  const n = STAGE[FLOW[S.step]], el = $('stage');
  if (!el) return;
  if (!n) { el.textContent = ''; el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.textContent = S.lang === 'en' ? `Part ${n} of 5: ${STAGE_NAME.en[n]}` : `第 ${n} 部分／共 5 部分：${STAGE_NAME.zh[n]}`;
}

// 暫停收件畫面：CLOSED = true，或後端回傳已收滿時顯示
function showClosed() {
  app.innerHTML = `<div class="sv fade"><h1>本問卷目前已暫停收件<br>This survey is currently closed</h1>
    <p>感謝你願意協助，這一階段的問卷已經收集完成。</p>
    <p>Thank you for your interest.</p></div>`;   // 12/30 修正：寫進 app（第一頁還沒有 #page）
}

// 12/31：防止同一台裝置重複填答。填完時瀏覽器會存下 shopnest_<id>（status = done），
// 這台裝置之後再打開正式網址，就顯示「已經填過」。前測填過的裝置也會被擋下（前測和正式施測的題目相近）
// 換裝置或清除瀏覽器資料的人擋不住，分析時另外用填答時間、作答內容檢查
function doneBefore() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('shopnest_')) { const d = JSON.parse(localStorage.getItem(k) || '{}'); if (d.status === 'done' && !d.preview) return true; }
    }
  } catch (e) {}
  return false;
}
function showDone() {
  app.innerHTML = `<div class="sv fade"><h1>你已經填過這份問卷了<br>You have already taken this survey</h1>
    <p>謝謝你的參與！每個人只需要填一次。</p><p>Thank you! Each person only needs to take it once.</p></div>`;
}

function render() {
  if (!PREVIEW && S.step === 0 && doneBefore()) return showDone();   // 12/31：同一台裝置已填過
  // 12/30：問卷暫停時，正式網址只顯示結束訊息，不分組、不存資料
  if (CLOSED && !PREVIEW) return showClosed();
  $('barFill').style.width = (S.step / (FLOW.length - 1) * 100) + '%';
  showStage();
  document.documentElement.lang = S.lang === 'en' ? 'en' : 'zh-Hant';
  const id = FLOW[S.step];
  if (PREVIEW) previewBar();
  if (id === 'lang') return pageLang();
  if (id === 'consent') return pageConsent();
  if (id === 'screen') return pageScreen();
  if (reviewing()) return id[0] === 's' ? reviewScene(id) : reviewQuestions(PAGES[id]);
  if (id === 's1') return scene1();
  if (id === 's2') return scene2();
  if (id === 's3') return scene3();
  if (id === 'end') return pageEnd('done');
  pageQuestions(PAGES[id]);
}

/* ========== 4. 題目元件 ========== */
function qHTML(q, ro) {
  const name = q.code, L = S.lang, v0 = S.a[q.code];
  const ck = v => (v0 !== undefined && String(v0) === String(v) ? ' checked' : '') + (ro ? ' disabled' : '');
  let body = '';
  if (q.type === 'likert' || q.type === 'likely' || q.type === 'sd') {
    const ends = q.type === 'sd' ? [q.left[L], q.right[L]] : SCALE[q.type][L];
    body = `<div class="scale">${[1, 2, 3, 4, 5, 6, 7].map(v =>
      `<label><input type="radio" name="${name}" value="${v}"${ck(v)}><span>${v}</span></label>`).join('')}</div>
      <div class="ends"><span>1 = ${esc(ends[0])}</span><span>7 = ${esc(ends[1])}</span></div>`;
  } else if (q.type === 'number') {
    // 12/24：填數字題（MC1），手機會跳出數字鍵盤
    body = `<div class="num"><input type="number" inputmode="numeric" min="${q.min}" max="${q.max}" step="1" name="${name}"${v0 !== undefined ? ` value="${v0}"` : ''}${ro ? ' disabled' : ''}> <span>${esc(q.unit[L])}</span></div>`;
  } else if (q.type === 'slider') {
    body = `<div class="sl"><input type="range" min="0" max="100" step="1" value="50" name="${name}" aria-label="${esc(q[L])}">
      <output id="o_${name}">—</output></div><div class="ends"><span>0%</span><span>${esc(U().slide)}</span><span>100%</span></div>`;
  } else {
    const opts = q.type === 'yesno' ? [U().yes, U().no] : q.opts[L];
    const vals = q.type === 'yesno' ? ['1', '0'] : opts.map((_, i) => String(i + 1));
    body = `<div class="opts">${opts.map((o, i) =>
      `<label><input type="radio" name="${name}" value="${vals[i]}"${ck(vals[i])}>${esc(o)}</label>`).join('')}</div>`;
  }
  // q.group：同一組題目的共同題幹，只在第一題上方顯示一次（例如失誤嚴重度 SEV1～SEV3）
  const grp = q.group ? `<p class="qgroup">${mkr(q.group[L])}</p>` : '';
  // q.jump：檢核題下方的「查看情境」按鈕（12/23）
  const jb = q.jump && !ro ? `<button type="button" class="btn alt jump" data-jump="${q.jump}" style="margin-top:10px;height:40px;font-size:14px">${esc(U().jumpTo[q.jump])}</button>` : '';
  return `${grp}<div class="q" id="q_${name}"><p>${esc(q[L])}</p>${body}${jb}</div>`;
}
// 收集某一頁的答案；回傳沒作答的題目代碼
function collect(items) {
  const miss = [];
  items.forEach(q => {
    if (q.type === 'slider') {
      const el = document.querySelector(`input[name="${q.code}"]`);
      if (el.dataset.touched) S.a[q.code] = Number(el.value); else miss.push(q.code);
    } else if (q.type === 'number') {
      // 只收 min～max 的整數，其他（空白、小數、超出範圍）視為未作答
      const el = document.querySelector(`input[name="${q.code}"]`), v = el.value.trim();
      if (/^\d+$/.test(v) && +v >= q.min && +v <= q.max) S.a[q.code] = Number(v); else miss.push(q.code);
    } else {
      const el = document.querySelector(`input[name="${q.code}"]:checked`);
      if (el) S.a[q.code] = Number(el.value); else miss.push(q.code);
    }
  });
  return miss;
}
function bindSliders() {
  document.querySelectorAll('input[type=range]').forEach(el => el.addEventListener('input', () => {
    el.dataset.touched = '1'; $('o_' + el.name).textContent = el.value + '%';
  }));
}
// 一般問卷頁
// previewOnly：只在預覽模式出現的新題目；liveOnly：預覽模式先隱藏的舊題目（12/23 新增）
const vis = items => items.filter(q => !q.hidden && (PREVIEW ? !q.liveOnly : !q.previewOnly));   // hidden：停用的舊題目
function pageQuestions(pg, onDone) {
  pg = { ...pg, items: vis(pg.items) };
  // 12/23：回到之前作答過的頁面時，先記下原本的答案，離開時比對有沒有被改
  const pageName = FLOW[S.step], revisit = S.step < (S.maxStep || 0);
  const before = Object.fromEntries(pg.items.map(q => [q.code, S.a[q.code]]));
  const logEdits = () => {
    if (!revisit) return;
    const changed = pg.items.filter(q => before[q.code] !== undefined && S.a[q.code] !== before[q.code]).map(q => q.code);
    if (!changed.length) return;
    S.ev['edit_' + pageName] = (S.ev['edit_' + pageName] || 0) + changed.length;   // 這一頁被改了幾題
    S.ev.edit_items = [S.ev.edit_items, ...changed].filter(Boolean).join(' ');       // 被改的題目代碼
    changed.forEach(c => before[c] = S.a[c]);                                         // 避免同一次修改重複計算
  };
  const locked = LOCKED.includes(pageName);   // 12/23：鎖住的頁面顯示提醒、按鈕改字
  app.innerHTML = `<div class="sv fade"><h1>${esc(tx(pg.title))}</h1>
    ${locked ? `<div class="lockNote">${esc(U().lockNote)}</div>` : ''}
    ${pg.intro ? `<p class="pgIntro">${mkr(tx(pg.intro))}</p>` : ''}
    ${pg.items.map(q => qHTML(q)).join('')}
    <div class="nav"><span class="msg" id="msg"></span>${backBtn()}<button class="btn" id="nx">${esc(locked ? U().lockNext : U().next)}</button></div></div>`;
  bindSliders(); bindBack();
  document.querySelectorAll('.jump').forEach(b => b.onclick = () => {
    collect(pg.items);                                  // 先存下這頁已作答的部分
    logEdits();
    S.ev.jump_clicks = (S.ev.jump_clicks || 0) + 1;     // 記錄回去查看情境的次數
    S.returnTo = S.step; go(FLOW.indexOf(b.dataset.jump));
  });
  $('nx').addEventListener('click', () => {
    document.querySelectorAll('.q.err').forEach(e => e.classList.remove('err'));
    const miss = collect(pg.items);
    logEdits();
    if (miss.length && !PREVIEW) {
      miss.forEach(c => $('q_' + c).classList.add('err'));
      $('msg').textContent = U().required;
      $('q_' + miss[0]).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!locked) return (onDone || next)();
    // 12/23：鎖住的頁面送出前跳出確認框（頁面內的視窗，不用瀏覽器的 confirm）
    const box = document.createElement('div'); box.className = 'cfm';
    box.innerHTML = `<div class="cfmIn"><p>${esc(U().cfmText)}</p>
      <div class="nav"><button class="btn alt" id="cfNo">${esc(U().cfmNo)}</button><button class="btn" id="cfYes">${esc(U().cfmYes)}</button></div></div>`;
    document.body.appendChild(box);
    box.querySelector('#cfNo').onclick = () => { S.ev.cfm_back = (S.ev.cfm_back || 0) + 1; box.remove(); };   // 記錄按「再檢查一下」的次數
    box.querySelector('#cfYes').onclick = () => { box.remove(); (onDone || next)(); };
  });
}

// 唯讀回顧：題目顯示當時的答案，不能改
function reviewQuestions(pg) {
  pg = { ...pg, items: vis(pg.items) };
  app.innerHTML = `<div class="sv fade"><div class="hintbar">${esc(U().reviewNote)}</div><h1>${esc(tx(pg.title))}</h1>
    ${pg.items.map(q => qHTML(q, true)).join('')}
    <div class="nav">${backBtn()}<button class="btn" id="nx">${esc(U().next)}</button></div></div>`;
  bindBack(); $('nx').onclick = next;
}
// 唯讀回顧：情境頁只顯示文字摘要，不重跑動畫、不能再操作
function reviewScene(id) {
  const L = STORY[S.lang];
  if (S.snap && S.snap[id]) {
    app.innerHTML = S.snap[id];
    // 情境裡的按鈕都停用（只能看、不能重新操作）
    app.querySelectorAll('button').forEach(b => { b.disabled = true; });
    const hint = `<div class="hintbar" style="margin:0 0 8px">${esc(U().reviewScene)}</div>`;
    const br = $('brief'); if (br) br.insertAdjacentHTML('afterbegin', hint); else app.insertAdjacentHTML('afterbegin', hint);
    const ret = S.returnTo != null;
    app.insertAdjacentHTML('beforeend', `<div class="sv"><div class="nav">${ret ? `<button class="btn" id="rt2">${esc(U().returnQ)}</button>` : `${backBtn()}<button class="btn" id="nx">${esc(U().next)}</button>`}</div></div>`);
    if (ret) {
      const r = S.returnTo; $('rt2').onclick = () => go(r);
      if (br) br.insertAdjacentHTML('afterbegin', `<button class="btn" id="rt1" style="height:40px;font-size:14px;margin-bottom:8px">${esc(U().returnQ)}</button>`);
      const r1 = $('rt1'); if (r1) r1.onclick = () => go(r);
    } else { bindBack(); $('nx').onclick = next; }
    window.scrollTo(0, 0);
    return;
  }
  let body = '';
  if (id === 's1') body = `<p>${mkr(L.story[S.hist]).replace(/\n/g, '<br><br>')}</p>`;
  if (id === 's2') body = `<p>${esc(L.ask)}</p><p>${esc(L.deliveredNote)}</p><p>${esc(L.report)}</p>`;
  if (id === 's3') {
    let msg = L.basic;
    if (S.rec === 'cash') msg += '\n\n' + L.cash;
    if (S.rec === 'fix') msg += '\n\n' + L.fix;
    body = sumBox(L) + `<p style="white-space:pre-line">${mkr(msg)}</p>${kv(L.exKV)}`   // 12/28：回看頁也顯示摘要框
      + (S.rec === 'cash' ? kv(L.refundKV) : '') + (S.rec === 'fix' ? kv(L.fixKV) + `<p class="note">${esc(L.fixNote)}</p>` : '');
  }
  app.innerHTML = `<div class="sv fade"><div class="hintbar">${esc(U().reviewNote)}</div><div class="card">${body}</div>
    <div class="nav">${backBtn()}<button class="btn" id="nx">${esc(U().next)}</button></div></div>`;
  bindBack(); $('nx').onclick = next;
}

/* ========== 5. 開頭：語言、研究說明、篩選 ========== */
function pageLang() {
  app.innerHTML = `<div class="sv fade"><h1>請選擇語言<br>Please choose a language</h1>
    <div class="langs"><button class="btn" id="lzh">中文</button><button class="btn" id="len">English</button></div></div>`;
  $('lzh').onclick = () => { S.lang = 'zh'; next(); };
  $('len').onclick = () => { S.lang = 'en'; next(); };
}
function pageConsent() {
  const u = U();
  app.innerHTML = `<div class="sv fade"><h1>${esc(u.consentTitle)}</h1><div class="box">
    ${u.consent.map(p => `<p>${mkr(p)}</p>`).join('')}
    <p>${u.team.map(esc).join('<br>')}${CONTACT ? `<br>${esc(u.contact)}${esc(CONTACT)}` : ''}</p></div>
    <div class="nav"><span class="msg" id="cmsg"></span><button class="btn alt" id="no">${esc(u.decline)}</button><button class="btn" id="ok">${esc(u.agree)}</button></div></div>`;
  $('no').onclick = () => pageEnd('declined');
  $('ok').onclick = async () => {
    $('ok').disabled = true;
    // 12/31：向後端取號失敗時，不再自行隨機分組（前測 R01 就是這樣沒有編號），改請受試者再按一次
    const got = S.group ? true : await assign();
    if (got === 'closed') return showClosed();   // 12/31：收滿後顯示暫停收件
    if (!got) {
      $('ok').disabled = false;
      $('cmsg').textContent = u.assignFail;
      return;
    }
    next();
  };
}
function pageScreen() {
  // 篩選題在上、基本資料在下，同一頁作答；按下一頁時篩選題不符合就結束問卷
  pageQuestions({ title: { zh: UI.zh.screenTitle, en: UI.en.screenTitle }, items: [...SCREEN, ...PAGES.demo.items] }, () => {
    if (SCREEN.some(q => S.a[q.code] === 0)) return pageEnd('screened');
    next();
  });
}

/* ========== 6. 隨機分組 ==========
   正式施測：向 Apps Script 要「目前人數最少」的組別；連不上就隨機。
   預覽模式：用預覽列選的組別，沒選就隨機。 */
// 12/31 第三階段：取號失敗時自動重試 3 次（間隔 2 秒），仍失敗就回傳 false，由同意頁請受試者再按一次
// 正式施測不再自行隨機分組，避免出現沒有編號、也沒有被後端平衡到的樣本
async function assign() {
  if (PREVIEW) { setGroup(GROUPS[Math.floor(Math.random() * GROUPS.length)]); S.ev.assign = 'random'; return true; }
  for (let i = 1; i <= 3; i++) {
    S.ev.assign_tries = (S.ev.assign_tries || 0) + 1;   // 記錄總共試了幾次
    try {
      const r = await fetch(SCRIPT_URL + '?action=assign&id=' + S.id);
      const j = await r.json();
      if (j.closed) return 'closed';   // 12/31：後端有效份數已收滿（CLOSE_AT），不再分派
      if (GROUPS.includes(j.group)) { setGroup(j.group); S.no = j.no || ''; S.ev.assign = 'server'; return true; }  // 12/20：S.no 受試者編號
    } catch (e) { /* 連線失敗：等 2 秒再試 */ }
    if (i < 3) await wait(2000);
  }
  return false;
}

/* ========== 7. 情境頁共用外框 ========== */
function shopFrame(brief, chatFirst) {
  const L = STORY[S.lang];
  app.innerHTML = `<div id="brief"><div>${brief}</div></div>
    <header><div class="in"><div class="logo">Shop<span>Nest</span></div><div class="search">${esc(L.search)}</div>
      <div class="navl">${L.nav.map(n => `<span>${esc(n)}</span>`).join('')}</div></div></header>
    <div class="cats"><div class="in">${L.cats.map(n => `<span>${esc(n)}</span>`).join('')}</div></div>
    <div class="shop${chatFirst ? ' chatfirst' : ''}"><section id="page"></section>
      <aside><div class="chead"><div class="av">M</div><div><b>Mia</b><small>${esc(L.miaSub)}</small></div></div>
      <div id="msgs"></div><div id="acts"></div></aside></div>`;
}
// 對話框加訊息（Mia 的訊息先顯示「輸入中」）
async function say(who, text, delay = 900) {
  const g = GEN, box = $('msgs');
  if (who === 'm') {
    const t = document.createElement('div'); t.className = 'typing'; t.textContent = 'Mia …';
    box.appendChild(t); box.scrollTop = box.scrollHeight;
    await wait(delay);
    if (g !== GEN) return new Promise(() => {}); // 已換頁就停止
    t.remove();
  }
  const b = document.createElement('div'); b.className = 'b ' + who + ' fade'; b.innerHTML = mkr(text);
  box.appendChild(b); box.scrollTop = box.scrollHeight;
  if (b.offsetHeight > box.clientHeight * 0.5) box.scrollTop = b.offsetTop - 70; // 長訊息從開頭顯示
}
function actions(list) {
  const a = $('acts'); a.innerHTML = '';
  if (!list.length) { a.innerHTML = `<span class="idle">${esc(STORY[S.lang].idle)}</span>`; return; }
  list.forEach(([label, fn, cls]) => {
    const b = document.createElement('button'); b.className = 'chip ' + (cls || ''); b.textContent = label;
    b.addEventListener('click', fn); a.appendChild(b);
  });
}
const kv = a => '<dl class="kv">' + a.map((x, i) => i % 2 ? '' : `<dt>${esc(x)}</dt><dd>${esc(a[i + 1])}</dd>`).join('') + '</dl>';
// 情境結束卡：按「下一頁」回到問卷題目
// ===== 12/23 新增：情境一的理解確認（答錯會提示重看訂單，答對才出現下一頁）=====
// 12/23 起對所有受試者開啟
const CHECK_S1 = true;
function whoCheck() {
  const L = STORY[S.lang].who;
  const right = S.hist === 'reg' ? 0 : 1;          // 熟客：Mia；初客：我自己
  const d = document.createElement('div'); d.className = 'box fade'; d.id = 'who';
  d.innerHTML = `<p><b>${esc(L.q)}</b></p><div class="sl" style="grid-template-columns:1fr 1fr">
    ${L.opts.map((o, i) => `<button class="btn alt" data-i="${i}">${esc(o)}</button>`).join('')}</div><p class="okc" id="whomsg"></p>`;
  d.querySelectorAll('button').forEach(b => b.onclick = () => {
    S.ev.who_tries = (S.ev.who_tries || 0) + 1;        // 記錄答了幾次才答對
    if (Number(b.dataset.i) === right) {
      d.querySelectorAll('button').forEach(x => x.disabled = true);
      $('whomsg').style.color = ''; $('whomsg').textContent = L.ok;
      doneCard();
    } else {
      $('whomsg').style.color = 'var(--bad, #c0392b)'; $('whomsg').textContent = L.wrong;
    }
  });
  $('page').appendChild(d);
  d.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function doneCard() {
  // 12/23：存下情境完成時的畫面，回頭查看時原樣顯示
  S.snap = S.snap || {}; S.snap[FLOW[S.step]] = app.innerHTML;
  const d = document.createElement('div'); d.className = 'done fade';
  // 12/16 修改：情境結束卡也加上「上一頁」（情境看完才出現，避免情境進行到一半離開）
  d.innerHTML = `<b>${esc(STORY[S.lang].end)}</b><br>${backBtn()}<button class="btn" id="nx">${esc(U().next)}</button>`;
  d.querySelector('#nx').onclick = next;
  const bk = d.querySelector('#bk'); if (bk) bk.onclick = back;
  $('page').appendChild(d);
  d.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
const shoe = (label, color) => `<svg viewBox="0 0 200 140" width="100%" role="img" aria-label="sneaker">
  <rect x="8" y="8" width="184" height="124" rx="12" fill="#f1f3f6"/>
  <path d="M30 92 Q34 60 62 58 L92 56 Q110 70 140 74 Q170 78 172 96 L172 104 L30 104 Z" fill="#fff" stroke="#c9ced8" stroke-width="3"/>
  <path d="M30 104 L172 104 L172 112 L30 112 Z" fill="#dfe3ea"/>
  <path d="M70 62 L80 80 M82 60 L92 78 M94 62 L104 80" stroke="#c9ced8" stroke-width="3"/>
  ${label ? `<rect x="118" y="16" width="66" height="30" rx="6" fill="${color}"/><text x="151" y="37" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${esc(label)}</text>` : ''}
</svg>`;

/* ========== 8. 情境第一段：互動歷史（要點開一筆鞋子訂單才能往下） ========== */
function scene1() {
  const L = STORY[S.lang], zh = S.lang === 'zh', reg = S.hist === 'reg';
  shopFrame(L.p1brief, false);
  // 結束卡文字改成「請按下一頁」
  const rows = ORDERS.map((r, i) => {
    const isShoe = r[2].includes('cm');
    return `<tr class="${isShoe ? 'shoe' : ''}" data-i="${i}"><td>${orderDate(i)}</td><td>${esc(r[1][zh ? 0 : 1])}${isShoe ? ` <span class="viewbtn">${esc(L.viewBtn)}</span>` : ''}</td><td class="hide-m">${esc(r[2])}</td>
      <td class="hide-m">NT$${r[3].toLocaleString()}</td>
      <td><span class="tag ${reg ? 'mia' : 'self'}">${esc(reg ? L.byMia : L.bySelf)}</span></td>
      <td class="hide-m"><span class="tag ok">${esc(L.delivered)}</span></td></tr>`;
  }).join('');
  const c = L.cols;
  $('page').innerHTML = `<div class="card fade"><div class="story">${mkr(L.story[S.hist]).replace(/\n/g, '<br><br>')}</div>
    <h2>${esc(L.ordersTitle)}</h2><p class="note">${esc(L.ordersNote)}</p>
    <div class="hintbar">${esc(L.clickHint)}</div>
    <div class="scroll" style="overflow-x:auto"><table><thead><tr><th>${c[0]}</th><th>${c[1]}</th><th class="hide-m">${c[2]}</th><th class="hide-m">${c[3]}</th><th>${c[4]}</th><th class="hide-m">${c[5]}</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="tablenote">${esc(L.tableNote)}</p></div>`;   // 表格下方灰字：提醒兩雙鞋子訂單都點開才會出現下一頁
  const opened = new Set();   // 12/21：記錄點開過哪幾雙鞋；兩雙都點開才出現下一頁
  const shoeCount = document.querySelectorAll('tr.shoe').length;
  document.querySelectorAll('tr.shoe').forEach(tr => tr.addEventListener('click', () => {
    const r = ORDERS[tr.dataset.i];
    S.ev.s1_order = r[0];
    // 12/16：明細改成展開在被點的那一列正下方（原本放在表格上方，容易被忽略）
    document.querySelectorAll('tr.detrow').forEach(x => x.remove());
    tr.insertAdjacentHTML('afterend', `<tr class="detrow"><td colspan="6"><div class="card detail fade"><h2>${esc(L.detailTitle)}：${esc(r[1][zh ? 0 : 1])}</h2>
      ${kv([L.cols[0], orderDate(tr.dataset.i), ...L.detail[S.hist], ...L.detailSize, ...L.detailShip])}</div></td></tr>`);
    const first = opened.size < shoeCount;
    opened.add(tr.dataset.i);
    if (first && opened.size === shoeCount) (CHECK_S1 ? whoCheck() : doneCard());
  }));
  say('m', L.greet[S.hist], 600).then(() => actions([]));
}

/* ========== 9. 情境第二段：請 Mia 買鞋 → 收到 25.5 cm → 回報問題 ========== */
function scene2() {
  const L = STORY[S.lang], h = S.hist;
  shopFrame(L.p2brief, true);
  $('page').innerHTML = `<div class="card"><p class="note">${esc(L.p2brief.replace(/<[^>]+>/g, ''))}</p></div>`;
  say('m', L.greet[h], 500).then(() => actions([[L.ask, step1, 'main']]));
  async function step1() {
    actions([]); await say('u', L.ask, 0);
    await say('m', L.found[S.hist]);   // 12/23：熟客、初客的推薦說法不同
    $('page').innerHTML = `<div class="card fade"><div class="prod"><div>${shoe('', '')}</div>
      <div><h2>${esc(L.prodName)}</h2><div class="price">NT$2,000</div>${kv(L.prodSpec)}</div></div></div>`;
    await say('m', L.askSize[h], 700);
    sizes();
  }
  // 12/20 修改：兩組都由 Mia 提出 24.5 cm，受試者按「可以」確認（熟客：Mia 記得；初客：Mia 查看帳號購買紀錄）
  function sizes() {
    actions([[L.sizeOk[h], () => pick('24.5'), 'main']]);
  }
  async function pick(z) {
    if (z !== '24.5') {
      S.ev.s2_wrongpick = (S.ev.s2_wrongpick || 0) + 1;
      sizes(); const d = document.createElement('div'); d.className = 'hint'; d.textContent = L.sizeHint; $('acts').appendChild(d); return;
    }
    actions([]); await say('u', L.sizeOk[h], 0);
    await say('m', L.confirm('24.5 cm'));
    actions([[L.confirmBtn, place, 'main']]);
  }
  async function place() {
    actions([]); await say('u', L.confirmBtn, 0);
    await say('m', L.placed);
    $('page').innerHTML = `<div class="card fade"><h2 class="okc">✓ ${esc(L.orderTitle)}</h2>${kv(L.orderKV)}</div>
      <div class="card fade" style="text-align:center"><p class="big">${esc(L.later)}</p><button class="next" id="go">${esc(L.laterBtn)}</button></div>`;
    actions([]);
    $('go').onclick = arrive;
  }
  function arrive() {
    // 12/20 修改：老師建議把失誤呈現得更真實，改用兩張鞋盒照片並排（無品牌，AI 生成）
    $('page').innerHTML = `<div class="card fade"><h2>${esc(L.deliveredTitle)}</h2>
      <div class="boxes"><figure><img src="box245.jpg" alt="24.5 cm"><figcaption>${esc(L.boxCap[0])}</figcaption></figure>
      <figure class="bad"><img src="box255.jpg" alt="25.5 cm"><figcaption>${esc(L.boxCap[1])}</figcaption></figure></div>
      <div><p>${esc(L.deliveredNote)}</p>
      <dl class="kv"><dt>${esc(L.compare[0])}</dt><dd class="okc">${esc(L.compare[1])}</dd><dt>${esc(L.compare[2])}</dt><dd class="warn">${esc(L.compare[3])}</dd></dl>
      <p style="margin-top:16px"><button class="next" id="rp">${esc(L.reportBtn)}</button></p></div></div>`;
    $('rp').onclick = async () => {
      S.ev.s2_report = 1;
      $('rp').disabled = true;
      await say('u', L.report, 0);
      const n = document.createElement('p'); n.className = 'okc'; n.textContent = L.reported;
      $('rp').parentNode.after(n);
      doneCard();
    };
    $('page').scrollIntoView({ behavior: 'smooth' });
  }
}

/* 12/28：補救摘要框（A 版）：三組都顯示「免費換貨／退款／尺寸鎖定」三格，有的打勾、沒有的灰色 */
function sumBox(L) {
  const row = (ok, t) => `<div class="sbx ${ok ? 'y' : 'n'}">${ok ? '✓' : '✕'} ${esc(t)}</div>`;
  return `<div class="card fade sumbox"><h2>${esc(L.sumTitle)}</h2>${row(true, L.sumEx)}`
    + row(S.rec === 'cash', L.sumCash[S.rec === 'cash' ? 0 : 1])
    + row(S.rec === 'fix', L.sumFix[S.rec === 'fix' ? 0 : 1]) + `</div>`;
}

/* ========== 10. 情境第三段：補救（基本／現金／具體修正） ========== */
// 12/31 第三階段：補救頁至少要停留 READ_MS 才會出現兩題確認（取代「強迫回看」的做法）
const READ_MS = 20000;
// 兩題當場確認：Q1 有沒有多退 NT$300（現金組答「有」）、Q2 有沒有鎖定尺寸（具體修正組答「有」）
// 答錯會提示再看一次，要兩題都答對才出現下一頁；記錄每題答了幾次（ck1_tries、ck2_tries）
function recCheck() {
  const C = STORY[S.lang].ck;
  const right = { ck1: S.rec === 'cash' ? 0 : 1, ck2: S.rec === 'fix' ? 0 : 1 };   // 0 = 有、1 = 沒有
  const done = {};
  const d = document.createElement('div'); d.className = 'box fade'; d.id = 'ck';
  d.innerHTML = ['ck1', 'ck2'].map((k, n) => `<div class="ckq" data-k="${k}"><p><b>${esc(n ? C.q2 : C.q1)}</b></p>
    <div class="sl" style="grid-template-columns:1fr 1fr">${C.opts.map((o, i) => `<button class="btn alt" data-i="${i}">${esc(o)}</button>`).join('')}</div>
    <p class="okc" id="${k}msg"></p></div>`).join('');
  d.querySelectorAll('.ckq').forEach(q => {
    const k = q.dataset.k;
    q.querySelectorAll('button').forEach(b => b.onclick = () => {
      S.ev[k + '_tries'] = (S.ev[k + '_tries'] || 0) + 1;
      const ok = Number(b.dataset.i) === right[k], m = $(k + 'msg');
      if (S.ev[k + '_tries'] === 1) S.ev[k + '_first'] = ok ? 1 : 0;   // 第一次就答對＝1
      if (!ok) { m.style.color = 'var(--bad, #c0392b)'; m.textContent = C.wrong; return; }
      q.querySelectorAll('button').forEach(x => x.disabled = true);
      b.classList.remove('alt');                                        // 標出選了哪一個
      m.style.color = ''; m.textContent = C.ok; done[k] = 1;
      if (done.ck1 && done.ck2) doneCard();
    });
  });
  $('page').appendChild(d);
  d.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function scene3() {
  const L = STORY[S.lang], t0 = Date.now();   // 12/31：t0 用來計算補救頁停留時間
  shopFrame(L.p3brief, true);
  let msg = L.basic;
  if (S.rec === 'cash') msg += '\n\n' + L.cash;
  if (S.rec === 'fix') msg += '\n\n' + L.fix;
  let cards = `<div class="card fade"><h2>${esc(L.exTitle)}</h2>${kv(L.exKV)}</div>`;
  if (S.rec === 'cash') cards += `<div class="card fade"><h2>${esc(L.refundTitle)}</h2>${kv(L.refundKV)}</div>`;
  if (S.rec === 'fix') cards += `<div class="card fade"><h2>${esc(L.fixTitle)}</h2>${kv(L.fixKV)}<p class="note" style="margin:12px 0 0">${esc(L.fixNote)}</p></div>`;
  // 12/16 改版：三組都先看「換貨進度條」動畫；現金組再看退款金額跳動；具體修正組再看「用新設定重新檢查這筆訂單」的示範
  const track = `<div class="card fade viz"><h2>${esc(L.trackTitle)}</h2>
    <div class="trk">${L.track.map((t, i) => `<div class="st" style="animation-delay:${0.5 + i * 0.7}s"><span class="dot">${i < 2 ? '✓' : '…'}</span><b>${esc(t)}</b></div>`).join('<div class="ln"></div>')}</div>
    <p class="note" style="margin:12px 0 0">${esc(L.trackNote)}</p></div>`;
  const cash = `<div class="card fade viz refund" style="animation-delay:2.4s"><div class="amt" id="amt">NT$0</div>
    <div class="okc">✓ ${esc(L.refundBig)}</div><div class="note" style="margin:4px 0 0">${esc(L.refundSub)}</div></div>`;
  const fix = `<div class="card fade viz demo" style="animation-delay:2.4s"><h2>${esc(L.demoTitle)}</h2>
    <div class="cmp"><div class="sz bad"><small>${esc(L.demoOrder)}</small><b>25.5 cm</b></div><div class="ne">≠</div>
    <div class="sz"><small>${esc(L.demoMine)}</small><b>24.5 cm 🔒</b></div></div>
    <div class="stamp">✕ ${esc(L.demoStamp)}</div><p class="note" style="margin:12px 0 0">${esc(L.demoNote)}</p></div>`;
  const extra = S.rec === 'cash' ? cash : S.rec === 'fix' ? fix : '';
  const wait = extra ? 5200 : 3000;                      // 動畫跑完才出現紀錄卡與下一頁
  const showRecords = () => {
    S.ev.s3_view = 1;                                    // 記錄受試者有點開處理紀錄
    actions([]);
    // 12/31：閱讀進度條，跑完（從進入補救頁起至少 READ_MS）才出現兩題確認
    const remain = Math.max(wait, READ_MS - (Date.now() - t0));
    const bar = `<div class="card readbar"><p id="rbt">${esc(L.readBar)}</p><div class="rb"><i id="rbf"></i></div></div>`;
    $('page').innerHTML = sumBox(L) + bar + track + extra;   // 12/28：摘要框放最上方
    requestAnimationFrame(() => requestAnimationFrame(() => { const f = $('rbf'); if (f) { f.style.transition = `width ${remain}ms linear`; f.style.width = '100%'; } }));
    if (S.rec === 'cash') {                              // 退款金額從 0 跳到 300
      setTimeout(() => { let v = 0; const t = setInterval(() => { v = Math.min(300, v + 15); const el = $('amt'); if (el) el.textContent = 'NT$' + v; if (v >= 300) clearInterval(t); }, 40); }, 2600);
    }
    const g = GEN;   // 已換頁就不再加東西
    setTimeout(() => { if (g === GEN) $('page').insertAdjacentHTML('beforeend', cards); }, wait);
    setTimeout(() => {
      if (g !== GEN) return;
      $('rbt').textContent = L.readDone; S.ev.s3_read_sec = Math.round((Date.now() - t0) / 1000);
      recCheck();
    }, remain);
  };
  say('u', L.report, 0)
    .then(() => say('m', msg, 1400))
    .then(() => {
      $('page').innerHTML = sumBox(L) + `<div class="card fade"><p>${esc(L.viewRecHint)}</p><button class="btn" id="vr">${esc(L.viewRec)}</button></div>`;
      $('vr').onclick = showRecords;
      actions([[L.viewRec, showRecords]]);
    });
}

/* ========== 11. 結束頁與資料儲存 ========== */
function payload(status) {
  const id = FLOW[S.step];
  S.t['time_' + id] = Math.round((S.t['time_' + id] || 0) + (Date.now() - S.enter) / 1000);
  S.enter = Date.now();
  const d = new Date(S.start), pad = n => String(n).padStart(2, '0');
  return {
    no: S.no || '', id: S.id, status, preview: PREVIEW ? 1 : 0, lang: S.lang, group: S.group, hist: S.hist, rec: S.rec,
    device: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'mobile' : 'desktop', width: window.innerWidth,
    start_local: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
    duration_sec: Math.round((Date.now() - S.start) / 1000),
    ver: VERSION,   // 12/24：記錄受試者填的是哪一版網站
    edit_pre: 0, edit_t0: 0, edit_t1: 0, edit_t2: 0, edit_t3: 0, edit_checks: 0, edit_items: '',   // 12/23：回頭修改紀錄
    ...S.a, ...S.ev, ...S.t
  };
}
async function send(data) {
  try { localStorage.setItem('shopnest_' + S.id, JSON.stringify(data)); } catch (e) {}  // 瀏覽器內備份
  if (PREVIEW) return true;
  try {
    // Apps Script 不支援跨網域讀回結果，所以用 no-cors 送出
    await fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
    return true;
  } catch (e) { return false; }
}
async function pageEnd(status) {
  const u = U(), data = payload(status);
  $('barFill').style.width = '100%';
  if (status === 'declined' || status === 'screened') {
    app.innerHTML = `<div class="sv fade"><h1>${esc(status === 'screened' ? u.screenedTitle : u.endTitle)}</h1>
      <div class="box">${esc(status === 'screened' ? u.screened : u.declined)}</div></div>`;
    if (status === 'screened') send(data);
    return;
  }
  app.innerHTML = `<div class="sv fade"><h1>${esc(u.sending)}</h1></div>`;
  const ok = await send(data);
  if (!ok) {
    app.innerHTML = `<div class="sv"><h1>${esc(u.saveFail)}</h1><button class="btn" id="rt">${esc(u.retry)}</button></div>`;
    $('rt').onclick = () => pageEnd(status);
    return;
  }
  app.innerHTML = `<div class="sv fade"><h1>${esc(u.endTitle)}</h1><div class="box"><p>${esc(u.endText)}</p></div>
    <div class="box"><p>${esc(u.lottery)}</p><div class="sl" style="grid-template-columns:minmax(0,1fr) auto">
      <input type="email" id="em" style="height:46px;border:1px solid var(--line);border-radius:8px;padding:0 12px;font-size:16px" placeholder="email@example.com">
      <button class="btn" id="lt">${esc(u.lotterySend)}</button></div><p class="okc" id="ltok"></p></div>
    ${PREVIEW ? `<details class="box"><summary>預覽：這一筆會存成的資料</summary><pre style="white-space:pre-wrap;font-size:13px">${esc(JSON.stringify(data, null, 1))}</pre></details>` : ''}</div>`;
  $('lt').onclick = async () => {
    // 全形英數與符號轉半形、去掉空白（中文輸入法常打出 ＠ 或 ．）
    const v = $('em').value.replace(/[\uFF01-\uFF5E]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[\s\u3000]/g, '');
    $('em').value = v;
    if (!/^\S+@\S+\.\S+$/.test(v)) { $('ltok').textContent = u.lotteryBad; $('ltok').style.color = 'var(--bad, #c0392b)'; $('em').focus(); return; }
    $('ltok').style.color = '';
    $('lt').disabled = true;
    if (!PREVIEW) await fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'lottery', email: v, id: S.id }) }).catch(() => {});   // 12/31：加作答編號 id，抽獎時只抽有效問卷
    $('ltok').textContent = u.lotteryOk;
  };
}

/* ========== 12. 預覽列（只在預覽模式出現）：選組別、跳頁、不檢查必填 ========== */
function previewBar() {
  const pv = $('pv'); pv.style.display = 'block';
  const names = { 'new-basic': '初客＋基本', 'new-cash': '初客＋現金', 'new-fix': '初客＋修正', 'reg-basic': '熟客＋基本', 'reg-cash': '熟客＋現金', 'reg-fix': '熟客＋修正' };
  pv.innerHTML = `預覽模式：資料不會存檔、可以跳過題目
    <select id="pvg" aria-label="組別">${GROUPS.map(g => `<option value="${g}" ${g === S.group ? 'selected' : ''}>${names[g]}</option>`).join('')}</select>
    <select id="pvp" aria-label="跳到">${FLOW.map((f, i) => `<option value="${i}" ${i === S.step ? 'selected' : ''}>${i + 1}. ${f}</option>`).join('')}</select>`;
  $('pvg').onchange = e => { setGroup(e.target.value); render(); };
  $('pvp').onchange = e => { if (!S.lang) S.lang = 'zh'; if (!S.group) setGroup($('pvg').value); go(Number(e.target.value)); };
}

/* ========== 13. 開始 ========== */
if (PREVIEW) setGroup(GROUPS.find(g => location.hash.includes(g)) || GROUPS[Math.floor(Math.random() * GROUPS.length)]);
render();
}
