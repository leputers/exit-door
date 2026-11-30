/* ============================================================
   HELL 허브 — 구역 9개 + 봉인실로 이어지는 문 10개
   오른쪽 벽: 1~5구역 / 왼쪽 벽: 6~9구역 + 봉인실
   ============================================================ */
(function () {
const SLOTS = window.HELL_HUB_SLOTS;   // 모서리에서 두 벽의 문이 겹치지 않게 2.4부터
const DOORS = window.HELL_ZONES.map((z, i) => ({
    ...z,
    wall: i < 5 ? 'right' : 'left',
    gc: SLOTS[i % 5],
}));
const front = d => d.wall === 'right' ? { gx: d.gc, gy: 1.0 } : { gx: 1.0, gy: d.gc };

window.ROOM = {
    id: 'hell', path: 'hell', root: '../', group: 'hell',
    title: '🔥 HELL · 지하 회랑',
    spawn: { gx: 6, gy: 9.1, faceBack: true },   // 계단 바로 위
    introLine: '여기가 HELL… 문이 열 개나 있어. 수첩(📒)을 잘 챙겨야겠어.',
    introMood: 'sad',

    theme: {
        wallRight: ['#2a0e10', '#1c0809'], wallLeft: ['#140506', '#24090b'],
        wainRight: '#1a0a0a', wainLeft: '#120606', trim: '#7a2a1a', molding: '#8a3020',
        stripe: 'rgba(255,80,40,0.05)', floor: [44, 20, 20], darkness: 0.62, vignette: 0.7,
        dust: 'rgba(255,120,60,0.5)',
    },
    lights: [
        { gx: 6, gy: 6, lift: 0.2, radius: 2.8, strength: 0.75, flicker: true, glow: 'rgba(255,60,20,0.28)', glowRadius: 2.4 },
        { wallX: 6.4, lift: 0.75, radius: 2.4, strength: 0.4, flicker: true, glow: 'rgba(255,90,30,0.1)', glowRadius: 1.6 },
        { wallY: 6.4, lift: 0.75, radius: 2.4, strength: 0.4, flicker: true, glow: 'rgba(255,90,30,0.1)', glowRadius: 1.6 },
    ],

    drawDecor(ctx, g) {
        DOORS.forEach(d => g.door({
            wall: d.wall, gc: d.gc, half: 0.7,
            panel: d.serial ? '#1e1028' : d.open ? '#4a2418' : '#3a2620',
            panelDark: d.serial ? '#0e0614' : '#24120c',
            frame: d.serial ? '#4a2a60' : '#5a3a2a',
            label: d.name, ink: d.serial ? '#6a2a9a' : '#9a1e1e',
            tape: !d.open, seal: d.serial, bars: !d.serial,
        }));
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, tileWidth, tileHeight } = g;
        const c = toScreen(6, 6);
        ctx.strokeStyle = 'rgba(255,70,30,0.55)'; ctx.lineWidth = 2;
        [2.4, 2.0].forEach(r => { ctx.beginPath(); ctx.ellipse(c.x, c.y, tileWidth * r, tileHeight * r, 0, 0, Math.PI * 2); ctx.stroke(); });
        ctx.fillStyle = 'rgba(255,70,30,0.4)';
        ctx.font = `${tileWidth * 0.2}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (let i = 0; i < 12; i++) {
            const a = i / 12 * Math.PI * 2;
            ctx.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ'[i], c.x + Math.cos(a) * tileWidth * 2.2, c.y + Math.sin(a) * tileHeight * 2.2);
        }
        // 바닥 균열
        ctx.strokeStyle = 'rgba(255,90,40,0.35)'; ctx.lineWidth = 1.5;
        [[[2, 8], [3, 9.2], [2.6, 10.5]], [[9, 9], [10.2, 9.6], [10.8, 11]], [[8.5, 3], [9.6, 2.2]]].forEach(path => {
            ctx.beginPath(); path.forEach(([x, y], i) => { const p = toScreen(x, y); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
        });
        ctx.textBaseline = 'alphabetic';

        // 하얀 방으로 올라가는 계단 (아래쪽 바닥)
        const s0 = toScreen(5.2, 10.3), s1 = toScreen(6.8, 10.3), s2 = toScreen(6.8, 11.9), s3 = toScreen(5.2, 11.9);
        ctx.fillStyle = '#0a0404';
        ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y); ctx.lineTo(s3.x, s3.y); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 5; i++) {             // 계단 단 (위로 갈수록 밝게)
            const y = 10.4 + i * 0.3;
            const a = toScreen(5.3, y), b = toScreen(6.7, y), a2 = toScreen(5.3, y + 0.22), b2 = toScreen(6.7, y + 0.22);
            ctx.fillStyle = `rgba(235,230,220,${0.55 - i * 0.1})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(b2.x, b2.y); ctx.lineTo(a2.x, a2.y); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(255,90,40,0.6)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y); ctx.lineTo(s3.x, s3.y); ctx.closePath(); ctx.stroke();
        const lb = toScreen(6, 10.15);
        ctx.fillStyle = 'rgba(255,240,220,0.85)';
        ctx.font = `700 ${Math.max(10, tileWidth * 0.17)}px "Noto Sans KR", sans-serif`; ctx.textAlign = 'center';
        ctx.fillText('▲ 하얀 방', lb.x, lb.y);
    },

    puzzles: [{
        id: 'stairs-hall', type: 'exit', hidden: true, solid: false, icon: '🪜',
        name: '하얀 방', verb: '으로 올라가기', gx: 6, gy: 10.6,
        to: 'hall', spawn: { gx: 9, gy: 2.1, faceBack: false },
        say: '잠깐 위로 올라가서 숨 좀 돌리자.',
    }, ...DOORS.map(d => d.open ? {
        id: `door-${d.id}`, type: 'exit', hidden: true, solid: false, icon: '🚪',
        name: d.name.replace(/^\d+\s/, ''), ...front(d),
        to: `hell/${d.id}`, spawn: { gx: 1.9, gy: 6, faceBack: false, flip: false },
        say: d.serial ? '…봉인실이야. 각오하고 들어가자.' : '들어가 보자!',
    } : {
        id: `door-${d.id}`, type: 'talk', hidden: true, solid: false, icon: '🚧',
        name: d.name.replace(/^\d+\s/, ''), ...front(d),
        say: '아직 문이 열리지 않아. 공사중인거 같아', mood: 'sad',
    })],
};
})();
