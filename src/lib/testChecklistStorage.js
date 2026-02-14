/**
 * localStorage for Test Checklist — persists across sessions.
 */

const STORAGE_KEY = 'placement_prep_test_checklist'

const DEFAULT_ITEMS = [
  { id: 'jd-required', label: 'JD required validation works', hint: 'Submit Analyze form with empty JD — should show error.' },
  { id: 'short-jd', label: 'Short JD warning shows for <200 chars', hint: 'Paste JD under 200 chars — should show amber warning.' },
  { id: 'skills-extraction', label: 'Skills extraction groups correctly', hint: 'Analyze JD with DSA, React — skills grouped by category.' },
  { id: 'round-mapping', label: 'Round mapping changes based on company + skills', hint: 'Compare Amazon+DSA vs unknown+React — different round flows.' },
  { id: 'score-deterministic', label: 'Score calculation is deterministic', hint: 'Same inputs → same baseScore every time.' },
  { id: 'skill-toggles', label: 'Skill toggles update score live', hint: 'Mark skill as "I know" — score increases immediately.' },
  { id: 'persist-refresh', label: 'Changes persist after refresh', hint: 'Toggle skill, refresh page — selection retained.' },
  { id: 'history-saves', label: 'History saves and loads correctly', hint: 'Run analysis, go to History — entry appears with correct data.' },
  { id: 'export-buttons', label: 'Export buttons copy the correct content', hint: 'Copy 7-day plan — paste in notepad, verify format.' },
  { id: 'no-console-errors', label: 'No console errors on core pages', hint: 'Navigate Landing, Dashboard, Analyze, Results — check DevTools.' },
]

export function getTestChecklist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_ITEMS.map((item) => ({ ...item, checked: false }))
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return DEFAULT_ITEMS.map((item) => ({ ...item, checked: false }))
    return DEFAULT_ITEMS.map((d) => {
      const saved = parsed.find((p) => p.id === d.id)
      return { ...d, checked: !!saved?.checked }
    })
  } catch (e) {
    return DEFAULT_ITEMS.map((item) => ({ ...item, checked: false }))
  }
}

export function setTestChecklist(items) {
  try {
    const toSave = items.map(({ id, checked }) => ({ id, checked }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
    return true
  } catch (e) {
    return false
  }
}

export function toggleTestChecklistItem(id) {
  const items = getTestChecklist()
  const next = items.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
  setTestChecklist(next)
  return next
}

export function resetTestChecklist() {
  const items = DEFAULT_ITEMS.map((item) => ({ ...item, checked: false }))
  setTestChecklist(items)
  return items
}

export function areAllTestsPassed() {
  const items = getTestChecklist()
  return items.length === 10 && items.every((i) => i.checked)
}
