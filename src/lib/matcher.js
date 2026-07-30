import knowledge from '../data/knowledge.js'

// Lowercase, strip punctuation, collapse whitespace.
function clean(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function normalize(text) {
  const cleaned = clean(text)
  return cleaned ? cleaned.split(' ') : []
}

function scoreIntent(intent, query, tokens) {
  let score = 0
  for (const keyword of intent.keywords) {
    const key = clean(keyword)
    if (!key) continue
    if (query.includes(key)) {
      score += key.split(' ').length * 2
    } else if (key.length >= 4 && tokens.some((token) => token.startsWith(key))) {
      score += 1
    }
  }
  return intent.keywords.length ? score / intent.keywords.length : 0
}

export function matchIntent(query) {
  const normalized = clean(query)
  if (!normalized) return null
  const tokens = normalized.split(' ')

  let best = null
  let bestScore = 0
  for (const intent of knowledge) {
    const score = scoreIntent(intent, normalized, tokens)
    if (score > bestScore) {
      bestScore = score
      best = intent
    }
  }

  if (!best || bestScore === 0) return null
  return { intent: best, confidence: Math.min(1, bestScore) }
}

export function relatedQuestions(intentId, count = 3) {
  const current = knowledge.find((intent) => intent.id === intentId)
  const others = knowledge.filter((intent) => intent.id !== intentId)
  const sameService = current
    ? others.filter((intent) => intent.serviceId === current.serviceId)
    : []
  const rest = others.filter((intent) => !sameService.includes(intent))
  return [...sameService, ...rest].slice(0, count)
}

export function suggestedQuestions(count = 6) {
  const step = Math.max(1, Math.floor(knowledge.length / count))
  const picked = []
  for (let i = 0; i < knowledge.length && picked.length < count; i += step) {
    picked.push(knowledge[i])
  }
  for (const intent of knowledge) {
    if (picked.length >= count) break
    if (!picked.includes(intent)) picked.push(intent)
  }
  return picked
}
