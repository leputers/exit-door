/* ============================================================
   HELL 7구역: 음악실 (문제 61~70)
   오브젝트는 직접 그린 모형 (common/js/props.js)
   ============================================================ */
(function () {
const K = window.Props;
const LOOK = {
    /* 61. 먼지 쌓인 피아노 — 업라이트 피아노, 건반 몇 개 빠짐 */
    61: { gx: 2.4, gy: 2.2, size: [1.4, 0.6], markH: 2.9, draw(c, p, A) {
        const th = A.tileHeight;
        const b = K.box(c, A, 2.4, 2.1, 1.4, 0.45, 0, th * 1.9, '#2a1a14');
        const k = K.box(c, A, 2.4, 2.45, 1.3, 0.25, th * 0.9, th * 0.15, '#f2ece0', '#1a1210', '#140e0c');
        for (let i = 0; i < 14; i++) {
            const q0 = K.P(A, 1.8 + i * 0.092, 2.35, th * 1.05), q1 = K.P(A, 1.8 + i * 0.092, 2.57, th * 1.05);
            c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(q0.x, q0.y); c.lineTo(q1.x, q1.y); c.stroke();
            if ([1, 2, 4, 5, 6].includes(i % 7)) { c.fillStyle = '#111'; c.beginPath(); c.moveTo(q0.x, q0.y); c.lineTo(q0.x + 3, q0.y + 1.5); c.lineTo(q0.x + 2, q0.y + 5); c.lineTo(q0.x - 1, q0.y + 3.5); c.fill(); }
        }
        c.fillStyle = 'rgba(200,200,200,0.3)'; for (let i = 0; i < 30; i++) { const q = K.P(A, 1.75 + (i * 7 % 13) / 10, 1.9 + (i * 3 % 4) / 10, th * 1.9); c.fillRect(q.x, q.y, 1.2, 1.2); }
        const s = K.P(A, 2.4, 2.32, th * 1.5); K.paper(c, s.x, s.y, 0, 20, 12, 0, '#efe6d0');
    } },
    /* 62. 찢어진 악보 — 보면대 위 반쯤 찢어진 악보 */
    62: { gx: 5.4, gy: 2.2, size: [0.5, 0.4], markH: 2.8, draw(c, p, A) {
        const th = A.tileHeight;
        c.strokeStyle = '#2a2a2e'; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y - th * 1.4);
        [[-8, 3], [8, 3], [0, -3]].forEach(([dx, dy]) => { c.moveTo(p.x, p.y - 4); c.lineTo(p.x + dx, p.y + dy); }); c.stroke();
        const y = p.y - th * 1.4;
        c.fillStyle = '#2a2a2e'; c.fillRect(p.x - 20, y - 2, 40, 3);
        c.fillStyle = '#f2ead8'; c.beginPath(); c.moveTo(p.x - 18, y - 2); c.lineTo(p.x + 4, y - 2); c.lineTo(p.x + 1, y - 10); c.lineTo(p.x + 5, y - 18); c.lineTo(p.x + 2, y - 26); c.lineTo(p.x - 18, y - 26); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(40,20,10,0.6)'; c.lineWidth = 0.6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(p.x - 16, y - 22 + i * 3); c.lineTo(p.x, y - 22 + i * 3); c.stroke(); }
        c.fillStyle = '#2a1a10'; [[-12, -17, 1], [-6, -14, 1]].forEach(([dx, dy]) => { c.beginPath(); c.ellipse(p.x + dx, y + dy, 2.4, 1.6, -0.4, 0, Math.PI * 2); c.fill(); });
        c.strokeStyle = '#2a1a10'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(p.x - 9.6, y - 17); c.lineTo(p.x - 9.6, y - 25); c.stroke();
    } },
    /* 63. 소리굽쇠 — 받침대 위에서 떨리는 소리굽쇠 */
    63: { gx: 8.0, gy: 2.2, size: [0.55, 0.55], markH: 2.8, draw(c, p, A) {
        const t = K.pedestal(c, A, 8.0, 2.2, { color: '#5a3a2a', h: 0.6 }).top;
        const q = K.P(A, 8.0, 2.2, t), v = Math.sin(A.now * 0.08) * 1.2;
        c.strokeStyle = '#c8c8d0'; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x, q.y - 8); c.moveTo(q.x - 5 - v, q.y - 30); c.lineTo(q.x - 5, q.y - 10); c.quadraticCurveTo(q.x, q.y - 6, q.x + 5, q.y - 10); c.lineTo(q.x + 5 + v, q.y - 30); c.stroke();
        c.strokeStyle = 'rgba(255,230,160,0.5)'; c.lineWidth = 1; [10, 15].forEach(r => { c.beginPath(); c.arc(q.x, q.y - 22, r, -0.6, 0.6); c.stroke(); c.beginPath(); c.arc(q.x, q.y - 22, r, Math.PI - 0.6, Math.PI + 0.6); c.stroke(); });
        K.text(c, 'A 440', q.x, q.y + 6, 6, '#f0e0b0', 'sans-serif');
    } },
    /* 64. 오르골 태엽 — 열린 오르골 상자와 도는 원통 */
    64: { gx: 10.2, gy: 4.6, size: [0.7, 0.5], markH: 2.4, draw(c, p, A) {
        const t = K.table(c, A, 10.2, 4.6, 0.7, 0.5, { color: '#5a2a1a', h: 0.6 }).top;
        const b = K.box(c, A, 10.2, 4.6, 0.5, 0.34, t, 9, '#8a4a2a');
        const lid = K.P(A, 10.2, 4.43, t + 9);
        c.fillStyle = '#9a5a3a'; c.beginPath(); c.moveTo(lid.x - 16, lid.y); c.lineTo(lid.x + 14, lid.y - 8); c.lineTo(lid.x + 14, lid.y - 26); c.lineTo(lid.x - 16, lid.y - 18); c.closePath(); c.fill();
        const q = K.P(A, 10.2, 4.6, t + 9), r = A.now * 0.003;
        c.fillStyle = '#c9a23a'; K.rrect(c, q.x - 11, q.y - 4, 22, 8, 4); c.fill();
        c.fillStyle = '#4a3a20'; for (let i = 0; i < 6; i++) c.fillRect(q.x - 9 + ((i * 3.6 + r * 20) % 18), q.y - 2 + (i % 3), 1.4, 1.4);
        const k = K.P(A, 10.48, 4.6, t + 5); c.save(); c.translate(k.x, k.y); c.rotate(r * 2); c.fillStyle = '#c9a23a'; c.fillRect(-1, -6, 2, 12); c.fillRect(-4, -6, 8, 2); c.restore();
    } },
    /* 65. 합창단 자리표 — 한 줄로 놓인 의자 4개와 찢어진 자리표 */
    65: { gx: 10.1, gy: 7.8, size: [0.5, 1.8], markH: 2.6, draw(c, p, A) {
        const th = A.tileHeight;
        [7.05, 7.55, 8.05, 8.55].forEach((y, i) => {
            K.box(c, A, 10.1, y, 0.36, 0.36, th * 0.5, th * 0.1, '#7a2a30');
            [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].forEach(([dx, dy]) => K.box(c, A, 10.1 + dx, y + dy, 0.05, 0.05, 0, th * 0.5, '#3a1a10'));
            K.box(c, A, 10.27, y, 0.05, 0.36, th * 0.6, th * 0.7, '#7a2a30');
            const q = K.P(A, 10.1, y, th * 0.62); K.text(c, String(i + 1), q.x, q.y, 6, '#f0e0b0', 'sans-serif');
        });
        const n = K.P(A, 9.6, 7.3); K.paper(c, n.x, n.y, 0.4, 14, 10, 2);
    } },
    /* 66. 두 개의 메트로놈 — 서로 다른 박자로 흔들림 */
    66: { gx: 7.6, gy: 10.0, size: [0.9, 0.5], markH: 2.4, draw(c, p, A) {
        const t = K.table(c, A, 7.6, 10.0, 0.9, 0.5, { color: '#4a2a1a' }).top;
        [[7.35, 4], [7.85, 6]].forEach(([x, sec]) => {
            const q = K.P(A, x, 10.0, t);
            c.fillStyle = '#5a3a24'; c.beginPath(); c.moveTo(q.x - 8, q.y); c.lineTo(q.x - 3, q.y - 26); c.lineTo(q.x + 3, q.y - 26); c.lineTo(q.x + 8, q.y); c.closePath(); c.fill();
            const a = Math.sin(A.now / (sec * 1000) * Math.PI * 2) * 0.45;
            c.strokeStyle = '#d8d8e0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(q.x, q.y - 4); c.lineTo(q.x + Math.sin(a) * 22, q.y - 4 - Math.cos(a) * 22); c.stroke();
            K.text(c, `${sec}s`, q.x, q.y - 32, 6, '#f0e0b0', 'sans-serif');
        });
    } },
    /* 67. 계이름 자물쇠 — 다이얼 자물쇠가 달린 악기 상자 */
    67: { gx: 5.0, gy: 10.2, size: [0.9, 0.5], markH: 2.2, draw(c, p, A) {
        const th = A.tileHeight;
        const b = K.box(c, A, 5.0, 10.2, 0.9, 0.5, 0, th * 0.7, '#3a2a4a');
        const f = b.P(5.0, b.y1, th * 0.35);
        c.fillStyle = '#b8902a'; K.rrect(c, f.x - 14, f.y - 7, 28, 14, 3); c.fill();
        ['도', '미', '솔', '?'].forEach((s, i) => { c.fillStyle = '#f2ead8'; c.fillRect(f.x - 12 + i * 6.4, f.y - 4, 5, 8); K.text(c, s, f.x - 9.5 + i * 6.4, f.y, 4, '#2a1a10', 'sans-serif'); });
    } },
    /* 68. 바이올린 현 — 왼쪽 벽에 걸린 바이올린 */
    68: { gx: 0.5, gy: 9.2, size: [0.4, 1.0], solid: false, depth: -100, markAt: A => K.P(A, 0, 9.2, A.WH * 1.0), draw(c, p, A) {
        K.wall(c, A, 'left', 9.2, 0.6, (w, H) => {
            const x = w, y = -H * 0.55;
            c.fillStyle = '#8a4a20';
            c.beginPath(); c.ellipse(x, y + 14, 13, 16, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(x, y - 12, 10, 12, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#6a3412'; c.fillRect(x - 6, y - 2, 12, 4);
            c.fillStyle = '#1a0e08'; c.fillRect(x - 2, y - 48, 4, 40); c.fillRect(x - 3, y - 52, 6, 6);
            c.strokeStyle = '#e8e0c8'; c.lineWidth = 0.5; [-1.5, -0.5, 0.5, 1.5].forEach(d => { c.beginPath(); c.moveTo(x + d, y - 48); c.lineTo(x + d * 1.5, y + 24); c.stroke(); });
            c.fillStyle = '#1a0e08'; c.fillRect(x - 6, y + 22, 12, 3);
            K.text(c, '60cm', x + 24, y, 7, '#f0e0b0', 'sans-serif');
        });
    } },
    /* 69. 열두 날의 노래 — 층층이 쌓인 선물 상자 */
    69: { gx: 3.2, gy: 8.4, size: [0.8, 0.8], markH: 2.6, draw(c, p, A) {
        const cols = ['#c03030', '#2a7a4a', '#c9a23a', '#3a5aa0'];
        [[3.0, 8.25, 0, 0.36], [3.42, 8.25, 0, 0.32], [3.05, 8.65, 0, 0.3], [3.2, 8.4, 20, 0.3], [3.2, 8.4, 36, 0.22]].forEach(([x, y, z, s], i) => {
            const b = K.box(c, A, x, y, s, s, z, s * A.tileWidth * 0.55, cols[i % 4]);
            const t1 = b.P(x, b.y0, b.top), t2 = b.P(x, b.y1, b.top), d = b.P(x, b.y1, z);
            c.strokeStyle = '#f2e8a0'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(t1.x, t1.y); c.lineTo(t2.x, t2.y); c.lineTo(d.x, d.y); c.stroke();
        });
    } },
    /* 70. 낡은 축음기 — 나팔이 달린 축음기, 도는 레코드판 */
    70: { gx: 3.6, gy: 4.6, size: [0.7, 0.6], markH: 3.0, draw(c, p, A) {
        const t = K.table(c, A, 3.6, 4.6, 0.7, 0.6, { color: '#4a2a1a', h: 0.6 }).top;
        const b = K.box(c, A, 3.6, 4.6, 0.5, 0.45, t, 8, '#6a3a1e');
        const q = K.P(A, 3.6, 4.6, t + 8);
        c.fillStyle = '#111'; c.beginPath(); c.ellipse(q.x, q.y, 14, 6, 0, 0, Math.PI * 2); c.fill();
        const r = A.now * 0.004; c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 1; c.beginPath(); c.ellipse(q.x, q.y, 10, 4, 0, r, r + 1); c.stroke();
        c.fillStyle = '#c03030'; c.beginPath(); c.ellipse(q.x, q.y, 3, 1.4, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#c9a23a'; c.fillRect(q.x + 8, q.y - 20, 2, 18);
        c.beginPath(); c.moveTo(q.x + 9, q.y - 20); c.quadraticCurveTo(q.x + 8, q.y - 36, q.x - 8, q.y - 44); c.lineTo(q.x + 18, q.y - 52); c.quadraticCurveTo(q.x + 14, q.y - 32, q.x + 11, q.y - 20); c.closePath(); c.fill();
        K.text(c, '33⅓', q.x - 14, q.y + 6, 6, '#f0e0b0', 'sans-serif');
    } },
};
const DECO = [
    { id: 'chandelier', gx: 6.8, gy: 6.0, depth: 999, solid: false, draw(c, p, A) {
        const sw = Math.sin(A.now * 0.0012) * 3, top = K.P(A, 6.8, 6.0, A.WH * 1.25), y = top.y + A.WH * 0.35;
        c.strokeStyle = '#8a7030'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(top.x, y - 46); c.lineTo(top.x + sw, y); c.stroke();
        c.fillStyle = '#c9a23a'; c.beginPath(); c.ellipse(top.x + sw, y, 26, 7, 0, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K.candle(c, top.x + sw + Math.cos(a) * 24, y + Math.sin(a) * 6, 8, A.now); }
    } },
];

window.ROOM = window.hellZoneRoom('music', {
    look: LOOK, deco: DECO,
    title: '🎼 HELL 7 · 음악실',
    introLine: '아무도 없는데… 어디선가 오르골 소리가 들려.',

    theme: {
        wallRight: ['#3a1620', '#2a0e16'], wallLeft: ['#1a080c', '#30121a'],
        wainRight: '#2a1a12', wainLeft: '#1e120c', trim: '#b8903a', molding: '#c8a04a',
        stripe: 'rgba(255,200,120,0.05)', floor: [64, 38, 28], darkness: 0.62,
    },
    lights: [
        { gx: 6.8, gy: 6, lift: 3, radius: 2.8, strength: 0.65, flicker: true, glow: 'rgba(255,190,110,0.2)', glowRadius: 2 },   // 샹들리에
        { wallX: 9, lift: 0.6, radius: 1.6, strength: 0.4, glow: 'rgba(255,170,90,0.12)', glowRadius: 1.2 },
    ],
    doorPanel: '#4a2418', doorFrame: '#2a120c',

    drawDecor(ctx, g) {
        const { toScreen, poly, up, lerpP, WH } = g;
        // 오른쪽 벽: 큰 오선지 액자
        const p0 = toScreen(1.6, 0), p1 = toScreen(6.2, 0);
        const b = WH * 0.45, t = WH * 0.85;
        ctx.fillStyle = '#c8a04a'; poly([up(p0, b - 5), up(p1, b - 5), up(p1, t + 5), up(p0, t + 5)]); ctx.fill();
        ctx.fillStyle = '#efe4c8'; poly([up(p0, b), up(p1, b), up(p1, t), up(p0, t)]); ctx.fill();
        ctx.strokeStyle = 'rgba(40,20,10,0.6)'; ctx.lineWidth = 1;
        [0.2, 0.6].forEach(base => {
            for (let i = 0; i < 5; i++) {
                const y = b + (t - b) * (base + i * 0.05);
                ctx.beginPath(); ctx.moveTo(p0.x + 4, p0.y - y); ctx.lineTo(p1.x - 4, p1.y - y); ctx.stroke();
            }
        });
        ctx.fillStyle = 'rgba(40,20,10,0.8)';
        for (let k = 1; k < 12; k++) {
            const m = lerpP(p0, p1, k / 12), y = b + (t - b) * (0.6 + ((k * 7) % 5) * 0.05);
            ctx.beginPath(); ctx.ellipse(m.x, m.y - y, 3, 2.2, -0.4, 0, Math.PI * 2); ctx.fill();
        }
        // 오른쪽 벽: 커튼
        const c0 = toScreen(8, 0), c1 = toScreen(11.5, 0);
        for (let i = 0; i < 7; i++) {
            const a = lerpP(c0, c1, i / 7), bb = lerpP(c0, c1, (i + 1) / 7);
            ctx.fillStyle = i % 2 ? '#6a1220' : '#7a1a28';
            poly([up(a, WH * 0.1), up(bb, WH * 0.1), up(bb, WH * 0.95), up(a, WH * 0.95)]); ctx.fill();
        }
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, poly } = g;
        const r = [toScreen(3.5, 3.5), toScreen(10, 3.5), toScreen(10, 8.5), toScreen(3.5, 8.5)];
        ctx.fillStyle = 'rgba(120,20,30,0.45)'; poly(r); ctx.fill();
        ctx.strokeStyle = 'rgba(200,160,74,0.6)'; ctx.lineWidth = 2; poly(r); ctx.stroke();
    },
});
})();
