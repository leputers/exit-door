/* ============================================================
   HELL 5구역: 거울방 (문제 41~50)
   오브젝트는 직접 그린 모형 (common/js/props.js)
   ============================================================ */
(function () {
const K = window.Props;
const silver = '#a8b8d0', frameG = '#a08a50';
// 서 있는 전신 거울 (gx,gy 가운데, 거울 면은 '오른쪽 아래'를 향함)
function standMirror(c, A, gx, gy, h, fill) {
    const th = A.tileHeight;
    const a = K.P(A, gx - 0.38, gy + 0.38, 0), b = K.P(A, gx + 0.38, gy - 0.38, 0);   // 화면 정면을 향함
    c.fillStyle = frameG; K.poly(c, [a, b, { x: b.x, y: b.y - h * th - 4 }, { x: a.x, y: a.y - h * th - 4 }]); c.fill();
    const g = c.createLinearGradient(a.x, a.y - h * th, b.x, b.y);
    g.addColorStop(0, '#6a7a96'); g.addColorStop(0.5, '#d0dcf0'); g.addColorStop(1, '#4a566c');
    c.fillStyle = g; K.poly(c, [{ x: a.x + 3, y: a.y - 4 }, { x: b.x - 3, y: b.y - 2 }, { x: b.x - 3, y: b.y - h * th }, { x: a.x + 3, y: a.y - h * th - 2 }]); c.fill();
    if (fill) fill(a, b);
}
const LOOK = {
    /* 41. 거울 알파벳 — 알파벳 대문자가 붙은 전신 거울 */
    41: { gx: 2.4, gy: 2.4, size: [0.7, 0.3], markH: 2.4, draw(c, p, A) {
        standMirror(c, A, 2.4, 2.4, 1.8, (a, b) => {
            const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            for (let i = 0; i < 26; i++) { const r = Math.floor(i / 6), k = i % 6; K.text(c, L[i], a.x + 8 + k * (b.x - a.x - 16) / 5, a.y - A.tileHeight * 1.65 + r * 10, 8, '#2a2a40', 'sans-serif'); }
        });
    } },
    /* 42. 회문 시계 — 받침대 위 디지털 시계 */
    42: { gx: 5.0, gy: 2.2, size: [0.6, 0.6], markH: 2.4, draw(c, p, A) {
        const t = K.pedestal(c, A, 5.0, 2.2, { color: '#5a6070', h: 0.7 }).top;
        const q = K.P(A, 5.0, 2.2, t);
        c.fillStyle = '#0a0a10'; K.rrect(c, q.x - 18, q.y - 16, 36, 15, 3); c.fill();
        K.text(c, '13:57', q.x, q.y - 8.5, 10, Math.sin(A.now * 0.004) > 0 ? '#ff4a4a' : '#c03030', 'monospace');
    } },
    /* 43. 뒤집힌 숫자판 — 거치대에서 천천히 도는 숫자판 */
    43: { gx: 8.4, gy: 2.2, size: [0.6, 0.4], markH: 2.6, draw(c, p, A) {
        const th = A.tileHeight;
        K.box(c, A, 8.4, 2.2, 0.5, 0.3, 0, th * 0.2, '#3a3a48');
        c.fillStyle = '#7a7a88'; c.fillRect(p.x - 1.5, p.y - th * 1.4, 3, th * 1.3);
        const q = K.P(A, 8.4, 2.2, th * 1.6), rot = Math.sin(A.now * 0.0008) * Math.PI;
        c.save(); c.translate(q.x, q.y); c.rotate(rot);
        c.fillStyle = '#e8eef8'; K.rrect(c, -20, -9, 40, 18, 3); c.fill(); K.text(c, '6 9 8 1', 0, 0, 9, '#1a2a4a', 'sans-serif');
        c.restore();
    } },
    /* 44. 빛의 반사 — 바닥 거울에 튕기는 랜턴 빛줄기 */
    44: { gx: 10.0, gy: 4.6, size: [0.6, 0.6], solid: true, markH: 1.9, draw(c, p, A) {
        const th = A.tileHeight;
        K.box(c, A, 10.0, 4.6, 0.5, 0.5, 0, th * 0.25, '#3a3a48');
        const m = K.P(A, 10.0, 4.6, th * 0.27);
        c.fillStyle = silver; c.beginPath(); c.ellipse(m.x, m.y, 14, 6, 0, 0, Math.PI * 2); c.fill();
        const a = K.P(A, 10.0, 3.2, th * 2.2), b = K.P(A, 11.2, 5.2, th * 2.2);
        const g = (x0, y0) => { const gr = c.createLinearGradient(x0, y0, m.x, m.y); gr.addColorStop(0, 'rgba(255,230,150,0)'); gr.addColorStop(1, 'rgba(255,230,150,0.75)'); return gr; };
        c.lineWidth = 3; c.strokeStyle = g(a.x, a.y); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(m.x, m.y); c.stroke();
        c.strokeStyle = g(b.x, b.y); c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(b.x, b.y); c.stroke();
        K.text(c, '30°', m.x - 14, m.y - 10, 7, '#ffe8a0', 'sans-serif');
    } },
    /* 45. 두 거울과 촛불 — 60도로 세운 거울 두 장 사이의 촛불 */
    45: { gx: 10.0, gy: 7.6, size: [0.8, 0.8], markH: 2.6, draw(c, p, A) {
        const th = A.tileHeight, H = th * 1.5;
        const o = K.P(A, 10.3, 7.3), a = K.P(A, 9.6, 7.5), b = K.P(A, 10.2, 8.1);
        [[o, a], [o, b]].forEach(([s, e]) => {
            const g = c.createLinearGradient(s.x, s.y - H, e.x, e.y); g.addColorStop(0, '#5a6a86'); g.addColorStop(0.5, '#c8d6ee'); g.addColorStop(1, '#3a465c');
            c.fillStyle = g; K.poly(c, [s, e, { x: e.x, y: e.y - H }, { x: s.x, y: s.y - H }]); c.fill();
            c.strokeStyle = frameG; c.lineWidth = 1.5; c.stroke();
        });
        const cd = K.P(A, 9.95, 7.7); K.candle(c, cd.x, cd.y, 9, A.now);
        [[-10, -6], [8, -10], [-2, -16], [14, -2], [-14, 2]].forEach(([dx, dy], i) => { c.fillStyle = `rgba(255,200,90,${0.35 - i * 0.05})`; c.beginPath(); c.arc(cd.x + dx, cd.y - 13 + dy, 2.2, 0, Math.PI * 2); c.fill(); });
    } },
    /* 46. 거꾸로 된 질문 — 왼쪽 벽 거울에 립스틱으로 쓴 글씨 */
    46: { gx: 0.5, gy: 9.1, size: [0.4, 1.4], solid: false, depth: -100, markAt: A => K.P(A, 0, 9.1, A.WH * 1.0), draw(c, p, A) {
        K.wall(c, A, 'left', 9.1, 0.8, (w, H) => {
            c.save(); c.font = `700 ${A.tileWidth * 0.17}px "Noto Sans KR", sans-serif`; c.textAlign = 'center';
            c.fillStyle = '#d0204a'; c.fillText('?은8 기하곱 7', w, -H * 0.62); c.restore();
            c.strokeStyle = '#d0204a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(w * 0.4, -H * 0.55); c.quadraticCurveTo(w, -H * 0.5, w * 1.6, -H * 0.56); c.stroke();
        });
    } },
    /* 47. 거울 문패 — 지워진 글자가 있는 은빛 문패 */
    47: { gx: 5.6, gy: 10.2, size: [0.6, 0.3], markH: 2.2, draw(c, p, A) {
        const th = A.tileHeight;
        c.fillStyle = '#5a5a68'; c.fillRect(p.x - 1.5, p.y - th * 1.2, 3, th * 1.2); c.fillRect(p.x - 7, p.y - 2, 14, 3);
        const q = K.P(A, 5.6, 10.2, th * 1.2);
        c.fillStyle = frameG; K.rrect(c, q.x - 24, q.y - 14, 48, 16, 4); c.fill();
        c.fillStyle = '#d8e0f0'; K.rrect(c, q.x - 21, q.y - 12, 42, 12, 3); c.fill();
        K.text(c, '_ A _ A _', q.x, q.y - 6, 8, '#2a2a40', 'monospace');
    } },
    /* 48. 만화경 — 삼각대 위 만화경, 무지개빛 육각 무늬 */
    48: { gx: 8.2, gy: 10.0, size: [0.6, 0.6], markH: 2.6, draw(c, p, A) {
        const th = A.tileHeight;
        c.strokeStyle = '#5a4a3a'; c.lineWidth = 2;
        [[-10, 4], [10, 4], [0, -4]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(p.x + dx, p.y + dy); c.lineTo(p.x, p.y - th * 1.2); c.stroke(); });
        const q = K.P(A, 8.2, 10.0, th * 1.3);
        c.save(); c.translate(q.x, q.y); c.rotate(-0.4);
        c.fillStyle = '#7a3a8a'; K.rrect(c, -18, -5, 36, 10, 4); c.fill(); c.fillStyle = frameG; c.fillRect(14, -6, 4, 12); c.restore();
        const h = K.P(A, 8.2, 10.0, th * 2.4), rot = A.now * 0.001;
        for (let i = 0; i < 6; i++) { const a = rot + i * Math.PI / 3; c.fillStyle = `hsla(${i * 60 + A.now * 0.05},80%,65%,0.6)`; c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(h.x + Math.cos(a) * 12, h.y + Math.sin(a) * 12); c.lineTo(h.x + Math.cos(a + 1.05) * 12, h.y + Math.sin(a + 1.05) * 12); c.closePath(); c.fill(); }
    } },
    /* 49. 거울 좌표 — 바닥에 그려진 좌표 격자와 y=x 선 */
    49: { gx: 6.6, gy: 5.8, size: [1.6, 1.6], solid: false, depth: -50, markH: 1.4, draw(c, p, A) {
        const O = (x, y) => K.P(A, 5.9 + x * 0.2, 6.5 - y * 0.2);
        c.strokeStyle = 'rgba(180,210,255,0.25)'; c.lineWidth = 1;
        for (let i = 0; i <= 7; i++) { let a = O(i, 0), b = O(i, 7); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); a = O(0, i); b = O(7, i); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
        c.strokeStyle = 'rgba(255,220,120,0.7)'; c.lineWidth = 1.6; let a = O(0, 0), b = O(7, 7); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        const pt = O(3, 5); c.fillStyle = '#ff6a8a'; c.beginPath(); c.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2); c.fill(); K.text(c, '(3,5)', pt.x, pt.y - 9, 7, '#ffd0dc', 'sans-serif');
    } },
    /* 50. 거울 속 계산서 — 작은 탁자 위 거꾸로 쓴 계산서 */
    50: { gx: 3.6, gy: 4.6, size: [0.8, 0.5], markH: 2.2, draw(c, p, A) {
        const t = K.table(c, A, 3.6, 4.6, 0.8, 0.5, { color: '#4a4a5a' }).top;
        const q = K.P(A, 3.6, 4.6, t);
        K.paper(c, q.x, q.y, 0.1, 22, 18, 0, '#f4f4f8');
        c.save(); c.translate(q.x, q.y); c.scale(-1, 1); K.text(c, '21+31=?', 0, 0, 6, '#2a2a40', 'monospace'); c.restore();
    } },
};
const DECO = [];

window.ROOM = window.hellZoneRoom('mirror', {
    look: LOOK, deco: DECO,
    title: '🪞 HELL 5 · 거울방',
    introLine: '거울 속의 내가 한 박자 늦게 움직이는 것 같아… 기분 탓이겠지?',

    theme: {
        wallRight: ['#1c2230', '#121824'], wallLeft: ['#0c1018', '#1a2030'],
        wainRight: '#1a1e2a', wainLeft: '#12161e', trim: '#8a9ab0', molding: '#a0b0c8',
        stripe: 'rgba(180,210,255,0.05)', floor: [40, 44, 56], floorLines: [0.25, 0.35], darkness: 0.6,
        dust: 'rgba(200,225,255,0.55)',
    },
    lights: [
        { wallX: 3, lift: 0.6, radius: 1.6, strength: 0.45, glow: 'rgba(170,200,255,0.14)', glowRadius: 1.2 },
        { wallX: 6.5, lift: 0.6, radius: 1.6, strength: 0.45, glow: 'rgba(170,200,255,0.14)', glowRadius: 1.2 },
        { wallX: 10, lift: 0.6, radius: 1.6, strength: 0.45, glow: 'rgba(170,200,255,0.14)', glowRadius: 1.2 },
    ],
    doorPanel: '#3a4050', doorFrame: '#1a1e2a',

    drawDecor(ctx, g) {
        const { toScreen, poly, up, WH } = g;
        const mirror = (p0, p1) => {
            const b = WH * 0.2, t = WH * 0.92;
            ctx.fillStyle = '#a08a50'; poly([up(p0, b - 5), up(p1, b - 5), up(p1, t + 5), up(p0, t + 5)]); ctx.fill();
            const gr = ctx.createLinearGradient(p0.x, p0.y - t, p1.x, p1.y - b);
            gr.addColorStop(0, '#6a7a96'); gr.addColorStop(0.45, '#c8d6ee'); gr.addColorStop(0.55, '#8898b4'); gr.addColorStop(1, '#3a465c');
            ctx.fillStyle = gr; poly([up(p0, b), up(p1, b), up(p1, t), up(p0, t)]); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;   // 반사광 줄
            ctx.beginPath(); ctx.moveTo(p0.x + 6, p0.y - t * 0.85); ctx.lineTo(p0.x + 16, p0.y - t * 0.55); ctx.stroke();
        };
        [[1.6, 4.2], [5.2, 7.8], [8.8, 11.4]].forEach(([a, b]) => mirror(toScreen(a, 0), toScreen(b, 0)));
        [[1.4, 4.4], [7.6, 10.6]].forEach(([a, b]) => mirror(toScreen(0, b), toScreen(0, a)));
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, tileWidth, tileHeight } = g;
        const c = toScreen(6.8, 6);   // 대칭 무늬
        ctx.strokeStyle = 'rgba(180,210,255,0.3)'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) {
            const a = i / 6 * Math.PI;
            ctx.beginPath();
            ctx.moveTo(c.x + Math.cos(a) * tileWidth * 1.6, c.y + Math.sin(a) * tileHeight * 1.6);
            ctx.lineTo(c.x - Math.cos(a) * tileWidth * 1.6, c.y - Math.sin(a) * tileHeight * 1.6);
            ctx.stroke();
        }
        ctx.beginPath(); ctx.ellipse(c.x, c.y, tileWidth * 1.6, tileHeight * 1.6, 0, 0, Math.PI * 2); ctx.stroke();
    },
});
})();
