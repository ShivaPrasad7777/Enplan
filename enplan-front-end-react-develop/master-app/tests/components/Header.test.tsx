import React from 'react';
import { render } from '@testing-library/react';
import Header from '../../src/components/Header';

describe('master-app Header', () => {
  beforeEach(() => {});

  it('renders CommonHeader with expected class and 8 nav items and memoizes them', () => {
    const { getByTestId, rerender } = render(<Header />);

    const el = getByTestId('common-header');
    expect(el.getAttribute('data-class')).toBe('header');
    expect(el.getAttribute('data-nav-count')).toBe('8');

    // ensure navItems were passed to the mocked CommonHeader
    const navJson = el.getAttribute('data-nav-items') || '[]';
    const items = JSON.parse(navJson);
    expect(items).toBeDefined();
    expect(items.length).toBe(8);
    expect(items.map((i: any) => i.id)).toEqual([
      'home',
      'calendar',
      'location',
      'merchandise',
      'currency',
      'price',
      'size',
      'transaction',
    ]);

    // rerender and verify the nav items remain identical
    const before = el.getAttribute('data-nav-items');
    rerender(<Header />);
    const elAfter = getByTestId('common-header');
    const after = elAfter.getAttribute('data-nav-items');
    expect(after).toBe(before);
  });

  it('nav items include expected label and path values', () => {
    const { getByTestId } = render(<Header />);
    const el = getByTestId('common-header');
    const navJson = el.getAttribute('data-nav-items') || '[]';
    const items = JSON.parse(navJson);
    expect(items[0].path).toBe('home');
    expect(items[0].label).toBe('Home');
    const priceItem = items.find((it: any) => it.id === 'price');
    expect(priceItem).toBeDefined();
    expect(priceItem.path).toBe('price');
    const transactionItem = items.find((it: any) => it.id === 'transaction');
    expect(transactionItem).toBeDefined();
    expect(transactionItem.path).toBe('transaction');
    expect(transactionItem.label).toBe('Transactional Master');
  });
});
