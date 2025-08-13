# n8n Webhook Setup Guide for Instagram Rewriter

This guide will walk you through setting up the required webhooks in your n8n workflow to integrate with the Instagram Rewriter application.

## 🎯 Overview

You need to create **3 webhook endpoints** in your n8n workflow:

1. **Start Endpoint** - Initiates Instagram analysis
2. **Status Endpoint** - Returns current progress
3. **Result Endpoint** - Returns final analysis results

## 📋 Required Webhook Endpoints

| Endpoint | Method | Path | Purpose |
|----------|--------|------|---------|
| Start | POST | `ig-rewriter/start` | Start new analysis |
| Status | GET | `ig-rewriter/status/:runId` | Get progress status |
| Result | GET | `ig-rewriter/result/:runId` | Get final results |

## 🚀 Step-by-Step Setup

### Step 1: Access Your n8n Workflow

1. Go to **https://ailutions.app.n8n.cloud/**
2. Log in to your account
3. Find your **Instagram Rewriter workflow**
4. Click to **open/edit** the workflow

### Step 2: Create the Start Webhook

#### 2.1 Add Webhook Node
1. Click the **"+"** button to add a new node
2. Search for **"Webhook"**
3. Select **"Webhook"** from the list
4. Click to add it to your workflow

#### 2.2 Configure Start Webhook
In the webhook node settings:

**HTTP Method:** `POST`
**Path:** `ig-rewriter/start`
**Authentication:** `None` (or configure as needed)
**Response Mode:** `On Received`

**Response Data:**
```json
{
  "runId": "{{ $json.runId || 'run-' + $now }}"
}
```

#### 2.3 Add Logic After Start Webhook
After the webhook, add nodes to:
1. **Generate unique run ID** (if not done in response)
2. **Store run information** (in database/memory)
3. **Start Instagram analysis process**
4. **Return immediate response** with run ID

### Step 3: Create the Status Webhook

#### 3.1 Add Second Webhook Node
1. Add another **Webhook** node
2. Position it separately from the start webhook

#### 3.2 Configure Status Webhook
**HTTP Method:** `GET`
**Path:** `ig-rewriter/status/:runId`
**Authentication:** `None`
**Response Mode:** `On Received`

#### 3.3 Add Status Logic
After this webhook:
1. **Extract run ID** from URL parameters: `{{ $node["Webhook"].json["params"]["runId"] }}`
2. **Query run status** from your storage
3. **Return status response**:

```json
{
  "status": "{{ $json.status }}",
  "progress": {{ $json.progress }},
  "message": "{{ $json.message }}"
}
```

**Status Values:**
- `"queued"` - Waiting to start
- `"running"` - Currently processing
- `"success"` - Completed successfully
- `"error"` - Failed with error

### Step 4: Create the Result Webhook

#### 4.1 Add Third Webhook Node
1. Add another **Webhook** node
2. Position it separately

#### 4.2 Configure Result Webhook
**HTTP Method:** `GET`
**Path:** `ig-rewriter/result/:runId`
**Authentication:** `None`
**Response Mode:** `On Received`

#### 4.3 Add Result Logic
After this webhook:
1. **Extract run ID** from URL parameters
2. **Query final results** from storage
3. **Return complete analysis**:

```json
{
  "account": {
    "username": "{{ $json.username }}"
  },
  "reels": [
    {
      "media_id": "{{ $json.media_id }}",
      "reel_url": "{{ $json.reel_url }}",
      "video_url": "{{ $json.video_url }}",
      "likes": {{ $json.likes }},
      "comments": {{ $json.comments }},
      "caption": "{{ $json.caption }}"
    }
  ],
  "suggestions": {
    "idea": "{{ $json.idea }}",
    "improvements": {{ $json.improvements }},
    "fact_checks": {{ $json.fact_checks }}
  },
  "script": {
    "hooks": {{ $json.hooks }},
    "script": "{{ $json.script }}",
    "shots": {{ $json.shots }},
    "on_screen_text": {{ $json.on_screen_text }},
    "cta": "{{ $json.cta }}"
  }
}
```

### Step 5: Connect Your Instagram Analysis Logic

#### 5.1 Instagram Data Fetching
Add nodes to:
1. **HTTP Request** to Instagram API/scraping service
2. **Process Instagram data** (posts, reels, profile info)
3. **Store raw data** for analysis

#### 5.2 AI Analysis Integration
Add nodes for:
1. **OpenAI/ChatGPT API** calls for content analysis
2. **Generate suggestions** based on content
3. **Create rewritten scripts** and hooks
4. **Format final response**

#### 5.3 Data Storage
Add nodes to:
1. **Store run progress** (for status endpoint)
2. **Store final results** (for result endpoint)
3. **Update run status** throughout process

### Step 6: Activate the Workflow

1. **Save** your workflow
2. Click the **"Active"** toggle to enable it
3. Ensure the toggle shows **"Active"** (green)

### Step 7: Test the Webhooks

#### 7.1 Get Webhook URLs
After activation, n8n will show you the webhook URLs:
- `https://ailutions.app.n8n.cloud/webhook/ig-rewriter/start`
- `https://ailutions.app.n8n.cloud/webhook/ig-rewriter/status/TEST_ID`
- `https://ailutions.app.n8n.cloud/webhook/ig-rewriter/result/TEST_ID`

#### 7.2 Test with curl
```bash
# Test start endpoint
curl -X POST "https://ailutions.app.n8n.cloud/webhook/ig-rewriter/start" \
  -H "Content-Type: application/json" \
  -d '{"username": "test_user"}'

# Test status endpoint (replace RUN_ID)
curl "https://ailutions.app.n8n.cloud/webhook/ig-rewriter/status/RUN_ID"

# Test result endpoint (replace RUN_ID)
curl "https://ailutions.app.n8n.cloud/webhook/ig-rewriter/result/RUN_ID"
```

## 🔧 Advanced Configuration

### Error Handling
Add **IF** nodes to handle errors:
```javascript
// Check if run exists
{{ $json.runId ? true : false }}
```

### CORS Headers
Add **Set** node before webhook response:
```json
{
  "headers": {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  }
}
```

### Rate Limiting
Add **Wait** nodes to prevent API rate limits:
```javascript
// Wait 1 second between requests
1000
```

## 📊 Example Workflow Structure

```
[Start Webhook] → [Generate Run ID] → [Store Run] → [Start Analysis] → [Response]
                                                         ↓
[Status Webhook] → [Get Run Status] → [Response]        [Instagram API]
                                                         ↓
[Result Webhook] → [Get Results] → [Response]           [AI Analysis]
                                                         ↓
                                                    [Store Results]
                                                         ↓
                                                    [Update Status]
```

## 🧪 Testing Your Setup

After setup, test with our app:

1. **Update .env.local:**
```bash
NEXT_PUBLIC_USE_MOCK_API=false
```

2. **Test connectivity:**
```bash
npm run test:n8n
```

3. **Test in app:**
   - Start development server: `npm run dev`
   - Go to http://localhost:3000
   - Try creating a new run

## 🚨 Common Issues

### Issue: 404 Webhook Not Found
- **Solution:** Ensure workflow is **Active**
- **Check:** Webhook paths match exactly

### Issue: CORS Errors
- **Solution:** Add CORS headers in webhook response
- **Alternative:** Use n8n's built-in CORS settings

### Issue: Timeout Errors
- **Solution:** Return immediate response for long operations
- **Pattern:** Start → Return Run ID → Process Async

### Issue: Invalid Response Format
- **Solution:** Match exact JSON schema expected by app
- **Reference:** Check `src/lib/schemas.ts` for required format

## 📞 Need Help?

If you encounter issues:
1. Check n8n execution logs
2. Test webhooks with curl/Postman
3. Verify workflow is active
4. Check response formats match schemas

## 🔗 Useful Resources

- [n8n Webhook Documentation](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/)
- [n8n HTTP Request Node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/)
- [Instagram Basic Display API](https://developers.facebook.com/docs/instagram-basic-display-api/)