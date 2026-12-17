/* 오늘 뭐 먹지? 메뉴 연구소 (7·8차시) - 활동 내용과 계산
   퀴즈 문제, 메뉴 이름 등은 이 파일에서 메모장으로 고칠 수 있어요. */
(function () {
  'use strict';

  /* ---------------- 탭 순서 ---------------- */
  const LIST = [
    { id: 'join', n: '🚪', name: '접속하기', day: 0 },
    // 7차시
    { id: 'worldcup', n: '①', name: '메뉴 월드컵', day: 7 },
    { id: 'why', n: '②', name: '고르는 기준', day: 7 },
    { id: 'squiz', n: '③', name: '좋은 질문 퀴즈', day: 7, q: ['s1', 's2', 's3', 's4'] },
    { id: 'form', n: '④', name: '내 설문 만들기', day: 7 },
    { id: 'taste', n: '⑤', name: '입맛 데이터 모으기', day: 7 },
    { id: 'bug', n: '⑥', name: '버그 헌터', day: 7 },
    { id: 'card7', n: '⑦', name: '데이터 카드 #7', day: 7 },
    // 8차시
    { id: 'twin', n: '①', name: '입맛 쌍둥이', day: 8 },
    { id: 'rquiz', n: '②', name: '추천 방식 퀴즈', day: 8, q: ['r1', 'r2', 'r3', 'r4'] },
    { id: 'aiquiz', n: '③', name: '인공지능 퀴즈', day: 8, q: ['a1', 'a2', 'a3', 'a4'] },
    { id: 'knn', n: '④', name: 'KNN 예측 베팅', day: 8 },
    { id: 'mystery', n: '⑤', name: '미스터리 전학생', day: 8 },
    { id: 'vs', n: '⑥', name: 'KNN vs AI vs 친구', day: 8 },
    { id: 'card8', n: '⑦', name: '카드 #8 · MVP', day: 8 },
  ];

  /* ---------------- 기본값 (선생님 화면에서 바꿀 수 있어요) ---------------- */
  const WORLDCUP = ['마라탕', '로제떡볶이', '치킨', '피자', '돈가스', '햄버거', '초밥', '편의점 꿀조합'];
  const MENUS = ['마라탕', '떡볶이', '치킨', '피자', '초밥', '디저트'];
  const MENU_COLORS = ['#e23b2e', '#ff8a00', '#c8961e', '#2f9e44', '#1c7ed6', '#d6336c', '#7048e8', '#495057'];
  const MENU_EMOJI = { 마라탕: '🌶️', 떡볶이: '🍢', 치킨: '🍗', 피자: '🍕', 초밥: '🍣', 디저트: '🍰', 햄버거: '🍔', 로제떡볶이: '🍢', '편의점 꿀조합': '🏪', 탕후루: '🍡', 김치볶음밥: '🍳', 쌀국수: '🍜', 부대찌개: '🍲', 빙수: '🍧', 라면: '🍜', 돈가스: '🍖', 김밥: '🍙', 짜장면: '🥢', 샐러드: '🥗' };
  const WHY = ['😋 맛', '💰 가격', '🍚 양', '😊 기분', '🌦️ 날씨', '🥗 건강', '⏱️ 빨리 나와서', '👫 같이 먹는 사람', '🌶️ 매운 정도', '🆕 새로운 맛'];
  const FEATS = [
    { k: 's', name: '매운맛', q: '매운 음식을 얼마나 좋아해요?', lo: '1 🙂 순한 맛', hi: '5 🔥 불닭도 OK' },
    { k: 'sw', name: '단맛', q: '단 음식을 얼마나 좋아해요?', lo: '1 덜 달게', hi: '5 🍫 달달 최고' },
    { k: 'p', name: '가격', q: '메뉴 고를 때 가격이 얼마나 중요해요?', lo: '1 상관없어', hi: '5 💸 무조건 싸게' },
  ];

  /* ---------------- 퀴즈 ---------------- */
  const QUIZ = {
    // 7차시 ③ 좋은 설문 질문
    s1: { title: '메뉴 추천에 쓸 데이터로 더 좋은 질문은?', options: ['"매운 거 좋아해?" (예 / 아니오)', '"매운 거 얼마나 좋아해? 1~5 중 몇?"'], answer: 1,
      explain: '숫자로 답하면 "얼마나 비슷한지(거리)"를 계산할 수 있어요. 다음 시간 KNN의 재료!' },
    s2: { title: '"맛있고 싼 음식 좋아해?" 이 질문의 문제는?', options: ['질문 두 개가 한 문장에 섞였다', '너무 짧다', '숫자가 안 들어갔다', '문제 없다'], answer: 0,
      explain: '맛있는데 비싸면? 싼데 맛없으면? 한 질문에는 하나만 물어야 답이 정확해요.' },
    s3: { title: '"가장 좋아하는 메뉴"는 어떻게 묻는 게 좋을까?', options: ['자유롭게 쓰게 한다', '보기 중에서 고르게 한다'], answer: 1,
      explain: '자유롭게 쓰면 "떡볶이·떡뽁이·로제떡볶이"처럼 같은 답이 여러 개로 쪼개져요. 보기를 주면 분류가 쉬워요.' },
    s4: { title: '우리반 입맛 데이터를 가장 정확하게 모으는 방법은?', options: ['반장 혼자 대답한다', '친한 친구 5명만 대답한다', '반 전체가 대답한다', '선생님이 상상해서 적는다'], answer: 2,
      explain: '일부만 물으면 데이터가 한쪽으로 치우쳐요(편향). 많이, 고르게 모을수록 추천이 정확해져요.' },
    // 8차시 ① 추천 방식 (아이템 기반 / 이용자 기반)
    r1: { title: '유튜브: "방금 본 고양이 영상과 비슷한 고양이 영상"', options: ['아이템 기반 (내가 본 것과 비슷한 것)', '이용자 기반 (나랑 비슷한 사람이 본 것)'], answer: 0,
      explain: '내가 본 영상(아이템)과 비슷한 영상을 찾았으니 아이템 기반!' },
    r2: { title: 'OTT: "회원님과 취향이 비슷한 사람들이 많이 본 작품"', options: ['아이템 기반 (내가 본 것과 비슷한 것)', '이용자 기반 (나랑 비슷한 사람이 본 것)'], answer: 1,
      explain: '나와 비슷한 사람(이용자)을 먼저 찾고, 그 사람들이 본 걸 추천하니 이용자 기반!' },
    r3: { title: '음악 앱: "좋아요 누른 곡과 분위기가 비슷한 곡"', options: ['아이템 기반 (내가 본 것과 비슷한 것)', '이용자 기반 (나랑 비슷한 사람이 본 것)'], answer: 0,
      explain: '내가 좋아한 곡(아이템)의 분위기·장르를 보고 비슷한 곡을 찾으니 아이템 기반!' },
    r4: { title: '오늘 만들 메뉴 추천: "나랑 입맛이 가장 비슷한 친구 3명이 좋아한 메뉴"', options: ['아이템 기반 (내가 본 것과 비슷한 것)', '이용자 기반 (나랑 비슷한 사람이 본 것)'], answer: 1,
      explain: '입맛이 비슷한 친구(이용자)를 찾아요. 이게 바로 오늘의 KNN!' },
    // 8차시 ② 인공지능이 배우는 방법
    a1: { title: '사진을 보고 "고양이 / 강아지"를 맞히는 AI는?', options: ['분류 (종류를 맞혀요)', '회귀 (숫자를 맞혀요)'], answer: 0,
      explain: '답이 "고양이·강아지" 같은 종류(이름)면 분류예요.' },
    a2: { title: '내일 기온이 "몇 도"일지 예측하는 AI는?', options: ['분류 (종류를 맞혀요)', '회귀 (숫자를 맞혀요)'], answer: 1,
      explain: '답이 23.5도처럼 숫자면 회귀예요.' },
    a3: { title: '오늘 만들 메뉴 추천(KNN)은?', options: ['분류 (종류를 맞혀요)', '회귀 (숫자를 맞혀요)'], answer: 0,
      explain: '"떡볶이"처럼 메뉴 이름(종류)을 맞히니까 분류!' },
    a4: { title: 'KNN에서 K(이웃 수)를 보통 홀수로 정하는 이유는?', options: ['계산이 빨라서', '다수결에서 비기지 않으려고', '정확도가 항상 100%가 돼서', '엔트리 규칙이라서'], answer: 1,
      explain: 'K=4면 2:2로 비길 수 있어요. 홀수면 다수결로 하나가 정해지기 쉬워요.' },
  };

  /* ---------------- 버그 헌터에 몰래 넣을 이상한 줄 ---------------- */
  const BUGS = [
    { col: 's', val: 7, why: '매운맛이 7? 1~5 범위를 벗어난 이상값이에요' },
    { col: 'sw', val: '', why: '단맛이 비어 있어요 (결측치)' },
    { col: 'm', val: '아무거나', why: '"아무거나"는 메뉴 보기에 없는 값이에요' },
    { col: 'p', val: -2, why: '가격 -2? 음수는 나올 수 없어요' },
  ];

  /* ---------------- 계산 도우미 ---------------- */
  function cfgOf(data) {
    const c = (data && data.cfg) || {};
    return {
      worldcup: (c.worldcup && c.worldcup.length === 8) ? c.worldcup : WORLDCUP,
      menus: (c.menus && c.menus.length) ? c.menus : MENUS,
    };
  }
  function counts(obj, n) {
    const c = new Array(n).fill(0);
    Object.values(obj || {}).forEach((v) => { if (typeof v === 'number' && v >= 0 && v < n) c[v]++; });
    return c;
  }
  const emo = (m) => MENU_EMOJI[m] || '🍽️';
  const colorOf = (data, m) => { const i = cfgOf(data).menus.indexOf(m); return MENU_COLORS[i >= 0 ? i : 7]; };

  // 월드컵: 경기 0~3 = 8강, 4~5 = 4강, 6 = 결승
  function wcMatch(data, m) {
    const menus = cfgOf(data).worldcup;
    const res = (data.wcres || {});
    const winner = (k) => { const pr = wcMatch(data, k); return pr && res[k] != null ? pr[res[k]] : null; };
    if (m < 4) return [menus[m * 2], menus[m * 2 + 1]];
    if (m < 6) { const a = winner((m - 4) * 2), b = winner((m - 4) * 2 + 1); return a && b ? [a, b] : null; }
    if (m === 6) { const a = winner(4), b = winner(5); return a && b ? [a, b] : null; }
    return null;
  }
  const WC_ROUND = (m) => (m < 4 ? '8강 ' + (m + 1) + '경기' : m < 6 ? '4강 ' + (m - 3) + '경기' : '결승');
  function wcChamp(data) { const pr = wcMatch(data, 6); const r = (data.wcres || {})[6]; return pr && r != null ? pr[r] : null; }

  // 입맛 데이터 한 줄씩 펼치기 (학생 1명이 최대 3줄: 나, 가족·친구 1, 2)
  function entries(data) {
    const out = [];
    const ps = data.players || {};
    Object.keys(data.taste || {}).sort().forEach((cid) => {
      const t = data.taste[cid] || {};
      [0, 1, 2].forEach((i) => {
        const e = t[i];
        if (!e || !(e.s >= 1) || !(e.sw >= 1) || !(e.p >= 1) || !e.m) return;
        const nm = (ps[cid] || {}).name || '?';
        out.push({ cid, i, s: e.s, sw: e.sw, p: e.p, m: e.m, who: i === 0 ? nm : nm + '의 ' + (e.who || '친구') });
      });
    });
    return out;
  }
  function myEntry(data, cid) { const e = ((data.taste || {})[cid] || {})[0]; return e && e.s >= 1 && e.sw >= 1 && e.p >= 1 && e.m ? e : null; }
  const dist3 = (a, b) => Math.sqrt((a.s - b.s) ** 2 + (a.sw - b.sw) ** 2 + (a.p - b.p) ** 2);
  const dist2 = (a, b) => Math.sqrt((a.s - b.s) ** 2 + (a.sw - b.sw) ** 2);

  // KNN: 가까운 K개를 찾아 다수결. 비기면 더 가까운 이웃이 있는 메뉴.
  function knn(list, pt, k, dims) {
    const d = dims === 2 ? dist2 : dist3;
    const sorted = list.map((e, idx) => ({ e, idx, d: d(e, pt) })).sort((a, b) => a.d - b.d || a.idx - b.idx);
    const near = sorted.slice(0, Math.max(1, Math.min(k, sorted.length)));
    const tally = {};
    near.forEach((n, r) => { const t = tally[n.e.m] || (tally[n.e.m] = { m: n.e.m, c: 0, first: r }); t.c++; });
    const ranked = Object.values(tally).sort((a, b) => b.c - a.c || a.first - b.first);
    const best = ranked[0] ? ranked[0].c : 0;
    return { near, tally: ranked, result: ranked[0] ? ranked[0].m : null, ties: ranked.filter((t) => t.c === best).map((t) => t.m) };
  }

  // 입맛 쌍둥이: 반 친구(본인 줄만) 중 가장 가까운 사람
  function twins(data) {
    const ps = data.players || {};
    const me = Object.keys(data.taste || {}).map((cid) => ({ cid, e: myEntry(data, cid) })).filter((x) => x.e && ps[x.cid]);
    const res = {};
    me.forEach((a) => {
      let best = null;
      me.forEach((b) => { if (a.cid === b.cid) return; const d = dist3(a.e, b.e); if (!best || d < best.d - 1e-9) best = { cid: b.cid, d }; });
      if (best) res[a.cid] = best;
    });
    const pairs = [];
    const seen = {};
    Object.entries(res).forEach(([a, t]) => {
      const key = [a, t.cid].sort().join('|');
      if (seen[key]) return; seen[key] = 1;
      pairs.push({ a, b: t.cid, d: t.d });
    });
    pairs.sort((x, y) => x.d - y.d);
    let lone = null;
    Object.entries(res).forEach(([a, t]) => { if (!lone || t.d > lone.d) lone = { cid: a, d: t.d }; });
    return { map: res, pairs, lone, n: me.length };
  }

  // 버그 헌터 표 만들기 (진짜 줄 + 이상한 줄 4개를 섞어요)
  function makeBugTable(data) {
    const real = entries(data).map((e) => ({ s: e.s, sw: e.sw, p: e.p, m: e.m }));
    const menus = cfgOf(data).menus;
    const rows = real.slice(0, 40);
    const rnd = (n) => Math.floor(Math.random() * n);
    BUGS.forEach((b, bi) => {
      const fake = { s: 1 + rnd(5), sw: 1 + rnd(5), p: 1 + rnd(5), m: menus[rnd(menus.length)], bug: bi };
      fake[b.col] = b.val;
      rows.splice(rnd(rows.length + 1), 0, fake);
    });
    return rows;
  }
  function bugStats(data) {
    const rows = (data.bug || {}).rows || [];
    const finds = data.bugfind || {};
    const byBug = BUGS.map(() => []);
    Object.entries(finds).forEach(([cid, f]) => {
      Object.entries(f || {}).forEach(([r, v]) => {
        const row = rows[r];
        if (row && row.bug != null && v && v.ok) byBug[row.bug].push({ cid, at: v.at });
      });
    });
    byBug.forEach((a) => a.sort((x, y) => x.at - y.at));
    return { rows, byBug };
  }


  /* ---------------- 산점도 (매운맛 → 가로, 단맛 → 세로) ---------------- */
  function plotSvg(data, opts) {
    opts = opts || {};
    const pts = opts.pts || entries(data);
    const W = 560, H = 520, L = 70, R = 24, T = 24, B = 66;
    const sx = (v) => L + (v - 0.5) / 5 * (W - L - R);
    const sy = (v) => H - B - (v - 0.5) / 5 * (H - T - B);
    let g = '';
    for (let v = 1; v <= 5; v++) {
      g += `<line x1="${sx(v)}" y1="${T}" x2="${sx(v)}" y2="${H - B}" stroke="#f0dfc2" stroke-width="2"/>`;
      g += `<line x1="${L}" y1="${sy(v)}" x2="${W - R}" y2="${sy(v)}" stroke="#f0dfc2" stroke-width="2"/>`;
      g += `<text x="${sx(v)}" y="${H - B + 26}" text-anchor="middle" font-size="20" font-weight="800" fill="#3b2314">${v}</text>`;
      g += `<text x="${L - 16}" y="${sy(v) + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="#3b2314">${v}</text>`;
    }
    g += `<rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="none" stroke="#3b2314" stroke-width="3" rx="6"/>`;
    g += `<text x="${(L + W - R) / 2}" y="${H - 12}" text-anchor="middle" font-size="21" font-weight="900" fill="#e23b2e">매운맛 →  🔥</text>`;
    g += `<text x="20" y="${(T + H - B) / 2}" text-anchor="middle" font-size="21" font-weight="900" fill="#d6336c" transform="rotate(-90 20 ${(T + H - B) / 2})">단맛 →  🍫</text>`;
    // 같은 칸에 겹친 점은 동그랗게 퍼뜨리기
    const groups = {};
    pts.forEach((e, idx) => { const k = e.s + ',' + e.sw; (groups[k] = groups[k] || []).push(idx); });
    const pos = {};
    Object.values(groups).forEach((arr) => arr.forEach((idx, j) => {
      const e = pts[idx];
      if (j === 0 && arr.length === 1) { pos[idx] = [sx(e.s), sy(e.sw)]; return; }
      const ring = j < 6 ? 0 : 1, n = ring ? Math.max(1, arr.length - 6) : Math.min(6, arr.length);
      const a = (ring ? j - 6 : j) / n * Math.PI * 2 + (ring ? .5 : 0), r = ring ? 30 : 16;
      pos[idx] = [sx(e.s) + Math.cos(a) * r, sy(e.sw) + Math.sin(a) * r];
    }));
    const near = opts.near || null;
    if (opts.star && near) near.forEach((idx) => {
      const p = pos[idx]; if (!p) return;
      g += `<line x1="${sx(opts.star.s)}" y1="${sy(opts.star.sw)}" x2="${p[0]}" y2="${p[1]}" stroke="#3b2314" stroke-width="2.5" stroke-dasharray="6 5"/>`;
    });
    pts.forEach((e, idx) => {
      const p = pos[idx], c = colorOf(data, e.m), hi = near && near.includes(idx);
      const dim = near && !hi;
      g += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${hi ? 13 : 10}" fill="${c}" stroke="#3b2314" stroke-width="${hi ? 4 : 2}" opacity="${dim ? .3 : 1}"><title>${String(e.who || '').replace(/[<&]/g, '')} · ${e.m}</title></circle>`;
      if (opts.mine && opts.mine(e)) g += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="17" fill="none" stroke="#3b2314" stroke-width="3" stroke-dasharray="4 3"/>`;
    });
    if (opts.star) {
      const x = sx(opts.star.s), y = sy(opts.star.sw);
      if (opts.radius) g += `<circle cx="${x}" cy="${y}" r="${opts.radius / 5 * (W - L - R)}" fill="rgba(255,194,26,.18)" stroke="#ffc21a" stroke-width="3"/>`;
      g += `<text x="${x}" y="${y + 15}" text-anchor="middle" font-size="44">⭐</text>`;
      g += `<text x="${x}" y="${y - 24}" text-anchor="middle" font-size="18" font-weight="900" fill="#3b2314" stroke="#fff" stroke-width="5" paint-order="stroke">${opts.starLabel || '전학생'}</text>`;
    }
    return `<svg class="plot" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
  }
  function legend(data) {
    return `<div class="legend">${cfgOf(data).menus.map((m, i) => `<span><i style="background:${MENU_COLORS[i]}"></i>${emo(m)} ${m}</span>`).join('')}</div>`;
  }


  /* ---------------- 내 설문 만들기 (구글 폼 링크 공유) ---------------- */
  // 구글 폼 주소만 받아요 (다른 사이트 링크는 막아요)
  function formUrl(u) {
    u = String(u || '').trim();
    if (/^https:\/\/forms\.gle\/[A-Za-z0-9_-]+\/?$/.test(u)) return u;
    if (/^https:\/\/docs\.google\.com\/forms\/(u\/\d+\/)?d\/(e\/)?[A-Za-z0-9_-]+\/(viewform|edit)?[^\s"'<>]*$/.test(u)) return u.replace(/\/edit.*$/, '/viewform');
    return null;
  }
  function forms(data) {
    const ps = data.players || {}, done = data.formdone || {};
    return Object.entries(data.forms || {}).filter(([cid, f]) => ps[cid] && f && formUrl(f.url))
      .map(([cid, f]) => ({ cid, title: f.title || '설문', url: formUrl(f.url), at: f.at || 0, name: ps[cid].name,
        n: Object.keys(done).filter((x) => x !== cid && (done[x] || {})[cid]).length }))
      .sort((a, b) => a.at - b.at);
  }
  const FORM_GOAL = 3;

  function fmt1(x) { return Math.round(x * 10) / 10; }

  /* ---------------- 점수 ---------------- */
  function scores(data) {
    const ps = data.players || {};
    const pts = {};
    const add = (cid, n) => { if (ps[cid]) pts[cid] = (pts[cid] || 0) + n; };
    const rv = data.reveal || {};
    Object.entries(data.vote || {}).forEach(([qid, v]) => {
      const q = QUIZ[qid];
      if (!q || !rv[qid]) return;
      Object.entries(v || {}).forEach(([cid, a]) => { if (a === q.answer) add(cid, 1); });
    });
    // 버그 헌터: 찾을 때마다 +1, 그 버그를 처음 찾으면 +1 더
    const bs = bugStats(data);
    bs.byBug.forEach((arr) => arr.forEach((f, i) => add(f.cid, i === 0 ? 2 : 1)));
    // KNN 베팅 +1
    const all = entries(data);
    Object.entries(data.knn || {}).forEach(([r, pt]) => {
      if (!(data.knnrev || {})[r]) return;
      const res = knn(all, pt, pt.k, 2);
      Object.entries((data.knnv || {})[r] || {}).forEach(([cid, m]) => { if (res.ties.includes(m)) add(cid, 1); });
    });
    // 미스터리 전학생 +2
    Object.entries(data.mys || {}).forEach(([r, pt]) => {
      if (!(data.mysrev || {})[r]) return;
      const res = knn(all, pt, pt.k, 3);
      Object.entries((data.mysv || {})[r] || {}).forEach(([cid, m]) => { if (res.ties.includes(m)) add(cid, 2); });
    });
    // 내 설문 공유 +1, 친구 설문 응답 1개당 +1 (최대 3)
    const fl = forms(data);
    fl.forEach((f) => add(f.cid, 1));
    Object.entries(data.formdone || {}).forEach(([cid, d]) => {
      const n = Object.keys(d || {}).filter((o) => o !== cid && fl.some((f) => f.cid === o)).length;
      add(cid, Math.min(FORM_GOAL, n));
    });
    // 3파전 예측 +1
    const vs = data.vsx || {};
    if (vs.pick !== undefined && vs.pick !== null) Object.entries(data.vsv || {}).forEach(([cid, v]) => { if (v === vs.pick) add(cid, 1); });
    return Object.keys(ps).map((cid) => ({ cid, name: ps[cid].name, pts: pts[cid] || 0 })).sort((a, b) => b.pts - a.pts || (a.name < b.name ? -1 : 1));
  }

  window.ACTS = { LIST, WORLDCUP, MENUS, MENU_COLORS, WHY, FEATS, QUIZ, BUGS, cfgOf, counts, emo, colorOf, wcMatch, WC_ROUND, wcChamp,
    entries, myEntry, dist3, dist2, knn, twins, makeBugTable, bugStats, scores, fmt1, plotSvg, legend, formUrl, forms, FORM_GOAL };
})();
