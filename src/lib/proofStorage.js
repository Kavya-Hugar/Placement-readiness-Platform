/**
 * localStorage for Proof + Final Submission — prp_final_submission
 */

import { areAllTestsPassed } from './testChecklistStorage'

const STORAGE_KEY = 'prp_final_submission'

const DEFAULT_STEPS = [
  { id: 1, label: 'Landing page' },
  { id: 2, label: 'Dashboard' },
  { id: 3, label: 'Analyze flow' },
  { id: 4, label: 'Results + skill extraction' },
  { id: 5, label: 'History + persistence' },
  { id: 6, label: 'Company Intel + Round Mapping' },
  { id: 7, label: 'Test Checklist (10/10)' },
  { id: 8, label: 'Ship' },
]

export function isValidUrl(str) {
  if (!str || typeof str !== 'string') return false
  const trimmed = str.trim()
  if (trimmed.length === 0) return false
  try {
    const url = new URL(trimmed)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function getProofSubmission() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return {
        stepStatus: {},
        lovableLink: '',
        githubLink: '',
        deployedLink: '',
      }
    }
    const parsed = JSON.parse(raw)
    return {
      stepStatus: parsed.stepStatus || {},
      lovableLink: typeof parsed.lovableLink === 'string' ? parsed.lovableLink : '',
      githubLink: typeof parsed.githubLink === 'string' ? parsed.githubLink : '',
      deployedLink: typeof parsed.deployedLink === 'string' ? parsed.deployedLink : '',
    }
  } catch (e) {
    return {
      stepStatus: {},
      lovableLink: '',
      githubLink: '',
      deployedLink: '',
    }
  }
}

export function setProofSubmission(data) {
  try {
    const current = getProofSubmission()
    const merged = {
      stepStatus: { ...current.stepStatus, ...(data.stepStatus || {}) },
      lovableLink: data.lovableLink !== undefined ? String(data.lovableLink).trim() : current.lovableLink,
      githubLink: data.githubLink !== undefined ? String(data.githubLink).trim() : current.githubLink,
      deployedLink: data.deployedLink !== undefined ? String(data.deployedLink).trim() : current.deployedLink,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
    return merged
  } catch (e) {
    return null
  }
}

export function toggleStep(stepId) {
  const current = getProofSubmission()
  const next = { ...current.stepStatus, [stepId]: !current.stepStatus[stepId] }
  setProofSubmission({ stepStatus: next })
  return next
}

export function getStepLabels() {
  return DEFAULT_STEPS
}

export function areAllStepsCompleted() {
  const { stepStatus } = getProofSubmission()
  return DEFAULT_STEPS.every((s) => !!stepStatus[s.id])
}

export function areAllProofLinksProvided() {
  const { lovableLink, githubLink, deployedLink } = getProofSubmission()
  return isValidUrl(lovableLink) && isValidUrl(githubLink) && isValidUrl(deployedLink)
}

export function isShippedStatus() {
  return areAllStepsCompleted() && areAllTestsPassed() && areAllProofLinksProvided()
}
