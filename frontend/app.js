// Configuration - Production Cloudflare Workers URLs
const CONFIG = {
    REDDIT_WORKER_URL: 'https://reddit-worker.jtiger0825.workers.dev',
    MISTRAL_WORKER_URL: 'https://mistral-worker.jtiger0825.workers.dev'
};

// For local development, uncomment these:
// const CONFIG = {
//     REDDIT_WORKER_URL: 'http://localhost:8787',
//     MISTRAL_WORKER_URL: 'http://localhost:8788'
// };

// DOM Elements
const subredditInput = document.getElementById('subreddit');
const keywordInput = document.getElementById('keyword');
const searchBtn = document.getElementById('searchBtn');
const loadingSearch = document.getElementById('loadingSearch');
const errorMessage = document.getElementById('errorMessage');
const resultsSection = document.getElementById('resultsSection');
const postsList = document.getElementById('postsList');
const planSection = document.getElementById('planSection');
const loadingPlan = document.getElementById('loadingPlan');
const planContent = document.getElementById('planContent');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');

// State
let currentPosts = [];
let currentPlanMarkdown = '';

// Event Listeners
searchBtn.addEventListener('click', handleSearch);
copyBtn.addEventListener('click', handleCopy);
downloadBtn.addEventListener('click', handleDownload);

// Allow Enter key to trigger search
subredditInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});
keywordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

/**
 * Handle search button click
 * Fetches Reddit posts based on subreddit and keyword
 */
async function handleSearch() {
    const subreddit = subredditInput.value.trim();
    const keyword = keywordInput.value.trim();

    // Validation
    if (!subreddit || !keyword) {
        showError('Please enter both subreddit and keyword');
        return;
    }

    // Reset UI
    hideError();
    resultsSection.classList.add('hidden');
    planSection.classList.add('hidden');
    loadingSearch.classList.remove('hidden');
    searchBtn.disabled = true;

    try {
        // Call Reddit Worker
        const response = await fetch(CONFIG.REDDIT_WORKER_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ subreddit, keyword })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch posts');
        }

        // Store posts and display them
        currentPosts = data;
        displayPosts(data);

    } catch (error) {
        console.error('Search error:', error);
        showError(`Error: ${error.message}. Please check your network connection and try again.`);
    } finally {
        loadingSearch.classList.add('hidden');
        searchBtn.disabled = false;
    }
}

/**
 * Display Reddit posts in the UI
 * @param {Array} posts - Array of post objects
 */
function displayPosts(posts) {
    postsList.innerHTML = '';

    if (posts.length === 0) {
        postsList.innerHTML = `
            <div class="text-center py-12 bg-gray-50 rounded-lg">
                <p class="text-gray-600">No high-upvote posts found. Try different keywords.</p>
            </div>
        `;
        resultsSection.classList.remove('hidden');
        return;
    }

    posts.forEach((post, index) => {
        const postCard = document.createElement('div');
        postCard.className = 'post-card bg-white border border-gray-200 rounded-xl p-6 shadow-sm fade-in';
        
        postCard.innerHTML = `
            <div class="flex justify-between items-start gap-4">
                <div class="flex-1">
                    <h3 class="text-lg font-semibold text-gray-900 mb-2">
                        ${escapeHtml(post.title)}
                    </h3>
                    <div class="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <span class="flex items-center gap-1">
                            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                            </svg>
                            ${post.score.toLocaleString()} upvotes
                        </span>
                        <a href="${escapeHtml(post.url)}" target="_blank" rel="noopener noreferrer" 
                           class="text-blue-600 hover:text-blue-700 hover:underline">
                            View on Reddit →
                        </a>
                    </div>
                    ${post.selftext ? `
                        <p class="text-gray-700 text-sm line-clamp-3">
                            ${escapeHtml(post.selftext.substring(0, 200))}${post.selftext.length > 200 ? '...' : ''}
                        </p>
                    ` : ''}
                </div>
                <button 
                    onclick="generatePlan(${index})"
                    class="flex-shrink-0 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 whitespace-nowrap"
                >
                    Generate Plan
                </button>
            </div>
        `;

        postsList.appendChild(postCard);
    });

    resultsSection.classList.remove('hidden');
}

/**
 * Generate execution plan for a specific post
 * @param {number} postIndex - Index of the post in currentPosts array
 */
async function generatePlan(postIndex) {
    const post = currentPosts[postIndex];
    
    // Prepare post content
    const postContent = `Title: ${post.title}\n\nContent: ${post.selftext || 'No content available'}\n\nUpvotes: ${post.score}`;

    // Show loading state
    planSection.classList.remove('hidden');
    loadingPlan.classList.remove('hidden');
    planContent.classList.add('hidden');
    hideError();

    // Scroll to plan section
    planSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
        // Call Mistral Worker
        const response = await fetch(CONFIG.MISTRAL_WORKER_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ postContent })
        });

        const data = await response.json();

        if (!response.ok) {
            // Check for quota exceeded error
            if (data.error === 'quota_exceeded') {
                showError(
                    'Daily AI quota has been reached. Please come back after UTC 00:00. Thank you!',
                    'quota-message'
                );
                planSection.classList.add('hidden');
                return;
            }
            throw new Error(data.error || 'Failed to generate plan');
        }

        // Store and display the plan
        currentPlanMarkdown = data.plan;
        displayPlan(data.plan);

    } catch (error) {
        console.error('Plan generation error:', error);
        showError(`Error generating plan: ${error.message}. Please try again.`);
        planSection.classList.add('hidden');
    } finally {
        loadingPlan.classList.add('hidden');
    }
}

/**
 * Display the generated execution plan
 * @param {string} markdown - Markdown content of the plan
 */
function displayPlan(markdown) {
    planContent.innerHTML = marked.parse(markdown);
    planContent.classList.remove('hidden');
    planContent.classList.add('fade-in');
}

/**
 * Copy plan content to clipboard
 */
async function handleCopy() {
    try {
        await navigator.clipboard.writeText(currentPlanMarkdown);
        
        // Show success feedback
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        copyBtn.classList.add('bg-green-100', 'text-green-700');
        copyBtn.classList.remove('bg-gray-100', 'text-gray-700');
        
        setTimeout(() => {
            copyBtn.textContent = originalText;
            copyBtn.classList.remove('bg-green-100', 'text-green-700');
            copyBtn.classList.add('bg-gray-100', 'text-gray-700');
        }, 2000);
    } catch (error) {
        console.error('Copy error:', error);
        showError('Failed to copy to clipboard');
    }
}

/**
 * Download plan as PDF
 */
function handleDownload() {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Configure PDF
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        const maxWidth = pageWidth - 2 * margin;
        let yPosition = margin;

        // Add title
        doc.setFontSize(20);
        doc.setFont(undefined, 'bold');
        doc.text('Business Execution Plan', margin, yPosition);
        yPosition += 15;

        // Add content
        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        
        // Split markdown into lines and add to PDF
        const lines = currentPlanMarkdown.split('\n');
        
        for (let line of lines) {
            // Check if we need a new page
            if (yPosition > pageHeight - margin) {
                doc.addPage();
                yPosition = margin;
            }

            // Handle headers
            if (line.startsWith('# ')) {
                doc.setFontSize(16);
                doc.setFont(undefined, 'bold');
                line = line.substring(2);
                yPosition += 5;
            } else if (line.startsWith('## ')) {
                doc.setFontSize(14);
                doc.setFont(undefined, 'bold');
                line = line.substring(3);
                yPosition += 4;
            } else if (line.startsWith('### ')) {
                doc.setFontSize(12);
                doc.setFont(undefined, 'bold');
                line = line.substring(4);
                yPosition += 3;
            } else {
                doc.setFontSize(11);
                doc.setFont(undefined, 'normal');
            }

            // Wrap text and add to PDF
            const wrappedText = doc.splitTextToSize(line, maxWidth);
            doc.text(wrappedText, margin, yPosition);
            yPosition += wrappedText.length * 7;
        }

        // Save PDF
        const timestamp = new Date().toISOString().split('T')[0];
        doc.save(`execution-plan-${timestamp}.pdf`);

        // Show success feedback
        const originalText = downloadBtn.textContent;
        downloadBtn.textContent = 'Downloaded!';
        
        setTimeout(() => {
            downloadBtn.textContent = originalText;
        }, 2000);

    } catch (error) {
        console.error('PDF generation error:', error);
        showError('Failed to generate PDF. Please try copying the content instead.');
    }
}

/**
 * Show error message
 * @param {string} message - Error message to display
 * @param {string} className - Optional custom class name
 */
function showError(message, className = '') {
    errorMessage.querySelector('p').textContent = message;
    errorMessage.className = `mt-6 p-4 rounded-lg ${className || 'bg-red-50 border border-red-200'}`;
    errorMessage.classList.remove('hidden');
}

/**
 * Hide error message
 */
function hideError() {
    errorMessage.classList.add('hidden');
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make generatePlan available globally for onclick handlers
window.generatePlan = generatePlan;
