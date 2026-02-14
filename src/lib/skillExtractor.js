/**
 * Skill extraction and analysis logic — heuristic, no external APIs.
 */

import { generateCompanyIntel, generateRoundMapping } from './companyIntel'

const SKILL_CATEGORIES = {
  coreCS: {
    label: 'Core CS',
    keywords: ['DSA', 'OOP', 'DBMS', 'OS', 'Networks', 'Data Structures', 'Algorithms', 'Object Oriented'],
  },
  languages: {
    label: 'Languages',
    keywords: ['Java', 'Python', 'JavaScript', 'TypeScript', 'C', 'C++', 'C#', 'Go', 'Rust', 'Kotlin', 'Swift', 'Ruby'],
  },
  web: {
    label: 'Web',
    keywords: ['React', 'Next.js', 'Node.js', 'Express', 'REST', 'GraphQL', 'Angular', 'Vue', 'HTML', 'CSS'],
  },
  data: {
    label: 'Data',
    keywords: ['SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'NoSQL', 'Elasticsearch'],
  },
  cloudDevOps: {
    label: 'Cloud/DevOps',
    keywords: ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Terraform', 'Jenkins'],
  },
  testing: {
    label: 'Testing',
    keywords: ['Selenium', 'Cypress', 'Playwright', 'JUnit', 'PyTest', 'Jest', 'Mocha'],
  },
}

const CATEGORY_IDS = Object.keys(SKILL_CATEGORIES)

export function extractSkills(jdText) {
  const text = (jdText || '').toLowerCase()
  const extractedSkills = {}
  const allDetected = []

  for (const [catId, cat] of Object.entries(SKILL_CATEGORIES)) {
    const found = []
    for (const kw of cat.keywords) {
      const regex = new RegExp(`\\b${kw.replace(/[.+*?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
      if (regex.test(text)) {
        found.push(kw)
        allDetected.push(kw)
      }
    }
    if (found.length > 0) {
      extractedSkills[catId] = { label: cat.label, skills: found }
    }
  }

  if (allDetected.length === 0) {
    extractedSkills.other = { label: 'Other', skills: ['Communication', 'Problem solving', 'Basic coding', 'Projects'] }
  }

  return extractedSkills
}

export function generateReadinessScore({ company, role, jdText, categoryCount }) {
  let score = 35
  score += Math.min(categoryCount * 5, 30)
  if (company && company.trim().length > 0) score += 10
  if (role && role.trim().length > 0) score += 10
  if (jdText && jdText.length > 800) score += 10
  return Math.min(score, 100)
}

const ROUND_TEMPLATES = {
  round1: [
    'Practice quantitative aptitude (time & work, profit/loss, percentages)',
    'Brush up logical reasoning (sequences, syllogisms)',
    'Review verbal ability basics',
    'Take timed aptitude mock tests',
    'Practice mental math and shortcuts',
    'Review company-specific aptitude patterns',
    'Time yourself on sample papers',
    'Identify weak areas in basics',
  ],
  round2: (skills) => {
    const items = [
      'Solve DSA problems (arrays, strings, trees)',
      'Practice coding on whiteboard/online IDE',
      'Review core CS: OS, DBMS, Networks',
      'Prepare OOP concepts with examples',
      'Practice system design basics (if applicable)',
      'Review time/space complexity analysis',
      'Solve at least 5 problems daily',
    ]
    if (skills.data) items.push('Revise SQL queries and DB concepts')
    if (skills.coreCS) items.push('Deep dive into OS and Networks')
    return items.slice(0, 8)
  },
  round3: (skills) => {
    const items = [
      'Prepare 2-3 project stories with STAR format',
      'Align resume points with JD requirements',
      'Practice explaining tech stack choices',
      'Prepare "tell me about yourself" (2 min)',
      'List challenges faced and how you solved them',
    ]
    if (skills.web) items.push('Prepare React/Node/frontend deep-dive answers')
    if (skills.languages) items.push('Review language-specific concepts')
    if (skills.data) items.push('Prepare DB design and query optimization answers')
    return items.slice(0, 8)
  },
  round4: [
    'Prepare HR questions (strengths, weaknesses, goals)',
    'Research company culture and values',
    'Prepare "Why this company?" and "Why you?"',
    'Practice behavioral questions (STAR)',
    'Prepare salary expectations (if applicable)',
    'Dress appropriately and test tech setup',
    'Prepare questions to ask interviewer',
  ],
}

export function generateChecklist(extractedSkills) {
  const hasCategory = (id) => {
    const v = extractedSkills?.[id]
    return Array.isArray(v) ? v.length > 0 : !!(v?.skills?.length)
  }
  return [
    {
      round: 'Round 1: Aptitude / Basics',
      items: ROUND_TEMPLATES.round1.slice(0, 7),
    },
    {
      round: 'Round 2: DSA + Core CS',
      items: ROUND_TEMPLATES.round2(extractedSkills),
    },
    {
      round: 'Round 3: Tech interview (projects + stack)',
      items: ROUND_TEMPLATES.round3(extractedSkills),
    },
    {
      round: 'Round 4: Managerial / HR',
      items: ROUND_TEMPLATES.round4.slice(0, 7),
    },
  ]
}

const DAY_TEMPLATES = {
  '1-2': (skills) => {
    const items = ['Aptitude practice (quant + logical)', 'Core CS: OS, DBMS, Networks']
    if (skills.languages) items.push('Language basics revision')
    return items
  },
  '3-4': (skills) => {
    const items = ['DSA: arrays, strings, trees, graphs', 'Coding practice on platform']
    if (skills.coreCS) items.push('Core CS deep dive')
    return items
  },
  '5': (skills) => {
    const items = ['Project preparation and STAR stories', 'Resume alignment with JD']
    if (skills.web) items.push('Frontend/backend project revision')
    return items
  },
  '6': (skills) => {
    const items = ['Mock interview (tech + HR)', 'Practice explaining projects']
    if (skills.web) items.push('React/Node mock questions')
    return items
  },
  '7': (skills) => {
    const items = ['Revision of weak areas', 'Final mock and rest']
    return items
  },
}

export function generate7DayPlan(extractedSkills) {
  return [
    { days: 'Day 1–2', title: 'Basics + Core CS', items: DAY_TEMPLATES['1-2'](extractedSkills) },
    { days: 'Day 3–4', title: 'DSA + Coding practice', items: DAY_TEMPLATES['3-4'](extractedSkills) },
    { days: 'Day 5', title: 'Project + Resume alignment', items: DAY_TEMPLATES['5'](extractedSkills) },
    { days: 'Day 6', title: 'Mock interview questions', items: DAY_TEMPLATES['6'](extractedSkills) },
    { days: 'Day 7', title: 'Revision + Weak areas', items: DAY_TEMPLATES['7'](extractedSkills) },
  ]
}

const QUESTION_BANK = {
  coreCS: [
    'Explain process vs thread. When would you use multithreading?',
    'Explain indexing in databases and when it helps.',
    'How does an OS handle deadlock? Explain detection and prevention.',
    'Explain TCP vs UDP. When would you choose each?',
    'How would you optimize search in sorted data?',
  ],
  languages: [
    'Explain garbage collection in your primary language.',
    'What is the difference between pass-by-value and pass-by-reference?',
    'Explain polymorphism with a concrete example.',
  ],
  web: [
    'Explain React state management options (useState, Context, Redux).',
    'What is the virtual DOM and how does React use it?',
    'Explain REST vs GraphQL. When would you use each?',
    'How does Next.js SSR differ from client-side rendering?',
  ],
  data: [
    'Explain indexing and when it helps performance.',
    'When would you choose SQL vs NoSQL?',
    'Explain ACID properties with examples.',
    'How would you design a schema for a social feed?',
  ],
  cloudDevOps: [
    'Explain the difference between Docker and Kubernetes.',
    'How would you design a CI/CD pipeline?',
    'What AWS/GCP services would you use for a scalable web app?',
  ],
  testing: [
    'Explain unit vs integration testing. When to use each?',
    'How would you test an API endpoint?',
  ],
  general: [
    'Tell me about a challenging project and how you overcame obstacles.',
    'How do you stay updated with technology?',
    'Where do you see yourself in 5 years?',
  ],
}

export function generateQuestions(extractedSkills) {
  const questions = []
  const used = new Set()

  for (const catId of CATEGORY_IDS) {
    if (extractedSkills[catId] && QUESTION_BANK[catId]) {
      for (const q of QUESTION_BANK[catId]) {
        if (!used.has(q) && questions.length < 10) {
          questions.push(q)
          used.add(q)
        }
      }
    }
  }

  while (questions.length < 10 && QUESTION_BANK.general.length > 0) {
    const q = QUESTION_BANK.general[questions.length % QUESTION_BANK.general.length]
    if (!used.has(q)) {
      questions.push(q)
      used.add(q)
    } else break
  }

  return questions.slice(0, 10)
}

export function runAnalysis({ company, role, jdText }) {
  const extractedSkills = extractSkills(jdText)
  const categoryCount = Object.keys(extractedSkills).filter((k) => k !== 'other').length
  const readinessScore = generateReadinessScore({
    company,
    role,
    jdText,
    categoryCount,
  })
  const checklist = generateChecklist(extractedSkills)
  const plan = generate7DayPlan(extractedSkills)
  const questions = generateQuestions(extractedSkills)
  const companyIntel = generateCompanyIntel({ company, jdText })
  const roundMapping = generateRoundMapping({ company, extractedSkills })

  return {
    extractedSkills,
    checklist,
    plan,
    questions,
    readinessScore,
    categoryCount,
    companyIntel,
    roundMapping,
  }
}
