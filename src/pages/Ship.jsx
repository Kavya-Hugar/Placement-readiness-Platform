import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { areAllTestsPassed } from '../lib/testChecklistStorage'
import { Lock, Package } from 'lucide-react'

export default function Ship() {
  const navigate = useNavigate()
  const [unlocked, setUnlocked] = useState(false)

  useEffect(() => {
    setUnlocked(areAllTestsPassed())
    if (!areAllTestsPassed()) {
      const handler = () => setUnlocked(areAllTestsPassed())
      window.addEventListener('storage', handler)
      return () => window.removeEventListener('storage', handler)
    }
  }, [])

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-6">
        <div className="max-w-lg mx-auto space-y-6">
          <h1 className="text-2xl font-bold text-gray-900">Ship</h1>
          <Card className="border-amber-200 bg-amber-50/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Lock className="w-8 h-8 text-amber-600" />
                <div>
                  <CardTitle className="text-amber-800">Step locked</CardTitle>
                  <p className="text-sm text-amber-700 mt-1">
                    Complete all 10 tests in the Test Checklist before shipping.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Link
                to="/prp/07-test"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-primary-dark"
              >
                Go to Test Checklist
              </Link>
            </CardContent>
          </Card>
          <div className="flex items-center gap-4">
            <Link to="/prp/proof" className="text-sm text-primary hover:text-primary-dark">
              Proof →
            </Link>
            <Link to="/dashboard" className="text-sm text-primary hover:text-primary-dark">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-lg mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Ship</h1>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-primary" />
              <CardTitle>Ready to ship</CardTitle>
            </div>
            <p className="text-sm text-gray-600">
              All 10 tests passed. You are cleared for deployment.
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">
              Run <code className="px-2 py-0.5 bg-gray-100 rounded">npm run build</code> and deploy the <code className="px-2 py-0.5 bg-gray-100 rounded">dist</code> folder to your hosting provider.
            </p>
          </CardContent>
        </Card>
        <div className="flex items-center gap-4">
          <Link to="/prp/proof" className="text-sm text-primary hover:text-primary-dark">
            Proof →
          </Link>
          <Link to="/dashboard" className="text-sm text-primary hover:text-primary-dark">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
