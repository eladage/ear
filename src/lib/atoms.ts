import { atom } from 'jotai'
import { DEFAULT_VOLUME } from './audio'

export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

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
