import { defineCollection } from "astro:content"
import { z } from "astro/zod"
import { glob } from "astro/loaders"

function contentLoader(collection: string) {
  return glob({ pattern: "**/*.md", base: `./src/content/${collection}`, generateId: ({ entry }) => entry.replace(/\/index\.md$/, "").replace(/\.md$/, "") })
}

// Old imports include single-digit month/day dates. Parse dates in UTC so
// build machine timezone cannot move an entry into the previous day or year.
const contentDate = z.preprocess(value => {
  if (typeof value === "string" && /^\d{4}-\d{1,2}-\d{1,2}$/.test(value)) {
    const [year, month, day] = value.split("-")
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T00:00:00Z`
  }
  if (typeof value === "string") {
    const slashDate = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    if (slashDate) return new Date(Date.UTC(Number(slashDate[3]), Number(slashDate[1]) - 1, Number(slashDate[2])))
    if (/^[A-Za-z]+ \d{1,2} \d{4}$/.test(value)) return new Date(`${value} UTC`)
  }
  return value
}, z.coerce.date())

const work = defineCollection({
  loader: contentLoader("work"),
  schema: z.object({
    company: z.string(),
    role: z.string(),
    dateStart: contentDate,
    dateEnd: z.union([contentDate, z.string()]),
  }),
})

const blog = defineCollection({
  loader: contentLoader("blog"),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: contentDate,
    tags: z.array(z.string()),
    draft: z.boolean().optional(),
  }),
})

const projects = defineCollection({
  loader: contentLoader("projects"),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: contentDate,
    tags: z.array(z.string()),
    draft: z.boolean().optional(),
    demoUrl: z.string().optional(),
    repoUrl: z.string().optional(),
  }),
})

const legal = defineCollection({
  loader: contentLoader("legal"),
  schema: z.object({
    title: z.string(),
    date: contentDate,
  }),
})

export const collections = { work, blog, projects, legal }
