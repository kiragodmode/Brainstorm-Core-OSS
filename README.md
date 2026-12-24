# Brainstorm Core Toolkit

**Version 0.1.1 · MIT · Offline-first JavaScript**

Brainstorm Core Toolkit is a dependency-free set of productivity engines extracted from Brainstorm. Its public scope is deliberately small: stable, reusable logic, an interactive offline demo, and reproducible tests. The browser demo needs no account or external service.

| Module | What it does |
| --- | --- |
| Calculator | Bounded expression parsing, exact rational decimal arithmetic, rounding, percentage operations, and explicit error codes without `eval`. |
| Calendar | Local date keys, weekly and monthly recurrence, safe weekday schedule edits that preserve completed occurrences and report affected alarm references. |
| Circadian | Local wall-clock phase schedules, OKLab color transitions, text contrast helpers, optional solar estimates with explicit coordinates. |

## Try it locally

Open `index.html` in a modern browser, or run:

```sh
python -m http.server 8000
```

Then open http://localhost:8000. The demo's content security policy disallows network connections. Use the calculator, recurring calendar checker, and time-driven color palette without logging in.

## Use the modules

Node.js 18+; no runtime dependencies.

```js
const calc = require('./lib/calculator');
const calendar = require('./lib/calendar');
const colors = require('./lib/circadian');

calc.evaluate('0.1 + 0.2').value; // '0.3'
calendar.isDue(
  { date: '2026-01-01', repeat: 'days', days: [1, 3, 5] },
  new Date(2026, 0, 7, 12)
); // true (Wednesday, local time)
const cfg = colors.defaults();
cfg.mode = 'auto';
colors.state(cfg, new Date(2026, 0, 7, 12)).phase; // 'afternoon'
```

Load the scripts in a browser to access `CalculatorMath45`, `BrainstormCalendar`, and `CircadianCore259`. Calendar weekdays use 0=Sunday through 6=Saturday. Schedule edits produce proposed rows and alarm-reference changes; the caller decides what to save. They never create or cancel OS alarms.

See [architecture and safeguards](docs/ARCHITECTURE.md) for API boundaries and limitations.

## Verify the project

```sh
npm test
```

This uses Node's built-in test runner; no install or external dependency is required.

**0.1.1 validation:** 22 test groups passed in UTC, Asia/Jakarta and America/New_York (66 group executions). The optional browser smoke test also passed at 320×568, 390×844 and 1024×768, using synthetic input, without external requests or horizontal overflow.

To run the optional browser smoke test, install Playwright locally and its Chromium browser, then run `node tests/demo.browser.cjs`. Set `CHROMIUM_EXECUTABLE` to use an existing compatible executable. This optional development tool is not a runtime dependency.

See [changelog](CHANGELOG.md) for the findings and repairs in 0.1.1.

## Project ecosystem

[**Project portfolio and development status**](docs/PORTFOLIO.md) describes Brainstorm, FileDeck, MDeck, VDeck, GDeck and XDeck, with current verification and licensing boundaries.

- **Brainstorm Core Toolkit** (this repository): MIT-licensed calculator, calendar and circadian engines.
- [Brainstorm Android Community](https://github.com/kiragodmode/Brainstorm-Android-Community): MIT-licensed offline Android source preview with selected 6.74 UI components and four-viewport regression tests; not the full private APK.
- [FileDeck](https://github.com/kiragodmode/FileDeck): separate public Android file-manager development snapshots. Its license and current native build status are documented there.

The full Brainstorm Android and desktop applications, private sync service, personal records, keys and native signing material are outside the scope of this toolkit. No production-scale usage or adoption is claimed. The project is newly public and under active development.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issues and pull requests with minimal synthetic examples and regression tests are welcome. Please keep private accounts and records out of examples.

## License

[MIT](LICENSE) applies to the files in this repository only.
