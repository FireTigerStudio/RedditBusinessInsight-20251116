# Quick Reference Card

## 🚀 Essential Commands

### Setup (First Time)
```bash
./setup.sh                    # Run automated setup
```

### Local Development
```bash
# Terminal 1: Reddit Worker
cd workers && wrangler dev --config wrangler-reddit.toml

# Terminal 2: Mistral Worker  
cd workers && wrangler dev --config wrangler-mistral.toml --port 8788

# Terminal 3: Frontend
cd frontend && python3 -m http.server 8080
```

### Deployment
```bash
# Deploy Reddit Worker
npm run deploy:reddit

# Deploy Mistral Worker
npm run deploy:mistral

# Deploy both at once
npm run deploy:all

# Deploy Frontend (via Git)
git push origin main  # Auto-deploys via Cloudflare Pages
```

### Configuration
```bash
# Set Mistral API Key
wrangler secret put MISTRAL_API_KEY --config workers/wrangler-mistral.toml

# Create KV Namespace
wrangler kv:namespace create "TOKEN_STORAGE"

# List secrets
wrangler secret list --config workers/wrangler-mistral.toml
```

### Monitoring
```bash
# View Reddit Worker logs
wrangler tail --config workers/wrangler-reddit.toml

# View Mistral Worker logs
wrangler tail --config workers/wrangler-mistral.toml

# Check token usage
wrangler kv:key get "token_count_$(date -u +%Y-%m-%d)" --namespace-id=YOUR_KV_ID
```

## 📁 File Structure

```
/
├── frontend/
│   ├── index.html          # Main UI
│   ├── style.css           # Custom styles
│   └── app.js              # Frontend logic
├── workers/
│   ├── reddit-worker.js    # Reddit API handler
│   ├── mistral-worker.js   # Mistral AI handler
│   ├── wrangler-reddit.toml
│   └── wrangler-mistral.toml
├── README.md               # Main docs
├── DEPLOYMENT_GUIDE.md     # Deployment steps
├── LOCAL_DEV.md           # Local dev guide
└── setup.sh               # Setup script
```

## 🔧 Configuration Files

### frontend/app.js
```javascript
const CONFIG = {
    REDDIT_WORKER_URL: 'YOUR_REDDIT_WORKER_URL',
    MISTRAL_WORKER_URL: 'YOUR_MISTRAL_WORKER_URL'
};
```

### workers/wrangler-mistral.toml
```toml
[[kv_namespaces]]
binding = "TOKEN_STORAGE"
id = "YOUR_KV_NAMESPACE_ID"
```

### workers/.dev.vars (local only)
```
MISTRAL_API_KEY=your_api_key_here
```

## 🌐 URLs

### Local Development
- Frontend: `http://localhost:8080`
- Reddit Worker: `http://localhost:8787`
- Mistral Worker: `http://localhost:8788`

### Production (after deployment)
- Frontend: `https://YOUR_PROJECT.pages.dev`
- Reddit Worker: `https://reddit-worker.YOUR_SUBDOMAIN.workers.dev`
- Mistral Worker: `https://mistral-worker.YOUR_SUBDOMAIN.workers.dev`

## 🔑 API Keys & Secrets

### Mistral AI API Key
- Get from: https://console.mistral.ai
- Set with: `wrangler secret put MISTRAL_API_KEY`
- Never commit to git!

### Reddit API
- No key needed (public API)

## 📊 Limits & Quotas

| Resource | Limit | Reset |
|----------|-------|-------|
| Mistral Tokens | 100,000/day | UTC 00:00 |
| Cloudflare Workers | 100,000 req/day | Daily |
| Cloudflare KV Reads | 100,000/day | Daily |
| Reddit API | ~60 req/min | Rolling |

## 🐛 Troubleshooting

### CORS Error
```javascript
// Update CORS in both workers:
const corsHeaders = {
    'Access-Control-Allow-Origin': 'https://your-actual-domain.pages.dev',
    // ...
};
```

### Quota Exceeded
```bash
# Clear today's token count
wrangler kv:key delete "token_count_$(date -u +%Y-%m-%d)" --namespace-id=YOUR_KV_ID
```

### Worker Not Found
```bash
# Redeploy the worker
wrangler deploy --config workers/wrangler-reddit.toml
```

### API Key Error
```bash
# Reset the secret
wrangler secret put MISTRAL_API_KEY --config workers/wrangler-mistral.toml
```

## 📝 Common Tasks

### Update Worker Code
1. Edit `workers/reddit-worker.js` or `workers/mistral-worker.js`
2. Test locally with `wrangler dev`
3. Deploy with `wrangler deploy`

### Update Frontend
1. Edit files in `frontend/`
2. Test locally at `localhost:8080`
3. Commit and push to trigger auto-deploy

### Change Token Limit
Edit `workers/mistral-worker.js`:
```javascript
const DAILY_TOKEN_LIMIT = 100000; // Change this number
```

### Add New Subreddit Defaults
Edit `frontend/index.html`:
```html
<input type="text" id="subreddit" placeholder="e.g., YourSubreddit">
```

## 🎯 Testing Checklist

- [ ] Search returns results
- [ ] Generate plan works
- [ ] Copy to clipboard works
- [ ] Download PDF works
- [ ] Quota exceeded shows message
- [ ] Mobile responsive
- [ ] CORS configured correctly
- [ ] Error messages display

## 📞 Support Resources

- **Cloudflare Docs**: https://developers.cloudflare.com
- **Mistral AI Docs**: https://docs.mistral.ai
- **Reddit API**: https://www.reddit.com/dev/api
- **Wrangler CLI**: https://developers.cloudflare.com/workers/wrangler

## 🔄 Version Control

```bash
# Commit changes
git add .
git commit -m "Description of changes"

# Push to GitHub (triggers auto-deploy)
git push origin main

# Create a new branch
git checkout -b feature-name

# Merge branch
git checkout main
git merge feature-name
```

## 💡 Pro Tips

1. **Always test locally first** before deploying
2. **Check worker logs** when debugging
3. **Monitor token usage** to avoid surprises
4. **Use git branches** for new features
5. **Keep API keys secure** - never commit them
6. **Update CORS** after changing domains
7. **Test on mobile** devices regularly
8. **Read error messages** carefully

---

**Print this page for quick reference during development!**
