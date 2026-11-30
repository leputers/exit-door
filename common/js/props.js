/* ============================================================
   공용 소품 라이브러리 — 방 오브젝트를 이모지 대신 직접 그릴 때 쓰는 도구
   모든 함수의 A = 엔진이 넘겨주는 그리기 도구 { toScreen, up, tileWidth, tileHeight, WH, now, ... }
   좌표: gx(오른쪽 아래 방향), gy(왼쪽 아래 방향) 격자 / 높이 z 는 픽셀
   ============================================================ */
(function () {
'use strict';

const P = (A, x, y, z) => A.up(A.toScreen(x, y), z || 0);
function poly(c, pts) { c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y); c.closePath(); }
function shade(hex, k) {   // 색 밝기 조절 (k<1 어둡게)
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, (n >> 16) * k | 0), g = Math.min(255, ((n >> 8) & 255) * k | 0), b = Math.min(255, (n & 255) * k | 0);
    return `rgb(${r},${g},${b})`;
}

/* 등각 상자 (가운데 cx,cy / 가로 w × 세로 d 칸 / 바닥에서 z0 픽셀 / 높이 h 픽셀) */
function box(c, A, cx, cy, w, d, z0, h, top, left, right) {
    left = left || shade(top, 0.75); right = right || shade(top, 0.6);
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2;
    c.fillStyle = left;  poly(c, [P(A, x0, y1, z0), P(A, x1, y1, z0), P(A, x1, y1, z0 + h), P(A, x0, y1, z0 + h)]); c.fill();
    c.fillStyle = right; poly(c, [P(A, x1, y0, z0), P(A, x1, y1, z0), P(A, x1, y1, z0 + h), P(A, x1, y0, z0 + h)]); c.fill();
    c.fillStyle = top;   poly(c, [P(A, x0, y0, z0 + h), P(A, x1, y0, z0 + h), P(A, x1, y1, z0 + h), P(A, x0, y1, z0 + h)]); c.fill();
    return { x0, x1, y0, y1, top: z0 + h, P: (x, y, z) => P(A, x, y, z) };
}
/* 원기둥 (바닥 타원 + 몸통 + 윗면) */
function cyl(c, A, cx, cy, r, z0, h, color) {
    const b = P(A, cx, cy, z0), t = P(A, cx, cy, z0 + h), rw = r * A.tileWidth, rh = r * A.tileHeight;
    c.fillStyle = shade(color, 0.7);
    c.beginPath(); c.ellipse(b.x, b.y, rw, rh, 0, 0, Math.PI); c.lineTo(t.x - rw, t.y); c.ellipse(t.x, t.y, rw, rh, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.fillStyle = color; c.beginPath(); c.ellipse(t.x, t.y, rw, rh, 0, 0, Math.PI * 2); c.fill();
    return t;
}
/* 벽에 붙여 그리기 — fn(w, H): 원점 = 벽 아래 왼쪽, x 0..2w, 위쪽이 음수 y */
function wall(c, A, side, gc, half, fn) {
    const o = side === 'right' ? A.toScreen(gc - half, 0) : A.toScreen(0, gc + half);
    c.save(); c.translate(o.x, o.y); c.transform(1, side === 'right' ? 0.5 : -0.5, 0, 1, 0, 0);
    fn(half * A.tileWidth, A.WH); c.restore();
}
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

/* ── 가구 ── */
function table(c, A, cx, cy, w, d, opt = {}) {
    const th = A.tileHeight, h = (opt.h || 0.75) * th, col = opt.color || '#6a4424';
    const lg = 0.08;
    [[cx - w / 2 + lg, cy - d / 2 + lg], [cx + w / 2 - lg, cy - d / 2 + lg], [cx - w / 2 + lg, cy + d / 2 - lg], [cx + w / 2 - lg, cy + d / 2 - lg]]
        .forEach(([x, y]) => box(c, A, x, y, 0.08, 0.08, 0, h, shade(col, 0.7)));
    return box(c, A, cx, cy, w, d, h, th * 0.16, col);
}
function stool(c, A, cx, cy, s = 0.5, col = '#6a4424') { return table(c, A, cx, cy, s, s, { h: 0.55, color: col }); }
function lectern(c, A, cx, cy, col = '#5a3a1e') {
    const th = A.tileHeight;
    box(c, A, cx, cy, 0.18, 0.18, 0, th * 1.1, shade(col, 0.8));
    return box(c, A, cx, cy, 0.6, 0.45, th * 1.1, th * 0.12, col);
}
function pedestal(c, A, cx, cy, opt = {}) {
    const th = A.tileHeight, col = opt.color || '#7a7a80', w = opt.w || 0.55;
    box(c, A, cx, cy, w + 0.1, w + 0.1, 0, th * 0.2, shade(col, 0.85));
    box(c, A, cx, cy, w * 0.7, w * 0.7, th * 0.2, th * (opt.h || 0.9), col);
    return box(c, A, cx, cy, w, w, th * (0.2 + (opt.h || 0.9)), th * 0.15, shade(col, 1.1));
}
function crate(c, A, cx, cy, s, z0 = 0, col = '#8a6a3a') {
    const b = box(c, A, cx, cy, s, s, z0, s * A.tileWidth * 0.55, col);
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 1;
    const a = b.P(b.x0, b.y1, z0), e = b.P(b.x1, b.y1, b.top);
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(e.x, e.y); c.stroke();
    return b;
}
function shelf(c, A, cx, cy, w, d, rows, opt = {}) {
    const th = A.tileHeight, col = opt.color || '#4a2e16', H = (opt.h || 2.6) * th;
    const b = box(c, A, cx, cy, w, d, 0, H, shade(col, 1.15), shade(col, 0.9), shade(col, 0.7));
    for (let r = 0; r < rows; r++) {
        const z = H * (r + 0.15) / rows;
        const a = b.P(b.x0, b.y1, z), e = b.P(b.x1, b.y1, z);
        c.strokeStyle = shade(col, 0.6); c.lineWidth = 2; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(e.x, e.y); c.stroke();
        if (opt.fill) opt.fill(r, b, z, H / rows);
    }
    return b;
}

/* ── 작은 물건 ── */
function paper(c, x, y, rot = 0, w = 16, h = 11, lines = 3, col = '#f2e8d0') {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w, h);
    c.strokeStyle = 'rgba(60,40,20,0.55)'; c.lineWidth = 0.7;
    for (let i = 0; i < lines; i++) { c.beginPath(); c.moveTo(-w / 2 + 2, -h / 2 + 3 + i * (h - 4) / lines); c.lineTo(w / 2 - 3, -h / 2 + 3 + i * (h - 4) / lines); c.stroke(); }
    c.restore();
}
function book(c, x, y, w = 22, col = '#f2e8d0') {   // 펼친 책
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x - w, y + 2); c.quadraticCurveTo(x - w / 2, y - 6, x, y - 2); c.quadraticCurveTo(x + w / 2, y - 6, x + w, y + 2);
    c.lineTo(x + w - 2, y + 9); c.quadraticCurveTo(x + w / 2, y + 4, x, y + 8); c.quadraticCurveTo(x - w / 2, y + 4, x - w + 2, y + 9); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,40,20,0.5)'; c.lineWidth = 0.7;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - w + 4, y + 1 + i * 2.4); c.lineTo(x - 3, y + i * 2.4); c.moveTo(x + 3, y + i * 2.4); c.lineTo(x + w - 4, y + 1 + i * 2.4); c.stroke(); }
}
function candle(c, x, y, h = 10, now = 0) {
    c.fillStyle = '#f2ead8'; c.fillRect(x - 2, y - h, 4, h);
    const f = 1 + Math.sin(now * 0.02 + x) * 0.15;
    c.fillStyle = 'rgba(255,190,80,0.35)'; c.beginPath(); c.arc(x, y - h - 4, 7 * f, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffcf5a'; c.beginPath(); c.ellipse(x, y - h - 3, 2, 3.6 * f, 0, 0, Math.PI * 2); c.fill();
}
function flask(c, x, y, r, liquid, level = 0.6) {   // 둥근 플라스크
    c.fillStyle = 'rgba(210,235,245,0.35)'; c.beginPath(); c.arc(x, y - r, r, 0, Math.PI * 2); c.fill();
    c.save(); c.beginPath(); c.arc(x, y - r, r, 0, Math.PI * 2); c.clip();
    c.fillStyle = liquid; c.fillRect(x - r, y - r * 2 * level, r * 2, r * 2 * level); c.restore();
    c.fillStyle = 'rgba(210,235,245,0.45)'; c.fillRect(x - r * 0.25, y - r * 2 - r * 0.9, r * 0.5, r);
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y - r, r, 0, Math.PI * 2); c.stroke();
}
function gear(c, x, y, r, teeth, rot, color, sy = 1) {
    c.save(); c.translate(x, y); c.scale(1, sy); c.rotate(rot);
    c.fillStyle = color; c.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
        const a = i / (teeth * 2) * Math.PI * 2, a2 = (i + 1) / (teeth * 2) * Math.PI * 2, rr2 = i % 2 ? r : r * 1.2;
        c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); c.lineTo(Math.cos(a2) * rr2, Math.sin(a2) * rr2);
    }
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.arc(0, 0, r * 0.32, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, r * 0.7, 0, Math.PI * 2); c.stroke();
    c.restore();
}
function clockFace(c, x, y, r, hh, mm, opt = {}) {
    c.fillStyle = opt.face || '#f4ead2'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = opt.rim || '#b8902a'; c.lineWidth = Math.max(1.5, r * 0.12); c.stroke();
    c.fillStyle = '#3a2418';
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(x + Math.sin(a) * r * 0.8 - 0.8, y - Math.cos(a) * r * 0.8 - 0.8, 1.6, 1.6); }
    const hand = (ang, len, w) => { c.strokeStyle = '#2a1a10'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ang) * len, y - Math.cos(ang) * len); c.stroke(); };
    hand(((hh % 12) + mm / 60) / 12 * Math.PI * 2, r * 0.5, 2); hand(mm / 60 * Math.PI * 2, r * 0.75, 1.3);
}
function decal(c, A, x, y, rw, rh, color, rot = 0) {
    const q = P(A, x, y); c.fillStyle = color; c.beginPath(); c.ellipse(q.x, q.y, rw * A.tileWidth, rh * A.tileHeight, rot, 0, Math.PI * 2); c.fill(); return q;
}
function text(c, s, x, y, size, color, font = 'serif', weight = 700) {
    c.font = `${weight} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y); c.textBaseline = 'alphabetic';
}
function board(c, w, H, y0, y1, frame = '#6a4a2a', fill = '#2a3a2a') {   // 벽 칠판·게시판 (wall() 안에서)
    c.fillStyle = frame; c.fillRect(w * 0.08, -H * y1 - 4, w * 1.84, H * (y1 - y0) + 8);
    c.fillStyle = fill; c.fillRect(w * 0.14, -H * y1, w * 1.72, H * (y1 - y0));
}

window.Props = { P, poly, shade, box, cyl, wall, rrect, table, stool, lectern, pedestal, crate, shelf, paper, book, candle, flask, gear, clockFace, decal, text, board };
})();
