/* ============================================================
   HELL 4구역: 보관소 (문제 31~40 + 읽을거리 「잿빛 연대기」)
   오브젝트는 직접 그린 모형 (common/js/props.js)
   ============================================================ */
(function () {
const K = window.Props;
const LOOK = {
    /* 31. 상자 번호표 — 번호가 붙은 보관 상자 더미 */
    31: { gx: 2.2, gy: 2.2, size: [1.0, 0.9], markH: 2.0, draw(c, p, A) {
        const s = 0.42, z = s * A.tileWidth * 0.55;
        [[1.95, 2.0, 0, '3'], [2.45, 2.0, 0, '7'], [1.95, 2.45, 0, '15'], [2.2, 2.2, z, '31'], [2.45, 2.45, 0, '?']].forEach(([x, y, z0, n]) => {
            const b = K.crate(c, A, x, y, s, z0, n === '?' ? '#6a5030' : '#8a6a3a');
            const q = b.P((b.x0 + b.x1) / 2, b.y1, z0 + z * 0.5);
            c.fillStyle = '#f2e8d0'; c.fillRect(q.x - 7, q.y - 5, 14, 9); K.text(c, n, q.x, q.y, 7, '#3a2418', 'sans-serif');
        });
    } },
    /* 32. 뒤집힌 알파벳 문서 — 책상 위 문서와 확대경 */
    32: { gx: 4.8, gy: 2.0, size: [1.2, 0.6], markH: 2.1, draw(c, p, A) {
        const t = K.table(c, A, 4.8, 2.0, 1.2, 0.6).top;
        const q = K.P(A, 4.7, 2.0, t);
        K.paper(c, q.x, q.y, -0.15, 24, 15, 0); K.text(c, 'HVXIVG', q.x, q.y, 7, '#3a2418', 'monospace');
        const m = K.P(A, 5.15, 1.9, t);
        c.strokeStyle = '#b8902a'; c.lineWidth = 2; c.beginPath(); c.arc(m.x, m.y - 4, 6, 0, Math.PI * 2); c.stroke();
        c.fillStyle = 'rgba(200,230,255,0.35)'; c.fill(); c.strokeStyle = '#5a3a1e'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(m.x + 4, m.y); c.lineTo(m.x + 11, m.y + 5); c.stroke();
    } },
    /* 33. 쪽수 매기기 — 탁자 위 두꺼운 필사본 더미 */
    33: { gx: 9.6, gy: 2.4, size: [1.0, 0.6], markH: 2.2, draw(c, p, A) {
        const t = K.table(c, A, 9.6, 2.4, 1.0, 0.6, { color: '#5a3a24' }).top;
        ['#7a2f2f', '#2f5a4a', '#5a4a2a', '#3a3a6a'].forEach((col, i) => K.box(c, A, 9.5 + (i % 2) * 0.04, 2.4, 0.5, 0.36, t + i * 5, 5, '#e8dcc0', col, K.shade(col, 0.7)));
        const q = K.P(A, 9.85, 2.35, t); K.book(c, q.x, q.y, 14);
        K.text(c, '…99 100', q.x, q.y + 1, 5, '#3a2418', 'sans-serif');
    } },
    /* 34. 숫자 편지 — 우편함 위 봉투 */
    34: { gx: 10.2, gy: 5.0, size: [0.6, 0.6], markH: 2.1, draw(c, p, A) {
        const th = A.tileHeight;
        const b = K.box(c, A, 10.2, 5.0, 0.5, 0.5, 0, th * 1.2, '#7a2a2a');
        const s = b.P(b.x0 + 0.05, (b.y0 + b.y1) / 2, th * 0.9);
        c.fillStyle = '#1a0a0a'; c.fillRect(s.x - 1, s.y - 2, 12, 3);
        const q = K.P(A, 10.2, 5.0, b.top);
        c.fillStyle = '#f2e8d0'; c.save(); c.translate(q.x, q.y - 2); c.rotate(-0.2); c.fillRect(-11, -7, 22, 13);
        c.strokeStyle = 'rgba(80,50,20,0.6)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-11, -7); c.lineTo(0, 0); c.lineTo(11, -7); c.stroke();
        K.text(c, '8·5·12·12', 0, 3, 5, '#8a1a1a', 'sans-serif'); c.restore();
    } },
    /* 35. 대출 기록부 — 사서 카운터 위 기록부와 도장 */
    35: { gx: 8.2, gy: 10.0, size: [1.6, 0.6], markH: 2.1, draw(c, p, A) {
        const th = A.tileHeight;
        const b = K.box(c, A, 8.2, 10.0, 1.6, 0.6, 0, th * 1.1, '#6a4424');
        const q = K.P(A, 8.0, 10.0, b.top); K.book(c, q.x, q.y, 18);
        const st = K.P(A, 8.7, 9.95, b.top);
        c.fillStyle = '#5a3a1e'; c.fillRect(st.x - 3, st.y - 10, 6, 8); c.fillStyle = '#b02020'; c.fillRect(st.x - 5, st.y - 3, 10, 3);
        K.candle(c, K.P(A, 7.45, 9.9, b.top).x, K.P(A, 7.45, 9.9, b.top).y, 8, A.now);
    } },
    /* 36. 책벌레의 길 — 받침대 위 책 세 권 (구멍 뚫림) */
    36: { gx: 5.4, gy: 10.2, size: [0.8, 0.5], markH: 2.3, draw(c, p, A) {
        const t = K.table(c, A, 5.4, 10.2, 0.8, 0.5, { h: 0.6, color: '#4a2e16' }).top;
        ['#7a2f2f', '#2f5a4a', '#3a3a6a'].forEach((col, i) => {
            const b = K.box(c, A, 5.17 + i * 0.23, 10.2, 0.2, 0.36, t, A.tileHeight * 1.1, K.shade(col, 1.2), col, K.shade(col, 0.7));
            const sp = b.P((b.x0 + b.x1) / 2, b.y1, t + A.tileHeight * 0.75);
            K.text(c, String(i + 1), sp.x, sp.y, 7, '#f0e0b0', 'serif');
            const h = b.P((b.x0 + b.x1) / 2, b.y1, t + A.tileHeight * 0.4); c.fillStyle = '#0a0604'; c.beginPath(); c.arc(h.x, h.y, 1.8, 0, Math.PI * 2); c.fill();
        });
        const w = K.P(A, 5.75, 10.2, t + A.tileHeight * 0.45); c.fillStyle = '#c8d070'; c.beginPath(); c.ellipse(w.x + 3, w.y, 4, 1.8, 0, 0, Math.PI * 2); c.fill();
    } },
    /* 37. 점과 선의 전보 — 전신기와 종이 테이프 */
    37: { gx: 2.8, gy: 9.0, size: [1.0, 0.6], markH: 2.0, draw(c, p, A) {
        const t = K.table(c, A, 2.8, 9.0, 1.0, 0.6, { color: '#5a3a24' }).top;
        K.box(c, A, 2.7, 9.0, 0.4, 0.3, t, 8, '#2a2a2e');
        const k = K.P(A, 2.7, 9.0, t + 8);
        c.fillStyle = '#b8902a'; c.fillRect(k.x - 9, k.y - 3, 18, 3); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(k.x + 9, k.y - 4, 3, 0, Math.PI * 2); c.fill();
        const tp = K.P(A, 3.1, 9.05, t);
        c.fillStyle = '#f2ead8'; c.fillRect(tp.x - 4, tp.y - 3, 26, 5);
        c.fillStyle = '#1a1a1a'; [0, 5, 10, 15, 19, 22].forEach((x, i) => c.fillRect(tp.x - 2 + x, tp.y - 1.5, i % 3 === 2 ? 1.5 : 4, 1.5));
    } },
    /* 38. 한 칸 밀린 타자기 */
    38: { gx: 3.8, gy: 4.4, size: [0.9, 0.6], markH: 2.1, draw(c, p, A) {
        const t = K.table(c, A, 3.8, 4.4, 0.9, 0.6, { color: '#4a2e16' }).top;
        K.box(c, A, 3.8, 4.45, 0.5, 0.36, t, 7, '#2a2a30');
        const q = K.P(A, 3.8, 4.45, t + 7);
        for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { c.fillStyle = '#e8e0d0'; c.beginPath(); c.arc(q.x - 10 + k * 4 + r * 1.5, q.y - 2 + r * 2.5, 1.2, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = '#f2ead8'; c.fillRect(q.x - 8, q.y - 16, 16, 11); K.text(c, 'NPPL', q.x, q.y - 10, 6, '#2a1a10', 'monospace');
    } },
    /* 39. 보관 선반 — 칸마다 상자 수가 다른 낮은 선반 */
    39: { gx: 10.2, gy: 8.0, size: [0.5, 1.4], markH: 2.7, draw(c, p, A) {
        const b = K.shelf(c, A, 10.2, 8.0, 0.5, 1.4, 3, { h: 1.9 });
        const counts = [[1, 4], [9, 16], [25, '?']];
        counts.forEach((row, r) => row.forEach((n, k) => {
            const q = b.P(b.x1, 7.55 + k * 0.6, A.tileHeight * 1.9 * (r + 0.15) / 3 + 2);
            c.fillStyle = '#8a6a3a'; c.fillRect(q.x - 6, q.y - 9, 12, 9); K.text(c, String(n), q.x, q.y - 4, 6, '#f2e8d0', 'sans-serif');
        }));
    } },
    /* 40. 도서관의 무게 — 큰 저울 위 책 */
    40: { gx: 6.8, gy: 5.8, size: [0.7, 0.7], markH: 2.5, draw(c, p, A) {
        const th = A.tileHeight;
        K.box(c, A, 6.8, 5.8, 0.6, 0.6, 0, th * 0.25, '#3a3a40');
        c.fillStyle = '#5a5a62'; c.fillRect(p.x - 2, p.y - th * 1.6, 4, th * 1.4);
        const top = K.P(A, 6.8, 5.8, th * 1.6);
        c.fillStyle = '#b8902a'; c.beginPath(); c.ellipse(top.x, top.y, 18, 6, 0, 0, Math.PI * 2); c.fill();
        K.box(c, A, 6.8, 5.8, 0.4, 0.28, th * 1.62, 6, '#e8dcc0', '#7a2f2f', '#5a2020');
        const d = K.P(A, 6.8, 5.8, th * 0.8);
        c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(d.x, d.y, 9, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#b02020'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x + 6, d.y - 5); c.stroke();
        K.text(c, 'LIBRARY', top.x, top.y - 10, 5, '#f0e0b0', 'sans-serif');
    } },
    /* 읽을거리: 잿빛 연대기 — 촛불 켜진 독서대 */
    'read-ashen': { gx: 7.2, gy: 2.4, size: [0.6, 0.5], markH: 2.4, draw(c, p, A) {
        const t = K.lectern(c, A, 7.2, 2.4, '#3a2410').top;
        const q = K.P(A, 7.2, 2.4, t + 2); K.book(c, q.x, q.y, 20, '#e0d4b8');
        const cd = K.P(A, 7.5, 2.25, t); K.candle(c, cd.x, cd.y, 9, A.now);
    } },
};
const DECO = [];

window.ROOM = window.hellZoneRoom('archive', {
    look: LOOK, deco: DECO,
    title: '📚 HELL 4 · 보관소',
    introLine: '책이 천장까지 쌓여 있어… 어딘가에 L의 이야기가 있을 거야.',

    theme: {
        wallRight: ['#2a1e14', '#1e150c'], wallLeft: ['#140e08', '#241a10'],
        wainRight: '#3a2614', wainLeft: '#2a1a0c', trim: '#8a6a3a', molding: '#9a7a40',
        stripe: 'rgba(255,220,160,0.04)', floor: [60, 42, 26], darkness: 0.66,
    },
    lights: [
        { gx: 7.2, gy: 2.4, lift: 1.2, radius: 2.2, strength: 0.7, flicker: true, glow: 'rgba(255,190,90,0.2)', glowRadius: 1.6 },   // 독서대 촛불
        { wallY: 9, lift: 0.6, radius: 1.8, strength: 0.4, flicker: true, glow: 'rgba(255,160,70,0.12)', glowRadius: 1.2 },
    ],
    doorPanel: '#4a3020', doorFrame: '#2a1a0c',

    drawDecor(ctx, g) {
        const { toScreen, poly, up, lerpP, WH } = g;
        const hue = ['#7a2f2f', '#2f5a4a', '#5a4a2a', '#3a3a6a', '#6a4a2a', '#4a2a4a', '#8a6a3a'];
        const shelf = (p0, p1, top) => {
            ctx.fillStyle = '#2a1a0c'; poly([p0, p1, up(p1, top), up(p0, top)]); ctx.fill();
            for (let r = 0; r < 5; r++) {
                const y0 = 5 + r * (top - 6) / 5, y1 = y0 + (top - 6) / 5 - 4, n = 16;
                for (let k = 0; k < n; k++) {
                    if ((k * 5 + r * 7) % 11 === 0) continue;
                    const a = lerpP(p0, p1, (k + 0.1) / n), b = lerpP(p0, p1, (k + 0.85) / n);
                    const hh = (y1 - y0) * (0.65 + ((k * 13 + r * 3) % 5) * 0.07);
                    ctx.fillStyle = hue[(k + r * 3) % hue.length];
                    poly([up(a, y0), up(b, y0), up(b, y0 + hh), up(a, y0 + hh)]); ctx.fill();
                }
                ctx.strokeStyle = '#4a2e18'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(p0.x, p0.y - y0 + 1); ctx.lineTo(p1.x, p1.y - y0 + 1); ctx.stroke();
            }
        };
        // 오른쪽 벽 전체, 왼쪽 벽 양옆 (가운데는 출구 철문)
        shelf(toScreen(0.4, 0), toScreen(5.6, 0), WH * 0.95);
        shelf(toScreen(6.4, 0), toScreen(11.6, 0), WH * 0.95);
        shelf(toScreen(0, 1), toScreen(0, 4.8), WH * 0.95);
        shelf(toScreen(0, 7.2), toScreen(0, 11.4), WH * 0.95);
        // 사다리
        const l0 = toScreen(6, 0);
        ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(l0.x - 8, l0.y + 6); ctx.lineTo(l0.x - 4, l0.y - WH * 0.9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(l0.x + 8, l0.y + 6); ctx.lineTo(l0.x + 12, l0.y - WH * 0.9); ctx.stroke();
        for (let i = 1; i < 8; i++) { const y = l0.y - WH * 0.11 * i; ctx.beginPath(); ctx.moveTo(l0.x - 7, y); ctx.lineTo(l0.x + 10, y); ctx.stroke(); }
    },
    drawFloorDecor(ctx, g) {
        const { toScreen } = g;
        ctx.fillStyle = 'rgba(240,225,190,0.25)';   // 흩어진 종이
        [[3, 6.5, 0.3], [8, 7.6, -0.4], [5.5, 8.2, 0.8], [9.4, 5.6, 0.2], [2.6, 3, -0.6]].forEach(([x, y, a]) => {
            const p = toScreen(x, y);
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a); ctx.fillRect(-9, -5, 18, 10); ctx.restore();
        });
    },
});
})();
