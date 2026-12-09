// BundleBear data is rebuilt once a day by dbt, so API responses can be cached.
// Pages are served from the Next.js cache and refreshed in the background
// (stale-while-revalidate) at most once per this window.
export const API_REVALIDATE_SECONDS = 3600;

// API origin. Override with BUNDLEBEAR_API_URL (e.g. a local fixture server
// for development); production uses the default.
export const API_BASE = process.env.BUNDLEBEAR_API_URL ?? "https://bundlebear-api.onrender.com";
