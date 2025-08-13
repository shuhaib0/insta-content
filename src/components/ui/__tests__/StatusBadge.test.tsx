import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../StatusBadge';

describe('StatusBadge', () => {
  it('renders queued status correctly', () => {
    render(<StatusBadge status="queued" />);
    expect(screen.getByText('Queued')).toBeInTheDocument();
  });

  it('renders running status correctly', () => {
    render(<StatusBadge status="running" />);
    expect(screen.getByText('Running')).toBeInTheDocument();
  });

  it('renders success status correctly', () => {
    render(<StatusBadge status="success" />);
    expect(screen.getByText('Success')).toBeInTheDocument();
  });

  it('renders error status correctly', () => {
    render(<StatusBadge status="error" />);
    expect(screen.getByText('Error')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<StatusBadge status="success" className="custom-class" />);
    const badge = screen.getByText('Success');
    expect(badge).toHaveClass('custom-class');
  });

  it('applies correct color classes for each status', () => {
    const { rerender } = render(<StatusBadge status="queued" />);
    let badge = screen.getByText('Queued');
    expect(badge).toHaveClass('bg-gray-100', 'text-gray-800');

    rerender(<StatusBadge status="running" />);
    badge = screen.getByText('Running');
    expect(badge).toHaveClass('bg-blue-100', 'text-blue-800');

    rerender(<StatusBadge status="success" />);
    badge = screen.getByText('Success');
    expect(badge).toHaveClass('bg-green-100', 'text-green-800');

    rerender(<StatusBadge status="error" />);
    badge = screen.getByText('Error');
    expect(badge).toHaveClass('bg-red-100', 'text-red-800');
  });
});