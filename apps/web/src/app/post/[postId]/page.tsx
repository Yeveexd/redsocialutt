"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import PostCard from "@/components/PostCard";
import { useRequireAuth } from "@/components/useRequireAuth";
import { apiFetch, errorMessage, useCurrentRole, type Post } from "@/lib/api";

export default function PostPage() {
  const { postId } = useParams<{ postId: string }>();
  const router = useRouter();
  const { user, authenticated } = useRequireAuth();
  const { isAdmin } = useCurrentRole();
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    apiFetch<Post>(`/posts/${postId}`)
      .then((p) => active && setPost(p))
      .catch((err) => active && setError(errorMessage(err)));
    return () => {
      active = false;
    };
  }, [authenticated, postId]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <Navbar />
      <main className="max-w-2xl w-full mx-auto px-4 py-6 space-y-4">
        <Link href="/home" className="text-sm font-semibold text-[#065F46] hover:underline">
          ← Volver al inicio
        </Link>
        {error ? (
          <div className="bg-white rounded-2xl p-8 text-center text-sm text-gray-500 border border-gray-200">
            {error}
          </div>
        ) : !post ? (
          <p className="text-center text-sm text-gray-400 py-4">Cargando publicación...</p>
        ) : (
          <PostCard
            post={post}
            currentUserId={user.id}
            isAdmin={isAdmin}
            onChange={setPost}
            onDeleted={() => router.push("/home")}
            onShared={() => router.push("/home")}
            defaultShowComments
          />
        )}
      </main>
    </div>
  );
}
