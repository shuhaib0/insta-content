import { render, screen } from '@testing-library/react';
import { ProgressBar } from '../ProgressBar';

describe('ProgressBar', () => {
  it('renders with correct percentage', () => {
    render(<ProgressBar value={75} />);
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('hides percentage when showPercentage is false', () => {
    render(<ProgressBar value={50} showPercentage={false} />);
    expect(screen.queryByText('50%')).not.toBeInTheDocument();
  });

  it('clamps value to 0-100 range', () => {
    const { rerender } = render(<ProgressBar value={150} />);
    expect(screen.getByText('100%')).toBeInTheDocument();

    rerender(<ProgressBar value={-10} />);
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('rounds percentage to nearest integer', () => {
    render(<ProgressBar value={75.7} />);
    expect(screen.getByText('76%')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<ProgressBar value={50} className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('applies correct size classes', () => {
    const { container, rerender } = render(<ProgressBar value={50} size="sm" />);
    expect(container.querySelector('[role="progressbar"]')).toHaveClass('h-2');

    rerender(<ProgressBar value={50} size="md" />);
    expect(container.querySelector('[role="progressbar"]')).toHaveClass('h-3');

    rerender(<ProgressBar value={50} size="lg" />);
    expect(container.querySelector('[role="progressbar"]')).toHaveClass('h-4');
  });
});