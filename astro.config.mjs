import {defineConfig} from 'astro/config'
import cloudflare from '@astrojs/cloudflare'
import {cacheCloudflare} from '@astrojs/cloudflare/cache'
import react from '@astrojs/react'
import emdash from 'emdash/astro'
import {d1,r2,access} from '@emdash-cms/cloudflare'
import {satteri} from '@astrojs/markdown-satteri'
import lazyEmbeds from './src/lib/lazy-embeds.mjs'
export default defineConfig({
 vite:{build:{minify:true},server:{watch:{ignored:['**/output/**','**/.playwright-cli/**']}}},
 site:'https://preview.riz.kim',output:'server',adapter:cloudflare(),compressHTML:true,
 integrations:[react(),emdash({admin:{locales:['en'],siteName:'Rizqi Fahma · Preview',favicon:'/favicon.svg'},database:d1({binding:'DB',session:'auto',coalesce:true}),storage:r2({binding:'MEDIA',publicUrl:'https://preview.riz.kim/media'}),auth:access({teamDomain:'helloheaven.cloudflareaccess.com',audienceEnvVar:'ACCESS_AUD',defaultRole:50}),coEditing:false})],
 cache:{provider:cacheCloudflare()},routeRules:{'/':{maxAge:300,swr:3600},'/blog':{maxAge:300,swr:3600},'/blog/[...slug]':{maxAge:300,swr:3600},'/search':{maxAge:300,swr:3600},'/search-index.json':{maxAge:300,swr:3600},'/rss.xml':{maxAge:300,swr:3600}},
 markdown:{processor:satteri({mdastPlugins:[lazyEmbeds],features:{smartPunctuation:true}})},build:{format:'directory',inlineStylesheets:'never'},devToolbar:{enabled:false}
})
