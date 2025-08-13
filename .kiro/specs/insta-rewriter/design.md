# Design Document

## Overview

Insta Rewriter is a Next.js 14+ web application using the App Router architecture with TypeScript, Tailwind CSS, and shadcn/ui components. The application provides a secure, multi-user interface for Instagram content analysis and rewriting through integration with n8n backend workflows. The system uses Firebase Authentication for user management and Firestore for real-time data storage and synchronization.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    Client[Next.js Client] --> Firebase[Firebase Auth/Firestore]
    Client --> N8N[n8n Webhooks]
    Firebase --> Rules[Firestore Security Rules]
    N8N --> Backend[Instagram Analysis Backend]
    
    subgraph "Client Components"
        Auth[Authentication]
        Dashboard[Dashboard]
        RunDetail[Run Detail]
        Settings[Settings]
    end
    
    subgraph "Data Flow"
        Start[Start Run] --> Poll[Poll Status]
        Poll --> Update[Update Firestore]
        Update --> UI[Update UI]
    end
```

### Technology Stack

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Authentication**: Firebase Auth (Email/Password, Google)
- **Database**: Firestore (client-side SDK)
- **State Management**: React Query (TanStack Query) for API calls and caching
- **Validation**: Zod for input validation and type safety
- **Icons**: Lucide React
- **Deployment**: Vercel-ready configuration

## Components and Interfaces

### Core Components

#### Authentication Components
- `<AuthGate>`: Route protection wrapper that redirects unauthenticated users
- `<LoginForm>`: Email/password and Google Sign-In interface
- `<AuthProvider>`: Context provider for authentication state

#### Dashboard Components
- `<StartRunCard>`: Form for initiating new Instagram analysis runs
- `<RunsTable>`: Paginated table displaying user's recent runs with status, progress, and actions
- `<StatusBadge>`: Color-coded status indicators (queued, running, success, error)
- `<ProgressBar>`: Visual progress indicator with percentage

#### Run Detail Components
- `<RunDetailPage>`: Main container for run information and results
- `<ReelsTable>`: Display of analyzed Instagram reels with video previews
- `<SuggestionsCard>`: Content suggestions with copy functionality
- `<ScriptCard>`: Rewritten script content with individual copy buttons

#### Utility Components
- `<CopyButton>`: Reusable clipboard copy functionality
- `<LoadingSpinner>`: Loading states for async operations

### Data Interfaces

#### User Document
```typescript
interface UserDocument {
  email: string;
  displayName: string | null;
  createdAt: Timestamp;
  lastLoginAt: Timestamp;
  apiBaseUrl?: string; // Custom n8n instance override
}
```

#### Run Document
```typescript
interface RunDocument {
  ownerUid: string;
  username: string;
  status: 'queued' | 'running' | 'success' | 'error';
  progress: number; // 0-100
  message: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  payload?: {
    account: { username: string };
    reels: Array<{
      media_id: string;
      reel_url: string;
      video_url?: string;
      likes: number;
      comments: number;
      caption?: string;
    }>;
    suggestions?: {
      idea: string;
      improvements: string[];
      fact_checks: string[];
    };
    script?: {
      hooks: string[];
      script: string;
      shots: string[];
      on_screen_text: string[];
      cta: string;
    };
  };
}
```

#### API Interfaces
```typescript
interface StartRunRequest {
  username: string;
}

interface StartRunResponse {
  runId: string;
}

interface StatusResponse {
  status: 'queued' | 'running' | 'success' | 'error';
  progress: number;
  message?: string;
}

interface ResultResponse {
  account: { username: string };
  reels: ReelData[];
  suggestions?: SuggestionData;
  script?: ScriptData;
}
```

## Data Models

### Firebase Configuration
```typescript
// lib/firebase.ts
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID!,
};
```

### Firestore Collections Structure
```
/users/{uid}
  - email: string
  - displayName: string | null
  - createdAt: Timestamp
  - lastLoginAt: Timestamp
  - apiBaseUrl?: string

/runs/{runId}
  - ownerUid: string
  - username: string
  - status: 'queued' | 'running' | 'success' | 'error'
  - progress: number (0-100)
  - message: string
  - createdAt: Timestamp
  - updatedAt: Timestamp
  - payload?: object (results when complete)
```

### Validation Schemas
```typescript
// lib/schemas.ts
const usernameSchema = z.string()
  .regex(/^[A-Za-z0-9_.]{2,30}$/, 'Invalid Instagram username')
  .transform(val => val.replace('@', ''));

const runSchema = z.object({
  ownerUid: z.string(),
  username: usernameSchema,
  status: z.enum(['queued', 'running', 'success', 'error']),
  progress: z.number().min(0).max(100),
  message: z.string(),
});
```

## Error Handling

### Client-Side Error Handling
- **Authentication Errors**: Display user-friendly messages for login failures
- **Network Errors**: Retry logic with exponential backoff for API calls
- **Validation Errors**: Real-time form validation with clear error messages
- **Firestore Errors**: Graceful handling of permission and network issues

### Error Boundaries
- React Error Boundaries for component-level error isolation
- Global error handling for unhandled promise rejections
- Logging integration for production error monitoring

### API Error Handling
```typescript
// lib/api.ts error handling pattern
export async function startRun(username: string) {
  try {
    const response = await fetch(`${BASE}${START}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username }),
    });
    
    if (!response.ok) {
      throw new Error(`Start failed: ${response.status} ${response.statusText}`);
    }
    
    return await response.json() as StartRunResponse;
  } catch (error) {
    console.error('Start run error:', error);
    throw error;
  }
}
```

## Testing Strategy

### Unit Testing
- **Components**: Test rendering, user interactions, and prop handling
- **Hooks**: Test custom hooks with React Testing Library
- **Utilities**: Test validation schemas, API functions, and helper utilities
- **Firebase Integration**: Mock Firebase services for isolated testing

### Integration Testing
- **Authentication Flow**: Test complete login/logout cycles
- **Run Creation**: Test end-to-end run creation and status updates
- **Real-time Updates**: Test Firestore real-time listeners
- **API Integration**: Test n8n webhook integration with mock responses

### E2E Testing (Optional)
- **User Journeys**: Test complete user workflows from login to result viewing
- **Cross-browser Testing**: Ensure compatibility across major browsers
- **Mobile Responsiveness**: Test mobile user experience

### Testing Tools
- **Jest**: Unit testing framework
- **React Testing Library**: Component testing
- **MSW (Mock Service Worker)**: API mocking
- **Firebase Emulator**: Local Firebase testing environment

## Security Considerations

### Firestore Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() {
      return request.auth != null;
    }
    
    match /users/{uid} {
      allow read, write: if isSignedIn() && request.auth.uid == uid;
    }
    
    match /runs/{runId} {
      allow create: if isSignedIn() && request.resource.data.ownerUid == request.auth.uid;
      allow read, update, delete: if isSignedIn() && resource.data.ownerUid == request.auth.uid;
    }
  }
}
```

### Client-Side Security
- **Environment Variables**: All sensitive configuration in environment variables
- **Input Validation**: Zod schemas for all user inputs
- **XSS Prevention**: Proper sanitization of user-generated content
- **CSRF Protection**: Next.js built-in CSRF protection

### Authentication Security
- **Firebase Auth**: Leverages Google's security infrastructure
- **Token Management**: Automatic token refresh and validation
- **Route Protection**: Server-side and client-side route guards

## Performance Optimizations

### React Query Configuration
```typescript
// lib/queryClient.ts
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});
```

### Polling Strategy
- **Smart Polling**: Poll every 1.5 seconds during active runs
- **Tab Visibility**: Pause polling when tab is hidden for >2 minutes
- **Automatic Cleanup**: Stop polling when runs complete
- **Error Handling**: Exponential backoff for failed requests

### UI Performance
- **Virtual Scrolling**: For large run tables (200+ items)
- **Lazy Loading**: Code splitting for route-based components
- **Memoization**: React.memo for expensive components
- **Optimistic Updates**: Immediate UI feedback for user actions

## Deployment Configuration

### Environment Variables
```bash
# .env.local
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=
NEXT_PUBLIC_N8N_BASE_URL=
NEXT_PUBLIC_START_PATH=/n8n/ig-rewriter/start
NEXT_PUBLIC_STATUS_PATH=/n8n/ig-rewriter/status
NEXT_PUBLIC_RESULT_PATH=/n8n/ig-rewriter/result
```

### Vercel Configuration
```json
// vercel.json
{
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install"
}
```

### Build Optimization
- **Static Generation**: Pre-render public pages
- **Dynamic Imports**: Code splitting for better performance
- **Image Optimization**: Next.js Image component for optimal loading
- **Bundle Analysis**: Regular bundle size monitoring