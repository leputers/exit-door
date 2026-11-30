/* ============================================================
   캐릭터: 견습 탐정 "보리"
   시작 화면과 모든 방에서 공유하는 그리기 함수
   ============================================================ */
function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
}

/**
 * (x, y) = 발 위치. s = 1 유닛당 픽셀. 캐릭터 키 ≈ 46 유닛.
 * opt: { back, flip, moving, t, blink, mood }
 */
/* 클리어 보상 코스튬: 저장 상태에서 계산
   badge = 맨덜린 저택 해결 / goldHat = HELL 클리어 / rainbow = CHAOS 클리어 */
function boriCostume(st) {
    if (!st) { try { st = JSON.parse(localStorage.getItem('boriEscape.v2')) || {}; } catch (e) { st = {}; } }
    const n = (st.rooms && st.rooms.normal && st.rooms.normal.solved) || [];
    return { badge: n.includes('report'), goldHat: !!st.cleared, rainbow: !!(st.chaos && st.chaos.cleared) };
}
const RAINBOW7 = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#283593', '#8e24aa'];
function rainbowFill(c, x0, x1) {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    RAINBOW7.forEach((col, i) => g.addColorStop(i / 6, col));
    return g;
}

function drawCharacter(c, x, y, s, opt) {
    const t = opt.t || 0;
    const cos = opt.costume || {};
    const back = !!opt.back;
    const mood = opt.mood || 'normal';
    const ph = opt.moving ? t * 0.017 : 0;
    const sw = opt.moving ? Math.sin(ph) : 0;
    const bob = opt.moving ? -Math.abs(Math.sin(ph)) * 1.6 : Math.sin(t * 0.003) * 0.4;
    const shift = back ? 0 : 1.2; // 3/4 시점 얼굴 이동

    c.save();
    c.translate(x, y);
    c.scale(opt.flip ? -s : s, s);
    c.lineJoin = 'round'; c.lineCap = 'round';

    // ── 다리
    const leg = (lx, lift) => {
        c.fillStyle = '#3d3350';
        rr(c, lx - 2.3, -10, 4.6, 9 - lift, 2); c.fill();
        c.fillStyle = '#2a1a10';
        rr(c, lx - 2.9 + (back ? 0 : 0.6), -2.6 - lift, 5.6, 3, 1.5); c.fill();
    };
    leg(-3.4, Math.max(0, sw) * 2.4);
    leg(3.4, Math.max(0, -sw) * 2.4);

    c.translate(0, bob);

    // ── 랜턴 (뒷모습이면 몸 뒤로)
    const lanternFlicker = 0.85 + Math.sin(t * 0.02) * 0.08 + Math.sin(t * 0.053) * 0.07;
    const drawLantern = () => {
        const lx = 10.5, ly = -12 + sw * 0.8;
        c.strokeStyle = '#3a2a14'; c.lineWidth = 0.9;
        c.beginPath(); c.arc(lx, ly - 4.2, 2.2, Math.PI, 0); c.stroke();
        const g = c.createRadialGradient(lx, ly, 0, lx, ly, 9);
        g.addColorStop(0, `rgba(255,214,120,${0.55 * lanternFlicker})`);
        g.addColorStop(1, 'rgba(255,180,60,0)');
        c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 9, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#9a7428'; rr(c, lx - 3, ly - 4.4, 6, 1.6, 0.6); c.fill();
        c.fillStyle = `rgba(255,${200 + 30 * lanternFlicker | 0},120,1)`; rr(c, lx - 2.4, ly - 2.9, 4.8, 5.4, 1); c.fill();
        c.fillStyle = '#fff6d0'; c.beginPath(); c.ellipse(lx, ly - 0.2, 0.9, 1.6, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#9a7428'; rr(c, lx - 3, ly + 2.4, 6, 1.6, 0.6); c.fill();
    };
    if (back) drawLantern();

    // ── 뒤쪽 팔
    const arm = (ax, ang) => {
        c.save(); c.translate(ax, -20); c.rotate(ang);
        c.fillStyle = '#a87a46'; rr(c, -2.2, 0, 4.4, 9, 2.2); c.fill();
        c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(0, 9.3, 1.9, 0, Math.PI * 2); c.fill();
        c.restore();
    };
    arm(-7.6, 0.25 + sw * 0.45);

    // ── 코트
    c.fillStyle = '#c4945a';
    c.strokeStyle = '#6b4a2a'; c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(-6.8, -22);
    c.lineTo(6.8, -22);
    c.lineTo(9.6, -8.5);
    c.quadraticCurveTo(0, -6.2, -9.6, -8.5);
    c.closePath(); c.fill(); c.stroke();
    // 코트 음영
    c.fillStyle = 'rgba(80,45,15,0.18)';
    c.beginPath(); c.moveTo(1.5, -22); c.lineTo(6.8, -22); c.lineTo(9.6, -8.5); c.quadraticCurveTo(5, -7.2, 2.5, -7); c.closePath(); c.fill();
    // 벨트
    c.fillStyle = '#5b3b1e'; c.fillRect(-8.3, -14.2, 16.6, 2.2);
    if (!back) {
        c.fillStyle = '#e8c45a'; rr(c, -1.6 + shift * 0.5, -14.6, 3.2, 3, 0.6); c.fill();
        c.strokeStyle = 'rgba(70,40,15,0.6)'; c.lineWidth = 0.6;
        c.beginPath(); c.moveTo(shift * 0.5, -21); c.lineTo(shift * 0.5 + 0.6, -8); c.stroke();
        c.fillStyle = '#5b3b1e';
        [-18.5, -16.3].forEach(by => { c.beginPath(); c.arc(-2 + shift * 0.5, by, 0.7, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(2.6 + shift * 0.5, by, 0.7, 0, Math.PI * 2); c.fill(); });
        if (cos.badge) {   // 정식 탐정 배지 (금색 별)
            const bx = -4.6 + shift * 0.5, by = -19;
            c.fillStyle = '#f2c94c'; c.strokeStyle = '#9a7418'; c.lineWidth = 0.5;
            c.beginPath();
            for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.2 : 2.6, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(bx + Math.cos(a) * r, by + Math.sin(a) * r); }
            c.closePath(); c.fill(); c.stroke();
        }
    } else {
        c.strokeStyle = 'rgba(70,40,15,0.6)'; c.lineWidth = 0.6;
        c.beginPath(); c.moveTo(0, -12); c.lineTo(0, -7.5); c.stroke();
    }

    // ── 앞쪽 팔 + 랜턴
    if (!back) drawLantern();
    arm(7.6, -0.15 - sw * 0.2);

    // ── 머플러
    c.fillStyle = cos.rainbow ? rainbowFill(c, -7.4, 7.4) : '#c0392b';
    rr(c, -7.4, -24.2, 14.8, 4.2, 2); c.fill();
    c.fillStyle = cos.rainbow ? rainbowFill(c, -2, 6) : '#a93226';
    if (!back) { rr(c, 2 + shift, -22, 3.4, 8 + sw * 0.6, 1.4); c.fill(); }
    else { c.save(); c.translate(-3, -21.5); c.rotate(0.25 + sw * 0.15); rr(c, -1.7, 0, 3.4, 8, 1.4); c.fill(); c.restore(); }

    // ── 머리
    const hy = -34.5;
    c.fillStyle = '#5a3620'; // 뒷머리
    c.beginPath(); c.arc(0, hy, 11.6, 0, Math.PI * 2); c.fill();
    if (!back) {
        c.fillStyle = '#ffe2c4';
        c.beginPath(); c.ellipse(shift, hy + 1.2, 10, 9.6, 0, 0, Math.PI * 2); c.fill();
        // 앞머리
        c.fillStyle = '#5a3620';
        c.beginPath();
        c.moveTo(-10.5 + shift, hy - 1);
        c.quadraticCurveTo(-7 + shift, hy - 1.5, -5 + shift, hy - 4.5);
        c.quadraticCurveTo(-2 + shift, hy - 1.2, 1 + shift, hy - 4.8);
        c.quadraticCurveTo(4 + shift, hy - 1.5, 7 + shift, hy - 4.2);
        c.quadraticCurveTo(9 + shift, hy - 1.5, 11 + shift, hy - 0.5);
        c.lineTo(11 + shift, hy - 8); c.lineTo(-10.5 + shift, hy - 8); c.closePath(); c.fill();
        // 옆머리
        c.beginPath(); c.ellipse(-10 + shift, hy + 2.5, 2.2, 5, 0.15, 0, Math.PI * 2); c.fill();
        // 볼터치
        c.fillStyle = 'rgba(255,120,120,0.35)';
        c.beginPath(); c.ellipse(-5.6 + shift, hy + 5, 2, 1.2, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(6.8 + shift, hy + 5, 2, 1.2, 0, 0, Math.PI * 2); c.fill();
        // 눈
        const ex1 = -3.6 + shift + 0.6, ex2 = 4.2 + shift + 0.6, ey = hy + 1.8;
        c.fillStyle = '#2a1a12'; c.strokeStyle = '#2a1a12'; c.lineWidth = 1.1;
        if (mood === 'happy') {
            [ex1, ex2].forEach(ex => { c.beginPath(); c.arc(ex, ey + 0.8, 1.7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); });
        } else if (opt.blink) {
            [ex1, ex2].forEach(ex => { c.beginPath(); c.moveTo(ex - 1.5, ey); c.lineTo(ex + 1.5, ey); c.stroke(); });
        } else {
            [ex1, ex2].forEach(ex => {
                c.fillStyle = '#2a1a12'; c.beginPath(); c.ellipse(ex, ey, 1.55, 2.2, 0, 0, Math.PI * 2); c.fill();
                c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 0.5, ey - 0.8, 0.6, 0, Math.PI * 2); c.fill();
            });
        }
        // 입
        c.strokeStyle = '#7a3a2a'; c.lineWidth = 0.9;
        const mx = 0.8 + shift, my = hy + 6.2;
        c.beginPath();
        if (mood === 'happy') { c.fillStyle = '#a3442f'; c.arc(mx, my - 0.4, 1.8, 0, Math.PI); c.fill(); }
        else if (mood === 'sad') { c.arc(mx, my + 1.2, 1.4, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
        else { c.arc(mx, my - 0.6, 1.3, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
        // 땀방울
        if (mood === 'sad') {
            c.fillStyle = '#8fd3ff';
            c.beginPath(); c.moveTo(10 + shift, hy - 2); c.quadraticCurveTo(12 + shift, hy + 1.5, 10 + shift, hy + 2); c.quadraticCurveTo(8 + shift, hy + 1.5, 10 + shift, hy - 2); c.fill();
        }
    } else {
        // 뒷머리 결
        c.strokeStyle = 'rgba(30,15,8,0.45)'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(-4, hy - 2); c.quadraticCurveTo(-5, hy + 5, -3, hy + 9); c.stroke();
        c.beginPath(); c.moveTo(3, hy - 2); c.quadraticCurveTo(4.5, hy + 5, 2.5, hy + 9.5); c.stroke();
    }

    // ── 탐정 모자 (체크무늬)
    c.save();
    c.beginPath(); c.arc(0, hy - 2.4, 12, Math.PI, 0); c.closePath();
    c.fillStyle = cos.goldHat ? '#d4a52a' : '#7b5a3a'; c.fill();
    c.clip();
    c.strokeStyle = 'rgba(40,22,10,0.35)'; c.lineWidth = 0.9;
    for (let i = -14; i <= 14; i += 3.2) { c.beginPath(); c.moveTo(i, hy - 16); c.lineTo(i + 6, hy); c.stroke(); }
    c.strokeStyle = 'rgba(255,220,170,0.18)';
    for (let i = -14; i <= 14; i += 3.2) { c.beginPath(); c.moveTo(i + 6, hy - 16); c.lineTo(i, hy); c.stroke(); }
    c.restore();
    c.fillStyle = cos.goldHat ? '#8a6410' : '#5a3f26'; rr(c, -12.2, hy - 3.6, 24.4, 2.6, 1.3); c.fill(); // 밴드
    if (!back) { c.fillStyle = cos.goldHat ? '#8a6410' : '#5a3f26'; c.beginPath(); c.ellipse(2.5 + shift, hy - 2, 8.5, 2.2, 0, 0, Math.PI); c.fill(); } // 챙
    else { c.fillStyle = cos.goldHat ? '#8a6410' : '#5a3f26'; c.beginPath(); c.ellipse(-1, hy - 2.2, 7, 1.6, 0, 0, Math.PI); c.fill(); }
    c.fillStyle = cos.goldHat ? '#fff3b0' : '#c0392b'; c.beginPath(); c.arc(0, hy - 14.2, 1.6, 0, Math.PI * 2); c.fill(); // 꼭지
    if (cos.goldHat) {   // 금빛 반짝임
        const tw = (Math.sin(t * 0.006) + 1) / 2;
        c.fillStyle = `rgba(255,250,210,${0.4 + tw * 0.6})`;
        c.beginPath(); c.moveTo(-6, hy - 9 - 2.4); c.lineTo(-5.4, hy - 9); c.lineTo(-6, hy - 9 + 2.4); c.lineTo(-6.6, hy - 9); c.closePath(); c.fill();
    }

    c.restore();
}

/* 시작/엔딩 화면용 전신 일러스트 */
function drawHero(cv, mood) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    const g = c.createRadialGradient(150, 200, 10, 150, 200, 150);
    g.addColorStop(0, 'rgba(255,190,90,0.35)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(150, 318, 60, 14, 0, 0, Math.PI * 2); c.fill();
    drawCharacter(c, 150, 316, 5.6, { t: 0, mood, costume: boriCostume() });
}

/* ============================================================
   NPC 인물 모형 (보리와 같은 단위계: 발 위치 기준, 키 ≈ 46~52 유닛)
   style: {
     skin, hair, hairStyle: 'bun'|'short'|'long'|'cap',
     top, bottom, dress(bool), apron(bool), boots(color),
     hat: null|'chef'|'wide', hatColor, ribbon,
     face: 'stern'|'smile'|'nervous'|'neutral',
     hold: null|'keys'|'ladle'|'hanky', tall(배율), wide(배율)
   }
   ============================================================ */
function drawNPC(c, x, y, s, st, opt = {}) {
    const t = opt.t || 0;
    const tall = st.tall || 1, wide = st.wide || 1;
    const breath = Math.sin(t * 0.0025 + (st.seed || 0)) * 0.5;
    c.save();
    c.translate(x, y);
    c.scale((opt.flip ? -s : s) * wide, s * tall);
    c.lineJoin = 'round'; c.lineCap = 'round';

    // 그림자
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.beginPath(); c.ellipse(0, 0, 11, 3.2, 0, 0, Math.PI * 2); c.fill();

    // 다리 / 치마
    if (st.dress) {
        c.fillStyle = '#2a1a10';
        rr(c, -6, -2.6, 5, 2.8, 1.2); c.fill(); rr(c, 1.5, -2.6, 5, 2.8, 1.2); c.fill();
        c.fillStyle = st.bottom;
        c.beginPath(); c.moveTo(-6.5, -24); c.lineTo(6.5, -24); c.lineTo(11, -1.5); c.quadraticCurveTo(0, 0.8, -11, -1.5); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 0.7;
        [-4, 0, 4].forEach(px => { c.beginPath(); c.moveTo(px * 0.6, -22); c.lineTo(px * 1.4, -2); c.stroke(); });
    } else {
        c.fillStyle = st.bottom;
        rr(c, -5.6, -14, 4.8, 13, 2); c.fill(); rr(c, 0.8, -14, 4.8, 13, 2); c.fill();
        c.fillStyle = st.boots || '#2a1a10';
        rr(c, -6.2, -4, 6, 4.2, 1.6); c.fill(); rr(c, 0.4, -4, 6, 4.2, 1.6); c.fill();
        if (st.mud) { c.fillStyle = '#6a4a2a'; c.beginPath(); c.arc(-3, -1.5, 1.4, 0, 7); c.arc(3.5, -2.2, 1.1, 0, 7); c.fill(); }
    }

    c.translate(0, breath * -0.6);
    // 몸통
    c.fillStyle = st.top;
    c.beginPath(); c.moveTo(-6.5, -36); c.lineTo(6.5, -36); c.lineTo(7.5, st.dress ? -23 : -13); c.lineTo(-7.5, st.dress ? -23 : -13); c.closePath(); c.fill();
    if (!st.dress) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(-7.5, -16, 15, 2); }   // 허리띠
    if (st.apron) {
        c.fillStyle = '#f6f2ea';
        rr(c, -5.5, -31, 11, 26, 2.4); c.fill();
        c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-5, -20); c.lineTo(5, -20); c.stroke();
    }
    if (st.straps) { c.fillStyle = st.straps; c.fillRect(-4.5, -36, 2, 16); c.fillRect(2.5, -36, 2, 16); rr(c, -5.5, -22, 11, 9, 1.5); c.fill(); }
    // 깃
    c.fillStyle = st.collar || 'rgba(255,255,255,0.85)';
    c.beginPath(); c.moveTo(-3.2, -36); c.lineTo(0, -32.5); c.lineTo(3.2, -36); c.closePath(); c.fill();

    // 팔
    const arm = (ax, ang, hold) => {
        c.save(); c.translate(ax, -34.5); c.rotate(ang);
        c.fillStyle = st.sleeve || st.top; rr(c, -2, 0, 4, 13, 2); c.fill();
        c.fillStyle = st.skin; c.beginPath(); c.arc(0, 13.6, 1.9, 0, Math.PI * 2); c.fill();
        if (hold === 'ladle') {
            c.strokeStyle = '#9a9aa0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 13); c.lineTo(0, 25); c.stroke();
            c.fillStyle = '#b8b8c0'; c.beginPath(); c.ellipse(0, 26, 3, 2, 0, 0, Math.PI * 2); c.fill();
        }
        if (hold === 'hanky') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-2, 13); c.lineTo(3, 12); c.lineTo(1.5, 19); c.closePath(); c.fill(); }
        c.restore();
    };
    arm(-7.6, 0.12, null);
    arm(7.6, st.hold === 'hanky' ? -0.9 : -0.12, st.hold === 'keys' ? null : st.hold);
    if (st.hold === 'keys') {   // 허리춤 열쇠고리
        c.strokeStyle = '#c9a23a'; c.lineWidth = 1; c.beginPath(); c.arc(5.5, -19, 2.4, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#c9a23a'; [[4.5, -15.5], [6.5, -15]].forEach(([kx, ky]) => { c.fillRect(kx - 0.5, ky - 2.5, 1, 4); c.fillRect(kx - 1, ky + 1, 2, 1); });
    }

    // 목 · 머리
    const hy = -44;
    c.fillStyle = st.skin; c.fillRect(-1.8, -38.5, 3.6, 3);
    if (st.hairStyle === 'long') { c.fillStyle = st.hair; rr(c, -9.5, hy - 3, 19, 17, 6); c.fill(); }
    c.fillStyle = st.hair; c.beginPath(); c.arc(0, hy, 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = st.skin; c.beginPath(); c.ellipse(1, hy + 1.6, 7.6, 7.4, 0, 0, Math.PI * 2); c.fill();
    // 머리 모양
    c.fillStyle = st.hair;
    if (st.hairStyle === 'bun') {
        c.beginPath(); c.arc(0, hy - 2, 8.8, Math.PI * 1.02, Math.PI * 1.98); c.fill();
        c.beginPath(); c.arc(-1, hy - 10, 4, 0, Math.PI * 2); c.fill();
        c.fillRect(-8.8, hy - 2, 2.2, 6);
    } else if (st.hairStyle === 'short' || st.hairStyle === 'cap') {
        c.beginPath(); c.moveTo(-8.8, hy + 1); c.quadraticCurveTo(-7, hy - 9.5, 1, hy - 9.4); c.quadraticCurveTo(8.6, hy - 9, 8.8, hy);
        c.quadraticCurveTo(4, hy - 3.5, -1, hy - 4); c.quadraticCurveTo(-5, hy - 3, -8.8, hy + 1); c.fill();
    } else {
        c.beginPath(); c.moveTo(-9, hy + 4); c.quadraticCurveTo(-8, hy - 10, 1, hy - 9.5); c.quadraticCurveTo(9, hy - 9, 9, hy + 2);
        c.quadraticCurveTo(5, hy - 4, 0, hy - 4.5); c.quadraticCurveTo(-5, hy - 4, -9, hy + 4); c.fill();
    }
    // 얼굴
    const ex1 = -2.2, ex2 = 4, ey = hy + 1.4;
    c.fillStyle = '#2a1a12';
    if (st.face === 'smile') {
        c.strokeStyle = '#2a1a12'; c.lineWidth = 0.9;
        [ex1, ex2].forEach(ex => { c.beginPath(); c.arc(ex, ey + 0.6, 1.4, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); });
    } else {
        [ex1, ex2].forEach(ex => { c.beginPath(); c.ellipse(ex, ey, 1.2, st.face === 'stern' ? 1.1 : 1.6, 0, 0, Math.PI * 2); c.fill(); });
    }
    c.strokeStyle = '#3a2418'; c.lineWidth = 0.8;
    if (st.face === 'stern') {   // 치켜올린 눈썹
        c.beginPath(); c.moveTo(ex1 - 1.8, ey - 3.6); c.lineTo(ex1 + 1.6, ey - 2.6); c.stroke();
        c.beginPath(); c.moveTo(ex2 + 1.8, ey - 3.6); c.lineTo(ex2 - 1.6, ey - 2.6); c.stroke();
    } else if (st.face === 'nervous') {
        c.beginPath(); c.moveTo(ex1 - 1.6, ey - 2.6); c.lineTo(ex1 + 1.4, ey - 3.5); c.stroke();
        c.beginPath(); c.moveTo(ex2 + 1.6, ey - 2.6); c.lineTo(ex2 - 1.4, ey - 3.5); c.stroke();
    }
    c.fillStyle = 'rgba(255,120,120,0.3)';
    c.beginPath(); c.ellipse(-4, hy + 4.4, 1.6, 1, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(6, hy + 4.4, 1.6, 1, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#7a3a2a'; c.lineWidth = 0.8; c.beginPath();
    if (st.face === 'smile') c.arc(1, hy + 4.6, 1.6, 0.15 * Math.PI, 0.85 * Math.PI);
    else if (st.face === 'nervous') c.ellipse(1, hy + 5.4, 0.9, 1.1, 0, 0, Math.PI * 2);
    else { c.moveTo(-0.6, hy + 5.4); c.lineTo(2.6, hy + 5.4); }
    c.stroke();

    // 모자
    if (st.hat === 'chef') {
        c.fillStyle = '#ffffff';
        rr(c, -6.5, hy - 11, 13, 5, 1.5); c.fill();
        [[-4, -15], [0, -17], [4, -15]].forEach(([hx, hh]) => { c.beginPath(); c.arc(hx, hy + hh + 2, 4.4, 0, Math.PI * 2); c.fill(); });
    } else if (st.hat === 'wide') {
        c.fillStyle = st.hatColor || '#e8d8b8';
        c.beginPath(); c.ellipse(0.5, hy - 5, 15, 3.6, -0.06, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(0.5, hy - 8, 7.5, 5.5, 0, Math.PI, 0); c.fill();
        c.fillStyle = st.ribbon || '#8a6ab0'; c.fillRect(-7, hy - 7.2, 15, 2.2);
        c.beginPath(); c.ellipse(9, hy - 6, 2.6, 1.6, 0.6, 0, Math.PI * 2); c.fill();
    } else if (st.hat === 'cap') {
        c.fillStyle = st.hatColor || '#5a6a3a';
        c.beginPath(); c.arc(0, hy - 3.5, 8.6, Math.PI, 0); c.fill();
        c.beginPath(); c.ellipse(5, hy - 3.5, 7, 1.8, 0, 0, Math.PI); c.fill();
    }
    if (st.face === 'nervous') {   // 식은땀
        c.fillStyle = '#8fd3ff';
        c.beginPath(); c.moveTo(-8, hy - 1); c.quadraticCurveTo(-6.4, hy + 2, -8, hy + 2.6); c.quadraticCurveTo(-9.6, hy + 2, -8, hy - 1); c.fill();
    }
    c.restore();
}
