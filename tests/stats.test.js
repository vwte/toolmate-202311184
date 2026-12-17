'use strict';

// F4 booking statistics - regression tests added after the quality gate blocked PR #23
const {
  utilisation, disputeRate, averageRating, bookingsPerCategory, topCategories, ownerSummary,
} = require('../src/features/stats');

const tools = [
  { _id: 't1', category: 'Power tools' },
  { _id: 't2', category: 'Garden' },
  { _id: 't3', category: 'Ladders' },
];
const bookings = [
  { ownerId: 'o1', toolId: 't1', status: 'Completed', days: 3, rating: 5 },
  { ownerId: 'o1', toolId: 't1', status: 'Disputed', days: 2, rating: 2 },
  { ownerId: 'o1', toolId: 't2', status: 'Completed', days: 1, rating: 4 },
  { ownerId: 'o2', toolId: 't3', status: 'Rejected', days: 4 },
  { ownerId: 'o2', toolId: 'gone', status: 'Pending', days: 1 },
];

describe('F4 booking statistics', () => {
  test('utilisation counts completed days over the period', () => {
    expect(utilisation(bookings, 10)).toBe(40);
  });

  test('dispute rate is the share of disputed bookings', () => {
    expect(disputeRate(bookings)).toBe(20);
  });

  test('average rating ignores unrated bookings and rounds to one decimal', () => {
    expect(averageRating(bookings)).toBe(3.7);
    expect(averageRating([{ status: 'Pending' }])).toBeNull();
  });

  test('bookings are counted per category, unknown tools included', () => {
    expect(bookingsPerCategory(bookings, tools)).toEqual({ 'Power tools': 2, Garden: 1, Ladders: 1, Unknown: 1 });
  });

  test('top categories are sorted by count, then by name, and limited', () => {
    expect(topCategories(bookings, tools, 2)).toEqual([
      { category: 'Power tools', count: 2 },
      { category: 'Garden', count: 1 },
    ]);
    expect(topCategories(bookings, tools)).toHaveLength(3);
  });

  test('owner summary combines the statistics for one owner', () => {
    expect(ownerSummary('o1', bookings, tools, 10)).toEqual({
      ownerId: 'o1',
      bookings: 3,
      utilisation: 40,
      disputeRate: 33,
      averageRating: 3.7,
      topCategories: [{ category: 'Power tools', count: 2 }, { category: 'Garden', count: 1 }],
    });
  });

  test('empty or invalid input gives safe defaults', () => {
    expect(utilisation(null, 10)).toBe(0);
    expect(utilisation(bookings, 0)).toBe(0);
    expect(disputeRate([])).toBe(0);
    expect(disputeRate(undefined)).toBe(0);
    expect(averageRating('x')).toBeNull();
    expect(ownerSummary('nobody', bookings, tools, 7).bookings).toBe(0);
  });
});
