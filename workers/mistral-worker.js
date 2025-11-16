/**
 * Cloudflare Worker for Mistral AI API
 * Generates business execution plans with daily token limit (100,000 tokens)
 * Requires KV namespace binding: TOKEN_STORAGE
 * Requires environment variable: MISTRAL_API_KEY
 */

// CORS headers configuration
const corsHeaders = {
    'Access-Control-Allow-Origin': '*', // Update this to your Cloudflare Pages domain after deployment
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
};

// Token limit per day (UTC timezone)
const DAILY_TOKEN_LIMIT = 100000;

/**
 * Handle incoming requests
 */
addEventListener('fetch', event => {
    event.respondWith(handleRequest(event.request));
});

/**
 * Main request handler
 * @param {Request} request - Incoming request
 * @returns {Response} Response with execution plan or error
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
        const { postContent } = await request.json();

        // Validate input
        if (!postContent) {
            return jsonResponse(
                { error: 'Missing required field: postContent' },
                { status: 400, headers: corsHeaders }
            );
        }

        // Check daily token limit
        const todayKey = getTodayKey();
        const currentUsage = await TOKEN_STORAGE.get(todayKey);
        const tokensUsedToday = currentUsage ? parseInt(currentUsage) : 0;

        if (tokensUsedToday >= DAILY_TOKEN_LIMIT) {
            return jsonResponse(
                { 
                    error: 'quota_exceeded',
                    message: 'Daily AI quota has been reached. Please come back after UTC 00:00.'
                },
                { status: 429, headers: corsHeaders }
            );
        }

        // Generate execution plan with Mistral AI
        const result = await generateExecutionPlan(postContent);

        // Update token usage in KV
        const newTotal = tokensUsedToday + result.tokensUsed;
        await TOKEN_STORAGE.put(todayKey, newTotal.toString(), {
            expirationTtl: 86400 * 2 // Keep for 2 days to be safe
        });

        // Return the plan
        return jsonResponse(
            { 
                plan: result.plan,
                tokensUsed: result.tokensUsed,
                remainingTokens: DAILY_TOKEN_LIMIT - newTotal
            },
            { headers: corsHeaders }
        );

    } catch (error) {
        console.error('Error in mistral-worker:', error);
        return jsonResponse(
            { error: error.message || 'Internal server error' },
            { status: 500, headers: corsHeaders }
        );
    }
}

/**
 * Generate execution plan using Mistral AI
 * @param {string} postContent - Reddit post content
 * @returns {Object} Object with plan and tokensUsed
 */
async function generateExecutionPlan(postContent) {
    // Check if API key is configured
    if (!MISTRAL_API_KEY) {
        throw new Error('MISTRAL_API_KEY not configured');
    }

    // Construct the prompt
    const prompt = `Based on the following Reddit post about a business pain point, generate a comprehensive business execution plan.

Reddit Post:
${postContent}

Please provide a detailed execution plan in Markdown format with the following sections:

# Pain Point Description
Clearly describe the core problem or pain point identified in the post. Be specific about what users are struggling with.

# Target Audience
Define who experiences this pain point. Include demographics, professional roles, and key characteristics.

# Three Validation Experiments
Provide three specific, actionable experiments to validate if this pain point is worth solving:
1. **Experiment 1**: [Name] - [Description and expected outcome]
2. **Experiment 2**: [Name] - [Description and expected outcome]
3. **Experiment 3**: [Name] - [Description and expected outcome]

# Ten-Step Execution Checklist
Provide a detailed 10-step action plan to build a solution:
1. **[Step name]**: [Detailed description]
2. **[Step name]**: [Detailed description]
3. **[Step name]**: [Detailed description]
4. **[Step name]**: [Detailed description]
5. **[Step name]**: [Detailed description]
6. **[Step name]**: [Detailed description]
7. **[Step name]**: [Detailed description]
8. **[Step name]**: [Detailed description]
9. **[Step name]**: [Detailed description]
10. **[Step name]**: [Detailed description]

# Key Success Metrics
List 3-5 metrics to track progress and validate success.

# Potential Challenges
Identify 3-5 potential obstacles and how to overcome them.

Please be specific, actionable, and practical in your recommendations.`;

    // Call Mistral AI API
    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${MISTRAL_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'mistral-small-latest',
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.7,
            max_tokens: 2000
        })
    });

    if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Mistral API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();

    // Extract the generated plan
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error('Invalid response from Mistral AI');
    }

    const plan = data.choices[0].message.content;
    const tokensUsed = data.usage?.total_tokens || 0;

    return {
        plan,
        tokensUsed
    };
}

/**
 * Get today's key for KV storage (format: token_count_YYYY-MM-DD)
 * @returns {string} Today's key in UTC timezone
 */
function getTodayKey() {
    const now = new Date();
    const year = now.getUTCFullYear();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const day = String(now.getUTCDate()).padStart(2, '0');
    return `token_count_${year}-${month}-${day}`;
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
