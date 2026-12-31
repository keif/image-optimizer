import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sprite Sheet Packer - Squish',
  description:
    'Pack loose images into one sprite sheet and export coordinates as JSON, CSS, Sparrow XML, Unity, Godot or Cocos2d. Free and open source.',
};

export default function SpritesheetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
