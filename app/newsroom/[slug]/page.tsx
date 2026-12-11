import Link from "next/link";
import { notFound } from "next/navigation";
import { client } from "../../../sanity/lib/client";
import imageUrlBuilder from "@sanity/image-url";

const builder = imageUrlBuilder(client);
const urlFor = (source: any) => builder.image(source);

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await client.fetch(`*[_type == "post" && slug.current == $slug][0]{
    title,
    excerpt,
    seoTitle,
    seoDescription,
    keywords,
    coverImage
  }`, { slug });

  if (!post) return { title: "Post Not Found · Entrext Newsroom" };

  return {
    title: post.seoTitle || `${post.title} · Entrext Newsroom`,
    description: post.seoDescription || post.excerpt || "",
    keywords: post.keywords || [],
    alternates: { canonical: `/newsroom/${slug}` },
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt || "",
      url: `/newsroom/${slug}`,
      images: post.coverImage ? [urlFor(post.coverImage).width(1200).height(630).url()] : [],
    },
  };
}

export default async function BrainPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await client.fetch(`*[_type == "post" && slug.current == $slug][0]{
    title,
    excerpt,
    htmlContent,
    coverImage,
    category,
    author,
    publishedAt,
    _createdAt
  }`, { slug });

  if (!post) notFound();

  return (
    <article className="min-h-screen max-w-3xl mx-auto px-6 py-24">
      <Link href="/newsroom" className="text-sm opacity-60 hover:opacity-100 font-mono mb-8 inline-block">
        ← Back to Entrext Newsroom
      </Link>

      <header className="mb-10">
        <div className="flex items-center gap-3 text-xs opacity-60 font-mono mb-4">
          {post.category && <span className="uppercase">{post.category}</span>}
          {post.author && <span>By {post.author}</span>}
          <span>{new Date(post.publishedAt || post._createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">{post.title}</h1>
        {post.excerpt && <p className="text-lg opacity-75">{post.excerpt}</p>}
      </header>

      {post.coverImage && (
        <div className="rounded-2xl overflow-hidden mb-10 border border-white/10">
          <img
            src={urlFor(post.coverImage).width(1200).url()}
            alt={post.title}
            className="w-full h-auto"
          />
        </div>
      )}

      {post.htmlContent && (
        <div
          className="space-y-6 text-base leading-relaxed opacity-90 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-10 [&_h2]:mb-4 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-8 [&_h3]:mb-3 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: post.htmlContent }}
        />
      )}
    </article>
  );
}
