// SessionStorage helper for storing minimal logged-in user details
// Plain JS module so consuming apps with different Babel configs can import it.

const SESSION_USER_KEY = 'loggedInUser';

export function saveSessionUser(firstName, lastName, email) {
  try {
    const data = { firstName, lastName, email, timestamp: Date.now() };
    sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(data));
    console.debug('sessionUser: saved', data);
  } catch (error) {
    console.warn('sessionUser: failed to save user', error);
  }
}

export function getSessionUser() {
  try {
    const raw = sessionStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
    if (Date.now() - data.timestamp > TWENTY_FOUR_HOURS) {
      clearSessionUser();
      return null;
    }
    return data;
  } catch (error) {
    console.warn('sessionUser: failed to read user', error);
    return null;
  }
}

export function clearSessionUser() {
  try {
    sessionStorage.removeItem(SESSION_USER_KEY);
    console.debug('sessionUser: cleared');
  } catch (error) {
    console.warn('sessionUser: failed to clear', error);
  }
}

export default { saveSessionUser, getSessionUser, clearSessionUser };
