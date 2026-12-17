'use strict';

// Booking statistics helper (demo of the quality gate blocking untested code)
function utilisation(bookings, days) {
  if (!Array.isArray(bookings) || days <= 0) return 0;
  const booked = bookings.filter((b) => b.status === 'Completed').reduce((sum, b) => sum + b.days, 0);
  return Math.round((booked / days) * 100);
}

function disputeRate(bookings) {
  if (!Array.isArray(bookings) || bookings.length === 0) return 0;
  const disputed = bookings.filter((b) => b.status === 'Disputed').length;
  return Math.round((disputed / bookings.length) * 100);
}

module.exports = { utilisation, disputeRate };
