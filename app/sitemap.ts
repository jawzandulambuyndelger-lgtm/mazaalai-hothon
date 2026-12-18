import type { MetadataRoute } from 'next';
export default function sitemap(): MetadataRoute.Sitemap {
 const url=process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
 return ['', '/en'].map(path=>({url:`${url}${path}`,changeFrequency:'monthly',priority:path ? .8 : 1,alternates:{languages:{mn:url,en:`${url}/en`}}}));
}
