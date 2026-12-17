'use strict';

/**
 * In-memory test double for the subset of the MongoDB driver API that
 * src/db/store.js uses. Filters are equality matches, as in the store.
 */
function matches(doc, filter) {
  return Object.entries(filter).every(([key, value]) => doc[key] === value);
}

function createMemoryDb() {
  const collections = new Map();
  const getDocs = (name) => {
    if (!collections.has(name)) collections.set(name, []);
    return collections.get(name);
  };

  return {
    collection(name) {
      const docs = getDocs(name);
      return {
        async insertOne(doc) { docs.push({ ...doc }); return { insertedId: doc._id }; },
        async findOne(filter) {
          const found = docs.find((d) => matches(d, filter));
          return found ? { ...found } : null;
        },
        find(filter) {
          return { toArray: async () => docs.filter((d) => matches(d, filter)).map((d) => ({ ...d })) };
        },
        async updateOne(filter, update) {
          const found = docs.find((d) => matches(d, filter));
          if (found) Object.assign(found, update.$set);
          return { matchedCount: found ? 1 : 0 };
        },
        async deleteOne(filter) {
          const index = docs.findIndex((d) => matches(d, filter));
          if (index >= 0) docs.splice(index, 1);
          return { deletedCount: index >= 0 ? 1 : 0 };
        },
      };
    },
  };
}

module.exports = { createMemoryDb };
