const symbols = {
  play: '<path d="M6.5 4.9q0-2 1.9-1L20 11q1.6 1 0 2L8.4 20.1q-1.9 1-1.9-1z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14" stroke-width="3.5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  left: '<path d="M21 12H3m8-8-8 8 8 8"/>',
  right: '<path d="M3 12h18m-8-8 8 8-8 8"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  skip: '<path d="m4 5 10 7L4 19zM19 5v14"/>',
  sound: '<path d="M3 8.5h4l5-4.5v16l-5-4.5H3zM15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"/>',
  mute: '<path d="M3 8.5h4l5-4.5v16l-5-4.5H3zM16 9l6 6m0-6-6 6"/>',
  book: '<path d="M12 6c-3-2-7-2-10-1v14q5-2 10 .8 5-2.8 10-.8V5c-3-1-7-1-10 1v13.8"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
  home: '<path d="M2 11 12 3l10 8M5 10v10h5v-6h4v6h5V10"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.1"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9a2.6 2.6 0 1 1 4 2.3q-1.5.8-1.5 2M12 16.5v.1"/>',
  full: '<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/>',
  shrink: '<path d="M8 4v5H3m18 0h-5V4m0 16v-5h5M3 15h5v5"/>',
  gear: '<path d="m9.8 2-.6 2.4-2 .9L5 4.4 2.8 8l1.9 1.8v3.9l-1.9 1.9L5 19.4l2.4-.8 1.9 1.1.6 2.3h4.2l.6-2.3 1.9-1.1 2.4.8 2.2-3.8-1.9-1.9V9.8L21.2 8 19 4.4l-2.2.9-2-.9-.6-2.4z"/><circle cx="12" cy="12" r="3.4"/>',
  external: '<path d="M14 4h6v6m0-6L10 14m0-9H5q-1 0-1 1v13q0 1 1 1h13q1 0 1-1v-5"/>',
  moon: '<path d="M20.6 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.6 14Z"/><path d="M17 2v6m-3-3h6"/>',
  sun: '<circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  repeat: '<path d="M4 10a8.3 8.3 0 1 1 .5 6M4 4v6h6"/>',
  star: '<path d="M12 1 14.8 9.2 23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8z" fill="currentColor" stroke="none"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  heat: '<path d="M7 4C2 10 12 11 7 17M13 2c-6 7 5 8-1 15m6-13c-5 6 5 7 0 13M4 21h16"/>',
  radio:
    '<circle cx="12" cy="10" r="2"/><path d="m9 22 3-10 3 10m-7-8a6 6 0 0 1 0-8m8 8a6 6 0 0 0 0-8m-11 11a10 10 0 0 1 0-14m14 14a10 10 0 0 0 0-14"/>',
  bridge: '<path d="M2 15h20M6 5v14m12 0V5M2 11q3-2 4-5 6 12 12 0 1 3 4 5M12 12v3"/>',
  tool: '<path d="M20 4a5 5 0 0 0-7 6l-9 8a2 2 0 0 0 3 3l8-9a5 5 0 0 0 6-6l-3 3-3-3 3-3"/>',
  github:
    '<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.4-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 1.7 2.6 1.2 3.4.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.4 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.6 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .8Z"/>',
  dove: '<path d="M4 21c3-6 10-3 14-10 1-2 1-3 5-4-2 0-3-3-6-1l-2 2Q7 7 3 2q-1 5 6 9l-6-1q1 4 6 4l-8 4 4-.3"/><path d="M17 16q4-3 5-6m-3 4 3-.1M21 12l-.6-2.7"/>',
  0: '<path d="M12 2v20m-3-17 3 3 3-3M9 19l3-3 3 3M3.3 7l17.4 10M4 11l4-1-1-4m10 12-1-4 4-1M3.3 17 20.7 7M4 13l4 1-1 4M17 6l-1 4 4 1"/>',
  1: '<path d="M3 13 13 3M4 20l6-6M11 21l5-5"/><circle cx="16" cy="8" r="5"/>',
  2: '<path d="M2 17q3-11 10-5t10-5M2 12q3-11 10-5t10-5M2 22q3-11 10-5t10-5"/>',
  3: '<path d="M12 2Q8 5 4 5v6q0 7 8 11 8-4 8-11V5q-4 0-8-3zM9 12l2 2 4-5"/>'
}
export const icon = (name, w = 22) =>
  `<svg aria-hidden="true" class="icon" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`

export function crest() {
  return `<svg class="crest" aria-hidden="true" viewBox="0 0 280 60" fill="none" stroke="currentColor" stroke-linecap="round">
    <path stroke="none" fill="currentColor" d="M0 30l92-1 4-3 4 4-4 4-4-3zm280 0-92-1-4-3-4 4 4 4 4-3zM78 30l6-3 6 3-6 3zm124 0-6-3-6 3 6 3z"/>
    <g transform="translate(140 30)">${Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60})"><path d="M0 0V-27m-6.5 6 6.5 6.5L6.5-21m-15 6L0-7l8.5-8" stroke-width="1.55"/><circle cy="-27" r="1.4" fill="currentColor"/><path fill="currentColor" stroke="none" d="M10-25l3-3-.2 4-2.8 2z"/></g>`).join('')}<path fill="#ffebac" d="M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3Z"/></g></svg>`
}
