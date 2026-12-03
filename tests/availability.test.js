const test = require("node:test");
const assert = require("node:assert");
const { checkAvailability, MAX_DURATION } = require("../src/availability");
const data = require("../src/data");

const NOW = new Date("2030-01-01T08:00:00");
const campus = () => ({
  rooms: data.ROOMS,
  blockedRooms: data.BLOCKED_ROOMS,
  bookings: JSON.parse(JSON.stringify(data.BOOKINGS)),
});
const req = (over) => ({ room: "A101", start: "2030-01-15T12:00:00", duration: 60, ...over });

test("AC1: past start time is rejected", () => {
  const r = checkAvailability(req({ start: "2029-12-31T10:00:00" }), NOW, campus());
  assert.strictEqual(r.available, false);
});

test("AC2: duration 0 is rejected with a message", () => {
  const r = checkAvailability(req({ duration: 0 }), NOW, campus());
  assert.strictEqual(r.available, false);
  assert.ok(r.message.length > 0);
});

test("AC2: duration 120 (boundary) is accepted", () => {
  const r = checkAvailability(req({ duration: 120, start: "2030-01-15T16:00:00" }), NOW, campus());
  assert.strictEqual(r.available, true);
});

test("AC2: duration 121 is rejected", () => {
  const r = checkAvailability(req({ duration: 121 }), NOW, campus());
  assert.strictEqual(r.available, false);
});

test("AC3: overlapping booking is unavailable", () => {
  const r = checkAvailability(req({ start: "2030-01-15T10:30:00" }), NOW, campus());
  assert.strictEqual(r.available, false);
});

test("AC3: adjacent interval (starts when other ends) is available", () => {
  const r = checkAvailability(req({ start: "2030-01-15T11:00:00" }), NOW, campus());
  assert.strictEqual(r.available, true);
});

test("AC4: blocked room is unavailable", () => {
  const r = checkAvailability(req({ room: "C303" }), NOW, campus());
  assert.strictEqual(r.available, false);
});

test("AC5: bookings remain unchanged after checks", () => {
  const c = campus();
  const before = JSON.stringify(c);
  checkAvailability(req(), NOW, c);
  checkAvailability(req({ duration: 121 }), NOW, c);
  checkAvailability(req({ start: "2030-01-15T10:30:00" }), NOW, c);
  assert.strictEqual(JSON.stringify(c), before);
});

test("AC6: invalid inputs return understandable feedback", () => {
  for (const bad of [req({ room: "Z999" }), req({ start: "not a date" }), req({ duration: 0 })]) {
    const r = checkAvailability(bad, NOW, campus());
    assert.strictEqual(r.available, false);
    assert.ok(r.message.length > 0);
  }
});

test("Issue #2: 121 minutes is rejected with a message stating the 120-minute limit", () => {
  const r = checkAvailability(req({ duration: 121 }), NOW, campus());
  assert.strictEqual(r.available, false);
  assert.ok(r.message.includes("120"), "message should mention the 120-minute limit");
  assert.ok(r.message.includes("121"), "message should echo the entered value");
});

test("Issue #2: 120 minutes (boundary) is still accepted", () => {
  const r = checkAvailability(req({ duration: 120 }), NOW, campus());
  assert.strictEqual(r.available, true);
});

test("Issue #2: 0 minutes is rejected with a message stating the limit", () => {
  const r = checkAvailability(req({ duration: 0 }), NOW, campus());
  assert.strictEqual(r.available, false);
  assert.ok(r.message.includes("120"));
});
test("Review: 121 minutes returns the full expected message", () => {
  const r = checkAvailability(req({ duration: 121 }), NOW, campus());
  assert.strictEqual(
    r.message,
    `Duration must be greater than 0 and at most ${MAX_DURATION} minutes. You entered 121.`
  );
});

test("Review: non-integer duration 60.5 is rejected with a clear message", () => {
  const r = checkAvailability(req({ duration: 60.5 }), NOW, campus());
  assert.strictEqual(r.available, false);
  assert.ok(r.message.includes("60.5"));
});

test("Review: message limit matches MAX_DURATION", () => {
  const r = checkAvailability(req({ duration: MAX_DURATION + 1 }), NOW, campus());
  assert.ok(r.message.includes(String(MAX_DURATION)));
});
