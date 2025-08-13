import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ClientAuthProvider } from '@/components/providers/ClientAuthProvider';
import { ErrorBoundary } from '@/components/error/ErrorBoundary';
import { GlobalErrorHandler } from '@/components/error/GlobalErrorHandler';
import { Toaster } from 'sonner';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'Insta Rewriter - AI-Powered Instagram Content Analysis',
    template: '%s | Insta Rewriter',
  },
  description: 'Analyze Instagram accounts and generate AI-powered content rewriting suggestions. Transform your social media strategy with intelligent content optimization.',
  keywords: [
    'Instagram',
    'content analysis',
    'AI rewriting',
    'social media',
    'content optimization',
    'Instagram analytics',
    'content strategy',
    'social media tools',
  ],
  authors: [{ name: 'Insta Rewriter Team' }],
  creator: 'Insta Rewriter',
  publisher: 'Insta Rewriter',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://insta-rewriter.vercel.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    title: 'Insta Rewriter - AI-Powered Instagram Content Analysis',
    description: 'Analyze Instagram accounts and generate AI-powered content rewriting suggestions. Transform your social media strategy with intelligent content optimization.',
    siteName: 'Insta Rewriter',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Insta Rewriter - AI-Powered Instagram Content Analysis',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Insta Rewriter - AI-Powered Instagram Content Analysis',
    description: 'Analyze Instagram accounts and generate AI-powered content rewriting suggestions.',
    images: ['/og-image.png'],
    creator: '@instarewriter',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <GlobalErrorHandler>
          <ErrorBoundary>
            <ClientAuthProvider>
              {children}
            </ClientAuthProvider>
          </ErrorBoundary>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 5000,
              style: {
                background: 'hsl(var(--background))',
                color: 'hsl(var(--foreground))',
                border: '1px solid hsl(var(--border))',
              },
            }}
          />
        </GlobalErrorHandler>
      </body>
    </html>
  );
}
