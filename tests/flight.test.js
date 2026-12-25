import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Watch, forecast, position } from '../docs/js/flight.js'
import { fleet, nights, projects, series } from '../docs/js/book.js'

function permutations(items) {
  if (items.length === 0) return [[]]
  return items.flatMap((n) => permutations(items.filter((i) => i !== n)).map((rest) => [n, ...rest]))
}

function simulate(n, order, shouldPlay) {
  const events = []
  const game = new Watch(n, order, (type, t) => events.push([type, t]))
  const timeStep = 0.05
  for (let frame = 0; frame < 5000 && !game.done; frame++) {
    if (frame % 8 === 0 && (shouldPlay || game.learning || game.recovery)) {
      const first = game.waiting[0]
      if (first) game.tap(first.id)
    }
    game.step(timeStep)
  }
  assert.ok(game.done, 'Night ' + (n + 1) + ' is completable')
  assert.ok(game.enough)
  assert.equal(events.filter(([name]) => name === 'dawn').length, 1)
  const sparks = events.filter(([name, t]) => name === 'snow' && t.kind === 'spark').length
  assert.equal(game.saved + game.assisted, game.total + sparks)
  assert.equal(game.saved, game.byBank[0] + game.byBank[1])
  assert.ok(game.byBank.every((count) => count >= 1))
  assert.equal(game.progress, 1)
  return game
}

test('All 24 project orders are winnable with the default fleet', () => {
  for (const order of permutations([0, 1, 2, 3]))
    for (let n = 0; n < nights.length; n++) {
      const game = simulate(n, order.slice(0, n), true)
      assert.equal(game.assisted, 0)
      assert.equal(game.recovery, false)
    }
})
test('Even a player missing every timed tap can finish at their own pace', () => {
  for (let n = 0; n < nights.length; n++) {
    const game = simulate(n, [2, 0, 3, 1].slice(0, n), false)
    assert.ok(game.assisted > 0)
    assert.ok(game.recovery)
  }
})
test('No timer or losses while learning', () => {
  for (let n = 0; n < 4; n++) {
    const w = new Watch(n, [])
    const [target] = w.waiting
    const before = position(target)
    w.step(360)
    assert.equal(w.assisted, 0)
    assert.equal(w.time, 0)
    assert.deepEqual(position(target), before)
    assert.ok(w.tap(target.id))
    assert.equal(w.tap(target.id), false)
    assert.equal(w.learning, false)
  }
})
test('Training waves introduce different abilities', () => {
  for (let n = 0; n < 3; n++) {
    const w = new Watch(n, [])
    assert.equal(w.choose(n + 1), false)
    assert.ok(w.tap(w.waiting[0].id))
    assert.ok(w.flights.every((t) => t.rescue.drone === n))
    assert.equal(w.waiting.length, 0)
  }
  const w = new Watch(3, [])
  assert.ok(w.choose(3))
  assert.equal(w.shield, 6)
  assert.equal(w.learning, false)
  assert.equal(w.choose(3), false)
  for (let i = 0; i < 150; i++) w.step(0.05)
  assert.equal(w.shield, 0)
  assert.ok(w.saved >= 6)
  assert.ok(w.cool[3] > 0)
})
test('Manual drone selection, cancellation, cooldown and reserve work', () => {
  const w = new Watch(2, [])
  assert.ok(w.choose(0))
  assert.ok(w.choose(0))
  assert.equal(w.selected, -1)
  assert.ok(w.choose(1))
  assert.ok(w.tap(0))
  assert.equal(w.flights[0].rescue.drone, 1)
  assert.equal(w.selected, -1)
  assert.equal(w.choose(1), false)
  w.step(fleet[1].cooldown)
  assert.equal(w.choose(1), true)
  const spare = new Watch(2, [3])
  assert.ok(spare.choose(0))
  assert.ok(spare.tap(0))
  assert.ok(spare.choose(0))
  assert.ok(spare.tap(1))
})
test('Projects remove an incident each and alter travel times and cooldowns', () => {
  for (let i = 0; i < 4; i++) {
    const prev = forecast(2, [])
    const next = forecast(2, [i])
    assert.equal(prev.total - next.total, 1)
    assert.ok(!next.waves.some((w) => w[2] === projects[i].issue))
  }
  const normal = new Watch(1, []),
    aided = new Watch(1, [0, 1, 2])
  assert.ok(normal.travel(0) > aided.travel(0))
  assert.ok(normal.duration('r') < aided.duration('r'))
  normal.tap(0)
  aided.tap(0)
  assert.ok(normal.cool[1] > aided.cool[1])
})
test('Every incoming flight stays on screen and ends on the intended bank', () => {
  for (const bank of [0, 1])
    for (const kind of ['r', 'd', 'f'])
      for (let lane = 0; lane < 3; lane++) {
        const t = { age: 0, duration: 10, kind, bank, lane }
        for (let k = 0; k <= 100; k++) {
          const [x, y] = position(t, k / 10)
          assert.ok(x >= 0 && x <= 1 && y > 0.1 && y < 0.9)
        }
        assert.ok(Math.abs(position(t, 10)[0] - (bank ? 0.8 : 0.2)) < 1e-6)
      }
})
test('Twelve monthly concepts each have a distinct principle', () => {
  assert.equal(series.length, 12)
  assert.equal(new Set(series.map((row) => row[0])).size, 12)
})
