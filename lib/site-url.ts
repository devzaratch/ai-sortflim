const PRODUCTION_SITE_URL = 'https://ai-sortflim.vercel.app'

/** Return the canonical site origin used by metadata, robots.txt, and sitemap.xml. */
export function getSiteUrl(): string {
    const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()

    if (!configuredUrl) return PRODUCTION_SITE_URL

    try {
        const url = new URL(configuredUrl)
        const isLocalHost = ['localhost', '127.0.0.1', '0.0.0.0'].includes(url.hostname)

        // Avoid publishing localhost canonicals/sitemap URLs if a local env value
        // is accidentally present in a production build.
        if (process.env.NODE_ENV === 'production' && isLocalHost) {
            return PRODUCTION_SITE_URL
        }

        return url.origin
    } catch {
        return PRODUCTION_SITE_URL
    }
}
