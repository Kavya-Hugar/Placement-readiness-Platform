import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import {
  getTestChecklist,
  setTestChecklist,
  resetTestChecklist,
  areAllTestsPassed,
} from '../lib/testChecklistStorage'
import { CheckCircle2, RotateCcw } from 'lucide-react'

export default function TestChecklist() {
  const [items, setItems] = useState([])

  useEffect(() => {
    setItems(getTestChecklist())
  }, [])

  function handleToggle(id) {
    const next = items.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    setItems(next)
    setTestChecklist(next)
  }

  function handleReset() {
    setItems(resetTestChecklist())
  }

  const passed = items.filter((i) => i.checked).length
  const total = 10
  const allPassed = passed === total

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Test Checklist</h1>
          <div className="flex items-center gap-4">
            <Link
              to="/prp/proof"
              className="text-sm text-primary hover:text-primary-dark"
            >
              Proof →
            </Link>
            <Link
              to="/dashboard"
              className="text-sm text-primary hover:text-primary-dark"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Tests Passed: {passed} / {total}</CardTitle>
            {!allPassed && (
              <p className="text-sm text-amber-700 font-medium">
                Fix issues before shipping.
              </p>
            )}
          </CardHeader>
        </Card>

        {/* Checklist */}
        <Card>
          <CardHeader>
            <CardTitle>Verification Checklist</CardTitle>
            <p className="text-sm text-gray-600">
              Check each item after manually verifying the behavior.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {items.map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-3 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => handleToggle(item.id)}
                  className="mt-1 w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <div className="flex-1 min-w-0">
                  <span className={`font-medium ${item.checked ? 'text-gray-900' : 'text-gray-800'}`}>
                    {item.label}
                  </span>
                  {item.hint && (
                    <p className="text-sm text-gray-500 mt-1">
                      How to test: {item.hint}
                    </p>
                  )}
                </div>
                {item.checked && (
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                )}
              </label>
            ))}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <RotateCcw className="w-4 h-4" />
            Reset checklist
          </button>
          <Link
            to="/prp/08-ship"
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg ${
              allPassed
                ? 'bg-primary text-white hover:bg-primary-dark'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed pointer-events-none'
            }`}
          >
            Next: Ship
          </Link>
        </div>
      </div>
    </div>
  )
}
