/* ============================================================
   HELL 1구역: 감옥 (문제 1~10)
   문제 본문/정답은 tools/hell_source.py → build_hell.py 가 puzzles.js 로 생성
   이 파일에는 배치·장식만 둔다
   ============================================================ */
window.ROOM = window.hellZoneRoom('prison', {
    title: '⛓️ HELL 1 · 감옥',
    introLine: '차갑고 축축해… 감옥이야. 쪽지 같은 게 숨어 있을지도 몰라.',

    theme: {
        wallRight: ['#3a3a40', '#2c2c32'], wallLeft: ['#222228', '#323238'],
        wainRight: '#2a2a2e', wainLeft: '#1e1e22', trim: '#55555c', molding: '#5e5e66',
        stripe: 'rgba(0,0,0,0.12)', floor: [58, 58, 62], darkness: 0.66,
    },
    lights: [
        { wallX: 4, lift: 0.6, radius: 1.8, strength: 0.6, flicker: true, glow: 'rgba(255,140,50,0.18)', glowRadius: 1.2 },
        { wallX: 9.5, lift: 0.6, radius: 1.8, strength: 0.6, flicker: true, glow: 'rgba(255,140,50,0.18)', glowRadius: 1.2 },
        { wallY: 9.5, lift: 0.6, radius: 1.8, strength: 0.6, flicker: true, glow: 'rgba(255,140,50,0.18)', glowRadius: 1.2 },
    ],

    drawDecor(ctx, g) {
        const { toScreen, poly, up, lerpP, WH } = g;
        // 횃불 받침
        [toScreen(4, 0), toScreen(9.5, 0), toScreen(0, 9.5)].forEach(p => {
            ctx.fillStyle = '#3a2a1a'; ctx.fillRect(p.x - 3, p.y - WH * 0.6, 6, 14);
            ctx.fillStyle = '#ffb04a'; ctx.beginPath(); ctx.ellipse(p.x, p.y - WH * 0.6 - 4, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
        });
        // 벽 낙서 (탈리 마크)
        const s = toScreen(0, 3);
        ctx.strokeStyle = 'rgba(220,220,220,0.35)'; ctx.lineWidth = 1.5;
        for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) {
            const x = s.x - 14 - k * 22 + i * 4, y = s.y - WH * 0.62 + (k * 11) + i * 2;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 16); ctx.stroke();
        }
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, tileWidth, tileHeight } = g;
        const c = toScreen(6.5, 6.5);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath(); ctx.ellipse(c.x, c.y, tileWidth * 0.9, tileHeight * 0.9, 0, 0, Math.PI * 2); ctx.fill();   // 배수구 얼룩
        ctx.fillStyle = 'rgba(160,140,90,0.25)';   // 지푸라기
        for (let i = 0; i < 40; i++) { const p = toScreen(2 + (i * 37 % 70) / 10, 7 + (i * 53 % 40) / 10); ctx.fillRect(p.x, p.y, 6, 1.2); }
    },

});

/* ============================================================
   A안 — 감옥 오브젝트를 직접 그린 모형으로 교체 (이모지 대신)
   ============================================================ */
(function () {
function isoBox(c, A, cx, cy, w, d, z0, h, top, left, right) {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2;
    const P = (x, y, z) => A.up(A.toScreen(x, y), z);
    const poly = pts => { c.beginPath(); c.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(q => c.lineTo(q.x, q.y)); c.closePath(); };
    c.fillStyle = left;  poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z0 + h), P(x0, y1, z0 + h)]); c.fill();
    c.fillStyle = right; poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z0 + h), P(x1, y0, z0 + h)]); c.fill();
    c.fillStyle = top;   poly([P(x0, y0, z0 + h), P(x1, y0, z0 + h), P(x1, y1, z0 + h), P(x0, y1, z0 + h)]); c.fill();
    return { P, x0, x1, y0, y1 };
}
function onWall(c, A, wall, gc, half, fn) {
    const o = wall === 'right' ? A.toScreen(gc - half, 0) : A.toScreen(0, gc + half);
    c.save(); c.translate(o.x, o.y); c.transform(1, wall === 'right' ? 0.5 : -0.5, 0, 1, 0, 0);
    fn(half * A.tileWidth); c.restore();
}
const stone = '#6a6a72', stoneD = '#4a4a52', stoneDD = '#3a3a40';
const wood = '#6a4424', woodD = '#4a2e16', woodDD = '#3a2210';

const LOOK = {
    /* 1. 벽 낙서 — 오른쪽 벽에 긁힌 숫자와 탈리 */
    1: { gx: 2.4, gy: 0.35, size: [1.4, 0.5], solid: false, depth: -100, markAt: A => A.up(A.toScreen(2.4, 0), A.WH * 0.95),
        draw(c, p, A) { onWall(c, A, 'right', 2.4, 0.8, w => {
            const H = A.WH;
            c.fillStyle = 'rgba(0,0,0,0.25)'; rr(c, w * 0.08, -H * 0.86, w * 1.84, H * 0.42, 6); c.fill();
            c.fillStyle = 'rgba(235,230,215,0.85)'; c.font = `700 ${A.tileWidth * 0.2}px serif`; c.textAlign = 'center';
            c.fillText('2 · 3 · 5 · 9', w, -H * 0.72); c.fillText('17 · 33 · ?', w, -H * 0.58);
            c.strokeStyle = 'rgba(235,230,215,0.6)'; c.lineWidth = 1.4;
            for (let g = 0; g < 4; g++) { for (let i = 0; i < 4; i++) { const x = w * 0.25 + g * w * 0.4 + i * 4; c.beginPath(); c.moveTo(x, -H * 0.53); c.lineTo(x, -H * 0.47); c.stroke(); }
                c.beginPath(); c.moveTo(w * 0.22 + g * w * 0.4, -H * 0.48); c.lineTo(w * 0.25 + g * w * 0.4 + 15, -H * 0.52); c.stroke(); }
        }); } },

    /* 2. 간수의 책상 + 열쇠꾸러미 + 램프 */
    2: { gx: 4.6, gy: 3.4, size: [1.3, 0.7], markH: 2.6,
        draw(c, p, A) {
            const th = A.tileHeight;
            [[4.05, 3.15], [5.15, 3.15], [4.05, 3.65], [5.15, 3.65]].forEach(([x, y]) => isoBox(c, A, x, y, 0.1, 0.1, 0, th * 0.75, woodD, woodDD, woodDD));
            isoBox(c, A, 4.6, 3.4, 1.3, 0.7, th * 0.75, th * 0.18, wood, woodD, woodDD);
            const k = A.up(A.toScreen(4.4, 3.45), th * 0.95);
            c.strokeStyle = '#b8902a'; c.lineWidth = 2; c.beginPath(); c.ellipse(k.x, k.y, 9, 4, 0, 0, Math.PI * 2); c.stroke();
            for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const x = k.x + Math.cos(a) * 9, y = k.y + Math.sin(a) * 4;
                c.fillStyle = '#c9a23a'; c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); c.fillRect(-1, 0, 2, 9); c.fillRect(-2.5, 7, 5, 2); c.restore(); }
            const l = A.up(A.toScreen(5.0, 3.25), th * 0.95);
            c.fillStyle = '#4a3a2a'; c.fillRect(l.x - 4, l.y - 3, 8, 3);
            c.fillStyle = 'rgba(255,190,90,0.95)'; rr(c, l.x - 4, l.y - 14, 8, 11, 2); c.fill();
            c.fillStyle = '#4a3a2a'; c.fillRect(l.x - 5, l.y - 16, 10, 2);
            const ch = A.up(A.toScreen(4.6, 4.1), 0);   // 의자
            isoBox(c, A, 4.6, 4.15, 0.45, 0.4, th * 0.45, th * 0.1, wood, woodD, woodDD);
            isoBox(c, A, 4.6, 4.33, 0.45, 0.06, th * 0.45, th * 0.7, wood, woodD, woodDD);
        } },

    /* 3. 창살 창 + 바닥 웅덩이에 비친 시계탑 */
    3: { gx: 6.6, gy: 1.5, reach: 1.1, solid: false, depth: -60, markH: 1.2,
        draw(c, p, A) {
            onWall(c, A, 'right', 6.6, 0.55, w => {
                const H = A.WH, y0 = -H * 0.9, hh = H * 0.28;
                c.fillStyle = '#0e1630'; c.fillRect(w * 0.15, y0, w * 1.7, hh);
                c.fillStyle = '#2a2a40'; c.fillRect(w * 0.95, y0 + hh * 0.25, w * 0.35, hh * 0.75);   // 시계탑
                c.fillStyle = '#f0e6c0'; c.beginPath(); c.arc(w * 1.12, y0 + hh * 0.42, w * 0.11, 0, Math.PI * 2); c.fill();
                c.fillStyle = '#e8e2c8'; c.beginPath(); c.arc(w * 0.45, y0 + hh * 0.3, w * 0.08, 0, Math.PI * 2); c.fill();   // 달
                c.strokeStyle = '#5a5a62'; c.lineWidth = 3;
                for (let i = 0; i <= 5; i++) { const x = w * 0.15 + w * 1.7 * i / 5; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + hh); c.stroke(); }
                c.strokeRect(w * 0.15, y0, w * 1.7, hh);
            });
            const q = A.toScreen(6.6, 1.5);
            c.fillStyle = 'rgba(40,60,90,0.55)'; c.beginPath(); c.ellipse(q.x, q.y, A.tileWidth * 0.55, A.tileHeight * 0.4, 0, 0, Math.PI * 2); c.fill();
            c.save(); c.translate(q.x, q.y); c.scale(-1, 0.45);   // 좌우·상하가 뒤집혀 비친 시계
            c.strokeStyle = 'rgba(240,230,190,0.7)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 2); c.stroke();
            c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin((2 + 25 / 60) / 12 * Math.PI * 2) * 7, -Math.cos((2 + 25 / 60) / 12 * Math.PI * 2) * 7); c.stroke();
            c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(25 / 60 * Math.PI * 2) * 11, -Math.cos(25 / 60 * Math.PI * 2) * 11); c.stroke();
            c.restore();
        } },

    /* 4. 죄수 명부 — 독서대 위 펼친 장부 */
    4: { gx: 8.6, gy: 4.4, size: [0.6, 0.5], markH: 2.8,
        draw(c, p, A) {
            const th = A.tileHeight;
            isoBox(c, A, 8.6, 4.4, 0.18, 0.18, 0, th * 1.1, woodD, woodDD, woodDD);
            isoBox(c, A, 8.6, 4.4, 0.6, 0.5, th * 1.1, th * 0.12, wood, woodD, woodDD);
            const b = A.up(A.toScreen(8.6, 4.4), th * 1.3);
            c.fillStyle = '#f2e8d0'; c.beginPath(); c.moveTo(b.x - 18, b.y + 2); c.quadraticCurveTo(b.x - 9, b.y - 6, b.x, b.y - 2); c.quadraticCurveTo(b.x + 9, b.y - 6, b.x + 18, b.y + 2);
            c.lineTo(b.x + 16, b.y + 9); c.quadraticCurveTo(b.x + 8, b.y + 4, b.x, b.y + 8); c.quadraticCurveTo(b.x - 8, b.y + 4, b.x - 16, b.y + 9); c.closePath(); c.fill();
            c.strokeStyle = 'rgba(60,40,20,0.6)'; c.lineWidth = 0.7;
            for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(b.x - 14, b.y + 1 + i * 2.4); c.lineTo(b.x - 3, b.y + i * 2.4); c.moveTo(b.x + 3, b.y + i * 2.4); c.lineTo(b.x + 14, b.y + 1 + i * 2.4); c.stroke(); }
            c.fillStyle = '#8a1a1a'; c.fillRect(b.x - 1, b.y - 2, 2, 12);   // 책갈피 끈
        } },

    /* 5. 녹슨 자물쇠 — 감방 철창 문에 매달린 다이얼 자물쇠 */
    5: { gx: 10.3, gy: 7.6, reach: 1.2, solid: false, depth: -100, markAt: A => A.up(A.toScreen(11.4, 7.6), A.WH * 0.85),
        draw(c, p, A) {
            const th = A.tileHeight, H = A.WH;
            const a0 = A.toScreen(11.3, 6.3), a1 = A.toScreen(11.3, 8.9);   // 오른쪽 안쪽 감방 철창 (바닥에서 세움)
            c.strokeStyle = '#7a7a82'; c.lineWidth = 3;
            for (let i = 0; i <= 10; i++) { const x = a0.x + (a1.x - a0.x) * i / 10, y = a0.y + (a1.y - a0.y) * i / 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - H * 0.75); c.stroke(); }
            [0.05, 0.4, 0.75].forEach(h => { c.beginPath(); c.moveTo(a0.x, a0.y - H * h); c.lineTo(a1.x, a1.y - H * h); c.stroke(); });
            const m = A.up(A.toScreen(11.3, 7.6), H * 0.38);
            c.fillStyle = '#8a5a2a'; rr(c, m.x - 10, m.y - 6, 20, 18, 3); c.fill();
            c.strokeStyle = '#8a5a2a'; c.lineWidth = 3; c.beginPath(); c.arc(m.x, m.y - 6, 7, Math.PI, 0); c.stroke();
            c.fillStyle = '#d8c8a0'; [-6, 0, 6].forEach(dx => { c.fillRect(m.x + dx - 2, m.y + 1, 4, 7); });
            c.fillStyle = 'rgba(120,60,20,0.6)'; c.fillRect(m.x - 9, m.y + 9, 6, 2); c.fillRect(m.x + 2, m.y - 5, 5, 2);   // 녹
        } },

    /* 6. 식판 — 나무 걸상 위 빵과 그릇 */
    6: { gx: 9.4, gy: 9.8, size: [0.6, 0.5], markH: 2,
        draw(c, p, A) {
            const th = A.tileHeight;
            isoBox(c, A, 9.4, 9.8, 0.6, 0.5, th * 0.55, th * 0.12, wood, woodD, woodDD);
            [[9.2, 9.65], [9.6, 9.65], [9.2, 9.95], [9.6, 9.95]].forEach(([x, y]) => isoBox(c, A, x, y, 0.08, 0.08, 0, th * 0.55, woodD, woodDD, woodDD));
            const t = A.up(A.toScreen(9.4, 9.8), th * 0.7);
            c.fillStyle = '#9a9aa2'; c.beginPath(); c.ellipse(t.x, t.y, 18, 8, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#c8a060'; c.beginPath(); c.ellipse(t.x - 6, t.y - 2, 7, 4, -0.3, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#7a7a82'; c.beginPath(); c.ellipse(t.x + 7, t.y, 5, 3, 0, 0, Math.PI * 2); c.fill();
            c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(t.x - 10, t.y + 4); c.lineTo(t.x + 2, t.y + 5); c.stroke();
        } },

    /* 7. 끊어진 사슬 — 왼쪽 벽 족쇄 고리 + 바닥에 흩어진 사슬 조각 */
    7: { gx: 1.4, gy: 9.4, reach: 1.1, solid: false, depth: -60, markAt: A => A.up(A.toScreen(0, 9.4), A.WH * 0.7),
        draw(c, p, A) {
            onWall(c, A, 'left', 9.4, 0.5, w => {
                const H = A.WH; c.strokeStyle = '#8a8a92'; c.lineWidth = 3;
                [w * 0.5, w * 1.5].forEach(x => { c.beginPath(); c.arc(x, -H * 0.45, 7, 0, Math.PI * 2); c.stroke(); });
            });
            c.strokeStyle = '#8a8a92'; c.lineWidth = 1.8;
            for (let k = 0; k < 6; k++) {
                const q = A.toScreen(1.0 + (k % 3) * 0.35, 8.9 + Math.floor(k / 3) * 0.5);
                for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(q.x + i * 6, q.y + (i % 2), 3.4, 2.2, i % 2 ? 1.2 : 0.2, 0, Math.PI * 2); c.stroke(); }
            }
        } },

    /* 8. 감방 배치도 — 왼쪽 벽 게시판 */
    8: { gx: 0.4, gy: 3.4, size: [0.4, 1.1], solid: false, depth: -100, markAt: A => A.up(A.toScreen(0, 3.4), A.WH * 0.98),
        draw(c, p, A) { onWall(c, A, 'left', 3.4, 0.6, w => {
            const H = A.WH;
            c.fillStyle = '#7a5a34'; c.fillRect(w * 0.1, -H * 0.88, w * 1.8, H * 0.44);
            c.fillStyle = '#e8dcc0'; c.fillRect(w * 0.3, -H * 0.84, w * 1.4, H * 0.36);
            c.strokeStyle = 'rgba(60,40,20,0.7)'; c.lineWidth = 1;
            for (let i = 0; i <= 5; i++) {
                c.beginPath(); c.moveTo(w * 0.4 + w * 1.2 * i / 5, -H * 0.81); c.lineTo(w * 0.4 + w * 1.2 * i / 5, -H * 0.51); c.stroke();
                c.beginPath(); c.moveTo(w * 0.4, -H * 0.81 + H * 0.3 * i / 5); c.lineTo(w * 1.6, -H * 0.81 + H * 0.3 * i / 5); c.stroke();
            }
            c.fillStyle = '#b02020'; c.beginPath(); c.arc(w * 1.48, -H * 0.54, 3, 0, Math.PI * 2); c.fill();   // 25번 감방 표시
            c.fillStyle = '#c9a23a'; [[0.35, -0.85], [1.65, -0.85]].forEach(([x, y]) => { c.beginPath(); c.arc(w * x, H * y, 2.5, 0, Math.PI * 2); c.fill(); });
        }); } },

    /* 9. 간수의 서랍장 — 열린 서랍 속 쪽지 */
    9: { gx: 6.4, gy: 10.0, size: [0.9, 0.55], markH: 2.4,
        draw(c, p, A) {
            const th = A.tileHeight;
            const b = isoBox(c, A, 6.4, 10.0, 0.9, 0.55, 0, th * 1.3, wood, woodD, woodDD);
            isoBox(c, A, 6.4, 10.4, 0.7, 0.35, th * 0.75, th * 0.3, '#2a1a0c', woodD, woodDD);   // 열린 서랍
            const n = A.up(A.toScreen(6.35, 10.42), th * 1.06);
            c.fillStyle = '#f2e8d0'; c.save(); c.translate(n.x, n.y); c.rotate(-0.2); c.fillRect(-8, -4, 16, 8); c.restore();
            c.fillStyle = '#c9a23a'; const h1 = b.P(6.4, b.y1, th * 0.4); c.beginPath(); c.arc(h1.x, h1.y, 2, 0, Math.PI * 2); c.fill();
        } },

    /* 10. 탈옥 터널 — 바닥 구멍, 흙더미, 곡괭이, 널빤지 */
    10: { gx: 3.4, gy: 6.8, size: [1.0, 0.9], solid: true, depth: -40, markH: 1.6,
        draw(c, p, A) {
            const th = A.tileHeight, tw = A.tileWidth;
            c.fillStyle = '#0a0806'; c.beginPath(); c.ellipse(p.x, p.y, tw * 0.42, th * 0.42, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = 'rgba(80,60,40,0.9)'; c.beginPath(); c.ellipse(p.x, p.y - 2, tw * 0.36, th * 0.3, 0, 0, Math.PI); c.fill();
            const d = A.toScreen(3.0, 7.5);   // 흙더미
            c.fillStyle = '#5a4430'; c.beginPath(); c.ellipse(d.x, d.y, tw * 0.3, th * 0.22, 0, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(d.x, d.y, tw * 0.3, th * 0.2, 0, 0, Math.PI); c.fill();
            c.fillStyle = '#6a5038'; c.beginPath(); c.arc(d.x - 4, d.y - 7, 7, Math.PI, 0); c.fill();
            const pk = A.toScreen(3.9, 7.4);   // 곡괭이
            c.strokeStyle = '#7a5030'; c.lineWidth = 3; c.beginPath(); c.moveTo(pk.x - 14, pk.y + 4); c.lineTo(pk.x + 12, pk.y - 8); c.stroke();
            c.strokeStyle = '#8a8a92'; c.lineWidth = 3.5; c.beginPath(); c.arc(pk.x + 10, pk.y - 2, 9, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
            [[3.9, 6.2, 0.4], [2.9, 6.3, -0.3]].forEach(([x, y, r]) => { const q = A.toScreen(x, y); c.save(); c.translate(q.x, q.y); c.rotate(r); c.fillStyle = '#7a5a34'; c.fillRect(-16, -3, 32, 6); c.restore(); });
        } },
};

/* 장식 (조사 불가): 짚 침대, 양동이 */
const DECO = [
    { id: 'cot', type: 'deco', gx: 10.6, gy: 2.8, size: [1.0, 1.6],
      draw(c, p, A) { const th = A.tileHeight;
        isoBox(c, A, 10.6, 2.8, 1.0, 1.6, 0, th * 0.35, '#8a7a4a', '#5a4a2a', '#4a3a20');
        c.fillStyle = 'rgba(200,180,110,0.6)'; for (let i = 0; i < 30; i++) { const q = A.up(A.toScreen(10.2 + (i * 7 % 8) / 10, 2.1 + (i * 13 % 14) / 10), th * 0.37); c.fillRect(q.x, q.y, 7, 1); }
        isoBox(c, A, 10.6, 2.15, 0.8, 0.3, th * 0.35, th * 0.15, '#c8c0a8', '#a8a088', '#989078'); } },
    { id: 'bucket', type: 'deco', gx: 8.0, gy: 7.6, size: [0.4, 0.4],
      draw(c, p, A) { const th = A.tileHeight;
        c.fillStyle = '#5a5048'; c.beginPath(); c.moveTo(p.x - 9, p.y - th * 0.8); c.lineTo(p.x + 9, p.y - th * 0.8); c.lineTo(p.x + 7, p.y); c.lineTo(p.x - 7, p.y); c.closePath(); c.fill();
        c.fillStyle = '#3a3430'; c.beginPath(); c.ellipse(p.x, p.y - th * 0.8, 9, 3.5, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#7a7a82'; c.lineWidth = 1.2; c.beginPath(); c.arc(p.x, p.y - th * 0.8, 9, Math.PI, 0); c.stroke(); } },
];

const R = window.ROOM;
R.puzzles.forEach(o => { if (o.no && LOOK[o.no]) Object.assign(o, LOOK[o.no]); });
R.puzzles.push(...DECO);
// 이 시안에서는 오른쪽 벽의 옛 철창 장식을 숨김 (5번 감방 철창으로 대체)
const oldDecor = R.drawDecor;
R.drawDecor = function (ctx, g) { oldDecor.call(this, ctx, g); };
})();
