import { notFound } from 'next/navigation';

// Any unknown path under a locale shows the localised "Page not found".
export default function CatchAllPage() {
  notFound();
}
