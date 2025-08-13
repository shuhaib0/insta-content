import { render, screen } from '@testing-library/react';
import { LoadingSpinner, FullScreenLoader, ButtonSpinner } from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders spinner without text', () => {
    const { container } = render(<LoadingSpinner />);
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('renders spinner with text', () => {
    render(<LoadingSpinner text="Loading data..." />);
    expect(screen.getByText('Loading data...')).toBeInTheDocument();
  });

  it('applies correct size classes', () => {
    const { container, rerender } = render(<LoadingSpinner size="sm" />);
    expect(container.querySelector('.animate-spin')).toHaveClass('h-4', 'w-4');

    rerender(<LoadingSpinner size="md" />);
    expect(container.querySelector('.animate-spin')).toHaveClass('h-6', 'w-6');

    rerender(<LoadingSpinner size="lg" />);
    expect(container.querySelector('.animate-spin')).toHaveClass('h-8', 'w-8');

    rerender(<LoadingSpinner size="xl" />);
    expect(container.querySelector('.animate-spin')).toHaveClass('h-12', 'w-12');
  });

  it('applies custom className', () => {
    const { container } = render(<LoadingSpinner className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});

describe('FullScreenLoader', () => {
  it('renders with default text', () => {
    render(<FullScreenLoader />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders with custom text', () => {
    render(<FullScreenLoader text="Please wait..." />);
    expect(screen.getByText('Please wait...')).toBeInTheDocument();
  });

  it('has fixed positioning and backdrop', () => {
    const { container } = render(<FullScreenLoader />);
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('fixed', 'inset-0', 'bg-background/80', 'backdrop-blur-sm', 'z-50');
  });
});

describe('ButtonSpinner', () => {
  it('renders with correct default classes', () => {
    const { container } = render(<ButtonSpinner />);
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toHaveClass('h-4', 'w-4', 'animate-spin');
  });

  it('applies custom className', () => {
    const { container } = render(<ButtonSpinner className="custom-class" />);
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toHaveClass('custom-class');
  });
});