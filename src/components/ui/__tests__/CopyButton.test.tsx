import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { CopyButton } from '../CopyButton';

// Mock clipboard API
const mockWriteText = vi.fn();
Object.assign(navigator, {
  clipboard: {
    writeText: mockWriteText,
  },
});

// Mock document.execCommand for fallback
document.execCommand = vi.fn();

describe('CopyButton', () => {
  beforeEach(() => {
    mockWriteText.mockClear();
    (document.execCommand as jest.Mock).mockClear();
  });

  it('renders with default copy text', () => {
    render(<CopyButton text="test content" />);
    expect(screen.getByText('Copy')).toBeInTheDocument();
  });

  it('renders with custom children', () => {
    render(<CopyButton text="test content">Custom Copy Text</CopyButton>);
    expect(screen.getByText('Custom Copy Text')).toBeInTheDocument();
  });

  it('copies text to clipboard when clicked', async () => {
    mockWriteText.mockResolvedValue(undefined);
    
    render(<CopyButton text="test content" />);
    const button = screen.getByText('Copy');
    
    fireEvent.click(button);
    
    expect(mockWriteText).toHaveBeenCalledWith('test content');
    await waitFor(() => {
      expect(screen.getByText('Copied!')).toBeInTheDocument();
    });
  });

  it('shows copied state temporarily', async () => {
    mockWriteText.mockResolvedValue(undefined);
    
    render(<CopyButton text="test content" />);
    const button = screen.getByText('Copy');
    
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('Copied!')).toBeInTheDocument();
    });

    // Wait for the timeout to reset
    await waitFor(() => {
      expect(screen.getByText('Copy')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('handles clipboard API failure gracefully', async () => {
    mockWriteText.mockRejectedValue(new Error('Clipboard API failed'));
    
    render(<CopyButton text="test content" />);
    const button = screen.getByText('Copy');
    
    fireEvent.click(button);
    
    // Should not throw error and should attempt fallback
    expect(mockWriteText).toHaveBeenCalledWith('test content');
  });

  it('applies custom className and variant', () => {
    render(<CopyButton text="test" className="custom-class" variant="secondary" />);
    const button = screen.getByText('Copy');
    expect(button).toHaveClass('custom-class');
  });

  it('disables button when in copied state', async () => {
    mockWriteText.mockResolvedValue(undefined);
    
    render(<CopyButton text="test content" />);
    const button = screen.getByText('Copy');
    
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(button).toBeDisabled();
    });
  });
});