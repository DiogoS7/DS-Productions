[![DS Productions: a games portfolio you can play](docs/social-preview.png)](https://diogos7.github.io/DS-Productions/)

# DS Productions games

[![Checks](https://github.com/DiogoS7/DS-Productions/actions/workflows/check.yml/badge.svg)](https://github.com/DiogoS7/DS-Productions/actions/workflows/check.yml)

My games portfolio, as a game: **[diogos7.github.io/DS-Productions](https://diogos7.github.io/DS-Productions/)**

Run to the right and each project has its own world. Jump into a glowing block to open a game's pictures and details. In a hurry? The **All games** button goes straight to a normal list.

![The start of the level](docs/screenshots/start.png)

## The games

| Game | What it is | Status |
| --- | --- | --- |
| **[Brawl Arena](https://brawl-arena.pages.dev)** | Arena brawler for the phone, against bots or with friends | Released |
| **Drakegaze** | Life counter app for Commander card games | Getting ready for release |
| **Ten Years to Dawn** (working title) | 2D-HD action RPG for Windows, made in Unreal Engine | In development |

This repo is only the portfolio. Drakegaze's code is in [drakegaze-source](https://github.com/DiogoS7/drakegaze-source); the other two games are in private repos.

## Screenshots

| Brawl Arena | Drakegaze |
| --- | --- |
| ![The arena, with fans in the stands](docs/screenshots/brawl-arena.png) | ![The dragon's lair](docs/screenshots/drakegaze.png) |

| Ten Years to Dawn | Pictures and details |
| --- | --- |
| ![The village at night, with one lamp lit](docs/screenshots/ten-years-to-dawn.png) | ![A game's card with its gallery](docs/screenshots/card.png) |

| List of all games | Phone |
| --- | --- |
| ![The list below the level](docs/screenshots/list.png) | <img src="docs/screenshots/phone.png" alt="The level on a phone, with touch buttons" width="300"> |

## Controls

| | Run | Jump | Open a game |
| --- | --- | --- | --- |
| **Keyboard** | Arrow keys, or A and D | Space, up arrow or W | E or Enter |
| **Phone** | Buttons on the left | Button on the right | Tap the button or the board |
| **Gamepad** | Left stick or D-pad | A (bottom button) | X (left button) |

Hold jump to go higher. M turns the sound off.

## Features

- **Sharp on every screen**: everything in the level is drawn in code at the screen's own resolution, up to 3x on phones. On a slow device the picture gets a little softer instead of jerky.
- **Fair hitboxes**: separate areas for walls, feet, head and damage, measured from the drawings. Add `?hitboxes` to the address to see them.
- **Forgiving jumps**: there is a moment to jump after leaving a ledge, a jump pressed slightly early still counts, and corners don't block you.
- **Each game's own ideas**: life counters you can hit, an eye that follows you, and lamps that keep night creatures away until a Snuffer puts them out.
- **For everyone**: a plain list below the game, keyboard support, and calmer animation when the device asks for reduced motion.
- **No frameworks, no build step.** Plain HTML, CSS and JavaScript, so GitHub Pages serves it as is.

## Project layout

```
index.html              page structure and link-preview tags
assets/css/styles.css   all styling
assets/js/data.js       ALL CONTENT: the games, their pictures, texts and links
assets/js/page.js       the list of games and the card with the gallery
assets/js/level.js      where everything stands in the level
assets/js/game.js       controls, movement, hitboxes and creatures
assets/js/render.js     camera, drawing each frame, main loop
assets/js/scenes.js     the five backgrounds
assets/js/art.js        ground, blocks, coins, boards, creatures and props
assets/js/hero.js       the hero and his poses
assets/js/draw.js       drawing tools and the picture cache
assets/js/sound.js      sounds, all made in code
assets/img/shots/       pictures of the games shown on the site (WebP)
assets/img/sprites/     characters and creatures that stand in the level
assets/img/og-image.png preview image used when the link is shared (1200×627)
assets/fonts/           Baloo 2, with its licence
docs/screenshots/       screenshots for this README
scripts/check-assets.js checks that no picture is missing and every game is complete
```

## Updating a game

Almost every change happens in `assets/js/data.js`:

- **After an update**: change the game's `news` line, one or two short sentences for players. Check that `text`, `facts` and `status` are still true.
- **Pictures**: save them in `assets/img/shots/` as WebP, 16:9, 1280px wide. List them in `shots` with a short caption. `board` picks the ones shown on the big board in the level.
- **Status**: `released`, `soon` or `dev`.
- **A new game**: it also needs a zone, with a background in `scenes.js` and its board, block and creatures in `level.js`.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

`.github/workflows/check.yml` runs on every push: it checks that the JavaScript parses, every picture exists and every game is complete.

## Publishing

GitHub Pages serves the `main` branch at https://diogos7.github.io/DS-Productions/. Every push to `main` updates the site within a minute or two. It is linked from [my CV](https://diogos7.github.io).

## License

The code is under the [MIT licence](LICENSE). The games' names, characters, pictures and logos are © Diogo Santos, all rights reserved. The Baloo 2 font is under the [SIL Open Font License](assets/fonts/OFL.txt).
