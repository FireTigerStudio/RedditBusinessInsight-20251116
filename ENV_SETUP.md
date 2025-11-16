# Environment Variables Setup Guide

## 📋 Overview

This project uses environment variables to store sensitive information like API keys. Here's where they are located and how to set them up.

---

## 🔑 Environment Variables Location

### For Local Development

**File**: `workers/.dev.vars` (you need to create this)  
**Purpose**: Store API keys for local development  
**Status**: ⚠️ This file is gitignored for security

### For Production Deployment

**Location**: Cloudflare Workers Dashboard or Wrangler CLI  
**Purpose**: Store API keys securely in Cloudflare  
**Method**: Use `wrangler secret put` command

---

## 🛠️ Setup Instructions

### Step 1: Create Local Environment File

The `.dev.vars` file doesn't exist by default (for security). Create it manually:

```bash
# Navigate to workers directory
cd workers

# Create .dev.vars file
cat > .dev.vars << 'EOF'
# Mistral AI API Key
MISTRAL_API_KEY=your_actual_api_key_here
EOF
```

Or copy the example file:

```bash
cd workers
cp .dev.vars.example .dev.vars
# Then edit .dev.vars and add your actual API key
```

### Step 2: Get Your Mistral AI API Key

1. Go to [console.mistral.ai](https://console.mistral.ai)
2. Sign up or log in
3. Navigate to **API Keys** section
4. Click **Create new key**
5. Copy the API key

### Step 3: Add API Key to .dev.vars

Edit `workers/.dev.vars`:

```bash
# Open in your editor
nano workers/.dev.vars
# or
code workers/.dev.vars
```

Replace `your_actual_api_key_here` with your real API key:

```
MISTRAL_API_KEY=sk-abc123def456...
```

Save the file.

---

## 🚀 Production Environment Variables

For production deployment, you need to set the API key in Cloudflare Workers:

### Method 1: Using Wrangler CLI (Recommended)

```bash
cd workers
wrangler secret put MISTRAL_API_KEY --config wrangler-mistral.toml
```

When prompted, paste your Mistral AI API key.

### Method 2: Using Cloudflare Dashboard

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to **Workers & Pages**
3. Select your **mistral-worker**
4. Go to **Settings** → **Variables**
5. Click **Add variable**
6. Name: `MISTRAL_API_KEY`
7. Value: Your API key
8. Check **Encrypt**
9. Click **Save**

---

## 📝 Environment Variables Reference

### Local Development (.dev.vars)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `MISTRAL_API_KEY` | Yes | Mistral AI API key | `sk-abc123...` |

### Production (Cloudflare Workers Secrets)

| Variable | Worker | Required | Description |
|----------|--------|----------|-------------|
| `MISTRAL_API_KEY` | mistral-worker | Yes | Mistral AI API key |

### Note on Reddit Worker

The Reddit worker **does not need any API keys** because it uses Reddit's public API.

---

## 🔒 Security Best Practices

### ✅ DO:
- ✅ Keep `.dev.vars` in `.gitignore`
- ✅ Use `wrangler secret put` for production
- ✅ Never commit API keys to git
- ✅ Use different keys for dev and production
- ✅ Rotate keys periodically

### ❌ DON'T:
- ❌ Commit `.dev.vars` to git
- ❌ Share API keys in chat/email
- ❌ Hardcode keys in source code
- ❌ Use production keys in development
- ❌ Store keys in frontend code

---

## 🧪 Verify Your Setup

### Check Local Development

```bash
# Make sure .dev.vars exists
ls -la workers/.dev.vars

# Should show the file (if it exists)
```

### Check Production Secrets

```bash
# List secrets (won't show values)
wrangler secret list --config workers/wrangler-mistral.toml

# Should show: MISTRAL_API_KEY
```

---

## 🐛 Troubleshooting

### Error: "MISTRAL_API_KEY not configured"

**Local Development:**
```bash
# Check if .dev.vars exists
cat workers/.dev.vars

# If not, create it:
cd workers
echo "MISTRAL_API_KEY=your_key_here" > .dev.vars
```

**Production:**
```bash
# Set the secret
wrangler secret put MISTRAL_API_KEY --config workers/wrangler-mistral.toml
```

### Error: "Cannot find .dev.vars"

This is normal! The file doesn't exist by default. Create it:

```bash
cd workers
cp .dev.vars.example .dev.vars
# Edit and add your API key
```

### Error: "Invalid API key"

1. Check your API key is correct
2. Make sure there are no extra spaces
3. Verify the key is active in Mistral AI console
4. Try regenerating the key

---

## 📂 File Locations Summary

```
RedditBusinessReport-20251114/
│
├── workers/
│   ├── .dev.vars              ← CREATE THIS (local dev only)
│   ├── .dev.vars.example      ← Template file
│   ├── mistral-worker.js      ← Uses MISTRAL_API_KEY
│   └── reddit-worker.js       ← No API key needed
│
└── .gitignore                 ← Contains .dev.vars (for security)
```

---

## 🔄 Quick Setup Commands

```bash
# 1. Create .dev.vars file
cd workers
cat > .dev.vars << 'EOF'
MISTRAL_API_KEY=your_actual_api_key_here
EOF

# 2. Edit and add your real API key
nano .dev.vars  # or use your preferred editor

# 3. Verify it exists
cat .dev.vars

# 4. For production, set the secret
wrangler secret put MISTRAL_API_KEY --config wrangler-mistral.toml
```

---

## ✅ Checklist

Before running locally:
- [ ] Created `workers/.dev.vars` file
- [ ] Added Mistral API key to `.dev.vars`
- [ ] Verified file is not committed to git
- [ ] Tested local development

Before deploying to production:
- [ ] Got Mistral AI API key
- [ ] Set secret with `wrangler secret put`
- [ ] Verified secret is set with `wrangler secret list`
- [ ] Deployed workers

---

## 📞 Need Help?

- **Can't find API key**: Visit [console.mistral.ai](https://console.mistral.ai)
- **Wrangler errors**: Run `wrangler login` first
- **File not found**: Create `workers/.dev.vars` manually
- **Permission denied**: Check file permissions

---

**Remember**: The `.dev.vars` file is intentionally gitignored to protect your API keys. You need to create it manually on each machine where you develop.
