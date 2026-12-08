const parcelEvents = require('../events/parcelEvents');

const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

parcelEvents.on('parcel-booked', async (notification) => {
  const { trackingId, destinationCity, customerEmail } = notification;

  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} destination=${destinationCity} recipient=${customerEmail}`,
    );
    await delay(2000);
    console.log(
      `[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId}`,
    );
  } catch (error) {
    console.error(
      `[NOTIFY] failed trackingId=${trackingId}: ${error.message}`,
    );
  }
});
