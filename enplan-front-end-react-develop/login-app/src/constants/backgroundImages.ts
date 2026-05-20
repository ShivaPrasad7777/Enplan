import { resolveCommonBase } from 'commonApp/iconUtils';

// Resolve background images relative to the common app base when available.
// `resolveCommonBase` is provided by the shared `commonApp` and allows the
// login-app to use the same static assets without duplicating files.
const getCommonAppIconUrl = (filename: string): string => {
  const commonBase = resolveCommonBase?.() ?? '';
  return commonBase ? `${commonBase}/icons/${filename}` : `/icons/${filename}`;
};

const images = [
  getCommonAppIconUrl('01.jpeg'),
  getCommonAppIconUrl('02.jpeg'),
  getCommonAppIconUrl('03.jpeg'),
  getCommonAppIconUrl('04.jpeg'),
  getCommonAppIconUrl('05.jpg'),
  getCommonAppIconUrl('06.jpg')
];

export default images;
