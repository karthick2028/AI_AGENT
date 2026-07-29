import api from './api'

/**
 * productivityService
 *
 * Pure rule-based engine — no async, no imports, no side effects.
 * All inputs are plain numbers. Returns a score from 0 to 100
 * plus a full per-component breakdown so callers can explain the result.
 *
 * ── Scoring model ────────────────────────────────────────────────
 *
 *  Component            Weight   Logic
 *  ─────────────────────────────────────────────────────────────────
 *  Completion rate       40 pts  completed / (completed + pending + overdue)
 *  Overdue penalty      -25 pts  −25 × (overdue / total), floored at −25
 *  Pending load         -15 pts  −15 × (pending  / total), floored at −15
 *  Meeting attendance    20 pts  attended / expected, capped at 20
 *
 *  Raw sum is clamped to [0, 100] and rounded to the nearest integer.
 *
 * ── Grade thresholds ─────────────────────────────────────────────
 *  90–100  Excellent
 *  75–89   Good
 *  55–74   Average
 *  35–54   Below Average
 *   0–34   Poor
 */

// ── Weight constants ──────────────────────────────────────────────
const W_COMPLETION  =  40
const W_OVERDUE     = -25
const W_PENDING     = -15
const W_MEETINGS    =  20

// ── Grade map ─────────────────────────────────────────────────────
const GRADES = [
  { min: 90, label: 'Excellent',     color: '#4ADE80' },
  { min: 75, label: 'Good',          color: '#3B82F6' },
  { min: 55, label: 'Average',       color: '#FACC15' },
  { min: 35, label: 'Below Average', color: '#F97316' },
  { min:  0, label: 'Poor',          color: '#F87171' },
]

/**
 * Resolve the grade object for a given score.
 * @param {number} score  0–100
 */
export function getGrade(score) {
  return GRADES.find((g) => score >= g.min) ?? GRADES[GRADES.length - 1]
}

/**
 * Calculate the productivity score.
 *
 * @param {{
 *   completed:        number,   tasks fully done
 *   pending:          number,   tasks not yet started or in-progress
 *   overdue:          number,   tasks past their due date and not completed
 *   meetingsAttended: number,   meetings the user actually joined
 *   meetingsExpected: number,   total meetings scheduled (defaults to attended if omitted)
 * }} inputs
 *
 * @returns {{
 *   score:      number,          final 0–100 integer
 *   grade:      { label, color },
 *   breakdown: {
 *     completion:  { raw, points, weight },
 *     overdue:     { raw, points, weight },
 *     pending:     { raw, points, weight },
 *     meetings:    { raw, points, weight },
 *   },
 *   inputs:     object,          echo of validated inputs
 * }}
 */
export function calculateProductivityScore({
  completed        = 0,
  pending          = 0,
  overdue          = 0,
  meetingsAttended = 0,
  meetingsExpected = 0,
} = {}) {

  // ── Input validation ────────────────────────────────────────────
  const safe = (n) => Math.max(0, Math.floor(Number(n) || 0))

  const c  = safe(completed)
  const p  = safe(pending)
  const o  = safe(overdue)
  const ma = safe(meetingsAttended)
  // If caller omits expected, treat attended as 100 % attendance
  const me = safe(meetingsExpected) || ma

  const total = c + p + o   // total task volume

  // ── Component 1: completion rate (0 → +40) ──────────────────────
  const completionRatio  = total > 0 ? c / total : 0
  const completionPoints = completionRatio * W_COMPLETION

  // ── Component 2: overdue penalty (0 → −25) ──────────────────────
  const overdueRatio  = total > 0 ? o / total : 0
  const overduePoints = overdueRatio * W_OVERDUE   // negative

  // ── Component 3: pending load penalty (0 → −15) ─────────────────
  const pendingRatio  = total > 0 ? p / total : 0
  const pendingPoints = pendingRatio * W_PENDING   // negative

  // ── Component 4: meeting attendance (0 → +20) ───────────────────
  const meetingRatio  = me > 0 ? Math.min(ma / me, 1) : 0
  const meetingPoints = meetingRatio * W_MEETINGS

  // ── Final score ──────────────────────────────────────────────────
  const raw   = completionPoints + overduePoints + pendingPoints + meetingPoints
  const score = Math.round(Math.min(100, Math.max(0, raw)))

  return {
    score,
    grade: getGrade(score),
    breakdown: {
      completion: {
        raw:    completionRatio,
        points: +completionPoints.toFixed(2),
        weight: W_COMPLETION,
      },
      overdue: {
        raw:    overdueRatio,
        points: +overduePoints.toFixed(2),
        weight: W_OVERDUE,
      },
      pending: {
        raw:    pendingRatio,
        points: +pendingPoints.toFixed(2),
        weight: W_PENDING,
      },
      meetings: {
        raw:    meetingRatio,
        points: +meetingPoints.toFixed(2),
        weight: W_MEETINGS,
      },
    },
    inputs: { completed: c, pending: p, overdue: o, meetingsAttended: ma, meetingsExpected: me },
  }
}

/**
 * POST /api/v1/productivity/score
 * Calculate score from explicit counts (no auth required).
 */
export async function fetchProductivityScore({
  completed        = 0,
  pending          = 0,
  overdue          = 0,
  meetingsAttended = 0,
  meetingsExpected = 0,
} = {}) {
  return api.post('/api/v1/productivity/score', {
    completed,
    pending,
    overdue,
    meetings_attended: meetingsAttended,
    meetings_expected: meetingsExpected,
  })
}

/**
 * GET /api/v1/productivity/score
 * Auto-calculate score from the authenticated user's tasks.
 */
export async function fetchMyProductivityScore() {
  return api.get('/api/v1/productivity/score')
}
