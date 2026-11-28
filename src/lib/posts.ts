import { getCollection } from "astro:content"
export async function publishedPosts() {
  return (await getCollection("blog")).filter(post => !post.data.draft)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id))
}
export function excerpt(body: string, length = 180) {
  const text = body.replace(/^#{1,6}\s+.*$/gm, "").replace(/<[^>]*>/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_#`>]/g, "").replace(/\s+/g, " ").trim()
  if (text.length <= length) return text
  return text.slice(0, text.lastIndexOf(" ", length)) + "…"
}
