import Link from "next/link";
import Image from "next/image";
import type { Category, Post } from "@/types/database";
import { formatDateId } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PostsArchiveViewProps {
  type: "news" | "article";
  title: string;
  description: string;
  categories: Category[];
  posts: Post[];
  activeCategorySlug?: string;
}

export function PostsArchiveView({
  type,
  title,
  description,
  categories,
  posts,
  activeCategorySlug,
}: PostsArchiveViewProps) {
  const basePath = type === "news" ? "/berita" : "/artikel";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b-2 border-[#172554] pb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#991B1B]">
          Publikasi Resmi
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-[#172554] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">{description}</p>
      </div>

      {/* Filter Kategori */}
      <div className="flex flex-wrap gap-2">
        <Link
          href={basePath}
          className={cn(
            "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
            !activeCategorySlug
              ? "bg-[#991B1B] text-white"
              : "border border-slate-200 bg-white text-[#172554] hover:border-[#991B1B]"
          )}
        >
          Semua
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`${basePath}?kategori=${cat.slug}`}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
              activeCategorySlug === cat.slug
                ? "bg-[#991B1B] text-white"
                : "border border-slate-200 bg-white text-[#172554] hover:border-[#991B1B]"
            )}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-[#F3F4F6] py-12 text-center text-sm text-slate-500">
          Belum ada {title.toLowerCase()} yang dipublikasikan pada kategori ini.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-md"
            >
              <Link
                href={`${basePath}/${post.slug}`}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3F4F6]"
              >
                {post.featured_image ? (
                  <Image
                    src={post.featured_image}
                    alt={post.title}
                    fill
                    unoptimized
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs font-semibold text-slate-400">
                    SUARA VAY
                  </div>
                )}
              </Link>
              <div className="flex flex-1 flex-col p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-[#991B1B]">
                    {post.category?.name || title}
                  </span>
                  <span>
                    {post.published_at ? formatDateId(post.published_at) : ""}
                  </span>
                </div>
                <h2 className="text-base font-bold leading-snug text-[#172554] group-hover:text-[#991B1B]">
                  <Link href={`${basePath}/${post.slug}`}>{post.title}</Link>
                </h2>
                {post.excerpt && (
                  <p className="line-clamp-2 text-sm text-slate-600">
                    {post.excerpt}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}