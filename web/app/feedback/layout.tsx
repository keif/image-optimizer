import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Feedback - Squish',
  description: 'Request a feature, report a bug, and see what other people have asked for.',
};

export default function FeedbackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
