# Reddit Business Insights MVP

A minimal viable product (MVP) that helps discover high-upvote Reddit pain point posts and generates actionable business execution plans using Mistral AI.

## 🎯 Features

- **Reddit Search**: Find high-upvote posts (>100 upvotes) from any subreddit using keywords
- **AI-Powered Plans**: Generate comprehensive business execution plans with Mistral AI
- **Token Management**: Daily limit of 100,000 tokens (resets at UTC 00:00)
- **Clean UI**: Apple-inspired design with Tailwind CSS
- **Export Options**: Copy to clipboard or download as PDF

## 📁 Project Structure

```
/
├── frontend/                 # Frontend files (deploy to Cloudflare Pages)
│   ├── index.html           # Main HTML file
│   ├── style.css            # Custom styles
│   └── app.js               # Frontend JavaScript logic
├── workers/                  # Cloudflare Workers
│   ├── reddit-worker.js     # Reddit API handler
│   ├── mistral-worker.js    # Mistral AI API handler
│   ├── wrangler-reddit.toml # Reddit worker config
│   └── wrangler-mistral.toml # Mistral worker config
├── package.json             # Node.js dependencies
├── requirements.txt         # Python dependencies (optional)
└── README.md               # This file
```

## 🚀 Setup Instructions

### Prerequisites

1. **Cloudflare Account**: Sign up at [cloudflare.com](https://cloudflare.com)
2. **Mistral AI API Key**: Get one from [console.mistral.ai](https://console.mistral.ai)
3. **Node.js**: Install from [nodejs.org](https://nodejs.org) (v18 or higher)
4. **Wrangler CLI**: Cloudflare's CLI tool

### Step 1: Install Dependencies

```bash
# Create and activate Python virtual environment (optional, for local testing)
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install Python packages (optional)
pip install -r requirements.txt

# Install Node.js dependencies
npm install
```

### Step 2: Configure Cloudflare Workers

#### Install Wrangler CLI

```bash
npm install -g wrangler
```

#### Login to Cloudflare

```bash
wrangler login
```

#### Create KV Namespace for Token Storage

```bash
wrangler kv:namespace create "TOKEN_STORAGE"
```

This will output a namespace ID. Copy it and update `workers/wrangler-mistral.toml`:

```toml
[[kv_namespaces]]
binding = "TOKEN_STORAGE"
id = "YOUR_KV_NAMESPACE_ID"  # Replace with the ID from above
```

#### Set Mistral API Key

```bash
wrangler secret put MISTRAL_API_KEY --config workers/wrangler-mistral.toml
```

When prompted, paste your Mistral AI API key.

### Step 3: Deploy Workers

#### Deploy Reddit Worker

```bash
npm run deploy:reddit
```

Note the deployed URL (e.g., `https://reddit-worker.YOUR_SUBDOMAIN.workers.dev`)

#### Deploy Mistral Worker

```bash
npm run deploy:mistral
```

Note the deployed URL (e.g., `https://mistral-worker.YOUR_SUBDOMAIN.workers.dev`)

### Step 4: Update Frontend Configuration

Edit `frontend/app.js` and update the worker URLs:

```javascript
const CONFIG = {
    REDDIT_WORKER_URL: 'https://reddit-worker.YOUR_SUBDOMAIN.workers.dev',
    MISTRAL_WORKER_URL: 'https://mistral-worker.YOUR_SUBDOMAIN.workers.dev'
};
```

### Step 5: Deploy Frontend to Cloudflare Pages

#### Option A: Using Git (Recommended)

1. Create a new GitHub repository
2. Push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```
3. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → Pages
4. Click "Create a project" → "Connect to Git"
5. Select your repository
6. Configure build settings:
   - **Build command**: (leave empty)
   - **Build output directory**: `frontend`
7. Click "Save and Deploy"

#### Option B: Using Wrangler CLI

```bash
cd frontend
wrangler pages deploy . --project-name=reddit-business-insights
```

### Step 6: Update CORS Settings

After deployment, update the CORS headers in both workers to allow your Pages domain:

In `workers/reddit-worker.js` and `workers/mistral-worker.js`, update:

```javascript
const corsHeaders = {
    'Access-Control-Allow-Origin': 'https://your-project.pages.dev', // Your Pages URL
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
};
```

Then redeploy both workers:

```bash
npm run deploy:all
```

## 🧪 Local Development

### Test Workers Locally

#### Terminal 1: Run Reddit Worker

```bash
npm run dev:reddit
```

This starts the Reddit worker at `http://localhost:8787`

#### Terminal 2: Run Mistral Worker

```bash
npm run dev:mistral
```

This starts the Mistral worker at `http://localhost:8788`

#### Terminal 3: Serve Frontend

```bash
cd frontend
python3 -m http.server 8080
```

Or use any static file server. Open `http://localhost:8080` in your browser.

Update `frontend/app.js` for local development:

```javascript
const CONFIG = {
    REDDIT_WORKER_URL: 'http://localhost:8787',
    MISTRAL_WORKER_URL: 'http://localhost:8788'
};
```

## 📝 Usage

1. **Enter Subreddit**: Type a subreddit name (e.g., "Entrepreneur")
2. **Enter Keyword**: Type a search keyword (e.g., "pain point")
3. **Click Search**: The app will fetch high-upvote posts from Reddit
4. **Generate Plan**: Click "Generate Plan" on any post
5. **View Results**: The AI will generate a comprehensive execution plan
6. **Export**: Copy to clipboard or download as PDF

## 🔒 Security Notes

- Mistral API key is stored securely in Cloudflare Workers environment variables
- Reddit API is public and doesn't require authentication
- CORS is configured to only allow requests from your domain
- Token usage is tracked per UTC day and automatically resets

## 📊 Token Management

- **Daily Limit**: 100,000 tokens
- **Reset Time**: UTC 00:00 (midnight)
- **Storage**: Cloudflare KV with 2-day TTL
- **User Message**: When quota is exceeded, users see a friendly message

## 🎨 UI Design

- **Style**: Apple-inspired, clean, minimal
- **Colors**: White background, blue accents
- **Responsive**: Mobile-friendly design
- **Framework**: Tailwind CSS (CDN)

## 🛠️ Tech Stack

### Frontend
- Pure HTML/CSS/JavaScript (no frameworks)
- Tailwind CSS for styling
- Marked.js for Markdown rendering
- jsPDF for PDF generation

### Backend
- Cloudflare Workers (serverless)
- Cloudflare KV (key-value storage)
- Reddit Public API
- Mistral AI API

## 📦 Deployment Checklist

- [ ] Install Node.js and Wrangler CLI
- [ ] Create Cloudflare account
- [ ] Get Mistral AI API key
- [ ] Create KV namespace
- [ ] Configure wrangler-mistral.toml with KV ID
- [ ] Set MISTRAL_API_KEY secret
- [ ] Deploy Reddit worker
- [ ] Deploy Mistral worker
- [ ] Update frontend/app.js with worker URLs
- [ ] Deploy frontend to Cloudflare Pages
- [ ] Update CORS headers in workers
- [ ] Redeploy workers
- [ ] Test the application

## 🐛 Troubleshooting

### "quota_exceeded" Error
- Wait until UTC 00:00 for automatic reset
- Check KV namespace is properly configured
- Verify token counting logic in mistral-worker.js

### CORS Errors
- Ensure CORS headers in workers match your Pages domain
- Redeploy workers after updating CORS settings

### Reddit API Errors
- Check subreddit name is spelled correctly
- Verify Reddit API is accessible (not rate-limited)
- Try different keywords if no results

### Mistral AI Errors
- Verify API key is set correctly: `wrangler secret list --config workers/wrangler-mistral.toml`
- Check Mistral AI account has sufficient credits
- Review error messages in Cloudflare Workers logs

## 📈 Future Enhancements (Not in MVP)

- User authentication
- Save favorite posts
- Historical plan storage
- Multiple AI model options
- Advanced filtering options
- Analytics dashboard

## 📄 License

MIT License - Feel free to use and modify for your needs.

## 🤝 Contributing

This is an MVP. Contributions welcome after initial deployment!

---

**Built with ❤️ using Cloudflare Workers and Mistral AI**
