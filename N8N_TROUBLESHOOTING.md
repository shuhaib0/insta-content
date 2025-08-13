# n8n Integration Troubleshooting Guide

This guide helps diagnose and fix issues with the n8n backend integration.

## 🔍 Current Issue

The system is generating mock data instead of using the real n8n backend for Instagram analysis.

## 🛠️ Quick Fixes

### 1. Disable Mock API

The most common cause is having mock API enabled. Check your `.env.local` file:

```bash
# Change this:
NEXT_PUBLIC_USE_MOCK_API=true

# To this:
NEXT_PUBLIC_USE_MOCK_API=false
```

### 2. Test n8n Connectivity

Run the n8n test script to verify connectivity:

```bash
npm run test:n8n
```

This will test all n8n endpoints and show detailed connection information.

## 🔧 Detailed Troubleshooting Steps

### Step 1: Verify Environment Variables

Check that all n8n variables are correctly set in `.env.local`:

```bash
NEXT_PUBLIC_N8N_BASE_URL=https://ailutions.app.n8n.cloud/workflow/FkoppWzTHxm0Oxz4
NEXT_PUBLIC_START_PATH=/n8n/ig-rewriter/start
NEXT_PUBLIC_STATUS_PATH=/n8n/ig-rewriter/status
NEXT_PUBLIC_RESULT_PATH=/n8n/ig-rewriter/result
NEXT_PUBLIC_USE_MOCK_API=false
```

### Step 2: Test n8n Workflow Manually

Test the n8n endpoints directly using curl:

```bash
# Test start endpoint
curl -X POST "https://ailutions.app.n8n.cloud/workflow/FkoppWzTHxm0Oxz4/n8n/ig-rewriter/start" \
  -H "Content-Type: application/json" \
  -d '{"username": "test_user"}'

# Test status endpoint (replace RUN_ID with actual run ID)
curl "https://ailutions.app.n8n.cloud/workflow/FkoppWzTHxm0Oxz4/n8n/ig-rewriter/status/RUN_ID"

# Test result endpoint (replace RUN_ID with actual run ID)
curl "https://ailutions.app.n8n.cloud/workflow/FkoppWzTHxm0Oxz4/n8n/ig-rewriter/result/RUN_ID"
```

### Step 3: Check n8n Workflow Status

1. **Access n8n Dashboard**: Go to https://ailutions.app.n8n.cloud/
2. **Check Workflow Status**: Ensure the Instagram Rewriter workflow is:
   - ✅ Active/Enabled
   - ✅ Has webhook nodes configured
   - ✅ Has correct endpoint paths
   - ✅ Returns expected response format

### Step 4: Verify Response Format

The n8n workflow must return responses in the expected format:

**Start Response:**
```json
{
  "runId": "unique-run-identifier"
}
```

**Status Response:**
```json
{
  "status": "queued|running|success|error",
  "progress": 0-100,
  "message": "Status message"
}
```

**Result Response:**
```json
{
  "account": { "username": "instagram_user" },
  "reels": [...],
  "suggestions": {...},
  "script": {...}
}
```

## 🚨 Common Issues and Solutions

### Issue 1: CORS Errors

**Symptoms**: Browser console shows CORS errors
**Solution**: Configure CORS headers in n8n workflow:
```javascript
// In n8n HTTP Response node
{
  "headers": {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  }
}
```

### Issue 2: Timeout Errors

**Symptoms**: Requests timeout after 30 seconds
**Solutions**:
1. Optimize n8n workflow performance
2. Implement proper async processing
3. Return immediate response with run ID for long operations

### Issue 3: Authentication Issues

**Symptoms**: 401/403 errors from n8n
**Solutions**:
1. Check if n8n workflow requires authentication
2. Add API keys to environment variables if needed
3. Configure proper authentication in the workflow

### Issue 4: Wrong Response Format

**Symptoms**: App shows "Invalid response format" errors
**Solutions**:
1. Ensure n8n returns JSON responses
2. Match the exact schema expected by the app
3. Use the schemas in `src/lib/schemas.ts` as reference

## 🔄 Fallback Behavior

The app has built-in fallback behavior:

1. **Primary**: Try real n8n API
2. **Fallback**: If n8n fails, automatically use mock API
3. **Development**: Use mock API when `NEXT_PUBLIC_USE_MOCK_API=true`

## 📊 Monitoring n8n Integration

### Enable Debug Logging

Add this to your `.env.local` for detailed API logs:

```bash
NEXT_PUBLIC_DEBUG_API=true
```

### Check Browser Console

Open browser dev tools and look for:
- API request logs
- Error messages
- Network tab for failed requests

### Monitor n8n Execution

In n8n dashboard:
1. Go to Executions tab
2. Check recent workflow runs
3. Look for errors or failed executions

## 🧪 Testing Checklist

- [ ] Mock API is disabled (`NEXT_PUBLIC_USE_MOCK_API=false`)
- [ ] n8n URL is correct and accessible
- [ ] n8n workflow is active
- [ ] Webhook endpoints are configured
- [ ] Response format matches expected schema
- [ ] CORS is properly configured
- [ ] No authentication issues
- [ ] Network connectivity is working

## 🆘 Still Having Issues?

If you're still experiencing problems:

1. **Check n8n Logs**: Look at workflow execution logs in n8n dashboard
2. **Test with Postman**: Use Postman to test endpoints manually
3. **Enable Mock API Temporarily**: Set `NEXT_PUBLIC_USE_MOCK_API=true` to verify the app works
4. **Check Network**: Ensure your network can reach the n8n instance
5. **Contact n8n Support**: If the workflow itself has issues

## 📝 n8n Workflow Requirements

Your n8n workflow should:

1. **Accept POST requests** at the start endpoint with `{"username": "string"}`
2. **Return run ID** immediately for async processing
3. **Provide status endpoint** that returns current progress
4. **Provide result endpoint** that returns final analysis
5. **Handle errors gracefully** and return appropriate error responses
6. **Set proper CORS headers** for browser requests

## 🔗 Useful Links

- [n8n Documentation](https://docs.n8n.io/)
- [n8n Webhook Documentation](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/)
- [Instagram Basic Display API](https://developers.facebook.com/docs/instagram-basic-display-api/)