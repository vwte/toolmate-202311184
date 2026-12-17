'use strict';

const { randomUUID } = require('node:crypto');

/**
 * Data access layer. It uses only a small part of the MongoDB driver API
 * (insertOne, findOne, find().toArray(), updateOne, deleteOne with equality
 * filters), so the same code runs on MongoDB and on the in-memory test double.
 */
function createStore(db) {
  const col = (name) => db.collection(name);

  async function insert(name, doc) {
    const record = { _id: randomUUID(), ...doc, createdAt: new Date().toISOString() };
    await col(name).insertOne(record);
    return record;
  }

  const findOne = (name, filter) => col(name).findOne(filter);
  const findMany = (name, filter = {}) => col(name).find(filter).toArray();

  async function update(name, id, changes) {
    await col(name).updateOne({ _id: id }, { $set: changes });
    return col(name).findOne({ _id: id });
  }

  const remove = (name, id) => col(name).deleteOne({ _id: id });

  return { insert, findOne, findMany, update, remove };
}

module.exports = { createStore };
