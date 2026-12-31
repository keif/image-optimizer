import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import Link from 'next/link';
import ArticleDrop from './ArticleDrop';
import TrackedLink from './TrackedLink';
import { findArticle, formatDate, headingIds, type ArticleSlug } from '@/lib/articles';

const TOOLS = {
  images: { href: '/', heading: 'Try it on your own image', text: 'Compare the result with your original before you keep it.', button: 'Squish an image' },
  sprites: { href: '/spritesheet', heading: 'Pack your own sprites', text: 'Drop them in and get one sheet, plus the coordinates your game or CSS needs.', button: 'Pack sprites' },
};

interface ArticleLayoutProps {
  slug: ArticleSlug;
  lead: ReactNode;
  tool: keyof typeof TOOLS;
  related?: ArticleSlug[];
  /** The article itself. Each h2 at the top level gets an id and a line in the contents. */
  children: ReactNode;
}

const textOf = (node: ReactNode): string =>
  Children.toArray(node)
    .map((n) => (isValidElement<{ children?: ReactNode }>(n) ? textOf(n.props.children) : String(n)))
    .join('');

const isHeading = (node: ReactNode): node is ReactElement<{ id?: string; children?: ReactNode }> =>
  isValidElement(node) && node.type === 'h2';

export default function ArticleLayout({ slug, lead, tool, related = [], children }: ArticleLayoutProps) {
  const { title, date, readTime, category } = findArticle(slug);
  const { href, heading, text, button } = TOOLS[tool];

  const nodes = Children.toArray(children);
  const headings = nodes.filter(isHeading).map((h) => textOf(h.props.children));
  const ids = headingIds(headings);
  let next = 0;
  const body = nodes.map((node) => (isHeading(node) ? cloneElement(node, { id: ids[next++] }) : node));

  return (
    <div className="wrap grid justify-center gap-14 py-10 tab:py-14 desk:grid-cols-[minmax(0,680px)_260px] desk:gap-16">
      <div className="min-w-0">
        <article className="article">
          <Link href="/articles" className="text-base">
            All guides
          </Link>
          <header className="mt-8 mb-10">
            <h1>{title}</h1>
            <p className="text-[19px] text-muted">{lead}</p>
            <p className="text-sm font-medium text-muted">
              {category} · {readTime} · <time dateTime={date}>{formatDate(date)}</time>
            </p>
          </header>
          {body}
        </article>

        <section aria-labelledby="try-it" className="mt-14 rounded-panel bg-panel p-6 tab:p-8">
          <h2 id="try-it" className="text-2xl font-extrabold">
            {heading}
          </h2>
          <p className="mt-1 mb-5 text-muted">{text}</p>
          <TrackedLink event="article_tool_clicked" eventData={{ article: slug }} href={href} className="btn btn-primary">
            {button}
          </TrackedLink>
        </section>

        {related.length > 0 && (
          <nav aria-labelledby="read-next" className="mt-12">
            <h2 id="read-next" className="text-2xl font-extrabold">
              Read next
            </h2>
            <ul className="mt-3 space-y-2">
              {related.map((s) => (
                <li key={s}>
                  <Link href={`/articles/${s}`} className="text-link">
                    {findArticle(s).title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <aside className="desk:sticky desk:top-8 desk:max-h-[calc(100vh-4rem)] desk:self-start desk:overflow-y-auto">
        <ArticleDrop article={slug} />
        {/* Stacked below the article on small screens, contents would only point back up. */}
        <nav aria-labelledby="on-this-page" className="mt-8 hidden desk:block">
          <h2 id="on-this-page" className="text-[13px] font-bold text-muted">
            On this page
          </h2>
          <ul className="mt-2 space-y-2 text-sm leading-snug">
            {headings.map((h, i) => (
              <li key={ids[i]}>
                <a href={`#${ids[i]}`} className="hover:underline">
                  {h}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </div>
  );
}
