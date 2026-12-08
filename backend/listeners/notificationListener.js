const { parcelEvents, PARCEL_EVENTS } = require('../events/parcelEvents');

let notificationListenerRegistered = false;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function registerNotificationListener() {
  if (notificationListenerRegistered) {
    return;
  }

  parcelEvents.on(PARCEL_EVENTS.BOOKED, async (payload) => {
    try {
      const { trackingId, destinationCity, customerEmail } = payload || {};
      const startTimestamp = new Date().toISOString();
      console.log(
        `[NOTIFY] start ${startTimestamp} | SMS to ${customerEmail} for ${trackingId} (${destinationCity})`
      );

      await delay(2000);

      const doneTimestamp = new Date().toISOString();
      console.log(
        `[NOTIFY] done ${doneTimestamp} | SMS sent to ${customerEmail} for ${trackingId}`
      );
    } catch (err) {
      console.error('[NOTIFY] error:', err.message);
    }
  });

  notificationListenerRegistered = true;
}

module.exports = registerNotificationListener;
