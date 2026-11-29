import type {APIRoute} from 'astro'
import {getCollection} from 'astro:content'
import {publishedPosts} from '../lib/posts'
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;')
export const GET:APIRoute=async({site,cache})=>{
 const [posts,projects,legal]=await Promise.all([publishedPosts(cache),getCollection('projects'),getCollection('legal')])
 const paths=['/','/blog/','/about/','/projects/','/work/','/search/',...posts.map(p=>'/blog/'+p.id+'/'),...projects.filter(p=>!p.data.draft).map(p=>'/projects/'+p.id+'/'),...legal.map(p=>'/legal/'+p.id+'/')]
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p=>`<url><loc>${escape(new URL(p,site).href)}</loc></url>`).join('')}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8'}})
}
