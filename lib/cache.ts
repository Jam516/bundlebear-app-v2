// BundleBear data is rebuilt once a day by dbt, so API responses can be cached.
// Pages are served from the Next.js cache and refreshed in the background
// (stale-while-revalidate) at most once per this window.
export const API_REVALIDATE_SECONDS = 3600;
