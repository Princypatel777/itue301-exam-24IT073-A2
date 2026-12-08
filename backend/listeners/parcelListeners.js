const { parcelEvents, PARCEL_EVENTS } = require('../events/parcelEvents');

let listenersRegistered = false;

function registerParcelListeners() {
  if (listenersRegistered) {
    return;
  }

  parcelEvents.on(PARCEL_EVENTS.CANCELLED, (parcel) => {
    console.log(`[EVENT] Parcel cancelled: ${parcel.trackingId}`);
  });

  parcelEvents.on(PARCEL_EVENTS.STATUS_UPDATED, (parcel) => {
    console.log(
      `[EVENT] Parcel status updated: ${parcel.trackingId} -> ${parcel.status}`
    );
  });

  listenersRegistered = true;
}

module.exports = registerParcelListeners;
