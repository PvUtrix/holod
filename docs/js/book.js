// The two letters at the Pole also appear on the first page of the journal.
export const letters = [
  {
    from: 'Mira',
    town: 'Willow',
    text: 'I crossed the bicycle off my list. Could you make it quiet enough for my baby brother to sleep instead?'
  },
  {
    from: 'Sami',
    town: 'Pinefall',
    text: 'My best friend lives just across the bridge. I can see her window. For Christmas, could we have peace so I can go and knock on her door?'
  },
  {
    from: 'Mira',
    town: 'Willow',
    text: 'Last night the sky turned into snow. My brother slept right through it. I stayed up a little longer, just to watch.'
  },
  {
    from: 'Sami',
    town: 'Pinefall',
    text: 'Mira and I made a code with our lamps. Two blinks mean good night. My whole street blinked twice tonight.'
  },
  {
    from: 'Mira',
    town: 'Willow',
    text: 'I asked Mum what she did at work. She said she made something with someone from Pinefall. It’s the first time in ages I’ve heard her laugh.'
  },
  {
    from: 'Sami',
    town: 'Pinefall',
    text: 'Today we got to talk to the other class. We drew a map of all the places we want to visit together. We needed six pieces of paper.'
  },
  {
    from: 'Mira',
    town: 'Willow',
    text: 'This year I would really like a bicycle. A red one, please, with a basket big enough to deliver all the letters myself.'
  }
]

export const fleet = [
  {
    name: 'Snowflake',
    short: 'Single',
    color: '#84ebff',
    speed: 1.65,
    cooldown: 0.9,
    detail: 'Turns one rocket or drone into snow. Ready again in under a second.'
  },
  {
    name: 'Comet',
    short: 'Swift',
    color: '#ffcf72',
    speed: 0.38,
    cooldown: 3.6,
    detail: 'Our fastest drone. It catches a streak of gold or makes a last-second save.'
  },
  {
    name: 'Aurora',
    short: 'Group',
    color: '#d4aeff',
    speed: 1.05,
    cooldown: 6,
    detail: 'Sends a wave of light to up to three threats in the sky at once.'
  },
  {
    name: 'Guardian',
    short: 'Shield',
    color: '#81f5c1',
    speed: 0.62,
    cooldown: 16,
    detail: 'Tap the shield to launch it immediately. It protects both towns for six seconds.'
  }
]

export const projects = [
  {
    name: 'Share the heat',
    icon: 'heat',
    issue: 'Cold homes',
    title: 'A warm house',
    text: 'Willow has spare wind power. Pinefall has heat pumps. Connect the two so every home stays warm.',
    perk: 'Drones recharge 25% faster.',
    effect: 'Families share clean heat across the river.'
  },
  {
    name: 'Open the radio',
    icon: 'radio',
    issue: 'Lost contact',
    title: 'Two voices',
    text: 'Link the two radio clubs. Neighbors can check a rumor together before anyone acts on it.',
    perk: 'Holod slows incoming flights by 18%.',
    effect: 'The two radio clubs keep one channel open.'
  },
  {
    name: 'Rebuild the bridge',
    icon: 'bridge',
    issue: 'Closed route',
    title: 'A way across',
    text: 'Join the crews at the old stone bridge. Open a safe route to the clinic on the other bank.',
    perk: 'All rescue drones fly 30% faster.',
    effect: 'A nurse crosses the river for the first time in years.'
  },
  {
    name: 'Share a workshop',
    icon: 'tool',
    issue: 'Missing parts',
    title: 'One workshop',
    text: 'Bring the makers together. Share repair plans freely so both sides can keep their water running.',
    perk: 'A reserve Snowflake covers cooldowns.',
    effect: 'Both water pumps are running again.'
  }
]

// Each launch group is [time in play seconds, flight types]. r = rocket,
// d = small drone, f = fast gold streak. Both banks send and receive flights.
export const nights = [
  {
    title: 'First snow',
    intro: 'Tap an orange ring. I’ll launch Snowflake from underground.',
    groups: [
      [0, 'r'],
      [3, 'd'],
      [6, 'r'],
      [9, 'd'],
      [11, 'r'],
      [14, 'rd'],
      [18, 'r']
    ]
  },
  {
    title: 'A golden streak',
    intro: 'Watch for gold streaks. I’ll send Comet when you tap one.',
    groups: [
      [0, 'f'],
      [3, 'r'],
      [6, 'fd'],
      [9, 'r'],
      [13, 'f'],
      [15, 'rd'],
      [18, 'f'],
      [20, 'dr'],
      [23, 'f'],
      [26, 'rd']
    ]
  },
  {
    title: 'A sky of wings',
    intro: 'Tap one in a group. Aurora can turn three into snow at once.',
    groups: [
      [0, 'drd'],
      [4, 'f'],
      [7, 'rdd'],
      [10, 'r'],
      [13, 'fd'],
      [15, 'r'],
      [18, 'drd'],
      [22, 'rf'],
      [25, 'f'],
      [28, 'drr'],
      [31, 'd']
    ]
  },
  {
    title: 'A shelter of light',
    intro: 'Tap Guardian for six seconds of cover over both towns.',
    groups: [
      [0, 'rdr'],
      [1, 'ff'],
      [5, 'd'],
      [7, 'rf'],
      [10, 'rrd'],
      [13, 'f'],
      [16, 'df'],
      [19, 'drd'],
      [20, 'rf'],
      [24, 'r'],
      [27, 'fd'],
      [29, 'f'],
      [32, 'drd'],
      [34, 'ff']
    ]
  },
  {
    title: 'The last watch',
    intro: 'The two councils are meeting. Let’s keep the sky quiet while they talk.',
    groups: [
      [0, 'fdr'],
      [2, 'r'],
      [4, 'fd'],
      [7, 'drr'],
      [9, 'f'],
      [11, 'rdd'],
      [14, 'rf'],
      [16, 'ffd'],
      [18, 'dd'],
      [21, 'rdr'],
      [24, 'rf'],
      [27, 'fr'],
      [30, 'd'],
      [34, 'r']
    ]
  }
]

export const series = [
  [53, 'A Silent Night', 'Help two river towns address the needs behind a war.'],
  [13, 'Borrowed Sun', 'Trade daylight between rooftops to keep a clinic powered through the night.'],
  [19, 'Second Lives', 'Turn the leftovers of one workshop into the materials for another.'],
  [16, 'The River Remembers', 'Thread a wildlife corridor through a growing city.'],
  [88, 'Ten Minutes Home', 'Move everyday services within a short walk or roll of every resident.'],
  [93, 'The Open Orchard', 'Pass a new growing technique from garden to garden.'],
  [31, 'School of Everyone', 'Match a class of curious learners with neighbors who can teach.'],
  [9, 'Enough for Supper', 'Share surplus food across a town before the last train leaves.'],
  [17, 'When the Tide Comes', 'Prepare an island for storms, then test your plan in the rain.'],
  [39, 'The Invisible Thread', 'Follow one drop of water through a living city.'],
  [8, 'The Gift of Time', 'Automate chores to give families an evening together.'],
  [100, 'One Small Planet', 'Coordinate a planet of volunteers to restore a migrating flock’s route.']
]

export const links = [
  [
    'ImproveIt.Today',
    'Report local problems, decide what matters together and track repairs.',
    'https://github.com/PvUtrix/improveit.today'
  ],
  [
    '100 principles',
    'Explore the collection that inspired this series. Start with rule 53.',
    'https://github.com/The-Venus-Project-AI/100-Rules-Jacque-Fresco-Would-Suggest-We-Follow/blob/main/frontend/src/utils/data.ts'
  ],
  [
    'Civitas',
    'Imagine a different relationship between home and citizenship.',
    'https://github.com/PvUtrix/civitas'
  ],
  ['Tango.Vision', 'See how indoor maps can help people find their way.', 'https://tango.vision/'],
  [
    'Pozitivchik',
    'A Russian-language archive of uplifting stories and resources.',
    'https://github.com/PvUtrix/pozitivchik-site'
  ],
  [
    'River City',
    'Explore a city plan shaped by rivers and green corridors.',
    'https://github.com/PvUtrix/river-city'
  ],
  ['Blagotron', 'Explore goals and learning with peers.', 'https://github.com/PvUtrix/blagotron']
]
