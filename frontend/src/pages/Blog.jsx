import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Heart, MessageCircle, MapPin, Clock, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";

const stripHtml = (value = "") => value.replace(/<[^>]+>/g, "");

export default function Blog() {
  const { api, user } = useApp();
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const perPage = 12;

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    api.get(`/blogs?page=${page}&per_page=${perPage}`).then(r => {
      if (!active) return;
      setPosts(Array.isArray(r.data.items) ? r.data.items : []);
      setTotal(Number(r.data.total) || 0);
    }).catch(() => {
      if (!active) return;
      setPosts([]);
      setTotal(0);
      setError("We could not load travel stories right now.");
      toast.error("Could not load blog posts");
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, [api, page]);

  const pages = Math.ceil(total / perPage);

  return (
    <div className="pt-32 pb-24 container-x">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="eyebrow">Travel Stories</div>
          <h1 className="font-display text-5xl sm:text-6xl mt-3">Blog</h1>
          <p className="text-[color:var(--ink2)] mt-3 max-w-xl">Real stories from real travellers — share your Darjeeling experience with the world.</p>
        </div>
        {user && (
          <Link to="/blog/new" className="btn-primary">
            <Plus size={16}/> Share your story
          </Link>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-24 text-[color:var(--muted)]">
          <Loader2 size={18} className="animate-spin"/> Loading stories...
        </div>
      )}

      {error && !loading && (
        <div className="text-center py-24 text-[color:var(--muted)]">
          <div className="font-display text-3xl">Stories are unavailable</div>
          <p className="mt-2">{error}</p>
        </div>
      )}

      {!loading && !error && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
        {posts.map(p => (
          <Link key={p.id} to={`/blog/${p.id}`} className="bg-white rounded-3xl overflow-hidden border border-gray-100 card-hover block">
            {p.image_urls?.[0] && (
              <div className="aspect-[16/9] overflow-hidden">
                <img src={p.image_urls[0]} className="w-full h-full object-cover" alt={p.title}/>
              </div>
            )}
            <div className="p-5">
              <h3 className="font-display text-2xl line-clamp-2">{p.title}</h3>
              <p className="text-sm text-[color:var(--ink2)] mt-2 line-clamp-2">{stripHtml(p.content).slice(0, 120)}</p>
              <div className="flex items-center gap-3 text-xs text-[color:var(--ink2)] mt-4">
                {p.location && <span className="flex items-center gap-1"><MapPin size={12}/> {p.location}</span>}
                <span className="flex items-center gap-1"><Clock size={12}/> {new Date(p.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-50 text-xs text-[color:var(--muted)]">
                <span className="flex items-center gap-1"><Heart size={12}/> {p.likes_count || 0}</span>
                <span className="flex items-center gap-1"><MessageCircle size={12}/> {p.comments_count || 0}</span>
                <span className="ml-auto text-[color:var(--tea)]">by {p.author_name}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="text-center py-24 text-[color:var(--muted)]">
          <div className="font-display text-3xl">No stories yet</div>
          <p className="mt-2">Be the first to share your Darjeeling experience!</p>
        </div>
      )}

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-12">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-10 h-10 rounded-full text-sm ${page === p ? "bg-[color:var(--forest)] text-white" : "bg-white border border-gray-200 hover:border-[color:var(--tea)]"}`}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
}
