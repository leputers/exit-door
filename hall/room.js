/* ============================================================
   두 번째 방: 하얀 방 (세 갈래 문)
   - NORMAL → normal/ (맨덜린 저택 추리극), HELL → hell/ 허브
   - 왼쪽 벽 '추억' 문은 아직 닫혀 있음 (안내 대사만)
   - EASY 는 이스터에그: HELL 클리어 후 7번 두드리면 팻말이 무지개색으로 바뀌고
     문틈에 비밀 단어(해시로만 저장, 원본은 tools/chaos_source.py)를 넣으면 CHAOS 방이 열린다
   ============================================================ */
(function () {
const DOORS = [
    { id: 'door-easy',   label: 'EASY',   gc: 3,   panel: '#cfe6cf', panelDark: '#a9cfa9', ink: '#2f7a3a' },
    { id: 'door-normal', label: 'NORMAL', gc: 6,   panel: '#f1d9b5', panelDark: '#ddb985', ink: '#b8641a', open: true, to: 'normal' },
    { id: 'door-hell',   label: 'HELL',   gc: 9,   panel: '#5a1f22', panelDark: '#3e1416', ink: '#c0262d', open: true, to: 'hell' },
];
const DOOR_HALF = 0.8; // 문 폭의 절반 (타일 단위)
const MEMORY_GC = 10;  // 왼쪽 벽 '추억' 문 위치 (창문 4~8 옆)

/* ── EASY 이스터에그 ── */
const SEVEN_COLORS = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#283593', '#8e24aa'];
const KNOCK_LINES = [
    '어? 팻말이 빨갛게 변했어.',
    '이번엔 주황색… 두드릴 때마다 색이 바뀌나 봐.',
    '노란색. 어디서 본 순서인데…',
    '초록… 비 온 뒤 하늘에 걸리는 그거 같아.',
    '파랑. 루시엔이 남긴 빛을 나누면 이렇게 된다던데.',
    '남색… 하나만 더.',
    '보라색! 일곱 빛깔이 다 모였어. …문틈이 열렸어!',
];
let knock = 0;
// 페이지를 열 때 이미 카오스가 열려 있었는지 (안내 문구용)
const CHAOS_OPEN = (() => { try { const v = JSON.parse(localStorage.getItem('boriEscape.v2')); return !!(v && v.chaos && v.chaos.unlocked); } catch (e) { return false; } })();
const st = () => window.Escape.state;
const chaosState = () => (st().chaos = st().chaos || {});

function easySign() {
    const E = window.Escape;
    if (E && E.state.chaos && E.state.chaos.unlocked)
        return { label: 'CHAOS', panel: '#1a1022', panelDark: '#0a0610', ink: '#ff2a6a', plate: '#141018', tape: false, cracks: true };
    const base = { label: 'EASY', panel: '#cfe6cf', panelDark: '#a9cfa9', ink: '#2f7a3a', tape: true };
    if (knock > 0) return { ...base, plate: SEVEN_COLORS[knock - 1], ink: knock === 3 ? '#5a4a00' : '#ffffff' };
    return base;
}

function openGate(E) {
    E.prompt({
        icon: '🌈', name: '문틈',
        desc: '문틈 너머에서 속삭임이 들린다.\n\n"일곱 빛깔을 하나의 이름으로 불러라."\n\n(영어로)',
        line: '뭐라고 불러야 하지…?',
        wrongLine: '문틈이 조용해졌어… 다른 이름일까?',
        check: async raw => (await BoriCrypto.answerHash(window.CHAOS_GATE.key, BoriCrypto.normalize(raw))) === window.CHAOS_GATE.h,
        onOk: () => {
            chaosState().unlocked = true; E.saveState();
            E.setLeaving(true); E.redraw();
            E.setMood('sad', 3000);
            E.say('일곱 빛깔이… 섞이고 있어?! 빨려 들어가!', 2200);
            E.fx('swirl', 2200).then(() => E.goTo('chaos'));
        },
    });
}

function knockEasy(E) {
    if (chaosState().unlocked) {            // 이미 열린 뒤: 바로 입장
        E.setLeaving(true);
        E.say('…혼돈이 기다리고 있어.', 1400);
        E.fx('glitch', 600);
        setTimeout(() => E.goTo('chaos'), 700);
        return;
    }
    if (!st().cleared) {                    // HELL 클리어 전: 떡밥만
        knock++;
        E.setMood('sad', 2000);
        if (knock >= 3 && knock % 2 === 1) {
            E.fx('glitch', 320);
            E.say('…문 너머에서 누가 그랬어. "더 깊은 곳의 봉인을 모두 풀고 오라"고.', 3400);
        } else {
            E.say('아직 문이 열리지 않아. 공사중인거 같아', 2400);
        }
        return;
    }
    if (knock < 7) {                        // HELL 클리어 후: 무지개
        knock++;
        E.redraw();
        if (knock >= 4) E.fx('glitch', 180 + knock * 30);
        E.setMood(knock === 7 ? 'happy' : 'normal', 1800);
        E.say(KNOCK_LINES[knock - 1], 2600);
        if (knock === 7) setTimeout(() => openGate(E), 1300);
    } else {
        openGate(E);
    }
}

window.ROOM = {
    id: 'hall',
    title: '🚪 하얀 방 · 세 갈래 문',
    spawn: { gx: 6, gy: 8.5, faceBack: true },
    introLine: '여긴… 새하얀 방이네? 문이 세 개나 있어!',
    introMood: 'normal',
    next: null,

    theme: {
        wallRight: ['#f8f6f1', '#ebe8e1'],
        wallLeft: ['#dad6cc', '#ece9e2'],
        wainRight: '#e6e1d6',
        wainLeft: '#d6d1c5',
        trim: '#cdbf98',
        molding: '#dccfa9',
        stripe: 'rgba(0,0,0,0.025)',
        wainLine: 0.08,
        cornerLine: 0.12,
        floor: [222, 218, 210],
        floorLines: [0.04, 0.07],
        darkness: 0.06,
        vignette: 0.18,
        void: '#f1eee8',
    },

    lights: [],

    drawDecor(ctx, g) {
        const { toScreen, poly, up, lerpP, WH, tileWidth } = g;

        // 왼쪽 벽: 큰 창문 (낮 햇빛)
        const a = toScreen(0, 4), b = toScreen(0, 8);
        const bot = WH * 0.3, top = WH * 0.88;
        ctx.fillStyle = '#d9d2c2'; poly([up(a, bot - 5), up(b, bot - 5), up(b, top + 5), up(a, top + 5)]); ctx.fill();
        const sky = ctx.createLinearGradient(0, a.y - top, 0, a.y - bot);
        sky.addColorStop(0, '#bfe0ff'); sky.addColorStop(1, '#eef7ff');
        ctx.fillStyle = sky; poly([up(a, bot), up(b, bot), up(b, top), up(a, top)]); ctx.fill();
        ctx.strokeStyle = '#d9d2c2'; ctx.lineWidth = 4;
        for (let i = 1; i < 3; i++) { const m = lerpP(a, b, i / 3); ctx.beginPath(); ctx.moveTo(m.x, m.y - bot); ctx.lineTo(m.x, m.y - top); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(a.x, a.y - (bot + top) / 2); ctx.lineTo(b.x, b.y - (bot + top) / 2); ctx.stroke();

        // 왼쪽 벽: 추억의 문 (아직 닫힘, 꼬마전구)
        g.door({ wall: 'left', gc: MEMORY_GC, half: 0.8, panel: '#c89a6a', panelDark: '#a87a4a', frame: '#8a6a4a',
                 label: '추억', ink: '#b05a3a', plate: '#fff4e0', fairy: true });

        // 오른쪽 벽: 문 3개 + 팻말 (엔진 공용 문 그리기 사용)
        DOORS.forEach(d => {
            const look = d.label === 'EASY' ? easySign()
                : { label: d.label, panel: d.panel, panelDark: d.panelDark, ink: d.ink, tape: !d.open, cracks: d.label === 'HELL' };
            g.door({ wall: 'right', gc: d.gc, half: DOOR_HALF, ...look });
        });
    },

    drawFloorDecor(ctx, g) {
        const { toScreen, tileWidth, tileHeight } = g;
        // 가운데 원형 러그
        const c = toScreen(6, 6);
        ctx.fillStyle = 'rgba(180,170,150,0.25)';
        ctx.beginPath(); ctx.ellipse(c.x, c.y, tileWidth * 2.4, tileHeight * 2.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(200,180,130,0.6)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(c.x, c.y, tileWidth * 2.1, tileHeight * 2.1, 0, 0, Math.PI * 2); ctx.stroke();
        // 창문 햇빛이 바닥에 떨어진 자리
        const s0 = toScreen(1, 4.5), s1 = toScreen(3.5, 4.5), s2 = toScreen(3.5, 7.5), s3 = toScreen(1, 7.5);
        ctx.fillStyle = 'rgba(255,250,225,0.35)';
        ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y); ctx.lineTo(s3.x, s3.y); ctx.closePath(); ctx.fill();
    },

    // 문 앞 상호작용 지점 (그림은 배경에 있으므로 hidden)
    puzzles: DOORS.map(d => d.label === 'EASY' ? {
        id: d.id, type: 'talk', hidden: true, solid: false,
        name: CHAOS_OPEN ? 'CHAOS 문' : 'EASY 문', icon: '🚪', gx: d.gc, gy: 1.0,
        promptVerb: CHAOS_OPEN ? ' 들어가기' : ' 두드리기',
        onInteract: knockEasy,
    } : d.open ? {
        id: d.id, type: 'exit', hidden: true, solid: false,
        name: `${d.label} 문`, icon: '🚪', gx: d.gc, gy: 1.0,
        to: d.to, say: d.label === 'HELL' ? '…뜨거운 바람이 새어 나와. 들어가 보자!' : '고풍스러운 저택 냄새가 나… 사건의 냄새도!',
    } : {
        id: d.id, type: 'talk', hidden: true, solid: false,
        name: `${d.label} 문`, icon: '🚧', gx: d.gc, gy: 1.0,
        say: '아직 문이 열리지 않아. 공사중인거 같아',
        mood: 'sad',
    }).concat([{
        id: 'door-memory', type: 'talk', hidden: true, solid: false,
        name: '추억의 문', icon: '🎞️', gx: 1.0, gy: MEMORY_GC,
        say: '문 너머에서 웃음소리가 들려… "우리들의 추억을 회상하는 중이에요. 조금만 기다려 주세요."',
        mood: 'happy',
    }]),
};
})();

/* 하얀 방 소품 (조사 불가 장식) */
(function () {
const K = window.Props;
const plant = (gx, gy) => ({ id: `plant-${gx}`, type: 'deco', gx, gy, size: [0.5, 0.5], draw(c, p, A) {
    const top = K.cyl(c, A, gx, gy, 0.2, 0, A.tileHeight * 0.6, '#d8cfc0');
    c.fillStyle = '#5a4030'; c.beginPath(); c.ellipse(top.x, top.y, A.tileWidth * 0.17, A.tileHeight * 0.15, 0, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.38, sw = Math.sin(A.now * 0.001 + i) * 0.04;
        c.strokeStyle = i % 2 ? '#5a9a5a' : '#3a7a44'; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(top.x, top.y); c.quadraticCurveTo(top.x + Math.cos(a + sw) * 14, top.y - 18, top.x + Math.cos(a + sw) * 22, top.y - 14 + Math.sin(a) * 20); c.stroke();
    }
} });
window.ROOM.puzzles.push(
    plant(1.0, 1.0), plant(11.0, 1.0),
    { id: 'bench', type: 'deco', gx: 6, gy: 10.6, size: [2.0, 0.5], draw(c, p, A) {
        const th = A.tileHeight;
        [[5.2, 10.6], [6.8, 10.6]].forEach(([x, y]) => K.box(c, A, x, y, 0.12, 0.4, 0, th * 0.5, '#b8a888'));
        K.box(c, A, 6, 10.6, 2.0, 0.5, th * 0.5, th * 0.12, '#e8dcc4', '#c8b898', '#b8a888');
    } },
    { id: 'coatstand', type: 'deco', gx: 1.0, gy: 11.0, size: [0.4, 0.4], draw(c, p, A) {
        const th = A.tileHeight;
        c.fillStyle = '#8a6a4a'; c.fillRect(p.x - 1.5, p.y - th * 2.6, 3, th * 2.6);
        c.beginPath(); c.ellipse(p.x, p.y, 10, 4, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#c0392b'; K.rrect(c, p.x + 2, p.y - th * 2.4, 7, th * 1.2, 3); c.fill();   // 걸어 둔 빨간 우산
        c.fillStyle = '#5a6a8a'; c.beginPath(); c.ellipse(p.x - 6, p.y - th * 2.3, 6, 10, 0.2, 0, Math.PI * 2); c.fill();   // 외투
    } },
);
})();
