import { client } from "./client"

/** Card projection shared by the index, "Up next" and "Related reading". Coalesces legacy string fields. */
const CARD = `
  _id,
  title,
  "slug": slug.current,
  excerpt,
  coverImage,
  format,
  readTime,
  publishedAt,
  _createdAt,
  "subject": coalesce(subject->title, category),
  "writer": coalesce(writer->name, author)
`

export type PostCard = {
  _id: string
  title: string
  slug: string
  excerpt?: string
  coverImage?: any
  format?: string
  readTime?: number
  publishedAt?: string
  _createdAt: string
  subject?: string
  writer?: string
}

export type PostFull = PostCard & {
  body?: string
  seoTitle?: string
  seoDescription?: string
  keywords?: string[]
  coverImage?: { asset?: any; alt?: string; caption?: string; hotspot?: any; crop?: any }
  marginNotes?: { _key: string; label?: string; text: string }[]
  author?: { name: string; role?: string; bio?: string; avatar?: any } | null
  related?: PostCard[]
  next?: PostCard | null
}

export const dateOf = (p: Pick<PostCard, "publishedAt" | "_createdAt">) => p.publishedAt || p._createdAt

export function getAllPosts(): Promise<PostCard[]> {
  return client.fetch(`*[_type == "post" && defined(slug.current)] | order(coalesce(publishedAt, _createdAt) desc){${CARD}}`)
}

export function getAllSlugs(): Promise<{ slug: string }[]> {
  return client.fetch(`*[_type == "post" && defined(slug.current)]{"slug": slug.current}`)
}

export async function getPost(slug: string): Promise<PostFull | null> {
  const post = await client.fetch<(PostFull & { subjectId?: string }) | null>(
    `*[_type == "post" && slug.current == $slug][0]{
      ${CARD},
      "body": coalesce(body, htmlContent),
      seoTitle, seoDescription, keywords,
      marginNotes,
      "subjectId": subject._ref,
      "author": writer->{name, role, bio, avatar},
      "related": relatedPosts[]->{${CARD}},
      "next": nextPost->{${CARD}}
    }`,
    { slug }
  )
  if (!post) return null

  // Fallbacks so the bottom of the page is never empty.
  if (!post.next) {
    post.next = await client.fetch(
      `*[_type == "post" && slug.current != $slug && defined(slug.current)] | order(coalesce(publishedAt, _createdAt) desc)[0]{${CARD}}`,
      { slug }
    )
  }
  if (!post.related?.length) {
    post.related = await client.fetch(
      `*[_type == "post" && slug.current != $slug && defined(slug.current) && ($subjectId == null || subject._ref == $subjectId)] | order(coalesce(publishedAt, _createdAt) desc)[0...3]{${CARD}}`,
      { slug, subjectId: post.subjectId ?? null }
    )
  }
  post.related = (post.related || []).filter((r) => r && r.slug && r.slug !== post.next?.slug)
  return post
}
