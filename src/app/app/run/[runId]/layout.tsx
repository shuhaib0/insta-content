import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Run Details',
  description: 'View the details and results of your Instagram content analysis run.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function RunLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}