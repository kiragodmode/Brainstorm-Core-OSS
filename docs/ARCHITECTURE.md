# Architecture and safeguards

The core modules are pure JavaScript, usable from CommonJS or traditional browser scripts. The demo is an independent integration, with no back end, credentials, or network connection requirement.

## Calculator
- `evaluate(expression, options)` returns either a structured success (decimal string, approximation and rounding flags) or a stable failure code.
- The parser limits expression length, token count, digit size, recursion, and precision.
- Basic rational arithmetic is exact until bounded decimal formatting; transcendental functions are approximations. This is not a general-purpose symbolic mathematics engine.

## Calendar
- `dateKey(date)` produces a four-digit local calendar year and YYYY-MM-DD date. Invalid dates return an empty key.
- `isDue(task, date)` handles one-off, weekly/day-list, daily and month-clamped recurrence. It rejects invalid dates, impossible start dates, and malformed weekday lists.
- `plan(task, edit, nextId)` proposes edits and reports dropped or moved alarm references. Completed occurrences displaced by a weekday edit can be retained as individual rows.
- `alarmIndex(tasks)` groups related recurring ranges, prioritizing the exact row ID.
- This is date-only recurrence logic, not an alarm scheduler, synchronization engine or timezone conversion service. Callers must validate persisted data and handle native system notifications independently.

## Circadian
- `defaults()` and `normalize(config)` provide independent configurations with bounded values and validated colors.
- `state(config, date)` returns phase, palette, blend and next refresh delay. Steady manual modes need no recurring poll.
- `mix`, `contrast` and `readable` help render text and palette changes. Contrast goals greater than what black or white can achieve cannot be guaranteed.
- Optional solar calculations require explicit latitude and longitude, are approximate, and do not request location or make network requests.

## Verification scope

Tests use synthetic inputs and local browser mocks only. They do not read real accounts, file storage, alarms, locations or other private app data. Passing tests demonstrate the documented cases, not universal correctness or production adoption. The public toolkit has no native Android bridge; actual Android UI and device behavior are independently developed and tested in the separate applications.

## Next work

Expand recurrence edge-case coverage and documented performance tests; keep browser/Node API behavior aligned; maintain a small, accessible demo. New modules are considered only when their public scope, license, independent utility and tests are clear.
