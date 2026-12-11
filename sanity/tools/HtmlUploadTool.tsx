"use client";
import React, { useState } from "react";
import { useClient } from "sanity";

const makeSlug = (str: string) =>
  str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 96);

type Incoming = {
  title?: string;
  slug?: string;
  excerpt?: string;
  description?: string;
  body?: string;
  htmlContent?: string;
  content?: string;
  subject?: string;
  category?: string;
  author?: string;
  format?: string;
  publishedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
};

export function HtmlUploadTool() {
  const client = useClient({ apiVersion: "2024-01-01" });
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  /** Subjects and authors are shared documents: reuse by deterministic id, create on first sight. */
  const ref = async (type: "subject" | "author", name?: string) => {
    if (!name?.trim()) return undefined;
    const slug = makeSlug(name);
    const _id = `${type}-${slug}`;
    const doc: Record<string, unknown> = { _id, _type: type, slug: { _type: "slug", current: slug } };
    doc[type === "subject" ? "title" : "name"] = name.trim();
    await client.createIfNotExists(doc as { _id: string; _type: string });
    return { _type: "reference" as const, _ref: _id };
  };

  const publish = async (item: Incoming) => {
    const title = item.title || "Untitled Post";
    const slug = item.slug || makeSlug(title);
    const seoDescription = item.seoDescription || item.excerpt || item.description || "";
    // createOrReplace on a stable id: re-uploading the same file updates the post instead of duplicating it.
    await client.createOrReplace({
      _id: `post-${slug}`,
      _type: "post",
      title,
      slug: { _type: "slug", current: slug },
      excerpt: item.excerpt || item.description || seoDescription,
      body: item.body || item.htmlContent || item.content || "",
      subject: await ref("subject", item.subject || item.category || "Insights"),
      writer: await ref("author", item.author),
      format: item.format || "Note",
      publishedAt: item.publishedAt || new Date().toISOString(),
      seoTitle: item.seoTitle || title,
      seoDescription,
      keywords: Array.isArray(item.keywords) ? item.keywords : [],
    });
    return { title, slug };
  };

  const fromHtml = (text: string, fileName: string): Incoming => {
    const doc = new DOMParser().parseFromString(text, "text/html");
    doc.querySelectorAll("nav, header, footer, script, style").forEach((el) => el.remove());
    const meta = (n: string) => doc.querySelector(`meta[name="${n}"]`)?.getAttribute("content")?.trim() || "";
    const h1 = doc.querySelector("h1")?.textContent?.trim();
    const metaTitle = doc.querySelector("title")?.textContent?.trim();
    const title = h1 || metaTitle || fileName.replace(/\.html?$/i, "");
    const firstP = doc.querySelector("p")?.textContent?.trim() || "";
    if (h1) doc.querySelector("h1")?.remove();
    return {
      title,
      excerpt: meta("description") || firstP.slice(0, 220),
      body: (doc.body?.innerHTML || text).trim(),
      subject: meta("category") || undefined,
      author: meta("author") || undefined,
      format: meta("format") || undefined,
      seoTitle: metaTitle || title,
      seoDescription: meta("description"),
      keywords: meta("keywords").split(",").map((k) => k.trim()).filter(Boolean),
    };
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setStatus("Publishing…");
    try {
      const text = await file.text();
      const items: Incoming[] = file.name.toLowerCase().endsWith(".json")
        ? [].concat(JSON.parse(text))
        : [fromHtml(text, file.name)];
      const done: { title: string; slug: string }[] = [];
      for (const item of items) done.push(await publish(item));
      setStatus(`Published ${done.length}: ${done.map((d) => `${d.title} (/newsroom/${d.slug})`).join(", ")}`);
    } catch (err: any) {
      setStatus("Error: " + (err?.message || "Failed to upload file"));
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "60px auto", padding: 32, fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Upload article (.json or .html)</h1>
      <p style={{ opacity: 0.75, marginBottom: 24 }}>
        Drop a <code>.html</code> file (metadata from <code>&lt;meta&gt;</code> tags) or a <code>.json</code> with
        <code> title, excerpt, body, subject, author, format, keywords</code>. Re-uploading the same slug updates the post.
      </p>
      <input
        type="file"
        accept=".json,.html,.htm"
        disabled={loading}
        onChange={handleFile}
        style={{ padding: 16, border: "2px dashed #666", borderRadius: 12, width: "100%", cursor: "pointer" }}
      />
      {status && <div style={{ marginTop: 20, padding: 16, borderRadius: 8, background: "rgba(255,255,255,0.08)" }}>{status}</div>}
    </div>
  );
}
