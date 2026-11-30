/* ============================================================
   방탈출 엔진 (모든 방 공통)
   - 필요: common/js/character.js, (HELL) common/js/crypto.js, 각 방의 room.js (window.ROOM)
   - 방 HTML 의 DOM id 들을 그대로 사용한다

   오브젝트 type
     'puzzle' (기본) : 정답 입력. answer(평문) 또는 hashes(HELL, 해시) 사용
     'talk'          : 조사하면 보리가 대사만 함 (say, mood)
     'exit'          : 다른 방으로 이동 (to: 사이트 루트 기준 경로, spawn: 도착 위치)
   공통 옵션: hidden(배경에 그려진 물체), solid:false(통과 가능), requires:[문제번호]
   ============================================================ */
(function () {
'use strict';

const R = window.ROOM;
R.path = R.path || R.id;
R.root = R.root || '../';
const $ = id => document.getElementById(id);
/* 이벤트: 소리·업적·디버그(extras.js)가 듣는다 → window 'bori' 이벤트 */
const emit = (type, detail = {}) => { try { window.dispatchEvent(new CustomEvent('bori', { detail: { type, room: R.id, group: R.group, ...detail } })); } catch (e) { /* 무시 */ } };
const canvas = $('gameCanvas');
const mainCtx = canvas.getContext('2d');
let ctx = mainCtx;                       // 배경 캐시를 그릴 때 잠시 바뀜
const dark = document.createElement('canvas');
const dctx = dark.getContext('2d');
const bg = document.createElement('canvas');
const bgx = bg.getContext('2d');
const wrapper = $('canvas-wrapper');

const DPR = Math.min(window.devicePixelRatio || 1, 2);
const MAP_SIZE = 12;
let W = 0, H = 0, tileWidth = 64, tileHeight = 32;
let OX = 0, OY = 0;

/* ============================================================
   진행 상태 — localStorage (브라우저를 껐다 켜도 유지)
   ============================================================ */
const STORE = 'boriEscape.v2';
function loadState() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
function saveState() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* 저장 불가 환경은 무시 */ } }
const state = loadState();
state.playMs = state.playMs || 0;
state.rooms = state.rooms || {};
state.hell = state.hell || { solved: [], clues: [] };
state.hell.wrong = state.hell.wrong || {};   // 문제별 오답 횟수 (힌트용)
state.rooms[R.id] = state.rooms[R.id] || { solved: [] };
state.lastRoom = R.path;
state.lastTitle = R.title.replace(/^\S+\s/, '');
let spawn = R.spawn;
if (state.pendingSpawn && state.pendingSpawn.path === R.path) spawn = { ...R.spawn, ...state.pendingSpawn };
delete state.pendingSpawn;

const roomSolved = state.rooms[R.id].solved;
const puzzles = (R.puzzles || []).map(p => ({ type: 'puzzle', ...p, solved: roomSolved.includes(p.id) }));
const isPuzzle = o => o.type === 'puzzle';
const TOTAL = puzzles.filter(isPuzzle).length;
state.rooms[R.id].total = TOTAL;
saveState();
let solvedCount = puzzles.filter(p => isPuzzle(p) && p.solved).length;
let gameCompleted = false, leaving = false;
let currentActiveObject = null;
const keys = {};
const modalOpen = () => document.querySelector('.modal-overlay.active') !== null;

$('room-title').textContent = R.title;

/* ── 화면 크기 ── */
function resizeCanvas() {
    W = wrapper.clientWidth; H = wrapper.clientHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    dark.width = W * DPR; dark.height = H * DPR;
    const byW = (W * 0.96) / MAP_SIZE;
    const byH = (H - 40) / 8.2;
    // 좁은 화면(모바일)에서는 타일을 크게 두고 카메라가 캐릭터를 따라감
    tileWidth = Math.max(58, Math.min(84, byW, byH * 1.15));
    tileHeight = tileWidth / 2;
}
window.addEventListener('resize', resizeCanvas);

const gridToIso = (gx, gy) => ({ x: (gx - gy) * (tileWidth / 2), y: (gx + gy) * (tileHeight / 2) });
const toScreen = (gx, gy) => { const p = gridToIso(gx, gy); return { x: OX + p.x, y: OY + p.y }; };
const up = (p, h) => ({ x: p.x, y: p.y - h });
const lerpP = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
function poly(pts) { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.closePath(); }
const wallH = () => tileHeight * 4.2;

/* ── 플레이어 ── */
const player = {
    gx: spawn.gx, gy: spawn.gy, speed: 0.07,
    moving: false, faceBack: !!spawn.faceBack, flip: !!spawn.flip,
    blinkAt: 0, mood: 'normal', moodUntil: 0
};

/* ── 말풍선 ── */
const speech = $('speech');
let speechTimer = null;
function say(text, ms = 2600) {
    speech.textContent = text;
    speech.classList.add('show');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => speech.classList.remove('show'), ms);
}
function setMood(m, ms = 1500) { player.mood = m; player.moodUntil = performance.now() + ms; }

/* ── 입력 ── */
const KEYMAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
window.addEventListener('keydown', e => {
    const ae = document.activeElement;
    if (ae && ae.tagName === 'INPUT' && ae !== $('puzzle-input')) return;   // 방 전용 입력칸
    if (document.activeElement === $('puzzle-input')) {
        if (e.key === 'Enter') submitAnswer();
        if (e.key === 'Escape') closeModal();
        return;
    }
    if (KEYMAP[e.key]) { keys[KEYMAP[e.key]] = true; e.preventDefault(); }
    if ((e.key === 'e' || e.key === 'E' || e.key === 'Enter') && !modalOpen()) interact();
    if ((e.key === 'n' || e.key === 'N') && (R.group === 'hell' || R.caseBook)) toggleNotebook();
    if (e.key === 'Escape') { closeModal(); closeNotebook(); }
});
window.addEventListener('keyup', e => { if (KEYMAP[e.key]) keys[KEYMAP[e.key]] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

function bindTouch(id, dir) {
    const btn = $(id);
    const on = e => { e.preventDefault(); keys[dir] = true; btn.classList.add('pressed'); };
    const off = e => { e.preventDefault(); keys[dir] = false; btn.classList.remove('pressed'); };
    ['touchstart', 'mousedown'].forEach(ev => btn.addEventListener(ev, on));
    ['touchend', 'touchcancel', 'mouseup', 'mouseleave'].forEach(ev => btn.addEventListener(ev, off));
}
bindTouch('btn-up', 'up'); bindTouch('btn-down', 'down'); bindTouch('btn-left', 'left'); bindTouch('btn-right', 'right');
$('btn-action').addEventListener('click', interact);

/* ── 잠금 판정 ── */
const reqMet = o => !o.requires || o.requires.every(n => state.hell.solved.includes(n));
const isLocked = o => (o.isDoor && !o.solved && solvedCount < TOTAL - 1) || (!o.solved && !reqMet(o));

/* ── 이동 / 근접 ── */
const seenLine = new Set();
function updatePlayer(now) {
    player.moving = false;
    if (gameCompleted || leaving || modalOpen()) return;
    let sx = 0, sy = 0;
    if (keys.up) sy -= 1; if (keys.down) sy += 1;
    if (keys.left) sx -= 1; if (keys.right) sx += 1;
    if (sx || sy) {
        player.moving = true;
        if (sy < 0) player.faceBack = true; else if (sy > 0) player.faceBack = false;
        if (sx < 0) player.flip = true; else if (sx > 0) player.flip = false;
        let dx = sx + sy, dy = sy - sx;
        const len = Math.hypot(dx, dy); dx /= len; dy /= len;
        const nx = player.gx + dx * player.speed, ny = player.gy + dy * player.speed;
        const blocked = (x, y) => x < 0.7 || y < 0.7 || x > MAP_SIZE - 1.4 || y > MAP_SIZE - 1.4
            || puzzles.some(o => o.solid !== false && (o.size ? rectDist(o, x, y) < 0.28 : Math.hypot(x - o.gx, y - o.gy) < 0.62));
        if (!blocked(nx, player.gy)) player.gx = nx;
        if (!blocked(player.gx, ny)) player.gy = ny;
    }
    if (player.mood !== 'normal' && now > player.moodUntil) player.mood = 'normal';
    checkProximity();
}

/* 가구처럼 넓은 오브젝트: size = [가로(gx), 세로(gy)] 칸, gx/gy 는 가운데 */
function rectDist(o, x, y) {
    const hw = o.size[0] / 2, hd = o.size[1] / 2;
    const dx = Math.max(Math.abs(x - o.gx) - hw, 0), dy = Math.max(Math.abs(y - o.gy) - hd, 0);
    return Math.hypot(dx, dy);
}
function checkProximity() {
    let closest = null, minD = 1.35;
    puzzles.forEach(o => {
        if (o.type === 'deco') return;   // 장식(조사 불가)
        // 넓은 오브젝트는 가장자리까지 거리로 비교 (가장자리에서 0.9칸 이내)
        const d = o.size ? rectDist(o, player.gx, player.gy) + 0.45 : Math.hypot(player.gx - o.gx, player.gy - o.gy);
        if (d < Math.min(minD, o.reach || 9)) { minD = d; closest = o; }
    });
    if (closest !== currentActiveObject) {
        currentActiveObject = closest;
        if (closest && closest.line && !closest.solved && !seenLine.has(closest.id)) { seenLine.add(closest.id); say(closest.line); }
    }
    const o = currentActiveObject;
    $('interaction-prompt').classList.toggle('active', !!o);
    $('btn-action').classList.toggle('ready', !!o);
    if (o) {
        const verb = o.type === 'exit' ? (o.verb || ' 들어가기') : o.type === 'read' ? ' 읽기' : o.solved ? ' (해결)' : ' 조사하기';
        $('prompt-text').textContent = `${o.icon} ${o.tag ? o.tag + '. ' : o.no ? o.no + '. ' : ''}${o.name}${o.promptVerb || verb}`;
    }
}

/* ============================================================
   퍼즐 창
   ============================================================ */
function drawPortrait(mood) {
    const c = $('portrait-canvas').getContext('2d');
    c.clearRect(0, 0, 128, 128);
    drawCharacter(c, 64, 64 + 34.5 * 3.3 + 4, 3.3, { t: 0, mood, costume: boriCostume(state) });
}
function setCompanion(text, mood = 'normal') { $('companion-line').textContent = text; drawPortrait(mood); }

/* ── 힌트: 같은 문제에서 3번, 5번, 7번 틀릴 때마다 하나씩 열림 ── */
const HINT_AT = [3, 5, 7];
const hintKey = o => o.key || o.id;
const unlockedHints = o => {
    if (!o.hints) return [];
    const n = state.hell.wrong[hintKey(o)] || 0;
    return o.hints.filter((_, i) => n >= HINT_AT[i]);
};
function renderHints(o) {
    let box = $('modal-hints');
    if (!box) {
        box = document.createElement('div'); box.id = 'modal-hints'; box.className = 'hint-box';
        $('modal-desc').after(box);
    }
    const hs = o && !o.solved ? unlockedHints(o) : [];
    box.hidden = !hs.length;
    box.innerHTML = '';
    hs.forEach((h, i) => { const d = document.createElement('div'); d.textContent = `💡 힌트 ${i + 1}. ${h}`; box.appendChild(d); });
}

function openModal(o, descText, inputOn, line, mood) {
    emit('open', { id: o.id, input: inputOn });
    $('modal-icon').textContent = o.icon;
    $('modal-title-text').textContent = (o.tag ? `${o.tag}. ` : o.no ? `${o.no}. ` : '') + o.name;
    $('modal-desc').textContent = descText;
    const fb = $('modal-feedback'); fb.textContent = ''; fb.className = 'feedback-msg';
    $('puzzle-input').value = '';
    $('modal-input-area').style.display = inputOn ? 'flex' : 'none';
    $('modal-desc').classList.toggle('tall', o.type === 'read');   // 읽을거리는 길게
    setCompanion(line, mood);
    renderHints(inputOn ? o : null);
    for (const k in keys) keys[k] = false;
    $('puzzle-modal').classList.add('active');
    if (inputOn) setTimeout(() => $('puzzle-input').focus(), 250);
}

function interact() {
    if (!currentActiveObject || modalOpen() || leaving || gameCompleted) return;
    const o = currentActiveObject;
    emit('interact', { id: o.id, kind: o.type });
    if (o.onInteract) {        // 방에서 직접 정의한 동작 (이스터에그 등)
        for (const k in keys) keys[k] = false;
        o.onInteract(window.Escape, o);
        return;
    }
    if (o.type === 'talk') {
        for (const k in keys) keys[k] = false;
        setMood(o.mood || 'normal', 2200);
        say(o.say, 2800);
        return;
    }
    if (o.type === 'read') {   // 읽을거리: 내용만 보여 줌 (note 가 있으면 사건 수첩에 기록)
        let line = o.line || '천천히 읽어 보자.';
        if (o.note) {
            const notes = state.rooms[R.id].notes = state.rooms[R.id].notes || {};
            if (!notes[o.id]) { notes[o.id] = 1; saveState(); updateProgress(); line = `📒 수첩에 적어 두자. ${line}`; }
        }
        openModal(o, o.desc, false, line, o.mood || 'normal');
        return;
    }
    if (o.type === 'exit') {
        leaving = true;
        for (const k in keys) keys[k] = false;
        say(o.say || '들어가 보자!', 1500);
        if (o.spawn) { state.pendingSpawn = { path: o.to, ...o.spawn }; saveState(); }
        setTimeout(() => goTo(o.to), 700);
        return;
    }
    if (o.solved) {
        const extra = o.clueText ? `\n\n🔖 이곳에서 얻은 쪽지:\n${o.clueText}` : '';
        openModal(o, o.desc + extra, false, '여긴 이미 풀었어. 다른 곳을 살펴보자!', 'happy');
    } else if (o.isDoor && solvedCount < TOTAL - 1) {
        openModal(o, o.lockedDesc, false, `남은 장치가 ${TOTAL - 1 - solvedCount}개야. 먼저 그것부터!`, 'sad');
    } else if (!reqMet(o)) {
        openModal(o, o.lockedDesc || '단단한 봉인에 막혀 있다.', false, '앞의 봉인부터 풀어야 할 것 같아.', 'sad');
    } else if (!o.answer && !o.hashes) {
        openModal(o, o.lockedDesc || '아직 아무 반응이 없다.', false, '아직 봉인이 단단해… (준비 중)', 'sad');
    } else {
        openModal(o, o.desc, true, o.isDoor ? '드디어 마지막이야…' : (o.line || '흠… 잘 살펴보자.'), 'normal');
    }
}
let pendingAfterSolve = false;
let tempPrompt = null;   // 방에서 띄우는 임시 입력창 {icon, name, desc, line, check(raw), onOk, wrongLine}
function promptInput(p) {
    tempPrompt = p;
    openModal({ icon: p.icon, name: p.name }, p.desc, true, p.line || '…', p.mood || 'normal');
}
function closeModal() {
    tempPrompt = null;
    $('puzzle-modal').classList.remove('active'); $('puzzle-input').blur();
    if (pendingAfterSolve) { pendingAfterSolve = false; afterSolve(); }
}
$('modal-close').addEventListener('click', closeModal);
$('puzzle-modal').addEventListener('click', e => { if (e.target.id === 'puzzle-modal') closeModal(); });

/* 정답 확인: 평문(answer) 또는 해시(hashes: [{h, c?}]) */
async function checkAnswer(o, raw) {
    if (o.answer) {
        const ans = raw.trim().toUpperCase().replace(/\s+/g, '');
        return o.answer.some(a => a.toUpperCase().replace(/\s+/g, '') === ans) ? { ok: true } : { ok: false };
    }
    const C = window.BoriCrypto;
    const norm = C.normalize(raw);
    const h = await C.answerHash(o.key, norm);          // 느린 해시 (약 0.3~1초)
    const hit = o.hashes.find(x => x.h === h);
    if (!hit) return { ok: false };
    return { ok: true, clue: hit.c ? await C.decryptClue(o.key, norm, hit.c) : null };
}

/* 확인 중 표시 (느린 해시 계산 동안 입력 잠금) */
let checking = false;
function setChecking(on) {
    checking = on;
    $('puzzle-input').disabled = on; $('puzzle-submit').disabled = on;
    if (on) { $('modal-feedback').textContent = '🔍 확인 중…'; $('modal-feedback').className = 'feedback-msg'; }
}

const WRONG = ['음… 아닌가 봐.', '다시 생각해 보자.', '흠, 뭔가 놓친 것 같아.', '이건 아니야… 침착하게!'];
async function submitAnswer() {
    if (checking) return;
    if (tempPrompt) {
        const t = tempPrompt, raw = $('puzzle-input').value;
        if (!raw.trim()) return;
        setChecking(true);
        let ok = false;
        try { ok = await t.check(raw); } catch (e) { ok = false; }
        setChecking(false);
        if (tempPrompt !== t) return;   // 확인 중에 창을 닫음
        if (ok) { emit('promptOk', { name: t.name }); closeModal(); t.onOk && t.onOk(); }
        else {
            emit('wrong', { prompt: t.name });
            $('modal-feedback').textContent = '❌ …아무 일도 일어나지 않았다.'; $('modal-feedback').className = 'feedback-msg error';
            setCompanion(t.wrongLine || '아닌가 봐…', 'sad');
            const card = $('puzzle-card'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
        }
        return;
    }
    const o = currentActiveObject;
    if (!o || o.solved) return;
    const raw = $('puzzle-input').value;
    if (!raw.trim()) return;
    const fb = $('modal-feedback');
    setChecking(true);
    let r;
    try { r = await checkAnswer(o, raw); }
    catch (e) { setChecking(false); fb.textContent = '⚠️ 이 브라우저에서는 정답을 확인할 수 없어요. (https 주소로 접속해 주세요)'; fb.className = 'feedback-msg error'; return; }
    setChecking(false);
    if (!$('puzzle-modal').classList.contains('active') || currentActiveObject !== o) return;
    if (!r.ok) {
        emit('wrong', { id: o.id, no: o.no });
        fb.textContent = '❌ 틀렸습니다. 다시 시도하세요.'; fb.className = 'feedback-msg error';
        setCompanion(WRONG[Math.random() * WRONG.length | 0], 'sad');
        if (o.hints) {
            const k = hintKey(o);
            const n = state.hell.wrong[k] = (state.hell.wrong[k] || 0) + 1;
            saveState();
            const idx = HINT_AT.indexOf(n);
            if (idx >= 0 && o.hints[idx]) {
                setCompanion(`잠깐, 생각났어! ${o.hints[idx]}`, 'normal');
                emit('hint', { id: o.id, no: o.no });
                renderHints(o);
            }
        }
        const card = $('puzzle-card'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
        return;
    }
    o.solved = true; solvedCount++;
    roomSolved.push(o.id);
    if (o.no && !state.hell.solved.includes(o.no)) state.hell.solved.push(o.no);
    if (r.clue) {
        o.clueText = r.clue;
        state.hell.clues.push({ from: o.no, name: o.name, room: state.lastTitle, text: r.clue });
        state.rooms[R.id].clues = state.rooms[R.id].clues || {};
        state.rooms[R.id].clues[o.id] = r.clue;
    }
    saveState();
    updateProgress();
    emit('solve', { id: o.id, no: o.no, clue: !!r.clue, story: !!(r.clue && r.clue.startsWith('📜')), fake: !!(r.clue && /푸른 잉크|간수|— I$|19[01][0-9]년/.test(r.clue) && !r.clue.startsWith('📜')) });
    bgKey = '';             // 배경에 그려진 물체(벽의 문 등) 상태 갱신
    burst(o.gx, o.gy);
    fb.className = 'feedback-msg success';
    $('modal-input-area').style.display = 'none';
    renderHints(null);
    if (r.clue) {
        // 단서가 나오면 창을 닫지 않고 쪽지를 보여 준다
        const story = r.clue.startsWith('📜');   // 봉인실: L의 기록 (이야기 조각)
        fb.textContent = story ? '✨ 정답! 📜 L의 기록을 수첩에 옮겨 적었다.' : '✨ 정답! 🔖 쪽지를 수첩에 기록했다.';
        $('modal-desc').textContent = story ? r.clue : `🔖 발견한 쪽지\n\n${r.clue}`;
        setCompanion(story ? '봉인이 풀리면서 글씨가 떠올랐어…' : '쪽지가 나왔어! 어디에 쓰는 걸까…?', 'happy');
        setMood('happy', 1800);
        pendingAfterSolve = true;   // 쪽지 창을 닫으면 진행 처리 (마지막 봉인 → 엔딩 등)
        return;
    }
    fb.textContent = '✨ 정답입니다!';
    setCompanion('풀었다! 역시 내 추리가 맞았어.', 'happy');
    setTimeout(() => {
        closeModal(); setMood('happy', 1800);
        afterSolve();
    }, 850);
}
function afterSolve() {
    if (TOTAL > 0 && solvedCount === TOTAL) finishRoom();
    else if (puzzles.some(p => p.isDoor) && solvedCount === TOTAL - 1) say('철컥! 문 자물쇠가 전부 풀린 소리야!', 3200);
    else if (TOTAL > 0) say(`좋아, ${TOTAL - solvedCount}개 남았어!`, 1800);
}
$('puzzle-submit').addEventListener('click', submitAnswer);

// 이전에 얻은 단서 복원
const savedClues = state.rooms[R.id].clues || {};
puzzles.forEach(p => { if (savedClues[p.id]) p.clueText = savedClues[p.id]; });

function updateProgress() {
    let done = solvedCount, all = TOTAL, label = '';
    if (R.progress) {
        ({ done, all, label = '' } = R.progress(state));
    } else if (R.group === 'hell') {
        done = state.hell.solved.length; all = 100; label = 'HELL ';
    } else if (TOTAL === 0) {
        done = 0; all = 0;
        Object.entries(state.rooms).forEach(([id, r]) => { if (!id.startsWith('hell') && id !== 'chaos' && id !== 'normal') { done += (r.solved || []).length; all += r.total || 0; } });
    }
    $('progress-fill').style.width = all ? `${(done / all) * 100}%` : '0%';
    $('progress-text').textContent = `${label}${done}/${all}`;
}

/* ── 방 종료: 다음 방 / 탈출 성공 / 구역 완료 ── */
function finishRoom() {
    emit('finish', { ending: !!R.ending });
    if (R.next) {
        leaving = true;
        say('문이 열렸어! 들어가 보자.', 1600);
        setTimeout(() => goTo(R.next), 1200);
    } else if (R.ending) {
        gameCompleted = true;
        if (!state.cleared) { state.cleared = true; state.clearMs = state.playMs; }
        saveState();
        $('final-time').textContent = fmtTime(state.clearMs);
        const stats = $('final-stats');
        if (stats) {
            const hintsUsed = Object.values(state.hell.wrong).reduce((a, n) => a + HINT_AT.filter(t => n >= t).length, 0);
            stats.textContent = `HELL ${state.hell.solved.length}/100 · 모은 쪽지 ${state.hell.clues.filter(c => !c.text.startsWith('📜')).length}장 · 받은 힌트 ${hintsUsed}개`;
        }
        drawHero($('victory-canvas'), 'happy');
        setTimeout(() => $('victory-modal').classList.add('active'), 600);
    } else {
        say(R.completeLine || '이 구역은 전부 풀었어!', 2600);
    }
}
function goTo(path) {
    emit('leave', { to: path });
    $('fader').classList.remove('clear');
    const url = path.endsWith('.html') ? R.root + path : `${R.root}${path}/index.html`;
    setTimeout(() => { location.href = url; }, 900);
}
$('restart-btn').addEventListener('click', () => {
    try { localStorage.removeItem(STORE); } catch (e) { /* 무시 */ }
    goTo('index.html');
});

/* ── 타이머: 실제로 화면을 보고 있는 시간만 센다 ── */
function fmtTime(ms) {
    const e = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(e / 3600), m = Math.floor(e / 60) % 60, s = e % 60;
    const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
    return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
let lastTick = Date.now();
function tick() {
    const now = Date.now();
    if (!gameCompleted && !state.cleared && document.visibilityState === 'visible') {
        state.playMs += Math.min(now - lastTick, 2000);   // 절전/백그라운드 시간은 제외
        saveState();
    }
    lastTick = now;
    $('timer').textContent = fmtTime(state.cleared ? state.clearMs : state.playMs);
}
document.addEventListener('visibilitychange', () => { lastTick = Date.now(); });
setInterval(tick, 1000);

/* ============================================================
   HELL: 단서 수첩 / 진행 현황판
   ============================================================ */
let notebookEl = null;
function buildNotebook() {
    if (R.group !== 'hell' && !R.caseBook) return;
    const btn = document.createElement('button');
    btn.className = 'hud-btn'; btn.id = 'notebook-btn'; btn.innerHTML = '📒<span>수첩</span>';
    btn.addEventListener('click', toggleNotebook);
    document.querySelector('#top-bar .hud').prepend(btn);

    notebookEl = document.createElement('div');
    notebookEl.className = 'modal-overlay'; notebookEl.id = 'notebook-modal';
    notebookEl.innerHTML = `
      <div class="modal-card notebook-card">
        <div class="modal-header">
          <div class="modal-title"><span class="icon">📒</span><span>보리의 수첩</span></div>
          <button class="close-btn" id="notebook-close" aria-label="닫기">&times;</button>
        </div>
        <div class="tabs" ${R.caseBook ? 'hidden' : ''}>
          <button class="tab active" data-tab="clues">단서</button>
          <button class="tab" data-tab="board">진행 현황</button>
        </div>
        <div class="tab-body" id="tab-clues"></div>
        <div class="tab-body" id="tab-board" hidden></div>
      </div>`;
    $('game-container').appendChild(notebookEl);
    notebookEl.addEventListener('click', e => { if (e.target === notebookEl) closeNotebook(); });
    $('notebook-close').addEventListener('click', closeNotebook);
    notebookEl.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
        notebookEl.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === t));
        $('tab-clues').hidden = t.dataset.tab !== 'clues';
        $('tab-board').hidden = t.dataset.tab !== 'board';
    }));
}
function renderCaseBook() {
    const cl = $('tab-clues'); cl.innerHTML = '';
    const notes = state.rooms[R.id].notes || {};
    const got = puzzles.filter(o => o.note && notes[o.id]);
    const tip = document.createElement('p'); tip.className = 'tip';
    tip.textContent = `조사한 것 ${got.length} / ${puzzles.filter(o => o.note).length} · 증언과 증거 사이의 모순을 찾아보자.`;
    cl.appendChild(tip);
    if (!got.length) { cl.insertAdjacentHTML('beforeend', '<p class="empty">아직 기록한 게 없다.<br>사람들에게 말을 걸고, 방을 살펴보자.</p>'); return; }
    got.forEach(o => {
        const d = document.createElement('div'); d.className = 'clue';
        const src = document.createElement('div'); src.className = 'src'; src.textContent = `${o.icon} ${o.name}`;
        const tx = document.createElement('div'); tx.className = 'txt'; tx.textContent = o.note;
        d.append(src, tx); cl.appendChild(d);
    });
}
function renderNotebook() {
    if (R.caseBook) return renderCaseBook();
    const clues = state.hell.clues;
    const cl = $('tab-clues');
    cl.innerHTML = '';
    if (!clues.length) {
        cl.innerHTML = '<p class="empty">아직 모은 쪽지가 없다.<br>문제를 풀다 보면 쪽지가 나올지도 몰라.</p>';
    } else {
        const tip = document.createElement('p'); tip.className = 'tip';
        tip.textContent = '어떤 문제에 쓰는 쪽지인지는 직접 추리해야 한다. 모든 쪽지가 진짜라는 보장도 없다.';
        cl.appendChild(tip);
        clues.forEach(c => {
            const d = document.createElement('div'); d.className = 'clue';
            const src = document.createElement('div'); src.className = 'src';
            src.textContent = `${c.from}. ${c.name} · ${c.room}`;
            const tx = document.createElement('div'); tx.className = 'txt'; tx.textContent = c.text;
            d.append(src, tx); cl.appendChild(d);
        });
    }
    const zones = R.zones || window.HELL_ZONES || [];
    const bd = $('tab-board');
    bd.innerHTML = `<p class="tip">푼 문제 ${state.hell.solved.length} / 100 · 모은 쪽지 ${clues.length}장</p>`;
    zones.forEach(z => {
        const row = document.createElement('div'); row.className = 'zone-row';
        const nm = document.createElement('div'); nm.className = 'zone-name'; nm.textContent = z.name;
        const cells = document.createElement('div'); cells.className = 'cells';
        for (let n = z.from; n <= z.to; n++) {
            const c = document.createElement('span');
            c.className = 'cell' + (state.hell.solved.includes(n) ? ' done' : '') + (z.serial ? ' serial' : '');
            c.textContent = n;
            cells.appendChild(c);
        }
        row.append(nm, cells); bd.appendChild(row);
    });
}
function toggleNotebook() { if (!notebookEl) return; notebookEl.classList.contains('active') ? closeNotebook() : openNotebook(); }
function openNotebook() {
    if (!notebookEl || $('puzzle-modal').classList.contains('active')) return;
    renderNotebook(); for (const k in keys) keys[k] = false;
    notebookEl.classList.add('active');
}
function closeNotebook() { if (notebookEl) notebookEl.classList.remove('active'); }

/* ── 파티클 ── */
const sparks = [];
function burst(gx, gy) {
    for (let i = 0; i < 28; i++) {
        const a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 2.5;
        sparks.push({ gx, gy, x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1 });
    }
}
const dust = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), v: 0.00005 + Math.random() * 0.0001, p: Math.random() * 6 }));

/* ============================================================
   정적 배경 (벽 + 바닥 + 장식) — 한 번만 그려서 캐시
   ============================================================ */
const T = R.theme;
let bgKey = '', bgW = 0, bgH = 0;
const BG_PAD = 24;

function drawWalls() {
    const WH = wallH();
    const O = toScreen(0, 0), Rt = toScreen(MAP_SIZE, 0), L = toScreen(0, MAP_SIZE);
    let g = ctx.createLinearGradient(O.x, 0, Rt.x, 0);
    g.addColorStop(0, T.wallRight[0]); g.addColorStop(1, T.wallRight[1]);
    ctx.fillStyle = g; poly([O, Rt, up(Rt, WH), up(O, WH)]); ctx.fill();
    g = ctx.createLinearGradient(L.x, 0, O.x, 0);
    g.addColorStop(0, T.wallLeft[0]); g.addColorStop(1, T.wallLeft[1]);
    ctx.fillStyle = g; poly([O, L, up(L, WH), up(O, WH)]); ctx.fill();

    ctx.strokeStyle = T.stripe || 'rgba(212,175,55,0.06)'; ctx.lineWidth = 1;
    for (let i = 1; i < MAP_SIZE * 2; i++) {
        const a = lerpP(O, Rt, i / (MAP_SIZE * 2)), b = lerpP(O, L, i / (MAP_SIZE * 2));
        ctx.beginPath(); ctx.moveTo(a.x, a.y - WH * 0.38); ctx.lineTo(a.x, a.y - WH); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(b.x, b.y - WH * 0.38); ctx.lineTo(b.x, b.y - WH); ctx.stroke();
    }
    const wain = WH * 0.36;
    ctx.fillStyle = T.wainRight; poly([O, Rt, up(Rt, wain), up(O, wain)]); ctx.fill();
    ctx.fillStyle = T.wainLeft; poly([O, L, up(L, wain), up(O, wain)]); ctx.fill();
    ctx.strokeStyle = `rgba(0,0,0,${T.wainLine ?? 0.35})`;
    for (let i = 1; i < MAP_SIZE; i++) {
        const a = toScreen(i, 0), b = toScreen(0, i);
        ctx.beginPath(); ctx.moveTo(a.x, a.y - 3); ctx.lineTo(a.x, a.y - wain + 3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(b.x, b.y - 3); ctx.lineTo(b.x, b.y - wain + 3); ctx.stroke();
    }
    ctx.strokeStyle = T.trim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(L.x, L.y - wain); ctx.lineTo(O.x, O.y - wain); ctx.lineTo(Rt.x, Rt.y - wain); ctx.stroke();
    ctx.strokeStyle = T.molding; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(L.x, L.y - WH); ctx.lineTo(O.x, O.y - WH); ctx.lineTo(Rt.x, Rt.y - WH); ctx.stroke();
    ctx.strokeStyle = `rgba(0,0,0,${T.cornerLine ?? 0.5})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(O.x, O.y); ctx.lineTo(O.x, O.y - WH); ctx.stroke();
}

function drawFloor() {
    const [fr, fg, fb] = T.floor;
    const [l1, l2] = T.floorLines || [0.18, 0.3];
    for (let gx = 0; gx < MAP_SIZE; gx++) {
        for (let gy = 0; gy < MAP_SIZE; gy++) {
            const a = toScreen(gx, gy), b = toScreen(gx + 1, gy), c = toScreen(gx + 1, gy + 1), d = toScreen(gx, gy + 1);
            poly([a, b, c, d]);
            const v = ((gx * 7 + gy * 13) % 5) * 3;
            ctx.fillStyle = `rgb(${fr + v},${fg + v * 0.6 | 0},${fb + v * 0.3 | 0})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(0,0,0,${l1})`; ctx.lineWidth = 1;
            const m1 = lerpP(a, d, 0.5), m2 = lerpP(b, c, 0.5);
            ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y); ctx.stroke();
            ctx.strokeStyle = `rgba(0,0,0,${l2})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(d.x, d.y); ctx.stroke();
        }
    }
}

/**
 * 벽에 붙은 문 + 팻말 (방 장식에서 공용으로 사용)
 * d: { wall:'right'|'left', gc, half, panel, panelDark, frame, label, ink, tape, cracks, seal, bars }
 */
function drawWallDoor(c, d) {
    const half = d.half || 0.8;
    const right = d.wall !== 'left';
    const o = right ? toScreen(d.gc - half, 0) : toScreen(0, d.gc + half);
    const w = half * tileWidth, h = wallH() * (d.height || 0.62);
    c.save();
    c.translate(o.x, o.y);
    c.transform(1, right ? 0.5 : -0.5, 0, 1, 0, 0);   // 벽 기울기에 맞춤

    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(-2, -h - 2, w + 10, h + 2);
    c.fillStyle = d.frame || '#bfb5a2'; c.fillRect(-5, -h - 6, w + 10, h + 6);
    c.fillStyle = d.panel; c.fillRect(0, -h, w, h);
    c.strokeStyle = d.panelDark; c.lineWidth = 2;
    c.strokeRect(w * 0.14, -h * 0.9, w * 0.72, h * 0.34);
    c.strokeRect(w * 0.14, -h * 0.48, w * 0.72, h * 0.4);
    if (d.bars) { // 철문 창살
        c.fillStyle = '#111'; c.fillRect(w * 0.2, -h * 0.86, w * 0.6, h * 0.24);
        c.strokeStyle = '#777'; c.lineWidth = 2;
        for (let i = 1; i < 5; i++) { const x = w * 0.2 + w * 0.6 * i / 5; c.beginPath(); c.moveTo(x, -h * 0.86); c.lineTo(x, -h * 0.62); c.stroke(); }
    }
    if (d.cracks) {
        c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(w * 0.3, -h); c.lineTo(w * 0.4, -h * 0.82); c.lineTo(w * 0.32, -h * 0.7); c.lineTo(w * 0.45, -h * 0.55); c.stroke();
    }
    if (d.seal) { // 봉인 문양
        c.strokeStyle = 'rgba(190,120,255,0.85)'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(w / 2, -h * 0.5, w * 0.3, 0, Math.PI * 2); c.stroke();
        c.beginPath();
        for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 6 * 2; const px = w / 2 + Math.cos(a) * w * 0.26, py = -h * 0.5 + Math.sin(a) * w * 0.26; i ? c.lineTo(px, py) : c.moveTo(px, py); }
        c.closePath(); c.stroke();
    }
    c.fillStyle = '#c9a23a'; c.beginPath(); c.arc(w * 0.84, -h * 0.46, Math.max(2.5, w * 0.05), 0, Math.PI * 2); c.fill();

    if (d.opened) { // 열린 문: 안쪽은 따뜻한 빛, 문짝은 안으로 젖혀짐
        const g = c.createLinearGradient(0, -h, 0, 0);
        g.addColorStop(0, '#3a2410'); g.addColorStop(1, '#f2c46a');
        c.fillStyle = g; c.fillRect(0, -h, w, h);
        c.fillStyle = d.panelDark;
        c.beginPath(); c.moveTo(0, -h); c.lineTo(w * 0.22, -h * 0.94); c.lineTo(w * 0.22, -h * 0.04); c.lineTo(0, 0); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,220,140,0.35)'; c.fillRect(w * 0.22, -h * 0.25, w * 0.78, h * 0.25);
    }
    if (d.chains) { // 사슬 + 자물쇠
        c.strokeStyle = '#8a8a90'; c.lineWidth = 1.6;
        [[0.05, 0.25, 0.95, 0.7], [0.95, 0.25, 0.05, 0.7]].forEach(([x0, y0, x1, y1]) => {
            const n = 9;
            for (let i = 0; i <= n; i++) {
                const t = i / n, x = (x0 + (x1 - x0) * t) * w, y = -h * (1 - (y0 + (y1 - y0) * t));
                c.beginPath(); c.ellipse(x, y, w * 0.05, w * 0.03, Math.atan2((y1 - y0) * h, (x1 - x0) * w) + (i % 2 ? Math.PI / 2 : 0), 0, Math.PI * 2); c.stroke();
            }
        });
        const lx = w / 2, ly = -h * 0.52;
        c.fillStyle = '#b8902a'; rr(c, lx - w * 0.12, ly - w * 0.04, w * 0.24, w * 0.2, 3); c.fill();
        c.strokeStyle = '#b8902a'; c.lineWidth = 2.2; c.beginPath(); c.arc(lx, ly - w * 0.04, w * 0.08, Math.PI, 0); c.stroke();
        c.fillStyle = '#3a2a10'; c.beginPath(); c.arc(lx, ly + w * 0.05, w * 0.025, 0, Math.PI * 2); c.fill();
    }

    if (d.tape) { // 공사중 테이프 X
        c.save();
        c.beginPath(); c.rect(-5, -h - 6, w + 10, h + 6); c.clip();
        [-0.42, 0.42].forEach(ang => {
            c.save(); c.translate(w / 2, -h * 0.55); c.rotate(ang);
            const L = w * 1.4, Tt = Math.max(7, w * 0.13);
            c.fillStyle = '#f2c230'; c.fillRect(-L / 2, -Tt / 2, L, Tt);
            c.fillStyle = '#222';
            for (let x = -L / 2; x < L / 2; x += Tt * 1.6) {
                c.beginPath(); c.moveTo(x, Tt / 2); c.lineTo(x + Tt * 0.8, -Tt / 2); c.lineTo(x + Tt * 1.3, -Tt / 2); c.lineTo(x + Tt * 0.5, Tt / 2); c.closePath(); c.fill();
            }
            c.restore();
        });
        c.restore();
    }

    if (d.fairy) { // 꼬마전구
        const cols = ['#ffd36a', '#ff9a8a', '#a8e6ff', '#c6ff9a'];
        const pts = [];
        for (let i = 0; i <= 8; i++) pts.push([-5 + (w + 10) * i / 8, -h - 6 + Math.sin(i * 1.3) * 3]);
        for (let i = 1; i <= 5; i++) { pts.push([-5, -h - 6 + h * i / 5]); pts.push([w + 5, -h - 6 + h * i / 5]); }
        pts.forEach(([x, y], i) => {
            c.fillStyle = cols[i % cols.length] + '55'; c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill();
            c.fillStyle = cols[i % cols.length]; c.beginPath(); c.arc(x, y, 2, 0, Math.PI * 2); c.fill();
        });
    }
    if (d.label) { // 팻말
        const pw = w * 1.1, ph = tileWidth * 0.32, px = (w - pw) / 2, py = -h - tileWidth * 0.48;
        c.strokeStyle = '#6b5232'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(px + pw * 0.2, py); c.lineTo(w / 2, py - tileWidth * 0.12); c.lineTo(px + pw * 0.8, py); c.stroke();
        c.fillStyle = '#8a5a2b'; c.fillRect(px, py, pw, ph);
        c.fillStyle = d.plate || '#f6ead0'; c.fillRect(px + 2.5, py + 2.5, pw - 5, ph - 5);
        c.fillStyle = d.ink || '#333';
        let fs = Math.max(10, tileWidth * 0.19);
        c.font = `900 ${fs}px "Noto Sans KR", "Arial Black", sans-serif`;
        while (fs > 7 && c.measureText(d.label).width > pw - 8) { fs -= 0.5; c.font = `900 ${fs}px "Noto Sans KR", "Arial Black", sans-serif`; }
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(d.label, w / 2, py + ph / 2 + 1);
    }
    c.restore();
}

function buildBackground() {
    const key = `${tileWidth}|${DPR}`;
    if (key === bgKey) return;
    bgKey = key;
    const WH = wallH();
    bgW = Math.ceil(MAP_SIZE * tileWidth + BG_PAD * 2);
    bgH = Math.ceil(WH + MAP_SIZE * tileHeight + BG_PAD * 2);
    bg.width = bgW * DPR; bg.height = bgH * DPR;

    const sOX = OX, sOY = OY;
    ctx = bgx; OX = bgW / 2; OY = WH + BG_PAD;
    bgx.setTransform(DPR, 0, 0, DPR, 0, 0);
    bgx.clearRect(0, 0, bgW, bgH);
    const api = {
        toScreen, poly, up, lerpP, WH, tileWidth, tileHeight, MAP_SIZE,
        door: d => drawWallDoor(bgx, d),
        solved: id => roomSolved.includes(id),      // 방 장식이 진행 상태에 따라 달라질 때 사용
        solvedCount: () => solvedCount, total: TOTAL,
    };
    drawWalls();
    if (R.drawDecor) R.drawDecor(ctx, api);
    drawFloor();
    if (R.drawFloorDecor) R.drawFloorDecor(ctx, api);
    ctx = mainCtx; OX = sOX; OY = sOY;
}
// 웹폰트가 늦게 로드되면 팻말 글씨를 다시 그림
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { bgKey = ''; });

/* ── 카메라: 방이 화면보다 크면 캐릭터를 부드럽게 따라감 ── */
const cam = { x: null, y: null };
const touchUI = window.matchMedia('(hover: none)').matches;
function updateCamera() {
    const WH = wallH();
    const half = MAP_SIZE * tileWidth / 2;
    const mapTop = -WH, mapBot = MAP_SIZE * tileHeight;
    const viewH = H - (touchUI ? 200 : 0);
    const pi = gridToIso(player.gx, player.gy);
    const tx = half * 2 + 20 <= W ? 0 : Math.max(-half + W / 2 - 10, Math.min(half - W / 2 + 10, pi.x));
    const ty = mapBot - mapTop + 20 <= viewH ? (mapTop + mapBot) / 2
        : Math.max(mapTop + viewH / 2 - 10, Math.min(mapBot - viewH / 2 + 30, pi.y - tileHeight));
    if (cam.x === null) { cam.x = tx; cam.y = ty; }
    cam.x += (tx - cam.x) * 0.12; cam.y += (ty - cam.y) * 0.12;
    OX = Math.round(W / 2 - cam.x);
    OY = Math.round(viewH / 2 - cam.y);
}

/* ── 동적 요소 ── */
function drawObject(o, now) {
    const p = toScreen(o.gx, o.gy);
    if (!o.draw && (p.x < -80 || p.x > W + 80 || p.y < -80 || p.y > H + 120)) return;   // 화면 밖은 생략
    const active = currentActiveObject === o;
    const locked = isPuzzle(o) && isLocked(o);
    if (o.draw) {   // 방에서 직접 그리는 가구·인물·벽 장식
        const api = { toScreen, up, lerpP, poly, tileWidth, tileHeight, WH: wallH(), now, active, player, s: tileWidth / 46, ctx, o, locked, solved: !!o.solved };
        ctx.save();
        if (active) { ctx.shadowColor = 'rgba(255,214,110,0.95)'; ctx.shadowBlur = 14; }
        o.draw(ctx, p, api);
        ctx.restore();
        const m = o.markAt ? o.markAt(api) : up(p, (o.markH || 2) * tileHeight);
        if (isPuzzle(o)) {   // 문제: 번호표 + 상태(✦ / ✓ / 🔐)
            const label = o.tag || o.no;
            if (label) {
                ctx.font = `700 ${Math.max(10, tileWidth * 0.17)}px "Noto Sans KR", sans-serif`; ctx.textAlign = 'center';
                const tw = ctx.measureText(String(label)).width + 10, bh = tileWidth * 0.24;
                ctx.fillStyle = o.solved ? 'rgba(46,125,79,0.92)' : 'rgba(20,10,10,0.78)';
                rr(ctx, m.x - tw / 2 - 10, m.y - bh, tw, bh, 6); ctx.fill();
                ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(String(label), m.x - 10, m.y - bh / 2); ctx.textBaseline = 'alphabetic';
            }
            const bx = m.x + 12, byy = m.y - tileWidth * 0.12;
            if (o.solved) {
                ctx.fillStyle = '#2e7d4f'; ctx.beginPath(); ctx.arc(bx, byy, 7, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(bx - 3, byy); ctx.lineTo(bx - 0.5, byy + 2.5); ctx.lineTo(bx + 3.5, byy - 2.5); ctx.stroke();
            } else if (locked) {
                ctx.font = `${Math.max(11, tileWidth * 0.2)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('🔐', bx, byy + 5);
            } else {
                ctx.fillStyle = `rgba(255,214,110,${0.55 + Math.sin(now * 0.004 + o.gx) * 0.35})`;
                ctx.font = `bold ${Math.max(12, tileWidth * 0.24)}px sans-serif`; ctx.textAlign = 'center';
                ctx.fillText('✦', bx, byy + 5 + Math.sin(now * 0.003 + o.gy) * 2);
            }
            return;
        }
        const unread = o.note && !(state.rooms[R.id].notes || {})[o.id];
        if (unread) {
            ctx.fillStyle = `rgba(255,214,110,${0.55 + Math.sin(now * 0.004 + o.gx) * 0.35})`;
            ctx.font = `bold ${Math.max(12, tileWidth * 0.24)}px sans-serif`; ctx.textAlign = 'center';
            ctx.fillText('✦', m.x, m.y + Math.sin(now * 0.003 + o.gy) * 2);
        }
        return;
    }
    if (o.hidden) {
        if (o.wallBadge && isPuzzle(o)) drawWallBadge(o, now, locked);
        if (active) {
            ctx.strokeStyle = `rgba(212,160,40,${0.6 + Math.sin(now * 0.006) * 0.3})`; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(p.x, p.y, tileWidth * 0.55, tileHeight * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
        }
        return;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, tileWidth * 0.36, tileHeight * 0.36, 0, 0, Math.PI * 2); ctx.fill();
    if (active) {
        ctx.strokeStyle = `rgba(255,207,90,${0.6 + Math.sin(now * 0.006) * 0.3})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, tileWidth * 0.48, tileHeight * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const size = Math.max(20, tileWidth * 0.62);
    const lift = active ? 4 + Math.sin(now * 0.006) * 2 : 0;
    ctx.save();
    ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    if (o.solved) ctx.globalAlpha = 0.85;
    if (locked) ctx.globalAlpha = 0.55;
    ctx.fillText(o.icon, p.x, p.y - lift - tileHeight * 0.05);
    ctx.restore();

    const by = p.y - size - tileHeight * 0.25 - lift;
    if (!isPuzzle(o)) {   // 읽을거리: 아직 수첩에 안 적은 것만 ✦ 표시
        if (o.note && !(state.rooms[R.id].notes || {})[o.id]) {
            ctx.fillStyle = `rgba(255,214,110,${0.55 + Math.sin(now * 0.004 + o.gx) * 0.35})`;
            ctx.font = `bold ${Math.max(12, tileWidth * 0.24)}px sans-serif`; ctx.textAlign = 'center';
            ctx.fillText('✦', p.x, by + Math.sin(now * 0.003 + o.gy) * 2);
        }
        return;
    }
    const label = o.tag || o.no;
    if (label) { // 문제 번호표
        ctx.font = `700 ${Math.max(10, tileWidth * 0.17)}px "Noto Sans KR", sans-serif`;
        ctx.textAlign = 'center';
        const tw = ctx.measureText(String(label)).width + 10;
        ctx.fillStyle = o.solved ? 'rgba(46,125,79,0.9)' : 'rgba(20,10,10,0.75)';
        rr(ctx, p.x - size * 0.42 - tw / 2, by + size * 0.12, tw, tileWidth * 0.24, 6); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
        ctx.fillText(String(label), p.x - size * 0.42, by + size * 0.12 + tileWidth * 0.12);
        ctx.textBaseline = 'alphabetic';
    }
    if (o.solved) {
        const cx = p.x + size * 0.38, cy = by + size * 0.25;
        ctx.fillStyle = '#2e7d4f'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 3, cy); ctx.lineTo(cx - 0.5, cy + 2.5); ctx.lineTo(cx + 3.5, cy - 2.5); ctx.stroke();
    } else if (!locked) {
        ctx.fillStyle = `rgba(255,214,110,${0.55 + Math.sin(now * 0.004 + o.gx) * 0.35})`;
        ctx.font = `bold ${Math.max(12, tileWidth * 0.24)}px sans-serif`; ctx.textAlign = 'center';
        ctx.fillText('✦', p.x, by + Math.sin(now * 0.003 + o.gy) * 2);
    } else {
        ctx.font = `${Math.max(11, tileWidth * 0.2)}px sans-serif`; ctx.textAlign = 'center';
        ctx.fillText('🔐', p.x + size * 0.38, by + size * 0.3);
    }
}

/* 벽에 그려진 퍼즐(문 등) 위에 상태 표시: ✦ / 🔐 / ✓ */
function drawWallBadge(o, now, locked) {
    const base = o.wallBadge === 'left' ? toScreen(0, o.gy) : toScreen(o.gx, 0);
    const p = up(base, wallH() * 0.62 + tileWidth * 0.62);
    if (o.solved) {
        ctx.fillStyle = '#2e7d4f'; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x - 3, p.y); ctx.lineTo(p.x - 0.5, p.y + 2.5); ctx.lineTo(p.x + 3.5, p.y - 2.5); ctx.stroke();
    } else if (locked) {
        ctx.font = `${Math.max(12, tileWidth * 0.24)}px sans-serif`; ctx.textAlign = 'center';
        ctx.fillText('🔐', p.x, p.y + 5);
    } else {
        ctx.fillStyle = `rgba(255,214,110,${0.55 + Math.sin(now * 0.004) * 0.35})`;
        ctx.font = `bold ${Math.max(14, tileWidth * 0.28)}px sans-serif`; ctx.textAlign = 'center';
        ctx.fillText('✦', p.x, p.y + 5 + Math.sin(now * 0.003) * 2);
    }
}

let headScreen = { x: 0, y: 0 };
function drawPlayer(now) {
    const p = toScreen(player.gx, player.gy);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, tileWidth * 0.2, tileHeight * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    if (now > player.blinkAt + 140 && Math.random() < 0.004) player.blinkAt = now;
    const s = tileWidth / 46;
    drawCharacter(ctx, p.x, p.y, s, {
        costume: boriCostume(state),
        t: now, moving: player.moving, back: player.faceBack, flip: player.flip,
        blink: now - player.blinkAt < 140, mood: player.mood
    });
    headScreen = { x: p.x, y: p.y - 52 * s };
    return p;
}

function hole(x, y, r, a) {
    const g = dctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.75})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = g; dctx.beginPath(); dctx.arc(x, y, r, 0, Math.PI * 2); dctx.fill();
}
function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function lightPos(l) {
    if (l.wallX !== undefined) return up(toScreen(l.wallX, 0), wallH() * l.lift);
    if (l.wallY !== undefined) return up(toScreen(0, l.wallY), wallH() * l.lift);
    return up(toScreen(l.gx, l.gy), tileHeight * (l.lift || 0));
}

/* ── 렌더 ── */
function render(now) {
    buildBackground();
    updateCamera();
    const WH = wallH();

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = T.void || '#07050b'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(bg, OX - bgW / 2, OY - WH - BG_PAD, bgW, bgH);

    // 깊이: 넓은 가구는 '앞쪽 모서리' 기준 → 그 뒤에 선 보리는 가려지고, 앞에 서면 앞에 그려짐
    const list = puzzles.map(o => ({ d: o.depth ?? (o.size ? o.gx + o.size[0] / 2 + o.gy + o.size[1] / 2 : o.gx + o.gy), o }));
    list.push({ d: player.gx + player.gy, p: true });
    list.sort((a, b) => a.d - b.d);
    let pp = null;
    list.forEach(it => { if (it.p) pp = drawPlayer(now); else drawObject(it.o, now); });

    // 조명
    const fl = 1 + Math.sin(now * 0.011) * 0.04 + Math.sin(now * 0.037) * 0.03;
    dctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    dctx.globalCompositeOperation = 'source-over';
    dctx.clearRect(0, 0, W, H);
    dctx.fillStyle = `rgba(5,3,12,${T.darkness})`; dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'destination-out';
    hole(pp.x, pp.y - tileHeight * 0.8, tileWidth * 3.4 * fl, 0.95);
    const lp = (R.lights || []).map(l => ({ l, p: lightPos(l), f: l.flicker ? fl : 1 }));
    lp.forEach(({ l, p, f }) => hole(p.x, p.y, tileWidth * l.radius * f, l.strength));
    puzzles.forEach(o => { if (o.solved && !o.hidden) { const q = toScreen(o.gx, o.gy); hole(q.x, q.y - tileHeight * 0.6, tileWidth * 1.1, 0.6); } });
    ctx.drawImage(dark, 0, 0, W, H);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(pp.x + (player.flip ? -1 : 1) * tileWidth * 0.16, pp.y - tileHeight * 0.75, tileWidth * 1.6 * fl, 'rgba(255,170,70,0.16)');
    lp.forEach(({ l, p, f }) => { if (l.glow) glow(p.x, p.y + tileHeight * 0.4, tileWidth * (l.glowRadius || 1.5) * f, l.glow); });
    ctx.restore();

    // 먼지
    ctx.fillStyle = T.dust || 'rgba(255,230,180,0.35)';
    dust.forEach(d => {
        d.y -= d.v * 16; if (d.y < 0) { d.y = 1; d.x = Math.random(); }
        const x = d.x * W + Math.sin(now * 0.0005 + d.p) * 12, y = d.y * H;
        const dd = Math.hypot(x - pp.x, y - pp.y);
        if (dd < tileWidth * 3) { ctx.globalAlpha = 1 - dd / (tileWidth * 3); ctx.fillRect(x, y, 1.6, 1.6); }
    });
    ctx.globalAlpha = 1;

    // 정답 불꽃
    for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.life -= 0.018;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        const q = toScreen(s.gx, s.gy), k = tileWidth * 0.3;
        ctx.fillStyle = `rgba(255,${200 + Math.random() * 55 | 0},90,${s.life})`;
        ctx.beginPath(); ctx.arc(q.x + s.x * k, q.y - tileHeight + s.y * k, 2.2 * s.life + 0.5, 0, Math.PI * 2); ctx.fill();
    }

    // 비네트
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${T.vignette ?? 0.6})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    speech.style.left = `${headScreen.x}px`;
    speech.style.top = `${headScreen.y}px`;
}

/* ── 시작 ── */
resizeCanvas();
buildNotebook();
updateProgress();
tick();
function loop(now) { updatePlayer(now); render(now); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

// 암전에서 서서히 밝아지며 입장
requestAnimationFrame(() => $('fader').classList.add('clear'));
window.addEventListener('pageshow', e => { $('fader').classList.add('clear'); if (e.persisted) leaving = false; });
if (TOTAL > 0 && solvedCount === TOTAL && R.next) finishRoom();
else if (R.introLine) setTimeout(() => { setMood(R.introMood || 'normal', 1600); say(R.introLine, 3600); }, 900);

/* 화면 효과: 컨테이너에 CSS 클래스를 잠시 붙였다 뗌 */
function fx(name, ms) {
    emit('fx', { name, ms });
    const el = $('game-container');
    el.classList.remove(name); void el.offsetWidth; el.classList.add(name);
    return new Promise(res => setTimeout(() => { el.classList.remove(name); res(); }, ms));
}

window.Escape = {
    say, setMood, state, saveState, goTo, player, fx, emit, room: R, STORE,
    solveAll: () => {   // 디버그: 이 방 문제 전부 풀린 상태로
        puzzles.filter(isPuzzle).forEach(o => { if (!o.solved) { o.solved = true; roomSolved.push(o.id); if (o.no && !state.hell.solved.includes(o.no)) state.hell.solved.push(o.no); } });
        solvedCount = puzzles.filter(isPuzzle).length; saveState(); updateProgress(); bgKey = '';
    },
    prompt: promptInput,
    updateProgress: () => updateProgress(),
    closeModal: () => closeModal(),
    redraw: () => { bgKey = ''; },                    // 배경(벽 장식 등) 다시 그리기
    setLeaving: v => { leaving = v; },
    setSpawn: (path, sp) => { state.pendingSpawn = { path, ...sp }; saveState(); },
    puzzles,
};

// 부가 기능 (소리 · 업적 · 코스튬 · ?debug) — 실패해도 게임은 그대로
const ex = document.createElement('script'); ex.src = R.root + 'common/js/extras.js'; document.body.appendChild(ex);
emit('enter', { title: R.title });
})();
