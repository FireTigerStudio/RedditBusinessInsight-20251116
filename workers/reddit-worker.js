/**
 * Cloudflare Worker for Reddit API
 * Fetches high-upvote posts from specified subreddit based on keyword search
 */

// CORS headers configuration
const corsHeaders = {
    'Access-Control-Allow-Origin': '*', // Update this to your Cloudflare Pages domain after deployment
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
};

/**
 * Handle incoming requests
 */
addEventListener('fetch', event => {
    event.respondWith(handleRequest(event.request));
});

/**
 * Main request handler
 * @param {Request} request - Incoming request
 * @returns {Response} Response with posts data or error
 */
async function handleRequest(request) {
    // Handle CORS preflight requests
    if (request.method === 'OPTIONS') {
        return new Response(null, {
            headers: corsHeaders
        });
    }

    // Only accept POST requests
    if (request.method !== 'POST') {
        return jsonResponse(
            { error: 'Method not allowed. Use POST.' },
            { status: 405, headers: corsHeaders }
        );
    }

    try {
        // Parse request body
        const { subreddit, keyword } = await request.json();

        // Validate input
        if (!subreddit || !keyword) {
            return jsonResponse(
                { error: 'Missing required fields: subreddit and keyword' },
                { status: 400, headers: corsHeaders }
            );
        }

        // Sanitize inputs to prevent injection
        const cleanSubreddit = subreddit.replace(/[^a-zA-Z0-9_]/g, '');
        const cleanKeyword = encodeURIComponent(keyword);

        // Fetch posts from Reddit
        const posts = await fetchRedditPosts(cleanSubreddit, cleanKeyword);

        // Return successful response
        return jsonResponse(posts, { headers: corsHeaders });

    } catch (error) {
        console.error('Error in reddit-worker:', error);
        return jsonResponse(
            { error: error.message || 'Internal server error' },
            { status: 500, headers: corsHeaders }
        );
    }
}

/**
 * Fetch posts from Reddit public API
 * @param {string} subreddit - Subreddit name
 * @param {string} keyword - Search keyword
 * @returns {Array} Array of post objects
 */
async function fetchRedditPosts(subreddit, keyword) {
    // Construct Reddit API URL
    const url = `https://www.reddit.com/r/${subreddit}/search.json?q=${keyword}&sort=top&limit=20&restrict_sr=on&t=all`;

    // Make request to Reddit
    const response = await fetch(url, {
        headers: {
            'User-Agent': 'RedditBusinessInsights/1.0'
        }
    });

    if (!response.ok) {
        throw new Error(`Reddit API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    // Check if we got valid data
    if (!data.data || !data.data.children) {
        throw new Error('Invalid response from Reddit API');
    }

    // Extract and filter posts
    const posts = data.data.children
        .map(child => child.data)
        .filter(post => {
            // Filter out removed/deleted posts and posts with low scores
            return post.score > 100 && 
                   !post.removed_by_category && 
                   post.selftext !== '[removed]' &&
                   post.selftext !== '[deleted]';
        })
        .map(post => ({
            title: post.title,
            score: post.score,
            url: `https://www.reddit.com${post.permalink}`,
            selftext: post.selftext || '',
            author: post.author,
            created_utc: post.created_utc,
            num_comments: post.num_comments
        }))
        .sort((a, b) => b.score - a.score); // Sort by score descending

    return posts;
}

/**
 * Helper function to create JSON responses
 * @param {Object} data - Data to send in response
 * @param {Object} options - Response options (status, headers)
 * @returns {Response} JSON response
 */
function jsonResponse(data, options = {}) {
    return new Response(JSON.stringify(data), {
        status: options.status || 200,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    });
}
