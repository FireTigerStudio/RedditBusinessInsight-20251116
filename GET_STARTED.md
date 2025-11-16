# 🚀 Get Started in 3 Steps

Welcome! This guide will get you up and running in under 15 minutes.

## Step 1: Setup (5 minutes)

### Run the automated setup script:

```bash
./setup.sh
```

This will:
- ✅ Create Python virtual environment
- ✅ Install all dependencies
- ✅ Install Wrangler CLI
- ✅ Create configuration templates
- ✅ Initialize git repository

### Get your Mistral AI API key:

1. Go to [console.mistral.ai](https://console.mistral.ai)
2. Sign up or log in
3. Create a new API key
4. Copy it

### Add your API key:

Edit `workers/.dev.vars` and replace `your_mistral_api_key_here` with your actual key.

## Step 2: Test Locally (5 minutes)

Open **3 terminal windows** and run:

### Terminal 1: Reddit Worker
```bash
cd workers
wrangler dev --config wrangler-reddit.toml
```

### Terminal 2: Mistral Worker
```bash
cd workers
wrangler dev --config wrangler-mistral.toml --port 8788
```

### Terminal 3: Frontend
```bash
cd frontend
python3 -m http.server 8080
```

### Test it:
1. Open http://localhost:8080
2. Enter subreddit: `Entrepreneur`
3. Enter keyword: `pain point`
4. Click "Search"
5. Click "Generate Plan" on any post

If it works, you're ready to deploy! 🎉

## Step 3: Deploy to Production (5 minutes)

### Login to Cloudflare:
```bash
wrangler login
```

### Create KV namespace:
```bash
cd workers
wrangler kv:namespace create "TOKEN_STORAGE"
```

Copy the namespace ID and update `workers/wrangler-mistral.toml`:
```toml
id = "YOUR_KV_NAMESPACE_ID"  # Replace with actual ID
```

### Set production API key:
```bash
wrangler secret put MISTRAL_API_KEY --config wrangler-mistral.toml
```

### Deploy workers:
```bash
npm run deploy:all
```

Copy the worker URLs that are displayed.

### Update frontend config:

Edit `frontend/app.js` and update:
```javascript
const CONFIG = {
    REDDIT_WORKER_URL: 'https://reddit-worker.YOUR_SUBDOMAIN.workers.dev',
    MISTRAL_WORKER_URL: 'https://mistral-worker.YOUR_SUBDOMAIN.workers.dev'
};
```

### Deploy frontend:

#### Option A: Via GitHub (Recommended)
```bash
# Create a new repo on GitHub, then:
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

Then connect to Cloudflare Pages:
1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → Pages
2. Click "Create a project" → "Connect to Git"
3. Select your repo
4. Build output directory: `frontend`
5. Click "Save and Deploy"

#### Option B: Direct Upload
```bash
cd frontend
wrangler pages deploy . --project-name=reddit-business-insights
```

### Final step - Update CORS:

After deployment, update both worker files with your Pages URL:

In `workers/reddit-worker.js` and `workers/mistral-worker.js`:
```javascript
const corsHeaders = {
    'Access-Control-Allow-Origin': 'https://your-project.pages.dev',
    // ...
};
```

Redeploy:
```bash
npm run deploy:all
```

## 🎉 You're Live!

Visit your Cloudflare Pages URL and start discovering pain points!

## 📚 What's Next?

- **Learn more**: Read `README.md` for full documentation
- **Customize**: Edit the UI in `frontend/` folder
- **Monitor**: Check worker logs with `wrangler tail`
- **Scale**: Increase token limits in `mistral-worker.js`

## 🆘 Need Help?

- **Quick commands**: See `QUICK_REFERENCE.md`
- **Deployment issues**: See `DEPLOYMENT_GUIDE.md`
- **Local dev**: See `LOCAL_DEV.md`
- **Architecture**: See `PROJECT_OVERVIEW.md`

## 💡 Pro Tips

1. **Bookmark your Pages URL** for easy access
2. **Monitor token usage** to avoid hitting limits
3. **Test on mobile** to ensure responsiveness
4. **Share with friends** to get feedback
5. **Star the repo** if you find it useful!

---

**Congratulations! You've successfully deployed your Reddit Business Insights MVP! 🚀**
