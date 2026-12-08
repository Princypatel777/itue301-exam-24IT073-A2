const NodeCache = require('node-cache');

const CACHE_KEYS = {
  HUBS_ALL: 'hubs:all',
};

const cache = new NodeCache({ stdTTL: 60 });

module.exports = {
  cache,
  CACHE_KEYS,
};
