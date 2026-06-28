import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NavMenu } from './NavMenu';

describe('NavMenu', () => {
  it('renders an entry for every configured view', () => {
    render(<NavMenu activeView="pet" onSelect={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Pet' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Camera' })).toBeInTheDocument();
  });

  it('marks the active view', () => {
    render(<NavMenu activeView="camera" onSelect={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Camera' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Pet' })).not.toHaveAttribute('aria-current');
  });

  it('calls onSelect with the clicked view id', async () => {
    const onSelect = vi.fn();
    render(<NavMenu activeView="pet" onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button', { name: 'Camera' }));
    expect(onSelect).toHaveBeenCalledWith('camera');
  });
});
