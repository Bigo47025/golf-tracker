<div align="center">

![Golf Score Tracker home screen with recent rounds and stats](docs/home.png)

[![Live](https://img.shields.io/badge/Live_app-GitHub_Pages-e8d48b?style=flat-square&labelColor=102016)](https://bigo47025.github.io/golf-tracker/)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square&labelColor=102016)](LICENSE)

</div>

# Golf Score Tracker

Keep golf scores hole by hole in your browser, then review a scorecard, history, and stats. Rounds are saved on your device. Nothing is uploaded.

**[Open the live app](https://bigo47025.github.io/golf-tracker/)**

## What you can do

- Start a round on a sample course or a custom 9 or 18, pick tees, and optionally set course rating and slope
- Enter **strokes**, **putts**, **fairway hit**, and **GIR** with large on-phone buttons, and see a live score versus par
- Open a classic **scorecard** (out / in, putts, FIR, GIR)
- Browse **round history**
- See **scoring average**, best 18-hole round, putts per 18, FIR%, GIR%, a birdie / par / bogey mix, and an **unofficial handicap estimate**
- **Export or import** JSON and CSV

Sample courses (Cedar Hollow, Riverbend Links, Mesa Dunes, Oakridge Nine, and Fox Creek) are invented for this app. They are not real venues, and their yardages, ratings, and slopes are not copied from any real scorecard.

## Examples

| Home | On the course |
| :---: | :---: |
| <img src="docs/home.png" width="420" alt="Home screen with four sample rounds and averages"> | <img src="docs/play.png" width="420" alt="Hole 1 entry with large stroke and putt buttons"> |

| Scorecard | Stats |
| :---: | :---: |
| <img src="docs/scorecard.png" width="420" alt="18-hole scorecard for Cedar Hollow"> | <img src="docs/stats.png" width="420" alt="Stats page with unofficial handicap and score mix"> |

## Unofficial handicap

The estimate follows the same broad idea as a handicap index: it turns each completed 18-hole round into a differential from the course rating and slope, then averages the best recent differentials (and applies a simple starting adjustment when you only have a few rounds).

This is **not an official handicap index** and is not issued by a golf association. Nine-hole rounds count toward scoring average (doubled to an 18-hole equivalent) but not toward the estimate.

## Privacy

All rounds stay in this browser's local storage. There is no account and no server. Export is a file you download yourself.

## Run it yourself

No build step and no packages.

```bash
git clone https://github.com/Bigo47025/golf-tracker
cd golf-tracker
python3 -m http.server 8000     # then open http://localhost:8000
```

## Files

| File | What it is |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | The page |
| `courses.js` | Invented sample courses |
| `stats.js` | Score totals, differentials, and the unofficial handicap math |
| `docs/` | Screenshots used in this README |
| `tests/shots.js` | Headless Chrome script that captures those screenshots |
| `tests/test_stats.js` | Checks the scoring and handicap math in Node |

## License

MIT. See [LICENSE](LICENSE).
