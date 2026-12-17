import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FocusStartingPointReset } from '../FocusStartingPointReset';

let mockPathname = '/';

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

const focusedElements: EventTarget[] = [];
const recordFocusedElement = (focusEvent: FocusEvent) => {
  if (focusEvent.target !== null) {
    focusedElements.push(focusEvent.target);
  }
};

const renderWithPathname = (pathname: string) => {
  mockPathname = pathname;

  return render(
    <>
      <FocusStartingPointReset />
      <a href="https://example.com/">link</a>
      <input aria-label="input" />
    </>,
  );
};

const navigateTo = (rerender: ReturnType<typeof render>['rerender'], pathname: string) => {
  mockPathname = pathname;
  rerender(
    <>
      <FocusStartingPointReset />
      <a href="https://example.com/">link</a>
      <input aria-label="input" />
    </>,
  );
};

const getSentinel = (container: HTMLElement) => {
  return container.querySelector('span[tabindex="-1"]');
};

beforeEach(() => {
  focusedElements.length = 0;
  document.addEventListener('focusin', recordFocusedElement);
});

afterEach(() => {
  document.removeEventListener('focusin', recordFocusedElement);
  window.location.hash = '';
});

describe('FocusStartingPointReset', () => {
  it('初回表示では先頭の要素にフォーカスしない', () => {
    const { container } = renderWithPathname('/');

    expect(focusedElements).not.toContain(getSentinel(container));
  });

  it('pathnameが変わると先頭の要素にフォーカスしてすぐ外す', () => {
    const { container, rerender } = renderWithPathname('/');

    navigateTo(rerender, '/tools/vision-deficiency-playground/');

    expect(focusedElements).toContain(getSentinel(container));
    expect(document.activeElement).toBe(document.body);
  });

  it('クリックしたリンクにフォーカスが残っていても先頭の要素にフォーカスする', () => {
    const { container, getByRole, rerender } = renderWithPathname('/');
    getByRole('link').focus();

    navigateTo(rerender, '/tools/vision-deficiency-playground/');

    expect(focusedElements).toContain(getSentinel(container));
    expect(document.activeElement).toBe(document.body);
  });

  it('入力欄にフォーカスがあるときはフォーカスを奪わない', () => {
    const { container, getByRole, rerender } = renderWithPathname('/');
    const input = getByRole('textbox');
    input.focus();

    navigateTo(rerender, '/tools/vision-deficiency-playground/');

    expect(focusedElements).not.toContain(getSentinel(container));
    expect(document.activeElement).toBe(input);
  });

  it('URLにハッシュがあるときは先頭の要素にフォーカスしない', () => {
    const { container, rerender } = renderWithPathname('/');
    window.location.hash = '#target';

    navigateTo(rerender, '/tools/vision-deficiency-playground/');

    expect(focusedElements).not.toContain(getSentinel(container));
  });

  it('pathnameが変わらない再描画では先頭の要素にフォーカスしない', () => {
    const { container, rerender } = renderWithPathname('/');

    navigateTo(rerender, '/');

    expect(focusedElements).not.toContain(getSentinel(container));
  });
});
