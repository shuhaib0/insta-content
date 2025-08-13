# Quick Deployment Guide

This is a streamlined guide to get Insta Rewriter deployed to production quickly.

## Prerequisites

- Firebase project with Auth and Firestore enabled
- n8n instance with Instagram analysis workflows
- Vercel account (recommended) or other hosting platform

## 1. Environment Setup

Copy `.env.local.example` to `.env.local` and fill in your values:

```bash
cp .env.local.example .env.local
```

Required variables:
- All `NEXT_PUBLIC_FIREBASE_*` values from your Firebase project settings
- `NEXT_PUBLIC_N8N_BASE_URL` pointing to your n8n workflow
- n8n path variables (usually don't need to change)

## 2. Firebase Setup

1. **Create Firebase project** at https://console.firebase.google.com/
2. **Enable Authentication**: Email/Password + Google Sign-In
3. **Create Firestore database** in production mode
4. **Deploy security rules**:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init firestore
   firebase deploy --only firestore:rules
   ```

## 3. Test Build

```bash
npm run build:production
```

This will:
- Run TypeScript type checking
- Run ESLint
- Build the application

## 4. Deploy to Vercel

### Option A: Automatic (Recommended)
1. Go to https://vercel.com/dashboard
2. Click "New Project"
3. Import your Git repository
4. Add environment variables in Vercel dashboard
5. Deploy

### Option B: Manual
```bash
npm install -g vercel
vercel login
npm run deploy:production
```

## 5. Post-Deployment

1. **Test the deployment**:
   - Visit your deployed URL
   - Test user registration/login
   - Create a test run
   - Verify results display

2. **Monitor**:
   - Check Vercel function logs
   - Monitor Firebase usage
   - Set up error tracking (optional)

## Environment Variables for Vercel

Add these in Vercel Dashboard → Project Settings → Environment Variables:

```
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
NEXT_PUBLIC_N8N_BASE_URL=https://your-n8n-instance.com/workflow/your-id
NEXT_PUBLIC_START_PATH=/n8n/ig-rewriter/start
NEXT_PUBLIC_STATUS_PATH=/n8n/ig-rewriter/status
NEXT_PUBLIC_RESULT_PATH=/n8n/ig-rewriter/result
```

## Troubleshooting

**Build fails**: Check TypeScript errors with `npm run type-check`
**Firebase errors**: Verify all environment variables are correct
**n8n integration issues**: Test endpoints manually with curl/Postman

For detailed instructions, see `DEPLOYMENT.md` and `PRODUCTION_CHECKLIST.md`.