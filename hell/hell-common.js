/* HELL 공통 데이터 — 구역 목록 (수첩의 진행 현황판, 허브의 문 배치에 사용) */
window.HELL_ZONES = [
    { id: 'prison',  name: '1 감옥',     from: 1,  to: 10,  open: true },
    { id: 'alchemy', name: '2 연금술실', from: 11, to: 20,  open: true },
    { id: 'gears',   name: '3 기계실',   from: 21, to: 30,  open: true },
    { id: 'archive', name: '4 보관소',   from: 31, to: 40,  open: true },
    { id: 'mirror',  name: '5 거울방',   from: 41, to: 50,  open: true },
    { id: 'crypt',   name: '6 납골당',   from: 51, to: 60,  open: true },
    { id: 'music',   name: '7 음악실',   from: 61, to: 70,  open: true },
    { id: 'garden',  name: '8 폐정원',   from: 71, to: 80,  open: true },
    { id: 'stars',   name: '9 천문대',   from: 81, to: 90,  open: true },
    { id: 'vault',   name: '봉인실',     from: 91, to: 100, open: true, serial: true },
];

/* ============================================================
   구역 방 공통 틀 — 각 구역 room.js 는 테마와 장식만 넘기면 된다
   · 문제 10개를 같은 배치(POS)로 놓음
   · 왼쪽 벽 가운데 철문 = 회랑으로 돌아가는 출구
   ============================================================ */
window.HELL_HUB_SLOTS = [2.4, 4.4, 6.4, 8.4, 10.4];

// 회랑에서 이 구역 문 바로 앞 위치 (돌아갈 때 도착 지점)
window.hellHubSpawn = function (zoneId) {
    const i = window.HELL_ZONES.findIndex(z => z.id === zoneId);
    const gc = window.HELL_HUB_SLOTS[i % 5];
    return i < 5 ? { gx: gc, gy: 2.0, faceBack: false } : { gx: 2.0, gy: gc, faceBack: false };
};

window.hellZoneRoom = function (zoneId, opt) {
    const POS = [[2.2, 1.8], [5, 1.4], [8.5, 1.4], [10.3, 4], [10.3, 7.5],
                 [8.5, 10.3], [5, 10.3], [2.2, 9.6], [6.8, 6], [3.6, 4.2]];
    const z = window.HELL_ZONES.find(x => x.id === zoneId);
    const P = window.HELL_PUZZLES.map(p => {
        const key = p.no || p.id;
        const [gx, gy] = (opt.pos && opt.pos[key]) || (p.no ? POS[p.no - z.from] : [7.4, 3.6]);
        return { ...p, gx, gy, ...((opt.look && opt.look[key]) || {}) };   // look: 직접 그린 모형(위치·크기·draw)
    });
    const userDecor = opt.drawDecor;
    return {
        id: `hell-${zoneId}`, path: `hell/${zoneId}`, root: '../../', group: 'hell',
        title: opt.title,
        spawn: { gx: 6, gy: 8.5, faceBack: true },
        introLine: opt.introLine, introMood: opt.introMood || 'normal',
        completeLine: `${z.name.replace(/^\d+\s/, '')}의 문제를 전부 풀었어! 회랑으로 돌아가자.`,
        theme: opt.theme, lights: opt.lights || [],
        drawDecor(ctx, g) {
            if (userDecor) userDecor(ctx, g);
            g.door({ wall: 'left', gc: 6, half: 0.8, bars: true, label: '회랑', ink: '#9a1e1e',
                     panel: opt.doorPanel || '#4a4a52', panelDark: '#2a2a30', frame: opt.doorFrame || '#2a2a2e' });
        },
        drawFloorDecor: opt.drawFloorDecor,
        puzzles: [
            ...P,
            ...(opt.deco || []).map(d => ({ type: 'deco', ...d })),
            { id: 'exit-hub', type: 'exit', hidden: true, solid: false, icon: '🚪', name: '회랑', verb: '으로 돌아가기',
              gx: 1.0, gy: 6, to: 'hell', spawn: window.hellHubSpawn(zoneId), say: '회랑으로 돌아가자.' },
        ],
    };
};
