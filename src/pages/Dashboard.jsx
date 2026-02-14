import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts'
import { ChevronRight } from 'lucide-react'

// Overall Readiness — circular progress
function OverallReadiness() {
  const score = 72
  const max = 100
  const radius = 80
  const circumference = 2 * Math.PI * radius
  const progress = score / max
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <Card className="flex flex-col items-center justify-center">
      <CardHeader className="pb-2">
        <CardTitle>Overall Readiness</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="hsl(245, 58%, 90%)"
              strokeWidth="12"
            />
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="hsl(245, 58%, 51%)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-gray-900">{score}/{max}</span>
            <span className="text-sm text-gray-600">Readiness Score</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Skill Breakdown — radar chart
const skillData = [
  { subject: 'DSA', value: 75, fullMark: 100 },
  { subject: 'System Design', value: 60, fullMark: 100 },
  { subject: 'Communication', value: 80, fullMark: 100 },
  { subject: 'Resume', value: 85, fullMark: 100 },
  { subject: 'Aptitude', value: 70, fullMark: 100 },
]

function SkillBreakdown() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Skill Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={skillData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="hsl(245, 58%, 85%)" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: 'hsl(245, 58%, 40%)', fontSize: 12 }}
                tickLine={false}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fill: 'hsl(245, 58%, 60%)', fontSize: 10 }}
              />
              <Radar
                name="Score"
                dataKey="value"
                stroke="hsl(245, 58%, 51%)"
                fill="hsl(245, 58%, 51%)"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

// Continue Practice
function ContinuePractice() {
  const completed = 3
  const total = 10
  const progress = (completed / total) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Continue Practice</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-gray-900 font-medium">Dynamic Programming</p>
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>{completed}/{total} completed</span>
          </div>
          <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <button className="flex items-center gap-1 text-primary font-medium hover:text-primary-dark transition-colors">
          Continue <ChevronRight className="w-4 h-4" />
        </button>
      </CardContent>
    </Card>
  )
}

// Weekly Goals
const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const activeDays = [true, true, true, true, false, false, false] // Mon-Thu with activity

function WeeklyGoals() {
  const solved = 12
  const target = 20
  const progress = (solved / target) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Goals</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-gray-600 mb-2">
            Problems Solved: {solved}/{target} this week
          </p>
          <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <div className="flex justify-between gap-1">
          {weekDays.map((day, i) => (
            <div
              key={day}
              className={`flex-1 flex flex-col items-center gap-1 ${
                activeDays[i] ? 'opacity-100' : 'opacity-50'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                  activeDays[i]
                    ? 'bg-primary text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {day.charAt(0)}
              </div>
              <span className="text-xs text-gray-600">{day}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// Upcoming Assessments
const assessments = [
  { title: 'DSA Mock Test', time: 'Tomorrow, 10:00 AM' },
  { title: 'System Design Review', time: 'Wed, 2:00 PM' },
  { title: 'HR Interview Prep', time: 'Friday, 11:00 AM' },
]

function UpcomingAssessments() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Assessments</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-gray-100">
          {assessments.map((item, i) => (
            <li key={i} className="flex justify-between items-start py-4 first:pt-0 last:pb-0">
              <span className="font-medium text-gray-900">{item.title}</span>
              <span className="text-sm text-gray-600">{item.time}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <div className="flex items-center gap-4">
          <Link
            to="/prp/proof"
            className="text-sm text-primary hover:text-primary-dark"
          >
            Proof →
          </Link>
          <Link
            to="/prp/07-test"
            className="text-sm text-primary hover:text-primary-dark"
          >
            Test Checklist →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <OverallReadiness />
        <SkillBreakdown />
        <ContinuePractice />
        <WeeklyGoals />
        <UpcomingAssessments />
      </div>
    </div>
  )
}
