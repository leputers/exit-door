/* ============================================================
   정답 해시 / 단서 복호화 (HELL · CHAOS · NORMAL)
   - 정답 확인: WebCrypto PBKDF2 (느린 해시) — https 또는 file:// 크롬에서 동작
   - 쪽지 키스트림: 순수 JS SHA-256
   - tools/build_hell.py 와 반드시 같은 규칙을 써야 함
   ============================================================ */
(function () {
'use strict';

// 상수는 소수의 제곱근/세제곱근 소수부로 계산 (표준 SHA-256 정의)
const K = [], H0 = [];
(function () {
    const primes = []; let n = 2;
    while (primes.length < 64) { if (primes.every(p => n % p)) primes.push(n); n++; }
    const frac = x => ((x - Math.floor(x)) * 0x100000000) >>> 0;
    primes.forEach((p, i) => { K[i] = frac(Math.cbrt(p)); if (i < 8) H0[i] = frac(Math.sqrt(p)); });
})();

function sha256(bytes) {
    const l = bytes.length, bitLen = l * 8;
    const total = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(total);
    m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer);
    dv.setUint32(total - 4, bitLen >>> 0);
    dv.setUint32(total - 8, Math.floor(bitLen / 0x100000000));
    const h = H0.slice(), w = new Uint32Array(64);
    const rotr = (x, r) => (x >>> r) | (x << (32 - r));
    for (let off = 0; off < total; off += 64) {
        for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
        for (let i = 16; i < 64; i++) {
            const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
            const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
            w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
        }
        let [a, b, c, d, e, f, g, hh] = h;
        for (let i = 0; i < 64; i++) {
            const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
            const ch = (e & f) ^ (~e & g);
            const t1 = (hh + S1 + ch + K[i] + w[i]) >>> 0;
            const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
            const mj = (a & b) ^ (a & c) ^ (b & c);
            const t2 = (S0 + mj) >>> 0;
            hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
        }
        h[0] = (h[0] + a) >>> 0; h[1] = (h[1] + b) >>> 0; h[2] = (h[2] + c) >>> 0; h[3] = (h[3] + d) >>> 0;
        h[4] = (h[4] + e) >>> 0; h[5] = (h[5] + f) >>> 0; h[6] = (h[6] + g) >>> 0; h[7] = (h[7] + hh) >>> 0;
    }
    const out = new Uint8Array(32);
    const ov = new DataView(out.buffer);
    h.forEach((v, i) => ov.setUint32(i * 4, v));
    return out;
}

const enc = new TextEncoder(), dec = new TextDecoder();
const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');

// 입력 정규화: NFC, 앞뒤 공백 제거, 대문자, 모든 공백 제거
function normalize(s) { return s.normalize('NFC').trim().toUpperCase().replace(/\s+/g, ''); }

/* 느린 해시: PBKDF2-SHA256 100만 회 (브라우저 내장 WebCrypto 사용)
   → 정답 하나 확인에 PC 약 0.3초, 휴대폰 약 1초. 대입 공격을 그만큼 느리게 만든다.
   앞 32바이트 = 정답 확인용 해시, 뒤 32바이트 = 쪽지 암호 키 */
const ITER = 1000000;
const cache = new Map();
async function derive(key, norm) {
    const id = key + '\u0000' + norm;
    if (cache.has(id)) return cache.get(id);
    if (!(window.crypto && crypto.subtle)) throw new Error('no-webcrypto');
    const base = await crypto.subtle.importKey('raw', enc.encode(norm), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt: enc.encode(`bori:${key}`), iterations: ITER, hash: 'SHA-256' }, base, 512));
    const out = { h: hex(bits.slice(0, 32)), k: bits.slice(32) };
    cache.set(id, out);
    return out;
}

async function answerHash(key, norm) { return (await derive(key, norm)).h; }

async function decryptClue(key, norm, b64) {
    const k = (await derive(key, norm)).k;
    const data = Uint8Array.from(atob(b64), ch => ch.charCodeAt(0));
    const out = new Uint8Array(data.length);
    for (let i = 0, blk = 0; i < data.length; blk++) {
        const ctr = new Uint8Array(36); ctr.set(k);
        new DataView(ctr.buffer).setUint32(32, blk);
        const ks = sha256(ctr);
        for (let j = 0; j < 32 && i < data.length; j++, i++) out[i] = data[i] ^ ks[j];
    }
    return dec.decode(out);
}

window.BoriCrypto = { sha256, hex, normalize, derive, answerHash, decryptClue, ITER };
})();
