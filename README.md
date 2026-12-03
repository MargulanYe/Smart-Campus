# Smart Campus Room Availability Checker

Practice project (Software Engineering, Lesson #13). Checks whether a campus room
can be booked for a requested time. **All data is fictional.**

## Requirements
- Node.js 18 or newer (`node --version`)
- No dependencies to install

## How to run
Open `index.html` in a browser (double-click the file).

## How to run tests
```bash
npm test
```
(equivalent: `node --test tests/availability.test.js`)

## Acceptance criteria
- AC1: start time is in the future
- AC2: duration is > 0 and <= 120 minutes
- AC3: overlapping bookings are unavailable
- AC4: blocked room is unavailable
- AC5: result is clear; bookings remain unchanged
- AC6: invalid inputs show understandable feedback

## Project structure
- `src/availability.js`: availability logic
- `src/data.js`: fictional rooms and bookings
- `tests/availability.test.js`: automated tests
- `index.html`: simple UI
