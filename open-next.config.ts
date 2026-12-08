import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// This app has no ISR/SSG data caching needs, so the default in-memory cache
// is enough. Add an R2 incremental cache later if you introduce revalidation.
export default defineCloudflareConfig();
