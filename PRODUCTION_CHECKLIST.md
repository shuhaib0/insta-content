# Production Deployment Checklist

Use this checklist to ensure a successful production deployment of Insta Rewriter.

## Pre-Deployment Checklist

### Code Quality & Testing
- [ ] All TypeScript errors resolved (`npm run type-check`)
- [ ] ESLint passes without errors (`npm run lint`)
- [ ] Code is properly formatted (`npm run format:check`)
- [ ] All tests pass (`npm run test:run`)
- [ ] Production build succeeds (`npm run build`)
- [ ] Bundle size is acceptable (`npm run build:analyze`)

### Environment Configuration
- [ ] Firebase project created and configured
- [ ] Firebase Authentication enabled (Email/Password + Google)
- [ ] Firestore database created
- [ ] Firestore security rules deployed (`firebase deploy --only firestore:rules`)
- [ ] n8n workflows configured and tested
- [ ] All environment variables documented and ready

### Security Review
- [ ] No hardcoded secrets in code
- [ ] Environment variables properly configured
- [ ] Firebase security rules tested
- [ ] HTTPS enforced in production
- [ ] Security headers configured (via vercel.json)

## Deployment Steps

### 1. Environment Variables Setup

Ensure all required environment variables are configured in your deployment platform:

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=

# n8n API Configuration
NEXT_PUBLIC_N8N_BASE_URL=
NEXT_PUBLIC_START_PATH=/n8n/ig-rewriter/start
NEXT_PUBLIC_STATUS_PATH=/n8n/ig-rewriter/status
NEXT_PUBLIC_RESULT_PATH=/n8n/ig-rewriter/result
```

### 2. Vercel Deployment (Recommended)

- [ ] Repository connected to Vercel
- [ ] Environment variables configured in Vercel dashboard
- [ ] Domain configured (if using custom domain)
- [ ] SSL certificate verified
- [ ] Deploy to production

### 3. Firebase Configuration

- [ ] Firebase project in production mode
- [ ] Authentication providers configured
- [ ] Firestore security rules deployed
- [ ] Firebase quotas and billing configured

### 4. n8n Integration

- [ ] n8n workflows deployed to production
- [ ] Webhook endpoints accessible
- [ ] API authentication configured (if required)
- [ ] Test workflows manually

## Post-Deployment Verification

### Functional Testing
- [ ] Application loads successfully
- [ ] User registration works
- [ ] Email/password login works
- [ ] Google Sign-In works
- [ ] Dashboard displays correctly
- [ ] Run creation works
- [ ] Real-time polling works
- [ ] Results display correctly
- [ ] Settings page works
- [ ] Logout works

### Performance Testing
- [ ] Page load times acceptable (<3s)
- [ ] Core Web Vitals pass
- [ ] Mobile responsiveness verified
- [ ] Dark/light mode switching works

### Security Testing
- [ ] Unauthenticated users redirected to login
- [ ] Users can only access their own data
- [ ] API endpoints properly secured
- [ ] No sensitive data exposed in client

### Error Handling Testing
- [ ] Network errors handled gracefully
- [ ] Invalid inputs handled properly
- [ ] Firebase errors display user-friendly messages
- [ ] n8n API errors handled correctly

## Monitoring Setup

### Error Monitoring
- [ ] Error tracking service configured (e.g., Sentry)
- [ ] Error alerts configured
- [ ] Performance monitoring enabled

### Uptime Monitoring
- [ ] Uptime monitoring service configured
- [ ] Alert notifications set up
- [ ] Status page created (optional)

### Analytics
- [ ] Web analytics configured (e.g., Google Analytics)
- [ ] Conversion tracking set up
- [ ] Performance metrics monitored

## Rollback Plan

### Immediate Rollback (if issues found)
- [ ] Previous deployment URL identified
- [ ] Rollback procedure documented
- [ ] Team notified of rollback process

### Rollback Steps
1. **Via Vercel Dashboard:**
   - Go to Deployments
   - Find last working deployment
   - Click "Promote to Production"

2. **Via Git:**
   ```bash
   git revert HEAD
   git push origin main
   ```

## Post-Launch Tasks

### Documentation
- [ ] Update README with production URLs
- [ ] Document any production-specific configurations
- [ ] Update API documentation if needed

### Team Communication
- [ ] Notify team of successful deployment
- [ ] Share production URLs and credentials
- [ ] Schedule post-deployment review

### Maintenance
- [ ] Schedule regular dependency updates
- [ ] Plan for Firebase quota monitoring
- [ ] Set up automated backups (if needed)

## Emergency Contacts

- **Firebase Support:** [Firebase Console](https://console.firebase.google.com/)
- **Vercel Support:** [Vercel Dashboard](https://vercel.com/dashboard)
- **n8n Support:** [n8n Documentation](https://docs.n8n.io/)

## Performance Benchmarks

Record these metrics after deployment for future reference:

- **Page Load Time:** _____ seconds
- **Time to Interactive:** _____ seconds
- **First Contentful Paint:** _____ seconds
- **Largest Contentful Paint:** _____ seconds
- **Bundle Size:** _____ KB
- **Firebase Read/Write Operations:** _____ per day

## Notes

Use this section to record any deployment-specific notes, issues encountered, or lessons learned:

---

**Deployment Date:** ___________
**Deployed By:** ___________
**Version/Commit:** ___________
**Environment:** Production
**Status:** ☐ Success ☐ Issues ☐ Rollback Required