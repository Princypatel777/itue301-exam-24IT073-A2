const crypto = require('crypto');
const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const { parcelEvents, PARCEL_EVENTS } = require('../events/parcelEvents');

const ALLOWED_NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  const total = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(total);
}

function generateTrackingId() {
  const timestamp = Date.now();
  const randomDigits = crypto.randomInt(1000, 10000);
  return `SP${timestamp}${randomDigits}`;
}

async function createParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!mongoose.isValidObjectId(originHubId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid originHubId format.',
      });
    }

    const hub = await Hub.findById(originHubId);

    if (!hub) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist.',
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently not operational.',
      });
    }

    // Always calculate charge on backend and ignore any charge sent by client
    const charge = calculateCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    const customer = await Customer.findById(req.user.id).select('email').lean();

    // Emit parcel-booked asynchronously without awaiting notification completion
    parcelEvents.emit(PARCEL_EVENTS.BOOKED, {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email || 'unknown',
    });

    return res.status(201).json({
      success: true,
      trackingId: parcel.trackingId,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
}

async function cancelParcel(req, res, next) {
  try {
    const { id } = req.params;

    const parcel = await Parcel.findById(id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel with status '${parcel.status}'. Only 'booked' parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    parcelEvents.emit(PARCEL_EVENTS.CANCELLED, parcel);

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateParcelStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (typeof status !== 'string' || !status.trim()) {
      return res.status(400).json({
        success: false,
        message: 'New parcel status is required.',
      });
    }

    const parcel = await Parcel.findById(id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const expectedNextStatus = ALLOWED_NEXT_STATUS[parcel.status];

    if (!expectedNextStatus || status !== expectedNextStatus) {
      const allowedMsg = expectedNextStatus
        ? `Next allowed status is '${expectedNextStatus}'.`
        : `No further status transitions allowed from '${parcel.status}'.`;

      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${status}'. ${allowedMsg}`,
      });
    }

    parcel.status = status;
    await parcel.save();

    parcelEvents.emit(PARCEL_EVENTS.STATUS_UPDATED, parcel);

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
