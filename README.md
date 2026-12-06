<div align="center">

<a href="https://bigo47025.github.io/golf-tracker/"><img src="docs/hero.png" alt="Golf Score Tracker screenshot" width="100%"></a>

# Golf Score Tracker

**Keep score hole by hole, then see your history, stats and an unofficial handicap estimate.**

<a href="https://bigo47025.github.io/golf-tracker/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-84cc16?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live app →](https://bigo47025.github.io/golf-tracker/)

</div>

Keep golf scores hole by hole in your browser, then review a scorecard, history, and stats. Rounds are saved on your device. Nothing is uploaded.

## Features

- Start a round on a sample course or a custom 9 or 18, pick tees, and optionally set course rating and slope
- Enter **strokes**, **putts**, **fairway hit**, and **GIR** with large on-phone buttons, and see a live score versus par
- Open a classic **scorecard** (out / in, putts, FIR, GIR)
- Browse **round history**
- See **scoring average**, best 18-hole round, putts per 18, FIR%, GIR%, a birdie / par / bogey mix, and an **unofficial handicap estimate**
- **Export or import** JSON and CSV

Sample courses (Cedar Hollow, Riverbend Links, Mesa Dunes, Oakridge Nine, and Fox Creek) are invented for this app. They are not real venues, and their yardages, ratings, and slopes are not copied from any real scorecard.

## Screenshots

| Home | On the course |
| :---: | :---: |
| <img src="docs/screenshots/home.png" width="420" alt="Home screen with four sample rounds and averages"> | <img src="docs/screenshots/play.png" width="420" alt="Hole 1 entry with large stroke and putt buttons"> |

| Scorecard | Stats |
| :---: | :---: |
| <img src="docs/screenshots/scorecard.png" width="420" alt="18-hole scorecard for Cedar Hollow"> | <img src="docs/screenshots/stats.png" width="420" alt="Stats page with unofficial handicap and score mix"> |

## How it works

### Unofficial handicap

The estimate follows the same broad idea as a handicap index: it turns each completed 18-hole round into a differential from the course rating and slope, then averages the best recent differentials (and applies a simple starting adjustment when you only have a few rounds).

This is **not an official handicap index** and is not issued by a golf association. Nine-hole rounds count toward scoring average (doubled to an 18-hole equivalent) but not toward the estimate.

## Privacy

All rounds stay in this browser's local storage. There is no account and no server. Export is a file you download yourself.

## Tech

- JavaScript
- localStorage
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/golf-tracker.git
cd golf-tracker
```

No build step and no packages.

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## Project structure

```text
golf-tracker/
├── assets/
│   ├── css/  # styles
│   │   └── styles.css  # The page
│   ├── img/  # icons and images
│   │   └── icon.svg
│   └── js/  # app code
│       ├── app.js  # The page
│       ├── courses.js  # Invented sample courses
│       └── stats.js  # Score totals, differentials, and the unofficial handicap math
├── docs/  # Screenshots used in this README
│   ├── screenshots/  # screenshots used in this README
│   │   ├── home.png
│   │   ├── mobile.png
│   │   ├── new-round.png
│   │   ├── play.png
│   │   ├── scorecard.png
│   │   └── stats.png
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── tests/  # automated tests
│   ├── shots.js  # Headless Chrome script that captures those screenshots
│   └── test_stats.js  # Checks the scoring and handicap math in Node
├── index.html  # the page (GitHub Pages serves it from the repo root)
├── LICENSE  # MIT
└── README.md
```

## License

Released under the [MIT License](LICENSE).

MIT. See [LICENSE](LICENSE).
