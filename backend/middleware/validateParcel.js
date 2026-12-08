const allowedServices = ['standard', 'express'];

function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string.',
    });
  }

  if (
    typeof weightKg !== 'number' ||
    !Number.isFinite(weightKg) ||
    weightKg < 0.1 ||
    weightKg > 30
  ) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a number from 0.1 to 30.',
    });
  }

  if (!allowedServices.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be standard or express.',
    });
  }

  if (typeof originHubId !== 'string' || !originHubId.trim()) {
    return res.status(400).json({
      success: false,
      message: 'originHubId is required.',
    });
  }

  return next();
}

module.exports = validateParcel;
