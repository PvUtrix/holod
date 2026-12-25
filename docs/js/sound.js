const score = new Audio()
score.loop = true
score.preload = 'none'
score.src = new URL('../art/winter.mp3', import.meta.url).href
let context
let enabled = false
export function sound(config) {
  enabled = config.audio && config.effects && !document.hidden
  score.volume = 0.48
  if (enabled && window.AudioContext) {
    try {
      context ||= new AudioContext()
      if (context.state === 'suspended') context.resume().catch(() => {})
    } catch {
      /* Play remains available without Web Audio. */
    }
  }
  if (config.audio && config.music && !document.hidden) score.play().catch(() => {})
  else score.pause()
}

// Short non-musical glass and air sound effects for player feedback.
export function chime(type) {
  if (!context || !enabled) return
  const t = context.currentTime
  const osc = context.createOscillator(),
    volume = context.createGain()
  const [from, to, seconds] = {
    launch: [260, 830, 0.23],
    snow: [1520, 1410, 0.48],
    shield: [330, 760, 0.72],
    click: [490, 640, 0.12]
  }[type] || [660, 660, 0.22]
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + seconds)
  volume.gain.setValueAtTime(0.0001, t)
  volume.gain.exponentialRampToValueAtTime(type === 'snow' ? 0.016 : 0.035, t + 0.02)
  volume.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
  osc.connect(volume).connect(context.destination)
  osc.start()
  osc.stop(t + seconds + 0.01)
}
