'use client';

import { memo } from 'react';
import { ReelData } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ReelsTableProps {
  reels: ReelData[];
}

const ReelsTable = memo(function ReelsTable({ reels }: ReelsTableProps) {
  if (!reels || reels.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Analyzed Reels</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No reels data available.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Analyzed Reels ({reels.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Preview</th>
                <th className="text-left p-2">Media ID</th>
                <th className="text-left p-2">URL</th>
                <th className="text-left p-2">Likes</th>
                <th className="text-left p-2">Comments</th>
                <th className="text-left p-2">Caption</th>
              </tr>
            </thead>
            <tbody>
              {reels.map((reel) => (
                <tr key={reel.media_id} className="border-b">
                  <td className="p-2">
                    {reel.video_url ? (
                      <video
                        src={reel.video_url}
                        className="w-16 h-16 object-cover rounded"
                        controls={false}
                        muted
                        preload="metadata"
                        onMouseEnter={(e) => {
                          const video = e.target as HTMLVideoElement;
                          video.play().catch(() => {
                            // Ignore play errors (autoplay restrictions)
                          });
                        }}
                        onMouseLeave={(e) => {
                          const video = e.target as HTMLVideoElement;
                          video.pause();
                          video.currentTime = 0;
                        }}
                      />
                    ) : (
                      <div className="w-16 h-16 bg-muted rounded flex items-center justify-center">
                        <span className="text-xs text-muted-foreground">No video</span>
                      </div>
                    )}
                  </td>
                  <td className="p-2 font-mono text-sm">{reel.media_id}</td>
                  <td className="p-2">
                    <a
                      href={reel.reel_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      View Reel
                    </a>
                  </td>
                  <td className="p-2">{reel.likes?.toLocaleString() ?? 0}</td>
                  <td className="p-2">{reel.comments?.toLocaleString() ?? 0}</td>
                  <td className="p-2 max-w-xs">
                    {reel.caption ? (
                      <p className="truncate" title={reel.caption}>
                        {reel.caption}
                      </p>
                    ) : (
                      <span className="text-muted-foreground">No caption</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
});

export default ReelsTable;