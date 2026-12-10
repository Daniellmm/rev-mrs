/**
 * `generateStaticParams` for a `[slug]` page. With Cache Components it must return at least one
 * param, so an empty list gives a placeholder that the page answers with `notFound()`.
 */
export function slugParams(slugs: string[]): { slug: string }[] {
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "__none__" }];
}
