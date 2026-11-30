/* ============================================================
   HELL 2구역: 연금술실 (문제 11~20) — 오브젝트는 직접 그린 모형 (common/js/props.js)
   ============================================================ */
(function () {
const K = window.Props;
const glass = 'rgba(200,230,240,0.35)';

const LOOK = {
    /* 11. 황금 저울 — 탁자 위 양팔저울과 금덩이 9개 */
    11: { gx: 4.4, gy: 2.0, size: [1.2, 0.7], markH: 2.7, draw(c, p, A) {
        const t = K.table(c, A, 4.4, 2.0, 1.2, 0.7, { color: '#6a4424' }).top;
        const b = K.P(A, 4.25, 2.0, t);
        c.fillStyle = '#b8902a'; c.fillRect(b.x - 2, b.y - 34, 4, 34); c.fillRect(b.x - 8, b.y - 3, 16, 3);
        const tilt = Math.sin(A.now * 0.002) * 0.08 + 0.1;
        c.save(); c.translate(b.x, b.y - 34); c.rotate(tilt);
        c.fillRect(-24, -1.5, 48, 3);
        [-22, 22].forEach(x => { c.strokeStyle = '#8a7030'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 7, 16); c.moveTo(x, 0); c.lineTo(x + 7, 16); c.stroke();
            c.save(); c.translate(x, 17); c.rotate(-tilt); c.fillStyle = '#c9a23a'; c.beginPath(); c.ellipse(0, 0, 9, 2.6, 0, 0, Math.PI * 2); c.fill(); c.restore(); });
        c.restore();
        for (let i = 0; i < 9; i++) { const q = K.P(A, 4.6 + (i % 3) * 0.1, 1.85 + Math.floor(i / 3) * 0.1, t); c.fillStyle = i === 4 ? '#ffd860' : '#e0b840'; c.fillRect(q.x - 3, q.y - 3, 6, 3); }
    } },
    /* 12. 두 개의 플라스크 — 실험대 위 5L·3L 플라스크와 수도꼭지 */
    12: { gx: 7.6, gy: 2.0, size: [1.3, 0.7], markH: 2.6, draw(c, p, A) {
        const t = K.table(c, A, 7.6, 2.0, 1.3, 0.7, { color: '#5a4a3a' }).top;
        const a = K.P(A, 7.3, 2.05, t), b = K.P(A, 7.95, 2.0, t);
        K.flask(c, a.x, a.y, 13, 'rgba(70,150,230,0.75)', 0.25); K.text(c, '5L', a.x, a.y - 13, 8, '#fff', 'sans-serif');
        K.flask(c, b.x, b.y, 9, 'rgba(70,150,230,0.75)', 0.0); K.text(c, '3L', b.x, b.y - 9, 7, '#fff', 'sans-serif');
        const tp = K.P(A, 7.0, 1.7, t);
        c.fillStyle = '#9a9aa2'; c.fillRect(tp.x - 2, tp.y - 30, 4, 30); c.fillRect(tp.x - 2, tp.y - 30, 14, 4); c.fillRect(tp.x + 9, tp.y - 30, 4, 8);
        c.fillStyle = 'rgba(120,190,255,0.7)'; c.fillRect(tp.x + 10, tp.y - 22, 2, 6 + Math.sin(A.now * 0.01) * 2);
    } },
    /* 13. 원소 주기표 조각 — 왼쪽 벽 포스터, 세 칸에 빨간 동그라미 */
    13: { gx: 0.4, gy: 3.0, size: [0.4, 1.3], solid: false, depth: -100, markAt: A => K.P(A, 0, 3.0, A.WH * 0.98), draw(c, p, A) {
        K.wall(c, A, 'left', 3.0, 0.75, (w, H) => {
            c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(w * 0.1, -H * 0.88); c.lineTo(w * 1.9, -H * 0.88); c.lineTo(w * 1.9, -H * 0.55); c.lineTo(w * 1.6, -H * 0.45); c.lineTo(w * 0.1, -H * 0.45); c.closePath(); c.fill();
            const cw = w * 1.7 / 12, ch = H * 0.38 / 6;
            for (let r = 0; r < 6; r++) for (let k = 0; k < 12; k++) {
                if (r === 0 && k > 0 && k < 11) continue;
                if (r > 3 && k > 9 - r) continue;
                c.strokeStyle = 'rgba(80,60,40,0.5)'; c.lineWidth = 0.6; c.strokeRect(w * 0.15 + k * cw, -H * 0.86 + r * ch, cw - 1, ch - 1);
            }
            c.strokeStyle = '#c02020'; c.lineWidth = 1.6;
            [[1, 5], [8, 3], [10, 1]].forEach(([k, r]) => { c.beginPath(); c.arc(w * 0.15 + k * cw + cw / 2, -H * 0.86 + r * ch + ch / 2, cw * 0.7, 0, Math.PI * 2); c.stroke(); });
        });
    } },
    /* 14. 증류기 — 화로 위 구리 솥, 관, 받는 플라스크 */
    14: { gx: 10.2, gy: 3.8, size: [0.9, 0.9], markH: 3.0, draw(c, p, A) {
        const th = A.tileHeight;
        K.box(c, A, 10.2, 3.8, 0.7, 0.7, 0, th * 0.5, '#3a3a40');
        const f = K.P(A, 10.2, 3.8, th * 0.5);
        c.fillStyle = `rgba(255,${120 + Math.sin(A.now * 0.02) * 40 | 0},40,0.85)`; c.beginPath(); c.ellipse(f.x, f.y - 3, 10, 5, 0, 0, Math.PI * 2); c.fill();
        const top = K.cyl(c, A, 10.2, 3.8, 0.24, th * 0.6, th * 0.9, '#b8682a');
        c.strokeStyle = '#b8682a'; c.lineWidth = 3; c.beginPath(); c.moveTo(top.x, top.y - 4); c.quadraticCurveTo(top.x - 30, top.y - 30, top.x - 44, top.y + 8); c.stroke();
        const r = K.P(A, 9.6, 4.6, 0); K.flask(c, r.x - 4, r.y, 8, 'rgba(240,200,80,0.8)', 0.4);
    } },
    /* 15. 엎질러진 잉크병 — 작은 책상, 쓰러진 잉크병, 바닥까지 번진 얼룩 */
    15: { gx: 10.0, gy: 7.0, size: [1.0, 0.6], markH: 2.1, draw(c, p, A) {
        K.decal(c, A, 10.4, 7.6, 0.4, 0.3, 'rgba(30,50,140,0.55)', 0.3);
        const t = K.table(c, A, 10.0, 7.0, 1.0, 0.6, { color: '#5a3a24' }).top;
        const q = K.P(A, 10.0, 7.0, t);
        c.fillStyle = 'rgba(30,50,160,0.7)'; c.beginPath(); c.ellipse(q.x + 8, q.y + 2, 14, 5, 0.2, 0, Math.PI * 2); c.fill();
        c.save(); c.translate(q.x - 4, q.y - 3); c.rotate(-1.2); c.fillStyle = '#1a2a6a'; K.rrect(c, -5, -10, 10, 12, 2); c.fill(); c.fillStyle = '#222'; c.fillRect(-2, -14, 4, 4); c.restore();
        K.paper(c, q.x - 14, q.y + 2, -0.2, 14, 10, 2);
    } },
    /* 16. 연금술 원소식 — 왼쪽 벽 칠판 */
    16: { gx: 0.4, gy: 9.0, size: [0.4, 1.4], solid: false, depth: -100, markAt: A => K.P(A, 0, 9.0, A.WH * 0.98), draw(c, p, A) {
        K.wall(c, A, 'left', 9.0, 0.8, (w, H) => {
            K.board(c, w, H, 0.45, 0.88, '#6a4a2a', '#203024');
            const row = (y, items, tail) => {
                let x = w * 0.3;
                items.forEach(it => {
                    if (it === '🔥') { c.fillStyle = '#ff8a3a'; c.beginPath(); c.moveTo(x, y + 5); c.quadraticCurveTo(x - 6, y - 2, x, y - 8); c.quadraticCurveTo(x + 6, y - 2, x, y + 5); c.fill(); }
                    else if (it === '💧') { c.fillStyle = '#6ab8ff'; c.beginPath(); c.moveTo(x, y - 7); c.quadraticCurveTo(x + 6, y + 2, x, y + 5); c.quadraticCurveTo(x - 6, y + 2, x, y - 7); c.fill(); }
                    else if (it === '🌿') { c.fillStyle = '#6ad86a'; c.beginPath(); c.ellipse(x, y, 3, 6, 0.6, 0, Math.PI * 2); c.fill(); }
                    else K.text(c, it, x, y, 10, '#f0f0e0', 'sans-serif');
                    x += w * 0.17;
                });
                K.text(c, tail, x + w * 0.1, y, 10, '#f0f0e0', 'sans-serif');
            };
            row(-H * 0.8, ['🔥', '+', '🔥', '+', '🔥'], '= 21');
            row(-H * 0.7, ['🔥', '+', '💧'], '= 11');
            row(-H * 0.6, ['💧', '−', '🌿'], '= 1');
            row(-H * 0.5, ['🌿', '×', '💧', '+', '🔥'], '= ?');
        });
    } },
    /* 17. 붕괴하는 시약 — 시험관 거치대 (양이 반씩 줄어듦) */
    17: { gx: 8.2, gy: 10.0, size: [1.2, 0.5], markH: 2.3, draw(c, p, A) {
        const t = K.table(c, A, 8.2, 10.0, 1.2, 0.5, { color: '#4a3a2a' }).top;
        const levels = [1, 0.5, 0.25, 0.125, 0.0625, 0.03];
        levels.forEach((lv, i) => {
            const q = K.P(A, 7.75 + i * 0.18, 10.0, t);
            c.fillStyle = glass; c.fillRect(q.x - 3, q.y - 26, 6, 26);
            c.fillStyle = 'rgba(180,90,220,0.85)'; c.fillRect(q.x - 3, q.y - 26 * lv, 6, 26 * lv);
            c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 0.6; c.strokeRect(q.x - 3, q.y - 26, 6, 26);
        });
    } },
    /* 18. 연금술사의 마방진 — 바닥에 새겨진 4×4 숫자판 */
    18: { gx: 6.8, gy: 5.6, size: [1.6, 1.6], solid: false, depth: -50, markH: 1.4, draw(c, p, A) {
        const nums = [16, 3, 2, 13, 5, 10, 11, 8, 9, 6, 7, 12, 4, 15, 14, 1];
        for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
            const x = 6.2 + k * 0.4, y = 5.0 + r * 0.4;
            const a = K.P(A, x - 0.18, y - 0.18), b = K.P(A, x + 0.18, y - 0.18), d = K.P(A, x + 0.18, y + 0.18), e = K.P(A, x - 0.18, y + 0.18);
            c.fillStyle = (r + k) % 2 ? 'rgba(80,200,140,0.18)' : 'rgba(80,200,140,0.3)'; K.poly(c, [a, b, d, e]); c.fill();
            const m = K.P(A, x, y); K.text(c, String(nums[r * 4 + k]), m.x, m.y, 8, 'rgba(200,255,220,0.85)', 'sans-serif');
        }
    } },
    /* 19. 연금술 일지 — 독서대 위 펼친 일지 */
    19: { gx: 3.2, gy: 8.2, size: [0.6, 0.5], markH: 2.5, draw(c, p, A) {
        const t = K.lectern(c, A, 3.2, 8.2).top;
        const q = K.P(A, 3.2, 8.2, t + 2); K.book(c, q.x, q.y, 18);
        K.text(c, '1/1 월', q.x - 9, q.y + 1, 5, '#8a1a1a', 'sans-serif');
    } },
    /* 20. 현자의 돌 조각 — 돌 받침대 위 빛나는 붉은 돌 */
    20: { gx: 5.0, gy: 10.0, size: [0.7, 0.7], markH: 2.9, draw(c, p, A) {
        const t = K.pedestal(c, A, 5.0, 10.0, { color: '#6a6a70' }).top;
        const q = K.P(A, 5.0, 10.0, t + 10 + Math.sin(A.now * 0.003) * 3);
        const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, 20); g.addColorStop(0, 'rgba(255,60,60,0.6)'); g.addColorStop(1, 'rgba(255,60,60,0)');
        c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, 20, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#d02040'; c.beginPath(); c.moveTo(q.x, q.y - 10); c.lineTo(q.x + 7, q.y); c.lineTo(q.x, q.y + 9); c.lineTo(q.x - 7, q.y); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,200,200,0.7)'; c.beginPath(); c.moveTo(q.x, q.y - 10); c.lineTo(q.x + 7, q.y); c.lineTo(q.x, q.y - 2); c.closePath(); c.fill();
    } },
};

const DECO = [
    { id: 'cauldron', gx: 2.8, gy: 3.8, size: [0.9, 0.9], draw(c, p, A) {   // 끓는 가마솥
        const th = A.tileHeight;
        c.fillStyle = `rgba(255,120,40,${0.5 + Math.sin(A.now * 0.02) * 0.2})`; c.beginPath(); c.ellipse(p.x, p.y, 16, 7, 0, 0, Math.PI * 2); c.fill();
        const top = K.cyl(c, A, 2.8, 3.8, 0.4, th * 0.2, th * 0.8, '#2a2a2e');
        c.fillStyle = '#4ad870'; c.beginPath(); c.ellipse(top.x, top.y + 1, A.tileWidth * 0.34, A.tileHeight * 0.32, 0, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 4; i++) { const ph = (A.now * 0.001 + i * 0.7) % 1; c.fillStyle = `rgba(150,255,170,${1 - ph})`; c.beginPath(); c.arc(top.x - 10 + i * 7, top.y - ph * 22, 2 + ph * 2, 0, Math.PI * 2); c.fill(); }
    } },
];

window.ROOM = window.hellZoneRoom('alchemy', {
    title: '⚗️ HELL 2 · 연금술실',
    introLine: '약품 냄새가 코를 찔러… 가마솥이 아직도 끓고 있어.',
    look: LOOK, deco: DECO,

    theme: {
        wallRight: ['#1e2a22', '#141e18'], wallLeft: ['#0e1610', '#1a261e'],
        wainRight: '#2a2216', wainLeft: '#1e180e', trim: '#6a5a2a', molding: '#7a6a30',
        stripe: 'rgba(120,255,160,0.04)', floor: [50, 44, 34], darkness: 0.62,
        dust: 'rgba(160,255,190,0.45)',
    },
    lights: [
        { gx: 2.8, gy: 3.8, lift: 1, radius: 2.2, strength: 0.7, flicker: true, glow: 'rgba(80,255,140,0.22)', glowRadius: 1.8 },
        { gx: 6.8, gy: 5.6, lift: 0.2, radius: 2, strength: 0.5, glow: 'rgba(80,220,150,0.12)', glowRadius: 1.6 },
        { wallX: 6.4, lift: 0.55, radius: 1.6, strength: 0.45, glow: 'rgba(120,200,255,0.12)', glowRadius: 1.2 },
    ],
    doorPanel: '#3a3226', doorFrame: '#2a2216',

    drawDecor(ctx, g) {
        const { toScreen, poly, up, lerpP, WH } = g;
        // 오른쪽 벽: 약품 선반 두 개 (높은 곳)
        [[1.2, 4.6], [8.4, 11.2]].forEach(([a0, a1]) => {
            const p0 = toScreen(a0, 0), p1 = toScreen(a1, 0);
            const colors = ['#3fd27a', '#d24f3f', '#3f8ad2', '#d2b83f', '#a03fd2', '#3fd2c6'];
            [0.66, 0.86].forEach((hgt, r) => {
                ctx.strokeStyle = '#5a4020'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(p0.x, p0.y - WH * hgt); ctx.lineTo(p1.x, p1.y - WH * hgt); ctx.stroke();
                for (let k = 0; k < 7; k++) {
                    const m = lerpP(p0, p1, (k + 0.5) / 7);
                    ctx.fillStyle = colors[(k + r * 2) % colors.length] + 'cc';
                    ctx.beginPath(); ctx.ellipse(m.x, m.y - WH * hgt - 7, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(m.x - 1.5, m.y - WH * hgt - 18, 3, 6);
                }
            });
        });
        // 창문 (푸른 빛)
        const w0 = toScreen(5.6, 0), w1 = toScreen(7.2, 0);
        ctx.fillStyle = '#18324a'; poly([up(w0, WH * 0.5), up(w1, WH * 0.5), up(w1, WH * 0.88), up(w0, WH * 0.88)]); ctx.fill();
        ctx.strokeStyle = '#2a2216'; ctx.lineWidth = 3; poly([up(w0, WH * 0.5), up(w1, WH * 0.5), up(w1, WH * 0.88), up(w0, WH * 0.88)]); ctx.stroke();
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, tileWidth, tileHeight } = g;
        const c = toScreen(6.8, 5.6);
        ctx.strokeStyle = 'rgba(120,255,160,0.35)'; ctx.lineWidth = 2;
        [1.5, 1.2].forEach(r => { ctx.beginPath(); ctx.ellipse(c.x, c.y, tileWidth * r, tileHeight * r, 0, 0, Math.PI * 2); ctx.stroke(); });
    },
});
})();
