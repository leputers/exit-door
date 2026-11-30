/* ============================================================
   HELL 8구역: 폐정원 (문제 71~80)
   오브젝트는 직접 그린 모형 (common/js/props.js)
   ============================================================ */
(function () {
const K = window.Props;
const leaf = '#3a6a30', leafL = '#4a8a3a', soil = '#4a3420';
function bush(c, x, y, r, col) { c.fillStyle = col || leaf; [[0, 0, 1], [-0.6, 0.3, 0.75], [0.6, 0.3, 0.75], [0, -0.5, 0.7]].forEach(([dx, dy, k]) => { c.beginPath(); c.arc(x + dx * r, y + dy * r, r * k, 0, Math.PI * 2); c.fill(); }); }
const LOOK = {
    /* 71. 쓰러진 해시계 — 돌 받침 위 해시계와 북쪽 그림자 */
    71: { gx: 2.4, gy: 2.4, size: [0.7, 0.7], markH: 2.4, draw(c, p, A) {
        const t = K.pedestal(c, A, 2.4, 2.4, { color: '#8a8a7a', h: 0.5, w: 0.65 }).top;
        const q = K.P(A, 2.4, 2.4, t);
        c.fillStyle = '#c8c0a0'; c.beginPath(); c.ellipse(q.x, q.y, A.tileWidth * 0.3, A.tileHeight * 0.3, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(60,50,30,0.6)'; c.lineWidth = 0.8;
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(q.x + Math.cos(a) * 14, q.y + Math.sin(a) * 6); c.lineTo(q.x + Math.cos(a) * 18, q.y + Math.sin(a) * 7.5); c.stroke(); }
        const n = K.P(A, 2.4, 2.1, t); c.fillStyle = 'rgba(30,25,15,0.6)'; c.beginPath(); c.moveTo(q.x - 2, q.y); c.lineTo(n.x, n.y); c.lineTo(q.x + 2, q.y); c.fill();
        c.fillStyle = '#7a6a40'; c.beginPath(); c.moveTo(q.x - 1, q.y); c.lineTo(q.x + 7, q.y - 12); c.lineTo(q.x + 7, q.y); c.closePath(); c.fill();
        K.text(c, 'N', n.x, n.y - 5, 7, '#f0e8c8', 'serif');
    } },
    /* 72. 시든 꽃잎 — 화단의 꽃 (꽃잎 3, 5, 8, 13장) */
    72: { gx: 5.0, gy: 2.0, size: [1.4, 0.6], markH: 2.3, draw(c, p, A) {
        const th = A.tileHeight;
        K.box(c, A, 5.0, 2.0, 1.4, 0.6, 0, th * 0.35, '#6a5038');
        const s0 = K.P(A, 5.0, 2.0, th * 0.35); c.fillStyle = soil; c.beginPath(); c.ellipse(s0.x, s0.y, A.tileWidth * 0.5, A.tileHeight * 0.22, 0, 0, Math.PI * 2); c.fill();
        [3, 5, 8, 13, 0].forEach((n, i) => {
            const q = K.P(A, 4.45 + i * 0.27, 2.0, th * 0.35);
            c.strokeStyle = leaf; c.lineWidth = 1.4; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x, q.y - 18); c.stroke();
            const cy = q.y - 20;
            if (!n) { K.text(c, '?', q.x, cy, 9, '#f0e0b0'); return; }
            for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; c.fillStyle = ['#e8c040', '#e86a7a', '#a87ad8', '#f0f0f0'][i % 4]; c.beginPath(); c.ellipse(q.x + Math.cos(a) * 4.4, cy + Math.sin(a) * 4.4, 3, 1.4, a, 0, Math.PI * 2); c.fill(); }
            c.fillStyle = '#7a5a20'; c.beginPath(); c.arc(q.x, cy, 2, 0, Math.PI * 2); c.fill();
        });
    } },
    /* 73. 무너진 울타리 — 기울어진 말뚝과 쓰러진 판자 */
    73: { gx: 8.6, gy: 2.0, size: [1.6, 0.4], markH: 2.3, draw(c, p, A) {
        const th = A.tileHeight;
        for (let i = 0; i < 6; i++) {
            const q = K.P(A, 7.9 + i * 0.28, 2.0), lean = i === 3 ? 0.5 : i === 4 ? -0.3 : 0;
            c.save(); c.translate(q.x, q.y); c.rotate(lean); c.fillStyle = '#8a6a40'; c.fillRect(-2.5, -th * 1.2, 5, th * 1.2);
            c.beginPath(); c.moveTo(-2.5, -th * 1.2); c.lineTo(0, -th * 1.2 - 5); c.lineTo(2.5, -th * 1.2); c.fill(); c.restore();
        }
        const a = K.P(A, 7.9, 2.0, th * 0.8), b = K.P(A, 8.7, 2.0, th * 0.8);
        c.strokeStyle = '#7a5a34'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        const d = K.P(A, 9.0, 2.4); c.save(); c.translate(d.x, d.y); c.rotate(0.3); c.fillStyle = '#7a5a34'; c.fillRect(-22, -2, 44, 4); c.restore();
        K.text(c, '20m', b.x + 10, b.y - 12, 7, '#f0e0b0', 'sans-serif');
    } },
    /* 74. 수련 연못 */
    74: { gx: 10.0, gy: 5.0, size: [1.4, 1.4], markH: 1.6, draw(c, p, A) {
        const tw = A.tileWidth, th = A.tileHeight;
        c.fillStyle = '#6a6a5a'; c.beginPath(); c.ellipse(p.x, p.y, tw * 0.72, th * 0.72, 0, 0, Math.PI * 2); c.fill();
        const g = c.createRadialGradient(p.x, p.y, 4, p.x, p.y, tw * 0.6); g.addColorStop(0, '#2a5a6a'); g.addColorStop(1, '#14303a');
        c.fillStyle = g; c.beginPath(); c.ellipse(p.x, p.y + 1, tw * 0.62, th * 0.6, 0, 0, Math.PI * 2); c.fill();
        [[-14, -4], [8, -8], [14, 6], [-4, 8], [-20, 6], [0, -2]].forEach(([dx, dy], i) => {
            c.fillStyle = leafL; c.beginPath(); c.ellipse(p.x + dx, p.y + dy, 7, 3.4, 0, 0.3, Math.PI * 2); c.lineTo(p.x + dx, p.y + dy); c.fill();
            if (i % 2 === 0) { c.fillStyle = '#f0a8c0'; c.beginPath(); c.arc(p.x + dx, p.y + dy - 2, 2.4, 0, Math.PI * 2); c.fill(); }
        });
    } },
    /* 75. 사과 바구니 — 빈 바구니와 쪽지 */
    75: { gx: 10.0, gy: 8.2, size: [0.5, 0.5], markH: 1.8, draw(c, p, A) {
        const th = A.tileHeight;
        c.fillStyle = '#9a7040'; c.beginPath(); c.moveTo(p.x - 14, p.y - th * 0.7); c.lineTo(p.x + 14, p.y - th * 0.7); c.lineTo(p.x + 10, p.y); c.lineTo(p.x - 10, p.y); c.closePath(); c.fill();
        c.strokeStyle = '#7a5028'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(p.x - 14 + i, p.y - th * 0.7 * (1 - i / 4)); c.lineTo(p.x + 14 - i, p.y - th * 0.7 * (1 - i / 4)); c.stroke(); }
        c.fillStyle = '#5a3a18'; c.beginPath(); c.ellipse(p.x, p.y - th * 0.7, 14, 4, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#9a7040'; c.lineWidth = 2.4; c.beginPath(); c.arc(p.x, p.y - th * 0.7, 12, Math.PI, 0); c.stroke();
        const ap = K.P(A, 9.6, 8.6); c.fillStyle = '#c02a2a'; c.beginPath(); c.arc(ap.x, ap.y - 3, 4, 0, Math.PI * 2); c.fill();
        K.paper(c, p.x + 18, p.y - 2, 0.3, 12, 8, 2);
    } },
    /* 76. 미로 정원 — 3×3 산울타리 미니 미로 */
    76: { gx: 7.4, gy: 9.8, size: [1.5, 1.0], markH: 1.9, draw(c, p, A) {
        const th = A.tileHeight;
        for (let i = 0; i <= 3; i++) {
            K.box(c, A, 6.7 + i * 0.47, 9.8, 0.12, 0.9, 0, th * 0.5, leaf, '#2a5a24', '#22481c');
        }
        [9.35, 10.25].forEach(y => K.box(c, A, 7.4, y, 1.5, 0.12, 0, th * 0.5, leafL, '#2a5a24', '#22481c'));
        const s = K.P(A, 6.8, 10.2, th * 0.55), e = K.P(A, 8.0, 9.4, th * 0.55);
        c.fillStyle = '#ffd860'; c.beginPath(); c.arc(s.x, s.y, 3, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ff6a6a'; c.beginPath(); c.arc(e.x, e.y, 3, 0, Math.PI * 2); c.fill();
    } },
    /* 77. 마른 분수대 — 바닥에 구멍 난 돌 수반 */
    77: { gx: 3.6, gy: 4.6, size: [0.8, 0.8], markH: 2.0, draw(c, p, A) {
        const top = K.cyl(c, A, 3.6, 4.6, 0.38, 0, A.tileHeight * 0.5, '#8a8a7a');
        c.fillStyle = '#4a4a40'; c.beginPath(); c.ellipse(top.x, top.y, A.tileWidth * 0.3, A.tileHeight * 0.28, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(80,140,200,0.5)'; c.beginPath(); c.ellipse(top.x + 4, top.y + 2, 8, 3, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#0a0a08'; c.beginPath(); c.arc(top.x - 6, top.y + 1, 2.4, 0, Math.PI * 2); c.fill();
        const tap = K.P(A, 3.4, 4.3, A.tileHeight * 0.5); c.fillStyle = '#8a8a92'; c.fillRect(tap.x - 2, tap.y - 16, 4, 16); c.fillRect(tap.x - 2, tap.y - 16, 10, 3);
        c.fillStyle = 'rgba(120,190,255,0.7)'; c.fillRect(tap.x + 6, tap.y - 13, 2, 8 + Math.sin(A.now * 0.01) * 2);
    } },
    /* 78. 버려진 벌집 — 받침 위 벌통, 육각 무늬 */
    78: { gx: 4.6, gy: 10.0, size: [0.6, 0.6], markH: 2.4, draw(c, p, A) {
        const th = A.tileHeight;
        K.box(c, A, 4.6, 10.0, 0.5, 0.5, 0, th * 0.4, '#5a4028');
        const b = K.box(c, A, 4.6, 10.0, 0.42, 0.42, th * 0.4, th * 0.9, '#c8a050');
        const f = b.P(4.6, b.y1, th * 0.85);
        const hex = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); };
        hex(f.x, f.y, 4, '#f0c840');
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; hex(f.x + Math.cos(a) * 7.2, f.y + Math.sin(a) * 7.2, 3.6, '#e0b030'); }
        const bz = A.now * 0.004; c.fillStyle = '#2a2010'; [0, 2].forEach(k => { c.beginPath(); c.arc(f.x + Math.cos(bz + k) * 18, f.y - 14 + Math.sin(bz * 1.3 + k) * 6, 1.6, 0, Math.PI * 2); c.fill(); });
    } },
    /* 79. 꺾인 장미 — 장미 덤불과 꺾인 줄기 */
    79: { gx: 2.6, gy: 8.6, size: [0.8, 0.8], markH: 2.0, draw(c, p, A) {
        bush(c, p.x, p.y - 12, 11, '#2a5a24');
        [[-8, -18], [6, -22], [10, -10], [-3, -26]].forEach(([dx, dy]) => { c.fillStyle = '#c02040'; c.beginPath(); c.arc(p.x + dx, p.y + dy, 3.6, 0, Math.PI * 2); c.fill(); });
        const d = K.P(A, 3.1, 9.1); c.save(); c.translate(d.x, d.y); c.rotate(0.6);
        c.strokeStyle = leaf; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-10, 0); c.lineTo(8, 0); c.stroke();
        c.fillStyle = '#8a1a30'; c.beginPath(); c.arc(9, 0, 3.4, 0, Math.PI * 2); c.fill(); c.restore();
        ['갑', '을', '병'].forEach((s, i) => { const q = K.P(A, 2.0 + i * 0.4, 9.5); c.fillStyle = 'rgba(240,230,200,0.85)'; c.fillRect(q.x - 6, q.y - 5, 12, 9); K.text(c, s, q.x, q.y - 0.5, 6, '#3a2418', 'sans-serif'); });
    } },
    /* 80. 분수대 속 동전 — 물이 흐르는 정원 한가운데 분수 */
    80: { gx: 6.8, gy: 5.8, size: [1.3, 1.3], markH: 3.0, draw(c, p, A) {
        const th = A.tileHeight, tw = A.tileWidth;
        const top = K.cyl(c, A, 6.8, 5.8, 0.62, 0, th * 0.4, '#8a8a80');
        c.fillStyle = '#2a5a7a'; c.beginPath(); c.ellipse(top.x, top.y, tw * 0.52, th * 0.5, 0, 0, Math.PI * 2); c.fill();
        [[-14, 2, '#c8c8d0'], [6, 6, '#c9a23a'], [16, -2, '#b87a3a'], [-4, -4, '#c9a23a'], [10, 0, '#c8c8d0'], [-18, -3, '#b87a3a'], [0, 8, '#c9a23a']].forEach(([dx, dy, col]) => { c.fillStyle = col; c.beginPath(); c.ellipse(top.x + dx, top.y + dy, 3, 1.5, 0, 0, Math.PI * 2); c.fill(); });
        const s = K.cyl(c, A, 6.8, 5.8, 0.1, th * 0.4, th * 1.0, '#9a9a90');
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, ph = (A.now * 0.002 + i * 0.3) % 1; c.fillStyle = `rgba(160,210,255,${0.7 - ph * 0.6})`; c.beginPath(); c.arc(s.x + Math.cos(a) * ph * 26, s.y - 10 + ph * ph * 30 - ph * 18, 1.6, 0, Math.PI * 2); c.fill(); }
    } },
};
const DECO = [];

window.ROOM = window.hellZoneRoom('garden', {
    look: LOOK, deco: DECO,
    title: '🥀 HELL 8 · 폐정원',
    introLine: '지하에 정원이…? 천장 틈으로 달빛이 새어 들어와.',

    theme: {
        wallRight: ['#2a3026', '#1c221a'], wallLeft: ['#12160f', '#222a1e'],
        wainRight: '#2a2a20', wainLeft: '#1e1e16', trim: '#4a5a3a', molding: '#5a6a46',
        stripe: 'rgba(120,200,120,0.05)', floor: [52, 58, 38], floorLines: [0.1, 0.18], darkness: 0.6,
        dust: 'rgba(220,255,200,0.45)',
    },
    lights: [
        { gx: 6.8, gy: 6, lift: 2, radius: 2.8, strength: 0.6, glow: 'rgba(170,200,255,0.14)', glowRadius: 2.4 },   // 천장 틈 달빛
        { wallX: 8, lift: 0.7, radius: 1.6, strength: 0.35, glow: 'rgba(160,190,255,0.1)', glowRadius: 1.2 },
    ],
    doorPanel: '#3a3a2a', doorFrame: '#1e1e16',

    drawDecor(ctx, g) {
        const { toScreen, up, lerpP, WH } = g;
        // 금 간 벽
        ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.5;
        [[2, 0.8, 3.2, 0.4], [9.5, 0.9, 10.4, 0.5]].forEach(([a, h0, b, h1]) => {
            const p = up(toScreen(a, 0), WH * h0), q = up(toScreen(b, 0), WH * h1);
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo((p.x + q.x) / 2 + 6, (p.y + q.y) / 2); ctx.lineTo(q.x, q.y); ctx.stroke();
        });
        // 덩굴: 양쪽 벽 위에서 늘어짐
        const vine = (p0, p1, n, seed) => {
            for (let i = 0; i < n; i++) {
                const t = (i + 0.5) / n, base = up(lerpP(p0, p1, t), WH);
                const len = WH * (0.3 + ((i * seed) % 5) * 0.1);
                ctx.strokeStyle = '#3a6a30'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(base.x, base.y);
                ctx.quadraticCurveTo(base.x + 8, base.y + len / 2, base.x - 3, base.y + len); ctx.stroke();
                ctx.fillStyle = '#4a8a3a';
                for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.ellipse(base.x + (k % 2 ? 4 : -3), base.y + len * k / 5, 4, 2.4, k, 0, Math.PI * 2); ctx.fill(); }
            }
        };
        vine(toScreen(0, 0), toScreen(12, 0), 9, 7);
        vine(toScreen(0, 12), toScreen(0, 0), 7, 3);
        // 아치형 빈 창
        const a = up(toScreen(5.6, 0), WH * 0.45), b = up(toScreen(7.4, 0), WH * 0.45);
        ctx.fillStyle = '#121a26';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x, a.y - WH * 0.25);
        ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - WH * 0.55, b.x, b.y - WH * 0.25); ctx.lineTo(b.x, b.y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(230,235,200,0.85)'; ctx.beginPath(); ctx.arc((a.x + b.x) / 2 + 6, (a.y + b.y) / 2 - WH * 0.32, 6, 0, Math.PI * 2); ctx.fill();
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, tileWidth, tileHeight } = g;
        ctx.fillStyle = 'rgba(70,110,50,0.35)';   // 잡초 덤불
        for (let i = 0; i < 26; i++) {
            const p = toScreen(1 + (i * 4.3) % 10.5, 1 + (i * 7.1) % 10.5);
            ctx.beginPath(); ctx.ellipse(p.x, p.y, tileWidth * 0.3, tileHeight * 0.25, 0, 0, Math.PI * 2); ctx.fill();
        }
        const c = toScreen(6.8, 6);   // 달빛 웅덩이
        ctx.fillStyle = 'rgba(190,210,255,0.12)';
        ctx.beginPath(); ctx.ellipse(c.x, c.y, tileWidth * 1.8, tileHeight * 1.8, 0, 0, Math.PI * 2); ctx.fill();
    },
});
})();
