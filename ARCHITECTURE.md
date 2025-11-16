# System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                           USER BROWSER                          │
│                     (Any device, any browser)                   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTPS
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CLOUDFLARE PAGES (Frontend)                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  index.html  │  style.css  │  app.js  │  CDN Libraries  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────┬───────────────────────────┬───────────────────┘
                  │                           │
                  │ POST /search              │ POST /generate
                  ▼                           ▼
    ┌─────────────────────────┐   ┌─────────────────────────┐
    │  Reddit Worker          │   │  Mistral Worker         │
    │  (Cloudflare Workers)   │   │  (Cloudflare Workers)   │
    └───────────┬─────────────┘   └──────────┬──────────────┘
                │                            │
                │ GET                        │ Check quota
                ▼                            ▼
    ┌─────────────────────────┐   ┌─────────────────────────┐
    │  Reddit Public API      │   │  Cloudflare KV          │
    │  (reddit.com)           │   │  (Token Storage)        │
    └─────────────────────────┘   └─────────────────────────┘
                                             │
                                             │ POST
                                             ▼
                                  ┌─────────────────────────┐
                                  │  Mistral AI API         │
                                  │  (api.mistral.ai)       │
                                  └─────────────────────────┘
```

## 🔄 Data Flow

### Search Flow (Reddit Posts)

```
1. User Input
   ├─ Subreddit: "Entrepreneur"
   └─ Keyword: "pain point"
        │
        ▼
2. Frontend Validation
   ├─ Check non-empty
   └─ Sanitize input
        │
        ▼
3. POST to Reddit Worker
   {
     "subreddit": "Entrepreneur",
     "keyword": "pain point"
   }
        │
        ▼
4. Reddit Worker Processing
   ├─ Sanitize inputs
   ├─ Build Reddit API URL
   └─ Fetch from Reddit
        │
        ▼
5. Reddit API Response
   {
     "data": {
       "children": [
         {"data": {"title": "...", "score": 150, ...}},
         ...
       ]
     }
   }
        │
        ▼
6. Filter & Transform
   ├─ Filter score > 100
   ├─ Remove deleted posts
   └─ Extract relevant fields
        │
        ▼
7. Return to Frontend
   [
     {
       "title": "...",
       "score": 150,
       "url": "...",
       "selftext": "..."
     },
     ...
   ]
        │
        ▼
8. Display Posts
   └─ Render in UI with "Generate Plan" buttons
```

### Plan Generation Flow (Mistral AI)

```
1. User Clicks "Generate Plan"
        │
        ▼
2. Frontend Preparation
   ├─ Extract post content
   └─ Format for API
        │
        ▼
3. POST to Mistral Worker
   {
     "postContent": "Title: ...\n\nContent: ..."
   }
        │
        ▼
4. Token Quota Check
   ├─ Get today's key: "token_count_2024-11-14"
   ├─ Read from KV: current usage
   └─ Check: usage < 100,000?
        │
        ├─ NO → Return 429 error
        │
        └─ YES ▼
5. Build Mistral Prompt
   ├─ Add instructions
   ├─ Add post content
   └─ Define output format
        │
        ▼
6. POST to Mistral AI
   {
     "model": "mistral-small-latest",
     "messages": [
       {
         "role": "user",
         "content": "..."
       }
     ]
   }
        │
        ▼
7. Mistral AI Response
   {
     "choices": [{
       "message": {
         "content": "# Pain Point Description\n..."
       }
     }],
     "usage": {
       "total_tokens": 1234
     }
   }
        │
        ▼
8. Update Token Count
   ├─ Read current: 45,000
   ├─ Add new: 1,234
   ├─ Total: 46,234
   └─ Write to KV with 2-day TTL
        │
        ▼
9. Return to Frontend
   {
     "plan": "# Pain Point Description\n...",
     "tokensUsed": 1234,
     "remainingTokens": 53766
   }
        │
        ▼
10. Render Plan
    ├─ Parse Markdown with marked.js
    ├─ Display in UI
    └─ Enable copy/download buttons
```

## 🗄️ Data Storage

### Cloudflare KV (Key-Value Store)

```
Key Format: token_count_YYYY-MM-DD
Example: token_count_2024-11-14

Value: Integer (total tokens used today)
Example: 46234

TTL: 172800 seconds (2 days)

Operations:
├─ GET: Check current usage
├─ PUT: Update after API call
└─ Automatic expiry after 2 days
```

### Data Lifecycle

```
Day 1 (2024-11-14):
00:00 UTC → Key: token_count_2024-11-14 = 0
10:30 UTC → User generates plan → Value = 1234
14:45 UTC → Another plan → Value = 2468
23:59 UTC → End of day → Value = 46234

Day 2 (2024-11-15):
00:00 UTC → New key: token_count_2024-11-15 = 0
         → Old key still exists (TTL not expired)
12:00 UTC → Old key expires (48 hours passed)

Day 3 (2024-11-16):
00:00 UTC → New key: token_count_2024-11-16 = 0
         → Only current and previous day keys exist
```

## 🔐 Security Architecture

### API Key Management

```
┌─────────────────────────────────────────┐
│  Mistral API Key Storage                │
├─────────────────────────────────────────┤
│                                         │
│  Development:                           │
│  └─ workers/.dev.vars (local only)     │
│     └─ Not committed to git            │
│                                         │
│  Production:                            │
│  └─ Cloudflare Workers Secret          │
│     └─ Encrypted at rest               │
│     └─ Only accessible by worker       │
│     └─ Not visible in logs             │
│                                         │
└─────────────────────────────────────────┘
```

### CORS Configuration

```
Request Flow:

1. Browser makes request from:
   https://your-project.pages.dev

2. Worker checks Origin header

3. If Origin matches allowed domain:
   ├─ Add CORS headers to response
   └─ Allow request

4. If Origin doesn't match:
   ├─ Block request
   └─ Return CORS error

Allowed Origins:
├─ Production: https://your-project.pages.dev
└─ Development: http://localhost:8080
```

## 📊 Component Details

### Frontend (Cloudflare Pages)

```
Technology Stack:
├─ HTML5 (Semantic markup)
├─ CSS3 (Tailwind via CDN)
├─ JavaScript (ES6+)
├─ Marked.js (Markdown rendering)
└─ jsPDF (PDF generation)

Responsibilities:
├─ User interface rendering
├─ Form validation
├─ API communication
├─ Error handling
├─ Markdown rendering
└─ PDF generation

State Management:
├─ currentPosts: Array of Reddit posts
├─ currentPlanMarkdown: Generated plan text
└─ UI state (loading, errors, etc.)
```

### Reddit Worker

```
Runtime: Cloudflare Workers (V8 Isolate)
Language: JavaScript

Endpoints:
└─ POST / (main endpoint)

Input Schema:
{
  "subreddit": "string",
  "keyword": "string"
}

Output Schema:
[
  {
    "title": "string",
    "score": "number",
    "url": "string",
    "selftext": "string",
    "author": "string",
    "created_utc": "number",
    "num_comments": "number"
  }
]

Processing:
1. Sanitize inputs
2. Build Reddit URL
3. Fetch from Reddit
4. Filter by score > 100
5. Remove deleted posts
6. Sort by score
7. Return JSON
```

### Mistral Worker

```
Runtime: Cloudflare Workers (V8 Isolate)
Language: JavaScript

Bindings:
├─ TOKEN_STORAGE (KV namespace)
└─ MISTRAL_API_KEY (secret)

Endpoints:
└─ POST / (main endpoint)

Input Schema:
{
  "postContent": "string"
}

Output Schema:
{
  "plan": "string (Markdown)",
  "tokensUsed": "number",
  "remainingTokens": "number"
}

Processing:
1. Check token quota
2. Build prompt
3. Call Mistral AI
4. Extract response
5. Update token count
6. Return plan
```

## 🚀 Deployment Architecture

### Development Environment

```
Local Machine:
├─ Python virtual environment
├─ Node.js & npm
├─ Wrangler CLI
└─ Git

Running Services:
├─ Reddit Worker: localhost:8787
├─ Mistral Worker: localhost:8788
└─ Frontend: localhost:8080

Development Flow:
1. Edit code
2. Auto-reload (workers)
3. Refresh browser (frontend)
4. Test changes
5. Commit to git
```

### Production Environment

```
Cloudflare Infrastructure:
├─ Pages (Frontend)
│  ├─ Global CDN
│  ├─ Automatic HTTPS
│  └─ Git-based deployment
│
├─ Workers (Backend)
│  ├─ Edge computing
│  ├─ Global distribution
│  └─ Instant scaling
│
└─ KV (Storage)
   ├─ Global replication
   ├─ Low latency
   └─ Automatic expiry

Deployment Flow:
1. Push to GitHub
2. Cloudflare detects change
3. Build & deploy Pages
4. Update workers (manual)
5. Live in seconds
```

## 📈 Scalability

### Current Limits

```
Component          | Limit           | Type
-------------------|-----------------|------------------
Cloudflare Pages   | Unlimited       | Static hosting
Workers (free)     | 100k req/day    | Requests
KV reads (free)    | 100k/day        | Operations
KV writes (free)   | 1k/day          | Operations
Mistral tokens     | 100k/day        | Custom limit
Reddit API         | ~60 req/min     | Rate limit
```

### Scaling Strategy

```
Phase 1 (Current - MVP):
└─ Free tier, single region, basic limits

Phase 2 (Growth):
├─ Upgrade Cloudflare to paid plan
├─ Increase token limit
└─ Add caching layer

Phase 3 (Scale):
├─ Multiple AI providers
├─ User authentication
├─ Per-user quotas
└─ Database for history

Phase 4 (Enterprise):
├─ Custom domains
├─ Team features
├─ API access
└─ Advanced analytics
```

## 🔄 Error Handling

```
Error Types & Responses:

1. Validation Errors (400)
   ├─ Missing fields
   ├─ Invalid format
   └─ Frontend shows inline error

2. Rate Limiting (429)
   ├─ Token quota exceeded
   └─ Show friendly message with reset time

3. API Errors (500)
   ├─ Reddit API down
   ├─ Mistral API error
   └─ Show retry option

4. Network Errors
   ├─ Timeout
   ├─ Connection failed
   └─ Show offline message

5. CORS Errors
   ├─ Wrong origin
   └─ Configuration issue (dev only)
```

---

**This architecture is designed for simplicity, scalability, and cost-effectiveness.**
