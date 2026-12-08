const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const { cache, CACHE_KEYS } = require('../config/cache');

async function getHubs(req, res, next) {
  try {
    const cachedHubs = cache.get(CACHE_KEYS.HUBS_ALL);

    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();

    cache.set(CACHE_KEYS.HUBS_ALL, hubs);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
}

async function toggleHubOperational(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid hub ID format.',
      });
    }

    const hub = await Hub.findById(id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate cached hubs so the next GET /api/v1/hubs returns MISS with fresh data
    cache.del(CACHE_KEYS.HUBS_ALL);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getHubs,
  toggleHubOperational,
};
