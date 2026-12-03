// Fictional data only. No real people, rooms or bookings.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SmartCampusData = factory();
})(this, function () {
  const ROOMS = ["A101", "B202", "C303"];
  const BLOCKED_ROOMS = ["C303"]; // under maintenance (fictional)
  const BOOKINGS = [
    { room: "A101", start: "2030-01-15T10:00:00", duration: 60 },
    { room: "A101", start: "2030-01-15T14:00:00", duration: 90 },
    { room: "B202", start: "2030-01-15T09:00:00", duration: 120 },
  ];
  return { ROOMS, BLOCKED_ROOMS, BOOKINGS };
});
