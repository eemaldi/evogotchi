import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PetView } from './PetView';

function getCatSprite() {
  return document.querySelector('.cat-sprite') as HTMLElement;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('PetView', () => {
  it('renders a background and starts the cat in the idle state', () => {
    render(<PetView />);
    expect(screen.getByTestId('scene-background')).toBeInTheDocument();
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'idle');
  });

  it('transitions idle -> transitioning -> active when the cat is clicked', () => {
    render(<PetView />);
    act(() => {
      fireEvent.click(getCatSprite());
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'transitioning');

    // advance past the non-looping transition-wake animation duration
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'active');
  });

  it('transitions active -> purring -> active on click, then auto-resolves after the purr duration', () => {
    render(<PetView />);
    act(() => {
      fireEvent.click(getCatSprite());
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'active');

    act(() => {
      fireEvent.click(getCatSprite());
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'purring');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'active');
  });
});
