# Insta Rewriter

A production-ready web application that allows users to analyze Instagram accounts and generate rewritten content suggestions. The system integrates with n8n backend workflows and provides a secure, multi-user interface with Firebase Authentication and Firestore.

## Features

- 🔐 Secure authentication with Firebase Auth (Email/Password + Google Sign-In)
- 📊 Real-time Instagram account analysis
- 🎬 Reels content analysis and suggestions
- ✍️ AI-powered script rewriting
- 📱 Responsive design with dark/light mode support
- ⚡ Real-time progress tracking
- 🔄 Integration with n8n workflows
- 🚀 Production-ready with comprehensive error handling
- 📈 Performance optimized with bundle splitting and caching

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui with Radix UI primitives
- **Authentication**: Firebase Auth (Email/Password + Google Sign-In)
- **Database**: Firestore with real-time updates
- **State Management**: TanStack Query (React Query) with smart caching
- **Validation**: Zod for runtime type safety
- **Icons**: Lucide React
- **Testing**: Vitest + React Testing Library
- **Deployment**: Vercel with automatic deployments

## Getting Started

### Prerequisites

- **Node.js**: Version 18.0 or higher
- **npm**: Version 8.0 or higher (comes with Node.js)
- **Firebase Project**: With Authentication and Firestore enabled
- **n8n Instance**: With Instagram analysis workflows configured

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd insta-rewriter
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` with your actual configuration values (see [Environment Variables](#environment-variables) section below).

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open the application**
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

### Required Environment Variables

Create a `.env.local` file in the root directory with the following variables:

#### Firebase Configuration
```bash
# Firebase Web App Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

#### n8n API Configuration
```bash
# n8n Webhook Endpoints
NEXT_PUBLIC_N8N_BASE_URL=https://your-n8n-instance.com/workflow/your-workflow-id
NEXT_PUBLIC_START_PATH=/n8n/ig-rewriter/start
NEXT_PUBLIC_STATUS_PATH=/n8n/ig-rewriter/status
NEXT_PUBLIC_RESULT_PATH=/n8n/ig-rewriter/result
```

### Setting Up Firebase

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Create a project" and follow the setup wizard

2. **Enable Authentication**
   - In your Firebase project, go to Authentication > Sign-in method
   - Enable "Email/Password" and "Google" providers
   - For Google Sign-In, configure OAuth consent screen

3. **Set up Firestore**
   - Go to Firestore Database and create a database
   - Start in production mode (security rules are included in this project)
   - Choose a location close to your users

4. **Get Configuration Values**
   - Go to Project Settings > General
   - Scroll down to "Your apps" and click the web app icon
   - Copy the configuration values to your `.env.local` file

5. **Deploy Firestore Security Rules**
   ```bash
   # Install Firebase CLI if you haven't already
   npm install -g firebase-tools
   
   # Login to Firebase
   firebase login
   
   # Initialize Firebase in your project (if not already done)
   firebase init firestore
   
   # Deploy security rules
   firebase deploy --only firestore:rules
   ```

### Setting Up n8n Integration

1. **Configure n8n Workflows**
   - Set up Instagram analysis workflows in your n8n instance
   - Ensure webhooks are configured for start, status, and result endpoints
   - Test the workflows manually to ensure they work correctly

2. **Update Environment Variables**
   - Set `NEXT_PUBLIC_N8N_BASE_URL` to your n8n instance URL
   - Adjust the path variables if your n8n endpoints differ

## Development

### Available Scripts

- **`npm run dev`** - Start development server with Turbopack
- **`npm run build`** - Build the application for production
- **`npm run build:production`** - Full production build with type checking, linting, and tests
- **`npm run build:analyze`** - Build with bundle analyzer to inspect bundle size
- **`npm run start`** - Start the production server
- **`npm run lint`** - Run ESLint to check for code issues
- **`npm run lint:fix`** - Automatically fix ESLint issues
- **`npm run format`** - Format code with Prettier
- **`npm run format:check`** - Check if code is properly formatted
- **`npm run type-check`** - Run TypeScript type checking
- **`npm run test`** - Run tests in watch mode
- **`npm run test:run`** - Run all tests once
- **`npm run test:ui`** - Run tests with Vitest UI

### Development Workflow

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **Make your changes**
   - The app will automatically reload when you save files
   - TypeScript errors will be shown in the terminal and browser

3. **Run tests**
   ```bash
   npm run test:run
   ```

4. **Check code quality**
   ```bash
   npm run lint
   npm run type-check
   npm run format:check
   ```

5. **Build for production**
   ```bash
   npm run build:production
   ```

## Project Structure

```
insta-rewriter/
├── .kiro/                      # Kiro IDE configuration
│   └── specs/                  # Feature specifications
├── public/                     # Static assets
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/            # Authentication pages
│   │   ├── app/               # Protected application pages
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   ├── auth/              # Authentication components
│   │   ├── dashboard/         # Dashboard components
│   │   ├── error/             # Error handling components
│   │   ├── providers/         # Context providers
│   │   ├── results/           # Results display components
│   │   └── ui/                # Reusable UI components
│   ├── contexts/              # React contexts
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility functions and configurations
│   │   ├── __tests__/         # Library tests
│   │   ├── api.ts             # n8n API client
│   │   ├── firebase.ts        # Firebase configuration
│   │   ├── firestore.ts       # Firestore helpers
│   │   └── schemas.ts         # Zod validation schemas
│   ├── test/                  # Test utilities and setup
│   └── types/                 # TypeScript type definitions
├── firestore.rules            # Firestore security rules
├── next.config.ts             # Next.js configuration
├── package.json               # Dependencies and scripts
├── tailwind.config.ts         # Tailwind CSS configuration
├── tsconfig.json              # TypeScript configuration
├── vercel.json                # Vercel deployment configuration
└── vitest.config.ts           # Vitest test configuration
```

## Testing

The project includes comprehensive testing with Vitest and React Testing Library:

- **Unit Tests**: Test individual components and functions
- **Integration Tests**: Test component interactions and data flow
- **API Tests**: Test n8n API integration with mocked responses
- **Firebase Tests**: Test Firestore operations with Firebase emulator

### Running Tests

```bash
# Run all tests once
npm run test:run

# Run tests in watch mode
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:run -- --coverage
```

## Deployment

### Vercel Deployment (Recommended)

This project is optimized for Vercel deployment with automatic deployments on git push.

#### Automatic Deployment

1. **Connect to Vercel**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "New Project" and import your Git repository
   - Vercel will automatically detect it's a Next.js project

2. **Configure Environment Variables**
   - In your Vercel project dashboard, go to Settings > Environment Variables
   - Add all the environment variables from your `.env.local` file
   - Make sure to add them for all environments (Production, Preview, Development)

3. **Deploy**
   - Push to your main branch to trigger automatic deployment
   - Vercel will build and deploy your application

#### Manual Deployment

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy to preview
npm run deploy:preview

# Deploy to production
npm run deploy:production
```

### Other Deployment Options

#### Docker Deployment

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

#### Self-Hosted Deployment

1. **Build the application**
   ```bash
   npm run build:production
   ```

2. **Start the production server**
   ```bash
   npm start
   ```

3. **Use a process manager like PM2**
   ```bash
   npm install -g pm2
   pm2 start npm --name "insta-rewriter" -- start
   ```

## Performance Optimization

The application includes several performance optimizations:

### Bundle Optimization
- **Code Splitting**: Automatic route-based code splitting
- **Dynamic Imports**: Lazy loading of heavy components
- **Bundle Analysis**: Use `npm run build:analyze` to inspect bundle size
- **Vendor Chunking**: Separate chunks for Firebase, TanStack Query, and UI libraries

### Caching Strategy
- **React Query**: Smart caching with 5-minute stale time
- **Image Optimization**: Next.js Image component with WebP/AVIF support
- **Static Assets**: Automatic caching headers for static files

### Runtime Performance
- **React.memo**: Memoization for expensive components
- **Smart Polling**: Efficient real-time updates with tab visibility detection
- **Optimistic Updates**: Immediate UI feedback for better UX

## Security

### Authentication Security
- **Firebase Auth**: Industry-standard authentication with Google's security infrastructure
- **Route Protection**: Server-side and client-side route guards
- **Token Management**: Automatic token refresh and validation

### Data Security
- **Firestore Security Rules**: Strict user isolation and data access control
- **Input Validation**: Zod schemas for all user inputs
- **XSS Prevention**: Proper sanitization of user-generated content
- **Security Headers**: Comprehensive security headers via Vercel configuration

### Environment Security
- **Environment Variables**: All sensitive data in environment variables
- **No Secrets in Code**: No hardcoded API keys or sensitive information
- **HTTPS Only**: Enforced HTTPS in production

## Troubleshooting

### Common Issues

#### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check TypeScript errors
npm run type-check
```

#### Firebase Connection Issues
- Verify all Firebase environment variables are correct
- Check Firebase project settings and ensure services are enabled
- Verify Firestore security rules are deployed

#### n8n Integration Issues
- Test n8n endpoints manually with curl or Postman
- Verify webhook URLs are accessible
- Check n8n workflow configuration

#### Deployment Issues
- Ensure all environment variables are set in Vercel
- Check build logs for specific error messages
- Verify Firebase configuration in production environment

### Getting Help

1. **Check the Issues**: Look for similar issues in the project repository
2. **Review Logs**: Check browser console and server logs for error details
3. **Test Locally**: Ensure the issue reproduces in development
4. **Documentation**: Review Firebase and Next.js documentation for specific features

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes and add tests
4. Run the test suite: `npm run test:run`
5. Check code quality: `npm run lint && npm run type-check`
6. Commit your changes: `git commit -m 'Add some feature'`
7. Push to the branch: `git push origin feature/your-feature-name`
8. Submit a pull request

## License

MIT License - see the [LICENSE](LICENSE) file for details.

## Changelog

### v0.1.0 (Initial Release)
- Complete Instagram analysis and rewriting system
- Firebase Authentication and Firestore integration
- Real-time progress tracking and results display
- Production-ready deployment configuration
- Comprehensive testing suite
- Performance optimizations and security measures
