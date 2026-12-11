import type { MetadataRoute } from 'next'
import { siteDomain } from '../lib/config'

/** seesaw-web-v2 robots.ts와 같은 규칙. 사이트맵은 /sitemap.xml */
export default function robots(): MetadataRoute.Robots {
  const origin = `https://${siteDomain}`
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/'] },
      { userAgent: 'Googlebot', allow: '/' },
      { userAgent: 'Yeti', allow: '/' },
    ],
    sitemap: `${origin}/sitemap.xml`,
  }
}
