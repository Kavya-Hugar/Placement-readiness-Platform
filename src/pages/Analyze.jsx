import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { runAnalysis } from '../lib/skillExtractor'
import { saveAnalysis } from '../lib/storage'
import { Sparkles } from 'lucide-react'

export default function Analyze() {
  const navigate = useNavigate()
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [jdText, setJdText] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [jdWarning, setJdWarning] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setJdWarning('')
    if (!jdText.trim()) {
      setError('Please enter the job description text.')
      return
    }
    setJdWarning(jdText.trim().length < 200 ? 'This JD is too short to analyze deeply. Paste full JD for better output.' : '')
    setIsAnalyzing(true)
    try {
      const analysis = runAnalysis({ company, role, jdText })
      const entry = {
        company: company.trim(),
        role: role.trim(),
        jdText,
        ...analysis,
      }
      const saved = saveAnalysis(entry)
      if (saved) {
        navigate('/dashboard/results', { state: { analysis: saved } })
      } else {
        setError('Could not save analysis. Try again.')
      }
    } catch (err) {
      setError('Analysis failed. Please try again.')
      console.error(err)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Analyze Job Description</h2>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Paste JD for skill extraction
          </CardTitle>
          <p className="text-sm text-gray-600">
            Enter the job description to extract skills, generate a preparation plan, and get a readiness score.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
                  Company (optional)
                </label>
                <input
                  id="company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Google, Microsoft"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                  Role (optional)
                </label>
                <input
                  id="role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. SDE Intern, Full Stack Developer"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
            <div>
              <label htmlFor="jd" className="block text-sm font-medium text-gray-700 mb-1">
                Job Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="jd"
                rows={12}
                required
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste the full job description here..."
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary resize-y"
              />
            </div>
            {jdWarning && (
              <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2">
                {jdWarning}
              </p>
            )}
            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}
            <button
              type="submit"
              disabled={isAnalyzing}
              className="px-6 py-2.5 rounded-lg bg-primary text-white font-medium hover:bg-primary-dark disabled:opacity-60 transition-colors"
            >
              {isAnalyzing ? 'Analyzing...' : 'Analyze'}
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
