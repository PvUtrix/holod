import { position } from './flight.js'
import { fleet } from './book.js'

const TAU = Math.PI * 2
const sky = document.querySelector('#sky')
const weather = document.querySelector('#weather')
const ctx = sky.getContext('2d')
const air = weather.getContext('2d')
let w, h, unit
export function fit() {
  const dpr = Math.min(devicePixelRatio || 1, 2)
  for (const canvas of [sky, weather]) {
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
    canvas.getContext('2d').scale(dpr, dpr)
  }
  w = sky.clientWidth
  h = sky.clientHeight
  unit = Math.min(1.25, Math.max(0.78, Math.min(w / 1050, h / 530)))
}
new ResizeObserver(fit).observe(sky)
const rand = (lo, hi) => lo + (hi - lo) * Math.random()
const snow = Array.from({ length: 210 }, () => [
  Math.random(),
  Math.random(),
  rand(0.45, 2.35),
  rand(0, TAU)
])
function disc(x, y, r, color, c = ctx) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, Math.max(0, r), 0, TAU)
  c.fill()
}
function ring(x, y, r, color, lw = 1, start = 0, end = TAU) {
  ctx.beginPath()
  ctx.arc(x, y, r, start, end)
  ctx.lineWidth = lw
  ctx.strokeStyle = color
  ctx.stroke()
}
function glow(x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  disc(x, y, r, g)
}
function path(coords, color, thickness = 0) {
  ctx.beginPath()
  for (let i = 0; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1])
  if (thickness) {
    ctx.lineWidth = thickness
    ctx.strokeStyle = color
    ctx.stroke()
  } else {
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  }
}
function star(x, y, r, color) {
  path(
    [
      x,
      y - r,
      x + r * 0.2,
      y - r * 0.23,
      x + r * 0.75,
      y,
      x + r * 0.2,
      y + r * 0.23,
      x,
      y + r,
      x - r * 0.2,
      y + r * 0.23,
      x - r * 0.75,
      y,
      x - r * 0.2,
      y - r * 0.23
    ],
    color
  )
}
export function snowFall(t, amount, still) {
  const width = weather.clientWidth,
    height = weather.clientHeight
  air.clearRect(0, 0, width, height)
  if (still || !amount) return
  for (let i = 0; i < snow.length * amount; i++) {
    const [u, v, s, p] = snow[i]
    const x = ((u * (width + 100) + t * s * 5 + Math.sin(t * 0.55 + p) * 16) % (width + 100)) - 50
    const y = ((v * (height + 10) + t * s * 12) % (height + 10)) - 5
    air.globalAlpha = 0.4 + 0.28 * Math.sin(t + p)
    disc(x, y, s * 0.82, '#f2fcff', air)
  }
}
function at(t, dt = 0) {
  const [x, y] = position(t, dt)
  return [x * w, y * h]
}
function trail(t, color, preview) {
  const [x, y] = at(t)
  const [tx, ty] = at(t, -1.6)
  if (tx === x && ty === y) return
  const fade = ctx.createLinearGradient(tx, ty, x, y)
  fade.addColorStop(0, color + '00')
  fade.addColorStop(1, color)
  const pts = []
  for (let k = 16; k >= 0; k--) pts.push(...at(t, -k * 0.1))
  ctx.globalAlpha = preview ? 0.55 : 0.85
  path(pts, fade, 3 * unit)
  ctx.globalAlpha = 1
  if (!preview && !t.rescue) {
    ctx.setLineDash([2, 8])
    const future = []
    for (let k = 0; k <= 25; k++) future.push(...at(t, ((t.duration - t.age) * k) / 25))
    path(future, color + '54', 1.5)
    ctx.setLineDash([])
  }
}
function incoming(t, clock, preview, still) {
  const [x, y] = at(t)
  const [dx, dy] = at(t, 0.02)
  const fast = t.kind === 'f',
    spark = t.kind === 'spark'
  const color = t.rescue ? fleet[t.rescue.drone].color : fast || spark ? '#ffda68' : '#ff915d'
  if (!spark) trail(t, color, preview)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(unit, unit)
  glow(0, 0, 58, color + '60')
  if (!preview && !t.rescue) {
    const pulse = still ? 0 : Math.sin(clock * 3 + t.id)
    disc(0, 0, 26, '#391d24ad')
    ring(0, 0, 31 + pulse * 2, color + '66')
    ring(0, 0, 26, color, 2.1)
    ring(0, 0, 26, '#fffbe6', 2.5, -TAU / 4, -TAU / 4 + TAU * (1 - t.age / t.duration))
    if (fast) ring(0, 0, 22, color, 1)
  }
  if (spark) {
    glow(0, 0, 25, '#ffbb55')
    star(0, 0, 19, '#fffbd6')
  } else if (t.kind === 'd') {
    ctx.rotate(t.bank === 1 ? 0.13 : -0.13)
    path([-16, -7, -8, -4, 0, 1, 8, -4, 16, -7], '#ffbe94', 3)
    for (const s of [-1, 1]) {
      disc(12 * s, -6, 3, color)
      path([12 * s - 7, -9, 12 * s + 7, -9], '#ffebbe', 1.6)
      path([4 * s, 1, 9 * s, 8], '#ffcf94', 2)
    }
    path([-11, -4, 11, -4, 7, 5, 0, 8, -7, 5], '#ffdbb4')
    disc(0, 1, 4, '#662929')
    disc(0, 1, 2, '#ff785a')
  } else {
    ctx.rotate(Math.atan2(dy - y, dx - x))
    glow(-13, 0, 13, '#ff7530')
    path([-7, -3, -19, 0, -7, 3], '#fff3b6')
    path([1, 0, -11, -10, -9, 0, -11, 10], color)
    path([-8, -4, 7, -4, 16, 0, 7, 4, -8, 4], '#fff6de')
    path([6, -4, 16, 0, 6, 4], color)
    path([-6, -4, -3, -4, -3, 4, -6, 4], '#c34438')
    if (fast) for (const s of [-1, 1]) path([-2, 8 * s, 4, 8 * s, 9, 5 * s], '#ffda68', 1.5)
  }
  ctx.restore()
}
function launchSite(bank, active) {
  ctx.save()
  ctx.translate(w * (bank ? 0.64 : 0.36), h * 0.914)
  ctx.scale(unit, unit)
  glow(0, -5, active ? 50 : 32, '#58eeff77')
  ctx.scale(1, 0.36)
  disc(0, 0, 27, '#193856')
  ring(0, 0, 26, '#98d9fc', 3)
  ring(0, 0, 21, '#7dfaff', 3)
  disc(0, 0, 17, active ? '#dcffff' : '#051b35')
  ctx.restore()
}
function rescue(t) {
  const { age, duration, drone, dest } = t.rescue
  const color = fleet[drone].color
  const u = age / duration
  const destX = dest[0] * w,
    destY = dest[1] * h
  const startX = (t.bank ? 0.64 : 0.36) * w
  const point = (k) => [startX + (destX - startX) * k * k, h * 0.91 + (destY - h * 0.91) * k * (2 - k)]
  const [x, y] = point(u)
  const pts = []
  for (let i = 0; i <= 15; i++) pts.push(...point(Math.max(0, u - (15 - i) * 0.035)))
  const fade = ctx.createLinearGradient(pts[0], pts[1], x, y)
  fade.addColorStop(0, color + '00')
  fade.addColorStop(1, color)
  path(pts, fade, 4 * unit)
  glow(x, y, 45, color + '99')
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(unit, unit)
  ctx.rotate(Math.atan2(y - pts[29], x - pts[28]) + Math.PI * 0.5)
  for (const s of [-1, 1]) {
    path([s * 4, 0, s * 19, drone === 1 ? 11 : -5, s * 14, 5, s * 6, 8], '#f5fbff')
    path([s * 5, 2, s * 18, 9, s * 10, 10], color)
  }
  disc(0, 0, 9, '#f6faff')
  disc(0, -2, 7, '#193251')
  disc(-2.6, -3, 1.8, color)
  disc(2.6, -3, 1.8, color)
  ctx.restore()
}

let bursts = []
export function resetSky() {
  bursts = []
  ctx.clearRect(0, 0, w, h)
}
export function burst(t) {
  const [x, y] = position(t)
  const tone = t.rescue ? fleet[t.rescue.drone].color : '#8fe1ff'
  bursts.push({
    x,
    y,
    tone,
    age: 0,
    text: t.rescue
      ? t.kind === 'spark'
        ? 'Light restored'
        : fleet[t.rescue.drone].name
      : 'Holod helped'
  })
}
export function paint(watch, clock, dt, still) {
  ctx.clearRect(0, 0, w, h)
  ctx.lineCap = 'round'
  northernLights(still ? 0 : clock, Math.min(1, watch.saved / watch.goal))
  improvements(watch, still ? 0 : clock)
  for (const bank of [0, 1]) {
    launchSite(
      bank,
      watch.flights.some((t) => t.bank === bank && t.rescue?.age < 0.3)
    )
    if (watch.shield > 0) {
      ctx.save()
      ctx.translate(w * (bank ? 0.8 : 0.2), h * 0.84)
      ctx.scale(w * 0.19, h * 0.19)
      const mist = ctx.createRadialGradient(0, 0, 0.2, 0, 0, 1)
      mist.addColorStop(0, '#66ffcc00')
      mist.addColorStop(1, '#66ffcca1')
      disc(0, 0, 1, mist)
      ring(0, 0, 1, '#90ffe6', 0.013, Math.PI, TAU)
      ctx.restore()
    }
  }
  watch.flights.forEach((t) => incoming(t, clock, false, still))
  watch.flights.forEach((t) => {
    if (t.rescue) rescue(t)
  })
  for (const b of bursts) {
    b.age += dt
    const x = b.x * w,
      y = b.y * h,
      u = b.age / 1.24
    ctx.globalAlpha = Math.max(0, 1 - u * u)
    if (!still) {
      glow(x, y, 90, b.tone + '44')
      ring(x, y, 12 + 55 * u, b.tone + '88', 1.4)
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4
        const r = 8 + (24 + i * 3) * Math.sin(u * 2.3)
        star(
          x + r * Math.cos(a),
          y + r * Math.sin(a) + u * u * 40,
          ((i % 6) + 3) * (1 - u),
          i % 3 ? b.tone : '#fffbe2'
        )
      }
    }
    ctx.textAlign = 'center'
    ctx.font = '800 15px Nunito, sans-serif'
    ctx.shadowColor = '#061430'
    ctx.shadowBlur = 6
    ctx.fillStyle = '#ffffff'
    ctx.fillText(b.text, Math.max(56, Math.min(w - 56, x)), y - 26 - (still ? 0 : u * 24))
    ctx.shadowBlur = 0
    ctx.globalAlpha = 1
  }
  bursts = bursts.filter((b) => b.age < 1.24)
}
export function prologue(t) {
  ctx.clearRect(0, 0, w, h)
  for (let i = 0; i < 6; i++) {
    const age = (t + 1.9 * i) % 10
    if (age > 8) continue
    incoming({ kind: i % 3 ? 'r' : 'd', lane: i % 3, bank: i % 2, age, duration: 8 }, t, true, false)
  }
}

// Orthographically project a stylized globe. The camera turns north,
// then comes down over the pole through the atmosphere.
const lands = [
  [
    [-168, 69],
    [-140, 70],
    [-120, 75],
    [-75, 73],
    [-53, 49],
    [-74, 41],
    [-81, 25],
    [-96, 28],
    [-82, 8],
    [-110, 21],
    [-125, 46],
    [-132, 57],
    [-160, 54]
  ],
  [
    [-80, 9],
    [-54, 5],
    [-35, -8],
    [-65, -55],
    [-74, -18],
    [-81, -4]
  ],
  [
    [-70, 80],
    [-18, 83],
    [-25, 67],
    [-46, 60]
  ],
  [
    [-17, 15],
    [-3, 36],
    [27, 31],
    [43, 13],
    [50, 12],
    [32, -33],
    [17, -36],
    [8, 3]
  ],
  [
    [-10, 37],
    [-7, 50],
    [6, 54],
    [10, 66],
    [29, 72],
    [46, 65],
    [90, 76],
    [155, 68],
    [176, 60],
    [121, 38],
    [107, 10],
    [80, 20],
    [77, 7],
    [56, 26],
    [45, 14],
    [30, 42],
    [16, 40],
    [10, 45]
  ],
  [
    [117, -22],
    [150, -12],
    [152, -39],
    [111, -32]
  ],
  [
    [-9, 51],
    [-5, 59],
    [1, 51]
  ]
]
function project(lon, lat, tilt) {
  const a = (lon * TAU) / 360,
    b = (lat * TAU) / 360,
    c = Math.cos(b) * Math.cos(a)
  return [
    Math.cos(b) * Math.sin(a),
    c * Math.sin(tilt) - Math.sin(b) * Math.cos(tilt),
    Math.sin(b) * Math.sin(tilt) + c * Math.cos(tilt)
  ]
}
const smooth = (p) => (p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p))
export function polarJourney(elapsed) {
  const turn = smooth((elapsed - 0.25) / 1.55)
  const zoom = smooth((elapsed - 1.9) / 1.1)
  const angle = 0.33 + turn * 1.24
  const radius = Math.min(w, h) * (0.36 + 0.55 * (1 - smooth(elapsed / 0.85)) + zoom ** 3 * 4)
  ctx.globalAlpha = smooth(elapsed / 0.45)
  ctx.fillStyle = '#031025'
  ctx.fillRect(0, 0, w, h)
  for (let k = 1; k < 180; k++) disc((k * 97.8) % w, ((k + 7) ** 2 * 17.33) % h, 0.85, '#c7ecff95')
  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.scale(radius, radius)
  ctx.shadowColor = '#369bff'
  ctx.shadowBlur = 60
  const sea = ctx.createRadialGradient(0.23, -0.66, 0.03, 0, 0, 1)
  sea.addColorStop(0, '#247cc0')
  sea.addColorStop(0.9, '#07214b')
  sea.addColorStop(1, '#3889c4')
  disc(0, 0, 1, sea)
  ctx.shadowBlur = 0
  ctx.clip()
  for (const land of lands) {
    const pts = []
    for (let i = 0; i < land.length; i++) {
      const [x, y] = land[i],
        [x2, y2] = land[(i + 1) % land.length]
      for (let j = 0; j < 12; j++) {
        const [a, b, z] = project(
          x + ((x2 - x) * j) / 12 + Math.cos(j * 4),
          y + ((y2 - y) * j) / 12 + Math.sin(j * 5),
          angle
        )
        const d = z < 0 ? Math.hypot(a, b) : 1
        pts.push(a / d, b / d)
      }
    }
    if (land.some((p) => project(...p, angle)[2] > 0)) path(pts, '#4fb1ae')
  }
  const [x, y] = project(0, 90, angle)
  glow(x, y, 0.36, '#ebffff')
  for (let k = -180; k < 180; k += 15) {
    const lines = [[], []]
    for (let j = -180; j <= 180; j += 3) {
      const grid = [project(k, j / 2, angle), project(j, k / 2, angle)]
      grid.forEach(([a, b, z], i) => {
        if (z > 0) lines[i].push(a, b)
        else if (lines[i].length) {
          path(lines[i], '#e1fbff33', 0.002)
          lines[i] = []
        }
      })
    }
    lines.forEach((l) => path(l, '#e1fbff33', 0.002))
  }
  ring(0, 0, 0.99, '#9ae8ff', 0.01)
  glow(x, y, 0.09, '#ffdb7b')
  disc(x, y, 0.016, '#fffac5')
  ring(x, y, 0.03 + (elapsed % 1) * 0.04, '#ffffcc', 0.004)
  ctx.restore()
  ctx.font = '700 14px Nunito, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff6da'
  ctx.fillText('N O R T H   P O L E', w / 2, h / 2 + y * radius + 48)
  ctx.globalAlpha = zoom
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)
  ctx.globalAlpha = 1
}

// A shared aurora develops as the two banks collect lights.
// Draw a curtain made of translucent vertical rays with a soft, scalloped hem.
function northernLights(clock, strength) {
  if (strength <= 0) return
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  const step = Math.max(2, w / 420)
  const wave = (i) =>
    h *
    (0.38 +
      0.093 * Math.sin(i * 6.4 - clock * 0.1) +
      0.035 * Math.sin(i * 13 + clock * 0.24) +
      0.009 * Math.cos(i * 33 - clock * 0.35))
  const rays = ctx.createLinearGradient(0, -h * 0.32, 0, 10)
  rays.addColorStop(0, '#0055c000')
  rays.addColorStop(0.63, '#0099cf61')
  rays.addColorStop(0.91, '#19f0c5d9')
  rays.addColorStop(0.96, '#65ffbc')
  rays.addColorStop(1, '#45ffbb00')
  ctx.fillStyle = rays
  for (let x = 0; x < w; x += step) {
    const u = x / w
    const f =
      0.5 +
      0.22 * Math.sin(37 * u + clock * 0.22) +
      0.12 * Math.sin(252 * u + clock * 0.6) +
      0.07 * Math.cos(522 * u + clock * 0.3)
    ctx.setTransform(
      ctx.canvas.width / w,
      0,
      0,
      ctx.canvas.height / h,
      (x * ctx.canvas.width) / w,
      (wave(u) * ctx.canvas.height) / h
    )
    ctx.globalAlpha = Math.max(0, f) * strength * 0.37
    ctx.transform(1, 0, -0.34, 1, 0, 0)
    ctx.fillRect(0, -h * 0.32, step + 1, h * 0.32 + 10)
  }
  ctx.restore()
}

function improvements(watch, clock) {
  const narrow = w / h < 1.1
  const xScale = narrow ? 1.15 : 1
  const yScale = narrow ? 0.73 : 1
  const x = (u) => (0.5 + (u - 0.5) * xScale) * w
  const y = (v) => (1 - (1 - v) * yScale) * h
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  if (watch.built.includes(0)) {
    for (const k of [0.12, 0.2, 0.27, 0.77, 0.83, 0.89]) glow(x(k), y(0.854), w * 0.049, '#ff983d75')
  }
  if (watch.built.includes(1)) {
    for (const k of [0.234, 0.798]) {
      for (let i = 0; i < 3; i++) {
        const phase = (clock * 0.36 + i / 3) % 1
        ctx.globalAlpha = 1 - phase
        ring(x(k), y(k < 0.5 ? 0.716 : 0.738), unit * (4 + phase * 32), '#6defff', 1.6, -2.55, -0.59)
      }
    }
    ctx.globalAlpha = 1
  }
  if (watch.built.includes(3)) {
    for (const u of [0.36, 0.64]) {
      glow(u * w, h * 0.914, 50 * unit, '#53ffde80')
      star(u * w, h * 0.914, 7 * unit, '#ffee91')
    }
  }
  const count = watch.built.includes(2) ? 14 : Math.floor(14 * Math.min(1, watch.saved / watch.goal))
  for (let i = 0; i < count; i++) {
    const u = (i % 2 === 0 ? i / 2 : 13 - (i - 1) / 2) / 13
    const px = x(0.423 + u * 0.175),
      py = y(0.875 - 0.008 * Math.sin(Math.PI * u))
    glow(px, py, unit * 12, '#ffae4cbb')
    disc(px, py, unit * 2, '#fff1a7')
  }
  ctx.restore()
}
