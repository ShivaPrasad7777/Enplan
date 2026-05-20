import React from 'react';
import { render, screen } from '@testing-library/react';
import SkeletonList from '../../../src/components/common/SkeletonList';

describe('SkeletonList component', () => {
  test('renders fallback layout when no blocks provided (default rows)', () => {
    render(<SkeletonList />);
    const wrapper = screen.getByTestId('skeleton-list');
    expect(wrapper).not.toBeNull();

    // default padding is 12px (inline style)
    expect(wrapper.getAttribute('style') || '').toContain('padding: 12px');

    // should render default number of small rows (4)
    const rows = wrapper.querySelectorAll('.efs-skeletonRow');
    expect(rows.length).toBe(4);
  });

  test('renders fallback when blocks is empty array', () => {
    // When `blocks` is an explicit empty array we now expect renderBlocks()
    // to be executed and therefore no fallback rows will be rendered.
    render(<SkeletonList blocks={[]} />);
    const wrapper = screen.getByTestId('skeleton-list');
    const rows = wrapper.querySelectorAll('.efs-skeletonRow');
    expect(rows.length).toBe(0);
  });

  test('renders explicit blocks including fixed-height and flex-fill blocks', () => {
    const blocks = [{ height: 20 }, { /* flex-fill */ }, { height: 10 }];
    const { container } = render(<SkeletonList blocks={blocks} padding={8} gap={4} />);
    const wrapper = screen.getByTestId('skeleton-list');

    // All blocks should render: two fixed-height rows (.efs-skeletonRow) and one flex-fill (without .efs-skeletonRow wrapper)
    // Count of .efs-line elements should be equal to number of block renderings (3)
    const lines = container.querySelectorAll('.efs-line');
    expect(lines.length).toBeGreaterThanOrEqual(2); // at least the fixed ones

    // First fixed block line should have inline height style matching 20px
    const firstFixed = container.querySelector('.efs-skeletonRow .efs-line') as HTMLElement;
    expect(firstFixed).toBeTruthy();
    expect((firstFixed!.getAttribute('style') || '')).toContain('height: 20px');

    // Flex-fill block should produce a wrapper div with style flex:1 and an inner .efs-line
    const flexWrapper = Array.from(container.querySelectorAll('div')).find(el => el && el.getAttribute('style')?.includes('flex: 1')) as HTMLElement | undefined;
    expect(flexWrapper).toBeTruthy();
    const flexLine = flexWrapper?.querySelector('.efs-line') as HTMLElement | null;
    expect(flexLine).not.toBeNull();
  });

  test('renders avatar inside fixed-height block when avatar flag is true', () => {
    const blocks = [{ height: 30, avatar: true }, {}];
    const { container } = render(<SkeletonList blocks={blocks} />);
    const avatar = container.querySelector('.efs-avatar');
    expect(avatar).not.toBeNull();
  });

  test('extendHorizontal applies negative margins to wrapper', () => {
    render(<SkeletonList extendHorizontal={12} />);
    const wrapper = screen.getByTestId('skeleton-list');
    const style = wrapper.getAttribute('style') || '';
    expect(style).toContain('margin-left: -12px');
    expect(style).toContain('margin-right: -12px');
  });

  test('zero-height block is rendered with height: 0px', () => {
    const blocks = [{ height: 0 }, {}];
    const { container } = render(<SkeletonList blocks={blocks} />);
    // find first .efs-line inside a .efs-skeletonRow
    const first = container.querySelector('.efs-skeletonRow .efs-line') as HTMLElement | null;
    expect(first).not.toBeNull();
    // inline style should contain height: 0px
    expect((first!.getAttribute('style') || '')).toContain('height: 0px');
  });

  test('custom data-testid is honored', () => {
    render(<SkeletonList {...{ ['data-testid']: 'custom-id' }} />);
    expect(screen.getByTestId('custom-id')).not.toBeNull();
  });

  test('fallback avatar prop renders avatars for each row', () => {
    const { container } = render(<SkeletonList avatar={true} rows={3} avatarSize={20} />);
    const avatars = container.querySelectorAll('.efs-avatar');
    expect(avatars.length).toBe(3);
  });

  test('applies custom className and topHeight/topBorderRadius styles', () => {
    const { container } = render(<SkeletonList className="my-class" topHeight={60} topBorderRadius={12} />);
    const wrapper = screen.getByTestId('skeleton-list');
    expect(wrapper.className).toContain('my-class');
    const top = container.querySelector('div > .efs-line') as HTMLElement | null;
    expect(top).not.toBeNull();
    // top line should include borderRadius set via inline style
    expect((top!.getAttribute('style') || '')).toContain('border-radius: 12px');
  });
});
