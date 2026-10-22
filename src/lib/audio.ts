// Tone needs the browser's AudioContext, so it's loaded on first use rather than imported:
// that keeps it out of the server render and out of the first page load
type ToneModule = typeof import('tone')
let tone: Promise<ToneModule> | null = null

/** Starts audio (it must follow a click) and applies the volume, the first time */
function loadTone(): Promise<ToneModule> {
  tone ??= import('tone').then((Tone) => {
    applyVolume(Tone)
    return Tone
  })
  return tone.then(async (Tone) => {
    await Tone.start()
    return Tone
  })
}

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

let synth: import('tone').Synth | null = null

function getSynth(Tone: ToneModule): import('tone').Synth {
  if (!synth) {
    synth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.02, decay: 0.1, sustain: 0.5, release: 0.8 },
    }).toDestination()
  }
  return synth
}

export async function playNote(note: string, duration = '2n'): Promise<void> {
  const Tone = await loadTone()
  getSynth(Tone).triggerAttackRelease(note, duration)
}

export async function playInterval(rootNote: string, semitones: number): Promise<void> {
  const Tone = await loadTone()
  const s = getSynth(Tone)
  const now = Tone.now()
  s.triggerAttackRelease(rootNote, '2n', now)
  const rootMidi = Tone.Frequency(rootNote).toMidi()
  const targetFreq = Tone.Frequency(rootMidi + semitones, 'midi').toNote()
  s.triggerAttackRelease(targetFreq, '2n', now + 1)
}

/** Where the volume slider starts */
export const DEFAULT_VOLUME = 0.8

let volume = DEFAULT_VOLUME

function applyVolume(Tone: ToneModule) {
  // linear is 0–1; Tone.Destination.volume is in dB
  Tone.getDestination().volume.value = volume === 0 ? -Infinity : 20 * Math.log10(volume)
}

/** linear is 0–1. Before Tone has loaded it's kept, and applied when it does */
export function setVolume(linear: number): void {
  volume = linear
  tone?.then(applyVolume)
}

export function randomNote(octave = 4): string {
  const note = NOTES[Math.floor(Math.random() * NOTES.length)]
  return `${note}${octave}`
}

export function randomInterval(maxSemitones = 12): (typeof INTERVALS)[number] {
  const filtered = INTERVALS.filter((i) => i.semitones <= maxSemitones)
  return filtered[Math.floor(Math.random() * filtered.length)]
}
