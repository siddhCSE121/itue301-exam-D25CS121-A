const express = require('express');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { HUBS_CACHE_KEY, hubCache } = require('../cache/hubCache');

const router = express.Router();

router.get('/', async (_req, res) => {
  const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
  if (cachedHubs) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({
      success: true,
      data: { hubs: cachedHubs },
    });
  }

  const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
  hubCache.set(HUBS_CACHE_KEY, hubs);
  res.set('X-Cache', 'MISS');
  return res.status(200).json({ success: true, data: { hubs } });
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return res.status(404).json({
      success: false,
      message: 'Hub not found.',
    });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();
  hubCache.del(HUBS_CACHE_KEY);

  return res.status(200).json({
    success: true,
    data: { hub },
  });
});

module.exports = router;
