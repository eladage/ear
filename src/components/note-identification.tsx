"use client";

import { useState, useCallback } from 'react'
import { useAtom } from 'jotai'
import { sessionStatsAtom } from '@/lib/atoms'
import { NOTES, playNote, randomNote, type NoteName } from '@/lib/audio'
import { AppHeader } from '@/components/app-header'
import { Choice, DrillTile, Feedback, ScoreLine, SessionTile, type Phase } from '@/components/drill'

export default function NoteIdentification() {
  const [, setStats] = useAtom(sessionStatsAtom)
  const [phase, setPhase] = useState<Phase>('idle')
  const [currentNote, setCurrentNote] = useState('')
  const [wrongGuesses, setWrongGuesses] = useState<Set<string>>(new Set())
  const [scoredThisRound, setScoredThisRound] = useState(false)

  const startRound = useCallback(async () => {
    const note = randomNote(4)
    setCurrentNote(note)
    setWrongGuesses(new Set())
    setScoredThisRound(false)
    setPhase('listening')
    await playNote(note, '2n')
  }, [])

  const replay = useCallback(async () => {
    if (!currentNote) return
    await playNote(currentNote, '2n')
  }, [currentNote])

  const correctName = currentNote.slice(0, -1) // strip octave number

  const handleAnswer = useCallback(
    async (noteName: string) => {
      if (phase !== 'listening') return

      const correct = noteName === correctName

      if (correct) {
        setPhase('answered')
        if (!scoredThisRound) {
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
        setWrongGuesses((prev) => new Set(prev).add(noteName))
        if (!scoredThisRound) {
          setStats((prev) => ({
            ...prev,
            incorrect: prev.incorrect + 1,
            streak: 0,
          }))
          setScoredThisRound(true)
        }
        await playNote(`${noteName}4`, '2n')
      }
    },
    [phase, correctName, wrongGuesses, scoredThisRound, setStats],
  )

  const choiceState = (note: NoteName) => {
    if (phase === 'answered' && note === correctName) return 'right'
    if (wrongGuesses.has(note)) return 'wrong'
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
          title="notes"
          info="One note plays, somewhere in the 4th octave. Name it. A wrong guess plays the note you picked."
          phase={phase}
          onStart={startRound}
          onReplay={replay}
        >
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {NOTES.map((note) => (
              <Choice key={note} label={note} state={choiceState(note)} onClick={() => handleAnswer(note)} />
            ))}
          </div>
          <Feedback phase={phase} misses={wrongGuesses.size} answer={correctName} />
        </DrillTile>
        <SessionTile />
      </div>
    </>
  )
}
