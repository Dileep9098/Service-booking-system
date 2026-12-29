export const DELIVERY_ARRIVAL_RADIUS_METERS = 150;
export const DELIVERY_LOCATION_MAX_ACCURACY_METERS = 100;

const toRadians = (degrees) => degrees * (Math.PI / 180);

export const distanceMeters = (first, second) => {
  const earthRadius = 6371000;
  const latitudeDelta = toRadians(second.latitude - first.latitude);
  const longitudeDelta = toRadians(second.longitude - first.longitude);
  const firstLatitude = toRadians(first.latitude);
  const secondLatitude = toRadians(second.latitude);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(firstLatitude) *
      Math.cos(secondLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export const validateDeliveryArrival = ({ riderLocation, destination, now = Date.now() }) => {
  if (
    !Number.isFinite(destination?.latitude) ||
    !Number.isFinite(destination?.longitude) ||
    !Number.isFinite(destination?.locationAccuracy) ||
    destination.locationAccuracy > DELIVERY_LOCATION_MAX_ACCURACY_METERS
  ) {
    return { valid: false, message: "Customer delivery pin is missing or inaccurate" };
  }
  if (
    !Number.isFinite(riderLocation?.latitude) ||
    !Number.isFinite(riderLocation?.longitude)
  ) {
    return { valid: false, message: "Rider location is missing" };
  }
  if (
    !Number.isFinite(riderLocation.accuracy) ||
    riderLocation.accuracy > DELIVERY_LOCATION_MAX_ACCURACY_METERS
  ) {
    return { valid: false, message: "Rider location accuracy is outside the allowed range" };
  }
  const updatedAt = riderLocation.updatedAt?.getTime?.() ??
    new Date(riderLocation.updatedAt).getTime();
  if (!Number.isFinite(updatedAt) || now - updatedAt > 60000) {
    return { valid: false, message: "Rider location fix is stale" };
  }
  const distance = distanceMeters(riderLocation, destination);
  if (distance > DELIVERY_ARRIVAL_RADIUS_METERS) {
    return {
      valid: false,
      distanceMeters: distance,
      message: `Rider is outside the ${DELIVERY_ARRIVAL_RADIUS_METERS} m arrival radius`
    };
  }
  return { valid: true, distanceMeters: distance };
};
