import { render, screen, fireEvent } from '@testing-library/react';
import { SuggestionsCard } from '../SuggestionsCard';
import { SuggestionData } from '@/types';

import { vi } from 'vitest';

// Mock the CopyButton component
vi.mock('@/components/ui', () => ({
  CopyButton: ({ children, text, onClick }: any) => (
    <button onClick={() => onClick?.()} data-testid="copy-button" data-text={text}>
      {children}
    </button>
  )
}));

const mockSuggestions: SuggestionData = {
  idea: 'Create engaging content about daily routines',
  improvements: [
    'Add more visual elements',
    'Include trending hashtags',
    'Improve call-to-action'
  ],
  fact_checks: [
    'Verify statistics mentioned',
    'Check source credibility',
    'Confirm recent data accuracy'
  ]
};

describe('SuggestionsCard', () => {
  it('renders suggestions card with all data', () => {
    render(<SuggestionsCard suggestions={mockSuggestions} />);
    
    expect(screen.getByText('Content Suggestions')).toBeInTheDocument();
    expect(screen.getByText('Copy JSON')).toBeInTheDocument();
    expect(screen.getByText('Create engaging content about daily routines')).toBeInTheDocument();
  });

  it('displays idea section', () => {
    render(<SuggestionsCard suggestions={mockSuggestions} />);
    
    expect(screen.getByText('Idea')).toBeInTheDocument();
    expect(screen.getByText(mockSuggestions.idea)).toBeInTheDocument();
  });

  it('displays improvements list', () => {
    render(<SuggestionsCard suggestions={mockSuggestions} />);
    
    expect(screen.getByText('Improvements')).toBeInTheDocument();
    mockSuggestions.improvements.forEach(improvement => {
      expect(screen.getByText(improvement)).toBeInTheDocument();
    });
  });

  it('displays fact checks list', () => {
    render(<SuggestionsCard suggestions={mockSuggestions} />);
    
    expect(screen.getByText('Fact Checks')).toBeInTheDocument();
    mockSuggestions.fact_checks.forEach(check => {
      expect(screen.getByText(check)).toBeInTheDocument();
    });
  });

  it('includes copy JSON button with correct data', () => {
    render(<SuggestionsCard suggestions={mockSuggestions} />);
    
    const copyButton = screen.getByTestId('copy-button');
    expect(copyButton).toHaveAttribute('data-text', JSON.stringify(mockSuggestions, null, 2));
  });

  it('handles suggestions with only idea', () => {
    const minimalSuggestions: SuggestionData = {
      idea: 'Simple idea only',
      improvements: [],
      fact_checks: []
    };

    render(<SuggestionsCard suggestions={minimalSuggestions} />);
    
    expect(screen.getByText('Simple idea only')).toBeInTheDocument();
    expect(screen.queryByText('Improvements')).not.toBeInTheDocument();
    expect(screen.queryByText('Fact Checks')).not.toBeInTheDocument();
  });

  it('handles suggestions with only improvements', () => {
    const improvementsOnlySuggestions: SuggestionData = {
      idea: '',
      improvements: ['First improvement', 'Second improvement'],
      fact_checks: []
    };

    render(<SuggestionsCard suggestions={improvementsOnlySuggestions} />);
    
    expect(screen.getByText('Improvements')).toBeInTheDocument();
    expect(screen.getByText('First improvement')).toBeInTheDocument();
    expect(screen.getByText('Second improvement')).toBeInTheDocument();
    expect(screen.queryByText('Fact Checks')).not.toBeInTheDocument();
  });

  it('handles suggestions with only fact checks', () => {
    const factChecksOnlySuggestions: SuggestionData = {
      idea: '',
      improvements: [],
      fact_checks: ['Check this fact', 'Verify that claim']
    };

    render(<SuggestionsCard suggestions={factChecksOnlySuggestions} />);
    
    expect(screen.getByText('Fact Checks')).toBeInTheDocument();
    expect(screen.getByText('Check this fact')).toBeInTheDocument();
    expect(screen.getByText('Verify that claim')).toBeInTheDocument();
    expect(screen.queryByText('Improvements')).not.toBeInTheDocument();
  });

  it('shows no suggestions message when all fields are empty', () => {
    const emptySuggestions: SuggestionData = {
      idea: '',
      improvements: [],
      fact_checks: []
    };

    render(<SuggestionsCard suggestions={emptySuggestions} />);
    
    expect(screen.getByText('No suggestions available.')).toBeInTheDocument();
  });

  it('handles missing improvements array', () => {
    const suggestionsWithoutImprovements = {
      idea: 'Test idea',
      fact_checks: ['Test fact check']
    } as SuggestionData;

    render(<SuggestionsCard suggestions={suggestionsWithoutImprovements} />);
    
    expect(screen.getByText('Test idea')).toBeInTheDocument();
    expect(screen.getByText('Test fact check')).toBeInTheDocument();
    expect(screen.queryByText('Improvements')).not.toBeInTheDocument();
  });

  it('handles missing fact_checks array', () => {
    const suggestionsWithoutFactChecks = {
      idea: 'Test idea',
      improvements: ['Test improvement']
    } as SuggestionData;

    render(<SuggestionsCard suggestions={suggestionsWithoutFactChecks} />);
    
    expect(screen.getByText('Test idea')).toBeInTheDocument();
    expect(screen.getByText('Test improvement')).toBeInTheDocument();
    expect(screen.queryByText('Fact Checks')).not.toBeInTheDocument();
  });

  it('does not render when suggestions is null/undefined', () => {
    const { container } = render(<SuggestionsCard suggestions={null as any} />);
    expect(container.firstChild).toBeNull();
  });

  it('handles undefined suggestions gracefully', () => {
    const { container } = render(<SuggestionsCard suggestions={undefined as any} />);
    expect(container.firstChild).toBeNull();
  });
});