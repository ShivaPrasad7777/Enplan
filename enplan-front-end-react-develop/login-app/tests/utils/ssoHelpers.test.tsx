import React from 'react';
import { render } from '@testing-library/react';
import { Box } from '@mui/material';

import {
  isSuccessData,
  extractNamesAndEmail,
  cleanupAuthQuery,
  determineProvider,
  ProviderIcon,
} from '../../src/utils/ssoHelpers';

describe('ssoHelpers utilities', () => {
  describe('isSuccessData', () => {
    it('returns true for boolean true', () => {
      expect(isSuccessData(true)).toBe(true);
    });

    it('returns false for boolean false', () => {
      expect(isSuccessData(false)).toBe(false);
    });

    it('returns true for object with success true', () => {
      expect(isSuccessData({ success: true })).toBe(true);
    });

    it('returns false for object with success false', () => {
      expect(isSuccessData({ success: false })).toBe(false);
    });

    it('returns false for non-boolean/non-object values', () => {
      expect(isSuccessData('hello')).toBe(false);
      expect(isSuccessData(123)).toBe(false);
      expect(isSuccessData(null)).toBe(false);
      expect(isSuccessData(undefined)).toBe(false);
    });

    it('handles object success variants and falsy values', () => {
      expect(isSuccessData({ success: 'yes' })).toBe(true);
      expect(isSuccessData({ success: 1 })).toBe(true);
      expect(isSuccessData({ success: 0 })).toBe(false);
      expect(isSuccessData({})).toBe(false);
    });
  });

  describe('extractNamesAndEmail', () => {
    it('prefers firstName then firstname then displayName', () => {
      expect(extractNamesAndEmail({ firstName: 'A', firstname: 'B', displayName: 'C', lastName: 'L', email: 'e@x' }))
        .toEqual({ firstNameVal: 'A', lastNameVal: 'L', emailVal: 'e@x' });
    });

    it('falls back to firstname and emailId variants', () => {
      expect(extractNamesAndEmail({ firstname: 'B', lastname: 'L', emailId: 'x@y' }))
        .toEqual({ firstNameVal: 'B', lastNameVal: 'L', emailVal: 'x@y' });
    });

    it('uses displayName when firstName and firstname are nullish', () => {
      expect(extractNamesAndEmail({ firstName: null, firstname: null, displayName: 'Display', lastname: 'LL', emailid: 'lower@z' }))
        .toEqual({ firstNameVal: 'Display', lastNameVal: 'LL', emailVal: 'lower@z' });
    });

    it('handles lowercase emailid and lastname variants', () => {
      expect(extractNamesAndEmail({ emailid: 'lcase@x', lastname: 'last' }))
        .toEqual({ firstNameVal: '', lastNameVal: 'last', emailVal: 'lcase@x' });
    });

    it('prefers defined empty strings over fallbacks (nullish coalescing semantics)', () => {
      expect(extractNamesAndEmail({ firstName: '', firstname: 'ShouldNotUse', displayName: 'AlsoNo', lastName: '', lastname: 'Nope', email: '', emailId: 'nope' }))
        .toEqual({ firstNameVal: '', lastNameVal: '', emailVal: '' });

      expect(extractNamesAndEmail({ firstName: undefined, firstname: '', displayName: 'Display', lastname: undefined, emailId: '' }))
        .toEqual({ firstNameVal: '', lastNameVal: '', emailVal: '' });
    });

    it('handles missing or invalid data gracefully', () => {
      expect(extractNamesAndEmail(null)).toEqual({ firstNameVal: '', lastNameVal: '', emailVal: '' });
      expect(extractNamesAndEmail(undefined)).toEqual({ firstNameVal: '', lastNameVal: '', emailVal: '' });
      expect(extractNamesAndEmail('string' as any)).toEqual({ firstNameVal: '', lastNameVal: '', emailVal: '' });
    });
  });

  describe('cleanupAuthQuery', () => {
    let originalLocation: Location;
    let replaceStateSpy: jest.SpyInstance;

    beforeEach(() => {
      // save original location
      originalLocation = window.location;
      // @ts-ignore - replace readonly location with mock
      delete (window as any).location;
      (window as any).location = { pathname: '/basepath' } as Location;
      replaceStateSpy = jest.spyOn(window.history, 'replaceState').mockImplementation(() => undefined);
    });

    afterEach(() => {
      replaceStateSpy.mockRestore();
      // restore original location
      // @ts-ignore
      window.location = originalLocation;
    });

    it('removes auth params and updates history when params exist', () => {
      const params = new URLSearchParams('code=123&state=abc&keep=1');
      cleanupAuthQuery(params);
      expect(replaceStateSpy).toHaveBeenCalledTimes(1);
      expect(replaceStateSpy).toHaveBeenCalledWith({}, '', '/basepath?keep=1');
    });

    it('removes auth params and updates history to base path when empty', () => {
      const params = new URLSearchParams('code=1');
      cleanupAuthQuery(params);
      expect(replaceStateSpy).toHaveBeenCalledWith({}, '', '/basepath');
    });

    it('catches and logs when replaceState throws', () => {
      replaceStateSpy.mockImplementation(() => { throw new Error('fail'); });
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
      const params = new URLSearchParams('code=1');
      cleanupAuthQuery(params);
      expect(warnSpy).toHaveBeenCalled();
      warnSpy.mockRestore();
    });
  });

  describe('determineProvider', () => {
    let originalReferrer: string | undefined;

    beforeEach(() => {
      originalReferrer = document.referrer;
    });

    afterEach(() => {
      // @ts-ignore
      Object.defineProperty(document, 'referrer', { value: originalReferrer, configurable: true });
    });

    it('returns provider when state starts with provider:', () => {
      expect(determineProvider('provider:Google')).toBe('Google');
    });

    it('handles provider: with no value after colon', () => {
      expect(determineProvider('provider:')).toBe('');
    });

    it('detects Microsoft from referrer', () => {
      // @ts-ignore
      Object.defineProperty(document, 'referrer', { value: 'https://login.microsoftonline.com/some' });
      expect(determineProvider(null)).toBe('Microsoft');
    });

    it('detects Google from referrer', () => {
      // @ts-ignore
      Object.defineProperty(document, 'referrer', { value: 'https://accounts.google.com/some' });
      expect(determineProvider(null)).toBe('Google');
    });

    it('detects Google from generic google referrer', () => {
      // @ts-ignore
      Object.defineProperty(document, 'referrer', { value: 'https://subdomain.google.com/path' });
      expect(determineProvider(null)).toBe('Google');
    });

    it('defaults to Microsoft when unknown', () => {
      // @ts-ignore
      Object.defineProperty(document, 'referrer', { value: 'https://example.com' });
      expect(determineProvider(null)).toBe('Microsoft');
    });

    it('handles undefined referrer by using default', () => {
      // @ts-ignore
      Object.defineProperty(document, 'referrer', { value: undefined });
      expect(determineProvider(null)).toBe('Microsoft');
    });
  });

  describe('ProviderIcon component', () => {
    it('renders Microsoft logo when name contains microsoft', () => {
      const { container } = render(<ProviderIcon name="Microsoft Account" />);
      // MicrosoftLogo renders an svg element in icons; assert svg exists
      expect(container.querySelector('svg')).toBeTruthy();
    });

    it('renders Google logo when name contains google', () => {
      const { container } = render(<ProviderIcon name="google-oauth" />);
      expect(container.querySelector('svg')).toBeTruthy();
    });

    it('renders empty fragment when provider unknown', () => {
      const { container } = render(<ProviderIcon name="unknown" />);
      // no svg should be present
      expect(container.querySelector('svg')).toBeNull();
    });

    it('renders empty fragment when name is undefined or null', () => {
      const { container } = render(<ProviderIcon name={undefined} />);
      expect(container.querySelector('svg')).toBeNull();
      const { container: c2 } = render(<ProviderIcon name={null as any} />);
      expect(c2.querySelector('svg')).toBeNull();
    });

    it('accepts and applies iconSx prop without throwing', () => {
      const { container } = render(<ProviderIcon name="microsoft" iconSx={{ color: 'red' }} />);
      expect(container.querySelector('svg')).toBeTruthy();
    });
  });
});
