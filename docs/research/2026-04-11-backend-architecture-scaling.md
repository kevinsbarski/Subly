# Web Research: Backend Architecture for Scaling Mobile App to 10,000 Users

## Sources Used
WebSearch + WebFetch (multiple sources)

---

## 1. Why You Cannot Ship an OpenAI API Key in a Published App

### What Happens
- **Decompilation extraction**: Attackers routinely decompile mobile app binaries (APK/IPA) and extract hardcoded strings, including API keys. This is trivial with publicly available tools.
- **Unlimited spending on your account**: Once extracted, attackers use your key with no rate limits tied to individual users. Your OpenAI billing can spike to thousands of dollars overnight.
- **Real-world incident**: A solo developer had a $15,000 bill after their Google Gemini API key was extracted from their app binary. It destroyed their startup. This is a well-documented pattern across AI API providers.
- **OpenAI's own guidance explicitly states**: "It can be tempting to ship your API key embedded as part of an application to avoid running a server for a mobile app. Do not do this."
- **No recovery**: Once a key is in a published binary, it is compromised forever for that app version. Even if you rotate the key, old app versions still have the old key baked in.

### Bottom Line
Shipping an API key in an app bundle is not a calculated risk. It is a guaranteed breach vector. Every security researcher, OpenAI themselves, and Apple/Google review guidelines agree on this.

---

## 2. Standard Architecture: Backend Proxy Pattern

### The Pattern
```
Mobile App  -->  Your Backend Server  -->  OpenAI API
   (no key)       (holds API key)        (authenticated)
```

1. Mobile app sends authenticated request to YOUR server (with user token)
2. Your server validates the user, applies rate limits, logs usage
3. Your server calls OpenAI with the real API key
4. Your server relays the response back to the app

### What This Gives You
- **Key security**: API key never leaves your server
- **Rate limiting**: You control per-user request limits
- **Cost control**: You can cap spending per user, per day
- **Usage analytics**: You see exactly who is calling what
- **Model flexibility**: Switch models server-side without app updates
- **Caching**: Cache identical requests to save tokens

### OpenAI's 2025+ Recommendation
For real-time streaming use cases (WebRTC, speech-to-text), OpenAI now supports an **ephemeral token pattern**: your backend requests a short-lived token from OpenAI, passes it to the client, and the client connects directly. The token expires quickly, limiting exposure. This is useful for streaming but the proxy pattern remains standard for request/response calls.

---

## 3. Cheapest/Simplest Backend Options for a Solo Developer

### Tier 1: Simplest (Get Running in Hours)

| Option | Free Tier | Paid Start | Best For |
|--------|-----------|------------|----------|
| **Supabase Edge Functions** | 500K invocations/mo | $25/mo (Pro) | If you also need auth + database |
| **Vercel Serverless Functions** | 100GB-hrs/mo | $20/mo (Pro) | If you know Next.js / TypeScript |
| **Railway** | $5 trial credit | $5/mo (Hobby) | Fastest deploy experience, great DX |

### Tier 2: Cheapest at Scale

| Option | Free Tier | Paid Start | Best For |
|--------|-----------|------------|----------|
| **AWS Lambda** | 1M requests/mo free | Pay-per-use after | Lowest cost at scale, most flexible |
| **Cloudflare Workers** | 100K requests/day | $5/mo (Paid) | Edge performance, very cheap |
| **Fly.io** | ~$5/mo waived | $3.15/mo (small VM) | When you need a persistent server |

### Tier 3: Drop-In Proxy (No Backend Code)

| Option | What It Does | Cost |
|--------|-------------|------|
| **AIProxy** | Managed proxy for iOS apps. Split-key encryption, DeviceCheck, rate limiting. No server code needed. | Free tier available, paid for production |

### Recommendation for Subly (Solo Developer)
**Start with Supabase** if you will eventually need auth + database (likely yes for user accounts, usage tracking). Supabase Edge Functions are Deno-based TypeScript functions that can proxy OpenAI calls. You get auth, database, and serverless functions in one platform for $25/mo.

**Alternative**: If you want zero vendor lock-in and minimal cost, a single **Cloudflare Worker** proxying OpenAI calls costs nearly nothing at 10K users and deploys in minutes.

---

## 4. How Published Apps Handle API Key Security

### The Layered Approach
1. **Server-side proxy** (mandatory): Real API keys live only on your server
2. **User authentication**: App users authenticate with your backend (JWT, session token)
3. **Per-user rate limiting**: Backend enforces limits before forwarding to OpenAI
4. **Short-lived tokens**: Issue tokens that expire in minutes/hours
5. **Platform verification**: Use Apple DeviceCheck / Google SafetyNet to verify requests come from real app installs
6. **Key rotation**: Rotate OpenAI keys on a schedule; server-side rotation requires zero app updates
7. **Monitoring and anomaly detection**: Alert on unusual usage spikes

### What NOT to Do
- Do not store keys in app binary (even obfuscated -- obfuscation is not security)
- Do not store keys in environment variables on the client
- Do not use code obfuscation as your only protection
- Do not rely on iOS Keychain or Android Keystore for third-party API keys (these protect user secrets, not developer secrets distributed to all users)

---

## 5. Estimated Monthly Cost for 10,000 Users (GPT-5 Nano, ~20 calls/day)

### Token Assumptions
- Average call: ~300 input tokens + ~200 output tokens (language learning enrichment, short responses)
- 20 calls/day per user
- 10,000 active users
- 30 days/month

### Calculation with GPT-5 Nano (cheapest model, 2026 pricing)
```
Daily tokens per user:
  Input:  300 tokens x 20 calls = 6,000 input tokens/day
  Output: 200 tokens x 20 calls = 4,000 output tokens/day

Monthly tokens (all users):
  Input:  6,000 x 10,000 users x 30 days = 1.8B input tokens
  Output: 4,000 x 10,000 users x 30 days = 1.2B output tokens

GPT-5 Nano pricing (2026):
  Input:  $0.05 per 1M tokens
  Output: $0.40 per 1M tokens

Monthly cost:
  Input:  1,800M x $0.05/1M = $90
  Output: 1,200M x $0.40/1M = $480
  TOTAL:  ~$570/month
```

### With GPT-5 Mini (better quality, higher cost)
```
  Input:  $0.25 per 1M tokens
  Output: $2.00 per 1M tokens

  Input:  1,800M x $0.25/1M = $450
  Output: 1,200M x $2.00/1M = $2,400
  TOTAL:  ~$2,850/month
```

### Cost Optimization Strategies
- **Prompt caching**: OpenAI caches repeated prompt prefixes at 50% discount
- **Batch API**: 50% discount for non-real-time requests
- **Response caching on your server**: Cache identical enrichment requests (e.g., same word lookup)
- **Shorter prompts**: Every token counts at scale
- **Model routing**: Use Nano for simple tasks, Mini for complex ones

### Backend Infrastructure Cost (on top of API costs)
- Supabase Pro: $25/mo
- Or Cloudflare Workers: ~$5/mo
- Or AWS Lambda: likely $5-15/mo at this scale
- **Infrastructure cost is negligible compared to API costs**

---

## 6. Do You Need a Backend for User Accounts, or Can You Stay Anonymous?

### You Can Start Anonymous, But You Will Need Accounts

**Anonymous approach (viable for MVP)**:
- Device-based identity (device UUID or anonymous auth)
- No registration friction (better conversion)
- Works for basic rate limiting (per-device)

**Problems with anonymous at scale**:
- Users lose all data when they switch devices, reinstall, or clear data
- Cannot recover accounts
- Harder to enforce per-user rate limits (users can reset device ID)
- Cannot do cross-device sync
- Cannot email users for retention/updates
- Anonymous accounts accumulate dead data in your database

**Recommended: Progressive Authentication (Hybrid)**
1. Start with anonymous/device-based identity
2. Let users use the app freely with usage limits
3. When they want to save progress, sync, or get higher limits, prompt them to create an account
4. Link their anonymous data to the new account (Firebase and Supabase both support this pattern natively)

This is the standard pattern used by most successful mobile apps. It removes friction upfront while still building toward real user accounts.

### For Subly Specifically
You need accounts eventually because:
- Users will want their word lists across devices
- You need per-user rate limiting for cost control
- You may want subscription tiers (free = 5 calls/day, paid = 50 calls/day)

---

## 7. Rate Limiting Strategies for AI API Calls at Scale

### Per-User Rate Limiting (Your Backend)
```
Free tier:     5 AI calls/day per user
Basic tier:   20 AI calls/day per user
Premium tier: 100 AI calls/day per user
```

Implementation options:
- **Fixed window**: Simple counter per user per time period (e.g., 20 requests per 24h). Easy to implement, can have burst issues at window boundaries.
- **Sliding window**: Smoother distribution, slightly more complex. Use Redis or database counter with TTL.
- **Token bucket**: Most sophisticated. Users accumulate tokens over time, spend them on requests. Handles bursts gracefully.

### OpenAI's Own Rate Limits (Your Organization)
OpenAI rate limits are per-organization, not per-user:

| Tier | Qualification | Monthly Limit |
|------|--------------|---------------|
| Tier 1 | $5 paid | $100/month |
| Tier 2 | $50 paid, 7+ days | $500/month |
| Tier 3 | $100 paid, 7+ days | $1,000/month |
| Tier 4 | $250 paid, 14+ days | $5,000/month |
| Tier 5 | $1,000 paid, 30+ days | $200,000/month |

**For 10,000 users at ~$570/mo (Nano)**: You need at least **Tier 3** ($1,000/mo limit). For headroom, aim for **Tier 4** ($5,000/mo limit).

### Token-Aware Rate Limiting
Traditional API rate limits count requests, but AI calls vary wildly in cost. A 50-token request and a 4,000-token request are not equivalent. Modern approach: track token consumption per user, not just request count.

### Practical Implementation for Solo Developer
1. **Start simple**: Per-user daily request counter in your database
2. **Add token tracking**: Log input/output tokens per request for cost monitoring
3. **Set hard caps**: Maximum tokens per request (reject prompts over 1,000 tokens)
4. **Add queue/retry**: When hitting OpenAI rate limits, queue and retry with exponential backoff
5. **Return 429 to users**: When they hit their daily limit, return clear error with reset time

---

## Gotchas / Warnings

- API key in app binary = guaranteed breach. Not "might happen." Will happen.
- The $15K bill story is real and not uncommon. Set hard spending caps in your OpenAI dashboard immediately.
- OpenAI rate limits are org-level. 10,000 users sharing one org key means you need to manage fairness yourself.
- Supabase Edge Functions have a 150-second timeout by default -- fine for most OpenAI calls but watch for streaming.
- Cloudflare Workers have a 30-second CPU time limit on the free plan, which can be tight for slow OpenAI responses.
- Firebase Cloud Functions (v2) cold starts can add 1-3 seconds latency. Users will notice.
- Do NOT use the Batch API for real-time user requests -- it is for background processing with 24h turnaround.

---

## References

- https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety
- https://community.openai.com/t/api-key-compromised-api-key-security/691754
- https://community.openai.com/t/best-way-to-structure-backend-architecture-for-openai-api-calls/1370575
- https://community.openai.com/t/what-kind-of-backend-is-best-for-a-mobile-app-using-ai/1200891
- https://www.aiproxy.com/
- https://intuitionlabs.ai/articles/chatgpt-api-pricing-2026-token-costs-limits
- https://developers.openai.com/api/docs/guides/rate-limits
- https://www.techradar.com/pro/security/usd15k-bill-destroyed-a-solo-developers-startup-how-hackers-are-using-leaked-google-api-keys-to-go-wild-with-gemini-ai-for-free
- https://proxed.ai/updates/api-key-best-practices
- https://capgo.app/blog/api-key-security-for-app-store-compliance/
- https://thesoftwarescout.com/fly-io-vs-railway-2026-which-developer-platform-should-you-deploy-on/
- https://afadeev.substack.com/p/practical-tech-stack-for-solo-developers
- https://firebase.blog/posts/2023/07/best-practices-for-anonymous-authentication/
- https://phiture.com/mobilegrowthstack/user-accounts-pros-and-cons-for-mobile-growth-42847cb10f4c/
- https://www.quokka.io/blog/google-gemini-api-key-mobile-app-security-risk
- https://www.datastudios.org/post/openai-authentication-in-2025-api-keys-service-accounts-and-secure-token-flows-for-developers-and

---
Web research complete.
