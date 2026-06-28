import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('App', () => {
  it('defaults to the Pet view', () => {
    render(<App />);
    expect(screen.getByTestId('pet-view')).toBeInTheDocument();
  });

  it('switches to the Camera stub when its nav entry is clicked', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Camera' }));
    expect(screen.getByTestId('camera-view-stub')).toBeInTheDocument();
    expect(screen.queryByTestId('pet-view')).not.toBeInTheDocument();
  });
});
