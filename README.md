# Brainstorm Core Toolkit

Brainstorm Core Toolkit is the dependency-free, public JavaScript toolkit extracted from the Brainstorm productivity project. It contains three reusable engines and a working offline browser demo.

- **Calculator**: bounded expression parsing, exact decimal arithmetic, rounding and validation without invoking eval.
- **Calendar**: local date keys, recurring task day checks, weekday schedule edits that preserve completed occurrences and report affected alarm references.
- **Circadian**: local wall-clock schedules and OKLab color transitions, optional solar calculations with explicit coordinates.

## Run the demo

Open `index.html` in a modern browser, or serve the repository locally with `python -m http.server 8000` and visit `http://localhost:8000`. No account, network request, API key, installation or external dependency is required.

## Use the modules

In Node.js 18+:

```js
const calc = require('./lib/calculator');
calc.evaluate('0.1 + 0.2'); // { ok: true, value: '0.3', ... }
const calendar = require('./lib/calendar');
const theme = require('./lib/circadian');
```

In a browser load each script; they expose `CalculatorMath45`, `BrainstormCalendar`, and `CircadianCore259`. The demo is a reference integration. Calendar uses local date semantics; weekdays are 0=Sunday through 6=Saturday. Its plan returns proposed rows, dropped references and moved references; the caller decides whether to save them. It never creates or cancels operating-system alarms.

## Tests

Run `npm test` (built-in Node test runner; no npm dependencies). See `tests/core.test.cjs`.

## About the public scope

This is the first public toolkit release, based on reusable code from the private Brainstorm 6.62 candidate. It is not the complete Android APK, desktop app, media Decks or private sync service. Those separate codebases, personal data, credentials, native binaries and signing material are excluded. The toolkit is newly public; no adoption or production-scale usage is claimed.

## Contributing

Open an issue with a reproducible example or submit a pull request with tests. Please keep examples synthetic and never include private task records or keys.

## License

MIT. See LICENSE. The license applies only to the files in this repository, not to separate private Brainstorm applications.
