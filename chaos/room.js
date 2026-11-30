/* ============================================================
   CHAOS — EASY 문 뒤에 숨은 방 (이스터에그)
   · 극악 10문제 (C1~C10, 힌트 없음)
   · 다 풀고 나가려 하면 블랙홀 → 10초 타임어택(11번, 정답은 해시로만)
   · 성공: 표식(A/B/O 중 랜덤, 한 번 정해지면 고정) / 실패: 카오스 방만 초기화
   ============================================================ */
(function () {
const POS = [[2.2, 1.8], [5, 1.4], [8.5, 1.4], [10.3, 4], [10.3, 7.5],
             [8.5, 10.3], [5, 10.3], [2.2, 9.6], [6.8, 6], [3.6, 4.2]];
const K = window.Props;
const NEON = ['#ff2a6a', '#00e0ff', '#fdd835', '#8e24aa', '#43a047', '#fb8c00', '#ff2a6a', '#00e0ff', '#e53935', '#1e88e5'];

/* 문제마다 모노리스 앞면에 새겨진 그림 (x,y = 앞면 가운데, k = 크기) */
const SIGIL = {
    c01(c, x, y, k, col) {   // 깨진 거울
        c.fillStyle = 'rgba(200,220,255,0.5)'; c.fillRect(x - k, y - k * 1.3, k * 2, k * 2.6);
        c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 2, y - k * 1.3); c.lineTo(x + 3, y - 2); c.lineTo(x - 4, y + 4); c.lineTo(x + 2, y + k * 1.3); c.moveTo(x + 3, y - 2); c.lineTo(x + k, y - 4); c.stroke();
        K.text(c, 'BIOT', x, y + k * 1.9, k * 0.6, col, 'monospace');
    },
    c02(c, x, y, k, col) { [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy], i) => { c.strokeStyle = col; c.lineWidth = 1.4; c.strokeRect(x + dx * k * 0.6 - k * 0.45, y + dy * k * 0.7 - k * 0.45, k * 0.9, k * 0.9); K.text(c, String(i + 1), x + dx * k * 0.6, y + dy * k * 0.7, k * 0.6, col, 'sans-serif'); }); },
    c03(c, x, y, k, col) { 'OTTFFSSEN?'.split('').forEach((ch, i) => K.text(c, ch, x - k * 0.6 + (i % 2) * k * 1.2, y - k * 1.6 + Math.floor(i / 2) * k * 0.8, k * 0.55, i === 9 ? '#fff' : col, 'monospace')); },
    c04(c, x, y, k, col) {
        c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, k, 0, Math.PI * 2); c.stroke();
        const a = performance.now() * 0.004; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * k * 0.85, y - Math.cos(a) * k * 0.85); c.moveTo(x, y); c.lineTo(x + Math.sin(a / 12) * k * 0.5, y - Math.cos(a / 12) * k * 0.5); c.stroke();
    },
    c05(c, x, y, k, col) { [-1, 0, 1].forEach(i => { c.strokeStyle = col; c.lineWidth = 1.3; c.strokeRect(x + i * k * 0.8 - k * 0.3, y - k, k * 0.6, k * 2); }); c.fillStyle = col; c.fillRect(x + k * 0.8 - k * 0.3, y - k, k * 0.6, k * 2); },
    c06(c, x, y, k, col) { K.text(c, '7', x, y, k * 2.4, col, 'serif'); c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - k, y + k); c.lineTo(x + k, y - k); c.stroke(); },
    c07(c, x, y, k, col) { c.fillStyle = col; c.fillRect(x - k, y, k * 2, k * 0.9); c.fillStyle = '#fff'; c.fillRect(x - k, y, k * 2, k * 0.25); [-0.5, 0, 0.5].forEach(d => { c.fillStyle = '#f2ead8'; c.fillRect(x + d * k - 1, y - k * 0.6, 2, k * 0.6); c.fillStyle = '#ffcf5a'; c.beginPath(); c.arc(x + d * k, y - k * 0.75, 1.8, 0, Math.PI * 2); c.fill(); }); K.text(c, '?', x, y + k * 1.6, k * 0.8, col, 'sans-serif'); },
    c08(c, x, y, k, col) { K.text(c, '→ ← ', x, y - k * 0.6, k * 0.8, col, 'sans-serif'); K.text(c, '1111', x, y + k * 0.6, k * 0.7, '#fff', 'monospace'); },
    c09(c, x, y, k, col) { ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#283593', '#8e24aa'].forEach((cl, i) => { c.strokeStyle = cl; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y + k * 0.6, k * 1.3 * (1 - i / 9), Math.PI, 0); c.stroke(); }); },
    c10(c, x, y, k, col) { c.strokeStyle = col; c.lineWidth = 1.4; c.beginPath(); for (let t = 0; t < 14; t += 0.2) c.lineTo(x + Math.cos(t + performance.now() * 0.002) * t * k * 0.08, y + Math.sin(t + performance.now() * 0.002) * t * k * 0.08); c.stroke(); K.text(c, '7', x, y, k * 0.6, '#fff', 'sans-serif'); },
};

/* 공중에 뜬 검은 모노리스 — 가끔 RGB로 지직거림 */
function monolith(id, col) {
    return function (c, p, A) {
        const th = A.tileHeight, H = th * 2.2, fl = Math.sin(A.now * 0.0015 + p.x) * 4 - 8;
        c.fillStyle = `rgba(0,0,0,0.4)`; c.beginPath(); c.ellipse(p.x, p.y, 16, 6, 0, 0, Math.PI * 2); c.fill();
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 26); g.addColorStop(0, col + '55'); g.addColorStop(1, col + '00');
        c.fillStyle = g; c.beginPath(); c.ellipse(p.x, p.y, 26, 10, 0, 0, Math.PI * 2); c.fill();
        const glitch = (Math.floor(A.now / 120) + p.x | 0) % 23 === 0;
        const draw = (dx, alpha, tint) => {
            c.save(); c.translate(dx, fl); c.globalAlpha = alpha;
            K.box(c, A, A.o.gx, A.o.gy, 0.7, 0.35, 0, H, tint || '#1a1420', tint || '#0c0a10', tint || '#14101a');
            c.restore();
        };
        if (glitch) { draw(-3, 0.5, '#ff2a6a'); draw(3, 0.5, '#00e0ff'); }
        draw(0, 1);
        const a = K.P(A, A.o.gx - 0.35, A.o.gy + 0.175, 0), b = K.P(A, A.o.gx + 0.35, A.o.gy + 0.175, 0);
        const fx = (a.x + b.x) / 2, fy = (a.y + b.y) / 2 - H * 0.55 + fl;
        c.save(); if (A.solved) c.globalAlpha = 0.45;
        c.shadowColor = col; c.shadowBlur = 8;
        SIGIL[id](c, fx, fy, A.tileWidth * 0.12, col);
        c.restore();
        if (A.solved) { c.strokeStyle = '#7dff9a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(fx - 8, fy - 20); c.lineTo(fx - 2, fy - 4); c.lineTo(fx + 6, fy - 14); c.stroke(); }
    };
}

const P = window.HELL_PUZZLES.map((p, i) => ({ ...p, gx: POS[i][0], gy: POS[i][1], size: [0.55, 0.4], markH: 3.0, draw: monolith(p.key, NEON[i]) }));
const MARKS = ['A', 'B', 'O'];
const LIMIT = 10;                                   // 타임어택 제한 시간(초)
const HALL_EASY_FRONT = { gx: 3, gy: 2.1, faceBack: false };
const $ = id => document.getElementById(id);

function chaos(E) { return (E.state.chaos = E.state.chaos || {}); }

function leaveToHall(E, line) {
    E.setLeaving(true);
    if (line) E.say(line, 1600);
    E.setSpawn('hall', HALL_EASY_FRONT);
    setTimeout(() => E.goTo('hall'), line ? 900 : 0);
}

/* ── 출구: 다 풀었으면 함정 발동 ── */
function onExit(E) {
    const cs = chaos(E);
    if (cs.cleared) return leaveToHall(E, '이제 정말 나갈 수 있어.');
    const solved = (E.state.rooms.chaos.solved || []).length;
    if (solved < P.length) return leaveToHall(E, '…일단 나가자. 혼돈은 그대로 남아 있겠지만.');

    E.setLeaving(true);
    E.setMood('sad', 4000);
    E.say('어…? 바닥이… 갈라지고 있어!', 1600);
    $('cracks').classList.add('show'); E.emit('crack');
    setTimeout(() => {
        E.fx('blackhole', 2300).then(startAttack.bind(null, E));
    }, 1400);
}

/* ── 블랙홀 10초 타임어택 ── */
let timer = null;
function startAttack(E) {
    $('cracks').classList.remove('show');
    const bh = $('bh'); bh.classList.add('active');
    $('bh-q').textContent = window.CHAOS_FINAL.desc;
    $('bh-play').hidden = false; $('bh-result').hidden = true;
    const input = $('bh-input'); input.value = ''; setTimeout(() => input.focus(), 50);
    const end = performance.now() + LIMIT * 1000;
    let paused = 0, pauseAt = 0, busy = false, lastSec = LIMIT + 1;
    const t0 = performance.now();   // 정답 확인(느린 해시) 동안은 시간이 멈춤
    const tick2 = () => {
        if (busy) return;
        const left = Math.max(0, end + paused - performance.now()) / 1000;
        $('bh-count').textContent = left.toFixed(1);
        $('bh-count').classList.toggle('danger', left < 3);
        if (Math.ceil(left) < lastSec && left > 0) { lastSec = Math.ceil(left); E.emit('tick', { left: lastSec }); }
        if (left <= 0) { clearInterval(timer); E.emit('attackFail'); fail(E); }
    };
    tick2(); timer = setInterval(tick2, 50);
    const submit = async () => {
        if (busy || !input.value.trim()) return;
        busy = true; pauseAt = performance.now(); input.disabled = true;
        const C = window.BoriCrypto;
        const h = await C.answerHash(window.CHAOS_FINAL.key, C.normalize(input.value));
        paused += performance.now() - pauseAt; busy = false; input.disabled = false;
        if (window.CHAOS_FINAL.hashes.includes(h)) { clearInterval(timer); E.emit('attackOk', { elapsed: (performance.now() - t0 - paused) / 1000 }); success(E); }
        else { const card = $('bh-play'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); input.focus(); input.select(); }
    };
    $('bh-submit').onclick = submit;
    input.onkeydown = e => { if (e.key === 'Enter') submit(); };
}

function success(E) {
    const cs = chaos(E);
    cs.cleared = true;
    cs.mark = cs.mark || MARKS[Math.floor(Math.random() * MARKS.length)];
    E.saveState();
    $('bh-play').hidden = true; $('bh-result').hidden = false;
    $('bh-result').innerHTML = `
        <div class="bh-title">혼돈에서 살아 돌아왔다</div>
        <p>혼돈의 주인을 찾아가라.<br>아래의 표식을 담아 말을 건네면, 그가 너를 알아볼 것이다.</p>
        <div class="bh-mark">${cs.mark}</div>
        <button id="bh-leave" class="submit-btn big-btn">하얀 방으로 돌아가기</button>`;
    $('bh-leave').onclick = () => { $('bh').classList.remove('active'); leaveToHall(E); };
}

function fail(E) {
    const cs = chaos(E);
    cs.fails = (cs.fails || 0) + 1;
    E.state.rooms.chaos = { solved: [], total: P.length };   // 카오스 방만 초기화 (HELL 기록은 유지)
    E.saveState();
    $('bh-play').hidden = true; $('bh-result').hidden = false;
    $('bh-result').innerHTML = `
        <div class="bh-title fail">시간이 멈췄다</div>
        <p>혼돈이 너를 뱉어냈다.<br>이 방의 모든 봉인이 처음으로 되돌아간다.</p>`;
    setTimeout(() => { $('bh').classList.remove('active'); leaveToHall(E); }, 3200);
}

window.ROOM = {
    id: 'chaos', path: 'chaos', root: '../', group: 'chaos',
    title: '🌀 CHAOS · ???',
    spawn: { gx: 6, gy: 8.5, faceBack: true },
    introLine: '여긴… EASY가 아니야. 공기가 일그러져 있어.',
    introMood: 'sad',
    completeLine: '…다 풀었어. 이제 나가기만 하면 돼. 그런데 왜 이렇게 불안하지?',

    theme: {
        wallRight: ['#140a1e', '#0a0612'], wallLeft: ['#06040a', '#120a1a'],
        wainRight: '#0e0814', wainLeft: '#08050c', trim: '#ff2a6a', molding: '#00e0ff',
        stripe: 'rgba(255,255,255,0.03)', floor: [22, 16, 30], floorLines: [0.3, 0.45],
        darkness: 0.55, vignette: 0.75, void: '#040208', dust: 'rgba(255,80,200,0.6)',
    },
    lights: [
        { gx: 6.8, gy: 6, lift: 0.3, radius: 2.4, strength: 0.6, flicker: true, glow: 'rgba(255,40,140,0.2)', glowRadius: 2.2 },
        { wallX: 3, lift: 0.6, radius: 1.4, strength: 0.4, flicker: true, glow: 'rgba(0,220,255,0.14)', glowRadius: 1.2 },
        { wallX: 9.5, lift: 0.6, radius: 1.4, strength: 0.4, flicker: true, glow: 'rgba(255,220,0,0.12)', glowRadius: 1.2 },
    ],

    drawDecor(ctx, g) {
        const { toScreen, poly, up, lerpP, WH } = g;
        const colors = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#283593', '#8e24aa'];
        // 벽에 지직거리는 무지개 노이즈 띠
        const noise = (p0, p1, seed) => {
            for (let i = 0; i < 26; i++) {
                const t0 = ((i * 29 + seed) % 97) / 97, w = 0.03 + ((i * 7) % 5) * 0.015;
                const h = WH * (0.4 + ((i * 41 + seed) % 50) / 100), th = 2 + (i % 4) * 2;
                const a = lerpP(p0, p1, t0), b = lerpP(p0, p1, Math.min(1, t0 + w));
                ctx.fillStyle = colors[(i + seed) % 7] + '66';
                poly([up(a, h), up(b, h), up(b, h + th), up(a, h + th)]); ctx.fill();
            }
        };
        noise(toScreen(0, 0), toScreen(12, 0), 3); noise(toScreen(0, 12), toScreen(0, 0), 5);
        // 깨진 벽 금
        ctx.strokeStyle = 'rgba(255,42,106,0.55)'; ctx.lineWidth = 1.5;
        [[2.5, 0.9, 4, 0.35], [8, 0.95, 9.2, 0.5], [10.5, 0.8, 11.5, 0.45]].forEach(([a, h0, b, h1]) => {
            const p = up(toScreen(a, 0), WH * h0), q = up(toScreen(b, 0), WH * h1);
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo((p.x + q.x) / 2 - 8, (p.y + q.y) / 2 + 4); ctx.lineTo(q.x, q.y); ctx.stroke();
        });
        g.door({ wall: 'left', gc: 6, half: 0.8, panel: '#120a1a', panelDark: '#05030a', frame: '#2a1040',
                 label: 'EXIT', ink: '#ff2a6a', plate: '#141018', cracks: true });
    },
    drawFloorDecor(ctx, g) {
        const { toScreen, tileWidth, tileHeight } = g;
        const c = toScreen(6.8, 6);
        ['rgba(255,42,106,0.5)', 'rgba(0,224,255,0.45)', 'rgba(253,216,53,0.35)'].forEach((col, i) => {
            ctx.strokeStyle = col; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(c.x + i * 2, c.y - i, tileWidth * (1.9 - i * 0.35), tileHeight * (1.9 - i * 0.35), 0, 0, Math.PI * 2); ctx.stroke();
        });
        ctx.strokeStyle = 'rgba(0,224,255,0.35)'; ctx.lineWidth = 1.5;   // 바닥 균열
        [[[1.5, 7], [3, 8.2], [2.6, 10.5]], [[9, 2.5], [10, 3.5], [11.2, 3.1]], [[7.5, 8.5], [8.4, 9.8]]].forEach(path => {
            ctx.beginPath(); path.forEach(([x, y], i) => { const p = toScreen(x, y); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
        });
    },

    puzzles: [
        ...P,
        { id: 'chaos-exit', type: 'talk', hidden: true, solid: false, icon: '🚪', name: '출구', promptVerb: '로 나가기',
          gx: 1.0, gy: 6, onInteract: onExit },
    ],
};

// 가끔 화면이 지지직
setInterval(() => { if (window.Escape && Math.random() < 0.5) window.Escape.fx('glitch', 160 + Math.random() * 200); }, 4500);
})();
