# Local Development Guide

This guide helps you run the project locally for development and testing.

## 🛠️ Setup for Local Development

### 1. Create Python Virtual Environment

```bash
# Create virtual environment
python3 -m venv venv

# Activate it
source venv/bin/activate  # On macOS/Linux
# OR
venv\Scripts\activate  # On Windows

# Install Python dependencies (optional, for testing)
pip install -r requirements.txt
```

### 2. Install Node Dependencies

```bash
npm install
```

### 3. Configure for Local Development

Create a file `workers/.dev.vars` for local environment variables:

```bash
cd workers
cat > .dev.vars << EOF
MISTRAL_API_KEY=your_mistral_api_key_here
EOF
```

**Important**: Replace `your_mistral_api_key_here` with your actual Mistral AI API key.

### 4. Update Frontend for Local URLs

Edit `frontend/app.js` and uncomment the local development config:

```javascript
// For local development, use these:
const CONFIG = {
    REDDIT_WORKER_URL: 'http://localhost:8787',
    MISTRAL_WORKER_URL: 'http://localhost:8788'
};
```

Comment out the production URLs:

```javascript
// const CONFIG = {
//     REDDIT_WORKER_URL: 'https://reddit-worker.YOUR_SUBDOMAIN.workers.dev',
//     MISTRAL_WORKER_URL: 'https://mistral-worker.YOUR_SUBDOMAIN.workers.dev'
// };
```

## 🚀 Running Locally

You'll need **3 terminal windows/tabs**:

### Terminal 1: Reddit Worker

```bash
cd workers
wrangler dev --config wrangler-reddit.toml
```

This starts the Reddit worker at `http://localhost:8787`

### Terminal 2: Mistral Worker

```bash
cd workers
wrangler dev --config wrangler-mistral.toml --port 8788
```

This starts the Mistral worker at `http://localhost:8788`

**Note**: For local development, the KV namespace might not work perfectly. You can temporarily modify `mistral-worker.js` to skip token checking:

```javascript
// Comment out token checking for local dev
// const currentUsage = await TOKEN_STORAGE.get(todayKey);
// const tokensUsedToday = currentUsage ? parseInt(currentUsage) : 0;
const tokensUsedToday = 0; // Always 0 for local dev
```

### Terminal 3: Frontend Server

```bash
cd frontend
python3 -m http.server 8080
```

Or use any other static file server:

```bash
# Using Node.js http-server
npx http-server -p 8080

# Using PHP
php -S localhost:8080
```

## 🌐 Access the Application

Open your browser and go to:
```
http://localhost:8080
```

## 🧪 Testing

### Test Reddit Worker Directly

```bash
curl -X POST http://localhost:8787 \
  -H "Content-Type: application/json" \
  -d '{"subreddit": "Entrepreneur", "keyword": "pain point"}'
```

### Test Mistral Worker Directly

```bash
curl -X POST http://localhost:8788 \
  -H "Content-Type: application/json" \
  -d '{"postContent": "Test post about a business problem"}'
```

## 📝 Development Workflow

1. **Make changes** to your code
2. **Workers auto-reload** when you save files
3. **Refresh browser** to see frontend changes
4. **Check terminal** for any errors

## 🔧 Useful Commands

### View Worker Logs

Logs appear automatically in the terminal where you ran `wrangler dev`

### Clear KV Storage (if testing locally with KV)

```bash
wrangler kv:key delete "token_count_2024-01-15" --namespace-id=YOUR_KV_NAMESPACE_ID
```

### Check Environment Variables

```bash
# List secrets (won't show values)
wrangler secret list --config workers/wrangler-mistral.toml
```

## 🐛 Debugging Tips

### Enable Verbose Logging

Add console.log statements in your worker code:

```javascript
console.log('Received request:', await request.json());
```

### Check CORS Issues

If you see CORS errors:
1. Make sure both workers are running
2. Check the CORS headers in worker files
3. Verify the frontend is using `http://localhost:8787` and `http://localhost:8788`

### Mistral API Issues

Test your API key directly:

```bash
curl https://api.mistral.ai/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY"
```

## 📦 Before Deploying

1. **Revert frontend config** to production URLs
2. **Remove any debug code** from workers
3. **Test thoroughly** in local environment
4. **Commit your changes**:
   ```bash
   git add .
   git commit -m "Your commit message"
   ```

## 🔄 Switching Between Local and Production

### For Local Development

In `frontend/app.js`:
```javascript
const CONFIG = {
    REDDIT_WORKER_URL: 'http://localhost:8787',
    MISTRAL_WORKER_URL: 'http://localhost:8788'
};
```

### For Production

In `frontend/app.js`:
```javascript
const CONFIG = {
    REDDIT_WORKER_URL: 'https://reddit-worker.YOUR_SUBDOMAIN.workers.dev',
    MISTRAL_WORKER_URL: 'https://mistral-worker.YOUR_SUBDOMAIN.workers.dev'
};
```

## 💡 Pro Tips

1. **Use browser DevTools**: Open Network tab to see API requests
2. **Watch for errors**: Check both browser console and terminal logs
3. **Hot reload**: Most changes auto-reload, but sometimes you need to restart workers
4. **Test edge cases**: Try empty inputs, special characters, etc.
5. **Monitor token usage**: Keep an eye on Mistral API calls during development

## 🎯 Development Checklist

- [ ] Virtual environment activated
- [ ] Node dependencies installed
- [ ] `.dev.vars` file created with API key
- [ ] Frontend configured for localhost
- [ ] Reddit worker running on port 8787
- [ ] Mistral worker running on port 8788
- [ ] Frontend server running on port 8080
- [ ] Browser opened to localhost:8080
- [ ] DevTools console open for debugging

---

**Happy coding! 🚀**
