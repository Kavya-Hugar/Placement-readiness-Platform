import { useLocation, useNavigate } from 'react-router-dom'
import { useCallback, useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { getAnalysisById, getLatestAnalysis, updateAnalysis } from '../lib/storage'
import { computeFinalScore } from '../lib/schema'
import { ArrowLeft, Copy, Download } from 'lucide-react'

const CATEGORY_LABELS = {
  coreCS: 'Core CS',
  languages: 'Languages',
  web: 'Web',
  data: 'Data',
  cloud: 'Cloud/DevOps',
  testing: 'Testing',
  other: 'Other',
}

function getAllSkills(extractedSkills) {
  const skills = []
  const raw = extractedSkills || {}
  for (const key of Object.keys(raw)) {
    const val = raw[key]
    const arr = Array.isArray(val) ? val : (val?.skills && Array.isArray(val.skills) ? val.skills : [])
    for (const s of arr) skills.push(s)
  }
  return skills
}

function formatPlanText(plan) {
  const p = plan?.plan7Days ?? plan
  if (!p?.length) return ''
  return p.map((d) => `${d.day ?? d.days}: ${d.focus ?? d.title}\n${((d.tasks ?? d.items) || []).map((i) => `  • ${i}`).join('\n')}`).join('\n\n')
}

function formatChecklistText(checklist) {
  if (!checklist?.length) return ''
  return checklist.map((r) => `${r.roundTitle ?? r.round}\n${(r.items || []).map((i) => `  □ ${i}`).join('\n')}`).join('\n\n')
}

function formatQuestionsText(questions) {
  if (!questions?.length) return ''
  return questions.map((q, i) => `${i + 1}. ${q}`).join('\n')
}

export default function Results() {
  const location = useLocation()
  const navigate = useNavigate()
  const [analysis, setAnalysis] = useState(null)
  const [skillConfidenceMap, setSkillConfidenceMap] = useState({})

  useEffect(() => {
    const id = new URLSearchParams(location.search).get('id')
    if (id) {
      const fromStorage = getAnalysisById(id)
      if (fromStorage) {
        setAnalysis(fromStorage)
        setSkillConfidenceMap(fromStorage.skillConfidenceMap || {})
        return
      }
    }
    if (location.state?.analysis) {
      const a = location.state.analysis
      setAnalysis(a)
      setSkillConfidenceMap(a.skillConfidenceMap || {})
      return
    }
    const latest = getLatestAnalysis()
    if (latest) {
      setAnalysis(latest)
      setSkillConfidenceMap(latest.skillConfidenceMap || {})
    }
  }, [location.state, location.search])

  const persistConfidence = useCallback((newMap) => {
    if (!analysis?.id) return
    updateAnalysis(analysis.id, { skillConfidenceMap: newMap })
  }, [analysis?.id])

  function toggleSkill(skill) {
    const current = skillConfidenceMap[skill] || 'practice'
    const next = current === 'know' ? 'practice' : 'know'
    const newMap = { ...skillConfidenceMap, [skill]: next }
    setSkillConfidenceMap(newMap)
    persistConfidence(newMap)
  }

  const allSkills = getAllSkills(analysis?.extractedSkills)
  const baseScore = analysis?.baseScore ?? analysis?.readinessScore ?? 0
  const liveScore = analysis ? computeFinalScore(baseScore, skillConfidenceMap, allSkills) : 0

  const weakSkills = allSkills.filter((s) => (skillConfidenceMap[s] || 'practice') === 'practice').slice(0, 3)

  function copyToClipboard(text, label) {
    navigator.clipboard.writeText(text).then(() => {
      // Optional: show toast
    }).catch(() => {})
  }

  function handleCopyPlan() {
    copyToClipboard(formatPlanText(analysis?.plan7Days ?? analysis?.plan), '7-day plan')
  }

  function handleCopyChecklist() {
    copyToClipboard(formatChecklistText(analysis?.checklist), 'round checklist')
  }

  function handleCopyQuestions() {
    copyToClipboard(formatQuestionsText(analysis?.questions), '10 questions')
  }

  function handleDownloadTxt() {
    const intel = analysis?.companyIntel
    const mapping = analysis?.roundMapping
    const sections = [
      `Placement Prep — Analysis Results`,
      analysis?.company || role ? `${[analysis?.company, analysis?.role].filter(Boolean).join(' • ')}` : '',
      '',
    ]
    if (intel) {
      sections.push(
        '--- COMPANY INTEL ---',
        `Company: ${intel.companyName}`,
        `Industry: ${intel.industry}`,
        `Size: ${intel.sizeLabel}`,
        `Typical Hiring Focus: ${intel.hiringFocus}`,
        '',
        '(Demo Mode: Company intel generated heuristically.)',
        ''
      )
    }
    if (mapping?.length) {
      sections.push(
        '--- ROUND FLOW ---',
        ...mapping.map((r) => `${r.roundTitle ?? r.round ?? ''}: ${r.title ?? ''}\n  Why this round matters: ${r.whyItMatters ?? r.why ?? ''}`),
        ''
      )
    }
    sections.push(
      '--- READINESS SCORE ---',
      String(liveScore) + ' / 100',
      '',
      '--- KEY SKILLS ---',
      ...Object.entries(analysis?.extractedSkills || {}).flatMap(([key, val]) => {
        const arr = Array.isArray(val) ? val : (val?.skills || [])
        const label = CATEGORY_LABELS[key] ?? key
        return arr.length ? [`${label}:`, ...arr.map((s) => `  • ${s}`), ''] : []
      }),
      '--- ROUND-WISE CHECKLIST ---',
      formatChecklistText(analysis?.checklist),
      '',
      '--- 7-DAY PLAN ---',
      formatPlanText(analysis?.plan7Days ?? analysis?.plan),
      '',
      '--- 10 LIKELY QUESTIONS ---',
      formatQuestionsText(analysis?.questions),
    )
    const blob = new Blob([sections.join('\n')], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `placement-prep-analysis-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!analysis) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate('/dashboard/analyze')}
          className="flex items-center gap-2 text-primary hover:text-primary-dark"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Analyze
        </button>
        <Card>
          <CardContent className="py-12 text-center text-gray-600">
            No analysis found. Run an analysis first from the Analyze page.
          </CardContent>
        </Card>
      </div>
    )
  }

  const { extractedSkills, checklist, plan7Days, plan, questions, company, role } = analysis

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/dashboard/analyze')}
          className="flex items-center gap-2 text-primary hover:text-primary-dark"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Analyze
        </button>
        {(company || role) && (
          <p className="text-sm text-gray-600">
            {[company, role].filter(Boolean).join(' • ')}
          </p>
        )}
      </div>

      <h2 className="text-2xl font-bold text-gray-900">Analysis Results</h2>

      {/* Company Intel — only when company provided */}
      {company && analysis.companyIntel && (
        <Card>
          <CardHeader>
            <CardTitle>Company Intel</CardTitle>
            <p className="text-xs text-gray-500">Demo Mode: Company intel generated heuristically.</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Company</p>
                <p className="font-medium text-gray-900">{analysis.companyIntel.companyName}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Industry</p>
                <p className="text-gray-700">{analysis.companyIntel.industry}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Estimated Size</p>
                <p className="text-gray-700">{analysis.companyIntel.sizeLabel}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Typical Hiring Focus</p>
              <p className="text-gray-700">{analysis.companyIntel.hiringFocus}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Round Mapping — vertical timeline */}
      {analysis.roundMapping && analysis.roundMapping.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Round Flow</CardTitle>
            <p className="text-sm text-gray-600">Expected interview flow based on company and skills.</p>
          </CardHeader>
          <CardContent>
            <div className="relative">
              {analysis.roundMapping.map((r, i) => (
                <div key={i} className="flex gap-4 pb-6 last:pb-0">
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center text-sm font-semibold shrink-0">
                      {i + 1}
                    </div>
                    {i < analysis.roundMapping.length - 1 && (
                      <div className="w-0.5 flex-1 bg-gray-200 my-1 min-h-[24px]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{r.roundTitle ?? `${r.round ?? ''}: ${r.title ?? ''}`}</p>
                    <p className="text-sm text-gray-600 mt-1">Why this round matters: {r.whyItMatters ?? r.why}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Readiness Score — live */}
      <Card>
        <CardHeader>
          <CardTitle>Readiness Score</CardTitle>
          <p className="text-sm text-gray-600">Updates as you mark skills below.</p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full border-4 border-primary/30 flex items-center justify-center">
              <span className="text-2xl font-bold text-primary">{liveScore}</span>
            </div>
            <p className="text-gray-600">/ 100</p>
          </div>
        </CardContent>
      </Card>

      {/* Key Skills Extracted — interactive toggles */}
      <Card>
        <CardHeader>
          <CardTitle>Key Skills Extracted</CardTitle>
          <p className="text-sm text-gray-600">Mark each skill to update your readiness score.</p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {Object.entries(extractedSkills || {}).map(([catId, val]) => {
              const arr = Array.isArray(val) ? val : (val?.skills || [])
              if (arr.length === 0) return null
              const label = CATEGORY_LABELS[catId] ?? catId
              return (
              <div key={catId} className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {label}
                </p>
                <div className="flex flex-wrap gap-2">
                  {arr.map((s) => {
                    const status = skillConfidenceMap[s] || 'practice'
                    return (
                      <button
                        key={s}
                        onClick={() => toggleSkill(s)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                          status === 'know'
                            ? 'bg-primary/15 text-primary border-primary/30'
                            : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200'
                        }`}
                      >
                        <span>{s}</span>
                        <span className="text-xs opacity-80">
                          {status === 'know' ? 'I know this' : 'Need practice'}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )})}
          </div>
        </CardContent>
      </Card>

      {/* Round-wise Checklist */}
      <Card>
        <CardHeader>
          <CardTitle>Round-wise Preparation Checklist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {(checklist || []).map((round, i) => (
            <div key={i}>
              <p className="font-semibold text-gray-900 mb-2">{round.roundTitle ?? round.round}</p>
              <ul className="space-y-1">
                {(round.items || []).map((item, j) => (
                  <li key={j} className="flex items-start gap-2 text-gray-700">
                    <span className="text-primary mt-0.5">□</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 7-Day Plan */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>7-Day Plan</CardTitle>
          <button
            onClick={handleCopyPlan}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10 rounded-lg transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy 7-day plan
          </button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(plan7Days || plan || []).map((day, i) => (
              <div key={i} className="border-l-2 border-primary/30 pl-4">
                <p className="font-semibold text-gray-900">{day.day ?? day.days}: {day.focus ?? day.title}</p>
                <ul className="mt-2 space-y-1 text-gray-700">
                  {((day.tasks ?? day.items) || []).map((item, j) => (
                    <li key={j}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 10 Likely Questions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>10 Likely Interview Questions</CardTitle>
          <button
            onClick={handleCopyQuestions}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10 rounded-lg transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy 10 questions
          </button>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            {(questions || []).map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Export tools */}
      <Card>
        <CardHeader>
          <CardTitle>Export</CardTitle>
          <p className="text-sm text-gray-600">Copy sections or download everything as a text file.</p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <button
            onClick={handleCopyPlan}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy 7-day plan
          </button>
          <button
            onClick={handleCopyChecklist}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy round checklist
          </button>
          <button
            onClick={handleCopyQuestions}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy 10 questions
          </button>
          <button
            onClick={handleDownloadTxt}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-dark transition-colors"
          >
            <Download className="w-4 h-4" />
            Download as TXT
          </button>
        </CardContent>
      </Card>

      {/* Action Next box */}
      {weakSkills.length > 0 && (
        <Card className="border-primary/20 bg-primary/[0.03]">
          <CardHeader>
            <CardTitle className="text-base">Action Next</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-700">
              Top skills to focus on: <span className="font-medium">{weakSkills.join(', ')}</span>
            </p>
            <p className="text-sm text-gray-600">
              Start Day 1 plan now.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
