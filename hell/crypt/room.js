/* ============================================================
   HELL 6구역: 납골당 (문제 51~60)
   오브젝트는 직접 그린 모형 (common/js/props.js)
   ============================================================ */
(function () {
const K = window.Props;
const stone = '#7a7a72';
function tomb(c, A, gx, gy, h, txt) {   // 둥근 머리 묘비 (화면 정면을 향함)
    const th = A.tileHeight, a = K.P(A, gx - 0.3, gy + 0.3), b = K.P(A, gx + 0.3, gy - 0.3), H = th * h;
    K.box(c, A, gx, gy, 0.7, 0.5, 0, th * 0.15, '#5a5a52');
    c.fillStyle = '#8a8a80'; c.beginPath(); c.moveTo(a.x, a.y - 3); c.lineTo(a.x, a.y - H + 10); c.quadraticCurveTo((a.x + b.x) / 2, a.y - H - 10, b.x, b.y - H + 10); c.lineTo(b.x, b.y - 3); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(b.x - 5, b.y - H + 8, 5, H - 10);
    if (txt) txt((a.x + b.x) / 2, a.y - H * 0.55);
}
const LOOK = {
    /* 51. 오래된 묘비 */
    51: { gx: 2.4, gy: 2.4, size: [0.7, 0.5], markH: 2.6, draw(c, p, A) {
        tomb(c, A, 2.4, 2.4, 1.6, (x, y) => { K.text(c, '✝', x, y - 12, 10, '#4a4a42'); K.text(c, '1820.3', x, y + 2, 7, '#3a3a32', 'serif'); K.text(c, '1885.2', x, y + 11, 7, '#3a3a32', 'serif'); });
        c.fillStyle = 'rgba(60,110,50,0.6)'; c.beginPath(); c.ellipse(p.x - 6, p.y - 4, 8, 3, 0, 0, Math.PI * 2); c.fill();
    } },
    /* 52. 유골함 선반 */
    52: { gx: 5.0, gy: 2.0, size: [1.2, 0.5], markH: 2.6, draw(c, p, A) {
        const t = K.table(c, A, 5.0, 2.0, 1.2, 0.5, { color: '#4a4a44', h: 0.9 }).top;
        [2, 3, 5, 7, 11, 13, '?'].forEach((n, i) => {
            const q = K.P(A, 4.5 + i * 0.16, 2.0, t);
            c.fillStyle = i === 6 ? '#3a3a34' : ['#8a6a4a', '#6a5a7a', '#7a7a6a'][i % 3];
            c.beginPath(); c.moveTo(q.x - 4, q.y); c.quadraticCurveTo(q.x - 7, q.y - 9, q.x - 3, q.y - 14); c.lineTo(q.x + 3, q.y - 14); c.quadraticCurveTo(q.x + 7, q.y - 9, q.x + 4, q.y); c.closePath(); c.fill();
            K.text(c, String(n), q.x, q.y - 7, 5, '#f0e8d0', 'sans-serif');
        });
    } },
    /* 53. 해골 피라미드 */
    53: { gx: 8.4, gy: 2.2, size: [0.9, 0.9], markH: 2.6, draw(c, p, A) {
        const skull = (x, y) => {
            c.fillStyle = '#d8d0b8'; c.beginPath(); c.arc(x, y - 4, 4.4, 0, Math.PI * 2); c.fill(); c.fillRect(x - 2.6, y - 1, 5.2, 3);
            c.fillStyle = '#1a1a14'; c.fillRect(x - 2.6, y - 5, 2, 2); c.fillRect(x + 0.6, y - 5, 2, 2);
        };
        for (let lv = 4; lv >= 0; lv--) {
            const n = lv + 1;
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                if (i !== n - 1 && j !== n - 1) continue;   // 보이는 앞면만
                const q = K.P(A, 8.4 - lv * 0.09 + i * 0.18, 2.2 - lv * 0.09 + j * 0.18, (4 - lv) * 7);
                skull(q.x, q.y);
            }
        }
    } },
    /* 54. 꺼지지 않는 촛대 — 가지 촛대와 녹아 쌓인 촛농 */
    54: { gx: 10.2, gy: 4.6, size: [0.6, 0.6], markH: 3.0, draw(c, p, A) {
        const th = A.tileHeight;
        c.fillStyle = 'rgba(240,230,210,0.6)'; c.beginPath(); c.ellipse(p.x, p.y, 16, 6, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#7a6030'; c.fillRect(p.x - 2, p.y - th * 1.5, 4, th * 1.5); c.fillRect(p.x - 9, p.y - 3, 18, 3);
        const top = p.y - th * 1.5;
        c.strokeStyle = '#7a6030'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(p.x - 16, top - 4); c.quadraticCurveTo(p.x, top + 12, p.x + 16, top - 4); c.stroke();
        [-16, -8, 0, 8, 16].forEach(dx => K.candle(c, p.x + dx, top - (dx === 0 ? 4 : 2) + Math.abs(dx) * -0.1, 8, A.now));
    } },
    /* 55. 묘지기 두 명 */
    55: { gx: 10.0, gy: 7.8, size: [0.6, 1.2], markH: 3.2, draw(c, p, A) {
        const me = A.toScreen(A.player.gx, A.player.gy);
        [[9.95, 7.4, '#3a3a44', 'X'], [10.05, 8.25, '#4a3a2a', 'Y']].forEach(([x, y, col, L], i) => {
            const q = A.toScreen(x, y);
            drawNPC(c, q.x, q.y, A.s, { skin: '#e8d8c4', hair: '#5a5a5a', hairStyle: 'short', top: col, bottom: '#2a2a2e', boots: '#1a1a1a', hat: 'cap', hatColor: '#2a2a2e', face: i ? 'neutral' : 'stern', seed: i * 3 + 1 }, { t: A.now, flip: me.x < q.x });
            K.text(c, L, q.x, q.y - 52 * A.s, 9, '#f0e8d0', 'sans-serif');
        });
        const sh = A.toScreen(10.4, 7.9); c.strokeStyle = '#6a5a4a'; c.lineWidth = 2; c.beginPath(); c.moveTo(sh.x, sh.y); c.lineTo(sh.x + 10, sh.y - 34); c.stroke();
        c.fillStyle = '#8a8a92'; c.beginPath(); c.ellipse(sh.x, sh.y, 5, 3, 0.5, 0, Math.PI * 2); c.fill();
    } },
    /* 56. 묘지 배치도 — 바닥의 3×3 작은 묘 */
    56: { gx: 6.8, gy: 6.0, size: [1.5, 1.5], solid: false, depth: -50, markH: 1.5, draw(c, p, A) {
        for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
            const x = 6.3 + k * 0.5, y = 5.5 + r * 0.5;
            K.box(c, A, x, y, 0.32, 0.22, 0, 3, '#5a5a52');
            const q = K.P(A, x, y + 0.11, 0); c.fillStyle = '#7a7a70'; c.fillRect(q.x - 4, q.y - 13, 8, 10);
            if (r === 1 && k === 1) K.text(c, '5', q.x, q.y - 8, 6, '#2a2a22', 'serif');
        }
    } },
    /* 57. 납골당의 종 — 나무 틀에 매달린 종 */
    57: { gx: 7.6, gy: 10.0, size: [0.9, 0.4], markH: 2.9, draw(c, p, A) {
        const th = A.tileHeight, H = th * 2;
        const a = K.P(A, 7.2, 10.0), b = K.P(A, 8.0, 10.0);
        c.fillStyle = '#5a3a1e'; c.fillRect(a.x - 2, a.y - H, 4, H); c.fillRect(b.x - 2, b.y - H, 4, H);
        c.strokeStyle = '#5a3a1e'; c.lineWidth = 4; c.beginPath(); c.moveTo(a.x, a.y - H); c.lineTo(b.x, b.y - H); c.stroke();
        const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - H + 4 }, sw = Math.sin(A.now * 0.002) * 0.12;
        c.save(); c.translate(m.x, m.y); c.rotate(sw);
        c.fillStyle = '#b8902a'; c.beginPath(); c.moveTo(-4, 4); c.quadraticCurveTo(-6, 16, -14, 22); c.lineTo(14, 22); c.quadraticCurveTo(6, 16, 4, 4); c.closePath(); c.fill();
        c.fillStyle = '#7a5a1a'; c.beginPath(); c.arc(0, 23, 3, 0, Math.PI * 2); c.fill(); c.restore();
    } },
    /* 58. 비석의 암호 — 룬이 새겨진 선돌 */
    58: { gx: 4.8, gy: 10.2, size: [0.6, 0.5], markH: 2.8, draw(c, p, A) {
        tomb(c, A, 4.8, 10.2, 1.8, (x, y) => {
            ['ERFG', 'VA', 'CRNPR'].forEach((w, i) => K.text(c, w, x, y - 10 + i * 9, 7, '#2a2a22', 'monospace'));
            K.text(c, '13', x, y + 22, 6, '#6a2020', 'serif');
        });
    } },
    /* 59. 지하 계단 — 바닥으로 내려가는 계단 구멍 */
    59: { gx: 2.6, gy: 8.8, size: [1.0, 1.0], solid: true, depth: -40, markH: 1.6, draw(c, p, A) {
        const q = [K.P(A, 2.15, 8.35), K.P(A, 3.05, 8.35), K.P(A, 3.05, 9.25), K.P(A, 2.15, 9.25)];
        c.fillStyle = '#060806'; K.poly(c, q); c.fill();
        for (let i = 0; i < 6; i++) {
            const y = 8.45 + i * 0.13, z = -i * 5;
            const a = K.P(A, 2.25, y, z), b = K.P(A, 2.95, y, z);
            c.strokeStyle = `rgba(150,160,140,${0.6 - i * 0.09})`; c.lineWidth = 3; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        }
        c.strokeStyle = '#5a5a52'; c.lineWidth = 2; K.poly(c, q); c.stroke();
    } },
    /* 60. 유령의 날 — 떠다니는 반투명 유령과 달력 */
    60: { gx: 3.6, gy: 4.8, size: [0.5, 0.5], solid: false, markH: 2.8, draw(c, p, A) {
        const th = A.tileHeight, fl = Math.sin(A.now * 0.002) * 5;
        c.fillStyle = 'rgba(0,0,0,0.2)'; c.beginPath(); c.ellipse(p.x, p.y, 10, 4, 0, 0, Math.PI * 2); c.fill();
        const y = p.y - th * 1.4 + fl;
        c.fillStyle = 'rgba(220,240,255,0.55)';
        c.beginPath(); c.arc(p.x, y - 10, 12, Math.PI, 0); c.lineTo(p.x + 12, y + 10);
        for (let i = 0; i < 4; i++) c.quadraticCurveTo(p.x + 9 - i * 6, y + 4 + (i % 2) * 6, p.x + 6 - i * 6, y + 10);
        c.closePath(); c.fill();
        c.fillStyle = '#1a2030'; c.beginPath(); c.arc(p.x - 4, y - 10, 2, 0, Math.PI * 2); c.arc(p.x + 4, y - 10, 2, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#f2e8d0'; c.fillRect(p.x + 12, y - 2, 13, 13); c.fillStyle = '#b02020'; c.fillRect(p.x + 12, y - 2, 13, 4);
        K.text(c, '29', p.x + 18.5, y + 7, 6, '#2a1a10', 'sans-serif');
    } },
};
const DECO = [];

window.ROOM = window.hellZoneRoom('crypt', {
    look: LOOK, deco: DECO,
    title: '🪦 HELL 6 · 납골당',
    introLine: '…조용히 하자. 여긴 잠든 사람들이 있는 곳이야.',
    introMood: 'sad',

    theme: {
        wallRight: ['#262a24', '#1a1e18'], wallLeft: ['#101410', '#20241e'],
        wainRight: '#2a2a24', wainLeft: '#1c1c18', trim: '#5a5a48', molding: '#6a6a56',
        stripe: 'rgba(0,0,0,0.15)', floor: [46, 48, 42], darkness: 0.72,
        dust: 'rgba(210,230,200,0.4)',
    },
    lights: [
        { gx: 3.6, gy: 4.2, lift: 0.5, radius: 1.6, strength: 0.55, flicker: true, glow: 'rgba(255,200,110,0.18)', glowRadius: 1.2 },
        { gx: 10.3, gy: 7.5, lift: 0.5, radius: 1.6, strength: 0.55, flicker: true, glow: 'rgba(255,200,110,0.18)', glowRadius: 1.2 },
        { wallX: 6.5, lift: 0.5, radius: 2, strength: 0.4, glow: 'rgba(140,220,170,0.1)', glowRadius: 1.6 },
    ],
    doorPanel: '#3a3a34', doorFrame: '#1c1c18',

    drawDecor(ctx, g) {
        const { toScreen, poly, up, lerpP, WH } = g;
        // 벽감(유골 안치 칸): 오른쪽 벽 3단 × 여러 칸
        const niches = (a0, a1, n) => {
            const p0 = toScreen(a0, 0), p1 = toScreen(a1, 0);
            for (let r = 0; r < 3; r++) for (let k = 0; k < n; k++) {
                const a = lerpP(p0, p1, (k + 0.12) / n), b = lerpP(p0, p1, (k + 0.88) / n);
                const y0 = WH * (0.42 + r * 0.17), y1 = y0 + WH * 0.12;
                ctx.fillStyle = '#0a0c0a'; poly([up(a, y0), up(b, y0), up(b, y1), up(a, y1)]); ctx.fill();
                if ((k + r) % 3 === 0) { // 해골
                    const m = lerpP(a, b, 0.5);
                    ctx.fillStyle = '#cfc8b0'; ctx.beginPath(); ctx.arc(m.x, m.y - y0 - WH * 0.05, 5, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#0a0c0a'; ctx.fillRect(m.x - 3, m.y - y0 - WH * 0.055, 2, 2); ctx.fillRect(m.x + 1, m.y - y0 - WH * 0.055, 2, 2);
                }
            }
        };
        niches(0.6, 5.6, 6); niches(7.4, 11.6, 5);
        // 왼쪽 벽: 큰 비석 부조
        [[2.6, 0.7], [9.4, 0.62]].forEach(([gy, hh]) => {
            const c = toScreen(0, gy);
            ctx.fillStyle = '#4a4c44';
            ctx.beginPath(); ctx.moveTo(c.x - 22, c.y - WH * 0.15); ctx.lineTo(c.x - 22, c.y - WH * hh + 12);
            ctx.quadraticCurveTo(c.x, c.y - WH * hh - 18, c.x + 22, c.y - WH * hh + 22); ctx.lineTo(c.x + 22, c.y - WH * 0.15 + 22); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(c.x, c.y - WH * hh + 4); ctx.lineTo(c.x, c.y - WH * 0.3 + 8); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(c.x - 9, c.y - WH * (hh - 0.12)); ctx.lineTo(c.x + 9, c.y - WH * (hh - 0.12) + 9); ctx.stroke();
        });
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, tileWidth, tileHeight } = g;
        ctx.fillStyle = 'rgba(180,200,170,0.08)';   // 바닥 안개
        for (let i = 0; i < 9; i++) {
            const p = toScreen(1.5 + (i * 3.7) % 9.5, 2 + (i * 5.3) % 9);
            ctx.beginPath(); ctx.ellipse(p.x, p.y, tileWidth * 1.2, tileHeight * 0.8, 0, 0, Math.PI * 2); ctx.fill();
        }
    },
});
})();
