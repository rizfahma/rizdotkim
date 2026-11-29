import type {APIRoute} from 'astro'
import {projects as projectList,contentList} from '../lib/site-content'
import {publishedPosts} from '../lib/posts'
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;')
export const GET:APIRoute=async({site,cache})=>{
 const [posts,projects,legal,pages]=await Promise.all([publishedPosts(cache),projectList(cache),contentList('legal',cache),contentList('pages',cache)])
 const paths=['/',...pages.filter(p=>!['saved','404'].includes(p.id)).map(p=>'/'+p.id+'/'),...posts.map(p=>'/blog/'+p.id+'/'),...projects.map(p=>'/projects/'+p.id+'/'),...legal.map(p=>'/legal/'+p.id+'/')]
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p=>`<url><loc>${escape(new URL(p,site).href)}</loc></url>`).join('')}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8'}})
}
