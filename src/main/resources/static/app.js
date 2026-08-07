const $ = (selector) => document.querySelector(selector)

// 브라우저의 기본 드래그 미리보기(이미지/링크가 복사되는 듯한 잔상)는 막고,
// 정렬 기능처럼 명시적으로 draggable=true인 요소만 드래그를 허용합니다.
document.addEventListener('dragstart', (event) => {
  const target = event.target
  if (!(target instanceof Element) || !target.closest('[draggable="true"]')) {
    event.preventDefault()
  }
}, { capture: true })

const types = ['EDUCATION', 'CAREER', 'TRAINING', 'CERTIFICATE', 'LANGUAGE']
const defaults = ['학력', '경력', '연수 이력', '자격증', '어학']
const defaultIconKeys = ['weapon', 'hat', 'top', 'bottom', 'shield']
const customIconKeys = ['shoes', 'gloves', 'cape', 'ring', 'badge']
const equipmentIcons = [
  { key: 'weapon', label: '무기', color: '#74b9ff', accent: '#fff7c8', svg: '<path d="M45 14 58 27 28 57l-13 4 4-13 30-30Z"/><path d="M36 25 47 36"/><path d="M23 53 13 63"/>' },
  { key: 'hat', label: '모자', color: '#8e5a6c', accent: '#ffd66e', svg: '<path d="M16 43c5-13 14-20 28-20s23 7 28 20H16Z"/><path d="M25 43h38v9H25Z"/><path d="M38 21c0-8 12-8 12 0"/>' },
  { key: 'top', label: '상의', color: '#67d96f', accent: '#c5ff8f', svg: '<path d="M25 20 38 14h16l13 6 7 16-11 5-4-8v31H33V33l-4 8-11-5 7-16Z"/><path d="M38 14c2 7 14 7 16 0"/>' },
  { key: 'bottom', label: '하의', color: '#ffb35c', accent: '#fff1c4', svg: '<path d="M29 16h30l-2 49H44l-1-29-9 29H21l8-49Z"/><path d="M37 17 43 36"/>' },
  { key: 'shield', label: '방패', color: '#7250b8', accent: '#cdbdff', svg: '<path d="M40 12 63 21v17c0 14-9 24-23 31-14-7-23-17-23-31V21l23-9Z"/><path d="M40 19v41"/><path d="M25 30h30"/>' },
  { key: 'shoes', label: '신발', color: '#4f8df7', accent: '#d7e6ff', svg: '<path d="M14 49c11 0 16-8 19-20h11v18h15c7 0 11 4 11 10v3H15l-1-11Z"/><path d="M44 36h12"/>' },
  { key: 'gloves', label: '장갑', color: '#ff8f61', accent: '#ffe0d2', svg: '<path d="M31 58c-8 0-15-6-15-15V27c0-4 6-4 6 0v12-20c0-5 7-5 7 0v18-22c0-5 7-5 7 0v22-18c0-5 7-5 7 0v22l4-9c2-5 9-2 7 3l-7 17c-3 7-8 10-16 10Z"/>' },
  { key: 'cape', label: '망토', color: '#9b72e7', accent: '#eadfff', svg: '<path d="M29 16h22l12 50c-10-5-18-5-23 0-5-5-13-5-23 0l12-50Z"/><path d="M29 16c4 5 18 5 22 0"/>' },
  { key: 'ring', label: '반지', color: '#f4be3f', accent: '#fff4c7', svg: '<circle cx="40" cy="44" r="18"/><path d="M30 23h20l7 10H23l7-10Z"/><path d="M36 23l4-8 4 8"/>' },
  { key: 'badge', label: '배지', color: '#45c0c8', accent: '#d5fbff', svg: '<path d="M40 12 48 27l17 3-12 12 3 17-16-8-16 8 3-17-12-12 17-3 8-15Z"/>' },
  { key: 'book', label: '책', color: '#5f8ee8', accent: '#dfe9ff', svg: '<path d="M18 18h22c6 0 10 4 10 10v35H28c-6 0-10-4-10-10V18Z"/><path d="M50 28c0-6 4-10 10-10h2v45H50"/><path d="M28 30h12M28 40h12"/>' },
  { key: 'gem', label: '보석', color: '#5bc6ff', accent: '#e3f7ff', svg: '<path d="M25 16h30l13 18-28 34-28-34 13-18Z"/><path d="M25 16 40 68 55 16M12 34h56"/>' },
  { key: 'laptop', label: '노트북', color: '#606b80', accent: '#d9f4ff', svg: '<path d="M20 20h40v28H20Z"/><path d="M12 58h56l-7-10H19l-7 10Z"/><path d="M33 58h14"/>' },
  { key: 'trophy', label: '트로피', color: '#f7c948', accent: '#fff6bf', svg: '<path d="M28 16h24v12c0 12-5 21-12 21s-12-9-12-21V16Z"/><path d="M28 24H15c0 10 5 16 14 18M52 24h13c0 10-5 16-14 18"/><path d="M40 49v12M28 64h24"/>' },
  { key: 'rocket', label: '로켓', color: '#ff6f61', accent: '#ffe1dd', svg: '<path d="M43 12c12 8 16 23 9 36L35 65 21 51l17-17c-2-8 0-16 5-22Z"/><path d="M27 46l-12 5 5-12"/><circle cx="48" cy="30" r="6"/>' },
  { key: 'brush', label: '브러시', color: '#b76ee8', accent: '#f0d8ff', svg: '<path d="M48 14 62 28 34 56 20 42 48 14Z"/><path d="M31 53c-2 10-10 13-18 11 5-4 4-9 8-13 3-3 7-3 10 2Z"/>' },
  { key: 'key', label: '열쇠', color: '#ffcf5a', accent: '#fff3c2', svg: '<circle cx="29" cy="40" r="12"/><path d="M41 40h27M57 40v9M65 40v7"/><circle cx="29" cy="40" r="4"/>' },
  { key: 'medal', label: '메달', color: '#f28c45', accent: '#ffe0bd', svg: '<path d="M28 13h24l-7 22H35L28 13Z"/><circle cx="40" cy="49" r="16"/><path d="M40 41 43 48l7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-7Z"/>' },
  { key: 'crown', label: '왕관', color: '#f7c948', accent: '#fff4a8', svg: '<path d="M15 27 29 40l11-23 11 23 14-13-5 34H20l-5-34Z"/><path d="M22 54h36"/>' },
  { key: 'compass', label: '나침반', color: '#4da7d8', accent: '#e0f6ff', svg: '<circle cx="40" cy="40" r="27"/><path d="m50 26-7 17-17 7 7-17 17-7Z"/><circle cx="40" cy="40" r="3"/>' },
  { key: 'scroll', label: '두루마리', color: '#e7a96b', accent: '#fff1d6', svg: '<path d="M25 15h34c-6 3-6 10 0 13v36H25c6-4 6-11 0-14V15Z"/><path d="M25 15c-10 0-10 13 0 13M25 50c-10 0-10 14 0 14M34 34h17M34 43h14"/>' },
  { key: 'palette', label: '팔레트', color: '#ea7ca7', accent: '#ffe3ef', svg: '<path d="M40 14c-17 0-29 11-29 27 0 15 11 25 24 25 6 0 8-4 6-8-2-5 1-9 7-8h8c8 0 13-6 13-14 0-13-13-22-29-22Z"/><circle cx="27" cy="31" r="3"/><circle cx="40" cy="25" r="3"/><circle cx="53" cy="31" r="3"/>' },
  { key: 'camera', label: '카메라', color: '#65758b', accent: '#e7f2ff', svg: '<path d="M14 28h14l5-8h16l5 8h12v35H14V28Z"/><circle cx="40" cy="45" r="12"/><path d="M58 35h3"/>' },
  { key: 'microphone', label: '마이크', color: '#e76f88', accent: '#ffe2e8', svg: '<rect x="29" y="12" width="22" height="38" rx="11"/><path d="M20 39c0 13 8 21 20 21s20-8 20-21M40 60v9M29 69h22"/>' },
  { key: 'puzzle', label: '퍼즐', color: '#6fbb69', accent: '#e3ffdc', svg: '<path d="M15 18h18c-3 8 1 13 7 13s10-5 7-13h18v18c-8-3-13 1-13 7s5 10 13 7v17H15V50c8 3 13-1 13-7s-5-10-13-7V18Z"/>' },
  { key: 'heart', label: '하트', color: '#f15d75', accent: '#ffe0e6', svg: '<path d="M40 66 17 44C2 28 22 9 40 26 58 9 78 28 63 44L40 66Z"/>' },
  { key: 'lightning', label: '번개', color: '#f6c84c', accent: '#fff6bf', svg: '<path d="M43 10 17 45h20l-3 25 29-39H44l-1-21Z"/>' },
  { key: 'globe', label: '지구본', color: '#4ca8df', accent: '#dff5ff', svg: '<circle cx="40" cy="36" r="24"/><path d="M16 36h48M40 12c10 8 10 40 0 48M40 12c-10 8-10 40 0 48M40 60v9M28 69h24"/>' },
  { key: 'code', label: '코드', color: '#6858c9', accent: '#e7e2ff', svg: '<path d="m29 25-15 15 15 15M51 25l15 15-15 15M46 17 34 63"/>' },
  { key: 'flask', label: '플라스크', color: '#55c6b3', accent: '#ddfff8', svg: '<path d="M31 13h18M35 13v20L19 60c-3 5 1 8 7 8h28c6 0 10-3 7-8L45 33V13"/><path d="M25 53h30"/>' },
  { key: 'mountain', label: '산', color: '#6a9d66', accent: '#e4f7df', svg: '<path d="m10 63 21-37 9 14 8-13 22 36H10Z"/><path d="m24 39 7-13 7 11"/>' },
  { key: 'music', label: '음표', color: '#8f69d8', accent: '#eee4ff', svg: '<path d="M33 20v36c0 7-14 10-17 3-3-8 9-13 17-9M33 27l29-7v29c0 7-14 10-17 3-3-8 9-13 17-9V14L33 21"/>' },
  { key: 'leaf', label: '잎사귀', color: '#62b96c', accent: '#e5ffe8', svg: '<path d="M64 14C36 15 18 27 18 47c0 11 8 18 19 17 21-2 27-25 27-50Z"/><path d="M20 64c9-17 21-27 37-39"/>' }
]
const characterAssets = {
  'character-1': '/assets/fox.png',
  'character-2': '/assets/drop.png',
  'character-3': '/assets/rabbit.png',
  'character-4': '/assets/sprout.png',
  'character-5': '/assets/dragon.png'
}
const spriteAssets = {
  'character-1': '/assets/fox-sprites.png',
  'character-2': '/assets/drop-sprites.png',
  'character-3': '/assets/rabbit-sprites.png',
  'character-4': '/assets/sprout-sprites.png',
  'character-5': '/assets/dragon-sprites.png'
}
const characterSkills = {
  'character-1': [
    { level: 5, name: '전공 통찰', damage: 24, color: '#f3a64a', effect: 'heal', description: '전공 지식으로 공격하고 체력을 회복해요.' },
    { level: 10, name: '연구 돌진', damage: 42, color: '#ff7e58', effect: 'combo', description: '연구 자료를 모아 3번 연속 공격해요.' },
    { level: 15, name: '지식 폭풍', damage: 66, color: '#ffd45e', effect: 'stun', description: '지식의 폭풍으로 적의 행동을 잠시 멈춰요.' }
  ],
  'character-2': [
    { level: 5, name: '현장 적응', damage: 24, color: '#52cced', effect: 'heal', description: '빠르게 적응해 공격하고 체력을 회복해요.' },
    { level: 10, name: '협업 러시', damage: 42, color: '#42a8ed', effect: 'combo', description: '동료의 힘을 모아 3번 연속 공격해요.' },
    { level: 15, name: '실무 파도', damage: 66, color: '#68e7f2', effect: 'stun', description: '거대한 실무 파도로 적의 행동을 잠시 멈춰요.' }
  ],
  'character-3': [
    { level: 5, name: '집중 마법', damage: 24, color: '#b184ef', effect: 'heal', description: '집중력을 되찾아 공격하고 체력을 회복해요.' },
    { level: 10, name: '자격의 빛', damage: 42, color: '#835dd8', effect: 'combo', description: '자격의 빛줄기로 3번 연속 공격해요.' },
    { level: 15, name: '합격 유성', damage: 66, color: '#f3d36a', effect: 'stun', description: '합격 유성이 떨어져 적의 행동을 잠시 멈춰요.' }
  ],
  'character-4': [
    { level: 5, name: '도전 새싹', damage: 24, color: '#74d569', effect: 'heal', description: '새로운 도전의 힘으로 공격하고 체력을 회복해요.' },
    { level: 10, name: '프로젝트 콤보', damage: 42, color: '#3fbd69', effect: 'combo', description: '프로젝트 경험을 모아 3번 연속 공격해요.' },
    { level: 15, name: '열정 폭발', damage: 66, color: '#a7ec62', effect: 'stun', description: '열정을 폭발시켜 적의 행동을 잠시 멈춰요.' }
  ],
  'character-5': [
    { level: 5, name: '균형 호흡', damage: 24, color: '#806de2', effect: 'heal', description: '균형을 되찾아 공격하고 체력을 회복해요.' },
    { level: 10, name: '성장 날개', damage: 42, color: '#6653c7', effect: 'combo', description: '성장의 날갯짓으로 3번 연속 공격해요.' },
    { level: 15, name: '올라운드 브레스', damage: 66, color: '#e993ff', effect: 'stun', description: '모든 역량을 모아 적의 행동을 잠시 멈춰요.' }
  ]
}
const enemyTypes = [
  { key: 'shadow', name: '그림자 방해꾼', asset: '/assets/enemy.png', hpMin: .88, hpMax: 1.12, damageMin: 10, damageMax: 15, attackEvery: 3200 },
  { key: 'fire', name: '불꽃 심술이', asset: '/assets/enemy-fire.png', hpMin: 1.02, hpMax: 1.28, damageMin: 13, damageMax: 18, attackEvery: 2900 },
  { key: 'storm', name: '폭풍 딱정벌레', asset: '/assets/enemy-storm.png', hpMin: 1.18, hpMax: 1.48, damageMin: 16, damageMax: 22, attackEvery: 2650 }
]
const inputTypes = [
  ['text', '짧은 글'], ['textarea', '긴 글'], ['date', '날짜'], ['number', '숫자'], ['url', '링크']
]
const schemas = {
  EDUCATION: [['school', '학교명', 'text'], ['major', '전공', 'text'], ['startYear', '입학연도', 'number'], ['graduateYear', '졸업연도', 'number'], ['status', '졸업 / 수료 여부', 'text']],
  CAREER: [['organization', '회사 / 기관명', 'text'], ['role', '직무', 'text'], ['startDate', '시작일', 'date'], ['endDate', '종료일', 'date'], ['details', '주요 업무', 'textarea']],
  TRAINING: [['name', '연수명', 'text'], ['organization', '기관명', 'text'], ['startDate', '시작일', 'date'], ['endDate', '종료일', 'date'], ['details', '교육 내용', 'textarea']],
  CERTIFICATE: [['name', '자격증명', 'text'], ['issuer', '발급기관', 'text'], ['acquiredDate', '취득일', 'date'], ['registrationNumber', '등록번호', 'text']],
  LANGUAGE: [['language', '외국어', 'text'], ['test', '시험명', 'text'], ['registrationNumber', '등록번호', 'text'], ['acquiredDate', '취득일', 'date'], ['grade', '등급', 'text']],
  CUSTOM: [['title', '항목', 'text'], ['value', '내용', 'text']]
}

let profile = null
let selected = null
let editing = -1
let draftTable = null
let goals = []
let editingGoal = -1
let toastTimer
let battleTimer
let battling = false
let enemyHp = 0
let enemyMaxHp = 0
let enemyAttackTimer
let battleCleanupTimer
let lastBasicAttack = 0
let battleHeroHp = 100
let currentEnemy = enemyTypes[0]
let lastEnemyKey = ''
let enemyStunnedUntil = 0
let autoSkillTimers = []
let basicAttackQueue = 0
let basicAttackAnimating = false
let basicComboStep = 0
let basicStrikeTimer
let basicDamageTimer
let battleGuideTimer
const skillCooldowns = new Map()
let tooltipHideTimer
let isPreview = false
let autoSaveTimer
let autoSaveInFlight = false
let autoSavePending = false
let iconPickerPage = 0
let authNavigationLocked = false
let combatNumberSequence = 0
let coverLetter = { title: '자기소개서', sections: [] }
let coverLetterLoaded = false
let coverLetterDirty = false
let coverSaveTimer
let coverSavePromise = null
let draggedCoverSection = -1
let audioContext = null
let soundEnabled = true
let guideStep = 0
let guideSessionStarted = false
let guideReturnFocus = null
let schoolQuestIndex = 0
let schoolQuestStep = 0
let schoolProofUrl = ''
let schoolProofFile = null
let schoolImageZoom = 1
let schoolImageX = 0
let schoolImageY = 0
let schoolImageDragging = false
let schoolImagePointerX = 0
let schoolImagePointerY = 0

const schoolQuests = [
  {
    key: 'resume',
    icon: '📄',
    title: '이력서 작성',
    summary: 'SMART CARE에서 나의 이력서를 직접 작성해요.',
    steps: [
      { image: '/img/로그인1.png', title: 'SMART CARE에 접속해요', description: '명지전문대 SMART CARE 첫 화면 오른쪽 위의 로그인 버튼을 눌러주세요.' },
      { image: '/img/로그인2.png', title: '학생 계정으로 로그인해요', description: '학생 탭을 확인하고 학교 계정으로 로그인해 주세요. 비밀번호가 보이는 화면은 캡처하지 마세요.' },
      { image: '/img/이력서작성1.png', title: '취업역량강화에서 이력서작성을 선택해요', description: '상단의 취업역량강화 메뉴를 열고 이력서작성 버튼으로 들어가세요.' },
      { image: '/img/이력서작성2.png', title: '이력서 작성 화면을 인증해요', description: '인적사항 또는 이력서 내용을 작성한 뒤 이 화면이 보이게 캡처해 주세요.' }
    ]
  },
  {
    key: 'job-search',
    icon: '🔎',
    title: '채용정보 탐색',
    summary: '학교가 제공하는 채용공고를 찾아 관심 직무를 탐색해요.',
    steps: [
      { image: '/img/로그인1.png', title: 'SMART CARE에 접속해요', description: '명지전문대 SMART CARE 첫 화면 오른쪽 위의 로그인 버튼을 눌러주세요.' },
      { image: '/img/로그인2.png', title: '학생 계정으로 로그인해요', description: '학생 탭을 확인하고 학교 계정으로 로그인해 주세요. 비밀번호가 보이는 화면은 캡처하지 마세요.' },
      { image: '/img/채용정보1.png', title: '취업역량강화에서 채용정보를 선택해요', description: '상단의 취업역량강화 메뉴를 열고 채용정보 버튼을 눌러주세요.' },
      { image: '/img/채용정보2.png', title: '관심 채용공고 화면을 인증해요', description: '관심 직무나 기업을 검색한 결과가 보이도록 화면을 캡처해 주세요.' }
    ]
  },
  {
    key: 'mock-interview',
    icon: '🎙️',
    title: 'AI 모의면접',
    summary: '지원 직무를 정하고 학교의 면접 연습 기능을 체험해요.',
    steps: [
      { image: '/img/로그인1.png', title: 'SMART CARE에 접속해요', description: '명지전문대 SMART CARE 첫 화면 오른쪽 위의 로그인 버튼을 눌러주세요.' },
      { image: '/img/로그인2.png', title: '학생 계정으로 로그인해요', description: '학생 탭을 확인하고 학교 계정으로 로그인해 주세요. 비밀번호가 보이는 화면은 캡처하지 마세요.' },
      { image: '/img/모의면접1.png', title: 'AI 자기소개서·모의면접을 선택해요', description: '취업역량강화 메뉴에서 AI 자기소개서/모의면접 버튼을 눌러주세요.' },
      { image: '/img/모의면접2.png', title: '면접 연습 화면을 인증해요', description: '기업 또는 직무를 입력하고 면접 연습 화면이 보이도록 캡처해 주세요.' }
    ]
  }
]

const mainGuideSteps = [
  {
    selector: '.inventory-panel',
    icon: '🎒',
    title: '장비창부터 시작해요',
    description: '학력, 경력, 연수, 자격증, 어학과 나만의 경험이 모두 장비가 돼요.',
    tip: '아직 기록하지 않은 장비에는 노란 느낌표가 표시돼요.'
  },
  {
    selector: '.slot-wrap:first-child',
    icon: '✍️',
    title: '장비를 눌러 스펙을 기록해요',
    description: '장비 버튼을 누르면 항목별 입력 창이 열려요. 스펙을 한 줄씩 작성하고 표 저장하기를 누르면 자동 저장돼요.',
    tip: '장비에 마우스를 올리면 저장한 내용을 표로 빠르게 확인할 수 있어요.'
  },
  {
    selector: '.status-card',
    icon: '⭐',
    title: '기록한 만큼 레벨이 올라요',
    description: '저장된 스펙 한 줄이 경험치 1개로 계산돼요. 스펙이 쌓일수록 캐릭터 레벨도 자동으로 성장해요.',
    tip: '레벨은 직접 수정하지 않아도 장비 기록에 맞춰 계산돼요.'
  },
  {
    selector: '#skill-bar',
    icon: '✨',
    title: '레벨을 올려 스킬을 해금해요',
    description: '레벨 5, 10, 15마다 캐릭터 전용 스킬이 차례로 열리고 전투에서 자동으로 사용돼요.',
    tip: '레벨 20부터는 해금된 스킬의 효과가 한층 더 강해져요.'
  },
  {
    selector: '.goal-bubble.add-goal',
    fallbackSelector: '#goal-cloud',
    icon: '🎯',
    title: '다음 목표도 정해 보세요',
    description: '목표 추가 버튼으로 앞으로 이루고 싶은 일을 최대 6개까지 캐릭터의 생각 말풍선에 담을 수 있어요.',
    tip: '모바일에서는 플레이 화면을 가리지 않도록 목표 말풍선이 숨겨질 수 있어요.'
  },
  {
    selector: '#export-toggle',
    icon: '📄',
    title: '마지막에는 문서로 완성해요',
    description: '쌓아 둔 경험은 이력서로 내려받고, 자기소개서는 문항을 직접 작성해 PDF 또는 Word로 만들 수 있어요.',
    tip: '문서를 내려받기 직전에 최신 내용이 한 번 더 자동 저장돼요.'
  }
]

try {
  soundEnabled = window.localStorage.getItem('resume-sound-enabled') !== 'off'
} catch (_) {}

function updateSoundButton() {
  const button = $('#sound-toggle')
  if (!button) return
  button.setAttribute('aria-pressed', String(!soundEnabled))
  button.title = soundEnabled ? '효과음 끄기' : '효과음 켜기'
  button.setAttribute('aria-label', button.title)
  button.querySelector('b').textContent = soundEnabled ? '효과음' : '음소거'
}

async function unlockAudio() {
  if (!soundEnabled) return null
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  if (!audioContext) audioContext = new AudioContextClass()
  if (audioContext.state === 'suspended') await audioContext.resume().catch(() => {})
  return audioContext.state === 'running' ? audioContext : null
}

function soundTone(frequency, duration, options = {}) {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running') return
  const start = audioContext.currentTime + (options.delay || 0)
  const oscillator = audioContext.createOscillator()
  const gain = audioContext.createGain()
  oscillator.type = options.type || 'sine'
  oscillator.frequency.setValueAtTime(Math.max(20, frequency), start)
  if (options.endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, options.endFrequency), start + duration)
  const volume = options.volume ?? .045
  gain.gain.setValueAtTime(.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(.018, duration / 3))
  gain.gain.exponentialRampToValueAtTime(.0001, start + duration)
  oscillator.connect(gain).connect(audioContext.destination)
  oscillator.start(start)
  oscillator.stop(start + duration + .02)
}

function soundNoise(duration = .08, volume = .025, filterFrequency = 900, delay = 0) {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running') return
  const sampleCount = Math.max(1, Math.floor(audioContext.sampleRate * duration))
  const buffer = audioContext.createBuffer(1, sampleCount, audioContext.sampleRate)
  const data = buffer.getChannelData(0)
  for (let index = 0; index < sampleCount; index += 1) data[index] = Math.random() * 2 - 1
  const source = audioContext.createBufferSource()
  const filter = audioContext.createBiquadFilter()
  const gain = audioContext.createGain()
  const start = audioContext.currentTime + delay
  filter.type = 'bandpass'
  filter.frequency.value = filterFrequency
  filter.Q.value = .8
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(.0001, start + duration)
  source.buffer = buffer
  source.connect(filter).connect(gain).connect(audioContext.destination)
  source.start(start)
}

function playSound(name) {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running' || document.body.classList.contains('guide-active') || document.body.classList.contains('school-quest-active')) return
  if (name === 'basic') {
    soundNoise(.055, .032, 1250)
    soundTone(210, .09, { type: 'triangle', endFrequency: 95, volume: .055 })
  } else if (name === 'skill') {
    soundTone(300, .3, { type: 'sine', endFrequency: 760, volume: .045 })
    soundTone(520, .24, { type: 'triangle', endFrequency: 980, volume: .035, delay: .07 })
    soundNoise(.18, .018, 1800, .04)
  } else if (name === 'skillHit') {
    soundNoise(.09, .035, 2100)
    soundTone(470, .13, { type: 'square', endFrequency: 180, volume: .035 })
  } else if (name === 'skillHeal') {
    ;[520, 660, 830].forEach((frequency, index) => soundTone(frequency, .22, { type: 'sine', endFrequency: frequency * 1.06, volume: .035, delay: index * .075 }))
  } else if (name === 'skillCombo') {
    soundTone(240, .22, { type: 'sawtooth', endFrequency: 820, volume: .03 })
    soundTone(620, .2, { type: 'triangle', endFrequency: 1180, volume: .035, delay: .055 })
  } else if (name === 'skillStun') {
    soundTone(840, .42, { type: 'sine', endFrequency: 95, volume: .05 })
    soundTone(1180, .2, { type: 'square', endFrequency: 210, volume: .018, delay: .04 })
    soundNoise(.26, .025, 950, .08)
  } else if (name === 'hurt') {
    soundTone(155, .17, { type: 'sawtooth', endFrequency: 65, volume: .045 })
    soundNoise(.08, .025, 480)
  } else if (name === 'warning') {
    soundTone(92, .34, { type: 'sawtooth', endFrequency: 145, volume: .03 })
    soundTone(72, .38, { type: 'square', endFrequency: 58, volume: .018, delay: .05 })
  } else if (name === 'victory') {
    soundNoise(.32, .025, 650)
    ;[440, 660, 880].forEach((frequency, index) => soundTone(frequency, .22, { type: 'triangle', endFrequency: frequency * 1.08, volume: .04, delay: index * .105 }))
  } else if (name === 'defeat') {
    ;[260, 195, 130].forEach((frequency, index) => soundTone(frequency, .3, { type: 'triangle', endFrequency: frequency * .72, volume: .04, delay: index * .17 }))
  }
}

document.addEventListener('pointerdown', unlockAudio, { once: true, capture: true })
document.addEventListener('keydown', unlockAudio, { once: true, capture: true })

$('#sound-toggle').addEventListener('click', async () => {
  soundEnabled = !soundEnabled
  try { window.localStorage.setItem('resume-sound-enabled', soundEnabled ? 'on' : 'off') } catch (_) {}
  updateSoundButton()
  if (soundEnabled) {
    await unlockAudio()
    soundTone(520, .12, { type: 'sine', endFrequency: 720, volume: .035 })
  }
})

updateSoundButton()

function setAuthBusy(busy, message = '') {
  document.body.classList.toggle('auth-redirecting', busy)
  document.querySelectorAll('.oauth').forEach((link) => {
    link.setAttribute('aria-disabled', String(busy))
    if (busy) link.setAttribute('tabindex', '-1')
    else link.removeAttribute('tabindex')
  })
  const progress = $('#auth-progress')
  if (progress && message) progress.textContent = message
}

document.querySelectorAll('.oauth').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (authNavigationLocked || document.body.classList.contains('auth-checking')) {
      event.preventDefault()
      return
    }
    authNavigationLocked = true
    setAuthBusy(true, '로그인 페이지로 안전하게 이동하고 있어요...')
  })
})

setAuthBusy(true, '로그인 상태를 확인하고 있어요...')

window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return
  authNavigationLocked = false
  setAuthBusy(false)
})

async function load() {
  const params = new URLSearchParams(window.location.search)
  const preview = params.get('preview')
  if (preview === 'setup') return show('#setup')
  if (preview === 'main') {
    isPreview = true
    try {
      profile = JSON.parse(window.localStorage.getItem('resume-preview-profile')) || previewProfile()
    } catch {
      profile = previewProfile()
    }
    renderMain()
    if (params.get('battle') === '1') window.setTimeout(startBattle, 1100)
    return
  }
  try {
    const response = await fetch('/api/profile')
    if (response.status === 401 || response.redirected) return show('#login')
    if (response.status === 404) return show('#setup')
    if (!response.ok) throw new Error('프로필을 불러오지 못했습니다.')
    profile = await response.json()
    renderMain()
  } catch (error) {
    show('#login')
    notify(error.message || '서버에 연결할 수 없습니다.')
  }
}

function previewProfile() {
  const items = seedItems()
  items[0].content = JSON.stringify({ version: 2, columns: defaultColumns('EDUCATION'), rows: [
    { school: '명지전문대학', major: '전자공학과', startYear: '2023', graduateYear: '2027', status: '졸업 예정' },
    { school: '모험 고등학교', major: '자연계열', startYear: '2020', graduateYear: '2023', status: '졸업' }
  ] })
  items[1].content = JSON.stringify({ version: 2, columns: defaultColumns('CAREER'), rows: [
    { organization: '교내 해커톤', role: '프론트엔드', startDate: '2026-07-01', endDate: '2026-08-06', details: '반응형 화면과 캐릭터 상호작용 구현' }
  ] })
  return { name: '모험가', characterKey: 'character-1', grade: 1, specLevel: 1, questBonusLevel: 0, questExperience: 0, goals: JSON.stringify(['나만의 강점을 발견하기', '꾸준히 성장하는 개발자 되기', '팀과 함께 서비스를 완성하기']), items }
}

function show(id) {
  document.body.classList.remove('auth-checking')
  if (id === '#login') {
    authNavigationLocked = false
    setAuthBusy(false)
  } else {
    document.body.classList.remove('auth-redirecting')
  }
  document.querySelectorAll('.screen').forEach((screen) => screen.classList.add('hidden'))
  $(id).classList.remove('hidden')
  if (id !== '#main') stopBattleLoop()
}

document.querySelectorAll('[data-character]').forEach((button) => {
  button.addEventListener('click', () => {
    if (button.classList.contains('is-picked')) return
    selected = button.dataset.character
    document.querySelectorAll('[data-character]').forEach((option) => option.classList.toggle('is-muted', option !== button))
    button.classList.add('is-picked')
    window.setTimeout(() => {
      $('[data-step="character"]').classList.add('hidden')
      $('[data-step="name"]').classList.remove('hidden')
      $('#selected-character').src = characterAssets[selected]
      $('#name').focus({ preventScroll: true })
      $('#setup').scrollTop = 0
    }, 720)
  })
})

$('#back-to-characters').addEventListener('click', () => {
  $('[data-step="name"]').classList.add('hidden')
  $('[data-step="character"]').classList.remove('hidden')
  document.querySelectorAll('[data-character]').forEach((option) => option.classList.remove('is-muted', 'is-picked'))
  selected = null
  $('#setup').scrollTop = 0
})

$('#name-form').addEventListener('submit', async (event) => {
  event.preventDefault()
  const name = $('#name').value.trim()
  if (!selected || !name) return notify('캐릭터와 이름을 입력해 주세요.')
  profile = { name, characterKey: selected, grade: 1, specLevel: 1, questBonusLevel: 0, questExperience: 0, goals: '', items: seedItems() }
  const button = $('#start')
  button.disabled = true
  button.querySelector('span').textContent = '모험 준비 중...'
  try {
    await saveProfile()
    $('#setup').classList.add('is-departing')
    window.setTimeout(() => {
      renderMain(true)
      $('#setup').classList.remove('is-departing')
      button.disabled = false
      button.querySelector('span').textContent = '모험 시작하기'
    }, 700)
  } catch (error) {
    button.disabled = false
    button.querySelector('span').textContent = '모험 시작하기'
    notify(error.message)
  }
})

function seedItems() {
  return [
    ...types.map((type, index) => ({ type, title: defaults[index], icon: defaultIconKeys[index], enhancement: 0, content: '', slotOrder: index })),
    ...Array.from({ length: 5 }, (_, index) => ({ type: 'CUSTOM', title: `커스텀 ${index + 1}`, icon: customIconKeys[index], enhancement: 0, content: '', slotOrder: index + 5 }))
  ]
}

function defaultIconKeyForSlot(index) {
  return [...defaultIconKeys, ...customIconKeys][Number(index)] || 'badge'
}

function normalizeIconKey(value, index = 0) {
  if (equipmentIcons.some((icon) => icon.key === value)) return value
  return defaultIconKeyForSlot(index)
}

function iconMarkup(value, index = 0) {
  const icon = equipmentIcons.find((entry) => entry.key === normalizeIconKey(value, index)) || equipmentIcons[0]
  return `<svg class="equipment-icon equipment-icon-${icon.key}" viewBox="0 0 80 80" aria-hidden="true">
    <g fill="${icon.color}" stroke="#20232a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${icon.svg}</g>
    <g fill="none" stroke="${icon.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".95">${icon.svg}</g>
  </svg>`
}

function defaultColumns(type) {
  return (schemas[type] || schemas.CUSTOM).map(([key, label, inputType]) => ({ key, label, type: inputType }))
}

function parseTable(item) {
  const fallback = { version: 2, columns: defaultColumns(item.type), rows: [] }
  if (!item.content?.trim()) return fallback
  try {
    const parsed = JSON.parse(item.content)
    if (parsed?.version === 2 && Array.isArray(parsed.columns) && Array.isArray(parsed.rows)) {
      return {
        version: 2,
        columns: parsed.columns.map((column, index) => ({
          key: String(column.key || `field_${index}`),
          label: String(column.label || `속성 ${index + 1}`),
          type: inputTypes.some(([value]) => value === column.type) ? column.type : 'text'
        })),
        rows: parsed.rows.filter((row) => row && typeof row === 'object')
      }
    }
  } catch (_) {
    const first = fallback.columns[0]
    fallback.rows.push({ [first.key]: item.content })
  }
  return fallback
}

function filledRows(table) {
  return table.rows.filter((row) => table.columns.some((column) => String(row[column.key] ?? '').trim()))
}

function refreshProgress() {
  let total = 0
  profile.items.forEach((item) => {
    item.enhancement = filledRows(parseTable(item)).length
    total += item.enhancement
  })
  profile.specLevel = Math.min(99, Math.max(1, total + 1))
  profile.questBonusLevel = Math.max(0, Number(profile.questBonusLevel || 0))
  profile.grade = Math.min(99, profile.specLevel + profile.questBonusLevel)
  $('#grade').textContent = profile.grade
  renderSkills()
}

function renderSkills() {
  const bar = $('#skill-bar')
  if (!bar || !profile) return
  const level = Number(profile.grade || 1)
  const skills = characterSkills[profile.characterKey] || characterSkills['character-1']
  bar.innerHTML = skills.map((skill, index) => {
    const unlocked = level >= skill.level
    const unlockText = unlocked ? '전투 중 자동 발동' : `LV.${skill.level}에 해금`
    return `<span class="skill-slot" style="--skill-color:${skill.color}">
      <button class="skill-button ${unlocked ? 'is-unlocked' : 'is-locked'}" type="button" data-skill="${index}" aria-disabled="true" tabindex="0">
        <span class="skill-orb">${index + 1}</span><b>${escapeHtml(skill.name)}</b><small>${unlocked ? 'AUTO' : `LV.${skill.level}`}</small><i class="skill-cooldown"></i>
      </button>
      <span class="skill-description" role="tooltip"><b>${escapeHtml(skill.name)}</b><em>${escapeHtml(unlockText)}</em>${escapeHtml(skill.description)}<small>기본 피해 ${skill.damage}${level >= 20 && unlocked ? ' · LV.20 강화됨' : ''}</small></span>
    </span>`
  }).join('')
}

function renderMain(entering = false) {
  show('#main')
  $('#main').classList.toggle('entering', entering)
  window.setTimeout(() => $('#main').classList.remove('entering'), 1600)
  $('#hero').style.backgroundImage = `url('${spriteAssets[profile.characterKey] || spriteAssets['character-1']}')`
  $('#hero').dataset.character = profile.characterKey || 'character-1'
  $('#profile-name').textContent = profile.name
  goals = parseGoals(profile.goals)
  renderGoals()
  if (!profile.items?.length) profile.items = seedItems()
  profile.items.forEach((item, index) => {
    item.icon = normalizeIconKey(item.icon, item.slotOrder ?? index)
  })
  profile.items.sort((a, b) => a.slotOrder - b.slotOrder)
  refreshProgress()
  $('#inventory').innerHTML = profile.items.map((item, index) => slotMarkup(item, index)).join('')
  document.querySelectorAll('.slot-wrap').forEach((wrap) => {
    const index = Number(wrap.dataset.index)
    const button = wrap.querySelector('.slot')
    button.addEventListener('click', () => { hideEquipmentTooltip(true); openEditor(index) })
    wrap.addEventListener('mouseenter', () => showEquipmentTooltip(index, button))
    wrap.addEventListener('mouseleave', () => hideEquipmentTooltip())
    button.addEventListener('focus', () => showEquipmentTooltip(index, button))
    button.addEventListener('blur', () => hideEquipmentTooltip())
    wrap.addEventListener('wheel', (event) => {
      const tooltip = $('#equipment-tooltip')
      const scroller = tooltip.querySelector('.tooltip-scroll')
      if (tooltip.dataset.index !== String(index) || !scroller || scroller.scrollHeight <= scroller.clientHeight) return
      event.preventDefault()
      scroller.scrollTop += event.deltaY
    }, { passive: false })
  })
  scheduleBattle()
  window.setTimeout(maybeStartMainGuide, entering ? 1100 : 650)
}

function guideStorageKey() {
  return `resume-main-guide-v1:${profile?.id ?? profile?.name ?? 'guest'}`
}

function maybeStartMainGuide() {
  if (guideSessionStarted || !$('#main') || $('#main').classList.contains('hidden')) return
  const forceGuide = new URLSearchParams(window.location.search).get('guide') === '1'
  if (!forceGuide && window.localStorage.getItem(guideStorageKey()) === 'done') return
  guideSessionStarted = true
  startMainGuide()
}

function startMainGuide() {
  if (!profile || $('#main').classList.contains('hidden')) return
  guideReturnFocus = document.activeElement
  guideStep = 0
  stopBattleLoop()
  document.body.classList.add('guide-active')
  $('#onboarding-guide').classList.remove('hidden')
  renderMainGuideStep()
}

function resolveGuideTarget(step) {
  let target = document.querySelector(step.selector)
  if ((!target || target.getClientRects().length === 0) && step.fallbackSelector) target = document.querySelector(step.fallbackSelector)
  return target?.getClientRects().length ? target : null
}

function renderMainGuideStep() {
  document.querySelectorAll('.guide-focus').forEach((element) => element.classList.remove('guide-focus'))
  const step = mainGuideSteps[guideStep]
  const target = resolveGuideTarget(step)
  target?.classList.add('guide-focus')
  $('#guide-step-label').textContent = `${guideStep + 1} / ${mainGuideSteps.length}`
  $('#guide-progress-bar').style.width = `${((guideStep + 1) / mainGuideSteps.length) * 100}%`
  $('#guide-icon').textContent = step.icon
  $('#guide-title').textContent = step.title
  $('#guide-description').textContent = step.description
  $('#guide-tip').textContent = step.tip
  $('#guide-prev').disabled = guideStep === 0
  $('#guide-next').textContent = guideStep === mainGuideSteps.length - 1 ? '모험 시작' : '다음'
  window.requestAnimationFrame(() => positionGuideCard(target))
  $('#guide-next').focus({ preventScroll: true })
}

function positionGuideCard(target) {
  const card = $('#guide-card')
  card.style.left = ''
  card.style.right = ''
  card.style.top = ''
  card.style.bottom = ''
  card.classList.remove('guide-card-left', 'guide-card-right', 'guide-card-top', 'guide-card-bottom', 'guide-card-center')
  if (!target || window.innerWidth <= 680) {
    card.classList.add('guide-card-center')
    return
  }
  const rect = target.getBoundingClientRect()
  const cardRect = card.getBoundingClientRect()
  const gap = 18
  const margin = 16
  const clampLeft = (value) => Math.max(margin, Math.min(window.innerWidth - cardRect.width - margin, value))
  if (window.innerWidth - rect.right >= cardRect.width + gap) {
    card.style.left = `${rect.right + gap}px`
    card.style.top = `${Math.max(margin, Math.min(window.innerHeight - cardRect.height - margin, rect.top + rect.height / 2 - cardRect.height / 2))}px`
    card.classList.add('guide-card-right')
  } else if (rect.left >= cardRect.width + gap) {
    card.style.left = `${rect.left - cardRect.width - gap}px`
    card.style.top = `${Math.max(margin, Math.min(window.innerHeight - cardRect.height - margin, rect.top + rect.height / 2 - cardRect.height / 2))}px`
    card.classList.add('guide-card-left')
  } else if (window.innerHeight - rect.bottom >= cardRect.height + gap) {
    card.style.left = `${clampLeft(rect.left + rect.width / 2 - cardRect.width / 2)}px`
    card.style.top = `${rect.bottom + gap}px`
    card.classList.add('guide-card-bottom')
  } else if (rect.top >= cardRect.height + gap) {
    card.style.left = `${clampLeft(rect.left + rect.width / 2 - cardRect.width / 2)}px`
    card.style.top = `${rect.top - cardRect.height - gap}px`
    card.classList.add('guide-card-top')
  } else {
    card.classList.add('guide-card-center')
  }
}

function closeMainGuide(completed = true) {
  document.querySelectorAll('.guide-focus').forEach((element) => element.classList.remove('guide-focus'))
  $('#onboarding-guide').classList.add('hidden')
  document.body.classList.remove('guide-active')
  if (completed) window.localStorage.setItem(guideStorageKey(), 'done')
  guideReturnFocus?.focus?.({ preventScroll: true })
  scheduleBattle()
}

$('#guide-next').addEventListener('click', () => {
  if (guideStep >= mainGuideSteps.length - 1) return closeMainGuide(true)
  guideStep += 1
  renderMainGuideStep()
})

$('#guide-prev').addEventListener('click', () => {
  if (guideStep <= 0) return
  guideStep -= 1
  renderMainGuideStep()
})

$('#guide-skip').addEventListener('click', () => closeMainGuide(true))
$('#guide-replay').addEventListener('click', () => {
  guideSessionStarted = true
  startMainGuide()
})

window.addEventListener('resize', () => {
  if ($('#onboarding-guide').classList.contains('hidden')) return
  positionGuideCard(resolveGuideTarget(mainGuideSteps[guideStep]))
})

document.addEventListener('keydown', (event) => {
  if ($('#onboarding-guide').classList.contains('hidden')) return
  if (event.key === 'Escape') {
    event.preventDefault()
    closeMainGuide(true)
  }
})

function renderSchoolQuestTabs() {
  $('#school-quest-tabs').innerHTML = schoolQuests.map((quest, index) => `
    <button class="${index === schoolQuestIndex ? 'is-active' : ''}" type="button" data-school-quest="${index}">
      <span aria-hidden="true">${quest.icon}</span><b>${quest.title}</b><small>${quest.summary}</small>
    </button>`).join('')
}

function applySchoolImageTransform() {
  const image = $('#school-quest-image')
  const maxX = Math.max(0, image.offsetWidth * (schoolImageZoom - 1) / 2)
  const maxY = Math.max(0, image.offsetHeight * (schoolImageZoom - 1) / 2)
  schoolImageX = Math.max(-maxX, Math.min(maxX, schoolImageX))
  schoolImageY = Math.max(-maxY, Math.min(maxY, schoolImageY))
  image.style.transform = `translate(${schoolImageX}px,${schoolImageY}px) scale(${schoolImageZoom})`
  $('#school-quest-shot').classList.toggle('is-zoomed', schoolImageZoom > 1)
  $('#school-image-reset').textContent = schoolImageZoom === 1 ? '전체 보기' : `${Math.round(schoolImageZoom * 100)}%`
}

function fitSchoolQuestImage() {
  const shot = $('#school-quest-shot')
  const image = $('#school-quest-image')
  if (!image.naturalWidth || !shot.clientWidth || !shot.clientHeight) return
  const availableWidth = Math.max(120, shot.clientWidth - 52)
  const availableHeight = Math.max(120, shot.clientHeight - 52)
  const fitScale = Math.min(availableWidth / image.naturalWidth, availableHeight / image.naturalHeight)
  image.style.width = `${Math.floor(image.naturalWidth * fitScale)}px`
  image.style.height = `${Math.floor(image.naturalHeight * fitScale)}px`
  schoolImageZoom = 1
  schoolImageX = 0
  schoolImageY = 0
  applySchoolImageTransform()
}

function zoomSchoolQuestImage(nextZoom) {
  schoolImageZoom = Math.max(.7, Math.min(3, nextZoom))
  if (schoolImageZoom === 1) {
    schoolImageX = 0
    schoolImageY = 0
  }
  applySchoolImageTransform()
}

function renderSchoolQuestStep() {
  const quest = schoolQuests[schoolQuestIndex]
  const step = quest.steps[schoolQuestStep]
  $('#school-quest-step-label').textContent = `STEP ${schoolQuestStep + 1} / ${quest.steps.length}`
  $('#school-quest-step-title').textContent = step.title
  $('#school-quest-image').src = step.image
  $('#school-quest-image').alt = `${quest.title} 퀘스트 ${schoolQuestStep + 1}단계: ${step.title}`
  $('#school-quest-step-description').textContent = step.description
  $('#school-quest-prev').disabled = schoolQuestStep === 0
  $('#school-quest-next').disabled = schoolQuestStep === quest.steps.length - 1
  $('#school-quest-dots').innerHTML = quest.steps.map((_, index) => `<i class="${index === schoolQuestStep ? 'is-active' : ''}"></i>`).join('')
  schoolImageZoom = 1
  schoolImageX = 0
  schoolImageY = 0
  window.requestAnimationFrame(fitSchoolQuestImage)
}

$('#school-quest-image').addEventListener('load', fitSchoolQuestImage)
$('#school-image-zoom-out').addEventListener('click', () => zoomSchoolQuestImage(schoolImageZoom - .2))
$('#school-image-zoom-in').addEventListener('click', () => zoomSchoolQuestImage(schoolImageZoom + .2))
$('#school-image-reset').addEventListener('click', fitSchoolQuestImage)

$('#school-quest-shot').addEventListener('wheel', (event) => {
  if (event.target.closest('.school-image-controls')) return
  event.preventDefault()
  zoomSchoolQuestImage(schoolImageZoom + (event.deltaY < 0 ? .15 : -.15))
}, { passive: false })

$('#school-quest-shot').addEventListener('pointerdown', (event) => {
  if (event.target.closest('.school-image-controls') || schoolImageZoom <= 1) return
  schoolImageDragging = true
  schoolImagePointerX = event.clientX
  schoolImagePointerY = event.clientY
  event.currentTarget.setPointerCapture(event.pointerId)
  event.currentTarget.classList.add('is-dragging')
})

$('#school-quest-shot').addEventListener('pointermove', (event) => {
  if (!schoolImageDragging) return
  schoolImageX += event.clientX - schoolImagePointerX
  schoolImageY += event.clientY - schoolImagePointerY
  schoolImagePointerX = event.clientX
  schoolImagePointerY = event.clientY
  applySchoolImageTransform()
})

function stopSchoolImageDrag(event) {
  if (!schoolImageDragging) return
  schoolImageDragging = false
  event.currentTarget.classList.remove('is-dragging')
}

$('#school-quest-shot').addEventListener('pointerup', stopSchoolImageDrag)
$('#school-quest-shot').addEventListener('pointercancel', stopSchoolImageDrag)

function clearSchoolQuestProof() {
  $('#school-quest-file').value = ''
  schoolProofFile = null
  $('#school-quest-submit').disabled = true
  $('#school-quest-status').textContent = ''
  $('#school-proof-preview').classList.add('hidden')
  if (schoolProofUrl) URL.revokeObjectURL(schoolProofUrl)
  schoolProofUrl = ''
}

function setSchoolQuestProof(file, source = '선택한') {
  if (!file) return false
  const allowed = ['image/png', 'image/jpeg']
  if (!allowed.includes(file.type)) {
    $('#school-quest-status').textContent = 'PNG 또는 JPG 이미지만 올릴 수 있어요.'
    return false
  }
  if (file.size > 8 * 1024 * 1024) {
    $('#school-quest-status').textContent = '이미지 크기는 8MB 이하로 줄여주세요.'
    return false
  }
  if (schoolProofUrl) URL.revokeObjectURL(schoolProofUrl)
  schoolProofFile = file
  schoolProofUrl = URL.createObjectURL(file)
  $('#school-proof-preview').src = schoolProofUrl
  $('#school-proof-preview').classList.remove('hidden')
  $('#school-quest-submit').disabled = false
  $('#school-quest-status').textContent = `${source} 이미지를 확인한 뒤 인증 버튼을 눌러주세요.`
  return true
}

function openSchoolQuestGuide() {
  schoolQuestIndex = 0
  schoolQuestStep = 0
  clearSchoolQuestProof()
  stopBattleLoop()
  if (battling) {
    settleBattleTimers()
    resetBattleScene()
    battling = false
  }
  document.body.classList.add('school-quest-active')
  renderSchoolQuestTabs()
  renderSchoolQuestStep()
  $('#school-quest-dialog').showModal()
}

$('#school-quest-open').addEventListener('click', openSchoolQuestGuide)

$('#school-quest-tabs').addEventListener('click', (event) => {
  const button = event.target.closest('[data-school-quest]')
  if (!button) return
  schoolQuestIndex = Number(button.dataset.schoolQuest)
  schoolQuestStep = 0
  clearSchoolQuestProof()
  renderSchoolQuestTabs()
  renderSchoolQuestStep()
})

$('#school-quest-prev').addEventListener('click', () => {
  if (schoolQuestStep <= 0) return
  schoolQuestStep -= 1
  renderSchoolQuestStep()
})

$('#school-quest-next').addEventListener('click', () => {
  const lastStep = schoolQuests[schoolQuestIndex].steps.length - 1
  if (schoolQuestStep >= lastStep) return
  schoolQuestStep += 1
  renderSchoolQuestStep()
})

$('#school-quest-file').addEventListener('change', (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  if (!setSchoolQuestProof(file)) event.target.value = ''
})

document.addEventListener('paste', (event) => {
  if (!$('#school-quest-dialog').open) return
  const imageItem = [...(event.clipboardData?.items || [])].find((item) => item.type.startsWith('image/'))
  if (!imageItem) {
    $('#school-quest-status').textContent = '클립보드에 이미지가 없어요. 화면을 캡처하거나 이미지 자체를 복사해 주세요.'
    return
  }
  const file = imageItem.getAsFile()
  if (!file) return
  event.preventDefault()
  setSchoolQuestProof(file, '붙여넣은')
})

$('#school-quest-submit').addEventListener('click', async () => {
  const file = schoolProofFile
  if (!file) return
  const button = $('#school-quest-submit')
  const quest = schoolQuests[schoolQuestIndex]
  button.disabled = true
  button.textContent = '화면을 검사하고 있어요...'
  $('#school-quest-status').textContent = '학교 서비스 화면인지 확인하는 중이에요.'
  try {
    const formData = new FormData()
    formData.append('questType', quest.key)
    formData.append('proof', file)
    const response = await fetch('/api/quests/verify', { method: 'POST', body: formData })
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}))
      if (response.status === 401) throw new Error(errorBody.message || '로그인 상태를 확인한 뒤 다시 시도해 주세요.')
      if (response.status === 409) throw new Error(errorBody.message || '이미 사용한 인증 이미지예요.')
      if (response.status === 422) throw new Error(errorBody.message || '완료 화면 전체가 보이도록 다시 캡처해 주세요.')
      if (response.status === 503) throw new Error(errorBody.message || '화면 검사 기능을 잠시 사용할 수 없어요.')
      throw new Error(errorBody.message || '이미지를 확인하지 못했어요. 완료 화면이 잘 보이게 다시 촬영해 주세요.')
    }
    const result = await response.json()
    if (result.verified === false) throw new Error(result.message || '완료 화면과 일치하지 않아요. 안내된 화면을 다시 확인해 주세요.')
    const progress = result.progress || {}
    const nextGrade = Number(progress.finalLevel ?? result.grade ?? result.level)
    const nextSpecLevel = Number(progress.specLevel)
    const nextBonusLevel = Number(progress.questBonusLevel)
    const nextQuestExperience = Number(progress.questExperience)
    if (Number.isFinite(nextSpecLevel)) profile.specLevel = nextSpecLevel
    if (Number.isFinite(nextBonusLevel)) profile.questBonusLevel = nextBonusLevel
    if (Number.isFinite(nextQuestExperience)) profile.questExperience = nextQuestExperience
    if (Number.isFinite(nextGrade) && nextGrade > 0) {
      profile.grade = nextGrade
      $('#grade').textContent = nextGrade
      renderSkills()
    }
    $('#school-quest-status').textContent = result.alreadyCompleted
      ? '이미 완료한 퀘스트예요. 기존 레벨 보상을 유지합니다.'
      : '퀘스트 완료! 레벨이 2 올랐어요.'
    notify(result.alreadyCompleted ? '이미 완료한 학교 퀘스트예요.' : '학교 퀘스트 완료! 레벨 +2')
  } catch (error) {
    $('#school-quest-status').textContent = error.message
  } finally {
    button.disabled = false
    button.textContent = '인증하고 레벨 받기'
  }
})

$('#school-quest-dialog').addEventListener('close', () => {
  document.body.classList.remove('school-quest-active')
  clearSchoolQuestProof()
  scheduleBattle()
})

window.addEventListener('resize', () => {
  if ($('#school-quest-dialog').open) fitSchoolQuestImage()
})

function markDirty() {
  profile.goals = JSON.stringify(goals)
  refreshProgress()
  $('#save-state').textContent = '자동 저장 중...'
  window.clearTimeout(autoSaveTimer)
  autoSaveTimer = window.setTimeout(flushAutoSave, 450)
}

async function flushAutoSave() {
  if (!profile) return
  if (autoSaveInFlight) {
    autoSavePending = true
    return
  }
  autoSaveInFlight = true
  autoSavePending = false
  try {
    await saveProfile()
    $('#save-state').textContent = '입력 즉시 저장됨'
  } catch (error) {
    $('#save-state').textContent = '자동 저장 실패'
    notify(error.message)
  } finally {
    autoSaveInFlight = false
    if (autoSavePending) window.setTimeout(flushAutoSave, 250)
  }
}

function slotMarkup(item, index) {
  const table = parseTable(item)
  const count = filledRows(table).length
  const isCustom = index >= 5
  return `<div class="slot-wrap ${isCustom ? 'custom-slot' : 'core-slot'}" data-index="${index}" data-filled="${count ? 'true' : 'false'}">
    <button class="slot" type="button" aria-label="${escapeHtml(item.title)} 편집">
      <b class="slot-label">${escapeHtml(item.title)}</b>
      <span class="icon">${iconMarkup(item.icon, item.slotOrder ?? index)}</span>
      <span class="enhance ${count ? 'is-count' : 'is-pending'}">${count ? `+${count}` : '!'}</span>
    </button>
  </div>`
}

function parseGoals(value) {
  if (!value?.trim()) return []
  try {
    const parsed = JSON.parse(value)
    if (Array.isArray(parsed)) return parsed.map(String).filter((goal) => goal.trim()).slice(0, 6)
  } catch (_) {}
  return [value]
}

function renderGoals() {
  const canAdd = goals.length < 6
  $('#goal-cloud').classList.toggle('is-full', !canAdd)
  $('#goal-cloud').innerHTML = goals.map((goal, index) => `<button class="goal-bubble goal-${index % 6}" data-goal="${index}" type="button" title="${escapeHtml(goal)}" aria-label="${escapeHtml(goal)} 수정"><span>${escapeHtml(goal)}</span></button>`).join('')
  document.querySelectorAll('[data-goal]').forEach((button) => button.addEventListener('click', () => openGoalEditor(Number(button.dataset.goal))))
  $('#add-goal').disabled = !canAdd
  $('#add-goal').setAttribute('aria-label', canAdd ? '목표 추가' : '목표는 최대 6개까지 추가할 수 있어요')
  $('#add-goal').title = canAdd ? '새 목표 추가' : '목표는 최대 6개까지 추가할 수 있어요'
}

$('#add-goal').addEventListener('click', () => openGoalEditor(-1))

function showEquipmentTooltip(index, anchor) {
  window.clearTimeout(tooltipHideTimer)
  const item = profile.items[index]
  const table = parseTable(item)
  const count = filledRows(table).length
  const tooltip = $('#equipment-tooltip')
  tooltip.dataset.index = String(index)
  tooltip.innerHTML = `<div class="tip-head"><b>${escapeHtml(item.title)}</b><span>${count}개 스펙 · 장비 위에서 휠로 보기</span></div><div class="tooltip-scroll">${tooltipTable(table)}</div>`
  tooltip.classList.add('show')
  tooltip.setAttribute('aria-hidden', 'false')
  positionEquipmentTooltip(anchor)
}

function positionEquipmentTooltip(anchor) {
  const tooltip = $('#equipment-tooltip')
  const anchorRect = anchor.getBoundingClientRect()
  const tipRect = tooltip.getBoundingClientRect()
  const margin = 12
  const left = Math.max(margin, Math.min(window.innerWidth - tipRect.width - margin, anchorRect.left + anchorRect.width / 2 - tipRect.width / 2))
  const above = anchorRect.top - tipRect.height - 12
  const top = above >= margin ? above : Math.min(window.innerHeight - tipRect.height - margin, anchorRect.bottom + 12)
  tooltip.style.left = `${left}px`
  tooltip.style.top = `${Math.max(margin, top)}px`
}

function hideEquipmentTooltip(immediate = false) {
  window.clearTimeout(tooltipHideTimer)
  const close = () => {
    const tooltip = $('#equipment-tooltip')
    tooltip.classList.remove('show')
    tooltip.setAttribute('aria-hidden', 'true')
  }
  if (immediate) close()
  else tooltipHideTimer = window.setTimeout(close, 140)
}

$('#equipment-tooltip').addEventListener('mouseenter', () => window.clearTimeout(tooltipHideTimer))
$('#equipment-tooltip').addEventListener('mouseleave', () => hideEquipmentTooltip())

function openGoalEditor(index) {
  if (index < 0 && goals.length >= 6) return notify('목표는 최대 6개까지 추가할 수 있어요.')
  editingGoal = index
  $('#goal-editor-title').textContent = index < 0 ? '목표 추가' : '목표 수정'
  $('#goal-input').value = index < 0 ? '' : goals[index]
  $('#goal-error').textContent = ''
  $('#delete-goal').classList.toggle('hidden', index < 0)
  $('#goal-editor').showModal()
  $('#goal-input').focus()
}

$('#goal-save').addEventListener('click', () => {
  const value = $('#goal-input').value.trim()
  if (!value) {
    $('#goal-error').textContent = '목표 내용을 입력해 주세요.'
    $('#goal-input').focus()
    return
  }
  if ([...value].length > 42) {
    $('#goal-error').textContent = '목표는 42자 이내로 간단히 적어주세요.'
    $('#goal-input').focus()
    return
  }
  const nextGoals = [...goals]
  if (editingGoal < 0) {
    if (nextGoals.length >= 6) return notify('목표는 최대 6개까지 추가할 수 있어요.')
    nextGoals.push(value)
  }
  else nextGoals[editingGoal] = value
  const encoded = JSON.stringify(nextGoals)
  if (encoded.length > 500) return notify('목표 전체 내용은 500자까지 저장할 수 있어요.')
  goals = nextGoals
  profile.goals = encoded
  $('#goal-editor').close()
  renderGoals()
  markDirty()
  notify(editingGoal < 0 ? '새 목표 말풍선을 추가했어요.' : '목표 말풍선을 수정했어요.')
})

$('#goal-input').addEventListener('input', () => {
  if ($('#goal-input').value.trim()) $('#goal-error').textContent = ''
})

$('#delete-goal').addEventListener('click', () => {
  if (editingGoal < 0) return
  goals.splice(editingGoal, 1)
  profile.goals = JSON.stringify(goals)
  $('#goal-editor').close()
  renderGoals()
  markDirty()
  notify('목표 말풍선을 삭제했어요.')
})

function tooltipTable(table) {
  const rows = filledRows(table)
  if (!rows.length) return '<p class="empty-tip">클릭해서 첫 번째 스펙을 작성하세요.</p>'
  return `<table><thead><tr>${table.columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${table.columns.map((column) => `<td>${escapeHtml(row[column.key] || '—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}

function openEditor(index) {
  editing = index
  const item = profile.items[index]
  draftTable = structuredClone(parseTable(item))
  $('#item-title').value = item.title
  $('#item-icon').value = normalizeIconKey(item.icon, item.slotOrder ?? index)
  $('#schema-editor').classList.toggle('hidden', item.type !== 'CUSTOM')
  renderIconPicker(item, index)
  renderColumnEditor()
  renderRecordEditor()
  $('#editor').showModal()
}

function renderIconPicker(item, index) {
  const selectedKey = normalizeIconKey($('#item-icon').value, item.slotOrder ?? index)
  $('#item-icon-preview').innerHTML = iconMarkup(selectedKey, item.slotOrder ?? index)
  $('#item-icon-button').onclick = () => openIconEditor(item.slotOrder ?? index)
}

function openIconEditor(slotIndex = 0) {
  iconPickerPage = Math.max(0, Math.floor(equipmentIcons.findIndex((icon) => icon.key === normalizeIconKey($('#item-icon').value, slotIndex)) / 9))
  renderIconEditor(slotIndex)
  $('#icon-editor').showModal()
}

function renderIconEditor(slotIndex = 0) {
  const pageCount = Math.ceil(equipmentIcons.length / 9)
  iconPickerPage = Math.max(0, Math.min(pageCount - 1, iconPickerPage))
  const selectedKey = normalizeIconKey($('#item-icon').value, slotIndex)
  const choices = equipmentIcons.slice(iconPickerPage * 9, iconPickerPage * 9 + 9)
  $('#icon-grid').innerHTML = choices.map((icon) => `<button class="icon-choice ${icon.key === selectedKey ? 'is-selected' : ''}" type="button" data-icon="${icon.key}" aria-label="${icon.label} 선택">${iconMarkup(icon.key)}<span>${icon.label}</span></button>`).join('')
  $('#icon-page').textContent = `${iconPickerPage + 1} / ${pageCount}`
  $('#icon-prev').disabled = iconPickerPage === 0
  $('#icon-next').disabled = iconPickerPage >= pageCount - 1
  $('#icon-grid').querySelectorAll('.icon-choice').forEach((button) => {
    button.addEventListener('click', () => {
      $('#item-icon').value = button.dataset.icon
      $('#item-icon-preview').innerHTML = iconMarkup(button.dataset.icon, slotIndex)
      $('#icon-editor').close()
    })
  })
}

$('#icon-prev').addEventListener('click', () => {
  iconPickerPage -= 1
  renderIconEditor(profile.items[editing]?.slotOrder ?? editing)
})

$('#icon-next').addEventListener('click', () => {
  iconPickerPage += 1
  renderIconEditor(profile.items[editing]?.slotOrder ?? editing)
})

function renderColumnEditor() {
  $('#column-list').innerHTML = draftTable.columns.map((column, index) => `<div class="column-config" data-column="${index}">
    <span class="drag-handle" aria-hidden="true">⋮⋮</span>
    <input class="column-label" maxlength="20" value="${escapeHtml(column.label)}" aria-label="열 이름">
    <select class="column-type" aria-label="입력 형식">${inputTypes.map(([value, label]) => `<option value="${value}"${column.type === value ? ' selected' : ''}>${label}</option>`).join('')}</select>
    <button class="remove-column" type="button" aria-label="열 삭제">×</button>
  </div>`).join('')
  document.querySelectorAll('.column-config').forEach((config) => {
    const index = Number(config.dataset.column)
    config.querySelector('.column-label').addEventListener('input', (event) => { draftTable.columns[index].label = event.target.value })
    config.querySelector('.column-type').addEventListener('change', (event) => { draftTable.columns[index].type = event.target.value; renderRecordEditor() })
    config.querySelector('.remove-column').addEventListener('click', () => {
      if (draftTable.columns.length === 1) return notify('표에는 열이 하나 이상 필요합니다.')
      const [removed] = draftTable.columns.splice(index, 1)
      draftTable.rows.forEach((row) => delete row[removed.key])
      renderColumnEditor()
      renderRecordEditor()
    })
  })
}

$('#add-column').addEventListener('click', () => {
  const key = `custom_${Date.now()}`
  draftTable.columns.push({ key, label: `속성 ${draftTable.columns.length + 1}`, type: 'text' })
  renderColumnEditor()
  renderRecordEditor()
})

$('#add-row').addEventListener('click', () => {
  draftTable.rows.push({})
  renderRecordEditor()
  const lastCard = $('#record-table').querySelector('.spec-card:last-child')
  if (lastCard) lastCard.scrollIntoView({ behavior: 'smooth', block: 'center' })
})

function renderRecordEditor() {
  const body = draftTable.rows.length
    ? draftTable.rows.map((row, rowIndex) => `<article class="spec-card spec-row" data-row="${rowIndex}">
      <header><b>스펙 ${rowIndex + 1}</b><button class="remove-row" type="button" aria-label="스펙 ${rowIndex + 1} 삭제">×</button></header>
      <div class="spec-fields">${draftTable.columns.map((column) => `<label><span>${escapeHtml(column.label)}</span>${fieldMarkup(column, row[column.key])}</label>`).join('')}</div>
    </article>`).join('')
    : `<div class="empty-record"><b>아직 작성한 스펙이 없어요.</b><span>위의 ‘항목 추가’를 누르면 표 속성 아래에 입력 카드가 생겨요.</span></div>`
  $('#record-table').innerHTML = `<div class="spec-cards">${body}</div>`
  document.querySelectorAll('.spec-row[data-row]').forEach((card) => {
    const rowIndex = Number(card.dataset.row)
    card.querySelectorAll('[data-key]').forEach((input) => input.addEventListener('input', (event) => {
      draftTable.rows[rowIndex][event.target.dataset.key] = event.target.value
    }))
    card.querySelector('.remove-row').addEventListener('click', () => {
      draftTable.rows.splice(rowIndex, 1)
      renderRecordEditor()
    })
  })
}

function fieldMarkup(column, value = '') {
  const common = `data-key="${escapeHtml(column.key)}" aria-label="${escapeHtml(column.label)}"`
  return column.type === 'textarea'
    ? `<textarea ${common} rows="4" placeholder="${escapeHtml(column.label)}">${escapeHtml(value)}</textarea>`
    : `<input ${common} type="${column.type}" value="${escapeHtml(value)}" placeholder="${escapeHtml(column.label)}">`
}

$('#item-save').addEventListener('click', (event) => {
  event.preventDefault()
  const title = $('#item-title').value.trim()
  if (!title) return notify('장비 이름을 입력해 주세요.')
  draftTable.columns.forEach((column, index) => { column.label = column.label.trim() || `속성 ${index + 1}` })
  draftTable.rows = filledRows(draftTable)
  const content = JSON.stringify(draftTable)
  if (content.length > 10000) return notify('표 내용이 너무 많습니다. 일부 항목을 줄여 주세요.')
  Object.assign(profile.items[editing], {
    title,
    icon: normalizeIconKey($('#item-icon').value.trim(), profile.items[editing].slotOrder ?? editing),
    enhancement: draftTable.rows.length,
    content
  })
  $('#editor').close()
  renderMain()
  markDirty()
  notify(`${title} 장비가 +${draftTable.rows.length} 강화됐어요.`)
})

const exportMenu = $('.save-export')
const exportToggle = $('#export-toggle')

function closeExportMenu() {
  exportMenu.classList.remove('is-open')
  exportToggle.setAttribute('aria-expanded', 'false')
}

exportToggle.addEventListener('click', (event) => {
  event.stopPropagation()
  const willOpen = !exportMenu.classList.contains('is-open')
  exportMenu.classList.toggle('is-open', willOpen)
  exportToggle.setAttribute('aria-expanded', String(willOpen))
})

exportMenu.addEventListener('click', (event) => event.stopPropagation())
document.addEventListener('click', closeExportMenu)
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeExportMenu()
})

async function saveProfile() {
  refreshProgress()
  if (isPreview) {
    window.localStorage.setItem('resume-preview-profile', JSON.stringify(profile))
    return
  }
  const response = await fetch('/api/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile)
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.message || '저장하지 못했습니다.')
  }
  profile = await response.json()
}

$('#open-resume-export').addEventListener('click', () => {
  closeExportMenu()
  const hasResumeContent = profile.items.some((item) => filledRows(parseTable(item)).length)
  $('#document-export-status').textContent = hasResumeContent ? '' : '작성된 장비 기록이 없어요. 장비에 스펙을 추가한 뒤 저장해 주세요.'
  $('#document-export-dialog').showModal()
})

$('#open-cover-letter').addEventListener('click', async () => {
  closeExportMenu()
  await openCoverLetterScreen()
})

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function safeFilename(value) {
  return String(value || '문서').replace(/[\\/:*?"<>|]/g, '-').trim() || '문서'
}

function emptyCoverLetter() {
  return { title: '자기소개서', sections: [] }
}

function normalizeCoverLetter(data) {
  return {
    id: data?.id ?? null,
    title: String(data?.title || '자기소개서').slice(0, 100),
    updatedAt: data?.updatedAt || null,
    sections: Array.isArray(data?.sections)
      ? data.sections.slice(0, 20).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)).map((section, index) => ({
        id: section.id ?? null,
        prompt: String(section.prompt || '').slice(0, 200),
        content: String(section.content || '').slice(0, 20000),
        sortOrder: index
      }))
      : []
  }
}

async function openCoverLetterScreen() {
  show('#cover-letter')
  $('#cover-save-state').textContent = '불러오는 중...'
  $('#cover-section-list').innerHTML = '<div class="cover-loading">자기소개서를 불러오고 있어요...</div>'
  if (coverLetterLoaded) {
    renderCoverLetter()
    return
  }
  try {
    if (isPreview) {
      const previewData = window.localStorage.getItem('resume-preview-cover-letter')
      coverLetter = previewData ? normalizeCoverLetter(JSON.parse(previewData)) : emptyCoverLetter()
    } else {
      const response = await fetch('/api/cover-letter')
      if (response.status === 404) coverLetter = emptyCoverLetter()
      else {
        if (!response.ok) throw new Error(await apiErrorMessage(response, '자기소개서를 불러오지 못했어요.'))
        coverLetter = normalizeCoverLetter(await response.json())
      }
    }
    coverLetterLoaded = true
    coverLetterDirty = false
    renderCoverLetter()
  } catch (error) {
    coverLetter = emptyCoverLetter()
    renderCoverLetter()
    $('#cover-save-state').textContent = '불러오기 실패'
    notify(error.message)
  }
}

function renderCoverLetter() {
  $('#cover-title').value = coverLetter.title
  const list = $('#cover-section-list')
  list.innerHTML = coverLetter.sections.length
    ? coverLetter.sections.map((section, index) => `<article class="cover-question-card" data-cover-index="${index}" draggable="true">
      <header>
        <span class="cover-drag" title="끌어서 순서 변경">⠿</span>
        <b>문항 ${index + 1}</b>
        <div class="cover-order-actions">
          <button type="button" data-cover-move="-1" ${index === 0 ? 'disabled' : ''} aria-label="문항 ${index + 1} 위로 이동">↑</button>
          <button type="button" data-cover-move="1" ${index === coverLetter.sections.length - 1 ? 'disabled' : ''} aria-label="문항 ${index + 1} 아래로 이동">↓</button>
          <button type="button" class="cover-delete" aria-label="문항 ${index + 1} 삭제">삭제</button>
        </div>
      </header>
      <label class="cover-prompt-field"><span>문항 제목 <small>${section.prompt.length}/200</small></span><input data-cover-field="prompt" maxlength="200" value="${escapeHtml(section.prompt)}" placeholder="예: 지원 동기와 입사 후 포부를 작성해 주세요."></label>
      <label class="cover-content-field"><span>답변 <small>${section.content.length.toLocaleString()}/20,000</small></span><textarea data-cover-field="content" maxlength="20000" placeholder="경험과 결과가 구체적으로 드러나도록 작성해 보세요.">${escapeHtml(section.content)}</textarea></label>
    </article>`).join('')
    : `<div class="cover-empty"><span>＋</span><b>아직 작성한 문항이 없어요</b><p>문항 추가를 눌러 첫 번째 자기소개서 답변을 시작해 보세요.</p></div>`

  list.querySelectorAll('.cover-question-card').forEach((card) => {
    const index = Number(card.dataset.coverIndex)
    card.querySelectorAll('[data-cover-field]').forEach((field) => field.addEventListener('input', (event) => {
      coverLetter.sections[index][event.target.dataset.coverField] = event.target.value
      const counter = event.target.closest('label').querySelector('small')
      counter.textContent = event.target.dataset.coverField === 'content'
        ? `${event.target.value.length.toLocaleString()}/20,000`
        : `${event.target.value.length}/200`
      markCoverLetterDirty()
    }))
    card.querySelectorAll('[data-cover-move]').forEach((button) => button.addEventListener('click', () => moveCoverSection(index, Number(button.dataset.coverMove))))
    card.querySelector('.cover-delete').addEventListener('click', () => {
      coverLetter.sections.splice(index, 1)
      renderCoverLetter()
      markCoverLetterDirty()
      notify('자기소개서 문항을 삭제했어요.')
    })
    card.addEventListener('dragstart', (event) => {
      draggedCoverSection = index
      card.classList.add('is-dragging')
      event.dataTransfer?.setData('text/plain', String(index))
    })
    card.addEventListener('dragend', () => {
      draggedCoverSection = -1
      card.classList.remove('is-dragging')
    })
    card.addEventListener('dragover', (event) => event.preventDefault())
    card.addEventListener('drop', (event) => {
      event.preventDefault()
      if (draggedCoverSection < 0 || draggedCoverSection === index) return
      const [section] = coverLetter.sections.splice(draggedCoverSection, 1)
      coverLetter.sections.splice(index, 0, section)
      draggedCoverSection = -1
      renderCoverLetter()
      markCoverLetterDirty()
    })
  })
  $('#cover-save-state').textContent = coverLetterDirty ? '자동 저장 대기 중' : coverLetter.updatedAt ? '저장 완료' : '새 자기소개서'
}

function moveCoverSection(index, direction) {
  const target = index + direction
  if (target < 0 || target >= coverLetter.sections.length) return
  const [section] = coverLetter.sections.splice(index, 1)
  coverLetter.sections.splice(target, 0, section)
  renderCoverLetter()
  markCoverLetterDirty()
}

function coverValidationMessage(forDownload = false) {
  if (!coverLetter.title.trim()) return '자기소개서 제목을 입력해 주세요.'
  if (coverLetter.sections.some((section) => !section.prompt.trim())) return '비어 있는 문항 제목을 입력해 주세요.'
  if (forDownload && !coverLetter.sections.length) return '저장할 자기소개서 문항이 없어요.'
  if (forDownload && !coverLetter.sections.some((section) => section.content.trim())) return '자기소개서 답변을 하나 이상 작성해 주세요.'
  return ''
}

function coverLetterPayload() {
  return {
    title: coverLetter.title.trim(),
    sections: coverLetter.sections.map((section, index) => ({
      prompt: section.prompt.trim(),
      content: section.content,
      sortOrder: index
    }))
  }
}

function markCoverLetterDirty() {
  coverLetterDirty = true
  window.clearTimeout(coverSaveTimer)
  const validation = coverValidationMessage(false)
  $('#cover-save-state').textContent = validation || '자동 저장 대기 중'
  if (!validation) coverSaveTimer = window.setTimeout(() => flushCoverLetterSave(), 700)
}

async function flushCoverLetterSave({ forDownload = false } = {}) {
  window.clearTimeout(coverSaveTimer)
  const validation = coverValidationMessage(forDownload)
  if (validation) {
    $('#cover-save-state').textContent = validation
    if (forDownload) notify(validation)
    return false
  }
  if (coverSavePromise) {
    try { await coverSavePromise } catch (_) {}
    return coverLetterDirty ? flushCoverLetterSave({ forDownload }) : true
  }
  if (!coverLetterDirty && coverLetter.updatedAt) return true
  const payload = coverLetterPayload()
  const snapshot = JSON.stringify(payload)
  $('#cover-save-state').textContent = '자동 저장 중...'
  coverSavePromise = (async () => {
    if (isPreview) {
      window.localStorage.setItem('resume-preview-cover-letter', snapshot)
      return { ...payload, updatedAt: new Date().toISOString() }
    }
    const response = await fetch('/api/cover-letter', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: snapshot
    })
    if (!response.ok) throw new Error(await apiErrorMessage(response, '자기소개서를 저장하지 못했어요.'))
    return response.json()
  })()
  try {
    const saved = await coverSavePromise
    if (JSON.stringify(coverLetterPayload()) === snapshot) {
      coverLetter = normalizeCoverLetter(saved)
      coverLetterDirty = false
      $('#cover-save-state').textContent = '입력 즉시 저장됨'
    } else {
      coverLetterDirty = true
      markCoverLetterDirty()
    }
    return true
  } catch (error) {
    coverLetterDirty = true
    $('#cover-save-state').textContent = '자동 저장 실패'
    notify(error.message)
    return false
  } finally {
    coverSavePromise = null
  }
}

async function flushProfileBeforeDownload() {
  window.clearTimeout(autoSaveTimer)
  while (autoSaveInFlight) await new Promise((resolve) => window.setTimeout(resolve, 60))
  await saveProfile()
  $('#save-state').textContent = '입력 즉시 저장됨'
}

async function apiErrorMessage(response, fallback) {
  const body = await response.json().catch(() => ({}))
  if (response.status === 401) return '로그인이 만료되었습니다. 다시 로그인해 주세요.'
  if (response.status === 404) return body.message || '저장된 문서 내용을 찾을 수 없어요.'
  if (response.status >= 500) return body.message || '서버에서 문서를 만들지 못했어요. 잠시 후 다시 시도해 주세요.'
  return body.message || fallback
}

async function downloadGeneratedDocument(kind, format, button) {
  const isCoverLetter = kind === 'cover-letter'
  const hasResumeContent = profile.items.some((item) => filledRows(parseTable(item)).length)
  if (!isCoverLetter && !hasResumeContent) {
    const message = '작성된 장비 기록이 없어 이력서를 만들 수 없어요.'
    $('#document-export-status').textContent = message
    notify(message)
    return
  }
  const originalText = button.textContent
  button.disabled = true
  button.textContent = '준비 중...'
  try {
    if (isPreview) throw new Error('미리보기에서는 서버 문서를 다운로드할 수 없어요. 로그인 후 이용해 주세요.')
    if (isCoverLetter) {
      const saved = await flushCoverLetterSave({ forDownload: true })
      if (!saved) return
    } else await flushProfileBeforeDownload()
    const response = await fetch(`/api/documents/${kind}.${format}`)
    if (!response.ok) throw new Error(await apiErrorMessage(response, '문서를 다운로드하지 못했어요.'))
    const blob = await response.blob()
    if (!blob.size) throw new Error('다운로드한 문서가 비어 있어요. 다시 시도해 주세요.')
    const baseName = isCoverLetter ? coverLetter.title : `${profile.name}-이력서`
    downloadBlob(blob, `${safeFilename(baseName)}.${format}`)
    notify(`${format === 'pdf' ? 'PDF' : 'Word'} 문서를 저장했어요.`)
    if (!isCoverLetter) $('#document-export-dialog').close()
  } catch (error) {
    const target = isCoverLetter ? $('#cover-save-state') : $('#document-export-status')
    target.textContent = error.message
    notify(error.message)
  } finally {
    button.disabled = false
    button.textContent = originalText
  }
}

$('#cover-title').addEventListener('input', (event) => {
  coverLetter.title = event.target.value
  markCoverLetterDirty()
})

$('#add-cover-section').addEventListener('click', () => {
  if (coverLetter.sections.length >= 20) return notify('자기소개서 문항은 최대 20개까지 추가할 수 있어요.')
  coverLetter.sections.push({ prompt: '', content: '', sortOrder: coverLetter.sections.length })
  renderCoverLetter()
  markCoverLetterDirty()
  window.setTimeout(() => $('#cover-section-list .cover-question-card:last-child input')?.focus(), 0)
})

$('#cover-back').addEventListener('click', async () => {
  if (coverLetterDirty && !coverValidationMessage(false)) await flushCoverLetterSave()
  battling = false
  $('#main').classList.remove('battle-warning', 'battle-mode', 'battle-victory', 'battle-defeat', 'battle-guide-hidden', 'skill-cast', 'skill-enhanced', 'enemy-stunned', 'hero-attacks', 'enemy-attacks', 'enemy-hit', 'basic-strike', 'basic-strike-1', 'basic-strike-2', 'basic-strike-3')
  renderMain()
})

document.querySelectorAll('[data-resume-format]').forEach((button) => button.addEventListener('click', () => downloadGeneratedDocument('resume', button.dataset.resumeFormat, button)))
document.querySelectorAll('[data-cover-format]').forEach((button) => button.addEventListener('click', () => downloadGeneratedDocument('cover-letter', button.dataset.coverFormat, button)))

function scheduleBattle() {
  if (battleTimer || battling || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  battleTimer = window.setTimeout(() => {
    battleTimer = null
    startBattle()
  }, 8000 + Math.random() * 5000)
}

function stopBattleLoop() {
  window.clearTimeout(battleTimer)
  window.clearInterval(enemyAttackTimer)
  window.clearTimeout(battleCleanupTimer)
  window.clearTimeout(basicStrikeTimer)
  window.clearTimeout(basicDamageTimer)
  window.clearTimeout(battleGuideTimer)
  autoSkillTimers.forEach((timer) => window.clearTimeout(timer))
  autoSkillTimers = []
  battleTimer = null
  enemyAttackTimer = null
  battleCleanupTimer = null
  basicStrikeTimer = null
  basicDamageTimer = null
  battleGuideTimer = null
  basicAttackQueue = 0
  basicAttackAnimating = false
}

function startBattle() {
  if (battling || $('#main').classList.contains('hidden')) return
  battling = true
  stopBattleLoop()
  const main = $('#main')
  const speech = $('#speech')
  const level = Number(profile.grade || 1)
  const enemyTier = Math.floor(Math.max(0, level) / 5)
  const enemyPool = enemyTypes.filter((enemy) => enemy.key !== lastEnemyKey)
  currentEnemy = enemyPool[Math.floor(Math.random() * enemyPool.length)] || enemyTypes[0]
  lastEnemyKey = currentEnemy.key
  const baseHp = 135 + level * 18 + enemyTier * 65
  const hpMultiplier = currentEnemy.hpMin + Math.random() * (currentEnemy.hpMax - currentEnemy.hpMin)
  enemyMaxHp = Math.round(baseHp * hpMultiplier)
  enemyHp = enemyMaxHp
  battleHeroHp = 100
  enemyStunnedUntil = 0
  basicAttackQueue = 0
  basicAttackAnimating = false
  basicComboStep = 0
  lastBasicAttack = 0
  $('#hero-hp').style.width = '100%'
  $('#enemy-hp').style.width = '100%'
  const enemyFighter = $('.enemy-fighter')
  enemyFighter.dataset.enemy = currentEnemy.key
  enemyFighter.querySelector('.battle-name').textContent = currentEnemy.name
  const enemyImage = enemyFighter.querySelector('.enemy-character')
  enemyImage.src = currentEnemy.asset
  enemyImage.alt = currentEnemy.name
  main.classList.remove('battle-guide-hidden', 'battle-victory', 'battle-defeat')
  $('#battle-guide').textContent = '준비! 스페이스바 또는 몬스터를 눌러 공격하세요.'
  main.classList.add('battle-warning')
  speech.textContent = `${currentEnemy.name} 등장! 직접 공격해서 물리쳐요!`
  playSound('warning')
  window.setTimeout(() => {
    if (!battling) return
    main.classList.remove('battle-warning')
    main.classList.add('battle-mode')
    $('#battle-guide').textContent = 'SPACE 또는 몬스터 터치로 기본 공격'
    battleGuideTimer = window.setTimeout(() => main.classList.add('battle-guide-hidden'), 2200)
    startEnemyCounterattack()
    startAutoSkills()
  }, 900)
}

function startEnemyCounterattack() {
  window.clearInterval(enemyAttackTimer)
  enemyAttackTimer = window.setInterval(() => {
    if (!battling || !$('#main').classList.contains('battle-mode') || Date.now() < enemyStunnedUntil) return
    const previousHp = battleHeroHp
    const levelBonus = Math.floor(Number(profile.grade || 1) / 8) * 2
    const damage = currentEnemy.damageMin + Math.floor(Math.random() * (currentEnemy.damageMax - currentEnemy.damageMin + 1)) + levelBonus
    battleHeroHp = Math.max(0, battleHeroHp - damage)
    $('#hero-hp').style.width = `${battleHeroHp}%`
    const receivedDamage = previousHp - battleHeroHp
    if (receivedDamage > 0) showCombatNumber('hero', `-${receivedDamage}`, 'received')
    if (receivedDamage > 0) playSound('hurt')
    playAttackAnimation('enemy')
    if (battleHeroHp === 0) finishDefeat()
  }, currentEnemy.attackEvery)
}

function startAutoSkills() {
  autoSkillTimers.forEach((timer) => window.clearTimeout(timer))
  autoSkillTimers = []
  const level = Number(profile.grade || 1)
  const skills = characterSkills[profile.characterKey] || characterSkills['character-1']
  skills.forEach((skill, index) => {
    if (level < skill.level) return
    const repeat = () => {
      if (!battling) return
      if ($('#main').classList.contains('battle-mode')) useSkill(index)
      const timer = window.setTimeout(repeat, 9000 + index * 3500)
      autoSkillTimers.push(timer)
    }
    const timer = window.setTimeout(repeat, 2300 + index * 2400)
    autoSkillTimers.push(timer)
  })
}

function basicAttack() {
  if (!battling || !$('#main').classList.contains('battle-mode')) return
  const now = performance.now()
  if (now - lastBasicAttack < 55) return
  lastBasicAttack = now
  basicAttackQueue = Math.min(4, basicAttackQueue + 1)
  processBasicAttackQueue()
}

function processBasicAttackQueue() {
  if (basicAttackAnimating || basicAttackQueue <= 0 || !battling || enemyHp <= 0) return
  basicAttackQueue -= 1
  basicAttackAnimating = true
  basicComboStep = (basicComboStep % 3) + 1
  const comboStep = basicComboStep
  const main = $('#main')
  const strikeClass = `basic-strike-${comboStep}`
  main.classList.remove('basic-strike', 'basic-strike-1', 'basic-strike-2', 'basic-strike-3')
  void main.offsetWidth
  main.classList.add('basic-strike', strikeClass)
  const level = Number(profile.grade || 1)
  basicDamageTimer = window.setTimeout(() => {
    dealEnemyDamage(7 + Math.floor(level / 6), `${comboStep}타`, 'basic')
  }, 105)
  basicStrikeTimer = window.setTimeout(() => {
    main.classList.remove('basic-strike', strikeClass)
    basicAttackAnimating = false
    processBasicAttackQueue()
  }, comboStep === 3 ? 330 : 265)
}

function useSkill(index) {
  const skills = characterSkills[profile.characterKey] || characterSkills['character-1']
  const skill = skills[index]
  const level = Number(profile.grade || 1)
  if (!skill || level < skill.level || !battling || !$('#main').classList.contains('battle-mode')) return
  const cooldownKey = `${profile.characterKey}:${index}`
  const remaining = (skillCooldowns.get(cooldownKey) || 0) - Date.now()
  if (remaining > 0) return
  const cooldown = 6000 + index * 2500
  skillCooldowns.set(cooldownKey, Date.now() + cooldown)
  const button = $(`[data-skill="${index}"]`)
  button?.classList.add('is-cooling')
  if (button) button.style.setProperty('--cooldown', `${cooldown}ms`)
  window.setTimeout(() => button?.classList.remove('is-cooling'), cooldown)
  const enhanced = level >= 20
  const levelBonus = 1 + Math.max(0, level - skill.level) * 0.025
  const damage = Math.round(skill.damage * levelBonus * (enhanced ? 1.45 : 1))
  const effect = $('#skill-effect')
  effect.textContent = ''
  effect.style.setProperty('--skill-color', skill.color)
  effect.dataset.effect = skill.effect
  const main = $('#main')
  main.style.setProperty('--skill-color', skill.color)
  main.classList.remove('skill-cast', 'skill-1', 'skill-2', 'skill-3', 'skill-enhanced')
  void main.offsetWidth
  main.classList.add('skill-cast', `skill-${index + 1}`)
  if (enhanced) main.classList.add('skill-enhanced')
  playSound(skill.effect === 'heal' ? 'skillHeal' : skill.effect === 'combo' ? 'skillCombo' : 'skillStun')
  applySkillEffect(skill, damage, enhanced, index)
  window.setTimeout(() => main.classList.remove('skill-cast', `skill-${index + 1}`, 'skill-enhanced'), 950)
}

function applySkillEffect(skill, damage, enhanced, index) {
  if (skill.effect === 'heal') {
    const heal = enhanced ? 25 : 15
    const previousHp = battleHeroHp
    battleHeroHp = Math.min(100, battleHeroHp + heal)
    $('#hero-hp').style.width = `${battleHeroHp}%`
    const recoveredHp = battleHeroHp - previousHp
    if (recoveredHp > 0) showCombatNumber('hero', `+${recoveredHp}`, 'heal')
    dealEnemyDamage(damage, `${skill.name} · 체력 +${heal}`, `skill-${index + 1}`)
    return
  }
  if (skill.effect === 'combo') {
    const hitCount = enhanced ? 5 : 3
    const hitDamage = Math.max(1, Math.round(damage / hitCount))
    for (let hit = 0; hit < hitCount; hit += 1) {
      const timer = window.setTimeout(() => dealEnemyDamage(hitDamage, `${skill.name} ${hit + 1}/${hitCount}`, `skill-${index + 1}`), hit * 170)
      autoSkillTimers.push(timer)
    }
    return
  }
  const stunDuration = enhanced ? 6000 : 4000
  enemyStunnedUntil = Date.now() + stunDuration
  $('#main').classList.add('enemy-stunned')
  window.setTimeout(() => $('#main').classList.remove('enemy-stunned'), stunDuration)
  dealEnemyDamage(damage, `${skill.name} · ${stunDuration / 1000}초 기절`, `skill-${index + 1}`)
}

function dealEnemyDamage(damage, label, attackType) {
  if (!battling || enemyHp <= 0) return
  enemyHp = Math.max(0, enemyHp - damage)
  $('#enemy-hp').style.width = `${(enemyHp / enemyMaxHp) * 100}%`
  showCombatNumber('enemy', `-${damage}`, 'damage')
  if (attackType === 'basic') playSound('basic')
  else if (String(attackType).startsWith('skill-')) playSound('skillHit')
  playAttackAnimation('hero', attackType)
  if (enemyHp === 0) finishBattle()
}

function showCombatNumber(target, value, kind) {
  const fighter = target === 'enemy' ? $('.enemy-fighter') : $('.hero-fighter')
  if (!fighter) return
  const number = document.createElement('span')
  combatNumberSequence += 1
  number.className = `combat-number ${kind}`
  number.textContent = value
  number.setAttribute('aria-hidden', 'true')
  number.style.setProperty('--combat-lane', `${((combatNumberSequence % 3) - 1) * 9}px`)
  fighter.appendChild(number)
  number.addEventListener('animationend', () => number.remove(), { once: true })
  window.setTimeout(() => number.remove(), 1200)
}

function playAttackAnimation(attacker, attackType = 'basic') {
  const main = $('#main')
  const attackerClass = attacker === 'hero' ? 'hero-attacks' : 'enemy-attacks'
  if (attacker === 'hero' && attackType === 'basic') {
    main.classList.remove('enemy-hit')
    void main.offsetWidth
    main.classList.add('enemy-hit')
    window.setTimeout(() => main.classList.remove('enemy-hit'), 150)
    return
  }
  main.classList.remove('hero-attacks', 'enemy-attacks')
  void main.offsetWidth
  main.classList.add(attackerClass)
  if (attackType === 'basic') $('#skill-effect').textContent = ''
  window.setTimeout(() => main.classList.remove(attackerClass), 560)
}

function finishBattle() {
  settleBattleTimers()
  const main = $('#main')
  main.classList.add('battle-victory')
  playSound('victory')
  $('#battle-guide').textContent = `승리! ${currentEnemy.name}을 물리쳤어요.`
  $('#speech').textContent = '승리! 멀리 날려버렸어요!'
  battleCleanupTimer = window.setTimeout(() => {
    resetBattleScene()
    $('#speech').textContent = '오늘도 한 칸 성장해 볼까요?'
    battling = false
    enemyHp = 0
    scheduleBattle()
  }, 2300)
}

function finishDefeat() {
  if (!battling) return
  settleBattleTimers()
  battling = false
  const main = $('#main')
  main.classList.add('battle-defeat', 'battle-guide-hidden')
  playSound('defeat')
  $('#battle-guide').textContent = '패배... 다음에는 더 강해져서 다시 도전해요.'
  main.classList.remove('battle-guide-hidden')
  $('#speech').textContent = '패배했어요... 스펙을 쌓고 다시 도전해요.'
  battleCleanupTimer = window.setTimeout(() => {
    resetBattleScene()
    $('#speech').textContent = '오늘도 한 칸 성장해 볼까요?'
    battleHeroHp = 100
    $('#hero-hp').style.width = '100%'
    scheduleBattle()
  }, 2800)
}

function settleBattleTimers() {
  window.clearInterval(enemyAttackTimer)
  autoSkillTimers.forEach((timer) => window.clearTimeout(timer))
  autoSkillTimers = []
  window.clearTimeout(basicStrikeTimer)
  window.clearTimeout(basicDamageTimer)
  window.clearTimeout(battleGuideTimer)
  basicAttackQueue = 0
  basicAttackAnimating = false
  enemyAttackTimer = null
  basicStrikeTimer = null
  basicDamageTimer = null
  battleGuideTimer = null
}

function resetBattleScene() {
  $('#main').classList.remove('battle-warning', 'battle-mode', 'battle-victory', 'battle-defeat', 'battle-guide-hidden', 'skill-cast', 'skill-1', 'skill-2', 'skill-3', 'skill-enhanced', 'enemy-stunned', 'hero-attacks', 'enemy-attacks', 'basic-attack', 'basic-strike', 'basic-strike-1', 'basic-strike-2', 'basic-strike-3', 'enemy-hit')
}

$('.enemy-fighter').addEventListener('pointerdown', (event) => {
  event.preventDefault()
  basicAttack()
})

$('#skill-bar').addEventListener('click', (event) => {
  const button = event.target.closest('[data-skill]')
  if (!button) return
  const skills = characterSkills[profile.characterKey] || characterSkills['character-1']
  const skill = skills[Number(button.dataset.skill)]
  notify(`${skill.name}: ${skill.description} 전투 중 자동으로 발동해요.`)
})

document.addEventListener('keydown', (event) => {
  if (event.code !== 'Space' || event.target.matches('input, textarea, select') || document.querySelector('dialog[open]')) return
  event.preventDefault()
  basicAttack()
})

function notify(message) {
  const toast = $('#toast')
  toast.textContent = message
  toast.classList.add('show')
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600)
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
}

load()
