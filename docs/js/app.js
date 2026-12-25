import { letters, nights, projects, fleet, links, series } from './book.js'
import { Watch, position } from './flight.js'
import { fit, paint, resetSky, snowFall, burst, polarJourney, prologue } from './sky.js'
import { sound, chime } from './sound.js'
import { icon, crest } from './icons.js'

const $ = (s) => document.querySelector(s)
const game = $('#game'),
  screen = $('#screen'),
  modal = $('dialog'),
  status = $('#status')
const storageKey = 'holod.winter.1'
const zero = () => ({ started: false, built: [], records: [] })
const config = {
  audio: true,
  music: true,
  effects: true,
  speed: 1,
  still: matchMedia('(prefers-reduced-motion: reduce)').matches
}
let campaign = zero(),
  persistent = true
try {
  const data = JSON.parse(localStorage.getItem(storageKey))
  if (
    data?.records &&
    Array.isArray(data.records) &&
    data.records.length <= 5 &&
    data.records.every((r) => [r.saved, r.assisted, r.lights].every(Number.isSafeInteger)) &&
    Array.isArray(data.built) &&
    data.built.every((i) => Number.isInteger(i) && projects[i]) &&
    data.built.length <= 4 &&
    new Set(data.built).size === data.built.length &&
    [data.records.length, data.records.length - 1].includes(data.built.length)
  ) {
    campaign = { started: !!data.started, records: data.records, built: data.built }
    for (const key of Object.keys(config)) {
      if (typeof data.settings?.[key] === 'boolean' && key !== 'speed') config[key] = data.settings[key]
    }
    if ([0.65, 1, 1.4].includes(data.settings?.speed)) config.speed = data.settings.speed
  }
} catch {
  persistent = false
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...campaign, settings: config }))
  } catch {
    persistent = false
  }
}
const completed = () => campaign.records.length
const pad = (n) => String(n).padStart(2, '0')
const source = 'https://github.com/PvUtrix/holod'
const external = (url, label, css = '') =>
  `<a class="${css}" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
const action = (id, content, css = 'btn', extra = '') =>
  `<button type="button" class="${css}" data-act="${id}" ${extra}>${content}</button>`
const round = (id, glyph, label) =>
  action(id, icon(glyph), 'round', `title="${label}" aria-label="${label}"`)
const soundButton = () =>
  round('audio', config.audio ? 'sound' : 'mute', config.audio ? 'Mute audio' : 'Enable audio')
const fullButton = () =>
  document.fullscreenEnabled
    ? round(
        'full',
        document.fullscreenElement ? 'shrink' : 'full',
        document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen'
      )
    : ''
const tools = () =>
  `<div class="controls">${soundButton()}${round('settings', 'gear', 'Settings')}${fullButton()}</div>`
const primary = (id, label, symbol = 'right') => action(id, label + icon(symbol, 20), 'btn gold')
const top = () => `<div class="edge top">${round('home', 'home', 'Main menu')}${tools()}</div>`
const marker = (name) => `<div class="eyebrow">${icon('star', 14)} ${name}</div>`
const count = (n, noun = 'rescue') => n + ' ' + noun + (n === 1 ? '' : 's')
const reduced = () => config.still
let scene,
  storyPage,
  seconds = 0,
  weatherTime = 0,
  watch,
  result,
  sinceDawn = 0,
  selectedProject = 0,
  hintUntil = 0
let currentDialog = '',
  parentDialog = '',
  canResume = false,
  flightButtons = new Map()

function setScreen(mode, background, markup) {
  scene = mode
  seconds = 0
  resetSky()
  game.className = mode
  game.style.setProperty('--scene', `url("art/${background}.webp")`)
  screen.innerHTML = markup
  screen.scrollTop = 0
  fit()
  screen.querySelector('[data-focus]')?.focus({ preventScroll: true })
}
function menu() {
  const progress = campaign.started && completed() < 5
  const label = completed() === 5 ? 'Choose a night' : progress ? 'Continue' : 'Start game'
  const sub = canResume
    ? `Night ${watch.night + 1} paused`
    : completed() === 5
      ? 'All five nights complete'
      : progress
        ? completed() > campaign.built.length
          ? 'A letter is waiting'
          : `Night ${completed() + 1} of 5`
        : ''
  setScreen(
    'menu',
    'valley',
    `
    <div class="edge top">
      ${action('series', icon('dove', 32) + '<span>Games for Peace</span>', 'brand', 'title="Explore the series"')}
      ${tools()}
    </div>
    <section class="lockup" aria-label="Main menu">
      ${crest()}
      <h1>HOLOD</h1>
      <div class="subtitle"><span>A Silent Night</span></div>
      <div class="choices">
        ${action('start', icon('play', 24) + (canResume ? 'Resume' : label), 'btn gold')}
        ${action('help', icon('book', 23) + 'How to play', 'btn glass')}
      </div>
      ${sub ? action('journal', sub + icon('next', 14), 'quiet progress-link') : ''}
    </section>
    <div class="edge bottom">
      <div class="foot-links">
        ${action('journal', icon('mail', 20) + 'Journal', 'quiet')}
        <i></i>
        ${action('about', icon('info', 19) + 'About', 'quiet')}
      </div>
      ${external(source, icon('github', 20) + '<span>Open source</span><span class="sr">HOLOD on GitHub</span>', 'quiet git')}
    </div>`
  )
}
const paper = (i, extra = '') => {
  const l = letters[i]
  return `<article class="paper ${extra}">${icon('0', 34)}<div>Dear Santa,</div><p>${l.text}</p><div class="signature">${l.from} <small>· ${l.town}</small></div></article>`
}
function story(i = 0) {
  storyPage = i
  const first = i === 0
  const page = first
    ? `<div class="cinema">
      ${marker('Prologue &nbsp; / &nbsp; The river valley')}
      <h2>One river. Two countries.</h2>
      <p>Willow and Pinefall used to share heat from one power station. When it failed, each country blamed the other. Now rockets and drones cross the river every night.</p>
    </div>`
    : i < 3
      ? `${marker('North Pole &nbsp; / &nbsp; Christmas Eve')}
      <h2>${i === 1 ? 'A wish from Willow' : 'Across the river'}</h2>
      ${paper(i - 1)}`
      : i === 3
        ? `${marker('North Pole &nbsp; / &nbsp; Christmas Eve')}
      <h2>The same wish</h2>
      <p>A tear rolls down Santa’s cheek. A thousand more letters lie unopened, each asking for peace.</p>
      <p><b>Santa</b> “Holod, how many children can we reach?”</p>
      <p><b>Holod</b> “With just the sleigh? Or with everything you’ve been building?”</p>`
        : `${marker('Under the ice &nbsp; / &nbsp; Santa’s workshop')}
      <h2>Santa’s other job</h2>
      <p>Most of the year Santa writes code. He’s quietly made billions building factories around the world. Tonight he and Holod, the AI he created, give the toy lines a new design.</p>
      <p>Little winged drones will rise from underground and turn weapons into snow.</p>
      <p><b>Santa</b> “Both banks, Holod. Every child.”</p>`
  const next = [
    'Follow the letters',
    'Next letter',
    'Look up',
    'Enter the workshop',
    campaign.started ? 'Return to journal' : 'Protect both towns'
  ][i]
  setScreen(
    first ? 'intro' : 'story',
    first ? 'sky' : i < 4 ? 'letters' : 'workshop',
    `
    <div class="edge top">
      ${round(i === 0 ? 'home' : 'back', 'left', i === 0 ? 'Main menu' : 'Previous page')}
      <div class="controls">${soundButton()}${i !== 4 ? action('skip', 'Skip story' + icon('skip', 17), 'quiet skip') : ''}</div>
    </div>
    <section class="story-copy in">${page}
      <div class="row">${primary('next', next)}<span class="counter">${pad(i + 1)} &nbsp; / &nbsp; 05</span></div>
    </section>`
  )
  status.textContent = screen.querySelector('h2').textContent
  if (first) prologue(0)
}
function advance() {
  if (storyPage === 4) return leavePrologue()
  if (storyPage === 0 && !reduced()) {
    setScreen('journey', 'sky', action('arrive', 'North Pole' + icon('skip', 17), 'quiet skip'))
    status.textContent = 'Following the letters to the North Pole'
  } else story(storyPage + 1)
}
function leavePrologue() {
  if (!campaign.started) return begin()
  menu()
  showDialog('journal')
}
function begin(night = campaign.built.length, previous = null) {
  campaign.started = true
  canResume = false
  save()
  watch = previous || new Watch(night, campaign.built.slice(0, night), effect)
  flightButtons = new Map()
  sinceDawn = 0
  hintUntil = night < 4 ? 3 : 5
  setScreen(
    'play',
    'sky',
    `
    <header class="hud">
      <div><div class="eyebrow">Night ${pad(night + 1)} / 05</div>
        <h2>${nights[night].title}</h2></div>
      <div class="clock">${icon('moon', 21)}<div class="track"><div></div></div>${icon('sun', 21)}
        <div class="goal" role="status"></div>
      </div>
      <div class="controls">${soundButton()}${round('help', 'help', 'How to play')}${round('pause', 'pause', 'Pause game')}</div>
    </header>
    <div class="field" aria-label="Night sky"></div>
    <div class="towns"><span>Willow</span><span>Pinefall</span></div>
    <div class="dock">
      <div class="tip" role="status"></div>
      <div class="cards">${fleet
        .map(
          (
            f,
            i
          ) => `<button type="button" style="--tone:${f.color}" data-act="drone:${i}" class="craft" ${i >= watch.unlocked ? 'disabled' : ''} title="${i >= watch.unlocked ? 'Available on night ' + (i + 1) : f.detail}">
        <span class="charge"></span>${icon(i, 27)}
        <span><strong>${f.name}</strong><small>${i >= watch.unlocked ? 'Night ' + (i + 1) : f.short}</small></span><kbd>${i + 1}</kbd>
      </button>`
        )
        .join('')}</div>
    </div>`
  )
  if (watch.recovery) tip('Light the bridge. Tap each star in your own time.', Infinity)
  else tip(nights[night].intro, hintUntil)
  drawGame(0)
}
function tip(text, hold = 2.2) {
  const el = $('.tip')
  if (!el) return
  el.textContent = text
  hintUntil = watch.time + hold
}
function effect(event, t) {
  if (event === 'snow' || event === 'assist') burst(t)
  if (event === 'launch' || event === 'shield' || event === 'snow') chime(event)
  switch (event) {
    case 'cooling':
      tip('Recharging… tap again in a moment.', 0.8)
      break
    case 'shield':
      tip('Guardian is watching both towns.', 2)
      break
    case 'assist':
      tip('I’ve got this one. Tap the next ring when you’re ready.')
      break
    case 'spark':
      tip('Light the bridge. Tap each star in your own time.', Infinity)
      break
    case 'incident':
      if (watch.time > hintUntil) tip(`${t.issue} · An extra flight to calm.`)
      break
    case 'dawn':
      tip('Both towns are safe. Here comes the sun.', Infinity)
      break
  }
}
function textChange(el, value) {
  if (el.textContent !== value) el.textContent = value
}
function drawGame(dt) {
  paint(watch, seconds, dt, reduced())
  if (watch.recovery && !watch.done)
    textChange($('.tip'), 'Light the bridge. Tap each star in your own time.')
  $('.track div').style.width = watch.progress * 100 + '%'
  const goal = $('.goal')
  textChange(
    goal,
    watch.recovery && !watch.done
      ? `${count(watch.saved, 'light')} · ${Math.max(watch.goal - watch.saved, 1)} to go`
      : watch.enough
        ? `${watch.saved} lights · Goal met`
        : `${watch.saved} / ${watch.goal} lights`
  )
  goal.classList.toggle('enough', watch.enough)
  const waiting = watch.waiting
  for (const [id, el] of flightButtons) {
    if (!waiting.some((t) => t.id === id)) {
      el.remove()
      flightButtons.delete(id)
    }
  }
  for (const t of waiting) {
    let b = flightButtons.get(t.id)
    if (!b) {
      b = document.createElement('button')
      b.className = 'target'
      b.dataset.act = 'tap:' + t.id
      b.setAttribute(
        'aria-label',
        t.kind === 'spark'
          ? 'Light a star'
          : `Protect ${t.bank ? 'Pinefall' : 'Willow'} from ${{ f: 'a fast rocket', r: 'a rocket', d: 'a drone' }[t.kind]}`
      )
      $('.field').append(b)
      flightButtons.set(t.id, b)
    }
    const [x, y] = position(t)
    b.style.left = x * 100 + '%'
    b.style.top = y * 100 + '%'
    b.classList.toggle('teach', watch.learning && watch.night !== 3 && t === waiting[0])
  }
  for (let i = 0; i < watch.unlocked; i++) {
    const card = $('.cards').children[i]
    const cd = watch.cool[i],
      active = i === 3 && watch.shield > 0
    card.style.setProperty('--cd', (100 * cd) / fleet[i].cooldown + '%')
    card.classList.toggle('pinned', watch.selected === i || active)
    card.classList.toggle('teach', watch.learning && i === 3)
    card.setAttribute('aria-pressed', String(watch.selected === i || active))
    textChange(
      card.querySelector('small'),
      active
        ? `Cover ${Math.ceil(watch.shield)}s`
        : cd > 0
          ? `${cd.toFixed(1)}s`
          : watch.selected === i
            ? 'Selected'
            : fleet[i].short
    )
  }
  if (!watch.done && !watch.recovery && !watch.learning && watch.time > hintUntil) {
    const str =
      watch.selected >= 0
        ? `${fleet[watch.selected].name} ready · Tap a ring, or tap the card to cancel.`
        : watch.shield > 0
          ? 'Guardian · Both towns protected'
          : watch.enough
            ? 'Keep going until dawn. Every light counts.'
            : 'Tap a ring. I’ll choose a ready drone.'
    textChange($('.tip'), str)
  }
}
function tap(id) {
  if (watch.tap(id)) {
    if (watch.time < 0.1 && watch.night === 0) tip('That’s it! Each rescue gives you one light.', 3)
    else if (!watch.recovery) hintUntil = 0
  }
  drawGame(0)
}
function choose(id) {
  if (watch.choose(id)) {
    if (id !== 3 && !watch.recovery)
      tip(
        watch.selected < 0
          ? 'Holod will choose the next drone.'
          : 'Now tap a ring to send ' + fleet[id].name + '.'
      )
  } else if (watch.cool[id] > 0) tip(fleet[id].name + ' is recharging. Holod can choose another.', 1.7)
  drawGame(0)
}

function finish() {
  const lights = watch.saved + watch.assisted - watch.total
  result = { saved: watch.saved - lights, assisted: watch.assisted, lights }
  const best = campaign.records[watch.night]
  if (!best || best.saved < result.saved) campaign.records[watch.night] = result
  save()
  dawn(watch.night, result)
}
function dawn(n, record = campaign.records[n]) {
  const final = n === 4
  const replay = campaign.built.length > n
  setScreen(
    'dawn',
    'sky',
    `${top()}
    <section class="report in">
      ${marker(`Dawn &nbsp; / &nbsp; Night ${n + 1}`)}
      <h2>${final ? 'The firing stops' : 'Two towns sleep'}</h2>
      <p>${final ? 'The councils agree to share the power station and sign a ceasefire. A year later, one more letter arrives.' : record.assisted === 0 ? 'You caught every flight. Both banks woke to fresh snow.' : 'You and Holod kept watch together. The morning post is here.'}</p>
      <div class="stats">
        <span>${icon('star', 16)} ${count(record.saved)}</span>
        <span>${icon('0', 18)} ${record.assisted} by Holod</span>
        ${record.lights ? `<span>${icon('bridge', 18)} ${count(record.lights, 'bridge light')}</span>` : ''}
      </div>
      ${paper(n + 2, 'small')}
      <div class="row">${final ? primary('ending', 'One year later') : replay ? primary('journal', 'Night journal') : primary('work', 'Help the towns')}
        ${action('again:' + n, icon('repeat', 17) + 'Replay', 'quiet')}
      </div>
    </section>`
  )
}
function workshop(id = projects.findIndex((_, i) => !campaign.built.includes(i))) {
  selectedProject = id
  const p = projects[id]
  const options = projects
    .map((q, i) =>
      campaign.built.includes(i)
        ? ''
        : action(
            'pick:' + i,
            icon(q.icon, 23) + q.name + (i === id ? icon('check', 18) : ''),
            'option' + (id === i ? ' chosen' : ''),
            `aria-pressed="${id === i}"`
          )
    )
    .join('')
  setScreen(
    'work',
    'workshop',
    `${top()}
    <section class="work-copy">
      ${marker('Day ' + completed() + ' &nbsp; / &nbsp; Joint workshop')}
      <h2>What can we repair?</h2>
      <p>Both towns can finish one project today. Each one prevents an extra launch every night that follows.</p>
      <div class="options">${options}</div>
      <div class="detail" aria-live="polite">
        <p>${p.text}</p>
        <div class="perk">${icon('star', 16)} ${p.perk}</div>
        <small>Prevents “${p.issue}” every night.</small>
      </div>
      ${primary('build', 'Build together')}
    </section>`
  )
}
function build() {
  if (campaign.built.length >= completed() || campaign.built.includes(selectedProject)) return
  campaign.built.push(selectedProject)
  save()
  briefing()
}
function briefing() {
  const n = campaign.built.length,
    p = projects[campaign.built.at(-1)]
  setScreen(
    'story',
    'workshop',
    `${top()}<section class="story-copy in">
    ${marker('Project complete &nbsp; / &nbsp; ' + n + ' of 4')}
    <h2>${p.title}</h2>
    <p>${p.effect} ${p.perk}</p>
    <div class="upgrade">
      ${icon(n < 4 ? n : 'dove', 36)}
      <div><strong>${n < 4 ? 'New drone · ' + fleet[n].name : 'The peace talks'}</strong>
      ${n < 4 ? fleet[n].detail : 'With heat, water, contact and a way across the river, both towns can meet. Give them one more night.'}</div>
    </div>
    ${primary('begin', 'Start night ' + (n + 1))}
  </section>`
  )
}
function ending() {
  const total = campaign.records.reduce((a, r) => a + r.saved, 0)
  setScreen(
    'story end',
    'morning',
    `${top()}<section class="story-copy in">
    ${marker('One year later &nbsp; / &nbsp; The first delivery')}
    <h2>A basket of letters</h2>
    <p>Mira pedals across the bridge. Sami runs beside her. They’ve collected a whole basket of things their neighbors want to fix.</p>
    <p><b>Santa</b> “I’ve been working on something called <strong>ImproveIt.Today</strong>. A place for anyone to say what needs mending, choose what comes first and find a neighbor to help.”</p>
    <p><b>Holod</b> “Should we tell them about the loose stone on the bridge?”</p>
    <p><b>Santa</b> “They already have.”</p>
    <div class="row">${external(links[0][2], 'Explore ImproveIt.Today' + icon('external', 18), 'btn gold')}
      ${action('about', 'Related projects', 'quiet')}</div>
    <div class="end-note">5 quiet nights &nbsp; · &nbsp; Best total of ${count(total)} &nbsp; · &nbsp; ${action('home', 'Main menu', 'quiet')}</div>
  </section>`
  )
}

function openDialog(id, title, body, parent = '', kicker = 'A Silent Night') {
  currentDialog = id
  parentDialog = parent
  modal.innerHTML = `<div class="panel">
    <header>${marker(kicker)}${round('close', 'close', 'Close')}</header>
    <h2 id="dialog-title">${title}</h2>${body}</div>`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  modal.querySelector('[data-focus]')?.focus({ preventScroll: true })
}
function dismiss() {
  currentDialog = parentDialog = ''
  modal.close()
  then = performance.now()
}
function closeDialog() {
  const id = parentDialog
  if (id) showDialog(id)
  else dismiss()
}
function showDialog(id, parent = '') {
  if (id === 'settings') {
    const toggle = (k, name) =>
      action(
        'set:' + k,
        `<span>${name}</span><span class="switch" aria-hidden="true"></span>`,
        'setting',
        `role="switch" aria-checked="${config[k]}"`
      )
    openDialog(
      id,
      'Settings',
      `
      <h3>Game speed</h3>
      <div class="segments">${[
        [0.65, 'Gentle'],
        [1, 'Classic'],
        [1.4, 'Brisk']
      ]
        .map(([v, name]) =>
          action('speed:' + v, name, 'option', `aria-pressed="${config.speed === v}"`)
        )
        .join('')}</div>
      <div class="toggles">${toggle('audio', 'Sound') + toggle('music', 'Music') + toggle('effects', 'Sound effects') + toggle('still', 'Reduce motion')}</div>
      <p class="note">${persistent ? 'Progress and settings stay in this browser.' : 'Saving is unavailable. Keep this tab open to continue.'} Reduced motion removes falling snow, zooms and extra sparkles.</p>
      ${action('close', 'Done', 'btn gold wide')}`,
      parent
    )
  } else if (id === 'help') {
    openDialog(
      id,
      'How to play',
      `
      <div class="guide">
        <div><i class="sample"></i><p><b>Tap a glowing ring.</b> A rescue drone flies up and turns a rocket or drone into snow. Holod picks a ready drone for you.</p></div>
        <div>${icon('star', 28)}<p><b>Collect lights on both banks.</b> Each rescue earns one. Holod catches anything you miss. At dawn, tap stars to make up any missing lights.</p></div>
        <div>${icon('bridge', 29)}<p><b>Build together.</b> Read a letter, then repair something the towns share. Keep watch for five nights to reach the peace talks.</p></div>
      </div>
      <details><summary>Drone guide &amp; keyboard</summary>
        ${fleet.map((f, i) => `<p class="fleet-line" style="--tone:${f.color}">${icon(i, 25)}<span><strong>${i + 1} · ${f.name}</strong> ${f.detail}</span></p>`).join('')}
        <p class="note">Tap a ready card or press 1–3 to pick your next drone. Tap it again to return to Holod. Press 4 to shield. Space catches the most urgent flight. P or Esc pauses. M toggles sound.</p>
      </details>
      ${action('close', 'Got it', 'btn gold wide', 'data-focus')}`,
      parent
    )
  } else if (id === 'pause') {
    openDialog(
      id,
      'Take a breath',
      `
      <p>Both towns can wait for you.</p>
      <div class="pause-list">
        ${action('close', icon('play') + 'Resume', 'btn gold', 'data-focus')}
        ${action('settings', icon('gear') + 'Settings', 'btn glass')}
        ${action('help', icon('book') + 'How to play', 'btn glass')}
        ${action('home', icon('home', 19) + 'Main menu', 'quiet')}
      </div>`,
      '',
      'Night ' + (watch.night + 1) + ' &nbsp; / &nbsp; ' + nights[watch.night].title
    )
  } else if (id === 'journal') {
    const unlocked = completed()
    const saved = campaign.records
      .map((r, i) =>
        action(
          'again:' + i,
          `<span>${pad(i + 1)} &nbsp; ${nights[i].title}</span><small>${count(r.saved)} ${icon('repeat', 15)}</small>`,
          'journal-night'
        )
      )
      .join('')
    const stars = campaign.built
      .map((i) => `<li>${icon(projects[i].icon, 18)}${projects[i].name}</li>`)
      .join('')
    openDialog(
      id,
      'Journal',
      `
      <p class="note">${unlocked} of 5 nights complete. ${unlocked ? 'Replay any finished night to improve your best.' : 'Play the story to collect letters and unlock nights.'}</p>
      ${unlocked === 5 ? primary('ending', 'See the ending') : action('start', canResume ? 'Resume' : campaign.started ? 'Continue' : 'Start game', 'btn gold wide')}
      <div class="list">${saved}</div>
      ${stars ? `<h3>Shared projects</h3><ul class="done-list">${stars}</ul>` : ''}
      ${campaign.started ? '<h3>Letters</h3>' : ''}
      ${letters
        .slice(0, campaign.started ? 2 + unlocked : 0)
        .map(
          (l, i) =>
            `<details><summary>${l.from} · ${l.town} · ${i < 2 ? 'Christmas Eve' : i === 6 ? 'One year later' : 'Dawn ' + (i - 1)}</summary>${paper(i, 'small')}</details>`
        )
        .join('')}
      ${action('story', icon('book', 18) + 'Read the opening story', 'quiet text-action')}
      ${unlocked === 5 ? action('reset', icon('repeat', 18) + 'Start a new campaign', 'quiet text-action') : ''}`
    )
  } else if (id === 'reset') {
    openDialog(
      id,
      'Start again?',
      `<p>A new campaign clears your best rescues, letters and project choices in this browser. You’ll keep your settings.</p>
      ${action('close', 'Keep this journal', 'btn gold wide', 'data-focus')}
      ${action('fresh', 'Clear progress and start', 'quiet text-action')}`,
      'journal'
    )
  } else if (id === 'about') {
    openDialog(
      id,
      'About the game',
      `
      <p>Two fictional countries. One river. This first Games for Peace story draws on principle 53 of a community collection inspired by Jacque Fresco. What would change if we worked on the causes of war?</p>
      ${action('series', icon('dove', 23) + 'Explore Games for Peace' + icon('next', 16), 'quiet text-action')}
      <h3>Beyond the story</h3>
      <div class="list">${links.map(([title, desc, url]) => external(url, `<span><b>${title}</b>${desc}</span>${icon('external', 17)}`, 'project-link')).join('')}</div>
      <p class="note">These links open independent projects. All characters and letters are fictional. Artwork and the original score were made with generative tools. No ads, accounts or game analytics. Saves stay in this browser. GitHub Pages logs visits for security.</p>
      ${external(source, icon('github', 19) + 'Source, credits &amp; license', 'quiet text-action')}`
    )
  } else if (id === 'series') {
    openDialog(
      id,
      'Games for Peace',
      `
      <p>A game a month, each exploring a different idea from the ${external(links[1][2], '100 principles', 'inline')}. The first is playable today. The others are sketches for the months ahead.</p>
      ${series.map(([num, title, description], i) => `<div class="idea"><span>${pad(i + 1)}</span><div><b>${title}</b><small>Rule ${num}</small><p>${description}</p></div></div>`).join('')}`,
      parent,
      'The series &nbsp; / &nbsp; 01 of 12'
    )
  }
}

function updateControls() {
  document.documentElement.classList.toggle('still', config.still)
  document.querySelectorAll('[data-act="audio"]').forEach((btn) => (btn.outerHTML = soundButton()))
  document.querySelectorAll('[data-act="full"]').forEach((btn) => (btn.outerHTML = fullButton()))
  sound(config)
}
function start() {
  if (canResume) {
    // The watch object is retained while the player visits the menu.
    begin(watch.night, watch)
  } else if (completed() === 5) showDialog('journal')
  else if (completed() > campaign.built.length) dawn(completed() - 1)
  else if (!campaign.started) story()
  else if (completed() > 0) briefing()
  else begin()
}
function act(value) {
  const [id, arg] = value.split(':')
  const n = Number(arg)
  if (id === 'close') return closeDialog()
  if (['settings', 'help', 'pause', 'about', 'series', 'journal', 'reset'].includes(id)) {
    return showDialog(id, modal.open ? currentDialog : '')
  }
  if (id === 'speed' || id === 'set') {
    if (id === 'speed') config.speed = n
    else {
      config[arg] = !config[arg]
      if (config[arg] && ['music', 'effects'].includes(arg)) config.audio = true
      if (config.audio && !config.music && !config.effects) {
        if (arg === 'audio') config.music = config.effects = true
        else config.audio = false
      }
    }
    save()
    updateControls()
    showDialog('settings', parentDialog)
    modal.querySelector(`[data-act="${value}"]`)?.focus({ preventScroll: true })
    return
  }
  if (id === 'audio') {
    config.audio = !config.audio
    if (config.audio && !config.music && !config.effects) config.music = config.effects = true
    updateControls()
    save()
    if (currentDialog === 'settings') showDialog('settings', parentDialog)
    return
  }
  if (id === 'full') {
    const op = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    op.catch(() => {
      status.textContent = 'Fullscreen is unavailable in this window.'
    })
    return
  }
  if (modal.open) dismiss()
  if (id === 'home') {
    if (scene === 'play') canResume = true
    menu()
  } else if (id === 'start') start()
  else if (id === 'story') story()
  else if (id === 'next') advance()
  else if (id === 'back') story(storyPage - 1)
  else if (id === 'arrive') story(1)
  else if (id === 'skip') leavePrologue()
  else if (id === 'begin') begin()
  else if (id === 'fresh') {
    canResume = false
    campaign = zero()
    save()
    story()
  } else if (id === 'tap') tap(n)
  else if (id === 'drone') choose(n)
  else if (id === 'work') workshop()
  else if (id === 'pick') {
    const scroll = screen.scrollTop
    workshop(n)
    screen.scrollTop = scroll
    screen.querySelector(`[data-act="pick:${n}"]`).focus({ preventScroll: true })
  } else if (id === 'build') build()
  else if (id === 'again') begin(n)
  else if (id === 'ending') ending()
}
function handle(btn) {
  if (!btn || btn.disabled) return
  if (btn.dataset.act !== 'audio') sound(config)
  if (!btn.classList.contains('target')) chime('click')
  act(btn.dataset.act)
}
document.addEventListener('click', (e) => {
  if (e.target === modal) {
    closeDialog()
    return
  }
  handle(e.target.closest('button[data-act]'))
})
// Pointer down avoids missed taps on moving buttons. Keyboard and
// assistive technology can still dispatch the regular click event.
screen.addEventListener('pointerdown', (e) => {
  if (scene !== 'play' || modal.open || e.button !== 0) return
  if (e.target.classList.contains('target')) {
    e.preventDefault()
    handle(e.target)
    return
  }
  if (!e.target.closest('.field')) return
  const box = $('.field').getBoundingClientRect()
  let closest = null,
    distance = 55
  for (const t of watch.waiting) {
    const [u, v] = position(t)
    const d = Math.hypot(u * box.width + box.left - e.clientX, v * box.height + box.top - e.clientY)
    if (d < distance) {
      closest = t
      distance = d
    }
  }
  if (closest) tap(closest.id)
})
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const key = e.key.toLowerCase()
  if (key === 'm' && !e.repeat) {
    act('audio')
    return
  }
  if (key === 'p' && !e.repeat && currentDialog === 'pause') {
    closeDialog()
    return
  }
  if (modal.open) return
  if (scene === 'play') {
    if (key === 'p' || key === 'escape') {
      e.preventDefault()
      showDialog('pause')
    } else if (key === ' ') {
      e.preventDefault()
      if (!e.repeat) {
        const t = watch.waiting.sort((a, b) => a.duration - a.age - (b.duration - b.age))[0]
        if (t) tap(t.id)
      }
    } else if (!e.repeat && /^[1-4]$/.test(key)) choose(+key - 1)
  } else if (scene === 'journey' && ['escape', 'enter', ' '].includes(key)) {
    e.preventDefault()
    story(1)
  } else if (['story', 'intro'].includes(scene) && !e.repeat) {
    if (key === 'arrowright') advance()
    if (key === 'arrowleft' && storyPage) story(storyPage - 1)
  }
})
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  closeDialog()
})
document.addEventListener('fullscreenchange', updateControls)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && scene === 'play' && !modal.open) showDialog('pause')
  sound(config)
  then = performance.now()
})
let then = performance.now()
function frame(now) {
  const dt = Math.max(0, Math.min(0.075, (now - then) / 1000))
  then = now
  if (!modal.open && !document.hidden) {
    seconds += dt
    weatherTime += dt
    if (scene === 'play') {
      const step = dt * config.speed
      watch.step(step)
      drawGame(dt)
      if (watch.done) {
        sinceDawn += dt
        if (sinceDawn > 1.3) finish()
      }
    } else if (scene === 'intro') prologue(reduced() ? 0 : seconds)
    else if (scene === 'journey') {
      polarJourney(seconds)
      if (seconds >= 3) story(1)
    }
    const amount = { menu: 1, play: 0.34, intro: 0.38, journey: 0, dawn: 0.75 }[scene] || 0
    snowFall(weatherTime, amount, reduced())
  }
  requestAnimationFrame(frame)
}
document.documentElement.classList.toggle('still', config.still)
menu()
requestAnimationFrame(frame)
window.addEventListener('load', () => {
  for (const id of ['sky', 'letters', 'workshop', 'morning']) {
    const art = new Image()
    art.fetchPriority = 'low'
    art.src = 'art/' + id + '.webp'
  }
})
