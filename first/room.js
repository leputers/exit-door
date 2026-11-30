/* ============================================================
   첫 번째 방: 봉인된 서재
   - 이 파일에는 "이 방만의 것"만 둔다 (퍼즐, 소품 배치, 조명, 다음 방)
   - 엔진(common/js/engine.js)이 window.ROOM 을 읽어서 방을 만든다
   ============================================================ */
const DOOR_GC = 5.1;   // 대문 위치 (왼쪽 벽, 책장 6.2~10.2 바로 옆)

window.ROOM = {
    id: 'first',
    title: '🕯️ 옛날 저택 · 봉인된 서재',
    spawn: { gx: 5.5, gy: 6.5 },
    introLine: '문이 잠겼어?! …침착하자. 랜턴으로 하나씩 조사해 보자!',
    introMood: 'sad',

    // 마지막 문을 열면 이동할 방 (null 이면 탈출 성공 화면)
    next: 'hall',

    theme: {
        wallRight: ['#2c2036', '#1d1526'],
        wallLeft: ['#150f1c', '#241a2e'],
        wainRight: '#3a2618',
        wainLeft: '#2a1a10',
        trim: '#8a6a2a',
        molding: '#a07d32',
        floor: [66, 44, 28],          // 마루 기본 RGB
        darkness: 0.68,               // 어둠 농도 (0~1)
    },

    // 고정 광원 (플레이어 랜턴은 엔진이 자동 처리)
    lights: [
        { gx: 9.6, gy: 0.9, lift: 1, radius: 2.6, strength: 0.85, flicker: true, glow: 'rgba(255,110,40,0.24)', glowRadius: 2 }, // 벽난로
        { wallX: 6, lift: 0.5, radius: 2.2, strength: 0.55, glow: 'rgba(110,150,255,0.08)', glowRadius: 1.6 },                       // 창문 달빛
    ],

    // 벽 장식 — 방에 들어갈 때 한 번만 그려서 캐시됨
    drawDecor(ctx, g) {
        const { toScreen, poly, up, lerpP, WH, tileWidth, tileHeight } = g;

        // 창문 (오른쪽 벽)
        const winAt = (a0, a1) => {
            const p0 = toScreen(a0, 0), p1 = toScreen(a1, 0);
            const b = WH * 0.48, t = WH * 0.9;
            ctx.fillStyle = '#3d2a17'; poly([up(p0, b - 4), up(p1, b - 4), up(p1, t + 4), up(p0, t + 4)]); ctx.fill();
            const wg = ctx.createLinearGradient(0, p0.y - t, 0, p0.y - b);
            wg.addColorStop(0, '#2b4a78'); wg.addColorStop(1, '#152540');
            ctx.fillStyle = wg; poly([up(p0, b), up(p1, b), up(p1, t), up(p0, t)]); ctx.fill();
            const m = lerpP(p0, p1, 0.5);
            ctx.strokeStyle = '#3d2a17'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(m.x, m.y - b); ctx.lineTo(m.x, m.y - t); ctx.stroke();
            const hm = (b + t) / 2;
            ctx.beginPath(); ctx.moveTo(p0.x, p0.y - hm); ctx.lineTo(p1.x, p1.y - hm); ctx.stroke();
            return { m, b, t };
        };
        const w1 = winAt(5, 7);
        ctx.fillStyle = 'rgba(240,235,200,0.9)';
        ctx.beginPath(); ctx.arc(w1.m.x + tileWidth * 0.32, w1.m.y - w1.t + tileHeight * 0.75, tileWidth * 0.13, 0, Math.PI * 2); ctx.fill();

        // 책장 (왼쪽 벽)
        const p0 = toScreen(0, 6.2), p1 = toScreen(0, 10.2);
        const top = WH * 0.92;
        ctx.fillStyle = '#2f1d10'; poly([p0, p1, up(p1, top), up(p0, top)]); ctx.fill();
        const hue = ['#7a2f2f', '#2f5a4a', '#5a4a2a', '#3a3a6a', '#6a4a2a', '#4a2a4a'];
        for (let r = 0; r < 4; r++) {
            const y0 = 6 + r * (top - 8) / 4, y1 = y0 + (top - 8) / 4 - 4;
            const n = 20;
            for (let k = 0; k < n; k++) {
                if ((k * 7 + r * 3) % 9 === 0) continue;
                const a = lerpP(p0, p1, (k + 0.1) / n), b = lerpP(p0, p1, (k + 0.85) / n);
                const hh = (y1 - y0) * (0.7 + ((k * 13 + r * 5) % 4) * 0.08);
                ctx.fillStyle = hue[(k + r * 2) % hue.length];
                poly([up(a, y0), up(b, y0), up(b, y0 + hh), up(a, y0 + hh)]); ctx.fill();
            }
            ctx.strokeStyle = '#4a2e18'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(p0.x, p0.y - y0 + 1); ctx.lineTo(p1.x, p1.y - y0 + 1); ctx.stroke();
        }
        ctx.strokeStyle = '#5a3820'; ctx.lineWidth = 2; poly([p0, p1, up(p1, top), up(p0, top)]); ctx.stroke();

        // 대문 (왼쪽 벽, 책장 옆) — 진행 상태에 따라 모습이 바뀜
        const opened = g.solved('door');
        const unlocked = g.solvedCount() >= g.total - 1;
        g.door({
            wall: 'left', gc: DOOR_GC, half: 0.8, height: 0.66,
            panel: '#5a3520', panelDark: '#3a2010', frame: '#a07d32',
            chains: !unlocked && !opened, opened,
        });

        // 액자 (오른쪽 벽)
        const f0 = toScreen(1.8, 0), f1 = toScreen(3.4, 0);
        ctx.fillStyle = '#a07d32'; poly([up(f0, WH * 0.5), up(f1, WH * 0.5), up(f1, WH * 0.86), up(f0, WH * 0.86)]); ctx.fill();
        ctx.fillStyle = '#3a4a3a';
        const fi0 = lerpP(f0, f1, 0.1), fi1 = lerpP(f0, f1, 0.9);
        poly([up(fi0, WH * 0.54), up(fi1, WH * 0.54), up(fi1, WH * 0.82), up(fi0, WH * 0.82)]); ctx.fill();
    },

    // 바닥 장식 (카펫) — 캐시됨
    drawFloorDecor(ctx, g) {
        const { toScreen, poly, tileWidth, tileHeight } = g;
        const r = [toScreen(3, 3.5), toScreen(8.5, 3.5), toScreen(8.5, 8.5), toScreen(3, 8.5)];
        ctx.fillStyle = '#5c1d24'; poly(r); ctx.fill();
        ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 2; poly(r); ctx.stroke();
        const ri = [toScreen(3.5, 4), toScreen(8, 4), toScreen(8, 8), toScreen(3.5, 8)];
        ctx.strokeStyle = 'rgba(200,162,74,0.55)'; ctx.lineWidth = 1; poly(ri); ctx.stroke();
        const cc = toScreen(5.75, 6);
        ctx.fillStyle = 'rgba(200,162,74,0.25)';
        ctx.beginPath(); ctx.ellipse(cc.x, cc.y, tileWidth * 1.1, tileHeight * 1.1, 0, 0, Math.PI * 2); ctx.fill();
    },

    puzzles: [
        { id: 'clock', name: '괘종 시계', icon: '🕰️', gx: 1.5, gy: 1.5,
          line: '째깍째깍… 바늘 각도가 단서 같아.',
          desc: `고풍스러운 괘종시계가 서 있습니다.\n\n시계 바늘이 5시 15분을 가리킬 때,\n두 바늘 사이의 작은 각도는 몇 도(°)일까요?\n(소수점 첫째 자리까지)`,
          answer: ['67.5', '67.5도'] },
        { id: 'bookshelf', name: '고서적 책장', icon: '📚', gx: 4.5, gy: 1.2,
          line: '책등에 알파벳이 띄엄띄엄 적혀 있어.',
          desc: `양장본 책등에 알파벳이 새겨져 있습니다.\n\nC - F - J - O - ?`,
          answer: ['U'] },
        { id: 'desk', name: '주인의 책상', icon: '📜', gx: 8, gy: 1.5,
          line: '서류에 숫자가 빼곡해. 규칙이 있을 거야.',
          desc: `책상 위 서류에 적힌 규칙을 파악하세요.\n\n2 ➔ 6\n3 ➔ 12\n4 ➔ 20\n5 ➔ 30\n6 ➔ ?`,
          answer: ['42'] },
        { id: 'fireplace', name: '벽난로', icon: '🔥', gx: 10.2, gy: 3.5,
          line: '불꽃 사이로 글자가 일렁여!',
          desc: `벽난로 돌에 네 단어가 새겨져 있습니다.\n첫 글자를 조합하세요.\n\nFIRE - EARTH - AIR - RUNES`,
          answer: ['FEAR'] },
        { id: 'portrait', name: '초상화', icon: '🖼️', gx: 10.2, gy: 6.5,
          line: '초상화 속 두 사람이 날 보는 것 같아…',
          desc: `초상화 아래 쪽지:\n\n"나는 월·화·수요일에만 거짓말을 한다.\n친구는 목·금·토요일에만 거짓말을 한다.\n오늘 우리 둘 다 '어제 나는 거짓말을 했다'고 말했다."\n\n오늘은 무슨 요일일까요?`,
          answer: ['목요일', '목'] },
        { id: 'piano', name: '그랜드 피아노', icon: '🎹', gx: 9.5, gy: 9.5,
          line: '건반 네 개에만 먼지가 없어.',
          desc: `도-미-솔-시 건반만 반질반질합니다.\n네 음의 영문 음이름을 순서대로 이어 쓰세요.`,
          answer: ['CEGB'] },
        { id: 'globe', name: '지구본', icon: '🌐', gx: 6.5, gy: 10.2,
          line: '지구본 꼭대기가 유난히 닳았네.',
          desc: `메모: "남쪽으로 1km, 동쪽으로 1km,\n북쪽으로 1km를 걸었더니 제자리였다."\n\n이곳은 어디일까요?`,
          answer: ['북극', '북극점'] },
        { id: 'armor', name: '기사 갑옷', icon: '🛡️', gx: 3.5, gy: 10.2,
          line: '방패에 뒤섞인 글자가 새겨져 있어.',
          desc: `방패 문구: SILENT\n\n글자를 재배열해 '듣다'라는 뜻의\n영단어를 만드세요.`,
          answer: ['LISTEN'] },
        { id: 'safe', name: '벽면 금고', icon: '🔒', gx: 1.3, gy: 8,
          line: '과일 그림이 그려진 금고다.',
          desc: `금고 다이얼 옆 계산식:\n\n🍎 + 🍎 + 🍎 = 30\n🍎 + 🍌 + 🍌 = 18\n🍌 - 🥥 = 2\n🥥 + 🍎 + 🍌 = ?`,
          answer: ['16'] },
        // 10번째 문: 왼쪽 벽, 책장 바로 옆에 그려진 진짜 문 (drawDecor 참고)
        { id: 'door', name: '봉인된 대문', icon: '🚪', gx: 1.0, gy: DOOR_GC, isDoor: true,
          hidden: true, solid: false, wallBadge: 'left',
          line: '이 문이 출구야. 아직은 꿈쩍도 안 해.',
          lockedDesc: `육중한 문에 아홉 개의 자물쇠가 걸려 있습니다.\n방 안의 다른 장치를 모두 풀어야 열 수 있을 것 같습니다.`,
          desc: `자물쇠가 모두 풀렸습니다!\n문 위에 마지막 글귀가 떠오릅니다.\n\n"이 방에서 네가 바라는 단 하나를\n두 글자로 외쳐라."`,
          answer: ['탈출'] },
    ],
};

/* ============================================================
   소품 모형 (common/js/props.js) — 이모지 대신 직접 그린 가구
   ============================================================ */
(function () {
const K = window.Props;
const wood = '#6a3e1e';
const LOOK = {
    /* 괘종시계 — 5시 15분, 진자가 흔들림 */
    clock: { gx: 1.5, gy: 0.9, size: [0.6, 0.5], markH: 3.4, draw(c, p, A) {
        const th = A.tileHeight;
        const b = K.box(c, A, 1.5, 0.9, 0.55, 0.4, 0, th * 3.0, '#5a3418', '#4a2a12', '#3a200c');
        const f = b.P(1.5, b.y1, th * 2.45);
        K.clockFace(c, f.x, f.y, A.tileWidth * 0.16, 5, 15);
        const w = b.P(1.5, b.y1, th * 1.3), sw = Math.sin(A.now * 0.004) * 0.35;
        c.fillStyle = '#2a1608'; K.rrect(c, w.x - 9, w.y - th * 0.7, 18, th * 1.1, 3); c.fill();
        c.save(); c.translate(w.x, w.y - th * 0.65); c.rotate(sw);
        c.strokeStyle = '#c9a23a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, th * 0.75); c.stroke();
        c.fillStyle = '#c9a23a'; c.beginPath(); c.arc(0, th * 0.78, 4, 0, Math.PI * 2); c.fill(); c.restore();
        const top = b.P(1.5, b.y1, th * 3.0); c.fillStyle = '#c9a23a'; c.beginPath(); c.arc(top.x, top.y - 2, 4, Math.PI, 0); c.fill();
    } },
    /* 고서적 책장 — 오른쪽 벽에 붙은 책장, 책등의 알파벳 */
    bookshelf: { gx: 4.3, gy: 0.4, size: [1.6, 0.5], markH: 3.4, draw(c, p, A) {
        const cols = ['#7a2f2f', '#2f5a4a', '#5a4a2a', '#3a3a6a', '#6a4a2a', '#4a2a4a'];
        const L = ['C', 'F', 'J', 'O', '?'];
        K.shelf(c, A, 4.3, 0.4, 1.6, 0.45, 4, { h: 2.8, color: '#3a2210', fill(r, b, z, rowH) {
            for (let k = 0; k < 9; k++) {
                const x0 = 3.6 + k * 0.155, hh = rowH * (0.6 + ((k * 7 + r * 3) % 4) * 0.08);
                const a = b.P(x0, b.y1, z + 2), d = b.P(x0 + 0.12, b.y1, z + 2);
                c.fillStyle = cols[(k + r * 2) % cols.length];
                K.poly(c, [a, d, { x: d.x, y: d.y - hh }, { x: a.x, y: a.y - hh }]); c.fill();
                if (r === 2 && k >= 2 && k < 7) K.text(c, L[k - 2], (a.x + d.x) / 2, (a.y + d.y) / 2 - hh / 2, 7, '#f2e2b0', 'serif');
            }
        } });
    } },
    /* 주인의 책상 — 서류 더미와 램프, 깃펜 */
    desk: { gx: 7.6, gy: 1.6, size: [1.3, 0.7], markH: 2.8, draw(c, p, A) {
        const th = A.tileHeight;
        K.box(c, A, 7.15, 1.6, 0.35, 0.65, 0, th * 0.8, '#5a3418');
        K.box(c, A, 8.05, 1.6, 0.35, 0.65, 0, th * 0.8, '#5a3418');
        const t = K.box(c, A, 7.6, 1.6, 1.3, 0.7, th * 0.8, th * 0.14, '#7a4a24').top;
        [[7.4, 1.6, -0.1], [7.55, 1.7, 0.15]].forEach(([x, y, r]) => { const q = K.P(A, x, y, t); K.paper(c, q.x, q.y, r, 18, 12, 4); });
        const q = K.P(A, 7.45, 1.65, t + 1); K.text(c, '2→6 3→12', q.x, q.y, 4.5, '#3a2418', 'sans-serif');
        const l = K.P(A, 8.0, 1.4, t); c.fillStyle = '#c9a23a'; c.fillRect(l.x - 1, l.y - 16, 2, 16);
        c.fillStyle = '#2a6a3a'; c.beginPath(); c.moveTo(l.x - 9, l.y - 14); c.lineTo(l.x + 9, l.y - 14); c.lineTo(l.x + 5, l.y - 22); c.lineTo(l.x - 5, l.y - 22); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,220,140,0.35)'; c.beginPath(); c.ellipse(l.x, l.y - 4, 14, 5, 0, 0, Math.PI * 2); c.fill();
        const pen = K.P(A, 7.9, 1.85, t); c.strokeStyle = '#f2f2f2'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(pen.x, pen.y); c.lineTo(pen.x + 8, pen.y - 14); c.stroke();
    } },
    /* 벽난로 — 오른쪽 벽, 불꽃 일렁임, 돌에 새긴 네 단어 */
    fireplace: { gx: 9.6, gy: 0.45, size: [1.4, 0.6], markH: 3.0, draw(c, p, A) {
        const th = A.tileHeight;
        const b = K.box(c, A, 9.6, 0.4, 1.4, 0.5, 0, th * 2.0, '#6a5a50', '#5a4a40', '#4a3a32');
        const m = K.box(c, A, 9.6, 0.55, 1.6, 0.6, th * 2.0, th * 0.18, '#4a2a14');
        const a = b.P(9.15, b.y1, 0), d = b.P(10.05, b.y1, 0);
        c.fillStyle = '#120806'; K.poly(c, [a, d, { x: d.x, y: d.y - th * 1.2 }, { x: a.x, y: a.y - th * 1.2 }]); c.fill();
        const fx = (a.x + d.x) / 2, fy = (a.y + d.y) / 2 - 3;
        for (let i = 0; i < 5; i++) {
            const h = 14 + Math.sin(A.now * 0.012 + i * 1.7) * 5, x = fx - 12 + i * 6;
            c.fillStyle = i % 2 ? 'rgba(255,200,60,0.9)' : 'rgba(255,110,30,0.9)';
            c.beginPath(); c.moveTo(x - 4, fy); c.quadraticCurveTo(x - 3, fy - h * 0.6, x, fy - h); c.quadraticCurveTo(x + 3, fy - h * 0.6, x + 4, fy); c.closePath(); c.fill();
        }
        c.fillStyle = '#3a2010'; c.fillRect(fx - 14, fy - 2, 28, 4);
        ['FIRE', 'EARTH', 'AIR', 'RUNES'].forEach((w, i) => { const q = b.P(9.0 + i * 0.4, b.y1, th * 1.55); K.text(c, w, q.x, q.y, 5, '#d8c8a0', 'serif'); });
    } },
    /* 초상화 — 이젤 위 두 사람의 초상 */
    portrait: { gx: 10.2, gy: 6.4, size: [0.7, 0.5], markH: 3.4, draw(c, p, A) {
        const th = A.tileHeight;
        c.strokeStyle = '#5a3a1e'; c.lineWidth = 2.4;
        [[-14, 5], [14, 5], [0, -6]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(p.x + dx, p.y + dy); c.lineTo(p.x, p.y - th * 2.4); c.stroke(); });
        const y = p.y - th * 1.0;
        c.fillStyle = '#c9a23a'; c.fillRect(p.x - 24, y - 40, 48, 40);
        c.fillStyle = '#2a2a3a'; c.fillRect(p.x - 21, y - 37, 42, 34);
        [[-9, '#e8c8a8', '#4a2a1a'], [9, '#f2d8c0', '#8a6a3a']].forEach(([dx, skin, hair]) => {
            c.fillStyle = '#3a3a5a'; c.beginPath(); c.ellipse(p.x + dx, y - 6, 8, 9, 0, Math.PI, 0); c.fill();
            c.fillStyle = hair; c.beginPath(); c.arc(p.x + dx, y - 21, 6.5, 0, Math.PI * 2); c.fill();
            c.fillStyle = skin; c.beginPath(); c.arc(p.x + dx, y - 20, 5, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#1a1010'; c.fillRect(p.x + dx - 2.5, y - 21, 1.4, 1.4); c.fillRect(p.x + dx + 1.2, y - 21, 1.4, 1.4);
        });
    } },
    /* 그랜드 피아노 — 도·미·솔·시 건반만 반짝 */
    piano: { gx: 9.4, gy: 9.4, size: [1.4, 1.6], markH: 3.0, draw(c, p, A) {
        const th = A.tileHeight;
        [[8.85, 8.75], [9.95, 8.75], [8.85, 10.05], [9.95, 10.05]].forEach(([x, y]) => K.box(c, A, x, y, 0.1, 0.1, 0, th * 0.75, '#141414'));
        const b = K.box(c, A, 9.4, 9.4, 1.4, 1.6, th * 0.75, th * 0.5, '#1c1c20', '#101012', '#16161a');
        const lid = b.P(8.8, 8.7, th * 1.25), lid2 = b.P(10.0, 8.7, th * 1.25), lid3 = b.P(10.0, 9.6, th * 2.3);
        c.fillStyle = '#26262c'; K.poly(c, [lid, lid2, lid3]); c.fill();
        const k0 = b.P(b.x0 + 0.1, b.y1, th * 0.95), k1 = b.P(b.x1 - 0.1, b.y1, th * 0.95);
        c.fillStyle = '#f2ece0'; K.poly(c, [k0, k1, { x: k1.x, y: k1.y + 5 }, { x: k0.x, y: k0.y + 5 }]); c.fill();
        [0, 2, 4, 6].forEach(i => { const t = (i + 0.5) / 14, x = k0.x + (k1.x - k0.x) * t, y = k0.y + (k1.y - k0.y) * t; c.fillStyle = `rgba(255,230,140,${0.5 + Math.sin(A.now * 0.005 + i) * 0.4})`; c.fillRect(x - 1.5, y, 3, 5); });
    } },
    /* 지구본 — 받침대 위에서 천천히 도는 지구본, 북극에 핀 */
    globe: { gx: 6.4, gy: 10.0, size: [0.6, 0.6], markH: 3.0, draw(c, p, A) {
        const th = A.tileHeight;
        c.fillStyle = '#5a3418'; c.fillRect(p.x - 2, p.y - th * 1.1, 4, th * 1.1); c.beginPath(); c.ellipse(p.x, p.y, 12, 4.5, 0, 0, Math.PI * 2); c.fill();
        const g = { x: p.x, y: p.y - th * 1.6 }, r = 15;
        c.strokeStyle = '#c9a23a'; c.lineWidth = 2; c.beginPath(); c.arc(g.x, g.y, r + 3, Math.PI * 0.6, Math.PI * 2.4); c.stroke();
        c.fillStyle = '#2a6a9a'; c.beginPath(); c.arc(g.x, g.y, r, 0, Math.PI * 2); c.fill();
        c.save(); c.beginPath(); c.arc(g.x, g.y, r, 0, Math.PI * 2); c.clip();
        const off = (A.now * 0.01) % 40;
        c.fillStyle = '#5a9a4a';
        [[-20, -4, 9, 6], [0, 4, 7, 9], [20, -6, 8, 5], [-40, 4, 7, 9], [40, 4, 7, 9]].forEach(([x, y, w, h]) => { c.beginPath(); c.ellipse(g.x + ((x + off + 40) % 80) - 40, g.y + y, w, h, 0.3, 0, Math.PI * 2); c.fill(); });
        c.fillStyle = '#f2f2f2'; c.fillRect(g.x - r, g.y - r, r * 2, 4); c.restore();
        c.fillStyle = '#d03030'; c.beginPath(); c.arc(g.x, g.y - r - 1, 2.2, 0, Math.PI * 2); c.fill();
    } },
    /* 기사 갑옷 — SILENT 방패를 든 갑옷 */
    armor: { gx: 3.4, gy: 10.0, size: [0.6, 0.5], markH: 3.6, draw(c, p, A) {
        const s = A.s * 1.1, steel = '#a8acb4', dark = '#6a6e76';
        c.save(); c.translate(p.x, p.y); c.scale(s, s);
        c.fillStyle = '#4a3a2a'; c.fillRect(-12, -3, 24, 3);
        c.fillStyle = dark; c.fillRect(-6, -18, 5, 16); c.fillRect(1, -18, 5, 16);
        c.fillStyle = steel; K.rrect(c, -9, -40, 18, 24, 4); c.fill();
        c.fillStyle = dark; c.fillRect(-9, -22, 18, 3);
        c.fillStyle = steel; c.beginPath(); c.arc(0, -47, 8, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#1a1a1e'; c.fillRect(-6, -48, 12, 2.2);
        c.fillStyle = '#b02020'; c.beginPath(); c.moveTo(0, -55); c.quadraticCurveTo(8, -64, 4, -70); c.quadraticCurveTo(2, -60, 0, -55); c.fill();
        c.strokeStyle = '#8a8a92'; c.lineWidth = 2; c.beginPath(); c.moveTo(12, -48); c.lineTo(12, 0); c.stroke();
        c.fillStyle = '#c0c4cc'; c.beginPath(); c.moveTo(12, -48); c.lineTo(9, -54); c.lineTo(15, -54); c.closePath(); c.fill();
        c.fillStyle = '#3a4a7a'; c.beginPath(); c.moveTo(-20, -38); c.lineTo(-6, -38); c.lineTo(-6, -24); c.quadraticCurveTo(-13, -14, -13, -14); c.quadraticCurveTo(-20, -20, -20, -24); c.closePath(); c.fill();
        c.strokeStyle = '#c9a23a'; c.lineWidth = 1; c.stroke();
        c.restore();
        K.text(c, 'SILENT', p.x - 14 * s, p.y - 30 * s, 4.5 * s, '#f2e2b0', 'serif');
    } },
    /* 벽면 금고 — 과일 그림 다이얼 */
    safe: { gx: 0.8, gy: 8.0, size: [0.6, 0.7], markH: 2.4, draw(c, p, A) {
        const th = A.tileHeight;
        const b = K.box(c, A, 0.8, 8.0, 0.55, 0.7, 0, th * 1.3, '#3a3a40', '#2a2a30', '#4a4a52');
        const f = b.P(b.x1, 8.0, th * 0.65);
        c.fillStyle = '#c9a23a'; c.beginPath(); c.arc(f.x, f.y, 8, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#2a2a30'; c.beginPath(); c.arc(f.x, f.y, 5, 0, Math.PI * 2); c.fill();
        c.save(); c.translate(f.x, f.y); c.rotate(A.now * 0.001); c.fillStyle = '#c9a23a'; c.fillRect(-0.8, -5, 1.6, 4); c.restore();
        ['🍎', '🍌', '🥥'].forEach((e, i) => { const q = b.P(b.x1, 7.75 + i * 0.25, th * 1.08); c.font = '7px sans-serif'; c.textAlign = 'center'; c.fillText(e, q.x, q.y); });
    } },
};
window.ROOM.puzzles.forEach(o => { if (LOOK[o.id]) Object.assign(o, LOOK[o.id]); });
})();

