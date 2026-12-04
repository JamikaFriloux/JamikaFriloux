# External Integrations Register

**Status of every integration today: NOT INTEGRATED.** Nothing in the codebase calls these APIs. This register lists what each
integration will need so approvals can start early. Platform policies, scopes and review processes change often:
**re-verify each item against the provider's current developer documentation before applying.** Items marked *(verify)* are
known to vary or be restricted.

## Principles (apply to all)
- Official APIs and OAuth 2.0 only. **Never** collect or store platform passwords; no scraping or unofficial APIs.
- Request the minimum scopes; show granted scopes to the user; disconnect = revoke token + delete stored credentials.
- Tokens encrypted at rest (Supabase Vault / non-exposed schema), read only by server workers; refresh proactively.
- Every metric stored with `source = 'api'` and a capture timestamp; respect each platform's data-retention and display rules.
- Webhooks verified by signature; idempotent processing; secrets in Vercel/Supabase env only.

## Prerequisites shared by most platform reviews
Registered company and verified business account · public privacy policy and terms · data-deletion instructions/endpoint ·
production domain with HTTPS · app icon and description · screencast demonstrating each requested permission ·
test credentials for reviewers.

## Social platforms

| Platform | API / product | Planned use | Approval & dependencies |
| --- | --- | --- | --- |
| **YouTube** | YouTube Data API v3, YouTube Analytics API (Google Cloud OAuth) | Channel stats, video metrics, audience analytics; uploads later | Google OAuth consent screen verification for sensitive scopes; daily quota (default allocation, request increase); YouTube API Services compliance audit *(verify)* |
| **Instagram** | Instagram API (with Facebook Login or Instagram Login), Graph API | Professional-account insights, media, publishing | Meta developer app + **App Review** per permission; **Business Verification**; only Business/Creator accounts supported; publishing has rate limits *(verify)* |
| **Facebook** | Graph API (Pages) | Page insights, publishing | Same Meta app; App Review for page permissions; Business Verification |
| **Threads** | Threads API (Meta) | Profile metrics, publishing | Separate Threads use case in Meta app; App Review *(verify)* |
| **TikTok** | Login Kit, Display API, Content Posting API, Research/Business APIs | Profile + video metrics, posting | TikTok for Developers app review per product; Content Posting API requires audit before public posting *(verify)*; some analytics only via TikTok Business/Creator Marketplace partners *(verify)* |
| **Pinterest** | Pinterest API v5 | Pins, boards, analytics, publishing | App review for Standard access (trial access is limited) |
| **X** | X API v2 | Profile/post metrics, posting | Paid access tiers with monthly caps; pricing decision required *(verify)* |
| **Snapchat** | Snap Kit (Login Kit), Public Profile / Marketing APIs | Login, public profile stats | Snap Kit app review; creator analytics availability limited *(verify)* |

## Commerce & affiliate

| Program | API | Planned use | Dependencies |
| --- | --- | --- | --- |
| **Amazon Associates** | Product Advertising API 5.0 *(verify current successor)* | Product search, links under the creator's own tag | Each creator needs their own approved Associates account; PA-API access requires qualifying sales; strict link/price display rules |
| **Walmart Affiliate** | Walmart affiliate program (Impact) + Walmart product APIs *(verify)* | Product discovery, tracked links | Affiliate approval per creator/publisher; API key from Walmart I/O *(verify)* |
| **TikTok Shop** | TikTok Shop Affiliate / Partner APIs | Product discovery, affiliate links, commissions | Partner application and approval; regional availability *(verify)* |

## Creative tools

| Tool | API | Planned use | Dependencies |
| --- | --- | --- | --- |
| **Canva** | Canva Connect APIs | Create/import designs, export to media library | Canva developer integration review for public use |
| **Runway** | Runway API | AI video generation in content studio | API account, usage-based billing, content policy compliance |
| **LLM provider** | e.g. Claude API | AI content studio | Server-side key; usage metering; output labelled AI-assisted |

## Infrastructure

| Service | Use | Secrets (server-only) | Notes |
| --- | --- | --- | --- |
| **Supabase** | Postgres, Auth, Storage, Vault, Realtime | `SUPABASE_SERVICE_ROLE_KEY` (workers/webhooks only) | Public: URL + anon key. Configure Site URL + redirect allow-list, SMTP, auth rate limits, password policy |
| **Stripe / Stripe Connect** | Billing, marketplace payouts (Phase 5) | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Connect platform profile review; KYC handled by Stripe (Express accounts); no card data touches Kavelli |
| **Vercel** | Hosting, cron, env management | — | Separate Preview/Production env vars; protect preview deployments |
| **Email (SMTP/transactional)** | Auth + notification emails | Provider API key | SPF/DKIM/DMARC on sending domain |

## Integration module contract (for Phase 3+)
Each provider will live in `src/server/integrations/<provider>/` implementing a common interface:
`getAuthorizationUrl(state)`, `exchangeCode(code)`, `refresh(token)`, `revoke(token)`, `fetchProfile()`, `fetchMetrics(range)`,
plus `capabilities` flags (e.g. `canPublish`). State parameters are signed and bound to the user session (CSRF protection).
Providers are enabled per environment through feature flags so an unapproved integration can never appear live.
