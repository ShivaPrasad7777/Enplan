export const formatTime = (): string => {
  return new Date().toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  }) + ' IST';
};

/**
 * Formats a timestamp to "dd-month-yyyy hh:mm (PM/AM)" format
 * @param timestamp ISO timestamp string or Date object
 * @returns Formatted date string (e.g., "05-Aug-2025 02:00 PM")
 */
export const formatStatusTimestamp = (timestamp: string | Date | null | undefined): string => {
  if (!timestamp) return '';
  // If we receive a plain SQL-style timestamp like "2026-03-26 05:49:00"
  // (no timezone and a space between date and time), treat it as UTC by
  // converting it to an ISO string with trailing Z before parsing. This
  // avoids inconsistent parsing across browsers and ensures the displayed
  // time is converted to the user's local timezone.
  let date: Date;
  if (typeof timestamp === 'string') {
    // Prefer RegExp.exec() to extract SQL-like timestamp components
    // in a single regex and avoid separate test/match calls.
    const sqlLikeExec = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/;
    const parts = sqlLikeExec.exec(timestamp);
    if (parts) {
      // Parse SQL-style timestamp (no timezone) as LOCAL time by
      // extracting components and constructing a Date using the
      // numeric fields. This ensures the displayed value matches
      // the exact date/time stored in the database (which is
      // typically saved without timezone information).
      const year = Number(parts[1]);
      const month = Number(parts[2]) - 1; // JS months are 0-based
      const day = Number(parts[3]);
      const hour = Number(parts[4]);
      const minute = Number(parts[5]);
      const second = Number(parts[6]);
      date = new Date(year, month, day, hour, minute, second);
    } else {
      date = new Date(timestamp);
    }
  } else {
    date = timestamp instanceof Date ? timestamp : new Date(String(timestamp));
  }
  
  // Check if date is valid
  if (isNaN(date.getTime())) return '';
  
  // Get day with zero padding
  const dd = date.getDate().toString().padStart(2, '0');
  
  // Get month name (short format: Jan, Feb, Mar, etc.)
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = monthNames[date.getMonth()];
  
  // Get year
  const yyyy = date.getFullYear();
  
  // Get hours and minutes in 12-hour format
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours || 12; // the hour '0' should be '12'
  const hh = hours.toString().padStart(2, '0');
  const mm = minutes.toString().padStart(2, '0');
  
  return `${dd}-${month}-${yyyy} ${hh}:${mm} ${ampm}`;
};