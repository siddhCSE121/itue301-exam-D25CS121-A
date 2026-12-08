const express = require('express');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();
const statusFlow = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function makeTrackingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP-${Date.now()}-${randomDigits}`;
}

router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  async (req, res) => {
    const customer = await Customer.findById(req.user.id).select('email');
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer account not found.',
      });
    }

    const hub = await Hub.findById(req.body.originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'The origin hub does not exist or is not operational.',
      });
    }

    const multiplier = req.body.serviceType === 'express' ? 1.5 : 1;
    const charge = Math.round((50 + 20 * req.body.weightKg) * multiplier);
    const parcel = await Parcel.create({
      trackingId: makeTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: req.body.destinationCity.trim(),
      weightKg: req.body.weightKg,
      serviceType: req.body.serviceType,
      charge,
    });

    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer.email,
    });

    return res.status(201).json({
      success: true,
      data: { parcel },
    });
  },
);

router.get('/', authGuard, authorize('agent'), async (_req, res) => {
  const parcels = await Parcel.find()
    .populate('originHubId', 'name city')
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    data: { parcels },
  });
});

router.get(
  '/my',
  authGuard,
  authorize('customer'),
  async (req, res) => {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: { parcels },
    });
  },
);

router.patch('/:id/cancel', authGuard, async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({
      success: false,
      message: 'Parcel not found.',
    });
  }

  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only cancel your own parcels.',
    });
  }

  if (parcel.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: 'Only booked parcels can be cancelled.',
    });
  }

  parcel.status = 'cancelled';
  await parcel.save();
  return res.status(200).json({ success: true, data: { parcel } });
});

router.patch(
  '/:id/status',
  authGuard,
  authorize('agent'),
  async (req, res) => {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const currentIndex = statusFlow.indexOf(parcel.status);
    const nextIndex = statusFlow.indexOf(req.body.status);
    if (currentIndex < 0 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: 'Parcel status must move forward by exactly one step.',
      });
    }

    parcel.status = req.body.status;
    await parcel.save();
    return res.status(200).json({ success: true, data: { parcel } });
  },
);

module.exports = router;
