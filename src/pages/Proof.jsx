import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import {
  getProofSubmission,
  setProofSubmission,
  toggleStep,
  getStepLabels,
  isValidUrl,
  isShippedStatus,
} from '../lib/proofStorage'
import { Copy } from 'lucide-react'

function formatFinalSubmission(data) {
  const lines = [
    '------------------------------------------',
    'Placement Readiness Platform — Final Submission',
    '',
    `Lovable Project: ${data.lovableLink || '(not provided)'}`,
    `GitHub Repository: ${data.githubLink || '(not provided)'}`,
    `Live Deployment: ${data.deployedLink || '(not provided)'}`,
    '',
    'Core Capabilities:',
    '- JD skill extraction (deterministic)',
    '- Round mapping engine',
    '- 7-day prep plan',
    '- Interactive readiness scoring',
    '- History persistence',
    '------------------------------------------',
  ]
  return lines.join('\n')
}

export default function Proof() {
  const [data, setData] = useState(null)
  const [lovableLink, setLovableLink] = useState('')
  const [githubLink, setGithubLink] = useState('')
  const [deployedLink, setDeployedLink] = useState('')
  const [lovableError, setLovableError] = useState('')
  const [githubError, setGithubError] = useState('')
  const [deployedError, setDeployedError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const d = getProofSubmission()
    setData(d)
    setLovableLink(d.lovableLink)
    setGithubLink(d.githubLink)
    setDeployedLink(d.deployedLink)
  }, [])

  function handleStepToggle(stepId) {
    const next = toggleStep(stepId)
    setData((prev) => ({ ...prev, stepStatus: next }))
  }

  function validateAndSaveLink(field, value) {
    if (field === 'lovable') {
      setLovableLink(value)
      setLovableError(value.trim() ? (isValidUrl(value) ? '' : 'Enter a valid URL (http or https)') : '')
      setProofSubmission({ lovableLink: value })
    }
    if (field === 'github') {
      setGithubLink(value)
      setGithubError(value.trim() ? (isValidUrl(value) ? '' : 'Enter a valid URL (http or https)') : '')
      setProofSubmission({ githubLink: value })
    }
    if (field === 'deployed') {
      setDeployedLink(value)
      setDeployedError(value.trim() ? (isValidUrl(value) ? '' : 'Enter a valid URL (http or https)') : '')
      setProofSubmission({ deployedLink: value })
    }
    setData(getProofSubmission())
  }

  function handleCopySubmission() {
    const d = getProofSubmission()
    const text = formatFinalSubmission(d)
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const steps = getStepLabels()
  const shipped = isShippedStatus()

  if (!data) return null

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Proof & Submission</h1>
          <Link to="/dashboard" className="text-sm text-primary hover:text-primary-dark">
            ← Back to Dashboard
          </Link>
        </div>

        {/* Status badge */}
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">Status:</span>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  shipped
                    ? 'bg-green-100 text-green-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {shipped ? 'Shipped' : 'In Progress'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Completion message when Shipped */}
        {shipped && (
          <Card className="border-green-200 bg-green-50/50">
            <CardContent className="py-6">
              <p className="text-gray-800 text-center leading-relaxed whitespace-pre-line">
                You built a real product.{'\n'}
                Not a tutorial. Not a clone.{'\n'}
                A structured tool that solves a real problem.{'\n\n'}
                This is your proof of work.
              </p>
            </CardContent>
          </Card>
        )}

        {/* A) Step Completion Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Step Completion Overview</CardTitle>
            <p className="text-sm text-gray-600">
              Mark each step when completed.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {steps.map((step) => {
              const checked = !!data.stepStatus[step.id]
              return (
                <label
                  key={step.id}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleStepToggle(step.id)}
                    className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className={checked ? 'text-gray-900 font-medium' : 'text-gray-700'}>
                    {step.label}
                  </span>
                  <span className="text-sm text-gray-500">
                    {checked ? 'Completed' : 'Pending'}
                  </span>
                </label>
              )
            })}
          </CardContent>
        </Card>

        {/* B) Artifact Inputs */}
        <Card>
          <CardHeader>
            <CardTitle>Artifact Inputs (Required for Ship Status)</CardTitle>
            <p className="text-sm text-gray-600">
              Provide valid URLs for all three links.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="lovable" className="block text-sm font-medium text-gray-700 mb-1">
                Lovable Project Link
              </label>
              <input
                id="lovable"
                type="url"
                value={lovableLink}
                onChange={(e) => validateAndSaveLink('lovable', e.target.value)}
                onBlur={() => lovableLink.trim() && setLovableError(isValidUrl(lovableLink) ? '' : 'Enter a valid URL (http or https)')}
                placeholder="https://..."
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary ${
                  lovableError ? 'border-red-300' : 'border-gray-200'
                }`}
              />
              {lovableError && <p className="text-sm text-red-600 mt-1">{lovableError}</p>}
            </div>
            <div>
              <label htmlFor="github" className="block text-sm font-medium text-gray-700 mb-1">
                GitHub Repository Link
              </label>
              <input
                id="github"
                type="url"
                value={githubLink}
                onChange={(e) => validateAndSaveLink('github', e.target.value)}
                onBlur={() => githubLink.trim() && setGithubError(isValidUrl(githubLink) ? '' : 'Enter a valid URL (http or https)')}
                placeholder="https://github.com/..."
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary ${
                  githubError ? 'border-red-300' : 'border-gray-200'
                }`}
              />
              {githubError && <p className="text-sm text-red-600 mt-1">{githubError}</p>}
            </div>
            <div>
              <label htmlFor="deployed" className="block text-sm font-medium text-gray-700 mb-1">
                Deployed URL
              </label>
              <input
                id="deployed"
                type="url"
                value={deployedLink}
                onChange={(e) => validateAndSaveLink('deployed', e.target.value)}
                onBlur={() => deployedLink.trim() && setDeployedError(isValidUrl(deployedLink) ? '' : 'Enter a valid URL (http or https)')}
                placeholder="https://..."
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary ${
                  deployedError ? 'border-red-300' : 'border-gray-200'
                }`}
              />
              {deployedError && <p className="text-sm text-red-600 mt-1">{deployedError}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Copy Final Submission */}
        <Card>
          <CardHeader>
            <CardTitle>Final Submission Export</CardTitle>
            <p className="text-sm text-gray-600">
              Copy formatted submission text with all links and capabilities.
            </p>
          </CardHeader>
          <CardContent>
            <button
              onClick={handleCopySubmission}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary-dark"
            >
              <Copy className="w-4 h-4" />
              {copied ? 'Copied!' : 'Copy Final Submission'}
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
