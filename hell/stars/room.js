/* ============================================================
   HELL 9구역: 천문대 (문제 81~90)
   오브젝트는 직접 그린 모형 (common/js/props.js)
   ============================================================ */
(function () {
const K = window.Props;
const brass = '#c9a23a', night = '#1a2040';
const LOOK = {
    /* 81. 낡은 망원경 — 삼각대 위 놋쇠 망원경 */
    81: { gx: 2.6, gy: 2.6, size: [0.7, 0.7], markH: 3.0, draw(c, p, A) {
        const th = A.tileHeight, top = { x: p.x, y: p.y - th * 1.4 };
        c.strokeStyle = '#5a4a3a'; c.lineWidth = 2.4;
        [[-14, 5], [14, 5], [0, -6]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(p.x + dx, p.y + dy); c.lineTo(top.x, top.y); c.stroke(); });
        c.save(); c.translate(top.x, top.y); c.rotate(-0.55);
        c.fillStyle = brass; K.rrect(c, -10, -5, 42, 10, 3); c.fill();
        c.fillStyle = '#8a6a20'; c.fillRect(-16, -3, 8, 6); c.fillStyle = '#a8c8e8'; c.fillRect(31, -4, 3, 8);
        c.restore();
        K.text(c, '1200 / 20', p.x, p.y + 10, 6, '#c8d0f0', 'sans-serif');
    } },
    /* 82. 태양계 모형 — 빈 궤도가 하나 있는 오러리 */
    82: { gx: 6.8, gy: 5.8, size: [1.0, 1.0], markH: 3.2, draw(c, p, A) {
        const th = A.tileHeight;
        const t = K.pedestal(c, A, 6.8, 5.8, { color: '#3a3a5a', h: 0.6, w: 0.6 }).top;
        const q = K.P(A, 6.8, 5.8, t + 16);
        const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, 12); g.addColorStop(0, '#fff6c0'); g.addColorStop(1, 'rgba(255,190,60,0)');
        c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, 12, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffcf40'; c.beginPath(); c.arc(q.x, q.y, 5, 0, Math.PI * 2); c.fill();
        const cols = ['#a0a0a0', '#e0c080', '#4a8ae0', null, '#d0a070'];
        cols.forEach((col, i) => {
            const r = 12 + i * 7;
            c.strokeStyle = 'rgba(200,190,140,0.45)'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(q.x, q.y, r, r * 0.4, 0, 0, Math.PI * 2); c.stroke();
            const a = A.now * 0.001 / (i + 1) + i;
            if (col) { c.fillStyle = col; c.beginPath(); c.arc(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.4, 2 + (i === 4) * 1.5, 0, Math.PI * 2); c.fill(); }
            else K.text(c, '?', q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.4, 8, '#ff8a8a', 'sans-serif');
        });
    } },
    /* 83. 달의 일지 — 독서대 위 달 모양이 그려진 일지 */
    83: { gx: 5.2, gy: 2.2, size: [0.6, 0.5], markH: 2.6, draw(c, p, A) {
        const t = K.lectern(c, A, 5.2, 2.2, '#2a2a40').top;
        const q = K.P(A, 5.2, 2.2, t + 2); K.book(c, q.x, q.y, 20, '#e8e4d0');
        [0, 0.25, 0.5, 0.75].forEach((ph, i) => {
            const x = q.x - 14 + i * 9, y = q.y + 2;
            c.fillStyle = '#d8d0b0'; c.beginPath(); c.arc(x, y, 2.6, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#2a2a3a'; c.beginPath(); c.arc(x + (ph - 0.5) * 6, y, 2.6, 0, Math.PI * 2); c.fill();
        });
    } },
    /* 84. 햇빛의 여행 — 빛줄기를 내는 태양 램프 */
    84: { gx: 8.6, gy: 2.2, size: [0.6, 0.6], markH: 2.9, draw(c, p, A) {
        const t = K.pedestal(c, A, 8.6, 2.2, { color: '#4a4a6a', h: 0.8 }).top;
        const q = K.P(A, 8.6, 2.2, t + 12), pulse = 1 + Math.sin(A.now * 0.003) * 0.1;
        const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, 24 * pulse); g.addColorStop(0, 'rgba(255,220,120,0.9)'); g.addColorStop(1, 'rgba(255,160,40,0)');
        c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, 24 * pulse, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffd040'; c.beginPath(); c.arc(q.x, q.y, 8, 0, Math.PI * 2); c.fill();
        K.text(c, '8:20', q.x, q.y + 16, 6, '#fff0c0', 'monospace');
    } },
    /* 85. 도는 하늘 — 오른쪽 벽의 회전하는 성도 원판 */
    85: { gx: 9.0, gy: 0.35, size: [1.2, 0.5], solid: false, depth: -100, markAt: A => K.P(A, 9.0, 0, A.WH * 1.05), draw(c, p, A) {
        K.wall(c, A, 'right', 9.0, 0.7, (w, H) => {
            const x = w, y = -H * 0.62, r = w * 0.62, rot = A.now * 0.0003;
            c.fillStyle = '#10163a'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
            c.strokeStyle = '#8a8ac0'; c.lineWidth = 2; c.stroke();
            for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); }
            for (let i = 0; i < 18; i++) { const a = rot + i * 2.4, d = r * (0.2 + (i * 37 % 60) / 100); c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.2 + (i % 3) * 0.4, 0, Math.PI * 2); c.fill(); }
            c.fillStyle = '#ffe080'; c.beginPath(); c.arc(x, y, 2.4, 0, Math.PI * 2); c.fill();
        });
    } },
    /* 86. 세계 시계 — 왼쪽 벽, 도시별 시계 두 개 */
    86: { gx: 0.5, gy: 2.8, size: [0.4, 1.4], solid: false, depth: -100, markAt: A => K.P(A, 0, 2.8, A.WH * 1.02), draw(c, p, A) {
        K.wall(c, A, 'left', 2.8, 0.8, (w, H) => {
            [['서울', 21], ['런던', 12]].forEach(([city, hh], i) => {
                const x = w * 0.55 + i * w * 0.9, y = -H * 0.66;
                K.clockFace(c, x, y, w * 0.3, hh, 0, { face: '#e8e4d8', rim: brass });
                K.text(c, city, x, y + w * 0.45, 8, '#d8d8f0', 'sans-serif');
            });
        });
    } },
    /* 87. 별 좌표 암호 — 탁자 위 좌표 글자판 */
    87: { gx: 10.2, gy: 6.4, size: [0.9, 0.6], markH: 2.3, draw(c, p, A) {
        const t = K.table(c, A, 10.2, 6.4, 0.9, 0.6, { color: '#2a2a40' }).top;
        const q = K.P(A, 10.2, 6.4, t);
        c.fillStyle = '#e8e0c8'; c.fillRect(q.x - 18, q.y - 12, 36, 22);
        const L = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
        for (let i = 0; i < 25; i++) K.text(c, L[i], q.x - 14 + (i % 5) * 7, q.y - 8 + Math.floor(i / 5) * 4, 3.4, '#2a2a40', 'sans-serif');
        K.paper(c, q.x + 14, q.y + 8, 0.2, 18, 7, 0, '#f2ead0'); K.text(c, '43 44 11 42', q.x + 14, q.y + 8, 3.6, '#8a1a1a', 'monospace');
    } },
    /* 88. 공전 궤도 — 바닥에 그려진 궤도와 지구 */
    88: { gx: 9.4, gy: 9.4, size: [1.2, 1.2], solid: false, depth: -50, markH: 1.4, draw(c, p, A) {
        const tw = A.tileWidth, th = A.tileHeight;
        c.strokeStyle = 'rgba(180,190,255,0.5)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(p.x, p.y, tw * 0.55, th * 0.55, 0, 0, Math.PI * 2); c.stroke();
        c.fillStyle = 'rgba(255,210,90,0.8)'; c.beginPath(); c.arc(p.x, p.y, 4, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(180,190,255,0.25)'; c.beginPath(); c.moveTo(p.x, p.y); c.ellipse(p.x, p.y, tw * 0.55, th * 0.55, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 / 5); c.closePath(); c.fill();
        const a = A.now * 0.0006; c.fillStyle = '#4a8ae0'; c.beginPath(); c.arc(p.x + Math.cos(a) * tw * 0.55, p.y + Math.sin(a) * th * 0.55, 3.4, 0, Math.PI * 2); c.fill();
        K.text(c, '73일', p.x + 18, p.y - 6, 7, '#d8d8ff', 'sans-serif');
    } },
    /* 89. 별자리 잇기 — 이젤 위 별 8개 그림 */
    89: { gx: 6.0, gy: 10.2, size: [0.6, 0.5], markH: 2.8, draw(c, p, A) {
        const th = A.tileHeight;
        c.strokeStyle = '#5a4a3a'; c.lineWidth = 2;
        [[-10, 4], [10, 4], [0, -5]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(p.x + dx, p.y + dy); c.lineTo(p.x, p.y - th * 1.8); c.stroke(); });
        const y = p.y - th * 1.0;
        c.fillStyle = '#10163a'; c.fillRect(p.x - 18, y - 28, 36, 28); c.strokeStyle = '#8a6a3a'; c.strokeRect(p.x - 18, y - 28, 36, 28);
        const st = [[-12, -22], [-2, -24], [10, -20], [-8, -10], [4, -12], [12, -6], [-12, -4], [0, -4]];
        c.strokeStyle = 'rgba(200,210,255,0.4)'; c.lineWidth = 0.5;
        st.forEach(([x1, y1], i) => st.slice(i + 1).forEach(([x2, y2]) => { c.beginPath(); c.moveTo(p.x + x1, y + y1); c.lineTo(p.x + x2, y + y2); c.stroke(); }));
        c.fillStyle = '#fffbe0'; st.forEach(([x1, y1]) => { c.beginPath(); c.arc(p.x + x1, y + y1, 1.6, 0, Math.PI * 2); c.fill(); });
    } },
    /* 90. 천체 달력 — 책상 위 찢긴 탁상 달력 */
    90: { gx: 3.0, gy: 8.6, size: [0.8, 0.5], markH: 2.4, draw(c, p, A) {
        const t = K.table(c, A, 3.0, 8.6, 0.8, 0.5, { color: '#2a2a40' }).top;
        const q = K.P(A, 3.0, 8.6, t);
        c.fillStyle = '#3a3a4a'; c.beginPath(); c.moveTo(q.x - 14, q.y); c.lineTo(q.x - 10, q.y - 22); c.lineTo(q.x + 10, q.y - 22); c.lineTo(q.x + 14, q.y); c.closePath(); c.fill();
        c.fillStyle = '#f2ead8'; c.fillRect(q.x - 10, q.y - 20, 20, 18);
        c.fillStyle = '#b02020'; c.fillRect(q.x - 10, q.y - 20, 20, 5); K.text(c, '1/1 일', q.x, q.y - 17.5, 4, '#fff', 'sans-serif');
        K.text(c, '2/29', q.x, q.y - 9, 6, '#2a2a40', 'sans-serif');
        K.paper(c, q.x + 18, q.y + 2, 0.5, 12, 9, 0, '#e8e0c8');
    } },
};
const DECO = [];

window.ROOM = window.hellZoneRoom('stars', {
    look: LOOK, deco: DECO,
    title: '🔭 HELL 9 · 천문대',
    introLine: '지하인데 천장에 별이 가득해… 그림일까, 진짜일까?',

    theme: {
        wallRight: ['#141a3a', '#0c1028'], wallLeft: ['#080a1c', '#121836'],
        wainRight: '#1a1a30', wainLeft: '#121224', trim: '#6a6aa0', molding: '#8a8ac0',
        stripe: 'rgba(160,170,255,0.04)', floor: [32, 34, 52], darkness: 0.58,
        dust: 'rgba(220,220,255,0.6)',
    },
    lights: [
        { gx: 6.8, gy: 6, lift: 0.4, radius: 2.4, strength: 0.6, glow: 'rgba(140,150,255,0.18)', glowRadius: 2 },
    ],
    doorPanel: '#2a2a46', doorFrame: '#121224',

    drawDecor(ctx, g) {
        const { toScreen, poly, up, lerpP, WH } = g;
        // 벽 전체에 별 + 별자리 선
        const stars = (p0, p1, seed) => {
            for (let i = 0; i < 40; i++) {
                const t = ((i * 37 + seed) % 100) / 100, h = WH * (0.42 + ((i * 53 + seed) % 55) / 100);
                const p = up(lerpP(p0, p1, t), h);
                ctx.fillStyle = `rgba(255,255,230,${0.35 + (i % 4) * 0.15})`;
                ctx.beginPath(); ctx.arc(p.x, p.y, 0.8 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill();
            }
        };
        stars(toScreen(0, 0), toScreen(12, 0), 3); stars(toScreen(0, 12), toScreen(0, 0), 11);
        // 북두칠성
        const dip = [[2.2, 0.82], [3, 0.78], [3.7, 0.8], [4.3, 0.74], [4.6, 0.62], [5.5, 0.6], [5.6, 0.72]];
        const pts = dip.map(([x, h]) => up(toScreen(x, 0), WH * h));
        ctx.strokeStyle = 'rgba(200,210,255,0.45)'; ctx.lineWidth = 1;
        ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.lineTo(pts[3].x, pts[3].y); ctx.stroke();
        ctx.fillStyle = '#fffbe0'; pts.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill(); });
        // 왼쪽 벽 초승달
        const m = up(toScreen(0, 10.8), WH * 0.75);
        ctx.fillStyle = '#f2ecc8'; ctx.beginPath(); ctx.arc(m.x, m.y, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#10142e'; ctx.beginPath(); ctx.arc(m.x + 6, m.y - 4, 12, 0, Math.PI * 2); ctx.fill();
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, tileWidth, tileHeight } = g;
        const c = toScreen(6.8, 6);   // 바닥 나침반
        ctx.strokeStyle = 'rgba(160,170,255,0.4)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(c.x, c.y, tileWidth * 1.7, tileHeight * 1.7, 0, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 8; i++) {
            const a = i / 8 * Math.PI * 2, r = i % 2 ? 1.0 : 1.6;
            ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.cos(a) * tileWidth * r, c.y + Math.sin(a) * tileHeight * r); ctx.stroke();
        }
    },
});
})();
