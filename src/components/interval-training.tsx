"use client";

import { useState, useCallback } from 'react'
import { useAtom } from 'jotai'
import { difficultyAtom, sessionStatsAtom } from '@/lib/atoms'
import { INTERVALS, playInterval, randomNote, randomInterval } from '@/lib/audio'
import { AppHeader } from '@/components/app-header'
import { DifficultyTile } from '@/components/difficulty-tile'
import { Choice, DrillTile, Feedback, ScoreLine, SessionTile, type Phase } from '@/components/drill'

const MAX_SEMITONES: Record<string, number> = {
  beginner:     7,
  intermediate: 11,
  advanced:     12,
}

export default function IntervalTraining() {
  const [difficulty] = useAtom(difficultyAtom)
  const [, setStats] = useAtom(sessionStatsAtom)

  const [phase, setPhase] = useState<Phase>('idle')
  const [currentRoot, setCurrentRoot] = useState('')
  const [currentInterval, setCurrentInterval] = useState<(typeof INTERVALS)[number] | null>(null)
  const [wrongGuesses, setWrongGuesses] = useState<Set<string>>(new Set())
  const [scoredThisRound, setScoredThisRound] = useState(false)

  const maxSemitones = MAX_SEMITONES[difficulty]
  const choices = INTERVALS.filter((i) => i.semitones <= maxSemitones)

  const startRound = useCallback(async () => {
    const root = randomNote(4)
    const interval = randomInterval(maxSemitones)
    setCurrentRoot(root)
    setCurrentInterval(interval)
    setWrongGuesses(new Set())
    setScoredThisRound(false)
    setPhase('listening')
    await playInterval(root, interval.semitones)
  }, [maxSemitones])

  const replay = useCallback(async () => {
    if (!currentRoot || !currentInterval) return
    await playInterval(currentRoot, currentInterval.semitones)
  }, [currentRoot, currentInterval])

  const handleAnswer = useCallback(
    async (name: string) => {
      if (phase !== 'listening' || !currentInterval) return

      const correct = name === currentInterval.name

      if (correct) {
        setPhase('answered')
        if (!scoredThisRound) {
          // Only award a correct point / streak increment if no wrong guesses
          const firstTry = wrongGuesses.size === 0
          setStats((prev) => {
            const streak = firstTry ? prev.streak + 1 : 0
            return {
              correct: prev.correct + 1,
              incorrect: prev.incorrect,
              streak,
              bestStreak: Math.max(prev.bestStreak, streak),
            }
          })
          setScoredThisRound(true)
        }
      } else {
        // Mark as wrong and replay the sound
        setWrongGuesses((prev) => new Set(prev).add(name))
        if (!scoredThisRound) {
          setStats((prev) => ({
            ...prev,
            incorrect: prev.incorrect + 1,
            streak: 0,
          }))
          setScoredThisRound(true)
        }
        const guessedInterval = INTERVALS.find((i) => i.name === name)
        if (guessedInterval) await playInterval(currentRoot, guessedInterval.semitones)
      }
    },
    [phase, currentInterval, currentRoot, wrongGuesses, scoredThisRound, setStats],
  )

  const choiceState = (name: string) => {
    if (phase === 'answered' && name === currentInterval?.name) return 'right'
    if (wrongGuesses.has(name)) return 'wrong'
    if (phase === 'answered') return 'settled'
    return 'open'
  }

  return (
    <>
      <AppHeader>
        <ScoreLine />
      </AppHeader>
      <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <DrillTile
          title="intervals"
          info="Two notes play, one after the other. Name the interval between them. A wrong guess plays the interval you picked, so you can hear the difference."
          phase={phase}
          onStart={startRound}
          onReplay={replay}
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {choices.map(({ name }) => (
              <Choice key={name} label={name.toLowerCase()} state={choiceState(name)} onClick={() => handleAnswer(name)} />
            ))}
          </div>
          <Feedback phase={phase} misses={wrongGuesses.size} answer={currentInterval?.name.toLowerCase() ?? ''} />
        </DrillTile>
        <div className="flex min-w-0 flex-col gap-4">
          <SessionTile />
          <DifficultyTile />
        </div>
      </div>
    </>
  )
}
