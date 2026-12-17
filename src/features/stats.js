'use strict';

// F4 booking statistics for tool owners (utilisation, disputes, ratings, categories)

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

function averageRating(bookings) {
  if (!Array.isArray(bookings)) return null;
  const rated = bookings.filter((b) => Number.isInteger(b.rating));
  if (rated.length === 0) return null;
  const total = rated.reduce((sum, b) => sum + b.rating, 0);
  return Math.round((total / rated.length) * 10) / 10;
}

function bookingsPerCategory(bookings, tools) {
  const categoryOf = new Map(tools.map((t) => [t._id, t.category]));
  const counts = {};
  for (const booking of bookings) {
    const category = categoryOf.get(booking.toolId) || 'Unknown';
    counts[category] = (counts[category] || 0) + 1;
  }
  return counts;
}

function topCategories(bookings, tools, limit = 3) {
  const counts = bookingsPerCategory(bookings, tools);
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([category, count]) => ({ category, count }));
}

function ownerSummary(ownerId, bookings, tools, days) {
  const own = bookings.filter((b) => b.ownerId === ownerId);
  return {
    ownerId,
    bookings: own.length,
    utilisation: utilisation(own, days),
    disputeRate: disputeRate(own),
    averageRating: averageRating(own),
    topCategories: topCategories(own, tools),
  };
}

module.exports = { utilisation, disputeRate, averageRating, bookingsPerCategory, topCategories, ownerSummary };
