/* 자동 생성 파일 (tools/build_hell.py) — 직접 수정하지 말 것 */
window.HELL_PUZZLES = [
 {
  "id": "h001",
  "key": "h001",
  "no": 1,
  "name": "수감자의 벽 낙서",
  "icon": "✏️",
  "line": "벽에 숫자가 빼곡하게 긁혀 있어.",
  "desc": "벽에 손톱으로 긁은 숫자들이 이어져 있다.\n\n2, 3, 5, 9, 17, 33, ?\n\n마지막 숫자는 무엇일까?",
  "hints": [
   "앞 숫자와의 차이를 적어 봐.",
   "차이가 1, 2, 4, 8, 16… 두 배씩 늘어나!"
  ],
  "hashes": [
   {
    "h": "3992a3a575efbcf96cbf2c1ba3a0e7ba565b9e45cba42c31c308d17d2701d45c"
   }
  ]
 },
 {
  "id": "h002",
  "key": "h002",
  "no": 2,
  "name": "간수의 열쇠꾸러미",
  "icon": "🗝️",
  "line": "열쇠가 일곱 개… 어느 게 어느 방 거지?",
  "desc": "꾸러미에 열쇠 7개가 달려 있다. 감방도 7개, 열쇠 하나가 감방 하나를 연다.\n어떤 열쇠가 어느 방 것인지는 모른다.\n\n모든 감방의 열쇠를 알아내려면, 최악의 경우 몇 번 꽂아 봐야 할까?\n(한 번 맞은 열쇠는 다시 쓰지 않는다. 마지막 하나 남은 열쇠는 꽂아 보지 않아도 안다.)",
  "hints": [
   "첫 감방엔 열쇠 7개 중 최대 6번 실패할 수 있어. 다음 감방은?",
   "6 + 5 + 4 + 3 + 2 + 1"
  ],
  "hashes": [
   {
    "h": "8a229015548251c3e453a0c60f0905ed5e938bd941576dea4173b27bb506b62f",
    "c": "QWLMk5unwwHtnbi1BX+ufwvdoj4AmmJtHyKNCWpB33QaEV5KhFOyzg2bDmasbYjl3huE/27AYmGI8Y4kAawEkZ9hfxAbOA+jNEo7j4XlLU54jjuQ0GHjnwY3EPdRs5wS4A=="
   },
   {
    "h": "bfd3a7dfbe3a53bb692ca280f8c1dd4ff8a63e1838e131921202ac47fc902b97",
    "c": "IiuaV2LrRI1PpU2FbctMdFUoMRUDLsIyICbwavTJLxcxfvI2DzyUHdqYEvdjf5UpYqYES9Hng8yALNVcKmZr/f6Bn1HOga+VwU94bow3KffSf4WIOpA57aS41Ng6xjKHjg=="
   }
  ]
 },
 {
  "id": "h003",
  "key": "h003",
  "no": 3,
  "name": "웅덩이 속 시계탑",
  "icon": "🕰️",
  "line": "창살 너머 시계탑이 물웅덩이에 비쳐.",
  "desc": "창살 너머 시계탑은 직접 보이지 않고, 바닥의 물웅덩이에 비친 모습만 보인다.\n웅덩이 속 시계는 2시 25분을 가리킨다. (좌우가 뒤집혀 보인다)\n\n실제 시각은? (예: 3:05)",
  "hints": [
   "좌우로 뒤집힌 시계는 12시에서 보이는 시각을 빼면 돼."
  ],
  "hashes": [
   {
    "h": "5581eacbb96b0db6a0496e9ee0c6289db237ff8b33001061293db2bac215f498"
   },
   {
    "h": "775306ec9a06544f62ab5671a6c66635326d11b5ac38ae3bdc4bb783cf877c99"
   },
   {
    "h": "4cf1f971daf3df59de7fd1709b6c9b56a20fe5b176751d2907e827dc2e4ca2b4"
   },
   {
    "h": "72e5c45f41e8e0ac43926de5f88a39006e11bb8abddb2f19b22b90af5d2aa442"
   }
  ]
 },
 {
  "id": "h004",
  "key": "h004",
  "no": 4,
  "name": "죄수 명부",
  "icon": "📋",
  "line": "명부 맨 아래에 L이라는 이름이 있어.",
  "desc": "명부 마지막 장: \"A — 11번 감방 / B — 18번 감방 / L — 25번 감방\"\n\n세 사람 중 딱 한 명이 탈옥을 계획했다. 계획한 사람만 거짓말을 한다.\nA: \"L이 계획했다.\"\nB: \"A는 거짓말을 하고 있다.\"\nL: \"B는 진실을 말하고 있다.\"\n\n탈옥을 계획한 사람은? (A, B, L 중 하나)",
  "hints": [
   "한 명씩 \"이 사람이 범인\"이라고 가정하고 말이 다 맞는지 확인해 봐."
  ],
  "hashes": [
   {
    "h": "b9124d1c3f70b0ecd639d637689a8f52406afb48e08afe4c20e2c9928fe1616d"
   }
  ]
 },
 {
  "id": "h005",
  "key": "h005",
  "no": 5,
  "name": "녹슨 자물쇠",
  "icon": "🔒",
  "line": "세 자리 다이얼 자물쇠야. 옆에 메모가 있네.",
  "desc": "세 자리 숫자 자물쇠. 숫자는 서로 다르다.\n\n682 → 하나는 맞고, 자리도 맞다\n614 → 하나는 맞지만, 자리가 틀리다\n206 → 둘이 맞지만, 둘 다 자리가 틀리다\n738 → 아무것도 맞지 않는다\n780 → 하나는 맞지만, 자리가 틀리다\n\n비밀번호는?",
  "hints": [
   "738에서 7, 3, 8은 전부 아니야. 지우고 시작하자.",
   "206에서 둘이 맞는데 자리가 다 틀렸어. 0과 2, 0과 6, 2와 6 중 어느 쌍일까?"
  ],
  "hashes": [
   {
    "h": "97f7f6866d92b89510805c7d492dbe2880eb8b134cd1c18601d4314e85f733e4"
   }
  ]
 },
 {
  "id": "h006",
  "key": "h006",
  "no": 6,
  "name": "식판의 낙서",
  "icon": "🍞",
  "line": "식판 뒷면에 계산이 적혀 있어.",
  "desc": "죄수 5명이 빵 5개를 먹는 데 5분이 걸린다.\n\n죄수 100명이 빵 100개를 먹는 데는 몇 분이 걸릴까?",
  "hints": [
   "한 사람이 빵 하나를 먹는 데 몇 분 걸릴까?"
  ],
  "hashes": [
   {
    "h": "a82a810f55d01647c57f2303c2502789c4b85b40d7776104a1d4f41f7d05ea87"
   },
   {
    "h": "87a930b78f8a899eaa4b0df1f0aa5eb3508ec35338044c271bfd23075cf63e49"
   }
  ]
 },
 {
  "id": "h007",
  "key": "h007",
  "no": 7,
  "name": "끊어진 사슬",
  "icon": "🔗",
  "line": "짧은 사슬 조각이 잔뜩 있어.",
  "desc": "고리 3개짜리 사슬 조각이 10개 있다.\n이걸 전부 이어 한 줄의 긴 사슬(양 끝은 열린 채)로 만들고 싶다.\n고리 하나를 끊었다가 다시 붙이는 데 1분이 걸린다.\n\n최소 몇 분이 걸릴까?",
  "hints": [
   "조각 하나를 통째로 풀면 고리 3개가 생기고, 조각 수도 하나 줄어.",
   "두 조각을 통째로 풀고, 하나만 더 끊으면…"
  ],
  "hashes": [
   {
    "h": "469ada7dbf7f1c87710af55d2b804152f599ebf17c752a8439dab50d87eba6b4",
    "c": "b1NVpFcH79JnU2LlZTCaeGZClkb+erQ5hB/0hBJpIgqXCgquxVFTlDJ++UGlVR5rF7F2tA7XIVUqxiIYwYM8w047AHmGi48bSxLMdSWBGwo8UsT3LHHvkQ=="
   },
   {
    "h": "83606908aba8efd75efc5de56860e8d2ad7c50ee8428aa2d24abd33d36fb213f",
    "c": "qpwkPUxzj6593inb2S/3kTAtoE4RcBPFfWhvoxPtCnihT11yjiuEijJC6z14ExXcf04y9ztrg/NyO5Eo2aCfMnFc7g88Q5S0zj5U+O6QglDbsIJDsPLalA=="
   }
  ]
 },
 {
  "id": "h008",
  "key": "h008",
  "no": 8,
  "name": "감방 배치도",
  "icon": "🗺️",
  "line": "감방이 바둑판처럼 배치돼 있어.",
  "desc": "감방 1~25번이 5×5로 배치되어 있다.\n첫 줄이 1~5번, 둘째 줄이 6~10번… 마지막 줄이 21~25번.\n\n두 대각선 위에 있는 감방 번호를 모두 더하면? (가운데 감방은 한 번만 센다)",
  "hints": [
   "두 대각선의 합은 각각 65야. 가운데 13은 두 번 세면 안 돼."
  ],
  "hashes": [
   {
    "h": "28b33067d47e4edce1470139018b6cbe127f32392787c9b70d36026ebd92fa25"
   }
  ]
 },
 {
  "id": "h009",
  "key": "h009",
  "no": 9,
  "name": "간수의 암호 쪽지",
  "icon": "✉️",
  "line": "간수는 늘 \"세 걸음 뒤로\"라고 중얼거렸대.",
  "desc": "간수 책상 서랍에서 나온 쪽지:\n\nQHYHU JLYH XS\n\n간수의 입버릇은 \"모든 건 세 걸음 뒤로.\"\n쪽지의 원래 문장은? (영어, 띄어쓰기 무시)",
  "hints": [
   "알파벳을 세 칸씩 앞으로 당겨 봐. Q → N"
  ],
  "hashes": [
   {
    "h": "5991c817e54e77a077cbad3b772b1481b8e10ce546dd965b5fa3e8b23ab5ce7e"
   }
  ]
 },
 {
  "id": "h010",
  "key": "h010",
  "no": 10,
  "name": "탈옥 터널",
  "icon": "⛏️",
  "line": "누군가 파다 만 터널이야…",
  "desc": "바깥까지 30m 터널을 파야 한다.\n낮에는 3m를 파지만, 밤마다 흙이 2m씩 무너져 내린다.\n\n며칠째 낮에 탈출할 수 있을까?",
  "hints": [
   "마지막 날 낮에는 무너지기 전에 탈출해.",
   "27일 동안 하루 1m씩 → 27m, 28일째 낮에 3m"
  ],
  "hashes": [
   {
    "h": "47d728b899c45f6e2eb2c7e0fabd31bc8184143e5830009b8b8050203955e4b0"
   },
   {
    "h": "ee29f0c3744becf4cb142bd6dc7ea57fecf91dcbb8360f53880b3fc62687ac59"
   },
   {
    "h": "da02421077c0911883c8b123f6ad0308f459e778471ecc253c14812679e5f835"
   }
  ]
 }
];
