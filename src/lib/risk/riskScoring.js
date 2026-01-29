const LEVEL_TO_SCORE = {
  low: 1,
  medium: 2,
  high: 3
}

export function toRiskLevelScore(level) {
  return LEVEL_TO_SCORE[level] || 0
}

export function computeRiskScore({ impact, likelihood }) {
  return toRiskLevelScore(impact) * toRiskLevelScore(likelihood)
}

export function scoreBand(score) {
  if (score >= 7) return 'high'
  if (score >= 4) return 'medium'
  if (score >= 1) return 'low'
  return 'unknown'
}
