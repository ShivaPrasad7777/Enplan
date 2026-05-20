/**
 * SessionStorage helper for storing minimal logged-in user details
 * Centralized clean implementation so other microfrontends can re-export from here.
 */

const SESSION_USER_KEY = 'loggedInUser';

export interface SessionUserData {
  firstName: string;
  lastName: string;
  email: string;
  timestamp: number;
}

export const saveSessionUser = (firstName: string, lastName: string, email: string): void => {
  try {
    const data: SessionUserData = { firstName, lastName, email, timestamp: Date.now() };
    sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(data));
    console.debug('sessionUser: saved', data);
  } catch (error) {
    console.warn('sessionUser: failed to save user', error);
  }
};

export const getSessionUser = (): SessionUserData | null => {
  try {
    const raw = sessionStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    const data: SessionUserData = JSON.parse(raw);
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
};

export const clearSessionUser = (): void => {
  try {
    sessionStorage.removeItem(SESSION_USER_KEY);
    console.debug('sessionUser: cleared');
  } catch (error) {
    console.warn('sessionUser: failed to clear', error);
  }
};

export default { saveSessionUser, getSessionUser, clearSessionUser };
