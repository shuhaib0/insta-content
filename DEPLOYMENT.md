# Deployment Guide

This guide provides detailed instructions for deploying Insta Rewriter to production environments.

## Pre-Deployment Checklist

Before deploying, ensure you have completed the following:

### 1. Code Quality Checks
```bash
# Run the full production build process
npm run build:production

# This command will:
# - Run TypeScript type checking
# - Run ESLint for code quality
# - Run all tests
# - Build the application
```

### 2. Environment Configuration
- [ ] All environment variables are configured
- [ ] Firebase project is set up with Auth and Firestore
- [ ] Firestore security rules are deployed
- [ ] n8n workflows are configured and tested
- [ ] API endpoints are accessible and working

### 3. Testing
```bash
# Run all tests
npm run test:run

# Test the production build locally
npm run build
npm start
```

## Vercel Deployment (Recommended)

### Automatic Deployment Setup

1. **Connect Repository to Vercel**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your Git repository
   - Vercel will auto-detect Next.js configuration

2. **Configure Environment Variables**
   
   In Vercel Dashboard → Project Settings → Environment Variables, add:

   ```bash
   # Firebase Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

   # n8n Configuration
   NEXT_PUBLIC_N8N_BASE_URL=your_n8n_url
   NEXT_PUBLIC_START_PATH=/n8n/ig-rewriter/start
   NEXT_PUBLIC_STATUS_PATH=/n8n/ig-rewriter/status
   NEXT_PUBLIC_RESULT_PATH=/n8n/ig-rewriter/result
   ```

   **Important**: Add these variables to all environments (Production, Preview, Development).

3. **Deploy**
   - Push to your main branch
   - Vercel will automatically build and deploy
   - Monitor the deployment in Vercel Dashboard

### Manual Vercel Deployment

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy to preview environment
vercel

# Deploy to production
vercel --prod
```

### Vercel Configuration

The project includes a `vercel.json` file with optimized settings:

- **Security Headers**: XSS protection, content type options, frame options
- **Caching**: Optimized caching for API routes and static assets
- **Function Timeout**: 30-second timeout for serverless functions
- **Rewrites**: Proper routing for the app directory structure

## Alternative Deployment Options

### Docker Deployment

1. **Create Dockerfile**
   ```dockerfile
   FROM node:18-alpine AS base

   FROM base AS deps
   RUN apk add --no-cache libc6-compat
   WORKDIR /app
   COPY package.json package-lock.json* ./
   RUN npm ci

   FROM base AS builder
   WORKDIR /app
   COPY --from=deps /app/node_modules ./node_modules
   COPY . .
   ENV NEXT_TELEMETRY_DISABLED 1
   RUN npm run build

   FROM base AS runner
   WORKDIR /app
   ENV NODE_ENV production
   ENV NEXT_TELEMETRY_DISABLED 1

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

2. **Build and Run**
   ```bash
   # Build the Docker image
   docker build -t insta-rewriter .

   # Run the container
   docker run -p 3000:3000 --env-file .env.local insta-rewriter
   ```

### Self-Hosted Deployment

1. **Server Requirements**
   - Node.js 18+ installed
   - PM2 or similar process manager
   - Nginx or Apache for reverse proxy (optional)
   - SSL certificate for HTTPS

2. **Deployment Steps**
   ```bash
   # Clone the repository
   git clone <your-repo-url>
   cd insta-rewriter

   # Install dependencies
   npm ci --only=production

   # Build the application
   npm run build

   # Start with PM2
   npm install -g pm2
   pm2 start npm --name "insta-rewriter" -- start
   pm2 save
   pm2 startup
   ```

3. **Nginx Configuration** (optional)
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       return 301 https://$server_name$request_uri;
   }

   server {
       listen 443 ssl http2;
       server_name your-domain.com;

       ssl_certificate /path/to/certificate.crt;
       ssl_certificate_key /path/to/private.key;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Post-Deployment Verification

### 1. Functional Testing

After deployment, verify the following functionality:

```bash
# Test the deployed application
curl -I https://your-domain.com
# Should return 200 OK

# Test authentication pages
curl -I https://your-domain.com/login
# Should return 200 OK

# Test protected routes (should redirect to login)
curl -I https://your-domain.com/app
# Should return 307 (redirect) or 200 if cached
```

### 2. Firebase Integration Testing

- [ ] User registration works
- [ ] Email/password login works
- [ ] Google Sign-In works
- [ ] Firestore data is being written
- [ ] Security rules are enforced

### 3. n8n Integration Testing

- [ ] Start run API endpoint is accessible
- [ ] Status polling works
- [ ] Results are retrieved successfully
- [ ] Error handling works for failed runs

### 4. Performance Testing

```bash
# Test page load speed
curl -w "@curl-format.txt" -o /dev/null -s https://your-domain.com

# Where curl-format.txt contains:
#     time_namelookup:  %{time_namelookup}\n
#        time_connect:  %{time_connect}\n
#     time_appconnect:  %{time_appconnect}\n
#    time_pretransfer:  %{time_pretransfer}\n
#       time_redirect:  %{time_redirect}\n
#  time_starttransfer:  %{time_starttransfer}\n
#                     ----------\n
#          time_total:  %{time_total}\n
```

## Monitoring and Maintenance

### 1. Error Monitoring

Set up error monitoring with services like:
- Sentry for error tracking
- Vercel Analytics for performance monitoring
- Firebase Performance Monitoring

### 2. Uptime Monitoring

Use services like:
- Pingdom
- UptimeRobot
- StatusCake

### 3. Log Monitoring

- Monitor Vercel function logs
- Set up alerts for error patterns
- Monitor Firebase usage and quotas

### 4. Performance Monitoring

```bash
# Analyze bundle size regularly
npm run build:analyze

# Monitor Core Web Vitals
# Use Google PageSpeed Insights
# Monitor Vercel Analytics dashboard
```

## Rollback Procedures

### Vercel Rollback

1. **Via Dashboard**
   - Go to Vercel Dashboard → Deployments
   - Find the previous working deployment
   - Click "Promote to Production"

2. **Via CLI**
   ```bash
   # List recent deployments
   vercel ls

   # Promote a specific deployment
   vercel promote <deployment-url>
   ```

### Git-based Rollback

```bash
# Revert to previous commit
git revert HEAD

# Or reset to specific commit
git reset --hard <commit-hash>

# Push the rollback
git push origin main
```

## Environment-Specific Configurations

### Development
- Hot reloading enabled
- Detailed error messages
- Development Firebase project
- Local n8n instance (optional)

### Staging/Preview
- Production build
- Staging Firebase project
- Staging n8n instance
- Error tracking enabled

### Production
- Optimized build
- Production Firebase project
- Production n8n instance
- Full monitoring enabled
- Error boundaries active

## Security Considerations

### 1. Environment Variables
- Never commit `.env.local` to version control
- Use different Firebase projects for different environments
- Rotate API keys regularly

### 2. Firebase Security
- Review Firestore security rules regularly
- Monitor Firebase usage for unusual patterns
- Enable Firebase App Check for additional security

### 3. HTTPS and Headers
- Always use HTTPS in production
- Security headers are configured in `vercel.json`
- Consider adding Content Security Policy (CSP)

### 4. Dependencies
```bash
# Regularly audit dependencies
npm audit

# Update dependencies
npm update

# Check for outdated packages
npm outdated
```

## Troubleshooting Common Deployment Issues

### Build Failures

1. **TypeScript Errors**
   ```bash
   npm run type-check
   # Fix any TypeScript errors before deploying
   ```

2. **Dependency Issues**
   ```bash
   # Clear cache and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Environment Variable Issues**
   - Verify all required variables are set
   - Check for typos in variable names
   - Ensure variables are available in the correct environment

### Runtime Errors

1. **Firebase Connection Issues**
   - Verify Firebase configuration
   - Check Firebase project permissions
   - Ensure Firestore is enabled

2. **n8n Integration Issues**
   - Test n8n endpoints manually
   - Verify webhook URLs are accessible
   - Check CORS configuration

3. **Performance Issues**
   - Monitor bundle size with `npm run build:analyze`
   - Check for memory leaks in long-running processes
   - Optimize images and assets

## Support and Resources

- **Next.js Documentation**: https://nextjs.org/docs
- **Vercel Documentation**: https://vercel.com/docs
- **Firebase Documentation**: https://firebase.google.com/docs
- **n8n Documentation**: https://docs.n8n.io/

For project-specific issues, check the repository's issue tracker or create a new issue with detailed information about the problem.