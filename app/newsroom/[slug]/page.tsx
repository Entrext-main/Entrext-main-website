import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { createImageUrlBuilder as imageUrlBuilder } from "@sanity/image-url";
import { client } from "@/sanity/lib/client";
import { getAllSlugs, getPost, dateOf } from "@/sanity/lib/queries";
import { processBody } from "@/sanity/lib/html";
import { GlowBackground } from "@/src/components/layout/GlowBackground";
import { Navbar } from "@/src/components/layout/Navbar";
import { Footer } from "@/src/components/layout/Footer";
import { ReadingProgress, ShareRow, TocRail } from "@/src/components/newsroom/ArticleRail";
import { RelatedRow, formatDate } from "@/src/components/newsroom/PostCard";

const builder = imageUrlBuilder(client);

export const revalidate = 60;

export async function generateStaticParams() {
  return getAllSlugs();
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post Not Found · Entrext Newsroom" };

  const description = post.seoDescription || post.excerpt || "";
  const title = post.seoTitle || `${post.title} · Entrext Newsroom`;
  return {
    title,
    description,
    keywords: post.keywords || [],
    alternates: { canonical: `/newsroom/${slug}` },
    openGraph: {
      type: "article",
      title: post.seoTitle || post.title,
      description,
      url: `/newsroom/${slug}`,
      publishedTime: dateOf(post),
      images: post.coverImage?.asset ? [builder.image(post.coverImage).width(1200).height(630).url()] : [],
    },
  };
}

export default async function NewsroomPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const body = processBody(post.body);
  const readMinutes = post.readTime || body.readMinutes;
  const writerName = post.author?.name || post.writer;
  const hasLeft = body.toc.length > 0;
  const hasRight = !!(post.marginNotes?.length || post.author);

  const metaRow: [string, React.ReactNode][] = [
    ["Format", post.format || "Note"],
    ...(writerName ? ([["Author", writerName]] as [string, React.ReactNode][]) : []),
    ["Published", formatDate(dateOf(post), "long")],
    ["Reading", `${readMinutes} min`],
  ];

  return (
    <div className="bg-black">
      <GlowBackground />
      <Navbar />
      <ReadingProgress targetId="article-body" />

      <main id="main" className="relative px-6 pb-32 pt-36">
        {/* ── Header ───────────────────────────────────────── */}
        <header className="mx-auto max-w-[760px]">
          <Link href="/newsroom" className="mb-10 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-500 transition-colors hover:text-white">
            <ArrowLeft size={12} /> Newsroom
          </Link>

          {post.subject && (
            <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.3em] text-brand-orange">Subject · {post.subject}</p>
          )}
          <h1 className="gradient-text mb-6 font-display text-5xl leading-[1.05] md:text-7xl">{post.title}</h1>
          {post.excerpt && <p className="mb-10 text-lg leading-relaxed text-zinc-400 md:text-xl">{post.excerpt}</p>}

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-white/10 py-6 md:grid-cols-4">
            {metaRow.map(([label, value]) => (
              <div key={label}>
                <dt className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-600">{label}</dt>
                <dd className="text-sm text-white">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6">
            <ShareRow title={post.title} />
          </div>
        </header>

        {/* ── Cover figure ─────────────────────────────────── */}
        {post.coverImage?.asset && (
          <figure className="mx-auto mt-14 max-w-[1040px]">
            <div className="overflow-hidden border border-white/10 bg-zinc-950">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={builder.image(post.coverImage).width(2000).auto("format").url()}
                alt={post.coverImage.alt || post.title}
                className="h-auto w-full"
                fetchPriority="high"
              />
            </div>
            {post.coverImage.caption && (
              <figcaption className="mt-3 font-mono text-[11px] tracking-wide text-zinc-500">
                <span className="mr-2 text-brand-orange">Fig. 1</span>
                {post.coverImage.caption}
              </figcaption>
            )}
          </figure>
        )}

        {/* ── Three-column reading layout ──────────────────── */}
        <div
          className={`mx-auto mt-16 grid max-w-[1180px] gap-x-14 gap-y-10 ${
            hasLeft || hasRight ? "xl:grid-cols-[200px_minmax(0,1fr)_240px]" : "xl:grid-cols-[minmax(0,1fr)]"
          }`}
        >
          <aside className={`hidden xl:block ${hasLeft ? "" : "xl:hidden"}`}>
            <div className="sticky top-32">
              <TocRail items={body.toc} />
            </div>
          </aside>

          <article id="article-body" className="mx-auto w-full max-w-[720px] xl:max-w-none">
            {body.html ? (
              <div className="newsroom-prose" dangerouslySetInnerHTML={{ __html: body.html }} />
            ) : (
              <p className="text-zinc-500">This article has no body yet.</p>
            )}
          </article>

          <aside className={`${hasRight ? "" : "xl:hidden"} mx-auto w-full max-w-[720px] xl:max-w-none`}>
            <div className="space-y-6 xl:sticky xl:top-32">
              {post.marginNotes?.map((note) => (
                <div key={note._key} className="border-l-2 border-brand-orange bg-brand-orange/[0.05] p-5">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-brand-orange">{note.label || "Margin note"}</p>
                  <p className="text-sm leading-relaxed text-zinc-300">{note.text}</p>
                </div>
              ))}
              {post.author && (
                <div className="border border-white/10 p-5">
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-600">Written by</p>
                  <div className="flex items-center gap-3">
                    {post.author.avatar && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={builder.image(post.author.avatar).width(96).height(96).fit("crop").url()} alt="" className="h-10 w-10 rounded-full object-cover" />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-white">{post.author.name}</p>
                      {post.author.role && <p className="text-xs text-zinc-500">{post.author.role}</p>}
                    </div>
                  </div>
                  {post.author.bio && <p className="mt-4 text-xs leading-relaxed text-zinc-400">{post.author.bio}</p>}
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* ── Up next ──────────────────────────────────────── */}
        {post.next && (
          <section className="mx-auto mt-24 max-w-[760px]">
            <Link href={`/newsroom/${post.next.slug}`} className="sleek-card group block !p-8">
              <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-brand-orange">Up next</p>
              <h2 className="mb-3 font-display text-4xl leading-[1.1] text-white">{post.next.title}</h2>
              {post.next.excerpt && <p className="mb-6 line-clamp-2 text-sm leading-relaxed text-zinc-400">{post.next.excerpt}</p>}
              <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500 transition-colors group-hover:text-brand-orange">
                Continue <ArrowUpRight size={12} />
              </span>
            </Link>
          </section>
        )}

        {/* ── Related reading ──────────────────────────────── */}
        {!!post.related?.length && (
          <section className="mx-auto mt-20 max-w-[760px]">
            <p className="mb-6 font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-500">Related reading</p>
            <div className="border-b border-white/10">
              {post.related.map((r) => (
                <RelatedRow key={r._id} post={r} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
