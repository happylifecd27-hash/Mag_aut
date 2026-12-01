import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  publishedAt: string;
  imageUrl: string;
  imageAlt: string;
  featured: boolean;
  published: boolean;
  updatedAt: string;
};

const postsFile = path.join(process.cwd(), "data", "posts.json");

async function ensurePostsFile() {
  await mkdir(path.dirname(postsFile), { recursive: true });
  try {
    await readFile(postsFile, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    try {
      await writeFile(postsFile, "[]\n", { flag: "wx" });
    } catch (writeError) {
      if ((writeError as NodeJS.ErrnoException).code !== "EEXIST") throw writeError;
    }
  }
}

export async function getAllPosts(): Promise<Post[]> {
  await ensurePostsFile();
  const contents = await readFile(postsFile, "utf8");
  const posts: unknown = JSON.parse(contents);
  if (!Array.isArray(posts)) throw new Error("The posts data file must contain an array.");
  return posts as Post[];
}

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getAllPosts();
  return posts
    .filter((post) => post.published)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  const posts = await getPublishedPosts();
  return posts.find((post) => post.slug === slug);
}

export async function savePost(
  input: Omit<Post, "id" | "updatedAt">,
  id?: string,
): Promise<Post> {
  const posts = await getAllPosts();
  const existingIndex = id ? posts.findIndex((post) => post.id === id) : -1;
  if (id && existingIndex === -1) throw new Error("Article not found.");
  if (posts.some((post) => post.slug === input.slug && post.id !== id)) {
    throw new Error("An article with this URL already exists.");
  }

  const post: Post = {
    ...input,
    id: id ?? randomUUID(),
    updatedAt: new Date().toISOString(),
  };
  if (existingIndex === -1) posts.unshift(post);
  else posts[existingIndex] = post;

  await writePosts(posts);
  return post;
}

export async function deletePost(id: string): Promise<boolean> {
  const posts = await getAllPosts();
  const remaining = posts.filter((post) => post.id !== id);
  if (remaining.length === posts.length) return false;
  await writePosts(remaining);
  return true;
}

async function writePosts(posts: Post[]) {
  await mkdir(path.dirname(postsFile), { recursive: true });
  const temporaryFile = `${postsFile}.${randomUUID()}.tmp`;
  await writeFile(temporaryFile, `${JSON.stringify(posts, null, 2)}\n`, {
    encoding: "utf8",
    flag: "wx",
  });
  await rename(temporaryFile, postsFile);
}
