import { permanentRedirect, notFound } from 'next/navigation';
import { getPosts } from '../../../lib/blog';

export const dynamic = 'force-dynamic';

// Old links looked like /blog/view?id=<id>. Send them to the permanent /blog/<slug> address.
export default async function OldBlogLink({ searchParams }) {
  const { id } = await searchParams;
  const post = id && (await getPosts()).find((p) => p._id === id);
  if (!post) notFound();
  permanentRedirect(`/blog/${post.slug}`);
}
