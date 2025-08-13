import { render, screen } from '@testing-library/react';
import { ScriptCard } from '../ScriptCard';
import { ScriptData } from '@/types';

import { vi } from 'vitest';

// Mock the CopyButton component
vi.mock('@/components/ui', () => ({
  CopyButton: ({ children, text }: any) => (
    <button data-testid="copy-button" data-text={text}>
      {children}
    </button>
  )
}));

const mockScript: ScriptData = {
  hooks: [
    'Hook 1: Attention grabbing opening',
    'Hook 2: Question that creates curiosity',
    'Hook 3: Bold statement'
  ],
  script: 'This is the main script content.\n\nIt has multiple paragraphs and should be displayed with proper formatting.',
  shots: [
    'Wide shot of the subject',
    'Close-up of hands working',
    'Medium shot with background'
  ],
  on_screen_text: [
    'Step 1: Start here',
    'Step 2: Continue with this',
    'Step 3: Finish strong'
  ],
  cta: 'Follow for more content like this!'
};

describe('ScriptCard', () => {
  it('renders script card with all sections', () => {
    render(<ScriptCard script={mockScript} />);
    
    expect(screen.getByText('Generated Script')).toBeInTheDocument();
    expect(screen.getByText('Hooks')).toBeInTheDocument();
    expect(screen.getByText('Script')).toBeInTheDocument();
    expect(screen.getByText('Shots')).toBeInTheDocument();
    expect(screen.getByText('On-Screen Text')).toBeInTheDocument();
    expect(screen.getByText('Call to Action')).toBeInTheDocument();
  });

  it('displays hooks with copy button', () => {
    render(<ScriptCard script={mockScript} />);
    
    mockScript.hooks.forEach(hook => {
      expect(screen.getByText(hook)).toBeInTheDocument();
    });

    const copyButtons = screen.getAllByTestId('copy-button');
    const hooksCopyButton = copyButtons.find(button => 
      button.getAttribute('data-text') === mockScript.hooks.join('\n')
    );
    expect(hooksCopyButton).toBeInTheDocument();
  });

  it('displays script content with proper formatting', () => {
    render(<ScriptCard script={mockScript} />);
    
    // Use a more specific selector for the paragraph element
    const scriptElement = screen.getByText((content, element) => {
      return element?.tagName === 'P' && element?.textContent === mockScript.script;
    });
    expect(scriptElement).toBeInTheDocument();
    
    const copyButtons = screen.getAllByTestId('copy-button');
    const scriptCopyButton = copyButtons.find(button => 
      button.getAttribute('data-text') === mockScript.script
    );
    expect(scriptCopyButton).toBeInTheDocument();
  });

  it('displays shots list with copy button', () => {
    render(<ScriptCard script={mockScript} />);
    
    mockScript.shots.forEach(shot => {
      expect(screen.getByText(shot)).toBeInTheDocument();
    });

    const copyButtons = screen.getAllByTestId('copy-button');
    const shotsCopyButton = copyButtons.find(button => 
      button.getAttribute('data-text') === mockScript.shots.join('\n')
    );
    expect(shotsCopyButton).toBeInTheDocument();
  });

  it('displays on-screen text list with copy button', () => {
    render(<ScriptCard script={mockScript} />);
    
    mockScript.on_screen_text.forEach(text => {
      expect(screen.getByText(text)).toBeInTheDocument();
    });

    const copyButtons = screen.getAllByTestId('copy-button');
    const onScreenTextCopyButton = copyButtons.find(button => 
      button.getAttribute('data-text') === mockScript.on_screen_text.join('\n')
    );
    expect(onScreenTextCopyButton).toBeInTheDocument();
  });

  it('displays call to action with copy button', () => {
    render(<ScriptCard script={mockScript} />);
    
    expect(screen.getByText(mockScript.cta)).toBeInTheDocument();

    const copyButtons = screen.getAllByTestId('copy-button');
    const ctaCopyButton = copyButtons.find(button => 
      button.getAttribute('data-text') === mockScript.cta
    );
    expect(ctaCopyButton).toBeInTheDocument();
  });

  it('handles script with only some sections', () => {
    const partialScript: ScriptData = {
      hooks: ['Single hook'],
      script: 'Just the script',
      shots: [],
      on_screen_text: [],
      cta: ''
    };

    render(<ScriptCard script={partialScript} />);
    
    expect(screen.getByText('Hooks')).toBeInTheDocument();
    expect(screen.getByText('Script')).toBeInTheDocument();
    expect(screen.getByText('Single hook')).toBeInTheDocument();
    expect(screen.getByText('Just the script')).toBeInTheDocument();
    
    expect(screen.queryByText('Shots')).not.toBeInTheDocument();
    expect(screen.queryByText('On-Screen Text')).not.toBeInTheDocument();
    expect(screen.queryByText('Call to Action')).not.toBeInTheDocument();
  });

  it('handles empty hooks array', () => {
    const scriptWithoutHooks: ScriptData = {
      hooks: [],
      script: 'Script content',
      shots: ['Shot 1'],
      on_screen_text: ['Text 1'],
      cta: 'CTA'
    };

    render(<ScriptCard script={scriptWithoutHooks} />);
    
    expect(screen.queryByText('Hooks')).not.toBeInTheDocument();
    expect(screen.getByText('Script')).toBeInTheDocument();
    expect(screen.getByText('Shots')).toBeInTheDocument();
  });

  it('handles missing script content', () => {
    const scriptWithoutContent: ScriptData = {
      hooks: ['Hook 1'],
      script: '',
      shots: ['Shot 1'],
      on_screen_text: ['Text 1'],
      cta: 'CTA'
    };

    render(<ScriptCard script={scriptWithoutContent} />);
    
    expect(screen.getByText('Hooks')).toBeInTheDocument();
    expect(screen.queryByText('Script')).not.toBeInTheDocument();
    expect(screen.getByText('Shots')).toBeInTheDocument();
  });

  it('shows no content message when all fields are empty', () => {
    const emptyScript: ScriptData = {
      hooks: [],
      script: '',
      shots: [],
      on_screen_text: [],
      cta: ''
    };

    render(<ScriptCard script={emptyScript} />);
    
    expect(screen.getByText('No script content available.')).toBeInTheDocument();
  });

  it('handles missing arrays gracefully', () => {
    const scriptWithMissingArrays = {
      script: 'Just script content'
    } as ScriptData;

    render(<ScriptCard script={scriptWithMissingArrays} />);
    
    expect(screen.getByText('Script')).toBeInTheDocument();
    expect(screen.getByText('Just script content')).toBeInTheDocument();
    expect(screen.queryByText('Hooks')).not.toBeInTheDocument();
    expect(screen.queryByText('Shots')).not.toBeInTheDocument();
  });

  it('does not render when script is null/undefined', () => {
    const { container } = render(<ScriptCard script={null as any} />);
    expect(container.firstChild).toBeNull();
  });

  it('handles undefined script gracefully', () => {
    const { container } = render(<ScriptCard script={undefined as any} />);
    expect(container.firstChild).toBeNull();
  });

  it('preserves whitespace in script content', () => {
    const scriptWithFormatting: ScriptData = {
      hooks: [],
      script: 'Line 1\n\nLine 3 with gap\n\nFinal line',
      shots: [],
      on_screen_text: [],
      cta: ''
    };

    render(<ScriptCard script={scriptWithFormatting} />);
    
    // Use a more specific selector for the paragraph element
    const scriptElement = screen.getByText((content, element) => {
      return element?.tagName === 'P' && element?.textContent === scriptWithFormatting.script;
    });
    expect(scriptElement).toHaveClass('whitespace-pre-wrap');
  });
});