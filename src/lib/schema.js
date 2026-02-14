/**
 * Standard Analysis Entry Schema — normalization and validation.
 */

const SKILL_CATEGORIES = ['coreCS', 'languages', 'web', 'data', 'cloud', 'testing', 'other']
const OTHER_FALLBACK = ['Communication', 'Problem solving', 'Basic coding', 'Projects']

function emptyExtractedSkills() {
  return Object.fromEntries(SKILL_CATEGORIES.map((k) => [k, []]))
}

function toFlatExtractedSkills(legacy) {
  const out = emptyExtractedSkills()
  if (!legacy || typeof legacy !== 'object') return out

  const map = {
    coreCS: 'coreCS',
    languages: 'languages',
    web: 'web',
    data: 'data',
    cloudDevOps: 'cloud',
    cloud: 'cloud',
    testing: 'testing',
    general: 'other',
  }

  for (const [k, v] of Object.entries(legacy)) {
    const arr = Array.isArray(v) ? v : (v?.skills && Array.isArray(v.skills) ? v.skills : [])
    const target = map[k] || (SKILL_CATEGORIES.includes(k) ? k : null)
    if (target && arr.length > 0) {
      out[target] = [...(out[target] || []), ...arr]
    }
  }

  const hasAnyTechnical = SKILL_CATEGORIES.filter((c) => c !== 'other').some((c) => (out[c] || []).length > 0)
  if (!hasAnyTechnical) {
    out.other = [...OTHER_FALLBACK]
  }

  return out
}

function toRoundMapping(legacy) {
  if (!Array.isArray(legacy)) return []
  return legacy.map((r) => ({
    roundTitle: r.roundTitle ?? `${r.round ?? ''}: ${r.title ?? ''}`.trim(),
    focusAreas: Array.isArray(r.focusAreas) ? r.focusAreas : (r.title ? [r.title] : []),
    whyItMatters: r.whyItMatters ?? r.why ?? '',
  }))
}

function toChecklist(legacy) {
  if (!Array.isArray(legacy)) return []
  return legacy.map((r) => ({
    roundTitle: r.roundTitle ?? r.round ?? '',
    items: Array.isArray(r.items) ? r.items : [],
  }))
}

function toPlan7Days(legacy) {
  if (!Array.isArray(legacy)) return []
  return legacy.map((r) => ({
    day: r.day ?? r.days ?? '',
    focus: r.focus ?? r.title ?? '',
    tasks: Array.isArray(r.tasks) ? r.tasks : (Array.isArray(r.items) ? r.items : []),
  }))
}

export function normalizeEntry(raw) {
  const now = new Date().toISOString()
  const extractedSkills = toFlatExtractedSkills(raw?.extractedSkills)
  const roundMapping = toRoundMapping(raw?.roundMapping)
  const checklist = toChecklist(raw?.checklist)
  const plan7Days = toPlan7Days(raw?.plan7Days ?? raw?.plan)
  const questions = Array.isArray(raw?.questions) ? raw.questions : []
  const baseScore = typeof raw?.baseScore === 'number' ? raw.baseScore : (typeof raw?.readinessScore === 'number' ? raw.readinessScore : 35)
  const skillConfidenceMap = raw?.skillConfidenceMap && typeof raw.skillConfidenceMap === 'object' ? raw.skillConfidenceMap : {}

  const allSkills = SKILL_CATEGORIES.flatMap((c) => extractedSkills[c] || [])
  let finalScore = baseScore
  for (const s of allSkills) {
    const status = skillConfidenceMap[s] || 'practice'
    finalScore += status === 'know' ? 2 : -2
  }
  finalScore = Math.max(0, Math.min(100, finalScore))

  return {
    id: raw?.id || `analysis_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    createdAt: raw?.createdAt || now,
    company: typeof raw?.company === 'string' ? raw.company : '',
    role: typeof raw?.role === 'string' ? raw.role : '',
    jdText: typeof raw?.jdText === 'string' ? raw.jdText : '',
    extractedSkills,
    roundMapping,
    checklist,
    plan7Days,
    questions,
    baseScore,
    skillConfidenceMap,
    finalScore,
    updatedAt: raw?.updatedAt || now,
    companyIntel: raw?.companyIntel ?? null,
  }
}

export function validateEntry(entry) {
  if (!entry || typeof entry !== 'object') return { valid: false, error: 'Invalid entry' }
  if (!entry.id || typeof entry.id !== 'string') return { valid: false, error: 'Missing id' }
  if (typeof entry.jdText !== 'string') return { valid: false, error: 'Invalid jdText' }
  if (!entry.extractedSkills || typeof entry.extractedSkills !== 'object') return { valid: false, error: 'Invalid extractedSkills' }
  if (entry.roundMapping != null && !Array.isArray(entry.roundMapping)) return { valid: false, error: 'Invalid roundMapping' }
  const hasChecklist = Array.isArray(entry.checklist)
  const hasPlan = Array.isArray(entry.plan7Days) || Array.isArray(entry.plan)
  if (!hasChecklist) return { valid: false, error: 'Invalid checklist' }
  if (!hasPlan) return { valid: false, error: 'Invalid plan' }
  if (!Array.isArray(entry.questions)) return { valid: false, error: 'Invalid questions' }
  const hasScore = typeof entry.baseScore === 'number' || typeof entry.readinessScore === 'number'
  if (!hasScore) return { valid: false, error: 'Invalid score' }
  if (!entry.createdAt) return { valid: false, error: 'Missing createdAt' }
  return { valid: true }
}

export function computeFinalScore(baseScore, skillConfidenceMap, allSkills) {
  let score = baseScore
  for (const s of allSkills) {
    const status = skillConfidenceMap[s] || 'practice'
    score += status === 'know' ? 2 : -2
  }
  return Math.max(0, Math.min(100, score))
}

export { SKILL_CATEGORIES, OTHER_FALLBACK }
