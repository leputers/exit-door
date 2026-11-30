/* ============================================================
   NORMAL — 보리의 첫 의뢰: 맨덜린 저택의 사라진 루비 브로치
   · 용의자 4명(증언) + 증거 8개 → 사건 수첩에 기록
   · 방 가운데 '추리 보고서'에서 범인 / 결정적 증거 / 브로치 위치를 고르면 해결
   · 정답은 tools/normal_source.py → normal/answer.js (해시)
   ============================================================ */
(function () {
const $ = id => document.getElementById(id);
const HALL_NORMAL_FRONT = { gx: 6, gy: 2.1, faceBack: false };

/* ── 용의자 (증언) ── */
const SUSPECTS = [
    { id: 'danvers', name: '단버스 부인', role: '집사', icon: '🤵‍♀️', gx: 3, gy: 9.6,
      line: '…차가운 눈빛이야. 조금 무서워.', mood: 'sad',
      desc: '단버스 부인 (집사)\n\n"9시 반부터는 지하 와인 저장고에 있었어요. 마님께서 디저트에 곁들일 와인을 찾으셔서요. 9시 45분에 와인을 들고 식당으로 올라갔고요.\n\n제 열쇠꾸러미요? 늘 현관 옆 열쇠걸이에 걸어 둡니다. 이 저택에서 그걸 모르는 사람은 없지요.\n\n…라벤더 초 말인가요? 그건 드 빈터 부인 객실에만 놓아 드렸습니다. 손님께서 특별히 원하셔서요."',
      note: '9:30~9:45 와인 저장고 → 9:45 와인을 들고 식당으로. 열쇠꾸러미는 늘 현관 열쇠걸이에. 라벤더 초는 드 빈터 부인 객실에만 있다.' },
    { id: 'martha', name: '마르타', role: '요리사', icon: '👩‍🍳', gx: 5.8, gy: 10.3,
      line: '손에 아직 밀가루가 묻어 있어.',
      desc: '마르타 (요리사)\n\n"9시 반부터 50분까지 식당에서 마님께 디저트를 내 드렸어요. 단버스 부인이 45분쯤 와인을 들고 들어오셨고요.\n\n그사이에 응접실 쪽에서 \'쨍그랑!\' 하는 소리가 났어요. 뭔가 깨지는 소리였죠.\n\n그런데 이상해요. 그 20분 동안 피아노 소리는 한 번도 안 들렸어요. 식당이랑 음악실은 벽 하나 사이인데 말이에요."',
      note: '9:30~9:50 식당에서 디저트 (단버스 부인이 9:45에 와인을 들고 옴). 그사이 응접실에서 쨍그랑 소리. 20분 동안 피아노 소리는 한 번도 안 들렸다.' },
    { id: 'benny', name: '베니', role: '정원사 소년', icon: '👦', gx: 8.6, gy: 10.0,
      line: '흙투성이 장화를 신은 소년이야.',
      desc: '베니 (정원사 소년)\n\n"난 정원에 있었어… 계속. 장미에 물 주고, 낙엽 쓸고.\n\n테라스 문은 9시에 내가 안에서 빗장 걸고 뒷문으로 나갔어. 진짜야. 마님이 밤엔 꼭 잠그라고 했거든.\n\n발자국? 그거 내 거 맞아. 근데 낮에 생긴 거야. 비 그치고 화분 옮길 때."',
      note: '저녁 내내 정원. 테라스 문은 9시에 안쪽 빗장을 걸었다. 진흙 발자국은 자기 것이지만 낮에 생긴 것.' },
    { id: 'dewinter', name: '드 빈터 부인', role: '손님', icon: '👒', gx: 10.3, gy: 8.4,
      line: '창백한 얼굴로 손수건을 꼭 쥐고 있어.',
      desc: '드 빈터 부인 (손님)\n\n"저요? 저는 9시 반부터 10시까지 옆 음악실에서 쭉 피아노를 쳤답니다. 마님께 들려 드리려고 연습하던 곡이 있었거든요.\n\n한순간도 멈추지 않았어요. 정말이에요.\n\n…브로치요? 아름다운 물건이었죠. 저도 정말 안타까워요."',
      note: '9:30~10:00 음악실에서 피아노를 쳤다고 주장. "한순간도 멈추지 않았다."' },
];

/* ── 증거품 ── */
const EVIDENCE = [
    { id: 'clock', name: '멈춘 벽시계', icon: '🕰️', gx: 4.6, gy: 1.3,
      desc: '진열장 바로 옆 벽시계.\n앞유리가 깨져 바닥에 흩어져 있고, 바늘은 9시 40분에 멈춰 있다.\n누군가 진열장 앞에서 시계를 건드린 것 같다.',
      note: '진열장 옆. 유리가 깨진 채 9시 40분에 멈춤 → 범행 시각?' },
    { id: 'mud', name: '진흙 발자국', icon: '👣', gx: 9.4, gy: 2.6,
      desc: '테라스 문 쪽에서 진열장 방향으로 진흙 발자국이 나 있다.\n…그런데 발자국은 바싹 말라 갈라져 있다.\n\n창밖을 보니 비는 오후 3시쯤 그친 것 같다.',
      note: '테라스 문 쪽 진흙 발자국. 바싹 말라 갈라져 있음. 비는 오후 3시에 그쳤다.' },
    { id: 'terrace', name: '테라스 문', icon: '🚪', gx: 10.4, gy: 1.0, hidden: true,
      desc: '정원으로 이어지는 유리 테라스 문.\n안쪽 빗장이 단단히 걸려 있다. 억지로 연 흔적은 없다.\n\n밖에서는 이 문을 열 수 없다.',
      note: '안쪽 빗장이 걸려 있음. 밖에서 들어온 사람은 없다.' },
    { id: 'keys', name: '현관 열쇠걸이', icon: '🗝️', gx: 1.4, gy: 3.2,
      desc: '현관 옆 열쇠걸이에 단버스 부인의 열쇠꾸러미가 걸려 있다.\n\n자세히 보니, 진열장 열쇠 하나에만 보라색 촛농이 살짝 묻어 있다.\n누군가 이 열쇠만 잠깐 빼서 쓰고 다시 걸어 둔 것 같다.',
      note: '단버스 부인의 열쇠꾸러미. 진열장 열쇠에만 보라색 촛농이 묻어 있다.' },
    { id: 'wax', name: '카펫 위 촛농', icon: '🕯️', gx: 3.6, gy: 2.9,
      desc: '진열장 바로 앞 카펫에 보라색 촛농이 떨어져 있다.\n코를 대 보니… 은은한 라벤더 향이 난다.',
      note: '진열장 앞 카펫. 보라색, 라벤더 향 촛농.' },
    { id: 'piano', name: '음악실 피아노', icon: '🎹', gx: 10.3, gy: 5.8,
      desc: '응접실과 이어진 음악실의 그랜드 피아노.\n건반 덮개는 닫혀 있고, 그 위에 먼지가 고르게 내려앉아 있다.\n손가락 자국 하나 없다.\n\n오늘 밤 누군가 이 피아노를 쳤다면, 덮개를 열었어야 했을 텐데…',
      note: '건반 덮개 위에 먼지가 그대로. 손댄 흔적이 없다 → 오늘 밤 아무도 치지 않았다.' },
    { id: 'note', name: '소파 밑 쪽지', icon: '🧾', gx: 6.6, gy: 4.4,
      desc: '소파 밑에 찢어진 쪽지가 떨어져 있다.\n\n"…빈터 님 귀하\n 맡기신 담보의 연장은 불가합니다.\n 10월 15일까지 반드시 상환해 주십시오.\n — 런던 ○○ 전당포"',
      note: '"드 빈터 님 / 담보 연장 불가 / 10월 15일까지 상환" — 전당포 독촉장. 돈이 급했다?' },
    { id: 'vase', name: '꽃병', icon: '💐', gx: 8.2, gy: 1.4,
      desc: '진열장 근처 탁자 위의 커다란 꽃병.\n꽃이 한쪽으로 비뚤게 꽂혀 있고, 탁자와 바닥에 물이 조금 튀어 있다.\n누군가 급하게 꽃을 뺐다가 다시 꽂은 것 같다.',
      note: '꽃이 비뚤게 꽂혀 있고 물이 튀어 있다. 누가 급하게 손을 댔다.' },
];

const PLACES = [
    { id: 'case', label: '진열장 속 (원래 자리)' },
    { id: 'piano', label: '피아노 안' },
    { id: 'vase', label: '꽃병 속' },
    { id: 'room', label: '드 빈터 부인의 객실' },
    { id: 'garden', label: '정원 화분' },
    { id: 'keys', label: '열쇠걸이 뒤' },
];
const NEED = 8;   // 보고서를 쓰려면 최소 이만큼 조사

/* ── 추리 보고서 ── */
const pick = {};
let resetTimer = null;   // 오답 후 처음 단계로 되돌리는 타이머
function notes(E) { return E.state.rooms.normal.notes || {}; }
function solved(E) { return (E.state.rooms.normal.solved || []).includes('report'); }

function openReport(E) {
    if (solved(E)) { showEnding(E); return; }
    const n = Object.keys(notes(E)).length;
    if (n < NEED) {
        E.setMood('sad', 2000);
        E.say(`아직 조사가 부족해… 수첩 기록이 ${n}개야. 사람들과 방을 더 살펴보자.`, 3000);
        return;
    }
    pick.culprit = pick.evidence = pick.place = null;
    clearTimeout(resetTimer);
    step(E, 1);
    $('report').classList.add('active');
}

function step(E, k) {
    if (k > 1) clearTimeout(resetTimer);
    const body = $('report-body'), title = $('report-step');
    body.innerHTML = '';
    $('report-msg').textContent = ''; $('report-msg').className = 'feedback-msg';
    const add = (label, sub, on) => {
        const b = document.createElement('button'); b.className = 'choice';
        b.innerHTML = `<b>${label}</b>${sub ? `<small>${sub}</small>` : ''}`;
        b.onclick = on; body.appendChild(b);
    };
    if (k === 1) {
        title.textContent = '① 브로치를 훔친 범인은?';
        SUSPECTS.forEach(s => add(`${s.icon} ${s.name}`, s.role, () => { pick.culprit = s.id; step(E, 2); }));
    } else if (k === 2) {
        const who = SUSPECTS.find(s => s.id === pick.culprit);
        title.textContent = `② ${who.name}의 거짓말을 깨는 결정적 증거는?`;
        const got = notes(E);
        [...EVIDENCE, ...SUSPECTS.filter(s => s.id !== pick.culprit)].filter(o => got[o.id])
            .forEach(o => add(`${o.icon} ${o.name}${o.role ? '의 증언' : ''}`, '', () => { pick.evidence = o.id; step(E, 3); }));
    } else {
        title.textContent = '③ 브로치는 지금 어디에 있을까?';
        PLACES.forEach(p => add(p.label, '', () => { pick.place = p.id; judge(E); }));
    }
}

async function judge(E) {
    const C = window.BoriCrypto, A = window.NORMAL_ANSWER;
    const h = t => C.answerHash(A.key, C.normalize(t));
    const { culprit, evidence, place } = pick;          // 계산 도중 선택이 바뀌어도 안전하게 복사
    const msg = $('report-msg');
    msg.textContent = '🔍 보리가 추리를 정리하는 중…'; msg.className = 'feedback-msg';
    $('report-body').style.pointerEvents = 'none';
    const full = A.full.includes(await h(`${culprit}|${evidence}|${place}`));
    $('report-body').style.pointerEvents = '';
    if (!$('report').classList.contains('active')) return;   // 계산 중에 창을 닫음
    if (full) {
        E.emit('reportSolved');
        E.state.rooms.normal.solved = ['report']; E.saveState(); E.updateProgress();
        $('report').classList.remove('active');
        E.setMood('happy', 3000);
        E.say('찾았다! 꽃병 속에서 루비 브로치가 반짝이고 있어!', 3000);
        setTimeout(() => showEnding(E), 1600);
        return;
    }
    let line;
    if (A.evidence.includes(await h(`${culprit}|${evidence}`))) line = '범인도, 증거도 맞아. 그런데 브로치가 거기엔 없는 것 같아…';
    else if (A.culprit === await h(culprit)) line = '범인은 맞는 것 같은데… 그 증거로는 거짓말을 깰 수 없어.';
    else line = '잠깐… 이대로라면 엉뚱한 사람에게 누명을 씌울지도 몰라.';
    msg.textContent = `🤔 ${line}`; msg.className = 'feedback-msg error';
    E.emit('wrong', { report: true });
    const card = $('report-card'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    clearTimeout(resetTimer); resetTimer = setTimeout(() => step(E, 1), 2600);
}

function showEnding(E) {
    drawHero($('victory-canvas'), 'happy');
    $('victory-modal').classList.add('active');
}

/* ============================================================
   입체 모형: 가구·벽 장식·인물을 직접 그린다 (이모지 대신)
   ============================================================ */
// 등각 상자: 가운데 (cx, cy), 가로 w(gx 방향) × 세로 d(gy 방향), 바닥에서 z0 픽셀 띄워 높이 h 픽셀
function isoBox(c, A, cx, cy, w, d, z0, h, top, left, right) {
    const T = A.toScreen, U = A.up;
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2;
    const P = (x, y, z) => U(T(x, y), z);
    const poly = pts => { c.beginPath(); c.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(q => c.lineTo(q.x, q.y)); c.closePath(); };
    c.fillStyle = left;  poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z0 + h), P(x0, y1, z0 + h)]); c.fill();
    c.fillStyle = right; poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z0 + h), P(x1, y0, z0 + h)]); c.fill();
    c.fillStyle = top;   poly([P(x0, y0, z0 + h), P(x1, y0, z0 + h), P(x1, y1, z0 + h), P(x0, y1, z0 + h)]); c.fill();
    return { P, x0, x1, y0, y1 };
}
// 벽에 붙여 그리기: 벽 기울기에 맞춰 좌표계를 기울인다 (원점 = 벽 아래 왼쪽 끝)
function onWall(c, A, wall, gc, half, fn) {
    const o = wall === 'right' ? A.toScreen(gc - half, 0) : A.toScreen(0, gc + half);
    c.save(); c.translate(o.x, o.y); c.transform(1, wall === 'right' ? 0.5 : -0.5, 0, 1, 0, 0);
    fn(half * A.tileWidth); c.restore();
}

const LOOK = {
    /* ── 사람 ── */
    danvers: { size: [0.5, 0.4], markH: 3.6, style: { skin: '#f2dcc8', hair: '#2a2420', hairStyle: 'bun', top: '#1a1a20', bottom: '#14141a', dress: true, collar: '#e8e8e8', face: 'stern', hold: 'keys', tall: 1.14, seed: 1 } },
    martha:  { size: [0.55, 0.45], markH: 3.2, style: { skin: '#f6d8bc', hair: '#8a5a3a', hairStyle: 'short', top: '#8a6a9a', bottom: '#5a4a6a', dress: true, apron: true, hat: 'chef', face: 'smile', hold: 'ladle', wide: 1.18, seed: 2 } },
    benny:   { size: [0.45, 0.4], markH: 2.8, style: { skin: '#f4d2b0', hair: '#b8803a', hairStyle: 'cap', hat: 'cap', hatColor: '#5a6a3a', top: '#d8c8a0', bottom: '#4a6a8a', straps: '#4a6a8a', boots: '#3a2a1a', mud: true, face: 'neutral', tall: 0.84, seed: 3 } },
    dewinter:{ size: [0.5, 0.4], markH: 3.4, style: { skin: '#fbe6d6', hair: '#6a4a2a', hairStyle: 'long', top: '#c8d8e8', bottom: '#a8c0d8', dress: true, hat: 'wide', hatColor: '#efe2c4', ribbon: '#8a6ab0', face: 'nervous', hold: 'hanky', seed: 4 } },

    /* ── 벽시계 (오른쪽 벽) ── */
    clock: { gx: 4.75, gy: 0.35, size: [1.1, 0.5], solid: false, depth: -100,
        markAt: A => A.up(A.toScreen(4.75, 0), A.WH * 1.02),
        draw(c, p, A) {
            onWall(c, A, 'right', 4.75, 0.6, w => {
                const H = A.WH, cx = w;
                c.fillStyle = '#5a3418'; rr(c, cx - w * 0.42, -H * 0.9, w * 0.84, H * 0.62, 6); c.fill();      // 몸체
                c.fillStyle = '#3a2010'; rr(c, cx - w * 0.3, -H * 0.5, w * 0.6, H * 0.2, 4); c.fill();          // 진자 창
                c.fillStyle = '#c9a23a'; c.beginPath(); c.arc(cx, -H * 0.36, w * 0.08, 0, Math.PI * 2); c.fill(); // 멈춘 진자
                c.fillStyle = '#f4ead2'; c.beginPath(); c.arc(cx, -H * 0.72, w * 0.3, 0, Math.PI * 2); c.fill(); // 문자판
                c.strokeStyle = '#c9a23a'; c.lineWidth = 2.5; c.stroke();
                c.fillStyle = '#3a2418';
                for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(cx + Math.sin(a) * w * 0.25 - 0.8, -H * 0.72 - Math.cos(a) * w * 0.25 - 0.8, 1.6, 1.6); }
                const hand = (ang, len, wd) => { c.strokeStyle = '#2a1a10'; c.lineWidth = wd; c.beginPath(); c.moveTo(cx, -H * 0.72); c.lineTo(cx + Math.sin(ang) * len, -H * 0.72 - Math.cos(ang) * len); c.stroke(); };
                hand((9 + 40 / 60) / 12 * Math.PI * 2, w * 0.15, 2.2);        // 시침 9:40
                hand(40 / 60 * Math.PI * 2, w * 0.24, 1.4);                    // 분침
                c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1;       // 깨진 유리
                c.beginPath(); c.moveTo(cx + w * 0.05, -H * 0.72); c.lineTo(cx + w * 0.18, -H * 0.8); c.lineTo(cx + w * 0.22, -H * 0.68);
                c.moveTo(cx + w * 0.05, -H * 0.72); c.lineTo(cx - w * 0.1, -H * 0.62); c.stroke();
            });
            c.fillStyle = 'rgba(220,235,255,0.7)';   // 바닥 유리 조각
            [[4.3, 0.9], [4.7, 1.1], [4.9, 0.85], [4.5, 1.25]].forEach(([x, y], i) => {
                const q = A.toScreen(x, y); c.beginPath(); c.moveTo(q.x, q.y - 2); c.lineTo(q.x + 3 + i, q.y); c.lineTo(q.x - 1, q.y + 2); c.closePath(); c.fill();
            });
        } },

    /* ── 진열장 (조사 불가 장식) ── */
    cabinet: { deco: true, gx: 2.8, gy: 0.45, size: [2.0, 0.7],
        draw(c, p, A) {
            const th = A.tileHeight;
            const b = isoBox(c, A, 2.8, 0.45, 2.0, 0.7, 0, th * 0.5, '#4a2c16', '#3a2010', '#2a1608');           // 받침
            const g = isoBox(c, A, 2.8, 0.45, 2.0, 0.7, th * 0.5, th * 2.4, 'rgba(200,225,240,0.25)', 'rgba(170,210,235,0.22)', 'rgba(150,190,220,0.2)');
            const m = A.up(A.toScreen(2.8, 0.45), th * 0.6);                                                       // 빈 벨벳 받침
            c.fillStyle = '#7a1020'; c.beginPath(); c.ellipse(m.x, m.y, th * 0.6, th * 0.25, 0, 0, Math.PI * 2); c.fill();
            c.strokeStyle = '#c9a23a'; c.lineWidth = 2;
            c.beginPath(); [[g.x0, g.y1], [g.x1, g.y1], [g.x1, g.y0]].forEach(([x, y], i) => { const q = g.P(x, y, th * 2.9); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); }); c.stroke();
            [[g.x0, g.y1], [g.x1, g.y1], [g.x1, g.y0]].forEach(([x, y]) => { const a = g.P(x, y, th * 0.5), b2 = g.P(x, y, th * 2.9); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b2.x, b2.y); c.stroke(); });
        } },

    /* ── 꽃병과 탁자 ── */
    vase: { gx: 8.2, gy: 1.3, size: [0.8, 0.8], markH: 3.6,
        draw(c, p, A) {
            const th = A.tileHeight, tw = A.tileWidth;
            const pud = A.toScreen(8.7, 1.9); c.fillStyle = 'rgba(160,200,230,0.35)'; c.beginPath(); c.ellipse(pud.x, pud.y, tw * 0.3, th * 0.18, 0.2, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#3a2010'; c.fillRect(p.x - 3, p.y - th * 1.1, 6, th * 1.1);                         // 탁자 다리
            c.fillStyle = '#6a3e1e'; c.beginPath(); c.ellipse(p.x, p.y - th * 1.1, tw * 0.36, th * 0.36, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#4a2a12'; c.beginPath(); c.ellipse(p.x, p.y - th * 1.05, tw * 0.36, th * 0.36, 0, 0, Math.PI); c.fill();
            const vy = p.y - th * 1.15;                                                                           // 꽃병
            c.fillStyle = '#2a5a8a'; c.beginPath(); c.moveTo(p.x - 7, vy); c.quadraticCurveTo(p.x - 13, vy - 16, p.x - 5, vy - 26); c.lineTo(p.x + 5, vy - 26);
            c.quadraticCurveTo(p.x + 13, vy - 16, p.x + 7, vy); c.closePath(); c.fill();
            c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(p.x - 6, vy - 20, 2, 10);
            c.strokeStyle = '#3a7a3a'; c.lineWidth = 1.5;                                                          // 비뚤어진 꽃
            [[-14, -50], [-4, -54], [10, -44], [16, -38]].forEach(([fx, fy]) => { c.beginPath(); c.moveTo(p.x, vy - 25); c.lineTo(p.x + fx, vy + fy + 12); c.stroke(); });
            [['#e85a7a', -14, -38], ['#f6c84a', -4, -42], ['#e85a7a', 10, -32], ['#ffffff', 16, -26]].forEach(([col, fx, fy]) => {
                c.fillStyle = col; c.beginPath(); c.arc(p.x + fx, vy + fy, 4, 0, Math.PI * 2); c.fill();
            });
        } },

    /* ── 열쇠걸이 (왼쪽 벽) ── */
    keys: { gx: 0.4, gy: 3.2, size: [0.4, 0.9], solid: false, depth: -100,
        markAt: A => A.up(A.toScreen(0, 3.2), A.WH * 0.9),
        draw(c, p, A) {
            onWall(c, A, 'left', 3.2, 0.45, w => {
                const H = A.WH;
                c.fillStyle = '#6a3e1e'; rr(c, w * 0.15, -H * 0.66, w * 1.7, H * 0.08, 3); c.fill();
                [0.45, 1.0, 1.55].forEach((t, i) => {
                    const x = w * t; c.fillStyle = '#c9a23a'; c.fillRect(x - 1, -H * 0.6, 2, 6);
                    if (i === 1) {   // 단버스 부인의 열쇠꾸러미
                        c.strokeStyle = '#c9a23a'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, -H * 0.6 + 10, 5, 0, Math.PI * 2); c.stroke();
                        [-4, 0, 4].forEach((k, j) => { c.fillStyle = j === 2 ? '#8a5ab0' : '#c9a23a'; c.fillRect(x + k - 1, -H * 0.6 + 14, 2, 10); c.fillRect(x + k - 2, -H * 0.6 + 22, 4, 2); });
                    }
                });
            });
        } },

    /* ── 바닥 자국: 진흙 발자국 / 촛농 ── */
    mud: { gx: 9.2, gy: 2.5, reach: 1.0, solid: false, depth: -50, markH: 1.4,   // 바닥 자국은 점 거리로 (다른 물건을 가리지 않게)
        draw(c, p, A) {
            c.fillStyle = 'rgba(90,60,30,0.75)';
            [[10.2, 1.4], [9.9, 1.9], [9.5, 2.0], [9.2, 2.6], [8.8, 2.7], [8.5, 3.2]].forEach(([x, y], i) => {
                const q = A.toScreen(x, y);
                c.beginPath(); c.ellipse(q.x, q.y, 4, 2.4, i % 2 ? 0.5 : -0.2, 0, Math.PI * 2); c.fill();
                c.beginPath(); c.ellipse(q.x + 4, q.y - 3, 1.8, 1.4, 0, 0, Math.PI * 2); c.fill();
            });
            c.strokeStyle = 'rgba(200,170,120,0.5)'; c.lineWidth = 0.6;   // 마른 갈라짐
            [[9.9, 1.9], [9.2, 2.6]].forEach(([x, y]) => { const q = A.toScreen(x, y); c.beginPath(); c.moveTo(q.x - 3, q.y); c.lineTo(q.x + 2, q.y - 1); c.lineTo(q.x + 3, q.y + 1); c.stroke(); });
        } },
    wax: { gx: 3.4, gy: 1.4, reach: 1.0, solid: false, depth: -50, markH: 1.2,
        draw(c, p, A) {
            c.fillStyle = 'rgba(150,90,190,0.85)';
            [[0, 0, 4], [7, 3, 2.6], [-6, 4, 2], [3, -4, 1.6]].forEach(([dx, dy, r]) => { c.beginPath(); c.ellipse(p.x + dx, p.y + dy, r * 1.4, r, 0, 0, Math.PI * 2); c.fill(); });
        } },

    /* ── 소파 (밑에 쪽지) ── */
    note: { gx: 6.6, gy: 4.3, size: [1.8, 0.8], markH: 2.4,
        draw(c, p, A) {
            const th = A.tileHeight;
            const q = A.toScreen(6.2, 4.85);   // 소파 밑으로 삐져나온 쪽지
            c.fillStyle = '#f2e8d0'; c.save(); c.translate(q.x, q.y); c.rotate(0.3); c.fillRect(-6, -3, 12, 7); c.restore();
            isoBox(c, A, 6.6, 4.3, 1.8, 0.8, 0, th * 0.55, '#7a2030', '#5a1622', '#4a121c');                    // 좌석
            isoBox(c, A, 6.6, 3.98, 1.8, 0.16, th * 0.55, th * 0.8, '#8a2838', '#6a1c28', '#5a1622');           // 등받이
            isoBox(c, A, 5.78, 4.3, 0.16, 0.8, th * 0.55, th * 0.35, '#8a2838', '#6a1c28', '#5a1622');          // 팔걸이
            isoBox(c, A, 7.42, 4.3, 0.16, 0.8, th * 0.55, th * 0.35, '#8a2838', '#6a1c28', '#5a1622');
            c.fillStyle = 'rgba(255,255,255,0.12)';
            [6.15, 7.05].forEach(x => { const a = A.up(A.toScreen(x, 4.35), th * 0.56); c.beginPath(); c.ellipse(a.x, a.y, th * 0.7, th * 0.3, 0, 0, Math.PI * 2); c.fill(); });
        } },

    /* ── 그랜드 피아노 (음악실 쪽) ── */
    piano: { gx: 10.0, gy: 6.0, size: [1.4, 2.0], markH: 3.2,
        draw(c, p, A) {
            const th = A.tileHeight;
            [[9.45, 5.15], [10.55, 5.15], [9.45, 6.85], [10.55, 6.85]].forEach(([x, y]) => isoBox(c, A, x, y, 0.12, 0.12, 0, th * 0.75, '#1a1a1a', '#0e0e0e', '#141414'));
            const b = isoBox(c, A, 10.0, 6.0, 1.4, 2.0, th * 0.75, th * 0.55, '#202024', '#121214', '#18181c');   // 본체 (닫힌 뚜껑)
            const k0 = b.P(b.x0, b.y1, th * 0.9), k1 = b.P(b.x1, b.y1, th * 0.9);                                  // 닫힌 건반 덮개
            c.fillStyle = '#2a2a30'; c.beginPath(); c.moveTo(k0.x, k0.y); c.lineTo(k1.x, k1.y); c.lineTo(k1.x, k1.y - 5); c.lineTo(k0.x, k0.y - 5); c.closePath(); c.fill();
            c.fillStyle = 'rgba(200,200,200,0.35)';                                                                 // 먼지
            for (let i = 0; i < 40; i++) { const q = b.P(9.35 + (i * 37 % 13) / 10, 5.05 + (i * 53 % 19) / 10, th * 1.3); c.fillRect(q.x, q.y, 1.2, 1.2); }
            const s0 = b.P(9.6, 6.95, th * 1.3);                                                                     // 악보대
            c.fillStyle = '#18181c'; c.fillRect(s0.x - 12, s0.y - 14, 24, 12);
            c.fillStyle = '#efe6d0'; c.fillRect(s0.x - 9, s0.y - 12, 18, 8);
        } },

    /* ── 추리 보고서 책상 ── */
    report: { gx: 6.4, gy: 6.9, size: [1.0, 0.6], markH: 2.4,
        draw(c, p, A) {
            const th = A.tileHeight;
            isoBox(c, A, 6.4, 6.9, 1.0, 0.6, 0, th * 0.9, '#7a4a24', '#5a3418', '#4a2a12');
            const top = A.up(A.toScreen(6.35, 6.9), th * 0.92);
            c.fillStyle = '#f6eed8'; c.save(); c.translate(top.x, top.y); c.rotate(-0.15); c.fillRect(-10, -6, 18, 11); c.restore();
            c.strokeStyle = '#3a2418'; c.lineWidth = 0.7; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(top.x - 7, top.y - 3 + i * 3); c.lineTo(top.x + 4, top.y - 4 + i * 3); c.stroke(); }
            c.strokeStyle = '#f2f2f2'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(top.x + 8, top.y - 2); c.lineTo(top.x + 16, top.y - 16); c.stroke();   // 깃펜
            const lamp = A.up(A.toScreen(6.75, 6.75), th * 0.92);
            c.fillStyle = '#c9a23a'; c.fillRect(lamp.x - 1, lamp.y - 12, 2, 12);
            c.fillStyle = 'rgba(255,220,140,0.9)'; c.beginPath(); c.arc(lamp.x, lamp.y - 14, 4, 0, Math.PI * 2); c.fill();
        } },

    /* ── 샹들리에 (맨 위에 그림) ── */
    chandelier: { deco: true, gx: 6.5, gy: 6.5, depth: 999, solid: false,
        draw(c, p, A) {
            const sw = Math.sin(A.now * 0.0012) * 3;
            const top = A.up(A.toScreen(6.5, 6.5), A.WH * 1.25), y = top.y + A.WH * 0.35;
            c.strokeStyle = '#8a7030'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(top.x, y - 46); c.lineTo(top.x + sw, y); c.stroke();
            c.fillStyle = '#c9a23a'; c.beginPath(); c.ellipse(top.x + sw, y, 26, 7, 0, 0, Math.PI * 2); c.fill();
            for (let i = 0; i < 6; i++) {
                const a = i / 6 * Math.PI * 2, x = top.x + sw + Math.cos(a) * 24, yy = y + Math.sin(a) * 6;
                c.fillStyle = '#f6eed8'; c.fillRect(x - 1.5, yy - 8, 3, 8);
                c.fillStyle = `rgba(255,${200 + (i * 13) % 40},110,0.95)`; c.beginPath(); c.ellipse(x, yy - 11, 2, 3.2, 0, 0, Math.PI * 2); c.fill();
            }
        } },
};

// 인물: 보리 쪽으로 몸을 돌리고, 머리 위에 이름표
SUSPECTS.forEach(sp => {
    const L = LOOK[sp.id];
    L.draw = (c, p, A) => {
        const me = A.toScreen(A.player.gx, A.player.gy);
        drawNPC(c, p.x, p.y, A.s * 1.02, L.style, { t: A.now + sp.gx * 400, flip: me.x < p.x });
        const ny = p.y - L.markH * A.tileHeight + 10;
        c.save(); c.shadowBlur = 0;
        c.font = `700 ${Math.max(10, A.tileWidth * 0.16)}px "Noto Sans KR", sans-serif`; c.textAlign = 'center';
        const tw = c.measureText(sp.name).width + 12;
        c.fillStyle = 'rgba(20,12,8,0.7)'; rr(c, p.x - tw / 2, ny - 12, tw, 17, 8); c.fill();
        c.fillStyle = '#f6e8c8'; c.fillText(sp.name, p.x, ny + 1);
        c.restore();
    };
});

window.ROOM = {
    id: 'normal', path: 'normal', root: '../', group: 'normal',
    title: '🕵️ NORMAL · 맨덜린 저택',
    spawn: { gx: 6, gy: 8.2, faceBack: true },
    introLine: '마님의 루비 브로치가 사라졌대. 내 첫 의뢰야… 침착하게 하나씩 조사하자!',
    caseBook: true,
    progress: st => {
        const r = st.rooms.normal || {};
        if ((r.solved || []).includes('report')) return { done: 1, all: 1, label: '사건 해결 ' };
        return { done: Object.keys(r.notes || {}).length, all: SUSPECTS.length + EVIDENCE.length, label: '수첩 ' };
    },

    theme: {
        wallRight: ['#3a2a2e', '#2a1c20'], wallLeft: ['#1c1214', '#30222a'],
        wainRight: '#3a2418', wainLeft: '#2a1810', trim: '#b8903a', molding: '#c8a04a',
        stripe: 'rgba(255,210,150,0.05)', floor: [72, 46, 30], darkness: 0.5, vignette: 0.55,
    },
    lights: [
        { gx: 6.5, gy: 6.5, lift: 1.4, radius: 3.2, strength: 0.75, flicker: true, glow: 'rgba(255,200,120,0.2)', glowRadius: 2.6 },   // 샹들리에
        { wallY: 9.5, lift: 0.5, radius: 2, strength: 0.5, flicker: true, glow: 'rgba(255,130,50,0.16)', glowRadius: 1.4 },          // 벽난로
    ],

    drawDecor(ctx, g) {
        const { toScreen, poly, up, lerpP, WH } = g;
        // 오른쪽 벽: 초상화 액자
        const p0 = toScreen(5.9, 0), p1 = toScreen(7.4, 0);
        ctx.fillStyle = '#b8903a'; poly([up(p0, WH * 0.45), up(p1, WH * 0.45), up(p1, WH * 0.9), up(p0, WH * 0.9)]); ctx.fill();
        ctx.fillStyle = '#2a2030'; const q0 = lerpP(p0, p1, 0.1), q1 = lerpP(p0, p1, 0.9);
        poly([up(q0, WH * 0.49), up(q1, WH * 0.49), up(q1, WH * 0.86), up(q0, WH * 0.86)]); ctx.fill();
        // 오른쪽 벽: 유리 테라스 문
        g.door({ wall: 'right', gc: 10.4, half: 0.8, panel: '#2a3a4a', panelDark: '#5a6a7a', frame: '#e8e0d0' });
        // 왼쪽 벽: 벽난로
        const f = toScreen(0, 9.5);
        ctx.fillStyle = '#5a4a40'; ctx.fillRect(f.x - 26, f.y - WH * 0.45, 52, WH * 0.45);
        ctx.fillStyle = '#120806'; ctx.fillRect(f.x - 16, f.y - WH * 0.3, 32, WH * 0.3);
        ctx.fillStyle = '#ff8a3a'; ctx.beginPath(); ctx.ellipse(f.x, f.y - 8, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
        // 왼쪽 벽: 하얀 방으로 나가는 문
        g.door({ wall: 'left', gc: 6, half: 0.8, panel: '#5a3a24', panelDark: '#3a2414', frame: '#b8903a', label: '하얀 방', ink: '#6a4a1a' });
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, poly } = g;
        const r = [toScreen(3, 3.6), toScreen(9.6, 3.6), toScreen(9.6, 9), toScreen(3, 9)];
        ctx.fillStyle = 'rgba(110,30,40,0.55)'; poly(r); ctx.fill();
        ctx.strokeStyle = 'rgba(200,160,74,0.7)'; ctx.lineWidth = 2; poly(r); ctx.stroke();
    },

    puzzles: [
        ...SUSPECTS.map(sp => ({ ...sp, ...LOOK[sp.id], type: 'read', promptVerb: '에게 말 걸기' })),
        ...EVIDENCE.map(e => ({ ...e, ...(LOOK[e.id] || {}), type: 'read', solid: e.hidden ? false : (LOOK[e.id] || {}).solid, promptVerb: ' 조사하기' })),
        { id: 'cabinet', type: 'deco', ...LOOK.cabinet },
        { id: 'chandelier', type: 'deco', ...LOOK.chandelier },
        { id: 'report', type: 'talk', name: '추리 보고서', icon: '📝', ...LOOK.report, promptVerb: ' 쓰기',
          onInteract: openReport },
        { id: 'exit-hall', type: 'talk', hidden: true, solid: false, icon: '🚪', name: '하얀 방', promptVerb: '으로 돌아가기',
          gx: 1.0, gy: 6, onInteract: E => { E.setLeaving(true); E.setSpawn('hall', HALL_NORMAL_FRONT); E.say('하얀 방으로 돌아가자.', 1200); setTimeout(() => E.goTo('hall'), 600); } },
    ],
};

// 보고서 창 닫기
window.addEventListener('load', () => {
    $('report-close').onclick = () => { clearTimeout(resetTimer); $('report').classList.remove('active'); };
    $('ending-close').onclick = () => $('victory-modal').classList.remove('active');
});
})();
