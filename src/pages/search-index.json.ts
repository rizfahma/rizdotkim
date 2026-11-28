import { publishedPosts } from '@lib/posts'
export async function GET() {
  const posts = await publishedPosts()
  return new Response(JSON.stringify(posts.map(post => ({title:post.data.title,description:post.data.summary,tags:post.data.tags,url:`/blog/${post.id}/`}))),{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=0, must-revalidate'}})
}
