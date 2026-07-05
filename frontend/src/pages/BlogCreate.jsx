import React, { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { Image, Video, Plus, X, ArrowLeft, Loader2 } from "lucide-react";

export default function BlogCreate() {
  const { api, user } = useApp();
  const nav = useNavigate();
  const fileInput = useRef(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrls, setImageUrls] = useState([]);
  const [videoUrls, setVideoUrls] = useState([]);
  const [videoInput, setVideoInput] = useState("");
  const [loading, setLoading] = useState(false);

  if (!user) return <div className="pt-32 container-x">Sign in required.</div>;

  const uploadFile = async (file) => {
    const form = new FormData();
    form.append("file", file);
    const r = await api.post("/upload", form);
    return r.data.url;
  };

  const handleFiles = async (files) => {
    setLoading(true);
    try {
      const urls = await Promise.all(Array.from(files).map(f => uploadFile(f)));
      setImageUrls(p => [...p, ...urls]);
      toast.success(`${urls.length} image(s) uploaded`);
    } catch { toast.error("Upload failed"); }
    setLoading(false);
  };

  const addVideo = () => {
    const v = videoInput.trim();
    if (!v) return;
    setVideoUrls(p => [...p, v]);
    setVideoInput("");
  };

  const submit = async () => {
    if (!title.trim()) { toast.error("Title is required"); return; }
    if (!content.trim()) { toast.error("Content is required"); return; }
    setLoading(true);
    try {
      await api.post("/blogs", { title, content, location, image_urls: imageUrls, video_urls: videoUrls });
      toast.success("Posted!");
      nav("/blog");
    } catch (e) { toast.error(e.response?.data?.detail || "Failed to post"); }
    setLoading(false);
  };

  return (
    <div className="pt-32 pb-24 container-x max-w-3xl mx-auto">
      <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-[color:var(--muted)] hover:text-[color:var(--ink)] mb-6">
        <ArrowLeft size={14}/> Back to blog
      </Link>

      <div className="eyebrow">Share your story</div>
      <h1 className="font-display text-5xl mt-2">Write about your journey</h1>

      <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 mt-8 space-y-5">
        <div>
          <label className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">Title</label>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="A day at Tiger Hill..."
            className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-lg font-display outline-none focus:border-[color:var(--tea)]"/>
        </div>

        <div>
          <label className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">Location</label>
          <input value={location} onChange={e => setLocation(e.target.value)} placeholder="Darjeeling, West Bengal"
            className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[color:var(--tea)]"/>
        </div>

        <div>
          <label className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">Your story</label>
          <textarea value={content} onChange={e => setContent(e.target.value)} rows={10}
            placeholder="Describe your experience — the misty mornings, the tea gardens, the mountain views..."
            className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[color:var(--tea)] resize-y"/>
        </div>

        <div>
          <label className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">Images</label>
          <input ref={fileInput} type="file" accept="image/*" multiple className="hidden"
            onChange={e => e.target.files.length && handleFiles(e.target.files)}/>
          <div className="mt-2 flex flex-wrap gap-3">
            {imageUrls.map((url, i) => (
              <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-200">
                <img src={url} className="w-full h-full object-cover" alt=""/>
                <button onClick={() => setImageUrls(p => p.filter((_, j) => j !== i))}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/50 text-white flex items-center justify-center"><X size={10}/></button>
              </div>
            ))}
            <button type="button" onClick={() => fileInput.current.click()} disabled={loading}
              className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-[color:var(--muted)] hover:border-[color:var(--tea)] hover:text-[color:var(--tea)] transition-colors">
              {loading ? <Loader2 size={18} className="animate-spin"/> : <><Image size={18}/><span className="text-[10px] mt-1">Add</span></>}
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">Video links (YouTube, Vimeo embed URLs)</label>
          <div className="flex gap-2 mt-1">
            <input value={videoInput} onChange={e => setVideoInput(e.target.value)}
              placeholder="https://www.youtube.com/embed/..."
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[color:var(--tea)]"
              onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addVideo())}/>
            <button onClick={addVideo} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"><Plus size={16}/></button>
          </div>
          {videoUrls.map((v, i) => (
            <div key={i} className="flex items-center gap-2 mt-2 text-sm bg-gray-50 rounded-xl px-3 py-2">
              <Video size={14} className="text-[color:var(--tea)]"/>
              <span className="flex-1 truncate text-[color:var(--ink2)]">{v}</span>
              <button onClick={() => setVideoUrls(p => p.filter((_, j) => j !== i))} className="text-red-400"><X size={14}/></button>
            </div>
          ))}
        </div>

        <button onClick={submit} disabled={loading} className="btn-primary w-full justify-center">
          {loading && <Loader2 size={16} className="animate-spin"/>} Publish your story
        </button>
      </div>
    </div>
  );
}
