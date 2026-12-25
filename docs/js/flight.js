import { fleet, nights, projects } from './book.js'

export function schedule(night, built) {
  const waves = [...nights[night].groups]
  // Each unfinished project adds one distinct incident to the forecast.
  if (night > 0)
    projects.forEach((p, i) => {
      if (!built.includes(i)) waves.push([4.8 + i * 5.6, i % 2 ? 'r' : 'd', p.issue])
    })
  return waves.sort((a, b) => a[0] - b[0])
}

const clamp = (x) => Math.min(1, Math.max(0, x))
export function position(t, delta = 0) {
  if (t.kind === 'spark') return [t.x, t.y]
  const p = clamp((t.age + delta) / t.duration)
  const x = 0.025 + 0.775 * p + 0.1 * Math.sin(Math.PI * p)
  const wave = t.kind === 'd' ? 0.036 * Math.sin(p * 15) : 0
  const y =
    0.37 +
    0.14 * t.lane +
    (0.43 - 0.14 * t.lane) * p -
    (0.35 - 0.03 * t.lane) * Math.sin(Math.PI * p) +
    wave
  return [t.bank === 1 ? x : 1 - x, y]
}

export function forecast(night, built) {
  const waves = schedule(night, built)
  const total = waves.reduce((sum, [, chars]) => sum + chars.length, 0)
  return { waves, total, goal: Math.ceil(total * 0.55) }
}

export class Watch {
  constructor(night, built, emit = () => {}) {
    this.night = night
    this.built = [...built]
    this.emit = emit
    this.unlocked = Math.min(night + 1, fleet.length)
    Object.assign(this, forecast(night, built))
    this.end = this.waves.at(-1)[0] + this.duration(this.waves.at(-1)[1].includes('d') ? 'd' : 'r')
    this.time = this.wave = this.nextId = this.saved = this.assisted = this.shield = 0
    this.selected = -1
    this.byBank = [0, 0]
    this.cool = [0, 0, 0, 0]
    this.flights = []
    this.learning = night < 4
    this.recovery = this.done = false
    this.spawn()
  }

  duration(kind) {
    return ({ r: 8.6, d: 10.2, f: 4.8 }[kind] - this.night * 0.23) / (this.built.includes(1) ? 0.82 : 1)
  }

  spawn() {
    const [at, chars, issue] = this.waves[this.wave++]
    if (issue) this.emit('incident', { issue })
    for (let j = 0; j < chars.length; j++) {
      const id = this.nextId++
      const kind = chars[j],
        duration = this.duration(kind)
      const bank = (id + this.night + 1) % 2
      const lane = (this.wave + j) % 3
      const age = this.wave === 1 ? duration * (0.24 + j * 0.062) : this.time - at
      this.flights.push({ id, kind, duration, bank, age, lane })
    }
  }

  get waiting() {
    return this.flights.filter((t) => !t.rescue)
  }
  get progress() {
    return this.done || this.recovery ? 1 : Math.min(0.99, this.time / this.end)
  }
  get enough() {
    return this.saved >= this.goal && this.byBank.every((x) => x > 0)
  }

  choose(i) {
    if (i >= this.unlocked || this.cool[i] > 0 || this.done) return false
    if (i === 3) {
      this.learning = false
      this.shield = 6
      this.recharge(i)
      this.emit('shield', {})
      this.waiting.forEach((t) => this.send(t, 3))
    } else {
      this.selected = this.selected === i ? -1 : i
    }
    return true
  }

  recharge(i) {
    this.cool[i] = fleet[i].cooldown * (this.built.includes(0) ? 0.75 : 1)
    if (this.built.includes(3) && i === 0) this.cool[i] = 0
  }

  travel(i) {
    return fleet[i].speed / (this.built.includes(2) ? 1.3 : 1)
  }

  bestDrone(t) {
    if (this.selected !== -1 && this.cool[this.selected] === 0) return this.selected
    const order = t.kind === 'f' || t.duration - t.age < this.travel(0) + 0.35 ? [1, 2, 0] : [2, 0, 1]
    if (this.waiting.length === 1) order.push(...order.splice(order.indexOf(2), 1))
    return order.find((i) => i < this.unlocked && this.cool[i] === 0)
  }

  tap(id) {
    const t = this.waiting.find((t) => t.id === id)
    if (!t || this.done) return false
    const i = this.bestDrone(t)
    if (i === undefined) {
      this.emit('cooling', {})
      return false
    }
    this.selected = -1
    this.learning = false
    this.recharge(i)
    this.send(t, i)
    if (i === 2)
      this.waiting
        .sort((a, b) => a.duration - a.age - (b.duration - b.age))
        .slice(0, 2)
        .forEach((other) => this.send(other, i))
    return true
  }

  send(t, i) {
    // A launched drone always lands a gentle rescue. Close calls get a short
    // time bubble, so even a late tap has an immediate, predictable result.
    const duration = Math.min(this.travel(i), Math.max(0.12, t.duration - t.age))
    t.rescue = { drone: i, age: 0, duration, dest: position(t, this.recovery ? 0 : duration) }
    this.emit('launch', t)
  }

  step(dt) {
    if (this.done || this.learning) return
    if (!this.recovery) this.time += dt
    this.cool = this.cool.map((c) => Math.max(0, c - dt))
    this.shield = Math.max(0, this.shield - dt)
    while (this.wave < this.waves.length && this.waves[this.wave][0] <= this.time) this.spawn()
    for (const t of this.flights) {
      if (this.shield > 0 && !t.rescue) this.send(t, 3)
      if (!this.recovery && !t.frozen) t.age = Math.min(t.duration, t.age + dt)
      if (t.rescue) {
        t.rescue.age += dt
        if (t.rescue.age < t.rescue.duration) continue
        this.saved++
        this.byBank[t.bank]++
        this.emit('snow', t)
      } else if (t.age >= t.duration) {
        this.assisted++
        this.emit('assist', t)
      } else continue
      t.resolved = true
    }
    this.flights = this.flights.filter((t) => !t.resolved)
    if (this.wave !== this.waves.length || this.flights.length) return
    if (this.enough) {
      this.done = true
      this.emit('dawn', {})
    } else {
      // Players who need more time can light the bridge at their own pace.
      // Assisted flights stay in the record, so the best score stays honest.
      this.recovery = true
      const start = this.byBank[0] <= this.byBank[1] ? 0 : 1
      const group = Math.max(1, Math.min(3, this.goal - this.saved))
      for (let j = 0; j < group; j++) {
        const offset = (j - (group - 1) / 2) * 0.23
        const x = 0.5 + offset * (start ? -1 : 1)
        const y = 0.43 + 0.14 * Math.cos(j * 2 + this.saved)
        this.flights.push({
          id: this.nextId++,
          kind: 'spark',
          bank: (start + j) % 2,
          x,
          y,
          duration: 10,
          age: 0,
          frozen: true
        })
      }
      this.emit('spark', {})
    }
  }
}
