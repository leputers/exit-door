# 보리 방탈출 — 작업 인수인계 문서

> 이 문서만 읽고 새 세션에서 바로 이어서 작업할 수 있도록 정리한 문서입니다.
> 작성 시점: 2026-11-25 (마지막 개발 작업은 2026-10-15에 완료)

---

## 0. 새 세션에서 가장 먼저 할 일

1. **사용자에게 압축 파일 두 개를 첨부받는다.** 이전 세션의 작업 폴더는 남아 있지 않다.
   - `escape-room.zip`: 배포용 사이트 전체이며 Netlify에 그대로 올리는 폴더다.
   - `hell-tools.zip`: 정답 원문과 빌드 도구다. **절대 배포하면 안 된다.**
2. 아래처럼 풀어서 작업 위치를 맞춘다. 문서 안의 경로는 이 위치를 기준으로 한다.
   ```bash
   mkdir -p /root/escape/site /root/escape/tools
   cd /root/escape/site && unzip -q <escape-room.zip>
   cd /root/escape/tools && unzip -q <hell-tools.zip>
   ```
3. **작업 규칙: 코드 수정은 사용자가 "시작해줘"라고 말한 뒤에만 시작한다.** 먼저 계획을 제안하고 승인을 기다린다.

---

## 1. 프로젝트 개요

- 브라우저용 아이소메트릭 방탈출 게임이다. HTML과 Canvas로 만들었고 외부 라이브러리는 쓰지 않는다. 주인공은 강아지 캐릭터 **보리**다.
- 처음에는 "옛날 저택: 봉인된 서재"라는 단일 HTML 게임이었고, 여러 방을 가진 게임으로 확장했다.
- **배포**: Netlify에 드래그 앤 드롭으로 올린다. 무료 플랜은 월 300크레딧이고 배포 한 번에 15크레딧이 든다.
  - 10월에 크레딧이 소진됐다. 11월 1일 이후 한 번에 모아서 배포하기로 했다.
  - 도메인이 바뀌면 localStorage 세이브가 사라진다. 그래서 Cloudflare Pages 같은 곳으로 옮기는 건 신중해야 한다.
- **로컬 테스트**: 압축을 푼 폴더의 `index.html`을 크롬에서 `file://`로 직접 열면 된다.
- 사용자는 대화를 한국어로 한다. 사용자가 원하는 진행 방식은 "제안 → 승인('시작해줘') → 구현 → 테스트 → zip과 스크린샷 전달"이다.

---

## 2. 게임 흐름

```
index.html (타이틀: 이어하기 / 새로 시작, 🔊 🏅 버튼)
  └ first/   봉인된 서재 (EASY 성격의 첫 방, 원래 게임)
      └ hall/  하얀 방 — 문 4개
          ├ EASY 문   : 7번 두드리면(HELL 클리어 후) 숨은 입구 → 'RAINBOW' 입력 → chaos/
          ├ NORMAL 문 : normal/  맨덜린 저택 추리극
          ├ HELL 문   : hell/    100문제
          └ 추억 문   : 닫혀 있음 ("우리들의 추억을 회상하는 중이에요…") — 보류
```

### HELL (100문제)
- `hell/` 회랑(허브)에서 9개 구역으로 갈 수 있다. 구역은 prison, alchemy, gears, archive, mirror, crypt, music, garden, stars다.
- 1~90번은 어떤 순서로 풀어도 된다. 91~100번은 `hell/vault` 봉인실에 있고 순서대로 풀어야 한다.
  - 91번은 1~90번에서 모은 쪽지를 조합해야 풀린다. 쪽지 중에는 가짜도 섞여 있다.
- 추리형 단서, 힌트 시스템, 수첩(N 키; 쪽지와 진행판 탭), 진행판이 있다.
- 100번까지 풀면 엔딩이 나오고 타이머가 멈춘다. 타이틀에 "🏆 HELL 클리어 · 기록 mm:ss"가 표시된다.
- 계단 출구로 하얀 방에 돌아갈 수 있다.

### CHAOS (이스터에그)
- 여는 조건은 HELL 클리어다. 하얀 방에서 EASY 문을 7번 두드리면 문틈이 열리고, `RAINBOW`를 입력하면 들어간다.
- 극한 난이도 10문제(c01~c10, 모놀리스와 문양)를 풀면 블랙홀 타임어택이 시작된다. 제한 시간은 10초(`LIMIT`)다.
  - 문제: "방 주인이 처음 세상의 빛을 본 날"
  - 정답: `0114`, `114`, `1월14일`. 공백과 대소문자는 무시한다.
  - 느린 해시를 계산하는 동안에는 타이머가 멈춘다.
- 성공하면 A, B, O 중 무작위 표식 하나를 준다(`MARKS`). 타이틀에 "🌈 표식 B" 식으로 나온다.
- 실패하면 CHAOS 방 진행만 초기화된다. HELL 기록은 유지된다.

### NORMAL (맨덜린 저택 추리극)
- 소설 『레베카』에서 이름을 따와 살짝 바꿨다: 단버스 부인, 마르타, 베니, 드 빈터 부인.
- NPC 대화(`drawNPC`), 단서 읽기, 보고서(범인·증거·장소 선택)로 진행한다. 맞히면 `reportSolved` 이벤트가 나간다.

---

## 3. 폴더 구조 (`/root/escape/site`)

```
index.html                 타이틀 (continue/new game, extras.js 로드)
common/
  css/ …                   공통 스타일
  js/engine.js             핵심 엔진 (아이소메트릭, 충돌, 상호작용, 모달, 저장)
  js/character.js          보리(drawCharacter, drawHero), NPC(drawNPC), 의상
  js/props.js              window.Props — 3D 소품 그리기 헬퍼
  js/crypto.js             WebCrypto PBKDF2 정답 검증 / 쪽지 복호화
  js/extras.js             사운드, 업적, HUD 버튼, 디버그 패널
first/   index.html room.js room.css
hall/    index.html room.js room.css   (props.js 포함)
normal/  index.html room.js …
chaos/   index.html room.js …
hell/    index.html room.js           (회랑 허브)
hell/<zone>/room.js                   9개 구역 (hellZoneRoom(zoneId, {look, deco}))
hell/vault/room.js                    봉인실 91~100 (석판, 제단)
hell/…  puzzles 데이터 (빌드 도구가 생성, 해시만 포함)
```

### 도구 (`/root/escape/tools`, 배포 금지)
| 파일 | 역할 |
|---|---|
| `hell_source.py` | HELL 100문제 원문과 정답 (`ZONES` dict: 구역 → 문제 리스트, `answers` 포함) |
| `chaos_source.py` | CHAOS 문제 원문과 정답 |
| `normal_source.py` | 추리극 정답 |
| `build_hell.py` | 위 원본으로 사이트용 퍼즐 데이터(해시와 암호화된 쪽지)를 생성한다. 실행에 약 2분 걸린다. 모든 정답에 대해 검증(check)도 한다. |
| `README.md` | 도구 사용법 |

> 문제나 정답을 고치는 흐름: `*_source.py`를 수정하고 `python3 build_hell.py`를 실행해서 사이트 데이터를 다시 만든다.
> 사이트에는 평문 정답을 절대 넣지 않는다.

---

## 4. 핵심 기술 메모

### 엔진 (`engine.js`)
- Canvas 아이소메트릭 그리드를 쓴다(`toScreen(gx, gy)`).
  - 정적 배경은 캐시한다(`bgKey`). 어둠 레이어와 조명 구멍(lights)이 있다.
  - 깊이 정렬은 `o.depth`가 있으면 그 값을, `size`가 있는 물체는 앞쪽 모서리를 쓴다.
  - 충돌과 근접 판정 모두 `rectDist`로 한다.
- 방 정의는 `window.ROOM = { id, path, root, group, title, spawn, introLine, introMood, theme, lights, drawDecor, drawFloorDecor, puzzles: [...], ending? }` 형태다.
- 오브젝트 `type`은 `puzzle`, `talk`, `read`, `exit`, `deco` 중 하나다.
  - 주요 옵션: `onInteract`, `hidden`, `solid`, `requires: [번호]`, `draw(c, p, A)`, `markH`/`markAt`(번호표 높이), `wallBadge`, `note`, `size: [w, d]`, `reach`
  - `draw`의 인자 `A`에는 `tileHeight`, `o`, `locked`, `solved`, `now` 등이 들어 있다.
- 저장은 localStorage 키 `boriEscape.v2` 하나에 한다.
  - `state.rooms.<id>.solved`, `state.hell.solved`, `state.cleared`, `state.chaos.{cleared, ...}`, `state.ach`, `state.achMeta`, `pendingSpawn`
- 방 이동은 exit 오브젝트의 `to`와 `spawn`으로 한다. `pendingSpawn`에 도착 좌표를 저장해 두는 방식이다.
- 정답 확인은 async로 한다. 해시 계산 중에는 "🔍 확인 중…"을 표시한다.
- 이벤트는 `emit(type, detail)`이 `window`에 `CustomEvent('bori')`를 보내는 방식이다.
  - 이벤트 종류: interact, open, promptOk, wrong, hint, solve(clue/story/fake), finish{ending}, leave, enter, fx, crack, tick{left}, attackOk{elapsed}, attackFail, reportSolved
- 외부 API는 `window.Escape`로 노출한다.
  - 필드: say, setMood, state, saveState, goTo, player, fx, emit, room, STORE, solveAll, prompt, updateProgress, closeModal, redraw, setLeaving, setSpawn, puzzles
- 엔진 맨 끝에서 `R.root + 'common/js/extras.js'`를 동적으로 로드한다.

### 보안 (정답 해시)
- PBKDF2-SHA256으로 해시한다.
  - 반복 1,000,000회, salt는 `bori:<key>`, 출력은 64바이트다.
  - 앞 32바이트는 정답 해시(hex)이고, 뒤 32바이트는 쪽지 복호화 키다. 쪽지는 SHA-256 키스트림과 XOR해서 암호화한다.
- 정답 정규화: NFC → trim → 대문자 변환 → 공백 제거
- 소스를 봐도 정답을 알 수 없고, AI나 무차별 대입으로 깨기도 느리다. 대신 정답 한 번 확인에 1~2초가 걸린다.

### 소품 (`props.js`, "A안" 스타일)
- `window.Props`가 제공하는 함수:
  - 기본 도형과 유틸: `P`(그리드 → 화면 좌표), `poly`, `shade`, `box`, `cyl`, `wall`, `rrect`
  - 가구: `table`, `stool`, `lectern`, `pedestal`, `crate`, `shelf`
  - 작은 물건: `paper`, `book`, `candle`, `flask`, `gear`, `clockFace`
  - 표시용: `decal`, `text`, `board`
- 이모지 아이콘을 모두 손으로 그린 3D 소품으로 바꿨다. 적용 범위는 HELL 전 구역, 봉인실, CHAOS, NORMAL, 서재, 하얀 방이다.
- 서재 소품:
  - 5시 15분에 멈춘 괘종시계(진자 포함)
  - 벽 책장 (C F J O ?)
  - 책상
  - 벽난로 (오른쪽 벽 gx 9.6)
  - 이젤 초상화
  - 그랜드 피아노
  - 회전하는 지구본
  - 기사 갑옷 (방패에 SILENT)
  - 금고
- 서재 출구 문은 왼쪽 벽 책장 옆에 있다(`DOOR_GC` = 5.1). 쇠사슬이 감겨 있다가 열린다.

### 부가 기능 (`extras.js`)
- **사운드**: WebAudio로 직접 합성한다. 첫 키 입력이나 클릭에서 오디오가 켜진다(브라우저 정책). 음소거 설정은 localStorage `boriSound`에 저장한다.
  - 효과음: step, blip, paper, wrong, solve, clue, story, hint, unlock, whoosh, knock, glitch, swirl, blackhole, crack, tick, fanfare, achieve, fail
  - 방별 배경음: 서재는 오르골, 하얀 방은 패드, NORMAL은 왈츠, CHAOS는 랜덤 블립, 봉인실은 드론, HELL은 드론과 종
- **업적 19개**: first, detective, sherlock, zone1, nohint, half, fakes, collector, hell, vault, speed, rainbow, spat, chaos, flash, knock(100번 두드림), memory, owl, all
  - 새로 달성하면 토스트 알림을 띄운다. 이미 달성한 기록은 첫 실행 때 알림 없이 인정한다. 숨은 업적은 "???"로 보인다.
- **보리 의상**: `boriCostume(state)`
  - 추리극 해결(`rooms.normal.solved`에 'report' 포함) → 탐정 배지
  - HELL 클리어 → 금색 모자
  - CHAOS 클리어 → 무지개 목도리(`RAINBOW7`)
- **HUD 버튼**: 방 안에서는 상단 바에 🔊과 🏅이 있고, 타이틀에서는 오른쪽 위에 고정되어 있다.
- **디버그 모드**: URL에 `?debug`를 붙인다. sessionStorage `boriDebug`에 유지되고, `?debug=off`로 끈다.
  - 패널 기능: 방 선택 후 이동, 이 방 전부 풀기, HELL 클리어 상태, 추리극 해결, CHAOS 열기, CHAOS 클리어, 업적 초기화, 저장 전부 초기화(두 번 눌러 확인), 끄기

---

## 5. 테스트 방법 (Playwright, 헤드리스 Chromium)

- 이전 세션의 테스트 스크립트(`/tmp/t10.py` 등)는 남아 있지 않다. 필요하면 아래 요령으로 다시 만든다.
- 공통 요령:
  - `O = 'file:///root/escape/site/'`
  - 페이지 에러는 `pg.on('pageerror')`로 수집한다.
  - 순간이동: `Escape.player.gx = …; Escape.player.gy = …`
  - `e` 키로 상호작용하고, `#puzzle-input`에 정답을 넣은 뒤 Enter를 누른다.
  - **고정 대기 대신 해시 완료를 기다린다**:
    `wait_for_function("!document.querySelector('#modal-feedback').innerText.includes('확인 중')")`
    느린 해시 때문에 1.3초 고정 대기로는 실패한다.
  - 정답은 `tools/hell_source.py`의 `ZONES`에서 가져온다. 100번 정답은 `'루시엔은 빛을 남겼다.'`다.
- 확인했던 시나리오:
  - **HELL**: 9개 구역 1~90번 → 92번이 잠겨 있는지 확인 → 91번 가짜 답(4690)이 오답 처리되는지 확인 → 91~100번 → 엔딩 모달(`#victory-modal.active`)과 타이머 정지 확인 → `#ending-close` 클릭 → 타이틀의 `#continue-info` 확인. 전체 약 6분 걸린다.
  - **CHAOS**: HELL 클리어 전에는 7번 두드려도 안 열리는지 확인 → 클리어 후 문틈 → 'rainbo'는 오답, 'Rainbow'는 입장 → 10문제 → 블랙홀(`#bh-q`, `#bh-input`) 실패 시 CHAOS만 초기화되는지 확인 → 성공 시 표식이 나오는지 확인
  - **NORMAL**: 틀린 장소, 범인과 증거는 맞지만 장소가 틀린 경우, 정답 → 엔딩
  - **부가 기능**: 타이틀 HUD, 디버그 패널, AudioContext가 running 상태인지, 업적 획득, 의상 표시
- 2026-10-15 마지막 회귀 테스트에서 위 시나리오가 모두 통과했고 에러는 0건이었다.
- 서버 없이 `file://`로 동작한다. 스크린샷으로 시각 확인을 꼭 한다.

---

## 6. 지금까지 겪은 버그와 주의점

- 어떤 소품이든 arc 반지름이 음수가 되면 안 된다. CHAOS c09 문양에서 실제로 문제가 됐다.
- `drawObject` 안에서 변수 선언 순서에 주의한다(`locked`를 정의 전에 사용했던 버그).
- 바닥 데칼(진흙 발자국, 촛농 등)은 `size` 대신 `reach` 점 거리를 쓴다. 그렇지 않으면 옆 물체의 상호작용을 가로챈다.
- 번호표(`markH`)는 너무 높으면 떠 보인다. 소품 높이에 맞춘다.
- NORMAL 보고서는 async 판정 중에 선택값이 바뀔 수 있다. 판정할 때는 선택값을 복사해서 쓰고, 리셋 타이머는 정리한다.
- 정답 검증이 느리다(1~2초). UI와 테스트 모두 이를 고려해야 한다.
- 이전에 정답을 바로잡은 문제가 있다: 서재 67.5, 16, 월~수 거짓말쟁이 문제. 혜성 문제의 단서는 "75년"이다.

---

## 7. 남은 작업 / 아이디어

| 상태 | 항목 |
|---|---|
| ⏸ 보류 | **추억의 방**: 구성원 사진이 들어가는 방. 구성원 동의를 받은 뒤에 진행한다. 진행할 때는 사진을 강한 비밀번호로 암호화하는 방안을 쓴다. 지금은 하얀 방의 "추억" 문이 닫힌 상태이고 업적 `memory`가 연결되어 있다. |
| 📝 선택 | 하얀 방 제목이 아직 "세 갈래 문"이다. 문이 4개라서 이름을 바꿀지 사용자에게 물어볼 것. |
| 🚀 배포 | 크레딧이 남아 있으면 `site` 폴더 전체를 Netlify에 한 번에 드래그 앤 드롭한다. `tools`는 절대 포함하지 않는다. |

### 패키징 명령 (작업 후 전달할 때)
```bash
cd /root/escape && rm -f escape-room.zip hell-tools.zip
(cd site && zip -qr ../escape-room.zip . -x '*.py')
zip -qj hell-tools.zip tools/*.py tools/README.md
```
그다음 zip 두 개와 바뀐 화면 스크린샷을 사용자에게 보낸다.

---

## 8. 새 세션에 붙여 넣을 시작 문장 (예시)

> 첨부한 `escape-room.zip`(사이트)과 `hell-tools.zip`(도구)을 `/root/escape/site`, `/root/escape/tools`에 풀고, `보리방탈출_인수인계.md`를 읽은 다음 이어서 작업해줘. 코드 수정은 내가 "시작해줘"라고 할 때 시작하고, 그 전에는 계획만 제안해줘.
