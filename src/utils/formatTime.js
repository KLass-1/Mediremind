/**
 * Formats a 24-hour time string (e.g. "22:38" or "08:00") into 12-hour format (e.g. "10:38 PM" or "8:00 AM").
 * @param {string} timeStr - Time string in HH:mm format
 * @returns {string} Formatted 12-hour time string
 */
export const formatTime12h = (timeStr) => {
  if (!timeStr || typeof timeStr !== 'string') return timeStr || '';
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  
  const hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  if (isNaN(hours)) return timeStr;
  
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours % 12 || 12;
  return `${hours12}:${minutes} ${ampm}`;
};
