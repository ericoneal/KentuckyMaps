export function formatCoordinates({ latitude, longitude }) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const lat = latitude.toFixed(6);
  const lon = longitude.toFixed(6);
  return { latitude: lat, longitude: lon, text: `${lat}, ${lon}` };
}
