import type {APIRoute} from 'astro'
export const GET:APIRoute=({site})=>new Response(site?.hostname==='riz.kim'?`User-agent: *\nAllow: /\nDisallow: /_emdash/\nDisallow: /admin/\nDisallow: /api/\nDisallow: /saved/\nSitemap: https://riz.kim/sitemap-index.xml\n`:'User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain; charset=utf-8'}})
