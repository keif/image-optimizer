'use client';

import { useEffect, useState } from 'react';
import { formatDate } from '@/lib/articles';

interface GitHubIssue {
  id: number;
  number: number;
  title: string;
  html_url: string;
  created_at: string;
  labels: Array<{ name: string }>;
  reactions?: { '+1': number };
  pull_request?: unknown;
}

const REPO_URL = 'https://github.com/keif/image-optimizer';
const REQUEST_URL = `${REPO_URL}/issues/new?labels=enhancement&template=feature_request.md`;
const BUG_URL = `${REPO_URL}/issues/new?labels=bug&template=bug_report.md`;

const FILTERS = [
  { value: 'all', label: 'All', empty: 'Nothing open right now.' },
  { value: 'enhancement', label: 'Features', empty: 'No open feature requests.' },
  { value: 'bug', label: 'Bugs', empty: 'No open bugs.' },
] as const;
type Filter = (typeof FILTERS)[number]['value'];

const matches = (issue: GitHubIssue, filter: Filter) =>
  filter === 'all' || issue.labels.some((label) => label.name === filter);

export default function FeedbackPage() {
  /** null while loading */
  const [issues, setIssues] = useState<GitHubIssue[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    const request = new AbortController();
    // Open issues from GitHub's public API, no sign-in needed.
    fetch('https://api.github.com/repos/keif/image-optimizer/issues?state=open&per_page=50', {
      headers: { Accept: 'application/vnd.github.v3+json' },
      signal: request.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub issues: HTTP ${response.status}`);
        return response.json();
      })
      // This endpoint returns pull requests too.
      .then((data: GitHubIssue[]) => setIssues(data.filter((item) => !item.pull_request)))
      .catch((err) => {
        if (request.signal.aborted) return;
        console.error('Could not load feedback:', err);
        setFailed(true);
      });
    return () => request.abort();
  }, []);

  const shown = issues?.filter((issue) => matches(issue, filter));

  return (
    <div className="wrap py-10 tab:py-14">
      <div className="mx-auto max-w-[760px]">
        <h1 className="text-[clamp(2.1rem,4vw,3.1rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">Feedback</h1>
        <p className="mt-4 text-[19px] text-muted">
          Something broken, or missing? Tell us on GitHub. You&apos;ll need a GitHub account to post or to vote with a
          thumbs-up.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={REQUEST_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ink">
            Request a feature
          </a>
          <a href={BUG_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            Report a bug
          </a>
        </div>

        <h2 className="mt-14 text-3xl font-extrabold tracking-[-0.02em]">What&apos;s open</h2>

        {failed ? (
          <div role="alert" className="note mt-5 bg-bad-bg">
            <strong className="block">We couldn&apos;t load the list from GitHub.</strong>
            Reload the page to try again, or{' '}
            <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer" className="text-link">
              see it on GitHub
            </a>
            .
          </div>
        ) : !issues || !shown ? (
          <p role="status" className="mt-5 text-muted">
            Loading the list from GitHub…
          </p>
        ) : (
          <>
            <div role="group" aria-label="Show" className="mt-5 flex flex-wrap gap-2">
              {FILTERS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  className="toggle tabular-nums"
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {label} ({issues.filter((issue) => matches(issue, value)).length})
                </button>
              ))}
            </div>

            {shown.length === 0 ? (
              <p className="note mt-5">{FILTERS.find(({ value }) => value === filter)?.empty}</p>
            ) : (
              <ul className="mt-5 space-y-3">
                {shown.map((issue) => {
                  const votes = issue.reactions?.['+1'] ?? 0;
                  return (
                    <li
                      key={issue.id}
                      className="relative rounded-panel border bg-raised p-5 has-[a:hover]:border-line-strong"
                    >
                      <h3 className="font-bold break-words">
                        {/* The link covers the whole card. */}
                        <a
                          href={issue.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="after:absolute after:inset-0 after:rounded-panel hover:underline"
                        >
                          {issue.title}
                        </a>
                      </h3>
                      <p className="mt-1 text-sm text-muted tabular-nums">
                        #{issue.number} · opened {formatDate(issue.created_at)}
                        {votes > 0 && ` · ${votes} ${votes === 1 ? 'vote' : 'votes'}`}
                      </p>
                      {issue.labels.length > 0 && (
                        <ul aria-label="Labels" className="mt-3 flex flex-wrap gap-1.5">
                          {issue.labels.map(({ name }) => (
                            <li key={name} className="rounded-full bg-panel px-[11px] py-[5px] text-xs font-bold">
                              {name}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <p className="mt-6">
              <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer" className="text-link">
                See everything on GitHub
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
