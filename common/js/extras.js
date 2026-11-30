/* ============================================================
   부가 기능 — 소리 · 업적 · 테스트 모드(?debug)
   · 게임 엔진(engine.js)이 window 'bori' 이벤트로 알려 주는 일에 반응한다
   · 시작 화면(index.html)에서는 엔진 없이 업적 보기·소리·디버그만 동작
   · 여기서 오류가 나도 게임 진행에는 영향이 없도록 전부 try 로 감싼다
   ============================================================ */
(function () {
'use strict';
if (window.__boriExtras) return;
window.__boriExtras = true;

const STORE = 'boriEscape.v2';
const E = () => window.Escape;                       // 방 안에서만 존재
const ROOT = E() ? E().room.root : '';
const ROOM = E() ? E().room : { id: 'title', group: 'title' };
const $ = id => document.getElementById(id);
const getState = () => { if (E()) return E().state; try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } };
const putState = st => { if (E()) E().saveState(); else try { localStorage.setItem(STORE, JSON.stringify(st)); } catch (e) { /* 무시 */ } };
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } };

/* ============================================================
   1. 소리 — 파일 없이 Web Audio 로 직접 합성
   ============================================================ */
const Sound = (() => {
    let ac = null, master = null, sfxBus = null, bgmBus = null, muted = lsGet('boriSound', 'on') === 'off';
    let bgmTimer = null, bgmStarted = false;

    function ensure() {
        if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ac = new AC();
        master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ac.destination);
        sfxBus = ac.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
        bgmBus = ac.createGain(); bgmBus.gain.value = 0.16; bgmBus.connect(master);
        return ac;
    }
    // 첫 키·클릭·터치 후부터 소리 (브라우저 자동재생 정책)
    const unlock = () => { if (!ensure()) return; if (!bgmStarted) { bgmStarted = true; startBgm(); } };
    ['keydown', 'pointerdown', 'touchstart'].forEach(ev => window.addEventListener(ev, unlock, { passive: true }));

    function tone(freq, dur, opt = {}) {
        if (!ac) return;
        const t0 = ac.currentTime + (opt.delay || 0);
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = opt.type || 'sine'; o.frequency.setValueAtTime(freq, t0);
        if (opt.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.slide), t0 + dur);
        if (opt.detune) o.detune.value = opt.detune;
        const v = opt.vol ?? 0.3, a = opt.attack ?? 0.005;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(opt.bus || sfxBus); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    function noise(dur, opt = {}) {
        if (!ac) return;
        const t0 = ac.currentTime + (opt.delay || 0);
        const len = Math.max(1, Math.floor(ac.sampleRate * dur)), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        const src = ac.createBufferSource(); src.buffer = buf;
        const f = ac.createBiquadFilter(); f.type = opt.filter || 'bandpass'; f.frequency.setValueAtTime(opt.freq || 1200, t0); f.Q.value = opt.q || 1;
        if (opt.sweep) f.frequency.exponentialRampToValueAtTime(opt.sweep, t0 + dur);
        const g = ac.createGain(), v = opt.vol ?? 0.2;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + (opt.attack ?? 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(f); f.connect(g); g.connect(opt.bus || sfxBus); src.start(t0); src.stop(t0 + dur + 0.05);
    }
    const N = n => 440 * Math.pow(2, (n - 69) / 12);   // MIDI → Hz

    const SFX = {
        step:     () => noise(0.05, { freq: 300 + Math.random() * 120, q: 2, vol: 0.06 }),
        blip:     () => tone(880, 0.07, { type: 'triangle', vol: 0.12 }),
        paper:    () => noise(0.18, { freq: 3200, q: 0.8, vol: 0.08, sweep: 1800 }),
        wrong:    () => { tone(N(52), 0.16, { type: 'square', vol: 0.09 }); tone(N(47), 0.26, { type: 'square', vol: 0.09, delay: 0.14 }); },
        solve:    () => [72, 76, 79, 84].forEach((n, i) => tone(N(n), 0.32, { type: 'triangle', vol: 0.16, delay: i * 0.07 })),
        clue:     () => [84, 88, 91, 96, 91].forEach((n, i) => tone(N(n), 0.22, { type: 'sine', vol: 0.12, delay: i * 0.06 })),
        story:    () => [57, 64, 69, 72].forEach((n, i) => tone(N(n), 1.2, { type: 'sine', vol: 0.12, delay: i * 0.18, attack: 0.08 })),
        hint:     () => { tone(N(81), 0.6, { vol: 0.12 }); tone(N(88), 0.6, { vol: 0.08, delay: 0.12 }); },
        unlock:   () => [60, 64, 67, 72, 76].forEach((n, i) => tone(N(n), 0.5, { type: 'triangle', vol: 0.14, delay: i * 0.05 })),
        whoosh:   () => noise(0.7, { filter: 'lowpass', freq: 3000, sweep: 200, vol: 0.18, attack: 0.15 }),
        knock:    () => { noise(0.06, { filter: 'lowpass', freq: 500, vol: 0.35 }); noise(0.06, { filter: 'lowpass', freq: 450, vol: 0.3, delay: 0.14 }); },
        glitch:   () => { for (let i = 0; i < 5; i++) { noise(0.04, { freq: 800 + Math.random() * 4000, q: 6, vol: 0.12, delay: i * 0.05 }); tone(100 + Math.random() * 1500, 0.04, { type: 'square', vol: 0.05, delay: i * 0.05 }); } },
        swirl:    () => { tone(N(48), 2.2, { type: 'sawtooth', slide: N(96), vol: 0.08, attack: 0.3 }); RAIN.forEach((n, i) => tone(N(n), 0.25, { type: 'triangle', vol: 0.08, delay: 0.2 + i * 0.22 })); },
        blackhole:() => { tone(110, 2.3, { type: 'sawtooth', slide: 28, vol: 0.18, attack: 0.2 }); noise(2.3, { filter: 'lowpass', freq: 1800, sweep: 60, vol: 0.25, attack: 0.4 }); },
        crack:    () => { for (let i = 0; i < 6; i++) noise(0.05, { freq: 2500 + i * 300, q: 3, vol: 0.2, delay: i * 0.11 }); },
        tick:     (left) => tone(left <= 3 ? 1320 : 990, 0.05, { type: 'square', vol: left <= 3 ? 0.12 : 0.07 }),
        fanfare:  () => [[72, 0], [76, 0.1], [79, 0.2], [84, 0.32], [79, 0.44], [84, 0.52]].forEach(([n, d]) => tone(N(n), 0.35, { type: 'triangle', vol: 0.14, delay: d })),
        achieve:  () => [[79, 0], [84, 0.08], [88, 0.16], [91, 0.24]].forEach(([n, d]) => tone(N(n), 0.4, { type: 'sine', vol: 0.12, delay: d })),
        fail:     () => [64, 60, 55, 48].forEach((n, i) => tone(N(n), 0.5, { type: 'sawtooth', vol: 0.08, delay: i * 0.2 })),
    };
    const RAIN = [60, 62, 64, 65, 67, 69, 71];

    /* ── 방별 배경음 (짧은 패턴을 반복) ── */
    function bgmTheme() {
        const id = ROOM.id, g = ROOM.group;
        if (id === 'first') return { step: 0.42, notes: [69, 72, 76, 72, 74, 77, 81, 77, 72, 76, 79, 76, 71, 74, 76, 74], type: 'sine', vol: 0.5, bass: [45, 45, 41, 41, 48, 48, 43, 43] };   // 오르골
        if (id === 'hall') return { step: 0.9, notes: [72, null, 76, null, 79, null, 74, null], type: 'sine', vol: 0.35, pad: [60, 64, 67] };
        if (id === 'normal') return { step: 0.32, notes: [null, 69, 69, null, 72, 72, null, 67, 67, null, 71, 71], type: 'triangle', vol: 0.3, bass: [45, null, null, 41, null, null, 48, null, null, 43, null, null], bassEvery: 1 };   // 왈츠
        if (id === 'chaos') return { step: 0.25, notes: [], drone: [36, 37], chaos: true };
        if (id === 'hell-vault') return { step: 1.6, notes: [69, 68, 64, 63], type: 'sine', vol: 0.3, drone: [33, 40] };
        if (g === 'hell') return { step: 1.2, notes: [null, null, 57, null, null, 56, null, null], type: 'sine', vol: 0.25, drone: [33, 40], bell: true };
        return null;   // 시작 화면
    }
    function startBgm() {
        const th = bgmTheme();
        if (!th || !ac) return;
        // 지속음(드론/패드)
        (th.drone || th.pad || []).forEach((n, i) => {
            const o = ac.createOscillator(), gN = ac.createGain();
            o.type = th.pad ? 'sine' : 'sawtooth'; o.frequency.value = N(n); o.detune.value = i * 7;
            const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = th.pad ? 1200 : 380;
            gN.gain.setValueAtTime(0.0001, ac.currentTime); gN.gain.exponentialRampToValueAtTime(th.pad ? 0.12 : 0.22, ac.currentTime + 3);
            o.connect(f); f.connect(gN); gN.connect(bgmBus); o.start();
        });
        let i = 0;
        const play = () => {
            if (th.chaos) {   // 혼돈: 무작위 불협 블립
                if (Math.random() < 0.5) tone(N(48 + Math.floor(Math.random() * 36)), 0.12, { type: Math.random() < 0.5 ? 'square' : 'sawtooth', vol: 0.15, bus: bgmBus, detune: Math.random() * 60 - 30 });
                if (Math.random() < 0.08) noise(0.2, { freq: 600 + Math.random() * 3000, q: 8, vol: 0.2, bus: bgmBus });
                return;
            }
            const n = th.notes[i % th.notes.length];
            if (n) tone(N(n), th.step * 2.2, { type: th.type, vol: th.vol, bus: bgmBus, attack: 0.01 });
            if (th.bass) { const b = th.bass[i % th.bass.length]; if (b) tone(N(b), th.step * 1.8, { type: 'triangle', vol: 0.3, bus: bgmBus }); }
            if (th.bell && i % 16 === 0) tone(N(81), 3, { vol: 0.15, bus: bgmBus, attack: 0.002 });
            i++;
        };
        bgmTimer = setInterval(play, th.step * 1000);
    }

    function setMuted(m) {
        muted = m; lsSet('boriSound', m ? 'off' : 'on');
        if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, ac.currentTime, 0.05);
        const b = $('sound-btn'); if (b) b.textContent = m ? '🔇' : '🔊';
    }
    return { play: (k, ...a) => { try { if (ac && SFX[k]) SFX[k](...a); } catch (e) { /* 무시 */ } }, setMuted, isMuted: () => muted, ensure };
})();

/* ============================================================
   2. 업적
   ============================================================ */
const fakeRe = /푸른 잉크|— 간수|— I$|19[01][0-9]년|1913년/;
const z3 = n => 'h' + String(n).padStart(3, '0');
const hellWrong = st => (st.hell && st.hell.wrong) || {};
const zoneSolved = (st, from) => { const s = (st.hell && st.hell.solved) || []; for (let n = from; n < from + 10; n++) if (!s.includes(n)) return false; return true; };
const zoneNoHint = (st, from) => { const w = hellWrong(st); for (let n = from; n < from + 10; n++) if ((w[z3(n)] || 0) >= 3) return false; return true; };
const meta = st => (st.achMeta = st.achMeta || {});

const ACH = [
    { id: 'first',      icon: '🚪', name: '첫 탈출',          desc: '봉인된 서재에서 탈출했다',                 test: st => ((st.rooms && st.rooms.first && st.rooms.first.solved) || []).includes('door') },
    { id: 'detective',  icon: '🕵️', name: '정식 탐정',        desc: '맨덜린 저택의 사건을 해결했다',            test: st => ((st.rooms && st.rooms.normal && st.rooms.normal.solved) || []).includes('report') },
    { id: 'sherlock',   icon: '🔎', name: '단 한 번의 추리',   desc: '추리 보고서를 한 번에 맞혔다',            test: st => meta(st).reportOneShot, hidden: true },
    { id: 'zone1',      icon: '🔥', name: '지옥의 첫걸음',     desc: 'HELL 구역 하나를 전부 풀었다',            test: st => [1, 11, 21, 31, 41, 51, 61, 71, 81].some(f => zoneSolved(st, f)) },
    { id: 'nohint',     icon: '🧠', name: '힌트는 사치',       desc: '힌트 없이 HELL 구역 하나를 정복했다',     test: st => [1, 11, 21, 31, 41, 51, 61, 71, 81].some(f => zoneSolved(st, f) && zoneNoHint(st, f)) },
    { id: 'half',       icon: '🌗', name: '반환점',            desc: 'HELL 문제 50개를 풀었다',                 test: st => ((st.hell && st.hell.solved) || []).length >= 50 },
    { id: 'fakes',      icon: '🎭', name: '가짜를 꿰뚫는 눈',  desc: '가짜 쪽지 7장을 모두 모았다',             test: st => ((st.hell && st.hell.clues) || []).filter(c => !c.text.startsWith('📜') && fakeRe.test(c.text)).length >= 7, hidden: true },
    { id: 'collector',  icon: '🔖', name: '쪽지 수집가',       desc: '쪽지 27장을 전부 모았다',                 test: st => ((st.hell && st.hell.clues) || []).filter(c => !c.text.startsWith('📜')).length >= 27 },
    { id: 'hell',       icon: '👑', name: '루시엔의 빛',       desc: 'HELL 100문제를 모두 풀었다',              test: st => !!st.cleared },
    { id: 'vault',      icon: '💎', name: '완벽한 봉인 해제',  desc: '봉인실 10문제를 한 번도 틀리지 않았다',   test: st => { const s = (st.hell && st.hell.solved) || []; if (!s.includes(100)) return false; const w = hellWrong(st); for (let n = 91; n <= 100; n++) if (w[z3(n)]) return false; return !meta(st).vaultWrong; }, hidden: true },
    { id: 'speed',      icon: '⏱️', name: '지옥 속주',         desc: 'HELL을 플레이 3시간 안에 클리어했다',      test: st => st.cleared && st.clearMs && st.clearMs < 3 * 3600e3, hidden: true },
    { id: 'rainbow',    icon: '🌈', name: '일곱 빛깔',         desc: 'EASY 문 너머의 비밀을 열었다',            test: st => !!(st.chaos && st.chaos.unlocked), hidden: true },
    { id: 'spat',       icon: '🌀', name: '혼돈의 맛',         desc: '블랙홀에서 쫓겨났다',                     test: st => !!(st.chaos && st.chaos.fails), hidden: true },
    { id: 'chaos',      icon: '🕳️', name: '혼돈의 생존자',     desc: '블랙홀의 질문에 답하고 살아 돌아왔다',    test: st => !!(st.chaos && st.chaos.cleared), hidden: true },
    { id: 'flash',      icon: '⚡', name: '찰나의 대답',       desc: '블랙홀 질문에 3초 안에 답했다',           test: st => meta(st).attackFast, hidden: true },
    { id: 'knock',      icon: '✊', name: '문 두드리기 장인',  desc: 'EASY 문을 100번 두드렸다',                test: st => (meta(st).knocks || 0) >= 100, hidden: true },
    { id: 'memory',     icon: '🎞️', name: '그리운 웃음소리',   desc: '추억의 문에 귀를 기울였다',               test: st => meta(st).memory, hidden: true },
    { id: 'owl',        icon: '🦉', name: '밤샘 탐정',         desc: '총 플레이 시간 1시간을 넘겼다',           test: st => (st.playMs || 0) >= 3600e3 },
    { id: 'all',        icon: '🏆', name: '저택의 주인',       desc: '서재·저택·HELL·CHAOS를 모두 정복했다',    test: st => ['first', 'detective', 'hell', 'chaos'].every(id => (st.ach || {})[id]), hidden: true },
];

let toastQ = [], toasting = false;
function toast(a) {
    toastQ.push(a);
    if (toasting) return;
    const next = () => {
        const x = toastQ.shift(); if (!x) { toasting = false; return; }
        toasting = true;
        const el = document.createElement('div'); el.className = 'ach-toast';
        el.innerHTML = `<span class="i">${x.icon}</span><div><small>업적 달성</small><b></b></div>`;
        el.querySelector('b').textContent = x.name;
        document.body.appendChild(el);
        Sound.play('achieve');
        requestAnimationFrame(() => el.classList.add('show'));
        setTimeout(() => { el.classList.remove('show'); setTimeout(() => { el.remove(); next(); }, 400); }, 2600);
    };
    next();
}
function checkAch(quiet) {
    const st = getState(); st.ach = st.ach || {};
    let changed = false;
    // 두 번 돌려서 '모두 정복' 같은 연쇄 업적도 처리
    for (let pass = 0; pass < 2; pass++) ACH.forEach(a => {
        if (st.ach[a.id]) return;
        let ok = false; try { ok = !!a.test(st); } catch (e) { ok = false; }
        if (ok) { st.ach[a.id] = Date.now(); changed = true; if (!quiet) toast(a); }
    });
    if (changed) putState(st);
}

function openAchPanel() {
    const st = getState(), got = st.ach || {};
    let ov = $('ach-modal');
    if (!ov) {
        ov = document.createElement('div'); ov.id = 'ach-modal'; ov.className = 'modal-overlay';
        ov.innerHTML = `<div class="modal-card ach-card"><div class="modal-header"><div class="modal-title"><span class="icon">🏅</span><span>업적</span></div>
            <button class="close-btn" aria-label="닫기">&times;</button></div><p class="tip" id="ach-sum"></p><div class="ach-list" id="ach-list"></div></div>`;
        (document.getElementById('game-container') || document.body).appendChild(ov);
        ov.addEventListener('click', e => { if (e.target === ov || e.target.classList.contains('close-btn')) ov.classList.remove('active'); });
    }
    const list = ov.querySelector('#ach-list'); list.innerHTML = '';
    ACH.forEach(a => {
        const on = !!got[a.id], row = document.createElement('div');
        row.className = 'ach' + (on ? ' on' : '');
        const secret = !on && a.hidden;
        row.innerHTML = `<span class="i">${secret ? '❔' : a.icon}</span><div><b></b><small></small></div>`;
        row.querySelector('b').textContent = secret ? '숨겨진 업적' : a.name;
        row.querySelector('small').textContent = secret ? '???' : a.desc + (on ? ` · ${new Date(got[a.id]).toLocaleDateString('ko-KR')}` : '');
        list.appendChild(row);
    });
    ov.querySelector('#ach-sum').textContent = `달성 ${Object.keys(got).filter(k => ACH.some(a => a.id === k)).length} / ${ACH.length}`;
    ov.classList.add('active');
}

/* ============================================================
   3. 화면 버튼 (🔊 소리 · 🏅 업적)
   ============================================================ */
function addButtons() {
    const mk = (id, txt, title, fn) => { const b = document.createElement('button'); b.className = 'hud-btn'; b.id = id; b.textContent = txt; b.title = title; b.addEventListener('click', e => { e.stopPropagation(); fn(); }); return b; };
    const snd = mk('sound-btn', Sound.isMuted() ? '🔇' : '🔊', '소리 켜기/끄기', () => { Sound.ensure(); Sound.setMuted(!Sound.isMuted()); });
    const ach = mk('ach-btn', '🏅', '업적', openAchPanel);
    const hud = document.querySelector('#top-bar .hud');
    if (hud) { hud.prepend(ach); hud.prepend(snd); }
    else {   // 시작 화면: 오른쪽 위 모서리
        const box = document.createElement('div'); box.className = 'title-hud'; box.append(snd, ach); document.body.appendChild(box);
    }
}

/* ============================================================
   4. 테스트 모드 — 주소 끝에 ?debug  (끄기: ?debug=off)
   ============================================================ */
const qs = location.search;
if (/debug=off/.test(qs)) { try { sessionStorage.removeItem('boriDebug'); } catch (e) { /* 무시 */ } }
else if (/debug/.test(qs)) { try { sessionStorage.setItem('boriDebug', '1'); } catch (e) { /* 무시 */ } }
let DEBUG = false; try { DEBUG = sessionStorage.getItem('boriDebug') === '1'; } catch (e) { DEBUG = /debug/.test(qs); }

const ROOMS = [['index.html', '시작 화면'], ['first', '서재'], ['hall', '하얀 방'], ['normal', '맨덜린 저택'], ['chaos', 'CHAOS'], ['hell', 'HELL 회랑'],
    ['hell/prison', '1 감옥'], ['hell/alchemy', '2 연금술실'], ['hell/gears', '3 기계실'], ['hell/archive', '4 보관소'], ['hell/mirror', '5 거울방'],
    ['hell/crypt', '6 납골당'], ['hell/music', '7 음악실'], ['hell/garden', '8 폐정원'], ['hell/stars', '9 천문대'], ['hell/vault', '봉인실']];
function go(path) { location.href = path.endsWith('.html') ? ROOT + path : `${ROOT}${path}/index.html`; }
function mutate(fn) { const st = getState(); fn(st); putState(st); location.reload(); }
function buildDebug() {
    const p = document.createElement('div'); p.id = 'debug-panel';
    p.innerHTML = `<b>🛠 테스트 모드</b>
      <select id="dbg-room">${ROOMS.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>
      <button data-a="go">이동</button>
      <button data-a="solve">이 방 전부 풀기</button>
      <button data-a="hell">HELL 클리어 상태</button>
      <button data-a="normal">추리극 해결</button>
      <button data-a="chaosOpen">CHAOS 열기</button>
      <button data-a="chaosClear">CHAOS 클리어</button>
      <button data-a="ach">업적 초기화</button>
      <button data-a="reset">저장 전부 초기화</button>
      <button data-a="off">테스트 모드 끄기</button>`;
    document.body.appendChild(p);
    p.addEventListener('keydown', e => e.stopPropagation());
    p.addEventListener('click', e => {
        const a = e.target.dataset && e.target.dataset.a; if (!a) return;
        if (a === 'go') return go($('dbg-room').value);
        if (a === 'solve') { if (E()) { E().solveAll(); location.reload(); } return; }
        if (a === 'hell') return mutate(st => { st.hell = st.hell || { solved: [], clues: [] }; st.hell.solved = Array.from({ length: 100 }, (_, i) => i + 1); st.cleared = true; st.clearMs = st.clearMs || st.playMs || 0; });
        if (a === 'normal') return mutate(st => { st.rooms = st.rooms || {}; st.rooms.normal = st.rooms.normal || {}; st.rooms.normal.solved = ['report']; });
        if (a === 'chaosOpen') return mutate(st => { st.chaos = st.chaos || {}; st.chaos.unlocked = true; });
        if (a === 'chaosClear') return mutate(st => { st.chaos = st.chaos || {}; st.chaos.unlocked = true; st.chaos.cleared = true; st.chaos.mark = st.chaos.mark || 'A'; });
        if (a === 'ach') return mutate(st => { delete st.ach; delete st.achMeta; });
        if (a === 'reset') { if (confirmReset()) { try { localStorage.removeItem(STORE); } catch (e2) { /* 무시 */ } go('index.html'); } return; }
        if (a === 'off') { try { sessionStorage.removeItem('boriDebug'); } catch (e2) { /* 무시 */ } location.reload(); }
    });
}
let resetArmed = 0;
function confirmReset() {   // 두 번 눌러야 초기화 (alert/confirm 창은 쓰지 않음)
    const b = document.querySelector('#debug-panel [data-a="reset"]');
    if (Date.now() - resetArmed < 3000) return true;
    resetArmed = Date.now(); b.textContent = '한 번 더 누르면 초기화'; setTimeout(() => { b.textContent = '저장 전부 초기화'; }, 3000);
    return false;
}

/* ============================================================
   5. 게임 이벤트 → 소리 · 업적
   ============================================================ */
let lastStep = 0;
function onBori(ev) {
    const d = ev.detail || {}, st = getState(), m = meta(st);
    switch (d.type) {
        case 'interact':
            if (d.id === 'door-easy') { m.knocks = (m.knocks || 0) + 1; putState(st); Sound.play('knock'); }
            else if (d.id === 'door-memory') { m.memory = true; putState(st); Sound.play('blip'); }
            else Sound.play('blip');
            break;
        case 'open':   Sound.play('paper'); break;
        case 'wrong':
            Sound.play('wrong');
            if (d.no >= 91) { m.vaultWrong = true; putState(st); }
            if (d.report) { m.reportWrong = true; putState(st); }
            break;
        case 'hint':   Sound.play('hint'); break;
        case 'solve':  Sound.play(d.story ? 'story' : d.clue ? 'clue' : 'solve'); break;
        case 'reportSolved': if (!m.reportWrong) m.reportOneShot = true; putState(st); Sound.play('fanfare'); break;
        case 'promptOk': Sound.play('unlock'); break;
        case 'finish': Sound.play(d.ending ? 'fanfare' : 'unlock'); break;
        case 'leave':  Sound.play('whoosh'); break;
        case 'fx':     Sound.play(d.name === 'swirl' ? 'swirl' : d.name === 'blackhole' ? 'blackhole' : 'glitch'); break;
        case 'crack':  Sound.play('crack'); break;
        case 'tick':   Sound.play('tick', d.left); break;
        case 'attackOk': if (d.elapsed <= 3) { m.attackFast = true; putState(st); } Sound.play('fanfare'); break;
        case 'attackFail': Sound.play('fail'); break;
    }
    setTimeout(() => checkAch(false), 50);
}

/* ── 시작 ── */
try {
    const css = document.createElement('style');
    css.textContent = `
      .ach-toast { position: fixed; left: 50%; top: 64px; transform: translate(-50%, -20px); opacity: 0; transition: all .35s ease; z-index: 2000;
        display: flex; gap: 10px; align-items: center; background: linear-gradient(180deg,#2a2036,#18121f); border: 1px solid #d4af37; border-radius: 14px;
        padding: 10px 16px; color: #f3e8c8; box-shadow: 0 10px 30px rgba(0,0,0,.6); font-family: 'Noto Sans KR', sans-serif; pointer-events: none; }
      .ach-toast.show { opacity: 1; transform: translate(-50%, 0); }
      .ach-toast .i { font-size: 1.6rem; } .ach-toast small { display: block; color: #ffcf5a; font-size: .7rem; letter-spacing: .1em; } .ach-toast b { font-size: .95rem; }
      .ach-card { max-width: 480px; max-height: calc(100% - 20px); }
      .ach-list { display: flex; flex-direction: column; gap: 6px; overflow-y: auto; max-height: min(60vh, 520px); }
      .ach { display: flex; gap: 10px; align-items: center; padding: 8px 10px; border-radius: 10px; background: rgba(0,0,0,.28); opacity: .55; }
      .ach.on { opacity: 1; background: rgba(212,175,55,.12); box-shadow: inset 0 0 0 1px rgba(212,175,55,.35); }
      .ach .i { font-size: 1.4rem; width: 32px; text-align: center; } .ach b { display: block; font-size: .9rem; color: #f3e8c8; } .ach small { color: #b8a98a; font-size: .74rem; }
      .title-hud { position: fixed; top: 14px; right: 14px; display: flex; gap: 6px; z-index: 50; }
      #debug-panel { position: fixed; left: 8px; bottom: 8px; z-index: 3000; display: flex; flex-wrap: wrap; gap: 4px; align-items: center; max-width: 360px;
        background: rgba(20,10,30,.92); border: 1px dashed #ff5a8a; border-radius: 10px; padding: 8px; font: 12px/1.3 sans-serif; color: #ffd0e0; }
      #debug-panel b { width: 100%; } #debug-panel button, #debug-panel select { font: 12px sans-serif; padding: 3px 6px; border-radius: 6px; border: 1px solid #ff5a8a; background: #2a1030; color: #ffe0ea; cursor: pointer; }
    `;
    document.head.appendChild(css);
    addButtons();
    window.addEventListener('bori', onBori);
    // 걸을 때 발소리
    setInterval(() => { const e = E(); if (e && e.player.moving && performance.now() - lastStep > 260) { lastStep = performance.now(); Sound.play('step'); } }, 60);
    // 이미 달성한 업적은 조용히 인정 (첫 실행 시 알림 폭탄 방지), 그 뒤로는 알림
    const st0 = getState();
    checkAch(!st0.ach);
    if (DEBUG) buildDebug();
} catch (e) { /* 부가 기능 실패는 무시 */ }

window.BoriExtras = { Sound, openAchPanel, checkAch, ACH };
})();
