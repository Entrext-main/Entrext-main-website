import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { createImageUrlBuilder as imageUrlBuilder } from "@sanity/image-url";
import { client } from "@/sanity/lib/client";
import { dateOf, type PostCard as PostCardData } from "@/sanity/lib/queries";

const builder = imageUrlBuilder(client);

export const formatDate = (iso: string, style: "short" | "long" = "short") =>
  new Date(iso).toLocaleDateString("en-US", { month: style === "long" ? "long" : "short", day: "numeric", year: "numeric" });

const meta = (p: PostCardData) => [p.subject, p.format].filter(Boolean).join(" · ");

export function PostCard({ post, priority = false }: { post: PostCardData; priority?: boolean }) {
  return (
    <Link href={`/newsroom/${post.slug}`} className="sleek-card group !p-0 flex flex-col overflow-hidden">
      <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-950 border-b border-white/5">
        {post.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={builder.image(post.coverImage).width(900).height(560).fit("crop").auto("format").url()}
            alt={post.coverImage?.alt || post.title}
            loading={priority ? "eager" : "lazy"}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,77,0,0.18),transparent_60%)]" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-7">
        <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">
          {meta(post) && <span className="text-brand-orange">{meta(post)}</span>}
          {meta(post) && " · "}
          {formatDate(dateOf(post))}
        </p>
        <h2 className="mb-3 font-display text-3xl leading-[1.1] text-white">{post.title}</h2>
        {post.excerpt && <p className="line-clamp-3 text-sm leading-relaxed text-zinc-400">{post.excerpt}</p>}
        <span className="mt-auto inline-flex items-center gap-1 pt-6 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500 transition-colors group-hover:text-brand-orange">
          Read <ArrowUpRight size={12} />
        </span>
      </div>
    </Link>
  );
}

/** Row used in "Related reading": compact, text-first. */
export function RelatedRow({ post }: { post: PostCardData }) {
  return (
    <Link
      href={`/newsroom/${post.slug}`}
      className="group grid grid-cols-[1fr_auto] items-baseline gap-4 border-t border-white/10 py-5 transition-colors hover:border-brand-orange/40"
    >
      <div>
        <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500">{meta(post) || "Entrext"}</p>
        <h3 className="font-display text-2xl leading-tight text-white group-hover:text-brand-orange transition-colors">{post.title}</h3>
      </div>
      <ArrowUpRight size={18} className="text-zinc-600 transition-colors group-hover:text-brand-orange" />
    </Link>
  );
}
