/**
 * mockData.js — Complete mock dataset for offline/testing mode
 * VantageTube AI
 */

const MockData = {
  /* ── Auth ─────────────────────────────────────────────── */
  auth: {
    user: {
      id: 'usr_mock_001',
      email: 'creator@vantageai.io',
      full_name: 'Alex Creator',
      avatar_url: null,
      plan: 'pro',
      created_at: '2024-01-15T08:00:00Z',
    },
    loginResponse: {
      access_token: 'mock_access_token_12345',
      refresh_token: 'mock_refresh_token_67890',
      user: {
        id: 'usr_mock_001',
        email: 'creator@vantageai.io',
        full_name: 'Alex Creator',
        plan: 'pro',
      },
    },
    registerResponse: {
      access_token: 'mock_access_token_new',
      refresh_token: 'mock_refresh_token_new',
      user: { id: 'usr_mock_002', email: 'new@user.com', full_name: 'New User', plan: 'free' },
    },
  },

  /* ── Channel ──────────────────────────────────────────── */
  channel: {
    channel_id: 'UCmockChannelId12345',
    channel_name: 'TechInsider Pro',
    channel_handle: '@techinsiderpro',
    thumbnail_url: 'https://ui-avatars.com/api/?name=TechInsider+Pro&background=947dff&color=fff&size=128',
    subscriber_count: 284500,
    video_count: 312,
    total_views: 48_320_000,
    watch_time_minutes: 9_240_000,
    avg_ctr: 6.8,
    avg_view_duration: 487,
    subscriber_growth_30d: 12400,
    subscriber_growth_pct: 4.6,
    view_growth_pct: 11.2,
    connected_at: '2024-03-10T12:00:00Z',
    growth_chart: {
      labels: ['Apr 14','Apr 21','Apr 28','May 5','May 12','May 19','May 26','Jun 2','Jun 9','Jun 16','Jun 23','Jun 30','Jul 7','Jul 14'],
      subscribers: [268000,269800,271200,272100,273400,275000,276800,278200,279600,280900,282100,283000,283800,284500],
      views: [3100000,3250000,3180000,3400000,3520000,3380000,3610000,3480000,3700000,3620000,3850000,3780000,3920000,4050000],
    },
  },

  /* ── Videos ───────────────────────────────────────────── */
  videos: {
    videos: [
      {
        youtube_video_id: 'vid_001',
        title: 'I Tested 10 AI Tools So You Don\'t Have To',
        thumbnail_url: 'https://picsum.photos/seed/vid1/320/180',
        published_at: '2024-07-10T14:00:00Z',
        duration_seconds: 847,
        view_count: 142800,
        like_count: 8940,
        comment_count: 612,
        seo_score: 87,
      },
      {
        youtube_video_id: 'vid_002',
        title: 'The REAL Cost of AI in 2024 (Shocking Results)',
        thumbnail_url: 'https://picsum.photos/seed/vid2/320/180',
        published_at: '2024-07-03T10:00:00Z',
        duration_seconds: 1124,
        view_count: 98400,
        like_count: 6210,
        comment_count: 480,
        seo_score: 74,
      },
      {
        youtube_video_id: 'vid_003',
        title: 'ChatGPT vs Gemini vs Claude — Ultimate 2024 Comparison',
        thumbnail_url: 'https://picsum.photos/seed/vid3/320/180',
        published_at: '2024-06-26T12:00:00Z',
        duration_seconds: 1342,
        view_count: 231000,
        like_count: 15800,
        comment_count: 1240,
        seo_score: 92,
      },
      {
        youtube_video_id: 'vid_004',
        title: 'How I Automate My Entire YouTube Channel with AI',
        thumbnail_url: 'https://picsum.photos/seed/vid4/320/180',
        published_at: '2024-06-18T09:00:00Z',
        duration_seconds: 963,
        view_count: 87200,
        like_count: 5120,
        comment_count: 334,
        seo_score: 68,
      },
      {
        youtube_video_id: 'vid_005',
        title: 'Stop Using Midjourney — Try These 5 Free Alternatives',
        thumbnail_url: 'https://picsum.photos/seed/vid5/320/180',
        published_at: '2024-06-11T15:00:00Z',
        duration_seconds: 714,
        view_count: 312000,
        like_count: 21400,
        comment_count: 1890,
        seo_score: 95,
      },
      {
        youtube_video_id: 'vid_006',
        title: 'Gemini Ultra Is Actually Insane — Full Breakdown',
        thumbnail_url: 'https://picsum.photos/seed/vid6/320/180',
        published_at: '2024-06-04T11:00:00Z',
        duration_seconds: 1089,
        view_count: 175300,
        like_count: 11200,
        comment_count: 820,
        seo_score: 81,
      },
      {
        youtube_video_id: 'vid_007',
        title: 'The AI Workflow That Saves Me 20 Hours Per Week',
        thumbnail_url: 'https://picsum.photos/seed/vid7/320/180',
        published_at: '2024-05-28T13:00:00Z',
        duration_seconds: 1210,
        view_count: 64800,
        like_count: 4100,
        comment_count: 290,
        seo_score: 72,
      },
      {
        youtube_video_id: 'vid_008',
        title: 'Why 90% of AI Startups Will Fail in 2025',
        thumbnail_url: 'https://picsum.photos/seed/vid8/320/180',
        published_at: '2024-05-21T08:00:00Z',
        duration_seconds: 891,
        view_count: 420000,
        like_count: 28900,
        comment_count: 3100,
        seo_score: 89,
      },
    ],
    total: 312,
    page: 1,
    per_page: 8,
  },

  /* ── Video Analytics ──────────────────────────────────── */
  analytics: {
    video_id: 'vid_001',
    period: 'last_28_days',
    views: 142800,
    watch_time_minutes: 68400,
    avg_view_duration: 487,
    ctr: 7.2,
    impressions: 1_980_000,
    likes: 8940,
    comments: 612,
    shares: 1240,
    retention_rate: 58.4,
    revenue_usd: 412.80,
    performance_score: 87,
    insights: [
      { type: 'positive', icon: '🚀', text: 'CTR is 26% above your channel average — great thumbnail!' },
      { type: 'positive', icon: '📈', text: 'Average view duration is above the 8-minute mark.' },
      { type: 'warning',  icon: '⚠️', text: 'Retention drops sharply at the 3:20 mark — consider trimming.' },
      { type: 'info',     icon: '💡', text: 'This video drives 18% of your channel\'s monthly subscribers.' },
    ],
    views_chart: {
      labels: Array.from({ length: 28 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (27 - i));
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }),
      data: [4200,3800,4600,5100,4800,3900,4100,5800,6200,5400,4900,5200,6800,7100,6400,5800,6100,7400,8200,7600,7100,6900,5800,6200,7800,8400,7200,6900],
    },
    traffic_sources: [
      { source: 'YouTube Search',    views: 68544,  pct: 48 },
      { source: 'Suggested Videos',  views: 42840,  pct: 30 },
      { source: 'External',          views: 14280,  pct: 10 },
      { source: 'Browse Features',   views: 11424,  pct: 8  },
      { source: 'Direct / Other',    views: 5712,   pct: 4  },
    ],
    devices: [
      { device: 'Mobile',  pct: 62 },
      { device: 'Desktop', pct: 28 },
      { device: 'Tablet',  pct: 6  },
      { device: 'TV',      pct: 4  },
    ],
    top_countries: [
      { country: '🇺🇸 United States', pct: 38 },
      { country: '🇮🇳 India',         pct: 22 },
      { country: '🇬🇧 United Kingdom',pct: 9  },
      { country: '🇨🇦 Canada',        pct: 7  },
      { country: '🇦🇺 Australia',     pct: 5  },
    ],
  },

  /* ── AI Generations ───────────────────────────────────── */
  ai: {
    titles: {
      titles: [
        { title: 'I Tested 10 AI Tools for 30 Days — Here\'s What Actually Works', score: 94, reason: 'Strong curiosity gap + specific timeframe + clear value' },
        { title: 'The Honest AI Tool Review Nobody Wants to Make', score: 89, reason: 'Provocative framing drives clicks' },
        { title: '10 AI Tools That Will Replace Your Entire Workflow (2024)', score: 86, reason: 'List format + FOMO trigger + year for freshness' },
        { title: 'Stop Wasting Money on AI — Use These Free Tools Instead', score: 91, reason: 'Pain point + solution pattern = high CTR' },
        { title: 'AI Tools Tier List: S-Rank to F-Rank (Brutally Honest)', score: 83, reason: 'Tier list format is viral in tech niche' },
      ],
      tokens_used: 420,
    },
    description: {
      description: `In this video, I spent 30 days testing 10 of the most popular AI tools on the market so you don't have to waste your money. From ChatGPT and Claude to Midjourney and Runway, I put every tool through real-world creator workflows and ranked them on value, performance, and ease of use.

🔥 What you'll learn:
• Which AI tools are actually worth paying for in 2024
• The hidden free alternatives most creators overlook
• My complete AI workflow stack that saves 20+ hours per week
• Honest pros and cons of each tool

⏰ Timestamps:
00:00 - Introduction
02:15 - ChatGPT (Still the King?)
08:30 - Gemini Ultra Breakdown
14:20 - Claude vs ChatGPT
20:00 - Top Free AI Alternatives
28:40 - My Recommended Stack

If you're a content creator, marketer, or entrepreneur looking to leverage AI tools in 2024, this video is your complete guide.

🔔 Subscribe for weekly AI tool reviews and creator tips!

#AITools #ContentCreator #ChatGPT #GeminiAI #ProductivityHacks #YouTubeGrowth #AIReview2024`,
      word_count: 168,
      tokens_used: 380,
    },
    tags: {
      tags: ['AI tools 2024','best AI tools','ChatGPT review','Gemini AI','Claude AI','AI for content creators','AI workflow','free AI tools','AI productivity','YouTube AI tools','artificial intelligence review','AI tool comparison','creator tools 2024','AI software','content creation AI'],
      tokens_used: 120,
    },
    thumbnail: {
      prompt: 'Ultra-HD YouTube thumbnail. Left side: shocked face of a young male tech YouTuber with open mouth, wearing a dark hoodie, pointing right. Right side: bold text "10 AI TOOLS" in white with purple glow, subtitle "I TESTED SO YOU DON\'T HAVE TO" in yellow. Dark gradient background (#0f0d17 to #1c1a26) with glowing purple and cyan tech elements, circuit patterns. Logo icons of ChatGPT, Gemini, Claude arranged in a grid. Cinematic lighting, professional quality, 1280x720.',
      image_url: 'https://picsum.photos/seed/thumb1/1280/720',
      style: 'tech',
      tokens_used: 90,
    },
    history: {
      items: [
        { id: 'gen_001', type: 'title', content: 'I Tested 10 AI Tools for 30 Days', created_at: '2024-07-10T14:30:00Z', tokens_used: 420 },
        { id: 'gen_002', type: 'description', content: 'In this video, I spent 30 days...', created_at: '2024-07-10T14:35:00Z', tokens_used: 380 },
        { id: 'gen_003', type: 'tags', content: 'AI tools 2024, best AI tools...', created_at: '2024-07-10T14:38:00Z', tokens_used: 120 },
        { id: 'gen_004', type: 'thumbnail', content: 'Ultra-HD YouTube thumbnail...', created_at: '2024-07-09T10:00:00Z', tokens_used: 90 },
        { id: 'gen_005', type: 'title', content: 'The REAL Cost of AI in 2024', created_at: '2024-07-08T16:00:00Z', tokens_used: 380 },
      ],
      total: 24,
      page: 1,
    },
  },

  /* ── Trending Topics ──────────────────────────────────── */
  trending: {
    niche: 'tech',
    topics: [
      { id: 'tr_001', title: 'Claude 3.5 Sonnet vs GPT-4o — Which Is Actually Better?', viral_score: 96, search_volume: 'High', competition: 'Medium', keywords: ['Claude 3.5','GPT-4o comparison','best AI 2024','Claude vs ChatGPT'] },
      { id: 'tr_002', title: 'I Built a Full App Using Only AI in 24 Hours', viral_score: 94, search_volume: 'High', competition: 'Low', keywords: ['vibe coding','AI app builder','no-code AI','cursor AI'] },
      { id: 'tr_003', title: 'Google Gemini 2.0 Features Nobody Is Talking About', viral_score: 91, search_volume: 'High', competition: 'Low', keywords: ['Gemini 2.0','Google AI 2024','Gemini features','Gemini update'] },
      { id: 'tr_004', title: 'The AI Image Generator That\'s Better Than Midjourney (Free)', viral_score: 89, search_volume: 'High', competition: 'Medium', keywords: ['free AI image generator','Midjourney alternative','FLUX AI','Ideogram'] },
      { id: 'tr_005', title: 'How AI Is Replacing Software Engineers in 2025', viral_score: 87, search_volume: 'Medium', competition: 'Low', keywords: ['AI replacing jobs','AI software engineer','future of coding','GitHub Copilot'] },
      { id: 'tr_006', title: 'Sora Video AI — Is Hollywood Dead?', viral_score: 85, search_volume: 'High', competition: 'High', keywords: ['Sora AI','OpenAI video','AI video generator','Sora vs Runway'] },
      { id: 'tr_007', title: '5 AI Automation Tools That Run My Business on Autopilot', viral_score: 82, search_volume: 'Medium', competition: 'Low', keywords: ['AI automation','n8n tutorial','Make.com AI','Zapier AI','business automation'] },
      { id: 'tr_008', title: 'The Dark Side of AI Nobody Talks About', viral_score: 88, search_volume: 'Medium', competition: 'Low', keywords: ['AI dangers','AI ethics','AI risks 2024','artificial intelligence problems'] },
      { id: 'tr_009', title: 'I Used AI to Grow My YouTube Channel to 100K', viral_score: 90, search_volume: 'High', competition: 'Medium', keywords: ['AI YouTube growth','YouTube automation','VantageTube AI','YouTube SEO 2024'] },
    ],
  },

  /* ── Profile ──────────────────────────────────────────── */
  profile: {
    user: {
      id: 'usr_mock_001',
      email: 'creator@vantageai.io',
      full_name: 'Alex Creator',
      avatar_url: null,
      plan: 'pro',
      created_at: '2024-01-15T08:00:00Z',
    },
    channel: {
      channel_name: 'TechInsider Pro',
      channel_handle: '@techinsiderpro',
      subscriber_count: 284500,
      connected_at: '2024-03-10T12:00:00Z',
    },
    usage: {
      requests_today: 18,
      requests_limit: 50,
      tokens_used_today: 12400,
      tokens_limit: 50000,
      generations_total: 284,
      plan_resets_at: new Date(Date.now() + 86400000 * 12).toISOString(),
    },
  },

  /* ── Settings ─────────────────────────────────────────── */
  settings: {
    theme: 'dark',
    email_notifications: true,
    weekly_digest: true,
    generation_alerts: false,
    language: 'en',
  },

  /* ── Dashboard Insights ───────────────────────────────── */
  insights: [
    { type: 'primary', icon: '🚀', title: 'Upload Momentum', text: 'Your last 3 videos averaged 195K views. Maintain 2x/week cadence to hit 500K subs by Q4.' },
    { type: 'accent',  icon: '🎯', title: 'SEO Opportunity', text: '"AI tools free 2024" has 890K monthly searches with Low competition. Perfect for your niche.' },
    { type: 'warning', icon: '📉', title: 'Retention Alert', text: 'vid_007 loses 40% of viewers in the first 90 seconds. Try a stronger hook.' },
  ],
};
