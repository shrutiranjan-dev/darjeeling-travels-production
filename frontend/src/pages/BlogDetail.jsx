import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useApp } from "@/context/AppContext";
import {
  ArrowLeft,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CloudSun,
  Copy,
  Facebook,
  Heart,
  Languages,
  Loader2,
  MapPin,
  MessageCircle,
  Mountain,
  Send,
  Share2,
  Sparkles,
  Star,
  Trash2,
  Twitter,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";

const fileVideoPattern = /\.(mp4|webm|ogg)(\?.*)?$/i;
const embedVideoPattern = /youtube\.com\/embed|player\.vimeo\.com/i;
const htmlPattern = /<[^>]+>/g;

const isFileVideo = (url = "") => fileVideoPattern.test(url);
const isEmbedVideo = (url = "") => embedVideoPattern.test(url);
const stripHtml = (value = "") => value.replace(htmlPattern, " ").replace(/\s+/g, " ").trim();
const formatDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "";

const fadeUp = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] },
};

function getReadingStats(post) {
  const words = stripHtml(post?.content || "").split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 190));
  const days = Math.max(2, Math.min(6, Math.ceil(words / 230)));
  return { words, minutes, duration: `${days} day${days > 1 ? "s" : ""}` };
}

function createSlug(value, index) {
  const slug = stripHtml(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return slug || `section-${index + 1}`;
}

function parseContent(content = "") {
  if (typeof window === "undefined" || !content) return [];
  const doc = new DOMParser().parseFromString(content, "text/html");
  const nodes = Array.from(doc.body.children);
  const sections = [];

  nodes.forEach((node) => {
    const tag = node.tagName.toLowerCase();
    if ((tag === "h2" || tag === "h3") || sections.length === 0) {
      if (tag === "h2" || tag === "h3") {
        sections.push({ heading: node.textContent || "Story", html: "", level: tag });
      } else {
        sections.push({ heading: "Arrival", html: "", level: "h2" });
        sections[0].html += node.outerHTML;
      }
      return;
    }

    sections[sections.length - 1].html += node.outerHTML;
  });

  return sections.map((section, index) => ({
    ...section,
    id: createSlug(section.heading, index),
    title: stripHtml(section.heading),
  }));
}

function shareUrl(platform, url, title) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  if (platform === "facebook") return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  if (platform === "twitter") return `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
  if (platform === "whatsapp") return `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`;
  return url;
}

function ReadingProgressBar({ activeTitle, readingTime }) {
  const { scrollYProgress } = useScroll();
  const width = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const percent = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    const unsubscribe = percent.on("change", (value) => setScrollPercent(Math.round(value)));
    return () => unsubscribe();
  }, [percent]);

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] pointer-events-none">
      <motion.div className="h-1 bg-[color:var(--sunrise)] shadow-[0_0_18px_rgba(224,122,95,0.45)]" style={{ width }} />
      <div className="hidden lg:flex absolute right-6 top-3 items-center gap-3 rounded-full bg-white/80 backdrop-blur-xl border border-white/70 px-4 py-2 text-[11px] text-[color:var(--muted)] shadow-lg">
        <span className="text-[color:var(--tea)]">{scrollPercent}%</span>
        <span className="divider-dot" />
        <span className="max-w-[170px] truncate">{activeTitle || "Travel Story"}</span>
        <span className="divider-dot" />
        <span>{Math.max(1, readingTime - Math.floor((scrollPercent / 100) * readingTime))} min left</span>
      </div>
    </div>
  );
}

function PremiumHero({ post, stats, heroImage, y, scale }) {
  return (
    <section className="relative min-h-[74vh] overflow-hidden bg-[color:var(--forest)] text-white">
      <motion.img
        src={heroImage}
        alt={post.title}
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
        style={{ y, scale }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/80" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(242,204,143,0.22),transparent_28%),radial-gradient(circle_at_80%_70%,rgba(27,59,43,0.42),transparent_34%)]" />

      <motion.div
        className="relative z-10 container-x min-h-[74vh] flex items-end pb-28 pt-36"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <div className="max-w-5xl">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-white transition-colors">
            <ArrowLeft size={15} /> Stories
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.22em]">Travel Story</span>
            {post.location && <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/85"><MapPin size={14} /> {post.location}</span>}
          </div>
          <h1 className="font-display mt-6 text-5xl sm:text-6xl lg:text-7xl leading-[0.94] max-w-5xl">{post.title}</h1>
          <p className="mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-white/78">{stripHtml(post.content).slice(0, 170)}...</p>
          <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-white/78">
            <span className="inline-flex items-center gap-2"><CalendarDays size={15} /> {formatDate(post.created_at)}</span>
            {post.updated_at && <span>Updated {formatDate(post.updated_at)}</span>}
            <span className="inline-flex items-center gap-2"><Mountain size={15} /> {stats.duration} journey</span>
            <span>{stats.minutes} min read</span>
            <span>By {post.author_name}</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function FloatingArticleHeader({ post, stats, liked, onLike, onShare, onDelete, canDelete }) {
  return (
    <motion.section className="container-x relative z-20 -mt-16" {...fadeUp}>
      <div className="glass rounded-[2rem] p-4 sm:p-6 lg:p-7 flex flex-col lg:flex-row lg:items-center gap-6">
        <div className="flex items-center gap-4 flex-1">
          <img
            src={post.author_avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${post.author_name}`}
            alt={post.author_name}
            className="w-14 h-14 rounded-full border border-white shadow-sm bg-white"
            loading="lazy"
          />
          <div>
            <div className="text-sm text-[color:var(--muted)]">Written by</div>
            <div className="font-display text-2xl leading-none">{post.author_name}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:min-w-[520px]">
          <MetaPill label="Published" value={formatDate(post.created_at)} />
          <MetaPill label="Read" value={`${stats.minutes} min`} />
          <MetaPill label="Trip" value={stats.duration} />
          <MetaPill label="Weather" value="Misty cool" />
        </div>
        <div className="flex items-center gap-2">
          <button aria-label="Choose language" className="w-11 h-11 rounded-full bg-white/70 border border-white flex items-center justify-center hover:bg-white transition-colors">
            <Languages size={17} />
          </button>
          <button aria-label={liked ? "Remove bookmark" : "Bookmark story"} onClick={onLike} className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${liked ? "bg-red-50 border-red-200 text-red-500" : "bg-white/70 border-white hover:bg-white"}`}>
            <Bookmark size={17} fill={liked ? "currentColor" : "none"} />
          </button>
          <button aria-label="Share story" onClick={onShare} className="w-11 h-11 rounded-full bg-[color:var(--forest)] text-white flex items-center justify-center hover:bg-[color:var(--tea)] transition-colors">
            <Share2 size={17} />
          </button>
          {canDelete && (
            <button aria-label="Delete story" onClick={onDelete} className="w-11 h-11 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors">
              <Trash2 size={17} />
            </button>
          )}
        </div>
      </div>
    </motion.section>
  );
}

function MetaPill({ label, value }) {
  return (
    <div className="rounded-2xl bg-white/60 border border-white px-4 py-3">
      <div className="text-[10px] uppercase tracking-[0.2em] text-[color:var(--muted)]">{label}</div>
      <div className="mt-1 text-sm font-medium text-[color:var(--ink)]">{value}</div>
    </div>
  );
}

function StickyTableOfContents({ sections, activeSection }) {
  const [open, setOpen] = useState(false);

  const handleClick = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setOpen(false);
  };

  return (
    <>
      <div className="lg:hidden mb-8">
        <button onClick={() => setOpen(!open)} className="w-full glass rounded-2xl px-5 py-4 flex items-center justify-between text-sm font-medium">
          Article guide <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="mt-2 rounded-2xl bg-white border border-gray-100 p-3 shadow-lg">
            {sections.map((section) => (
              <button key={section.id} onClick={() => handleClick(section.id)} className="block w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-[color:var(--subtle)]">
                {section.title}
              </button>
            ))}
          </div>
        )}
      </div>
      <aside className="hidden lg:block sticky top-28 self-start">
        <div className="rounded-[1.5rem] bg-white/80 border border-gray-100 shadow-sm p-5">
          <div className="eyebrow">Contents</div>
          <div className="mt-5 space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => handleClick(section.id)}
                className={`block w-full text-left border-l-2 pl-3 py-1.5 text-sm transition-colors ${activeSection === section.id ? "border-[color:var(--sunrise)] text-[color:var(--forest)]" : "border-gray-100 text-[color:var(--muted)] hover:text-[color:var(--ink)]"}`}
              >
                {section.title}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}

function FloatingShareRail({ title, liked, onLike }) {
  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied");
  };

  return (
    <div className="hidden xl:flex fixed left-6 top-1/2 -translate-y-1/2 z-30 flex-col gap-2">
      <ShareButton label="Share on Facebook" href={shareUrl("facebook", window.location.href, title)}><Facebook size={17} /></ShareButton>
      <ShareButton label="Share on X" href={shareUrl("twitter", window.location.href, title)}><Twitter size={17} /></ShareButton>
      <ShareButton label="Share on WhatsApp" href={shareUrl("whatsapp", window.location.href, title)}><Send size={17} /></ShareButton>
      <button aria-label="Copy link" onClick={copyLink} className="w-11 h-11 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center hover:-translate-y-0.5 transition-transform"><Copy size={17} /></button>
      <button aria-label="Bookmark story" onClick={onLike} className={`w-11 h-11 rounded-full border shadow-sm flex items-center justify-center hover:-translate-y-0.5 transition-transform ${liked ? "bg-red-50 border-red-200 text-red-500" : "bg-white border-gray-100"}`}><Heart size={17} fill={liked ? "currentColor" : "none"} /></button>
    </div>
  );
}

function ShareButton({ label, href, children }) {
  return (
    <a aria-label={label} href={href} target="_blank" rel="noreferrer" className="w-11 h-11 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center hover:-translate-y-0.5 transition-transform">
      {children}
    </a>
  );
}

function PullQuote() {
  return (
    <motion.figure className="my-14 rounded-[2rem] bg-[color:var(--forest)] text-white px-7 sm:px-12 py-12 text-center relative overflow-hidden" {...fadeUp}>
      <div className="absolute inset-0 grain opacity-60" />
      <blockquote className="relative font-display text-3xl sm:text-5xl leading-tight max-w-3xl mx-auto">
        "Darjeeling is not just a destination. It is where clouds become memories."
      </blockquote>
    </motion.figure>
  );
}

function TravelInfoCard({ type = "tip", title, children }) {
  const icons = {
    tip: Sparkles,
    gem: Star,
    food: Utensils,
    weather: CloudSun,
    checklist: CheckCircle2,
  };
  const Icon = icons[type] || Sparkles;

  return (
    <motion.div className="rounded-[1.75rem] bg-white border border-gray-100 shadow-[0_20px_70px_rgba(20,33,26,0.08)] p-6 sm:p-7 hover:-translate-y-1 transition-transform" {...fadeUp}>
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-[color:var(--subtle)] text-[color:var(--forest)] flex items-center justify-center"><Icon size={18} /></div>
        <h3 className="font-display text-3xl">{title}</h3>
      </div>
      <div className="mt-4 text-[color:var(--ink2)] leading-relaxed">{children}</div>
    </motion.div>
  );
}

function PremiumImageGallery({ images, title }) {
  if (!images?.length) return null;
  const [hero, ...rest] = images;

  return (
    <motion.section className="my-12" {...fadeUp}>
      <div className="group rounded-[2rem] overflow-hidden shadow-[0_30px_90px_rgba(20,33,26,0.14)] bg-[color:var(--subtle)]">
        <img src={hero} alt={`${title} landscape`} className="w-full aspect-[16/8] object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
      </div>
      {rest.length > 0 && (
        <div className="mt-5 grid grid-cols-2 md:grid-cols-3 gap-4">
          {rest.slice(0, 6).map((url, index) => (
            <div key={url} className={`group rounded-[1.5rem] overflow-hidden bg-[color:var(--subtle)] shadow-sm ${index === 0 ? "md:row-span-2" : ""}`}>
              <img src={url} alt={`${title} gallery ${index + 1}`} className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${index === 0 ? "h-full min-h-[280px]" : "aspect-[4/3]"}`} loading="lazy" />
            </div>
          ))}
        </div>
      )}
      <p className="mt-3 text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">Scenes from the journey</p>
    </motion.section>
  );
}

function PremiumVideoGallery({ videos }) {
  if (!videos?.length) return null;
  return (
    <motion.section className="my-12 grid gap-5" {...fadeUp}>
      {videos.map((url, index) => (
        <div key={url} className="rounded-[2rem] overflow-hidden aspect-video shadow-[0_24px_80px_rgba(20,33,26,0.12)] bg-black">
          {isFileVideo(url) ? (
            <video src={url} className="w-full h-full object-cover" controls playsInline preload="metadata" />
          ) : isEmbedVideo(url) ? (
            <iframe src={url} className="w-full h-full" allowFullScreen title={`Travel video ${index + 1}`} />
          ) : (
            <a href={url} target="_blank" rel="noreferrer" className="w-full h-full flex items-center justify-center bg-gray-50 text-sm text-[color:var(--tea)] underline">
              Open video
            </a>
          )}
        </div>
      ))}
    </motion.section>
  );
}

function EditorialContent({ sections, images, videos }) {
  if (!sections.length) return null;

  return (
    <article className="min-w-0">
      {sections.map((section, index) => (
        <section key={section.id} id={section.id} className="scroll-mt-28 mb-12">
          <motion.div className="max-w-[760px]" {...fadeUp}>
            <div className="eyebrow">Chapter {String(index + 1).padStart(2, "0")}</div>
            <h2 className="font-display mt-3 text-4xl sm:text-5xl leading-tight text-[color:var(--ink)]">{section.title}</h2>
            <div className="mt-6 text-lg leading-[1.9] text-[color:var(--ink2)] [&_p]:mb-6 [&_strong]:text-[color:var(--ink)] [&_h3]:font-display [&_h3]:text-3xl [&_h3]:text-[color:var(--ink)]" dangerouslySetInnerHTML={{ __html: section.html }} />
          </motion.div>

          {index === 0 && <PremiumImageGallery images={images.slice(0, 4)} title={section.title} />}
          {index === 1 && <PullQuote />}
          {index === 1 && (
            <div className="grid md:grid-cols-2 gap-5 my-10">
              <TravelInfoCard title="Travel Tip">Begin early, keep the itinerary soft, and leave room for fog delays. The hills reward slower mornings.</TravelInfoCard>
              <TravelInfoCard type="weather" title="Best Time">Clear mountain views are strongest from October to March, while summer brings lush tea gardens.</TravelInfoCard>
            </div>
          )}
          {index === 2 && images.length > 4 && <PremiumImageGallery images={images.slice(4)} title={section.title} />}
          {index === 2 && (
            <TravelInfoCard type="food" title="Local Food Note">Keep time for momos, thukpa, butter tea, and a quiet tea tasting. The food is part of the route.</TravelInfoCard>
          )}
          {index === sections.length - 2 && (
            <TravelInfoCard type="checklist" title="Packing Checklist">
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                {["Layered jacket", "Comfortable shoes", "Photo backup", "Reusable bottle", "Motion sickness tablets", "Cash for small shops"].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-[color:var(--tea)]" /> {item}</span>
                ))}
              </div>
            </TravelInfoCard>
          )}
          {index === sections.length - 1 && <PremiumVideoGallery videos={videos} />}
        </section>
      ))}
    </article>
  );
}

function AuthorProfileCard({ post }) {
  return (
    <motion.div className="rounded-[2rem] bg-white border border-gray-100 shadow-sm p-6" {...fadeUp}>
      <img src={post.author_avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${post.author_name}`} alt={post.author_name} className="w-16 h-16 rounded-full bg-[color:var(--subtle)]" loading="lazy" />
      <h3 className="font-display text-3xl mt-4">{post.author_name}</h3>
      <p className="mt-3 text-sm leading-relaxed text-[color:var(--ink2)]">A Darjeeling traveller sharing field notes, family discoveries, and small details that make the hills linger.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-[color:var(--subtle)] p-3"><div className="text-[color:var(--muted)] text-xs">Articles</div><div className="font-medium">12</div></div>
        <div className="rounded-2xl bg-[color:var(--subtle)] p-3"><div className="text-[color:var(--muted)] text-xs">Focus</div><div className="font-medium">Family travel</div></div>
      </div>
      <button className="btn-outline w-full justify-center mt-5 text-sm">Follow Author</button>
    </motion.div>
  );
}

function Sidebar({ post, related, stats }) {
  return (
    <aside className="hidden xl:block space-y-5 sticky top-28 self-start">
      <AuthorProfileCard post={post} />
      <div className="rounded-[2rem] bg-white border border-gray-100 shadow-sm p-6">
        <div className="eyebrow">Quick Facts</div>
        <div className="mt-5 space-y-3 text-sm text-[color:var(--ink2)]">
          <div className="flex justify-between gap-4"><span>Trip length</span><strong className="text-[color:var(--ink)]">{stats.duration}</strong></div>
          <div className="flex justify-between gap-4"><span>Difficulty</span><strong className="text-[color:var(--ink)]">Easy</strong></div>
          <div className="flex justify-between gap-4"><span>Best for</span><strong className="text-[color:var(--ink)]">Families</strong></div>
          <div className="flex justify-between gap-4"><span>Weather</span><strong className="text-[color:var(--ink)]">Cool mist</strong></div>
        </div>
      </div>
      {related.length > 0 && (
        <div className="rounded-[2rem] bg-white border border-gray-100 shadow-sm p-6">
          <div className="eyebrow">Latest Stories</div>
          <div className="mt-5 space-y-4">
            {related.slice(0, 3).map((item) => (
              <Link key={item.id} to={`/blog/${item.id}`} className="group flex gap-3">
                {item.image_urls?.[0] && <img src={item.image_urls[0]} alt={item.title} className="w-16 h-16 rounded-2xl object-cover" loading="lazy" />}
                <div>
                  <div className="font-medium leading-snug group-hover:text-[color:var(--tea)] transition-colors">{item.title}</div>
                  <div className="text-xs text-[color:var(--muted)] mt-1">{formatDate(item.created_at)}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}

function RelatedArticlesSection({ related }) {
  if (!related.length) return null;
  return (
    <section className="container-x py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Continue Reading</div>
          <h2 className="font-display text-4xl sm:text-5xl mt-2">More stories from the hills</h2>
        </div>
        <Link to="/blog" className="hidden sm:inline-flex text-sm text-[color:var(--tea)] hover:underline">View all stories</Link>
      </div>
      <div className="mt-8 grid md:grid-cols-3 gap-5">
        {related.slice(0, 3).map((item) => (
          <Link key={item.id} to={`/blog/${item.id}`} className="group relative overflow-hidden rounded-[2rem] min-h-[320px] shadow-[0_20px_70px_rgba(20,33,26,0.12)]">
            <img src={item.image_urls?.[0]} alt={item.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <span className="rounded-full bg-white/15 border border-white/20 backdrop-blur-md px-3 py-1 text-[10px] uppercase tracking-[0.2em]">Travel Story</span>
              <h3 className="font-display text-3xl leading-tight mt-4">{item.title}</h3>
              <div className="mt-3 text-xs text-white/75">{formatDate(item.created_at)} - {getReadingStats(item).minutes} min read</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function PremiumCTASection() {
  return (
    <section className="container-x pb-20">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-[color:var(--forest)] text-white px-7 sm:px-12 py-14 sm:py-16">
        <div className="absolute inset-0 grain" />
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[color:var(--gold)]/20 blur-3xl" />
        <div className="relative max-w-3xl">
          <div className="eyebrow text-white/70">Plan the next chapter</div>
          <h2 className="font-display text-4xl sm:text-6xl mt-3">Ready to Explore Darjeeling?</h2>
          <p className="mt-5 text-white/75 text-lg leading-relaxed">Turn the story into your own route with curated packages, trusted drivers, and an AI planner tuned for the hills.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/packages" className="btn-primary bg-white text-[color:var(--forest)] hover:bg-[color:var(--subtle)]">Explore Packages</Link>
            <Link to="/vehicles" className="btn-outline border-white text-white bg-transparent hover:bg-white/10">Book a Driver</Link>
            <Link to="/ai-planner" className="btn-outline border-white text-white bg-transparent hover:bg-white/10">Talk with AI Planner</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function CommentsSection({ post, comments, user, commentText, setCommentText, addComment }) {
  return (
    <section className="max-w-4xl mx-auto mt-16 rounded-[2rem] bg-white border border-gray-100 p-6 sm:p-8 shadow-sm">
      <h3 className="font-display text-3xl flex items-center gap-2">
        <MessageCircle size={20}/> Comments ({post.comments_count || 0})
      </h3>

      {user ? (
        <div className="flex flex-col sm:flex-row gap-2 mt-6">
          <input
            value={commentText}
            onChange={e => setCommentText(e.target.value)}
            placeholder="Share your thoughts..."
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[color:var(--tea)]"
            onKeyDown={e => e.key === "Enter" && addComment()}
          />
          <button onClick={addComment} className="btn-primary text-sm px-5 justify-center">Post</button>
        </div>
      ) : (
        <p className="text-sm text-[color:var(--muted)] mt-4"><Link to="/login" className="text-[color:var(--tea)] underline">Sign in</Link> to leave a comment.</p>
      )}

      <div className="mt-6 space-y-4">
        {comments.map(c => (
          <div key={c.id} className="bg-[color:var(--subtle)] rounded-2xl p-4">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-xs">{c.author_name?.[0]}</div>
              <div>
                <div className="font-medium">{c.author_name}</div>
                <div className="text-[10px] text-[color:var(--muted)]">{new Date(c.created_at).toLocaleString()}</div>
              </div>
            </div>
            <div className="mt-2 text-sm text-[color:var(--ink2)]">{c.text}</div>
          </div>
        ))}
        {comments.length === 0 && <div className="text-sm text-[color:var(--muted)]">No comments yet. Be the first!</div>}
      </div>
    </section>
  );
}

export default function BlogDetail() {
  const { id } = useParams();
  const { api, user } = useApp();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 700], [0, 120]);
  const heroScale = useTransform(scrollY, [0, 700], [1.04, 1.13]);
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [related, setRelated] = useState([]);
  const [liked, setLiked] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api.get(`/blogs/${id}`).then(r => setPost(r.data)).catch(() => {
      setPost(null);
      setError("This travel story could not be found.");
    }).finally(() => setLoading(false));
    api.get(`/blogs/${id}/comments`).then(r => setComments(Array.isArray(r.data) ? r.data : [])).catch(() => setComments([]));
    api.get("/blogs?page=1&per_page=4").then(r => setRelated((r.data.items || []).filter(item => item.id !== id))).catch(() => setRelated([]));
    if (user) api.get(`/blogs/${id}/liked`).then(r => setLiked(r.data.liked)).catch(() => {});
  }, [api, id, user]);

  useEffect(() => { load(); }, [load]);

  const sections = useMemo(() => parseContent(post?.content), [post?.content]);
  const stats = useMemo(() => getReadingStats(post), [post]);
  const heroImage = post?.image_urls?.[0] || "https://images.pexels.com/photos/26764486/pexels-photo-26764486.jpeg?auto=compress&cs=tinysrgb&h=1200&w=1800";
  const canDelete = user && post && (user.id === post.author_id || user.role === "admin");

  useEffect(() => {
    if (!sections.length) return undefined;
    setActiveSection(sections[0].id);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.find(entry => entry.isIntersecting);
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: "-25% 0px -65% 0px" });

    sections.forEach(section => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [sections]);

  const toggleLike = async () => {
    if (!user) { toast.error("Sign in to save this story"); return; }
    try {
      const r = await api.post(`/blogs/${id}/like`);
      setLiked(r.data.liked);
      setPost(p => ({ ...p, likes_count: Math.max(0, (p.likes_count || 0) + (r.data.liked ? 1 : -1)) }));
    } catch {
      toast.error("Could not update bookmark");
    }
  };

  const addComment = async () => {
    if (!user) { toast.error("Sign in to comment"); return; }
    if (!commentText.trim()) return;
    try {
      await api.post(`/blogs/${id}/comments`, { text: commentText });
      setCommentText("");
      load();
    } catch {
      toast.error("Could not post comment");
    }
  };

  const delPost = async () => {
    if (!confirm("Delete this post?")) return;
    try {
      await api.delete(`/blogs/${id}`);
      toast.success("Deleted");
      window.location.href = "/blog";
    } catch {
      toast.error("Could not delete post");
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied");
  };

  if (loading) {
    return (
      <div className="pt-32 pb-24 container-x flex items-center justify-center gap-2 text-[color:var(--muted)]">
        <Loader2 size={18} className="animate-spin"/> Loading story...
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="pt-32 pb-24 container-x max-w-3xl mx-auto">
        <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-[color:var(--muted)] hover:text-[color:var(--ink)] mb-6">
          <ArrowLeft size={14}/> Back to blog
        </Link>
        <div className="text-center py-20 text-[color:var(--muted)]">
          <div className="font-display text-3xl">Story unavailable</div>
          <p className="mt-2">{error || "This travel story could not be loaded."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[linear-gradient(180deg,var(--bg)_0%,#fff_42%,var(--subtle)_100%)]">
      <ReadingProgressBar activeTitle={sections.find(section => section.id === activeSection)?.title} readingTime={stats.minutes} />
      <FloatingShareRail title={post.title} liked={liked} onLike={toggleLike} />
      <PremiumHero post={post} stats={stats} heroImage={heroImage} y={heroY} scale={heroScale} />
      <FloatingArticleHeader post={post} stats={stats} liked={liked} onLike={toggleLike} onShare={copyLink} onDelete={delPost} canDelete={canDelete} />

      <main className="container-x pt-12 pb-8">
        <div className="grid lg:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)_300px] gap-8 xl:gap-12 items-start">
          <StickyTableOfContents sections={sections} activeSection={activeSection} />
          <div>
            <EditorialContent sections={sections} images={post.image_urls || []} videos={post.video_urls || []} />
            <CommentsSection
              post={post}
              comments={comments}
              user={user}
              commentText={commentText}
              setCommentText={setCommentText}
              addComment={addComment}
            />
          </div>
          <Sidebar post={post} related={related} stats={stats} />
        </div>
      </main>

      <RelatedArticlesSection related={related} />
      <PremiumCTASection />

      <div className="xl:hidden fixed bottom-4 left-4 right-4 z-40 glass rounded-full p-2 flex items-center gap-2">
        <button onClick={toggleLike} className={`flex-1 h-12 rounded-full flex items-center justify-center gap-2 text-sm ${liked ? "bg-red-50 text-red-500" : "bg-white"}`}>
          <Heart size={16} fill={liked ? "currentColor" : "none"} /> Save
        </button>
        <button onClick={copyLink} className="flex-1 h-12 rounded-full bg-[color:var(--forest)] text-white flex items-center justify-center gap-2 text-sm">
          <Share2 size={16} /> Share
        </button>
      </div>
    </div>
  );
}
