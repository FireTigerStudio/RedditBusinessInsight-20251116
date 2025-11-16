# Quick Deployment Guide

This guide will walk you through deploying the Reddit Business Insights MVP step by step.

## ⚡ Quick Start (5 Minutes)

### 1. Get Your Mistral AI API Key

1. Go to [console.mistral.ai](https://console.mistral.ai)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. **Copy and save it** - you'll need it soon!

### 2. Install Wrangler CLI

```bash
npm install -g wrangler
```

### 3. Login to Cloudflare

```bash
wrangler login
```

This will open your browser. Log in to your Cloudflare account.

### 4. Create KV Namespace

```bash
cd workers
wrangler kv:namespace create "TOKEN_STORAGE"
```

**Important**: Copy the namespace ID from the output. It looks like:
```
{ binding = "TOKEN_STORAGE", id = "abc123def456..." }
```

### 5. Update Mistral Worker Config

Edit `workers/wrangler-mistral.toml`:

Find this line:
```toml
id = "YOUR_KV_NAMESPACE_ID"
```

Replace `YOUR_KV_NAMESPACE_ID` with the ID from step 4.

### 6. Set Mistral API Key

```bash
wrangler secret put MISTRAL_API_KEY --config wrangler-mistral.toml
```

Paste your Mistral AI API key when prompted.

### 7. Deploy Reddit Worker

```bash
wrangler deploy --config wrangler-reddit.toml
```

**Copy the deployed URL** - it will look like:
```
https://reddit-worker.YOUR_SUBDOMAIN.workers.dev
```

### 8. Deploy Mistral Worker

```bash
wrangler deploy --config wrangler-mistral.toml
```

**Copy the deployed URL** - it will look like:
```
https://mistral-worker.YOUR_SUBDOMAIN.workers.dev
```

### 9. Update Frontend Configuration

Edit `frontend/app.js`:

Find these lines:
```javascript
const CONFIG = {
    REDDIT_WORKER_URL: 'https://reddit-worker.YOUR_SUBDOMAIN.workers.dev',
    MISTRAL_WORKER_URL: 'https://mistral-worker.YOUR_SUBDOMAIN.workers.dev'
};
```

Replace with your actual worker URLs from steps 7 and 8.

### 10. Deploy Frontend to Cloudflare Pages

#### Option A: Using Git (Recommended)

```bash
# Initialize git if not already done
git init

# Add all files
git add .

# Commit
git commit -m "Initial deployment"

# Create a new repo on GitHub, then:
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

Then:
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → Pages
2. Click "Create a project"
3. Click "Connect to Git"
4. Select your repository
5. Configure:
   - **Framework preset**: None
   - **Build command**: (leave empty)
   - **Build output directory**: `frontend`
6. Click "Save and Deploy"

#### Option B: Direct Upload

```bash
cd frontend
wrangler pages deploy . --project-name=reddit-business-insights
```

### 11. Update CORS (Final Step!)

After your Pages site is deployed, you'll get a URL like:
```
https://reddit-business-insights.pages.dev
```

Update both worker files:

**In `workers/reddit-worker.js`**, change:
```javascript
const corsHeaders = {
    'Access-Control-Allow-Origin': 'https://reddit-business-insights.pages.dev',
    // ... rest stays the same
};
```

**In `workers/mistral-worker.js`**, change:
```javascript
const corsHeaders = {
    'Access-Control-Allow-Origin': 'https://reddit-business-insights.pages.dev',
    // ... rest stays the same
};
```

Then redeploy both workers:
```bash
cd workers
wrangler deploy --config wrangler-reddit.toml
wrangler deploy --config wrangler-mistral.toml
```

## ✅ Test Your Deployment

1. Open your Cloudflare Pages URL
2. Enter a subreddit: `Entrepreneur`
3. Enter a keyword: `pain point`
4. Click "Search Pain Point Posts"
5. Click "Generate Plan" on any post
6. Verify the AI generates a plan

## 🎉 You're Done!

Your MVP is now live and ready to use!

## 🔍 Monitoring

### Check Token Usage

```bash
wrangler kv:key get "token_count_$(date -u +%Y-%m-%d)" --namespace-id=YOUR_KV_NAMESPACE_ID
```

### View Worker Logs

```bash
# Reddit worker logs
wrangler tail --config workers/wrangler-reddit.toml

# Mistral worker logs
wrangler tail --config workers/wrangler-mistral.toml
```

## 🐛 Common Issues

### Issue: "KV namespace not found"
**Solution**: Make sure you updated the namespace ID in `wrangler-mistral.toml`

### Issue: "MISTRAL_API_KEY not configured"
**Solution**: Run the secret command again:
```bash
cd workers
wrangler secret put MISTRAL_API_KEY --config wrangler-mistral.toml
```

### Issue: CORS errors in browser
**Solution**: Make sure you updated the CORS headers in both workers with your actual Pages domain

### Issue: "quota_exceeded" immediately
**Solution**: Check if the KV key has an old value:
```bash
wrangler kv:key delete "token_count_$(date -u +%Y-%m-%d)" --namespace-id=YOUR_KV_NAMESPACE_ID
```

## 📞 Need Help?

Check the main README.md for more detailed troubleshooting steps.

---

**Estimated Total Time**: 10-15 minutes for first deployment
