import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { getHistoryWithCorruptionInfo } from '../lib/storage'
import { History as HistoryIcon } from 'lucide-react'

export default function History() {
  const navigate = useNavigate()
  const { history, corruptedCount } = getHistoryWithCorruptionInfo()

  function formatDate(iso) {
    try {
      const d = new Date(iso)
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return 'Unknown date'
    }
  }

  function openResult(entry) {
    navigate(`/dashboard/results?id=${entry.id}`)
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Analysis History</h2>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-primary" />
            Saved analyses
          </CardTitle>
          <p className="text-sm text-gray-600">
            Click an entry to view its results.
          </p>
        </CardHeader>
        <CardContent>
          {corruptedCount > 0 && (
            <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 mb-4">
              One saved entry couldn&apos;t be loaded. Create a new analysis.
            </p>
          )}
          {history.length === 0 ? (
            <p className="text-gray-600 py-8 text-center">
              No analyses yet. Go to Analyze and paste a job description to get started.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  onClick={() => openResult(entry)}
                  className="flex items-center justify-between py-4 px-3 -mx-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors first:pt-0"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {entry.company || 'No company'} — {entry.role || 'No role'}
                    </p>
                    <p className="text-sm text-gray-600">{formatDate(entry.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-primary">
                      {entry.finalScore ?? entry.readinessScore ?? 0}/100
                    </span>
                    <span className="text-gray-400">→</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
