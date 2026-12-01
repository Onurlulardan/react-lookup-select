# Search visibility and AI discovery

Last reviewed: December 1, 2026.

## What this site implements

- Static, crawlable HTML and real documentation, not text generated solely for search engines.
- Stable production origin, canonical URLs, descriptive titles and descriptions, internal links and automatically generated Starlight sitemap.
- Public robots.txt allows search and retrieval crawlers, including Googlebot, Bingbot and OAI-SearchBot. No new opt-out for model-training crawlers has been introduced.
- Source-backed SoftwareSourceCode and WebSite JSON-LD; no invented rating, downloads, testimonials or release version.
- Branded PNG social previews and a generated llms.txt link directory. The latter is optional developer/agent convenience, not a Google ranking signal or a guaranteed AI citation mechanism.
- Original guides about when to choose a modal record picker and how to preserve controlled remote selections across pages.
- Optional IndexNow notification for changed production URLs; no notifications are sent from builds or previews.

## After production deployment and package release

1. Ensure the production domain serves HTTP 200 for the homepage, docs, sitemap-index.xml, robots.txt and llms.txt. Inspect HTTP headers: production must not send noindex or require Vercel authentication. Vercel preview deployments should retain their default noindex behavior.
2. Verify the URL-prefix property in [Google Search Console](https://search.google.com/search-console/) and the site in [Bing Webmaster Tools](https://www.bing.com/webmasters/). Use DNS verification if a custom domain is added later, or the providers' supported HTML file/tag verification. No verification token is invented in this repository.
3. Submit https://react-lookup-select.vercel.app/sitemap-index.xml in both consoles. Inspect the homepage and key documentation URLs. Request indexing for representative pages once they are public; repeated requests do not guarantee inclusion.
4. Confirm hosting and firewall rules allow legitimate search crawlers, particularly OAI-SearchBot and Claude search/retrieval bots. Use provider-published IP ranges if enabling bot allowlists; do not trust a user-agent alone.
5. After publishing the matching npm release, ensure npm package homepage, README, GitHub repository and website point to each other. Verify install commands and versioned claims. The documentation currently tracks the repository, not a guaranteed published registry version.
6. Notify IndexNow after changes are deployed, e.g. from the root: `npm --prefix website run indexnow -- / /docs/record-picker/ /docs/remote-selection/`. Only submit added, updated or removed URLs, not every URL on every build. The public key file must be accessible on the production origin.

## Measure, then improve

Review Search Console impressions, clicks, CTR, indexing and queries; review Bing Webmaster Tools' AI Performance reports for cited pages and intent/topic data where available. Inspect real referrers (including ChatGPT's utm_source=chatgpt.com) using privacy-conscious analytics if enabled. No analytics provider or tracking script is introduced by this change.

Start with relevant query intents: React searchable table select, modal record picker, server-side multi-select across pages, async lookup select, virtualized record selection and custom return mapping. Track the pages that actually answer them. Publish additional examples only when they solve a distinct problem; avoid duplicate keyword-targeted pages.

Search/AI inclusion, citations and ranking are decisions made by external engines. The code makes the site eligible and easier to understand; it cannot guarantee outcomes or inclusion in model training.

## Primary references

- [Google: optimizing for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [Google: build and submit sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [OpenAI: ChatGPT search](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt)
- [OpenAI: publisher and developer FAQ](https://help.openai.com/en/articles/12627856-publishers-and-developers-faq)
- [Anthropic: web crawlers](https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)
- [Bing: AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/)
- [Bing: Topics Portfolio](https://blogs.bing.com/webmaster/2026/10/introducing-topics-portfolio-beta-in-ai-performance/)
- [IndexNow protocol](https://www.indexnow.org/documentation)
- [Schema.org SoftwareSourceCode](https://schema.org/SoftwareSourceCode)
- [Vercel response headers](https://vercel.com/docs/headers/response-headers)
