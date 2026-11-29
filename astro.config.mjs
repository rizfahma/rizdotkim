import {defineConfig} from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import {cacheCloudflare} from '@astrojs/cloudflare/cache'
import react from '@astrojs/react'
import emdash from 'emdash/astro'
import {d1,r2,access} from '@emdash-cms/cloudflare'
import {satteri} from '@astrojs/markdown-satteri'
import lazyEmbeds from './src/lib/lazy-embeds.mjs'
const preview=process.env.SITE_TARGET==='preview'
const site=preview?'https://preview.riz.kim':'https://riz.kim'
export default defineConfig({
 vite:{build:{minify:true},server:{watch:{ignored:['**/output/**','**/.playwright-cli/**']}}},
 image:{service:{entrypoint:'@astrojs/cloudflare/image-service-workerd'}},
 site,output:'server',adapter:cloudflare({imageService:'custom',configPath:preview?'./wrangler.preview.jsonc':'./wrangler.jsonc'}),compressHTML:true,
 integrations:[react(),emdash({siteUrl:site,admin:{locales:['en'],siteName:preview?'Rizqi Fahma · Preview':'Rizqi Fahma',favicon:'/favicon.svg'},database:d1({binding:'DB',session:'auto',coalesce:true}),storage:r2({binding:'MEDIA',publicUrl:site+'/media'}),auth:access({teamDomain:'helloheaven.cloudflareaccess.com',audienceEnvVar:'ACCESS_AUD',defaultRole:50}),coEditing:false,plugins:[{id:"riz-archive-sync",version:"1.0.0",capabilities:["content:read"],entrypoint:new URL("./src/plugins/archive-sync.ts",import.meta.url).pathname}]})],
 cache:{provider:cacheCloudflare()},routeRules:{'/public-content-v1.json':{maxAge:0,swr:0},'/':{maxAge:300,swr:3600},'/about':{maxAge:300,swr:3600},'/work':{maxAge:300,swr:3600},'/projects':{maxAge:300,swr:3600},'/saved':{maxAge:300,swr:3600},'/legal/[...slug]':{maxAge:86400,swr:3600},'/projects/[...slug]':{maxAge:86400,swr:3600},'/blog':{maxAge:300,swr:3600},'/blog/[...slug]':{maxAge:300,swr:3600},'/search':{maxAge:300,swr:3600},'/search-index.json':{maxAge:300,swr:3600},'/rss.xml':{maxAge:300,swr:3600},'/sitemap-index.xml':{maxAge:300,swr:3600},'/sitemap-0.xml':{maxAge:300,swr:3600}},
 markdown:{processor:satteri({mdastPlugins:[lazyEmbeds],features:{smartPunctuation:true}})},build:{format:'directory',inlineStylesheets:'never'},devToolbar:{enabled:false}
})
