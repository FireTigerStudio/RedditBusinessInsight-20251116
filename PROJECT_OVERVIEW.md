# Project Overview: Reddit Business Insights MVP

## 🎯 Project Goal

Create a minimal viable product (MVP) that helps entrepreneurs and business developers:
1. Discover high-upvote pain point posts from Reddit
2. Generate actionable business execution plans using AI
3. Export plans for further development

## 🏗️ Architecture

### Frontend (Cloudflare Pages)
- **Technology**: Pure HTML/CSS/JavaScript (no frameworks)
- **Styling**: Tailwind CSS (CDN) - Apple-inspired clean design
- **Libraries**: 
  - Marked.js for Markdown rendering
  - jsPDF for PDF generation
- **Hosting**: Cloudflare Pages (static site)

### Backend (Cloudflare Workers)

#### Worker 1: Reddit API Handler
- **File**: `workers/reddit-worker.js`
- **Purpose**: Fetch posts from Reddit public API
- **Input**: `{subreddit, keyword}`
- **Output**: Array of high-upvote posts (>100 upvotes)
- **Features**:
  - No authentication required (public API)
  - Filters removed/deleted posts
  - Sorts by upvote score

#### Worker 2: Mistral AI Handler
- **File**: `workers/mistral-worker.js`
- **Purpose**: Generate business execution plans
- **Input**: `{postContent}`
- **Output**: Markdown-formatted execution plan
- **Features**:
  - Token usage tracking (100k daily limit)
  - Automatic reset at UTC 00:00
  - Quota exceeded handling
  - Secure API key storage

### Data Storage (Cloudflare KV)
- **Purpose**: Track daily token usage
- **Key Format**: `token_count_YYYY-MM-DD`
- **TTL**: 2 days
- **Reset**: Automatic at UTC midnight

## 📊 User Flow

```
1. User enters subreddit + keyword
   ↓
2. Frontend calls Reddit Worker
   ↓
3. Reddit Worker fetches posts from Reddit API
   ↓
4. Frontend displays high-upvote posts
   ↓
5. User clicks "Generate Plan" on a post
   ↓
6. Frontend calls Mistral Worker
   ↓
7. Mistral Worker checks token quota
   ↓
8. If quota OK: Call Mistral AI API
   ↓
9. Generate execution plan
   ↓
10. Update token count in KV
   ↓
11. Return plan to frontend
   ↓
12. Frontend renders Markdown
   ↓
13. User can copy or download as PDF
```

## 🔐 Security Model

### API Keys
- **Mistral API Key**: Stored in Cloudflare Workers environment (secret)
- **Reddit API**: No key needed (public API)

### CORS
- Workers configured to only accept requests from your domain
- Prevents unauthorized access

### Rate Limiting
- Token-based limiting (100k tokens/day)
- Per-day reset (UTC timezone)
- Graceful error messages

## 💰 Cost Estimate

### Cloudflare (Free Tier)
- **Pages**: Free for unlimited static sites
- **Workers**: 100,000 requests/day free
- **KV**: 100,000 reads/day free, 1,000 writes/day free

### Mistral AI
- **Model**: mistral-small-latest
- **Cost**: ~$0.002 per 1k tokens
- **Daily Limit**: 100k tokens = ~$0.20/day max
- **Monthly**: ~$6/month (if fully utilized daily)

### Total
- **Development**: $0 (free tiers)
- **Production**: $0-10/month depending on usage

## 📈 Scalability

### Current Limits
- **Reddit API**: ~60 requests/minute (public API)
- **Mistral AI**: 100k tokens/day (configurable)
- **Cloudflare Workers**: 100k requests/day (free tier)

### Scaling Options
1. **Increase token limit**: Modify `DAILY_TOKEN_LIMIT` constant
2. **Add user authentication**: Track per-user quotas
3. **Upgrade Cloudflare**: Paid plan for more requests
4. **Cache results**: Store generated plans to reduce API calls

## 🎨 Design Philosophy

### Apple-Inspired UI
- **Colors**: White background, blue accents (#2563eb)
- **Typography**: System fonts (-apple-system, SF Pro)
- **Spacing**: Generous whitespace
- **Animations**: Subtle, smooth transitions
- **Responsiveness**: Mobile-first design

### UX Principles
1. **Simplicity**: Minimal steps to get results
2. **Clarity**: Clear labels and error messages
3. **Feedback**: Loading states, success messages
4. **Accessibility**: Semantic HTML, keyboard navigation

## 🧪 Testing Strategy

### Manual Testing
- [ ] Search with valid subreddit/keyword
- [ ] Search with invalid inputs
- [ ] Generate plan for different posts
- [ ] Test quota exceeded scenario
- [ ] Copy to clipboard
- [ ] Download PDF
- [ ] Mobile responsiveness
- [ ] Different browsers

### Edge Cases
- [ ] Empty subreddit/keyword
- [ ] Non-existent subreddit
- [ ] No high-upvote posts found
- [ ] Very long post content
- [ ] Special characters in inputs
- [ ] Network errors
- [ ] API timeouts

## 📝 Execution Plan Structure

The AI generates plans with these sections:

1. **Pain Point Description**: Clear problem statement
2. **Target Audience**: Who experiences this problem
3. **Three Validation Experiments**: Ways to test the idea
4. **Ten-Step Execution Checklist**: Detailed action plan
5. **Key Success Metrics**: How to measure progress
6. **Potential Challenges**: Obstacles and solutions

## 🔄 Development Workflow

### Local Development
1. Run workers locally with `wrangler dev`
2. Serve frontend with Python HTTP server
3. Test in browser at localhost:8080

### Deployment
1. Deploy workers with `wrangler deploy`
2. Push frontend to GitHub
3. Connect GitHub to Cloudflare Pages
4. Auto-deploy on push to main branch

### Updates
1. Make changes locally
2. Test thoroughly
3. Commit to git
4. Push to GitHub
5. Cloudflare auto-deploys

## 🚀 Future Enhancements (Post-MVP)

### Phase 2
- User authentication (Cloudflare Access)
- Save favorite posts
- Historical plan storage
- Email export

### Phase 3
- Multiple AI models (GPT-4, Claude)
- Advanced filtering (date range, score range)
- Subreddit recommendations
- Trending pain points

### Phase 4
- Analytics dashboard
- Team collaboration
- API for third-party integrations
- Mobile app

## 📚 Documentation Structure

- **README.md**: Main documentation, setup overview
- **DEPLOYMENT_GUIDE.md**: Step-by-step deployment
- **LOCAL_DEV.md**: Local development setup
- **PROJECT_OVERVIEW.md**: This file - architecture and design
- **setup.sh**: Automated setup script

## 🎓 Learning Resources

### Cloudflare Workers
- [Workers Docs](https://developers.cloudflare.com/workers/)
- [KV Storage](https://developers.cloudflare.com/workers/runtime-apis/kv/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)

### Mistral AI
- [API Docs](https://docs.mistral.ai/)
- [Model Pricing](https://mistral.ai/technology/#pricing)

### Reddit API
- [Public API](https://www.reddit.com/dev/api/)
- [JSON Endpoints](https://github.com/reddit-archive/reddit/wiki/JSON)

## 🤝 Contributing Guidelines (Future)

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - Free to use and modify

---

**Version**: 1.0.0 (MVP)  
**Last Updated**: November 2024  
**Status**: Ready for deployment
