# 📋 Deployment Checklist

Use this checklist to ensure a smooth deployment. Check off each item as you complete it.

## Pre-Deployment Setup

### Environment Setup
- [ ] Python 3 installed and working
- [ ] Node.js installed (v18 or higher)
- [ ] Git installed and configured
- [ ] Code editor ready (VS Code, etc.)

### Accounts & Keys
- [ ] Cloudflare account created
- [ ] Mistral AI account created
- [ ] Mistral AI API key obtained
- [ ] GitHub account ready (for Pages deployment)

### Project Setup
- [ ] Ran `./setup.sh` successfully
- [ ] Virtual environment created
- [ ] Dependencies installed
- [ ] Git repository initialized

## Local Development Testing

### Configuration
- [ ] Created `workers/.dev.vars` file
- [ ] Added Mistral API key to `.dev.vars`
- [ ] Updated `frontend/app.js` with localhost URLs

### Testing
- [ ] Reddit worker runs on localhost:8787
- [ ] Mistral worker runs on localhost:8788
- [ ] Frontend serves on localhost:8080
- [ ] Can search for Reddit posts
- [ ] Can generate execution plans
- [ ] Copy to clipboard works
- [ ] Download PDF works
- [ ] Error messages display correctly
- [ ] Mobile view looks good

## Cloudflare Workers Deployment

### Wrangler Setup
- [ ] Wrangler CLI installed globally
- [ ] Logged in with `wrangler login`
- [ ] Cloudflare account connected

### KV Namespace
- [ ] Created TOKEN_STORAGE namespace
- [ ] Copied namespace ID
- [ ] Updated `workers/wrangler-mistral.toml` with ID
- [ ] Verified ID is correct (no typos)

### Secrets Configuration
- [ ] Set MISTRAL_API_KEY with `wrangler secret put`
- [ ] Verified secret is set with `wrangler secret list`

### Reddit Worker
- [ ] Deployed with `npm run deploy:reddit`
- [ ] Copied deployed URL
- [ ] Tested worker with curl or Postman
- [ ] No errors in deployment

### Mistral Worker
- [ ] Deployed with `npm run deploy:mistral`
- [ ] Copied deployed URL
- [ ] Tested worker with curl or Postman
- [ ] No errors in deployment
- [ ] KV binding working

## Frontend Deployment

### Configuration Update
- [ ] Updated `frontend/app.js` with production worker URLs
- [ ] Removed localhost URLs
- [ ] Verified URLs are correct (https://)
- [ ] Saved changes

### Git Repository
- [ ] Created GitHub repository
- [ ] Added remote origin
- [ ] Committed all changes
- [ ] Pushed to main branch

### Cloudflare Pages
- [ ] Connected GitHub repo to Pages
- [ ] Set build output directory to `frontend`
- [ ] Deployment successful
- [ ] Copied Pages URL
- [ ] Site is accessible

## CORS Configuration

### Update Workers
- [ ] Updated `workers/reddit-worker.js` CORS with Pages URL
- [ ] Updated `workers/mistral-worker.js` CORS with Pages URL
- [ ] Saved both files
- [ ] Redeployed both workers with `npm run deploy:all`

## Final Testing

### Functionality Tests
- [ ] Opened production Pages URL
- [ ] Search functionality works
- [ ] Posts display correctly
- [ ] Generate plan works
- [ ] Plan renders in Markdown
- [ ] Copy to clipboard works
- [ ] Download PDF works
- [ ] Error handling works

### Edge Cases
- [ ] Invalid subreddit shows error
- [ ] Empty inputs show validation
- [ ] Network errors handled gracefully
- [ ] Quota exceeded message works (optional test)

### Cross-Browser Testing
- [ ] Tested in Chrome
- [ ] Tested in Safari
- [ ] Tested in Firefox
- [ ] Tested in Edge (if available)

### Mobile Testing
- [ ] Tested on iPhone/iOS
- [ ] Tested on Android
- [ ] Responsive design works
- [ ] Touch interactions work

### Performance
- [ ] Page loads quickly
- [ ] Search is responsive
- [ ] Plan generation completes in reasonable time
- [ ] No console errors

## Monitoring Setup

### Cloudflare Dashboard
- [ ] Bookmarked Workers dashboard
- [ ] Bookmarked Pages dashboard
- [ ] Bookmarked KV dashboard
- [ ] Know how to view logs

### Wrangler Commands
- [ ] Tested `wrangler tail` for Reddit worker
- [ ] Tested `wrangler tail` for Mistral worker
- [ ] Know how to check KV values
- [ ] Know how to update secrets

## Documentation

### Project Docs
- [ ] README.md reviewed
- [ ] DEPLOYMENT_GUIDE.md reviewed
- [ ] QUICK_REFERENCE.md bookmarked
- [ ] Know where to find help

### URLs Documented
- [ ] Pages URL saved
- [ ] Reddit worker URL saved
- [ ] Mistral worker URL saved
- [ ] KV namespace ID saved

## Security Review

### API Keys
- [ ] Mistral API key not in git
- [ ] `.dev.vars` in `.gitignore`
- [ ] No secrets in frontend code
- [ ] Environment variables secure

### CORS
- [ ] CORS only allows your domain
- [ ] No wildcard (*) in production
- [ ] Both workers configured

### Rate Limiting
- [ ] Token limit set appropriately
- [ ] Quota exceeded handling works
- [ ] Reset time is correct (UTC 00:00)

## Post-Deployment

### Sharing
- [ ] Shared URL with team/friends
- [ ] Collected initial feedback
- [ ] Noted any issues

### Monitoring
- [ ] Checked worker logs
- [ ] Verified token usage
- [ ] No errors in production

### Backup
- [ ] Code pushed to GitHub
- [ ] Worker URLs documented
- [ ] Configuration backed up

## Optional Enhancements

### Custom Domain
- [ ] Added custom domain to Pages
- [ ] Updated CORS with custom domain
- [ ] SSL certificate active

### Analytics
- [ ] Added Cloudflare Web Analytics
- [ ] Tracking page views
- [ ] Monitoring performance

### Optimization
- [ ] Reviewed token usage patterns
- [ ] Adjusted limits if needed
- [ ] Optimized prompts for efficiency

## Troubleshooting Checklist

If something doesn't work:

- [ ] Check browser console for errors
- [ ] Check worker logs with `wrangler tail`
- [ ] Verify all URLs are correct
- [ ] Confirm CORS is configured
- [ ] Test workers individually
- [ ] Check KV namespace binding
- [ ] Verify API key is set
- [ ] Review deployment logs
- [ ] Clear browser cache
- [ ] Try incognito/private mode

## Success Criteria

Your deployment is successful when:

- [ ] ✅ Users can search Reddit posts
- [ ] ✅ Users can generate execution plans
- [ ] ✅ Plans can be copied and downloaded
- [ ] ✅ Quota limiting works correctly
- [ ] ✅ Error messages are user-friendly
- [ ] ✅ Site works on mobile devices
- [ ] ✅ No console errors
- [ ] ✅ Performance is acceptable

## 🎉 Deployment Complete!

Once all items are checked, your MVP is live and ready for users!

### Next Steps:
1. Monitor usage for the first few days
2. Collect user feedback
3. Plan future enhancements
4. Iterate and improve

---

**Congratulations on your successful deployment! 🚀**

Date Deployed: _______________  
Deployed By: _______________  
Production URL: _______________
