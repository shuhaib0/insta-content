'use client';

import { memo } from 'react';
import { ScriptData } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyButton } from '@/components/ui';

interface ScriptCardProps {
  script: ScriptData;
}

const ScriptCard = memo(function ScriptCard({ script }: ScriptCardProps) {
  if (!script) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generated Script</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {script.hooks && script.hooks.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Hooks</h4>
              <CopyButton 
                text={script.hooks.join('\n')}
                variant="outline"
                size="sm"
              />
            </div>
            <ul className="list-disc list-inside space-y-1">
              {script.hooks.map((hook, index) => (
                <li key={index} className="text-sm">{hook}</li>
              ))}
            </ul>
          </div>
        )}

        {script.script && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Script</h4>
              <CopyButton 
                text={script.script}
                variant="outline"
                size="sm"
              />
            </div>
            <div className="bg-muted p-4 rounded-md">
              <p className="text-sm whitespace-pre-wrap">{script.script}</p>
            </div>
          </div>
        )}

        {script.shots && script.shots.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Shots</h4>
              <CopyButton 
                text={script.shots.join('\n')}
                variant="outline"
                size="sm"
              />
            </div>
            <ul className="list-disc list-inside space-y-1">
              {script.shots.map((shot, index) => (
                <li key={index} className="text-sm">{shot}</li>
              ))}
            </ul>
          </div>
        )}

        {script.on_screen_text && script.on_screen_text.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">On-Screen Text</h4>
              <CopyButton 
                text={script.on_screen_text.join('\n')}
                variant="outline"
                size="sm"
              />
            </div>
            <ul className="list-disc list-inside space-y-1">
              {script.on_screen_text.map((text, index) => (
                <li key={index} className="text-sm">{text}</li>
              ))}
            </ul>
          </div>
        )}

        {script.cta && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Call to Action</h4>
              <CopyButton 
                text={script.cta}
                variant="outline"
                size="sm"
              />
            </div>
            <p className="text-sm">{script.cta}</p>
          </div>
        )}

        {(!script.hooks || script.hooks.length === 0) && 
         !script.script && 
         (!script.shots || script.shots.length === 0) && 
         (!script.on_screen_text || script.on_screen_text.length === 0) && 
         !script.cta && (
          <p className="text-muted-foreground">No script content available.</p>
        )}
      </CardContent>
    </Card>
  );
});

export default ScriptCard;