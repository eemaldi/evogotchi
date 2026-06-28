import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CameraViewStub } from './CameraViewStub';

describe('CameraViewStub', () => {
  it('renders a coming-soon message', () => {
    render(<CameraViewStub />);
    expect(screen.getByTestId('camera-view-stub')).toHaveTextContent(/coming soon/i);
  });
});
