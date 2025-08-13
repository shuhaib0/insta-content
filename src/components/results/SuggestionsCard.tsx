'use client';

import { memo } from 'react';
import { SuggestionData } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyButton } from '@/components/ui';

interface SuggestionsCardProps {
  suggestions: SuggestionData;
}

const SuggestionsCard = memo(function SuggestionsCard({ suggestions }: SuggestionsCardProps) {
  if (!suggestions) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Content Suggestions</span>
          <CopyButton 
            text={JSON.stringify(suggestions, null, 2)}
            variant="outline"
            size="sm"
          >
            Copy JSON
          </CopyButton>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions.idea && (
          <div>
            <h4 className="font-medium mb-2">Idea</h4>
            <p className="text-sm">{suggestions.idea}</p>
          </div>
        )}
        
        {suggestions.improvements && suggestions.improvements.length > 0 && (
          <div>
            <h4 className="font-medium mb-2">Improvements</h4>
            <ul className="list-disc list-inside space-y-1">
              {suggestions.improvements.map((improvement, index) => (
                <li key={index} className="text-sm">{improvement}</li>
              ))}
            </ul>
          </div>
        )}

        {suggestions.fact_checks && suggestions.fact_checks.length > 0 && (
          <div>
            <h4 className="font-medium mb-2">Fact Checks</h4>
            <ul className="list-disc list-inside space-y-1">
              {suggestions.fact_checks.map((check, index) => (
                <li key={index} className="text-sm">{check}</li>
              ))}
            </ul>
          </div>
        )}

        {!suggestions.idea && (!suggestions.improvements || suggestions.improvements.length === 0) && (!suggestions.fact_checks || suggestions.fact_checks.length === 0) && (
          <p className="text-muted-foreground">No suggestions available.</p>
        )}
      </CardContent>
    </Card>
  );
});

export default SuggestionsCard;