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
const PDFJS_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs'
const PDFJS_WORKER_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs'
const TESSERACT_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@7/dist/tesseract.esm.min.js'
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
let tooltipHideTimer
let importedText = ''
let isPreview = false
let autoSaveTimer
let autoSaveInFlight = false
let autoSavePending = false
let iconPickerPage = 0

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
      $('#name').focus()
    }, 720)
  })
})

$('#back-to-characters').addEventListener('click', () => {
  $('[data-step="name"]').classList.add('hidden')
  $('[data-step="character"]').classList.remove('hidden')
  document.querySelectorAll('[data-character]').forEach((option) => option.classList.remove('is-muted', 'is-picked'))
  selected = null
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
    if (Array.isArray(parsed)) return parsed.map(String).filter((goal) => goal.trim())
  } catch (_) {}
  return [value]
}

function renderGoals() {
  $('#goal-cloud').innerHTML = `${goals.map((goal, index) => `<button class="goal-bubble goal-${index % 6}" data-goal="${index}" type="button" aria-label="${escapeHtml(goal)} 수정"><span>${escapeHtml(goal)}</span></button>`).join('')}
    <button id="add-goal" class="goal-bubble add-goal goal-${goals.length % 6}" type="button"><b>＋</b><span>목표 추가</span></button>`
  document.querySelectorAll('[data-goal]').forEach((button) => button.addEventListener('click', () => openGoalEditor(Number(button.dataset.goal))))
  $('#add-goal').addEventListener('click', () => openGoalEditor(-1))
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
  const nextGoals = [...goals]
  if (editingGoal < 0) nextGoals.push(value)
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

$('#import').addEventListener('change', async (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  showImportProgress(file.name)
  try {
    importedText = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      ? await extractPdfText(file)
      : await file.text()
    if (!importedText.trim()) throw new Error('문서에서 읽을 수 있는 글자를 찾지 못했습니다.')
    $('#import-preview').value = importedText.trim()
    $('#import-progress').classList.add('hidden')
    $('#import-preview-label').classList.remove('hidden')
    $('#apply-import').disabled = false
    $('#import-description').textContent = '추출 결과를 확인하고 적용하세요. 필요한 부분은 직접 고칠 수 있습니다.'
  } catch (error) {
    $('#import-editor').close()
    notify(error.message || '파일을 불러오지 못했습니다.')
  } finally {
    event.target.value = ''
  }
})

function showImportProgress(filename) {
  importedText = ''
  $('#import-description').textContent = filename
  $('#import-progress').classList.remove('hidden')
  $('#import-preview-label').classList.add('hidden')
  $('#apply-import').disabled = true
  updateImportProgress(0, '문서를 준비하고 있어요.')
  $('#import-editor').showModal()
}

function updateImportProgress(progress, message, title = '문서를 읽는 중...') {
  $('#import-progress-title').textContent = title
  $('#import-progress-bar').style.width = `${Math.max(0, Math.min(100, progress))}%`
  $('#import-progress-message').textContent = message
}

async function extractPdfText(file) {
  updateImportProgress(8, 'PDF 분석 도구를 불러오고 있어요.')
  const pdfjs = await import(PDFJS_URL)
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise
  const pageCount = Math.min(pdf.numPages, 20)
  const textPages = []
  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    updateImportProgress(10 + (pageNumber / pageCount) * 35, `${pageNumber} / ${pageCount} 페이지의 글자를 추출하고 있어요.`)
    const page = await pdf.getPage(pageNumber)
    const content = await page.getTextContent()
    textPages.push(content.items.map((item) => item.str).join(' '))
  }
  const directText = textPages.join('\n\n').trim()
  if (directText.replace(/\s/g, '').length >= 80) {
    updateImportProgress(100, 'PDF 글자 추출을 완료했어요.', '텍스트 PDF 분석 완료')
    return directText
  }
  updateImportProgress(48, '스캔본으로 판단해 한국어·영어 OCR을 준비합니다.', '스캔 PDF 감지')
  const { createWorker } = await import(TESSERACT_URL)
  const worker = await createWorker(['kor', 'eng'], 1, {
    logger: (status) => {
      if (status.status === 'recognizing text') {
        const pageProgress = Number(status.progress || 0)
        updateImportProgress(50 + pageProgress * 45, `스캔 이미지에서 글자를 찾는 중 ${Math.round(pageProgress * 100)}%`, 'OCR 스캔 중')
      }
    }
  })
  const ocrPages = []
  try {
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      updateImportProgress(50, `${pageNumber} / ${pageCount} 페이지를 선명한 이미지로 변환 중이에요.`, 'OCR 스캔 중')
      const page = await pdf.getPage(pageNumber)
      const viewport = page.getViewport({ scale: 2.2 })
      const canvas = document.createElement('canvas')
      canvas.width = Math.floor(viewport.width)
      canvas.height = Math.floor(viewport.height)
      const context = canvas.getContext('2d', { alpha: false })
      await page.render({ canvasContext: context, viewport }).promise
      const result = await worker.recognize(canvas)
      ocrPages.push(result.data.text)
    }
  } finally {
    await worker.terminate()
  }
  updateImportProgress(100, '스캔 PDF의 글자를 모두 읽었어요.', 'OCR 완료')
  return ocrPages.join('\n\n').trim()
}

$('#apply-import').addEventListener('click', () => {
  const text = $('#import-preview').value.trim()
  if (!text) return notify('적용할 이력서 내용이 없습니다.')
  const restored = restoreResumeText(text)
  if (!restored) storeRawResume(text)
  refreshProgress()
  $('#import-editor').close()
  renderMain()
  markDirty()
  notify(restored ? 'TXT의 목표와 장비 표를 복원했어요.' : '추출한 원문을 커스텀 장비에 보관했어요.')
})

function restoreResumeText(text) {
  const lines = text.replace(/\r/g, '').split('\n')
  if (lines[0]?.trim() !== '자소서 키우기 이력서 TXT v1') return false
  const nameLine = lines.find((line) => line.startsWith('이름\t'))
  if (nameLine?.split('\t')[1]?.trim()) profile.name = nameLine.split('\t').slice(1).join('\t').trim().slice(0, 30)
  const goalStart = lines.indexOf('[목표]')
  const goalEnd = lines.indexOf('[/목표]')
  if (goalStart >= 0 && goalEnd > goalStart) {
    goals = lines.slice(goalStart + 1, goalEnd).filter((line) => line.startsWith('- ')).map((line) => line.slice(2).trim()).filter(Boolean)
    profile.goals = JSON.stringify(goals)
  }
  for (let index = 0; index < lines.length; index += 1) {
    if (!lines[index].startsWith('[장비]\t')) continue
    const [, slotText, type, title, icon] = lines[index].split('\t')
    const slotOrder = Number(slotText)
    const end = lines.indexOf('[/장비]', index + 1)
    if (end < 0 || !Number.isInteger(slotOrder) || slotOrder < 0 || slotOrder > 9) continue
    const labels = (lines[index + 1] || '').split('\t').filter(Boolean)
    const original = profile.items.find((item) => item.slotOrder === slotOrder)
    if (!original || !labels.length) continue
    const baseColumns = defaultColumns(type)
    const columns = labels.map((label, columnIndex) => {
      const matched = baseColumns.find((column) => column.label === label)
      return matched || { key: `imported_${columnIndex}`, label, type: 'text' }
    })
    const rows = lines.slice(index + 2, end).filter((line) => line.trim()).map((line) => {
      const values = line.split('\t')
      return Object.fromEntries(columns.map((column, columnIndex) => [column.key, values[columnIndex] || '']))
    })
    Object.assign(original, { type: types.includes(type) ? type : 'CUSTOM', title: (title || original.title).slice(0, 40), icon: normalizeIconKey(icon || original.icon, slotOrder), enhancement: rows.length, content: JSON.stringify({ version: 2, columns, rows }) })
    index = end
  }
  return true
}

function storeRawResume(text) {
  const target = profile.items.find((item) => item.type === 'CUSTOM') || profile.items[profile.items.length - 1]
  const columns = [{ key: 'source', label: '추출된 원문', type: 'textarea' }]
  const rows = [{ source: text.slice(0, 9000) }]
  Object.assign(target, { title: '불러온 이력서', icon: 'book', enhancement: 1, content: JSON.stringify({ version: 2, columns, rows }) })
}

function scheduleBattle() {
  if (battleTimer || battling || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  battleTimer = window.setTimeout(() => {
    battleTimer = null
    startBattle()
  }, 14000 + Math.random() * 10000)
}

function stopBattleLoop() {
  window.clearTimeout(battleTimer)
  battleTimer = null
}

function startBattle() {
  if (battling || $('#main').classList.contains('hidden')) return
  battling = true
  stopBattleLoop()
  const main = $('#main')
  const speech = $('#speech')
  $('#hero-hp').style.width = '100%'
  $('#enemy-hp').style.width = '100%'
  main.classList.add('battle-warning')
  speech.textContent = '앗, 방해 몬스터가 나타났어요!'
  window.setTimeout(() => {
    main.classList.remove('battle-warning')
    main.classList.add('battle-mode')
  }, 800)
  window.setTimeout(() => attack('hero', 58), 1800)
  window.setTimeout(() => attack('enemy', 72), 2700)
  window.setTimeout(() => attack('hero', 0), 3600)
  window.setTimeout(() => {
    main.classList.add('battle-victory')
    speech.textContent = '승리! 방해를 이겨내고 다시 출발해요.'
  }, 4300)
  window.setTimeout(() => {
    main.classList.remove('battle-mode', 'battle-victory')
    speech.textContent = '오늘도 한 칸 성장해 볼까요?'
    battling = false
    scheduleBattle()
  }, 5600)
}

function attack(attacker, remainingHp) {
  const main = $('#main')
  const attackerClass = attacker === 'hero' ? 'hero-attacks' : 'enemy-attacks'
  const target = attacker === 'hero' ? $('#enemy-hp') : $('#hero-hp')
  main.classList.remove('hero-attacks', 'enemy-attacks')
  void main.offsetWidth
  main.classList.add(attackerClass)
  target.style.width = `${remainingHp}%`
  window.setTimeout(() => main.classList.remove(attackerClass), 620)
}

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
