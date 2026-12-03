// Smart Campus Room Availability Checker - core logic.
// Pure function: it never modifies the bookings it receives (AC5).
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SmartCampus = factory();
})(this, function () {
  const MAX_DURATION = 120;

  function result(available, message) {
    return { available, message };
  }

  function overlaps(startA, endA, startB, endB) {
    // Adjacent intervals (end == start) do NOT overlap.
    return startA < endB && startB < endA;
  }

  /**
   * @param {{room:string,start:Date|string,duration:number}} request
   * @param {Date} now
   * @param {{rooms:string[],blockedRooms:string[],bookings:Array}} campus
   */
  function checkAvailability(request, now, campus) {
    const { room, duration } = request;
    const start = new Date(request.start);

    if (!campus.rooms.includes(room)) {
      return result(false, "Unknown room.");
    }
    if (Number.isNaN(start.getTime())) {
      return result(false, "Invalid start time.");
    }
    if (start <= now) {                                   // AC1
      return result(false, "Start time must be in the future.");
    }
    if (!Number.isInteger(duration) || duration <= 0 || duration > MAX_DURATION) { // AC2, AC6
      return result(false, `Duration must be greater than 0 and at most ${MAX_DURATION} minutes. You entered ${duration}.`);
    }
    if (campus.blockedRooms.includes(room)) {             // AC4
      return result(false, "Room is blocked and unavailable.");
    }

    const end = new Date(start.getTime() + duration * 60000);
    const clash = campus.bookings.some((b) => {          // AC3
      if (b.room !== room) return false;
      const bStart = new Date(b.start);
      const bEnd = new Date(bStart.getTime() + b.duration * 60000);
      return overlaps(start, end, bStart, bEnd);
    });
    if (clash) {
      return result(false, "Room is already booked for this time.");
    }
    return result(true, "Room is available."); // AC5: nothing is saved or changed
  }

  return { checkAvailability, MAX_DURATION };
});
