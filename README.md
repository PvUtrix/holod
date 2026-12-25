# HOLOD · A Silent Night

[**Play in your browser**](https://pvutrix.github.io/holod/) · [Games for Peace](SERIES.md) · [Art, music and credits](CREDITS.md)

Mira wants her baby brother to sleep. Sami wants to knock on his friend’s door across the river. Both write to Santa.

![Santa and Holod reading a letter above a winter valley](docs/art/valley.webp)

A short, single-player story game for a desktop or touch browser. Guide Santa’s rescue drones through five nights. Share heat, open a radio channel, reconnect a bridge and help the two towns repair their own equipment. Every completed project prevents a launch on each subsequent night.

This first entry in **Games for Peace** explores [principle 53 in the 100 principles collection](https://github.com/The-Venus-Project-AI/100-Rules-Jacque-Fresco-Would-Suggest-We-Follow/blob/main/frontend/src/utils/data.ts). Protecting people gives neighbors time to work on the reasons they are fighting. All places in the conflict, letters, and flight mechanics are fictional.

## Playing

1. Follow the letters to the North Pole or use **Skip story** to go straight to the first night.
2. Tap a glowing ring to send a rescue drone. Holod chooses an available drone. You can also select one yourself.
3. Light the bridge by helping both banks. Holod covers missed flights. Extra stars at dawn give you as much time as you need.
4. Read the morning post. Choose a joint project and watch the change on the next night.
5. Open **Journal** to see your best results, reread letters, replay completed nights or begin again after the ending.

| Control               | What it does                                                            |
| --------------------- | ----------------------------------------------------------------------- |
| Tap or click a ring   | Send help                                                               |
| Space                 | Help the most urgent flight                                             |
| 1, 2, 3               | Select Snowflake, Comet or Aurora for one launch. Press again to cancel |
| 4                     | Activate Guardian for six seconds on both banks                         |
| P or Escape           | Pause or resume play                                                    |
| M                     | Toggle sound                                                            |
| Left and right arrows | Turn pages in the prologue                                              |

Try **Settings → Gentle** for a slower watch. You can turn off effects and music separately. Reduced motion follows the device preference on first visit and skips the polar zoom, drifting snow and extra particle effects.

## Run and test

The static site is the [docs](docs/) directory. It uses HTML, local CSS and fonts, JavaScript modules, Canvas and Web Audio. There are no runtime packages, build steps, account services or API keys.

With Python 3 and a current Node.js installation, run these commands from the repository root.

```sh
npm test
npm start
```

Open [the local game](http://127.0.0.1:4173/). Alternatively serve `docs/` with any static web server. The browser needs HTTP to load ES modules.

To host a fork, select **Settings → Pages → Deploy from a branch → main → /docs**. All game assets use relative paths. Update the source and play links if you publish a different edition. See [GitHub’s deployment guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Contributing

- [Book](docs/js/book.js) contains letters, projects, public links, the monthly ideas and wave timings.
- [Flight](docs/js/flight.js) runs the game rules independently of the browser. [Tests](tests/flight.test.js) exercise every project order, recovery, targeting and progression.
- [Sky](docs/js/sky.js) draws the polar flight, rescue paths, lights and weather.
- [App](docs/js/app.js) connects screens, controls, progress and accessible HTML buttons.
- [Sound](docs/js/sound.js) handles the score and short effects.

Please play a change with touch or keyboard as well as a mouse. Try a full night of missed flights. Everyone should still have a path forward. Use fictional letters and places in contributions. See the [series plan](SERIES.md) for the next playable idea.

## Privacy and reuse

The game saves completed nights, selected projects and preferences in local browser storage under `holod.winter.1`. A reload restarts an unfinished night. A private window or disabled storage may prevent saving. No in-game accounts, ads, trackers, remote fonts or gameplay uploads. Outgoing project links open only when selected. [GitHub Pages logs IP addresses for security](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

Released under the [MIT License](LICENSE). Bundled fonts use the SIL Open Font License. See [credits](CREDITS.md) for asset provenance, generation prompts and font notices.
