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

  it('clicking again during purring resets the duration instead of ending it', () => {
    render(<PetView />);
    act(() => {
      fireEvent.click(getCatSprite());
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    act(() => {
      fireEvent.click(getCatSprite());
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'purring');

    // most of the purr duration elapses, then a second click should restart it
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    act(() => {
      fireEvent.click(getCatSprite());
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'purring');

    // had the timer not reset, the original duration would have elapsed by now
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'purring');

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'active');
  });

  it('sits and looks up when the pointer is far above the ground, then jumps after a delay', () => {
    render(<PetView />);
    act(() => {
      fireEvent.click(getCatSprite());
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'active');

    act(() => {
      fireEvent.mouseMove(window, { clientX: 200, clientY: -1000 });
    });
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'lookingUp');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'jumping');

    act(() => {
      // pointer comes back down before the jump animation finishes
      fireEvent.mouseMove(window, { clientX: 200, clientY: 0 });
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'active');
  });

  it('stays grounded for the jump animation\'s first frame before leaving the ground', () => {
    render(<PetView />);
    act(() => {
      fireEvent.click(getCatSprite());
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    act(() => {
      fireEvent.mouseMove(window, { clientX: 200, clientY: -1000 });
    });
    act(() => {
      vi.advanceTimersByTime(20);
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'jumping');
    const groundY = getCatSprite().style.transform.match(/translate\([^,]+,\s*([-\d.]+)px\)/)?.[1];

    // still within the first frame's share of the jump duration -> y unchanged
    act(() => {
      vi.advanceTimersByTime(50);
    });
    const yAtFirstFrame = getCatSprite().style.transform.match(/translate\([^,]+,\s*([-\d.]+)px\)/)?.[1];
    expect(yAtFirstFrame).toBe(groundY);

    // past the first frame -> airborne, y should have changed
    act(() => {
      vi.advanceTimersByTime(700);
    });
    const yAirborne = getCatSprite().style.transform.match(/translate\([^,]+,\s*([-\d.]+)px\)/)?.[1];
    expect(yAirborne).not.toBe(groundY);
  });

  it('leaps to the pointer x position while jumping', () => {
    render(<PetView />);
    act(() => {
      fireEvent.click(getCatSprite());
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    act(() => {
      fireEvent.mouseMove(window, { clientX: 700, clientY: -1000 });
    });
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'lookingUp');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'jumping');

    act(() => {
      // past the jump animation's own duration, the leap should have landed on the pointer
      vi.advanceTimersByTime(2000);
    });
    expect(getCatSprite().style.transform).toContain('translate(700px');
  });

  it('lets a click during look-up interrupt the jump and go straight to purring', () => {
    render(<PetView />);
    act(() => {
      fireEvent.click(getCatSprite());
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    act(() => {
      fireEvent.mouseMove(window, { clientX: 200, clientY: -1000 });
    });
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'lookingUp');

    act(() => {
      fireEvent.click(getCatSprite());
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'purring');
  });

  it('falls back asleep after a period of inactivity while active', () => {
    render(<PetView />);
    act(() => {
      fireEvent.click(getCatSprite());
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'active');

    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'idle');
    expect(getCatSprite()).toHaveAttribute('data-animation-id', 'idle-blink');
  });

  it('resets the inactivity timer on pointer movement instead of falling asleep', () => {
    render(<PetView />);
    act(() => {
      fireEvent.click(getCatSprite());
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    act(() => {
      vi.advanceTimersByTime(15000);
    });
    act(() => {
      fireEvent.mouseMove(window, { clientX: 300, clientY: 0 });
    });
    act(() => {
      vi.advanceTimersByTime(20);
    });
    act(() => {
      vi.advanceTimersByTime(15000);
    });
    expect(screen.getByTestId('pet-view')).toHaveAttribute('data-cat-state', 'active');
  });

  it('starts in the idle state already showing the sleeping animation', () => {
    render(<PetView />);
    expect(getCatSprite()).toHaveAttribute('data-animation-id', 'idle-blink');
  });

  it('walks toward a distant pointer after the start delay', () => {
    render(<PetView />);
    act(() => {
      fireEvent.click(getCatSprite());
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    act(() => {
      fireEvent.mouseMove(window, { clientX: 500, clientY: 0 });
    });
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(getCatSprite()).toHaveAttribute('data-animation-id', 'walk');
  });
});
