/**
 * localStorage persistence for analysis history.
 */

import { normalizeEntry, validateEntry, computeFinalScore } from './schema'

const STORAGE_KEY = 'placement_prep_analysis_history'

export function saveAnalysis(entry) {
  const history = getHistory()
  const normalized = normalizeEntry(entry)
  const newEntry = {
    ...normalized,
    id: entry?.id || normalized.id,
    createdAt: entry?.createdAt || normalized.createdAt,
  }
  history.unshift(newEntry)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    return newEntry
  } catch (e) {
    console.warn('localStorage save failed:', e)
    return null
  }
}

function parseHistory(raw) {
  try {
    if (!raw) return { items: [], corrupted: [] }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { items: [], corrupted: [parsed] }
    const items = []
    const corrupted = []
    for (const e of parsed) {
      const { valid } = validateEntry(e)
      if (valid) {
        items.push(normalizeEntry(e))
      } else {
        corrupted.push(e)
      }
    }
    return { items, corrupted }
  } catch (e) {
    return { items: [], corrupted: [] }
  }
}

export function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const { items } = parseHistory(raw)
    return items
  } catch (e) {
    return []
  }
}

export function getHistoryWithCorruptionInfo() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const { items, corrupted } = parseHistory(raw)
    return { history: items, corruptedCount: corrupted.length }
  } catch (e) {
    return { history: [], corruptedCount: 0 }
  }
}

export function getAnalysisById(id) {
  const { history } = getHistoryWithCorruptionInfo()
  const entry = history.find((e) => e.id === id) || null
  return entry ? normalizeEntry(entry) : null
}

export function getLatestAnalysis() {
  const history = getHistory()
  return history.length > 0 ? normalizeEntry(history[0]) : null
}

export function updateAnalysis(id, updates) {
  const history = getHistory()
  const index = history.findIndex((e) => e.id === id)
  if (index === -1) return null

  const current = normalizeEntry(history[index])
  const skillConfidenceMap = updates.skillConfidenceMap ?? current.skillConfidenceMap
  const allSkills = Object.values(current.extractedSkills || {}).flat()
  const finalScore = computeFinalScore(current.baseScore, skillConfidenceMap, allSkills)
  const updated = {
    ...current,
    ...updates,
    skillConfidenceMap,
    finalScore,
    updatedAt: new Date().toISOString(),
  }
  history[index] = updated
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    return updated
  } catch (e) {
    console.warn('localStorage update failed:', e)
    return null
  }
}
