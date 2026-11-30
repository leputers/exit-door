/* ============================================================
   HELL 3구역: 기계실 (문제 21~30) — 오브젝트는 직접 그린 모형 (common/js/props.js)
   ============================================================ */
(function () {
const K = window.Props;
const brass = '#b8903a', iron = '#5a5a62', copper = '#b8682a';

const LOOK = {
    /* 21. 맞물린 톱니 — 오른쪽 벽에 한 줄로 맞물려 도는 톱니 A~D */
    21: { gx: 3.0, gy: 0.35, size: [1.8, 0.5], solid: false, depth: -100, markAt: A => K.P(A, 3.0, 0, A.WH * 1.0), draw(c, p, A) {
        K.wall(c, A, 'right', 3.0, 1.0, (w, H) => {
            const r = w * 0.2, y = -H * 0.62, rot = A.now * 0.0015;
            ['A', 'B', 'C', 'D'].forEach((L, i) => {
                const x = w * 0.3 + i * r * 2.15;
                K.gear(c, x, y, r, 10, (i % 2 ? -rot : rot) + (i % 2 ? Math.PI / 10 : 0), i === 0 ? '#c9a23a' : brass);
                K.text(c, L, x, y + r * 1.6, 9, '#f0e0b0', 'sans-serif');
            });
            c.strokeStyle = '#f0e0b0'; c.lineWidth = 1.2;   // A 의 회전 방향 표시
            c.beginPath(); c.arc(w * 0.3, y, r * 1.45, -2.4, -0.9); c.stroke();
        });
    } },
    /* 22. 벨트 바퀴 — 큰 바퀴와 작은 바퀴를 벨트로 연결한 기계 */
    22: { gx: 4.4, gy: 4.0, size: [1.3, 0.6], markH: 2.8, draw(c, p, A) {
        const th = A.tileHeight;
        K.box(c, A, 4.4, 4.0, 1.3, 0.6, 0, th * 0.4, '#4a4a52');
        const a = K.P(A, 4.0, 4.0, th * 1.4), b = K.P(A, 4.85, 4.0, th * 0.95);
        const rot = A.now * 0.002;
        c.strokeStyle = '#2a1a10'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(a.x, a.y - 18); c.lineTo(b.x, b.y - 6); c.moveTo(a.x, a.y + 18); c.lineTo(b.x, b.y + 6); c.stroke();
        K.gear(c, a.x, a.y, 16, 14, rot, iron); K.gear(c, b.x, b.y, 6, 8, rot * 3, brass);
        c.fillStyle = '#3a3a40'; c.fillRect(a.x - 2, a.y, 4, th * 1.0); c.fillRect(b.x - 2, b.y, 4, th * 0.55);
        K.text(c, '60cm', a.x, a.y - 24, 7, '#f0e0b0', 'sans-serif'); K.text(c, '20cm', b.x, b.y - 12, 7, '#f0e0b0', 'sans-serif');
    } },
    /* 23. 고장 난 승강기 — 왼쪽 벽 철문, ▲▼ 버튼 두 개, 층 표시 */
    23: { gx: 0.4, gy: 2.6, size: [0.4, 1.4], solid: false, depth: -100, markAt: A => K.P(A, 0, 2.6, A.WH * 1.0), draw(c, p, A) {
        K.wall(c, A, 'left', 2.6, 0.8, (w, H) => {
            c.fillStyle = '#2a2a30'; c.fillRect(w * 0.2, -H * 0.72, w * 1.2, H * 0.72);
            c.fillStyle = '#5a5a62'; c.fillRect(w * 0.25, -H * 0.7, w * 0.54, H * 0.7); c.fillRect(w * 0.81, -H * 0.7, w * 0.54, H * 0.7);
            c.strokeStyle = '#3a3a40'; c.lineWidth = 1; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(w * 0.25, -H * 0.7 + i * H * 0.11); c.lineTo(w * 1.35, -H * 0.7 + i * H * 0.11); c.stroke(); }
            c.fillStyle = '#1a1a1a'; c.fillRect(w * 0.55, -H * 0.86, w * 0.5, H * 0.1);
            K.text(c, '1F', w * 0.8, -H * 0.81, 10, '#ff5a3a', 'monospace');
            c.fillStyle = '#3a3a40'; c.fillRect(w * 1.5, -H * 0.5, w * 0.3, H * 0.2);
            K.text(c, '▲', w * 1.65, -H * 0.45, 9, '#7dff8a', 'sans-serif'); K.text(c, '▼', w * 1.65, -H * 0.35, 9, '#ff7a7a', 'sans-serif');
        });
    } },
    /* 24. 빨라지는 시계 — 오른쪽 벽, 톱니가 드러난 큰 시계 */
    24: { gx: 8.6, gy: 0.35, size: [1.2, 0.5], solid: false, depth: -100, markAt: A => K.P(A, 8.6, 0, A.WH * 1.02), draw(c, p, A) {
        K.wall(c, A, 'right', 8.6, 0.7, (w, H) => {
            const x = w, y = -H * 0.66, r = w * 0.55;
            K.gear(c, x + r * 0.7, y + r * 0.5, r * 0.45, 12, A.now * 0.003, copper);
            const t = (A.now / 1000) * 3;   // 빠르게 도는 분침
            K.clockFace(c, x, y, r, 12 + t / 60, t % 60, { face: '#f0e6c8', rim: brass });
        });
    } },
    /* 25. 압력 밸브 — 오른쪽 벽 아래 파이프에 달린 밸브 5개 (16·8·4·2·1) */
    25: { gx: 5.9, gy: 0.35, size: [1.6, 0.5], solid: false, depth: -100, markAt: A => K.P(A, 5.9, 0, A.WH * 0.62), draw(c, p, A) {
        K.wall(c, A, 'right', 5.9, 0.9, (w, H) => {
            const y = -H * 0.28;
            c.fillStyle = '#6a5a4a'; c.fillRect(0, y - 4, w * 2, 8);
            [16, 8, 4, 2, 1].forEach((n, i) => {
                const x = w * 0.2 + i * w * 0.4;
                c.fillStyle = '#4a4a52'; c.fillRect(x - 2, y - 14, 4, 12);
                c.strokeStyle = '#c03030'; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y - 16, 6, 0, Math.PI * 2); c.stroke();
                c.beginPath(); c.moveTo(x - 6, y - 16); c.lineTo(x + 6, y - 16); c.moveTo(x, y - 22); c.lineTo(x, y - 10); c.stroke();
                K.text(c, String(n), x, y + 12, 8, '#f0e0b0', 'sans-serif');
            });
        });
    } },
    /* 26. 전구 배전판 — 왼쪽 벽, 전구 100개 */
    26: { gx: 0.4, gy: 9.3, size: [0.4, 1.4], solid: false, depth: -100, markAt: A => K.P(A, 0, 9.3, A.WH * 1.0), draw(c, p, A) {
        K.wall(c, A, 'left', 9.3, 0.8, (w, H) => {
            K.board(c, w, H, 0.4, 0.9, '#3a3a40', '#141418');
            for (let i = 0; i < 100; i++) {
                const r = Math.floor(i / 10), k = i % 10, n = i + 1, on = Math.sqrt(n) % 1 === 0 && Math.sin(A.now * 0.004 + i) > -0.6;
                c.fillStyle = on ? '#ffe070' : '#3a3420'; c.beginPath(); c.arc(w * 0.28 + k * w * 0.16, -H * 0.86 + r * H * 0.044, 2.2, 0, Math.PI * 2); c.fill();
            }
        });
    } },
    /* 27. 큰 톱니와 작은 톱니 — 받침대 위에 맞물려 도는 40개·8개 톱니 */
    27: { gx: 8.6, gy: 4.2, size: [1.0, 0.6], markH: 3.2, draw(c, p, A) {
        const th = A.tileHeight;
        K.box(c, A, 8.6, 4.2, 1.0, 0.6, 0, th * 0.5, '#4a4a52');
        const a = K.P(A, 8.4, 4.2, th * 1.5), rot = A.now * 0.0012, R = 22;
        K.gear(c, a.x, a.y, R, 20, rot, brass);
        K.gear(c, a.x + R * 1.55, a.y - 3, R / 4.2, 6, -rot * 5, '#d8b860');
        c.fillStyle = '#3a3a40'; c.fillRect(a.x - 2, a.y, 4, th * 1.0);
        K.text(c, '40', a.x, a.y, 8, '#2a1a10', 'sans-serif'); K.text(c, '8', a.x + R * 1.55, a.y - 14, 7, '#f0e0b0', 'sans-serif');
    } },
    /* 28. 하노이의 증기탑 — 탁자 위 기둥 3개와 원판 5개 */
    28: { gx: 9.8, gy: 7.6, size: [1.0, 0.6], markH: 2.5, draw(c, p, A) {
        const t = K.table(c, A, 9.8, 7.6, 1.0, 0.6, { color: '#4a3a2a' }).top;
        [9.45, 9.8, 10.15].forEach((x, i) => {
            const q = K.P(A, x, 7.6, t);
            c.fillStyle = '#8a6a3a'; c.fillRect(q.x - 1.5, q.y - 26, 3, 26);
            if (i === 0) ['#c03030', '#d07a2a', '#d0b030', '#3a9a5a', '#3a6ab0'].forEach((col, k) => {
                const wdt = 20 - k * 3; c.fillStyle = col; K.rrect(c, q.x - wdt / 2, q.y - 4 - k * 4, wdt, 4, 2); c.fill();
            });
        });
    } },
    /* 29. 오르골 원통 — 작은 상자 위 핀이 박힌 원통 */
    29: { gx: 7.2, gy: 9.9, size: [0.8, 0.5], markH: 2.4, draw(c, p, A) {
        const t = K.table(c, A, 7.2, 9.9, 0.8, 0.5, { color: '#5a3a24', h: 0.6 }).top;
        const q = K.P(A, 7.2, 9.9, t);
        K.box(c, A, 7.2, 9.9, 0.55, 0.3, t, A.tileHeight * 0.35, '#7a4a2a');
        const cy = q.y - A.tileHeight * 0.55;
        c.fillStyle = '#c9a23a'; K.rrect(c, q.x - 16, cy - 6, 32, 12, 6); c.fill();
        c.fillStyle = '#4a3a20'; for (let i = 0; i < 9; i++) c.fillRect(q.x - 14 + i * 3.4, cy - 4 + ((i * 5) % 7), 1.4, 1.4);
        c.strokeStyle = '#8a8a92'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q.x + 18, cy); c.lineTo(q.x + 24, cy - 6); c.lineTo(q.x + 28, cy - 2); c.stroke();
    } },
    /* 30. 증기 계기판 — 바늘 달린 계기 콘솔 */
    30: { gx: 3.4, gy: 8.6, size: [0.7, 0.5], markH: 3.0, draw(c, p, A) {
        const th = A.tileHeight;
        K.box(c, A, 3.4, 8.6, 0.7, 0.5, 0, th * 1.2, '#4a4a52');
        const q = K.P(A, 3.4, 8.85, th * 0.9);
        c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(q.x, q.y, 11, 0, Math.PI * 2); c.fill();
        c.strokeStyle = brass; c.lineWidth = 2.2; c.stroke();
        const a = -2.4 + (Math.sin(A.now * 0.002) * 0.3 + 1.6);
        c.strokeStyle = '#b02020'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + Math.cos(a) * 9, q.y + Math.sin(a) * 9); c.stroke();
        K.text(c, '2→5  3→10', q.x, q.y - 18, 6, '#f0e0b0', 'monospace');
    } },
};

const DECO = [
    { id: 'boiler', gx: 10.4, gy: 10.2, size: [0.9, 0.9], draw(c, p, A) {   // 증기 보일러
        const th = A.tileHeight;
        const top = K.cyl(c, A, 10.4, 10.2, 0.4, 0, th * 2.2, '#6a4a3a');
        c.fillStyle = 'rgba(0,0,0,0.25)'; [0.6, 1.3, 1.9].forEach(h => { const q = K.P(A, 10.4, 10.2, th * h); c.fillRect(q.x - A.tileWidth * 0.4, q.y, A.tileWidth * 0.8, 2); });
        for (let i = 0; i < 3; i++) { const ph = (A.now * 0.0006 + i / 3) % 1; c.fillStyle = `rgba(230,230,230,${0.4 * (1 - ph)})`; c.beginPath(); c.arc(top.x + Math.sin(ph * 6) * 4, top.y - 6 - ph * 40, 6 + ph * 10, 0, Math.PI * 2); c.fill(); }
    } },
];

window.ROOM = window.hellZoneRoom('gears', {
    title: '⚙️ HELL 3 · 기계실',
    introLine: '덜컹덜컹… 톱니가 아직도 돌아가고 있어. 누가 움직이는 거지?',
    look: LOOK, deco: DECO,

    theme: {
        wallRight: ['#2e2418', '#221a10'], wallLeft: ['#18120a', '#2a2014'],
        wainRight: '#3a2a16', wainLeft: '#2a1e10', trim: '#a0702a', molding: '#b8853a',
        stripe: 'rgba(255,180,80,0.05)', floor: [54, 46, 38], darkness: 0.6,
        dust: 'rgba(255,200,120,0.45)',
    },
    lights: [
        { gx: 6.6, gy: 6.0, lift: 1, radius: 2.4, strength: 0.6, flicker: true, glow: 'rgba(255,150,50,0.2)', glowRadius: 1.8 },
        { gx: 10.4, gy: 10.2, lift: 1, radius: 1.8, strength: 0.5, flicker: true, glow: 'rgba(255,120,40,0.16)', glowRadius: 1.2 },
    ],
    doorPanel: '#4a3a26', doorFrame: '#2a1e10',

    drawDecor(ctx, g) {
        const { toScreen, up, WH } = g;
        ctx.strokeStyle = '#6a5a4a'; ctx.lineWidth = 7;   // 천장 증기 파이프
        const p0 = up(toScreen(0.5, 0), WH * 0.93), p1 = up(toScreen(11.5, 0), WH * 0.93);
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        const q0 = up(toScreen(0, 0.5), WH * 0.93), q1 = up(toScreen(0, 11.5), WH * 0.93);
        ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y); ctx.stroke();
    },
    drawFloorDecor(ctx, g) {
        const { toScreen } = g;
        for (let x = 1; x < 12; x += 2) for (let y = 1; y < 12; y += 2) {   // 철판 리벳
            const p = toScreen(x, y); ctx.fillStyle = 'rgba(200,170,120,0.25)'; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
        }
    },
});
})();
