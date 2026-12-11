/* 드림 메이킹 - 선생님·학생 공통 코드
   1차시: 티셔츠에 인쇄할 AI 이미지 프롬프트 작성기
   2차시: 꿈을 이루기 위해 준비할 것 만다라트 */
(function () {
  'use strict';

  /* ---------------- 데이터베이스 (Firebase 또는 체험 모드) ---------------- */
  const APP = 'dream';
  const FB_VER = '10.12.2';
  const FORCE_DEMO = /[?&]demo=1/.test(location.search);
  const DB = {
    mode: null,
    error: null,
    async init() {
      const c = window.FIREBASE_CONFIG || {};
      const ready = c.apiKey && !/여기에|YOUR/i.test(c.apiKey);
      if (!ready || FORCE_DEMO) { this.mode = 'demo'; demoInit(); return this.mode; }
      try {
        const appMod = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`);
        const dbMod = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-database.js`);
        const app = appMod.initializeApp(c, APP);
        fb = { m: dbMod, db: dbMod.getDatabase(app) };
        this.mode = 'firebase';
      } catch (e) {
        this.error = e.message || String(e);
        this.mode = 'demo';
        demoInit();
      }
      return this.mode;
    },
    on(path, cb) {
      if (this.mode === 'firebase') return fb.m.onValue(fb.m.ref(fb.db, path), (s) => cb(s.val()), (err) => showDbError(err));
      const l = { path, cb };
      demoListeners.push(l);
      setTimeout(() => cb(clone(getAt(demoTree, path))), 0);
      return () => { const i = demoListeners.indexOf(l); if (i >= 0) demoListeners.splice(i, 1); };
    },
    async get(path) {
      if (this.mode === 'firebase') { const s = await fb.m.get(fb.m.ref(fb.db, path)); return s.val(); }
      return clone(getAt(demoTree, path));
    },
    async set(path, val) {
      if (this.mode === 'firebase') return fb.m.set(fb.m.ref(fb.db, path), val ?? null).catch(showDbError);
      setAt(demoTree, path, clone(val)); demoSave();
    },
    async update(path, obj) {
      if (this.mode === 'firebase') return fb.m.update(fb.m.ref(fb.db, path), obj).catch(showDbError);
      for (const k of Object.keys(obj)) setAt(demoTree, path + '/' + k, clone(obj[k]));
      demoSave();
    },
    async remove(path) { return this.set(path, null); },
  };
  let fb = null;
  function showDbError(err) {
    console.error(err);
    const msg = String((err && err.message) || err);
    let box = document.getElementById('dbErrorBox');
    if (!box) { box = document.createElement('div'); box.id = 'dbErrorBox'; box.className = 'db-error'; document.body.appendChild(box); }
    clearTimeout(box._t); box._t = setTimeout(() => box.remove(), 8000);
    box.onclick = () => box.remove();
    box.textContent = /permission/i.test(msg) ? '데이터베이스 권한이 막혀 있어요. 사용 안내를 확인해 주세요.' : '데이터베이스 연결 오류: ' + msg;
  }

  // 체험 모드: 이 컴퓨터의 브라우저 저장소 + 탭끼리 실시간 공유
  const DEMO_KEY = 'dreamDemoDB';
  let demoTree = {};
  const demoListeners = [];
  let demoChan = null;
  function demoInit() {
    try { demoTree = JSON.parse(localStorage.getItem(DEMO_KEY) || '{}') || {}; } catch (e) { demoTree = {}; }
    try { demoChan = new BroadcastChannel('dreamDemo'); demoChan.onmessage = demoReload; } catch (e) { /* 미지원 */ }
    window.addEventListener('storage', (e) => { if (e.key === DEMO_KEY) demoReload(); });
  }
  function demoReload() {
    try { demoTree = JSON.parse(localStorage.getItem(DEMO_KEY) || '{}') || {}; } catch (e) { /* 무시 */ }
    demoNotify();
  }
  function demoSave() {
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(demoTree)); } catch (e) { /* 저장 불가 */ }
    if (demoChan) demoChan.postMessage('x');
    demoNotify();
  }
  function demoNotify() { for (const l of demoListeners.slice()) l.cb(clone(getAt(demoTree, l.path))); }
  function parts(path) { return path.split('/').filter(Boolean); }
  function getAt(tree, path) {
    let n = tree;
    for (const p of parts(path)) { if (n == null || typeof n !== 'object') return null; n = n[p]; }
    return n === undefined ? null : n;
  }
  function setAt(tree, path, val) {
    const ps = parts(path);
    let n = tree;
    const chain = [];
    for (let i = 0; i < ps.length - 1; i++) {
      if (n[ps[i]] == null || typeof n[ps[i]] !== 'object') n[ps[i]] = {};
      chain.push([n, ps[i]]);
      n = n[ps[i]];
    }
    const last = ps[ps.length - 1];
    if (val === null || val === undefined) delete n[last]; else n[last] = val;
    for (let i = chain.length - 1; i >= 0; i--) {
      const [parent, k] = chain[i];
      if (parent[k] && typeof parent[k] === 'object' && Object.keys(parent[k]).length === 0) delete parent[k];
    }
  }
  function clone(v) { return v == null ? null : JSON.parse(JSON.stringify(v)); }

  /* ---------------- 1차시: 프롬프트 작성기 ---------------- */
  const P = {
    // 티셔츠 인쇄용으로 스타일과 색감은 고정이에요 (학생이 고르지 않아요)
    STYLE: '검은 선 그림(라인 아트)',
    COLOR: '흑백',
    MOODS: ['밝고 따뜻한', '신나고 활기찬', '멋지고 당당한', '차분하고 평화로운', '신비롭고 환상적인', '귀엽고 사랑스러운'],
    PRINT: [
      // [키, AI에게 하는 말, 버튼 이름]
      ['white', '배경은 깨끗한 흰색으로', '흰색 배경'],
      ['notext', '글자는 넣지 말고', '글자 없이'],
      ['center', '그림은 가운데에 크게', '가운데에 크게'],
      ['outline', '외곽선은 또렷하게', '또렷한 외곽선'],
    ],
    // 학생이 채우는 칸: [키, 이름, 안내, 예시]
    FIELDS: [
      ['who', '누가', '미래의 나는 어떤 사람인가요? 직업이나 역할을 구체적으로 써요.', '예) 따뜻한 마음을 가진 수의사인 나'],
      ['act', '무엇을 하고 있나요', '"~하고 있는"으로 끝나게 써요.', '예) 아픈 강아지를 안고 웃으며 치료하고 있는'],
      ['place', '어디에서 (선택)', '티셔츠용은 장소를 빼고 흰 배경만 두는 게 깔끔해요.', '예) 햇살이 드는 동물 병원'],
      ['detail', '꼭 넣고 싶은 것', '옷차림, 소품, 표정처럼 결과를 바꾸는 디테일을 더해요.', '예) 하늘색 가운을 입고 목에 청진기를 걸고'],
    ],
  };
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  // 받침에 맞춰 조사 붙이기
  function josa(word, pair) {
    const w = clean(word);
    if (!w) return w;
    const ch = w.charCodeAt(w.length - 1);
    const hangul = ch >= 0xac00 && ch <= 0xd7a3;
    const jong = hangul ? (ch - 0xac00) % 28 : -1;
    if (pair === '으로') return w + (!hangul ? '(으)로' : (jong === 0 || jong === 8 ? '로' : '으로'));
    const [a, b] = [pair[0], pair[1]];
    if (!hangul) return w + a + '(' + b + ')';
    return w + (jong ? a : b);
  }
  const endDot = (s) => (/[.!?。]$/.test(s) ? s : s + '.');
  const PromptKit = {
    // 칸을 모아 AI에게 줄 한 문단을 만들어요
    build(p) {
      p = p || {};
      const who = clean(p.who), act = clean(p.act), place = clean(p.place), detail = clean(p.detail);
      const out = [];
      if (who && !act) {
        // 행동이 비었으면 "~인 나의 모습", "동물 병원에 있는 ~의 모습"
        out.push(`${place ? place + '에 있는 ' : ''}${who}의 모습을 그려 줘.`);
      } else if (who || act) {
        let s = '';
        // "~인 나" → "~인 내가", 그 밖에는 받침에 맞춰 이/가
        if (who) s += (/(^|\s)나$/.test(who) ? who.slice(0, -1) + '내가' : josa(who, '이가')) + ' ';
        if (place) s += place + '에서 ';
        if (act) s += act + ' ';
        s += '모습을 그려 줘.';
        out.push(s);
      }
      // "청진기를 걸고"처럼 이어지는 말로 끝나면 "있어."를 붙여 문장을 끝내요
      if (detail) out.push(/(고|며|서)$/.test(detail) ? detail + ' 있어.' : endDot(detail));
      const look = [];
      look.push(`${P.STYLE} 스타일로`);
      if (p.mood) look.push(`${p.mood} 분위기를 살려서`);
      look.push(josa(P.COLOR, '으로'));
      out.push(look.join(', ') + ' 그려 줘.');
      const pr = P.PRINT.filter(([k]) => (p.print || {})[k]).map(([, t]) => t);
      if (pr.length) out.push('티셔츠에 인쇄할 그림이라서 ' + pr.join(', ') + ' 그려 줘.');
      return out.join(' ');
    },
    // 좋은 프롬프트 점검표: [이름, 채웠는지]
    check(p) {
      p = p || {};
      return [
        ['누가', !!clean(p.who)],
        ['행동', !!clean(p.act)],
        ['디테일', !!clean(p.detail)],
        ['분위기', !!p.mood],
        ['티셔츠 조건', !!(p.print || {}).white],
      ];
    },
    score(p) { return this.check(p).filter((x) => x[1]).length; },
    empty() { return { who: '', act: '', place: '', detail: '', mood: '', print: { white: true, notext: true, center: true, outline: true } }; },
  };

  /* ---------------- 2차시: 만다라트 ---------------- */
  // [키, 이름, 질문] - 가운데를 둘러싼 8칸 (위 왼쪽부터 시계 방향이 아니라 3×3 순서)
  // 가운데 = 나의 꿈(미래 직업), 주변 8칸 = 꿈을 이루기 위해 준비할 것
  // [키, 기본 칸 이름, 질문, 예시] - 칸 이름은 학생이 자기 꿈에 맞게 바꿀 수 있어요
  const M = {
    CELLS: [
      ['study', '공부·지식', '어떤 과목이나 지식을 열심히 공부해야 할까요?', '예) 생물·화학 공부하기'],
      ['skill', '기술·능력', '어떤 기술이나 능력을 길러야 할까요?', '예) 동물과 친해지는 법 익히기'],
      ['exp', '경험·체험', '어떤 활동이나 체험을 해 보면 좋을까요?', '예) 동물 보호소 봉사, 직업 체험'],
      ['path', '진학·자격', '어떤 학교·학과에 가거나 어떤 자격증이 필요할까요?', '예) 수의학과 진학하기'],
      ['habit', '좋은 습관', '매일 꾸준히 실천할 습관은 무엇일까요?', '예) 하루 30분 책 읽기'],
      ['health', '건강·체력', '꿈을 이루려면 몸을 어떻게 가꿔야 할까요?', '예) 일주일에 3번 운동하기'],
      ['mind', '마음가짐', '어떤 태도나 성격을 키워야 할까요?', '예) 포기하지 않는 끈기'],
      ['people', '도움받을 사람', '누구에게 배우거나 도움을 받을 수 있을까요?', '예) 진로 선생님과 상담하기'],
    ],
    // 3×3 화면에서 각 칸이 놓이는 자리 (4번이 가운데)
    POS: [0, 1, 2, 3, 5, 6, 7, 8],
    empty() { return { center: '', cells: {}, labels: {}, sentence: '' }; },
    label(m, k) { const c = M.CELLS.find((x) => x[0] === k); return clean(((m || {}).labels || {})[k]) || (c ? c[1] : ''); },
    filled(m) { return M.CELLS.filter(([k]) => clean(((m || {}).cells || {})[k])).length + (clean((m || {}).center) ? 1 : 0); },
    // 칸 내용으로 다짐 한 문장 초안 만들기 (학생이 다듬어요): 앞에서부터 채운 칸 3개
    draft(m) {
      m = m || {};
      const items = M.CELLS.map(([k]) => clean((m.cells || {})[k])).filter(Boolean).slice(0, 3);
      if (!items.length) return '';
      const job = clean(m.center);
      return `나는 ${job ? josa(job, '이가') + ' 되기 위해 ' : '꿈을 이루기 위해 '}${items.join(', ')}부터 시작하겠다!`;
    },
  };

  /* ---------------- 공용 도우미 ---------------- */
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function num(v, d) { const n = Number(v); return Number.isFinite(n) ? n : d; }
  function list(obj) { return Object.entries(obj || {}).filter(([, v]) => v && typeof v === 'object').map(([id, v]) => ({ id, ...v })); }
  const hhmm = (t) => new Date(num(t, 0)).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  function clientId() {
    const st = DB.mode === 'demo' ? sessionStorage : localStorage;
    let id = null;
    try { id = st.getItem('dreamClientId'); } catch (e) { /* */ }
    if (!id) { id = 'c' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); try { st.setItem('dreamClientId', id); } catch (e) { /* */ } }
    return id;
  }
  function joinUrl(room) {
    const base = location.href.replace(/[^/]*([?#].*)?$/, '');
    return base + 'index.html?room=' + room + (DB.mode === 'demo' ? '&demo=1' : '');
  }
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } },
  };
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { /* */ }
      ta.remove(); return ok;
    }
  }
  // 만다라트 3×3 그림 (선생님·학생 미리보기 공용)
  function mandalaHtml(m, opts) {
    m = m || {};
    const big = opts && opts.big;
    const cells = new Array(9);
    cells[4] = `<div class="mc center"><span class="ml">나의 꿈</span><span class="mt">${esc(clean(m.center)) || '<i>비어 있어요</i>'}</span></div>`;
    M.CELLS.forEach(([k], i) => {
      const v = clean((m.cells || {})[k]);
      cells[M.POS[i]] = `<div class="mc${v ? '' : ' blank'}"><span class="ml">${esc(M.label(m, k))}</span><span class="mt">${v ? esc(v) : '<i>-</i>'}</span></div>`;
    });
    return `<div class="mgrid${big ? ' big' : ''}">${cells.join('')}</div>`;
  }

  window.G = { APP, DB, P, PromptKit, M, josa, clean, esc, num, list, hhmm, clientId, joinUrl, store, copyText, mandalaHtml };
})();
