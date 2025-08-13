# n8n Workflow Visual Guide

## 🎯 Complete Workflow Structure

```mermaid
graph TD
    A[Start Webhook<br/>POST /ig-rewriter/start] --> B[Generate Run ID]
    B --> C[Store Run Info<br/>Status: queued]
    C --> D[Return Run ID Response]
    D --> E[Start Instagram Analysis<br/>Async Process]
    
    E --> F[Update Status: running<br/>Progress: 25%]
    F --> G[Fetch Instagram Profile]
    G --> H[Update Status: running<br/>Progress: 50%]
    H --> I[Fetch Recent Posts/Reels]
    I --> J[Update Status: running<br/>Progress: 75%]
    J --> K[AI Analysis & Script Generation]
    K --> L[Store Final Results]
    L --> M[Update Status: success<br/>Progress: 100%]
    
    N[Status Webhook<br/>GET /ig-rewriter/status/:runId] --> O[Get Run ID from URL]
    O --> P[Query Run Status from Storage]
    P --> Q[Return Status Response]
    
    R[Result Webhook<br/>GET /ig-rewriter/result/:runId] --> S[Get Run ID from URL]
    S --> T[Query Results from Storage]
    T --> U[Return Complete Analysis]
    
    style A fill:#e1f5fe
    style N fill:#f3e5f5
    style R fill:#e8f5e8
```

## 📋 Step-by-Step Implementation

### Phase 1: Basic Webhook Setup (15 minutes)

1. **Access n8n Dashboard**
   - Go to https://ailutions.app.n8n.cloud/
   - Login to your account
   - Find your Instagram Rewriter workflow

2. **Add Start Webhook**
   - Click "+" to add node
   - Search "Webhook" → Select "Webhook"
   - Configure:
     - Method: `POST`
     - Path: `ig-rewriter/start`
     - Response: `{"runId": "{{ 'run-' + $now + '-' + $randomInt(1000, 9999) }}"}`

3. **Add Status Webhook**
   - Add another Webhook node
   - Configure:
     - Method: `GET`
     - Path: `ig-rewriter/status/:runId`
     - Response: `{"status": "queued", "progress": 0, "message": "Initializing..."}`

4. **Add Result Webhook**
   - Add third Webhook node
   - Configure:
     - Method: `GET`
     - Path: `ig-rewriter/result/:runId`
     - Response: `{"error": "Not implemented yet"}`

5. **Activate Workflow**
   - Click "Active" toggle
   - Ensure it shows green "Active" status

### Phase 2: Test Basic Setup (5 minutes)

Run our test script to verify webhooks are working:

```bash
npm run test:n8n
```

You should see successful responses instead of 404 errors.

### Phase 3: Add Instagram Integration (30 minutes)

1. **Add HTTP Request Node** (after Start Webhook)
   - Method: `GET`
   - URL: Instagram API endpoint
   - Headers: Authentication if needed

2. **Add Data Processing Nodes**
   - **Code Node** to process Instagram data
   - **Set Node** to format data

3. **Add AI Integration**
   - **HTTP Request Node** for OpenAI API
   - **Code Node** to generate scripts and suggestions

### Phase 4: Add Data Storage (20 minutes)

1. **Add Database Nodes** (or use n8n's built-in storage)
   - Store run information
   - Store progress updates
   - Store final results

2. **Update Status/Result Webhooks**
   - Query actual data from storage
   - Return real status and results

## 🛠️ Quick Start Template

Here's a minimal working template to get you started:

### Start Webhook Response
```json
{
  "runId": "{{ 'run-' + $now + '-' + $randomInt(1000, 9999) }}"
}
```

### Status Webhook Response
```json
{
  "status": "{{ $json.status || 'queued' }}",
  "progress": {{ $json.progress || 0 }},
  "message": "{{ $json.message || 'Processing...' }}"
}
```

### Result Webhook Response (Mock Data)
```json
{
  "account": {
    "username": "{{ $node['Webhook'].json['params']['runId'].split('-')[0] || 'test_user' }}"
  },
  "reels": [
    {
      "media_id": "sample_media_1",
      "reel_url": "https://instagram.com/p/sample1/",
      "likes": 1500,
      "comments": 45,
      "caption": "Sample Instagram reel caption..."
    }
  ],
  "suggestions": {
    "idea": "Create engaging content with trending topics",
    "improvements": [
      "Use better hooks in first 3 seconds",
      "Add trending audio",
      "Include clear call-to-actions"
    ],
    "fact_checks": [
      "Verify statistics mentioned",
      "Check product information accuracy"
    ]
  },
  "script": {
    "hooks": [
      "Did you know this simple trick?",
      "Stop scrolling - this will amaze you!"
    ],
    "script": "Start with compelling hook, provide value, end with CTA",
    "shots": [
      "Close-up for hook",
      "Wide shot for context",
      "Detail shots for key points"
    ],
    "on_screen_text": [
      "The #1 mistake",
      "Here's the solution",
      "Try this instead"
    ],
    "cta": "Save this post and share with friends!"
  }
}
```

## 🎯 Priority Order

1. **First:** Set up basic webhooks (get 200 responses)
2. **Second:** Test with our app
3. **Third:** Add real Instagram data
4. **Fourth:** Add AI analysis
5. **Fifth:** Optimize and add error handling

## 🧪 Testing Commands

After each phase, test with:

```bash
# Test webhook connectivity
npm run test:n8n

# Test in the app
npm run dev
# Go to http://localhost:3000 and try creating a run
```

Would you like me to walk you through any specific part of this setup in more detail?