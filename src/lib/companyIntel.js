/**
 * Company Intel & Round Mapping — heuristic, no external APIs.
 */

const ENTERPRISE_NAMES = [
  'amazon', 'google', 'microsoft', 'meta', 'apple', 'netflix',
  'infosys', 'tcs', 'wipro', 'hcl', 'accenture', 'capgemini',
  'cognizant', 'ibm', 'oracle', 'sap', 'salesforce', 'adobe',
  'intel', 'cisco', 'vmware', 'dell', 'hp', 'qualcomm',
]

function normalizeCompany(name) {
  return (name || '').trim().toLowerCase()
}

export function getCompanySize(companyName) {
  const name = normalizeCompany(companyName)
  if (!name) return null
  for (const e of ENTERPRISE_NAMES) {
    if (name.includes(e) || e.includes(name)) return 'enterprise'
  }
  return 'startup' // unknown → Startup by default
}

export function inferIndustry(jdText, companyName) {
  const text = ((jdText || '') + ' ' + (companyName || '')).toLowerCase()
  if (/\b(fintech|banking|finance|payments)\b/.test(text)) return 'Fintech / Financial Services'
  if (/\b(healthcare|health|medical|pharma)\b/.test(text)) return 'Healthcare / Life Sciences'
  if (/\b(retail|ecommerce|e-commerce)\b/.test(text)) return 'Retail / E-commerce'
  if (/\b(education|edtech)\b/.test(text)) return 'Education / EdTech'
  if (/\b(logistics|supply chain)\b/.test(text)) return 'Logistics / Supply Chain'
  return 'Technology Services'
}

export function getTypicalHiringFocus(size) {
  if (size === 'enterprise') {
    return 'Structured DSA rounds, core CS fundamentals, and standardized aptitude. Strong emphasis on algorithms and system design.'
  }
  if (size === 'startup') {
    return 'Practical problem-solving and hands-on coding. Deeper focus on stack depth (React, Node, etc.) and culture fit.'
  }
  return 'Balance of fundamentals and practical skills.'
}

export function generateCompanyIntel({ company, jdText }) {
  if (!company?.trim()) return null
  const size = getCompanySize(company)
  const industry = inferIndustry(jdText, company)
  const hiringFocus = getTypicalHiringFocus(size)
  const sizeLabel = size === 'enterprise' ? 'Enterprise (2000+)' : size === 'mid' ? 'Mid-size (200–2000)' : 'Startup (<200)'
  return {
    companyName: company.trim(),
    industry,
    size,
    sizeLabel,
    hiringFocus,
  }
}

// Round mapping engine
const ROUND_WHY = {
  onlineTest: 'Filters candidates on speed and fundamentals. Practice timed coding and aptitude.',
  technicalDSA: 'Core technical depth. Be ready for whiteboard coding and complexity analysis.',
  techProjects: 'Proves real-world ability. Prepare project stories with STAR format.',
  systemDiscussion: 'Tests architectural thinking. Practice explaining trade-offs.',
  practicalCoding: 'Hands-on coding. Be ready to build or debug live.',
  cultureFit: 'Values alignment. Research the company and prepare behavioral stories.',
  hr: 'Final assessment of fit. Prepare strengths, weaknesses, and motivation.',
}

function getSkillsArray(extractedSkills, key) {
  const v = extractedSkills?.[key]
  return Array.isArray(v) ? v : (v?.skills && Array.isArray(v.skills) ? v.skills : [])
}

export function generateRoundMapping({ company, extractedSkills }) {
  const size = company?.trim() ? getCompanySize(company) : 'startup'
  const coreCS = getSkillsArray(extractedSkills, 'coreCS')
  const web = getSkillsArray(extractedSkills, 'web')
  const hasDSA = coreCS.length > 0
  const hasReactNode = web.length > 0 && web.some(s => /react|node|express/i.test(String(s)))

  if (size === 'enterprise' && hasDSA) {
    return [
      { round: 'Round 1', title: 'Online Test (DSA + Aptitude)', why: ROUND_WHY.onlineTest, focusAreas: ['DSA', 'Aptitude'] },
      { round: 'Round 2', title: 'Technical (DSA + Core CS)', why: ROUND_WHY.technicalDSA, focusAreas: ['DSA', 'Core CS'] },
      { round: 'Round 3', title: 'Tech + Projects', why: ROUND_WHY.techProjects, focusAreas: ['Projects', 'Stack'] },
      { round: 'Round 4', title: 'HR', why: ROUND_WHY.hr, focusAreas: ['HR'] },
    ]
  }

  if (size === 'startup' && hasReactNode) {
    return [
      { round: 'Round 1', title: 'Practical coding', why: ROUND_WHY.practicalCoding, focusAreas: ['Coding'] },
      { round: 'Round 2', title: 'System discussion', why: ROUND_WHY.systemDiscussion, focusAreas: ['System Design'] },
      { round: 'Round 3', title: 'Culture fit', why: ROUND_WHY.cultureFit, focusAreas: ['Culture'] },
    ]
  }

  if (size === 'enterprise') {
    return [
      { round: 'Round 1', title: 'Aptitude + Basics', why: ROUND_WHY.onlineTest, focusAreas: ['Aptitude'] },
      { round: 'Round 2', title: 'Technical (Core CS)', why: ROUND_WHY.technicalDSA, focusAreas: ['Core CS'] },
      { round: 'Round 3', title: 'Tech + Projects', why: ROUND_WHY.techProjects, focusAreas: ['Projects'] },
      { round: 'Round 4', title: 'HR', why: ROUND_WHY.hr, focusAreas: ['HR'] },
    ]
  }

  return [
    { round: 'Round 1', title: 'Coding / Technical', why: ROUND_WHY.practicalCoding, focusAreas: ['Coding'] },
    { round: 'Round 2', title: 'Projects + Stack', why: ROUND_WHY.techProjects, focusAreas: ['Projects'] },
    { round: 'Round 3', title: 'Culture fit / HR', why: ROUND_WHY.cultureFit, focusAreas: ['HR'] },
  ]
}
