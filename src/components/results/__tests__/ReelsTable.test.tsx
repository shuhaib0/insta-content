import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { ReelsTable } from '../ReelsTable';
import { ReelData } from '@/types';

const mockReels: ReelData[] = [
  {
    media_id: '123456789',
    reel_url: 'https://instagram.com/reel/123',
    video_url: 'https://example.com/video1.mp4',
    likes: 1500,
    comments: 250,
    caption: 'This is a test caption for the reel'
  },
  {
    media_id: '987654321',
    reel_url: 'https://instagram.com/reel/456',
    likes: 2300,
    comments: 180,
    caption: 'Another test caption'
  },
  {
    media_id: '555666777',
    reel_url: 'https://instagram.com/reel/789',
    video_url: 'https://example.com/video2.mp4',
    likes: 890,
    comments: 45
    // No caption
  }
];

describe('ReelsTable', () => {
  it('renders reels table with data', () => {
    render(<ReelsTable reels={mockReels} />);
    
    expect(screen.getByText('Analyzed Reels (3)')).toBeInTheDocument();
    expect(screen.getByText('123456789')).toBeInTheDocument();
    expect(screen.getByText('987654321')).toBeInTheDocument();
    expect(screen.getByText('555666777')).toBeInTheDocument();
  });

  it('displays video preview when video_url is available', () => {
    render(<ReelsTable reels={mockReels} />);
    
    const videos = document.querySelectorAll('video');
    expect(videos).toHaveLength(2); // Only 2 reels have video_url
  });

  it('displays "No video" placeholder when video_url is missing', () => {
    render(<ReelsTable reels={mockReels} />);
    
    expect(screen.getByText('No video')).toBeInTheDocument();
  });

  it('formats likes and comments with locale string', () => {
    render(<ReelsTable reels={mockReels} />);
    
    expect(screen.getByText('1,500')).toBeInTheDocument();
    expect(screen.getByText('2,300')).toBeInTheDocument();
    expect(screen.getByText('890')).toBeInTheDocument();
  });

  it('handles missing likes and comments gracefully', () => {
    const reelWithMissingData: ReelData[] = [{
      media_id: '111222333',
      reel_url: 'https://instagram.com/reel/test',
      likes: 0,
      comments: 0
    }];

    render(<ReelsTable reels={reelWithMissingData} />);
    
    expect(screen.getAllByText('0')).toHaveLength(2); // likes and comments
  });

  it('displays caption or "No caption" message', () => {
    render(<ReelsTable reels={mockReels} />);
    
    expect(screen.getByText('This is a test caption for the reel')).toBeInTheDocument();
    expect(screen.getByText('Another test caption')).toBeInTheDocument();
    expect(screen.getByText('No caption')).toBeInTheDocument();
  });

  it('creates external links for reel URLs', () => {
    render(<ReelsTable reels={mockReels} />);
    
    const links = screen.getAllByText('View Reel');
    expect(links).toHaveLength(3);
    
    links.forEach((link, index) => {
      expect(link).toHaveAttribute('href', mockReels[index].reel_url);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  it('handles video hover events', () => {
    render(<ReelsTable reels={mockReels} />);
    
    const videos = document.querySelectorAll('video');
    const firstVideo = videos[0] as HTMLVideoElement;
    
    // Mock video methods
    firstVideo.play = vi.fn().mockResolvedValue(undefined);
    firstVideo.pause = vi.fn();
    
    // Test mouse enter
    fireEvent.mouseEnter(firstVideo);
    expect(firstVideo.play).toHaveBeenCalled();
    
    // Test mouse leave
    fireEvent.mouseLeave(firstVideo);
    expect(firstVideo.pause).toHaveBeenCalled();
    expect(firstVideo.currentTime).toBe(0);
  });

  it('handles video play errors gracefully', () => {
    render(<ReelsTable reels={mockReels} />);
    
    const videos = document.querySelectorAll('video');
    const firstVideo = videos[0] as HTMLVideoElement;
    
    // Mock video play to reject
    firstVideo.play = vi.fn().mockRejectedValue(new Error('Autoplay blocked'));
    
    // Should not throw error
    expect(() => {
      fireEvent.mouseEnter(firstVideo);
    }).not.toThrow();
  });

  it('renders empty state when no reels provided', () => {
    render(<ReelsTable reels={[]} />);
    
    expect(screen.getByText('Analyzed Reels')).toBeInTheDocument();
    expect(screen.getByText('No reels data available.')).toBeInTheDocument();
  });

  it('renders empty state when reels is null/undefined', () => {
    render(<ReelsTable reels={null as any} />);
    
    expect(screen.getByText('No reels data available.')).toBeInTheDocument();
  });

  it('truncates long captions with title attribute', () => {
    const longCaptionReel: ReelData[] = [{
      media_id: '999888777',
      reel_url: 'https://instagram.com/reel/long',
      likes: 100,
      comments: 10,
      caption: 'This is a very long caption that should be truncated in the display but still available in the title attribute for accessibility'
    }];

    render(<ReelsTable reels={longCaptionReel} />);
    
    const captionElement = screen.getByTitle(longCaptionReel[0].caption!);
    expect(captionElement).toBeInTheDocument();
    expect(captionElement).toHaveClass('truncate');
  });
});