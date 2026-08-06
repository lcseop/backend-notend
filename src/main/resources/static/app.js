const $ = (selector) => document.querySelector(selector)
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
  return { name: '모험가', characterKey: 'character-1', grade: 1, goals: JSON.stringify(['나만의 강점을 발견하기', '꾸준히 성장하는 개발자 되기', '팀과 함께 서비스를 완성하기']), items }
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
  profile = { name, characterKey: selected, grade: 1, goals: '', items: seedItems() }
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
  profile.grade = Math.min(99, Math.max(1, total + 1))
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
}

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
  $('#goal-cloud').innerHTML = `${goals.map((goal, index) => `<button class="goal-bubble goal-${index % 6}" data-goal="${index}" type="button" title="${escapeHtml(goal)}" aria-label="${escapeHtml(goal)} 수정"><span>${escapeHtml(goal)}</span></button>`).join('')}
    ${canAdd ? `<button id="add-goal" class="goal-bubble add-goal goal-${goals.length % 6}" type="button"><b>＋</b><span>목표 추가</span></button>` : ''}`
  document.querySelectorAll('[data-goal]').forEach((button) => button.addEventListener('click', () => openGoalEditor(Number(button.dataset.goal))))
  $('#add-goal')?.addEventListener('click', () => openGoalEditor(-1))
}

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

$('#export-txt').addEventListener('click', () => {
  const blob = new Blob(['\ufeff', buildResumeText()], { type: 'text/plain;charset=utf-8' })
  downloadBlob(blob, `${safeFilename(profile.name)}-이력서.txt`)
  notify('읽기 쉬운 TXT 이력서를 저장했어요.')
  closeExportMenu()
})

$('#export-pdf').addEventListener('click', () => {
  buildPrintResume()
  notify('인쇄 창에서 대상을 “PDF로 저장”으로 선택하세요.')
  window.setTimeout(() => window.print(), 120)
  closeExportMenu()
})

function buildResumeText() {
  const lines = [cleanTextCell(profile.name), '경력 · 경험 이력서', '='.repeat(62), '']
  if (goals.length) {
    lines.push('핵심 역량 및 목표')
    goals.forEach((goal) => lines.push(`- ${cleanTextCell(goal)}`))
    lines.push('')
  }
  resumeSections().forEach(({ title, table, rows }) => {
    lines.push(title, '-'.repeat(62))
    rows.forEach((row, rowIndex) => {
      const values = table.columns
        .map((column) => [column.label, cleanTextCell(row[column.key])])
        .filter(([, value]) => value)
      lines.push(`${rowIndex + 1}. ${values.slice(0, 2).map(([, value]) => value).join(' | ')}`)
      values.slice(2).forEach(([label, value]) => lines.push(`   ${label}: ${value}`))
      lines.push('')
    })
  })
  return lines.join('\n').trimEnd()
}

function resumeSections() {
  const order = { CAREER: 0, EDUCATION: 1, TRAINING: 2, CERTIFICATE: 3, LANGUAGE: 4, CUSTOM: 5 }
  const labels = { CAREER: '경력 및 경험', EDUCATION: '학력', TRAINING: '교육 및 연수', CERTIFICATE: '자격증', LANGUAGE: '어학', CUSTOM: '기타 경험' }
  return profile.items
    .map((item) => {
      const table = parseTable(item)
      const rows = filledRows(table).sort((a, b) => resumeDateValue(b) - resumeDateValue(a))
      return { item, table, rows, title: item.type === 'CUSTOM' ? cleanTextCell(item.title) : labels[item.type] }
    })
    .filter((section) => section.rows.length)
    .sort((a, b) => (order[a.item.type] ?? 9) - (order[b.item.type] ?? 9) || a.item.slotOrder - b.item.slotOrder)
}

function resumeDateValue(row) {
  const value = row.endDate || row.acquiredDate || row.graduateYear || row.startDate || row.startYear || ''
  return Number(String(value).replace(/\D/g, '').padEnd(8, '0')) || 0
}

function cleanTextCell(value) {
  return String(value ?? '').replace(/[\t\r\n]+/g, ' ').trim()
}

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
  return String(value || '모험가').replace(/[\\/:*?"<>|]/g, '-').trim()
}

function buildPrintResume() {
  const sections = resumeSections().map(({ title, table, rows }) => `<section class="resume-section"><h2>${escapeHtml(title)}</h2>${rows.map((row) => {
    const values = table.columns.map((column) => [column.label, cleanTextCell(row[column.key])]).filter(([, value]) => value)
    const heading = values.slice(0, 2).map(([, value]) => escapeHtml(value)).join(' <span>·</span> ')
    return `<article class="resume-entry"><h3>${heading}</h3><dl>${values.slice(2).map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl></article>`
  }).join('')}</section>`).join('')
  const summary = goals.length ? `<section class="resume-section resume-summary"><h2>핵심 역량 및 목표</h2><ul>${goals.map((goal) => `<li>${escapeHtml(goal)}</li>`).join('')}</ul></section>` : ''
  $('#print-resume').innerHTML = `<header><p>RESUME</p><h1>${escapeHtml(profile.name)}</h1><strong>경력 · 경험 이력서</strong></header>${summary}${sections}<footer>작성일 ${new Date().toLocaleDateString('ko-KR')}</footer>`
}

function scheduleBattle() {
  if (battleTimer || battling || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  battleTimer = window.setTimeout(() => {
    battleTimer = null
    startBattle()
  }, 13000 + Math.random() * 8000)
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
  enemyMaxHp = 150 + level * 20 + enemyTier * 75
  enemyHp = enemyMaxHp
  battleHeroHp = 100
  enemyStunnedUntil = 0
  basicAttackQueue = 0
  basicAttackAnimating = false
  basicComboStep = 0
  lastBasicAttack = 0
  $('#hero-hp').style.width = '100%'
  $('#enemy-hp').style.width = '100%'
  main.classList.remove('battle-guide-hidden')
  $('#battle-guide').textContent = '준비! 스페이스바 또는 몬스터를 눌러 공격하세요.'
  main.classList.add('battle-warning')
  speech.textContent = '직접 공격해서 방해 몬스터를 물리쳐요!'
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
    battleHeroHp = Math.max(35, battleHeroHp - 7)
    $('#hero-hp').style.width = `${battleHeroHp}%`
    const receivedDamage = previousHp - battleHeroHp
    if (receivedDamage > 0) showCombatNumber('hero', `-${receivedDamage}`, 'received')
    playAttackAnimation('enemy')
  }, 3600)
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
  const main = $('#main')
  main.classList.remove('skill-cast', 'skill-1', 'skill-2', 'skill-3', 'skill-enhanced')
  void main.offsetWidth
  main.classList.add('skill-cast', `skill-${index + 1}`)
  if (enhanced) main.classList.add('skill-enhanced')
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
  const main = $('#main')
  window.clearInterval(enemyAttackTimer)
  autoSkillTimers.forEach((timer) => window.clearTimeout(timer))
  autoSkillTimers = []
  window.clearTimeout(basicStrikeTimer)
  window.clearTimeout(basicDamageTimer)
  basicAttackQueue = 0
  basicAttackAnimating = false
  enemyAttackTimer = null
  main.classList.add('battle-victory')
  $('#battle-guide').textContent = '승리! 직접 방해 몬스터를 처치했어요.'
  $('#speech').textContent = '승리! 성장한 힘이 느껴져요.'
  battleCleanupTimer = window.setTimeout(() => {
    main.classList.remove('battle-mode', 'battle-victory', 'battle-guide-hidden', 'skill-cast', 'skill-1', 'skill-2', 'skill-3', 'skill-enhanced', 'enemy-stunned', 'basic-attack', 'basic-strike', 'basic-strike-1', 'basic-strike-2', 'basic-strike-3', 'enemy-hit')
    $('#speech').textContent = '오늘도 한 칸 성장해 볼까요?'
    battling = false
    enemyHp = 0
    scheduleBattle()
  }, 1900)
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
