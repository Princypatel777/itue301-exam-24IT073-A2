const { EventEmitter } = require('events');

class ParcelEventEmitter extends EventEmitter {}

const PARCEL_EVENTS = {
  BOOKED: 'parcel-booked',
  CANCELLED: 'parcel:cancelled',
  STATUS_UPDATED: 'parcel:statusUpdated',
};

const parcelEvents = new ParcelEventEmitter();

module.exports = {
  ParcelEventEmitter,
  parcelEvents,
  PARCEL_EVENTS,
};
