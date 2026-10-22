import { atom } from 'jotai'
import { DEFAULT_VOLUME, INTERVALS, type IntervalName } from './audio'

export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

/** The intervals each level plays and offers as answers, each level adding to the one before */
const BEGINNER: IntervalName[] = ['Unison', 'Minor 3rd', 'Major 3rd', 'Perfect 4th', 'Perfect 5th']
const INTERMEDIATE: IntervalName[] = [...BEGINNER, 'Minor 2nd', 'Major 2nd']

export const LEVEL_INTERVALS: Record<Difficulty, readonly (typeof INTERVALS)[number][]> = {
  beginner: INTERVALS.filter((i) => BEGINNER.includes(i.name)),
  intermediate: INTERVALS.filter((i) => INTERMEDIATE.includes(i.name)),
  advanced: INTERVALS,
}

export interface SessionStats {
  correct: number
  incorrect: number
  streak: number
  bestStreak: number
}

export const difficultyAtom = atom<Difficulty>('beginner')

// Volume: 0–1 linear scale (1 = full volume)
export const volumeAtom = atom<number>(DEFAULT_VOLUME)

export const sessionStatsAtom = atom<SessionStats>({
  correct: 0,
  incorrect: 0,
  streak: 0,
  bestStreak: 0,
})
