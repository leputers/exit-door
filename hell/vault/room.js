/* ============================================================
   HELL 봉인실: 문제 91~100 (직렬 — 앞 번호를 풀어야 다음이 열림)
   91번은 처음부터 열려 있지만, 1~90번에서 모은 쪽지 없이는 풀 수 없다
   ============================================================ */
(function () {
const K = window.Props;
// 석판마다 새겨진 문양 (봉인 내용을 암시)
const GLYPH = { 91: '☽ ⚿ 🕯 ⛓', 92: 'L U M E N', 93: '⚙', 94: '🜚', 95: '♪', 96: '✝', 97: '✧', 98: '∑', 99: 'L', 100: '✺' };

/* 봉인 석판: 잠김(어두움) / 열림(보라빛) / 해제(금이 가고 금빛) — 화면 정면을 향한 돌기둥 */
function stele(no) {
    return function (c, p, A) {
        const th = A.tileHeight, H = th * (no === 100 ? 2.6 : 2.0);
        const lit = !A.locked && !A.solved, sol = A.solved;
        K.box(c, A, A.o.gx, A.o.gy, 0.75, 0.55, 0, th * 0.25, '#3a2a4a');
        const a = K.P(A, A.o.gx - 0.3, A.o.gy + 0.3, th * 0.25), b = K.P(A, A.o.gx + 0.3, A.o.gy - 0.3, th * 0.25);
        const col = sol ? '#5a4a6a' : lit ? '#4a3a62' : '#2a2234';
        c.fillStyle = col;
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x, a.y - H + 8); c.lineTo((a.x + b.x) / 2, a.y - H - 6); c.lineTo(b.x, b.y - H + 8); c.lineTo(b.x, b.y); c.closePath(); c.fill();
        c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(b.x - 5, b.y - H + 8, 5, H - 8);
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - H * 0.55;
        if (lit) {   // 열린 봉인: 문양이 숨 쉬듯 빛남
            const k = 0.55 + Math.sin(A.now * 0.004 + no) * 0.3;
            const g = c.createRadialGradient(mx, my, 0, mx, my, 30); g.addColorStop(0, `rgba(190,120,255,${0.45 * k})`); g.addColorStop(1, 'rgba(190,120,255,0)');
            c.fillStyle = g; c.beginPath(); c.arc(mx, my, 30, 0, Math.PI * 2); c.fill();
        }
        const ink = sol ? '#ffd870' : lit ? '#e2c8ff' : 'rgba(150,120,180,0.35)';
        K.text(c, String(no), mx, a.y - H + 12, 7, ink, 'serif');
        const g = GLYPH[no];
        if (g.includes(' ')) g.split(' ').forEach((ch, i, arr) => K.text(c, ch, mx, my - (arr.length - 1) * 5 + i * 10, 8, ink, 'serif'));
        else K.text(c, g, mx, my, 16, ink, 'serif');
        if (sol) {   // 풀린 석판: 금이 가고 빛이 새어 나옴
            c.strokeStyle = '#ffd870'; c.lineWidth = 1.4;
            c.beginPath(); c.moveTo(mx - 2, a.y - H + 4); c.lineTo(mx + 4, my - 14); c.lineTo(mx - 3, my + 6); c.lineTo(mx + 3, a.y - 4); c.stroke();
        }
    };
}

const P = window.HELL_PUZZLES.map((p, i) => {
    const a = -Math.PI * 0.75 + i / 10 * Math.PI * 2;        // 원형 배치, 91번이 안쪽 위
    const gx = 6.8 + Math.cos(a) * 3.4, gy = 6.2 + Math.sin(a) * 3.4;
    return {
        ...p, gx, gy,
        requires: p.no > 91 ? [p.no - 1] : undefined,
        size: [0.75, 0.55], markH: p.no === 100 ? 3.3 : 2.7, draw: stele(p.no),
    };
});

// 가운데: 마지막 봉인이 풀리면 빛나는 유리병이 떠오르는 제단
const ALTAR = { id: 'altar', type: 'deco', gx: 6.8, gy: 6.2, size: [0.9, 0.9], draw(c, p, A) {
    const th = A.tileHeight;
    K.box(c, A, 6.8, 6.2, 0.9, 0.9, 0, th * 0.3, '#3a2a4a');
    const t = K.box(c, A, 6.8, 6.2, 0.6, 0.6, th * 0.3, th * 0.5, '#4a3a5a').top;
    const done = (window.Escape && window.Escape.state.hell.solved.includes(100));
    const q = K.P(A, 6.8, 6.2, t + 14 + (done ? Math.sin(A.now * 0.002) * 4 + 8 : 0));
    if (done) {
        const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, 40); g.addColorStop(0, 'rgba(255,240,180,0.9)'); g.addColorStop(1, 'rgba(255,220,120,0)');
        c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, 40, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = 'rgba(210,230,250,0.35)'; c.beginPath(); c.arc(q.x, q.y, 9, 0, Math.PI * 2); c.fill();
    c.fillRect(q.x - 3, q.y - 16, 6, 8); c.fillStyle = '#7a5a30'; c.fillRect(q.x - 4, q.y - 19, 8, 4);
    c.fillStyle = done ? '#fff6c8' : 'rgba(200,160,255,0.3)'; c.beginPath(); c.arc(q.x, q.y, done ? 4 : 2.5, 0, Math.PI * 2); c.fill();
} };

window.ROOM = {
    id: 'hell-vault', path: 'hell/vault', root: '../../', group: 'hell',
    title: '🔮 HELL · 봉인실',
    spawn: { gx: 6.8, gy: 9.8, faceBack: true },
    introLine: '봉인 석판이 열 개… 첫 번째만 빛나고 있어.',
    introMood: 'sad',
    ending: true,   // 100번까지 풀면 HELL 클리어 엔딩

    theme: {
        wallRight: ['#1c1028', '#120a1a'], wallLeft: ['#0c0612', '#1a0e24'],
        wainRight: '#140a1c', wainLeft: '#0e0614', trim: '#5a3a7a', molding: '#6a4a8a',
        stripe: 'rgba(190,120,255,0.05)', floor: [30, 22, 40], darkness: 0.7, vignette: 0.7,
        dust: 'rgba(200,150,255,0.5)',
    },
    lights: [
        { gx: 6.8, gy: 6.2, lift: 0, radius: 2.6, strength: 0.6, flicker: true, glow: 'rgba(160,80,255,0.22)', glowRadius: 2.4 },
    ],

    drawDecor(ctx, g) {
        g.door({ wall: 'left', gc: 6, half: 0.8, panel: '#2a1a38', panelDark: '#140a1c', frame: '#3a2450', seal: true, label: '회랑', ink: '#6a2a9a' });
        const { toScreen, up, WH, tileWidth } = g;
        ctx.fillStyle = 'rgba(190,120,255,0.18)';
        ctx.font = `${tileWidth * 0.3}px serif`; ctx.textAlign = 'center';
        '✶ ☽ ✷ ♄ ☿ ♃ ✶'.split(' ').forEach((ch, i) => { const p = up(toScreen(1.5 + i * 1.5, 0), WH * 0.75); ctx.fillText(ch, p.x, p.y); });
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, tileWidth, tileHeight } = g;
        const c = toScreen(6.8, 6.2);
        ctx.strokeStyle = 'rgba(190,120,255,0.45)'; ctx.lineWidth = 2;
        [3.9, 1.2].forEach(r => { ctx.beginPath(); ctx.ellipse(c.x, c.y, tileWidth * r, tileHeight * r, 0, 0, Math.PI * 2); ctx.stroke(); });
    },

    puzzles: [
        ...P,
        ALTAR,
        { id: 'exit-hub', type: 'exit', hidden: true, solid: false, icon: '🚪', name: '회랑', verb: '으로 돌아가기',
          gx: 1.0, gy: 6, to: 'hell', spawn: { gx: 2.0, gy: 10.4 }, say: '회랑으로 돌아가자.' },
    ],
};
})();
