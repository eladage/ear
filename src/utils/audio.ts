import * as Tone from 'tone'

export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const
export type NoteName = (typeof NOTES)[number]

export const INTERVALS = [
  { name: 'Unison',        semitones: 0 },
  { name: 'Minor 2nd',     semitones: 1 },
  { name: 'Major 2nd',     semitones: 2 },
  { name: 'Minor 3rd',     semitones: 3 },
  { name: 'Major 3rd',     semitones: 4 },
  { name: 'Perfect 4th',   semitones: 5 },
  { name: 'Tritone',       semitones: 6 },
  { name: 'Perfect 5th',   semitones: 7 },
  { name: 'Minor 6th',     semitones: 8 },
  { name: 'Major 6th',     semitones: 9 },
  { name: 'Minor 7th',     semitones: 10 },
  { name: 'Major 7th',     semitones: 11 },
  { name: 'Octave',        semitones: 12 },
] as const

export type IntervalName = (typeof INTERVALS)[number]['name']

let synth: Tone.Synth | null = null

function getSynth(): Tone.Synth {
  if (!synth) {
    synth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.02, decay: 0.1, sustain: 0.5, release: 0.8 },
    }).toDestination()
  }
  return synth
}

export async function playNote(note: string, duration = '2n'): Promise<void> {
  await Tone.start()
  getSynth().triggerAttackRelease(note, duration)
}

export async function playInterval(rootNote: string, semitones: number): Promise<void> {
  await Tone.start()
  const s = getSynth()
  const now = Tone.now()
  s.triggerAttackRelease(rootNote, '2n', now)
  const rootMidi = Tone.Frequency(rootNote).toMidi()
  const targetFreq = Tone.Frequency(rootMidi + semitones, 'midi').toNote()
  s.triggerAttackRelease(targetFreq, '2n', now + 1)
}

// linear is 0–1; converts to dB for Tone.Destination.volume
export function setVolume(linear: number): void {
  Tone.getDestination().volume.value = linear === 0 ? -Infinity : 20 * Math.log10(linear)
}

export function randomNote(octave = 4): string {
  const note = NOTES[Math.floor(Math.random() * NOTES.length)]
  return `${note}${octave}`
}

export function randomInterval(maxSemitones = 12): (typeof INTERVALS)[number] {
  const filtered = INTERVALS.filter((i) => i.semitones <= maxSemitones)
  return filtered[Math.floor(Math.random() * filtered.length)]
}
