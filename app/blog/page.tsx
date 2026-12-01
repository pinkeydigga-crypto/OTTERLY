import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  User,
  Home,
  Camera,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Layers,
  Scan,
  Flame,
  Pencil,
  Compass,
  Grid,
  ChevronRight,
} from 'lucide-react';

const SITE_URL = "https://www.otterleo.in";
const LOGO_URL = "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/LOGO.png";
const MASCOT_GIF_URL = "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/VID-20260918-WA00101-ezgif.com-video-to-gif-converter_transparent.gif";
const FOUNDER_IMAGE_URL = "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/harjas.jpg";
const INSTAGRAM_URL = "https://www.instagram.com/harjas_gallery";

const BLOG_POSTS = [
  {
    href: "/blog/1",
    badge: "Guide 1",
    title: "Instant Sketch Feedback: How to Spot What to Fix Next in Your Drawings",
    summary:
      "See how structured AI feedback on proportions, shading, and line confidence helps you improve faster with Otto on Otterleo.",
    icon: Scan,
  },
  {
    href: "/blog/2",
    badge: "Guide 2",
    title: "How to Build a Daily Sketching Habit That Sticks",
    summary:
      "Learn how short daily sessions, streaks, and challenges keep your drawing practice consistent on Otterleo.",
    icon: Flame,
  },
  {
    href: "/blog/3",
    badge: "Guide 3",
    title: "Sketching Ideas for Beginners & Drawing Techniques That Build Real Progress",
    summary:
      "Discover beginner sketching ideas, drawing techniques, and tools that help you track progress on Otterleo.",
    icon: Pencil,
  },
  {
    href: "/blog/4",
    badge: "Guide 4",
    title: "Step by Step Drawing for Beginners: Easy Sketches & Guided Practice",
    summary:
      "Follow a step-by-step order from rough shapes and proportions to clean lines and shading on Otterleo.",
    icon: Compass,
  },
  {
    href: "/blog/5",
    badge: "Guide 5",
    title: "Best Drawing Practice Tools: Grid Maker, Idea Generator & Canvas",
    summary:
      "See how a grid maker, idea generator, and daily practice tools help you draw with better accuracy on Otterleo.",
    icon: Grid,
  },
];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Otterleo Blog: Drawing Guides, Grid Tools & AI Sketch Feedback (2026)',
  description: 'Free-to-start drawing guides for beginners, grid maker tutorials, and instant AI sketch feedback articles to improve your sketching skills on Otterleo.',
  keywords: [
    'how to draw',
    'how to learn drawing from scratch',
    'sketching for beginners',
    'drawing learning website',
    'easy sketches to draw',
    'pencil sketch tutorial',
    'AI drawing feedback',
    'instant feedback on sketches',
    'drawing ideas',
    'sketching ideas for beginners',
    'drawing techniques',
    'step by step drawing for beginners',
    'drawing practice tools',
    'grid maker for drawing',
    'learn drawing online',
    'free to start drawing app',
    'Harjass Digga',
    'Harjas Digga',
    'Otterleo'
  ],
  authors: [{ name: 'Harjass Digga (Harjas Digga)' }],
  creator: 'Harjass Digga',
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: 'Otterleo Blog: Drawing Guides & AI Sketch Feedback Tutorials',
    description: 'Learn sketching for beginners, instant AI sketch feedback, and grid drawing methods free to start on Otterleo.',
    url: `${SITE_URL}/blog`,
    siteName: 'Otterleo',
    locale: 'en_US',
    type: 'article',
    images: [
      {
        url: FOUNDER_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'Otterleo Blog - Free-to-Start Drawing Learning Website',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Otterleo Blog | Drawing Guides & AI Feedback',
    description: 'Explore beginner drawing guides, instant AI sketch feedback, and grid tools on Otterleo.',
    images: [FOUNDER_IMAGE_URL],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function BlogPage() {
  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${SITE_URL}/blog/#article`,
        "headline": "How to Draw for Beginners: Free-to-Start Guides, Grid Tools & AI Sketch Feedback",
        "description": "Learn how to draw from scratch step-by-step using beginner guides, an online grid maker, easy drawing ideas, and instant AI sketch feedback.",
        "image": FOUNDER_IMAGE_URL,
        "author": {
          "@type": "Person",
          "name": "Harjass Digga",
          "alternateName": "Harjas Digga",
          "jobTitle": "Founder of Otterleo",
          "image": FOUNDER_IMAGE_URL,
          "url": `${SITE_URL}/about`
        },
        "publisher": {
          "@type": "Organization",
          "name": "Otterleo",
          "url": SITE_URL,
          "logo": {
            "@type": "ImageObject",
            "url": LOGO_URL
          }
        },
        "datePublished": "2026-09-10",
        "dateModified": "2026-12-01",
        "mainEntityOfPage": `${SITE_URL}/blog`
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/blog/#faq`,
        "mainEntity": [
          {
            "@type": "Question",
            "name": "How do I learn to draw from scratch as a complete beginner?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Start with basic shapes, light pencil lines, and simple proportions using step-by-step challenges. Practice consistently in short sessions and use AI sketch feedback to spot what to adjust next."
            }
          },
          {
            "@type": "Question",
            "name": "How does Otterleo's AI sketch feedback work?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "On Otterleo, you can scan or upload your sketches to receive instant AI feedback and practical tips on proportions, shading, and line confidence so you know what to improve next."
            }
          },
          {
            "@type": "Question",
            "name": "Is Otterleo free to start?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, Otterleo is free to start so beginners can try step-by-step drawing challenges, practice tools, and AI sketch feedback without hitting an immediate paywall."
            }
          },
          {
            "@type": "Question",
            "name": "Why use an online grid maker for drawing?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "An online grid maker breaks down reference images into smaller sections, helping beginners and artists keep proportions and alignment accurate while sketching."
            }
          }
        ]
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}/blog/#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": SITE_URL
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "About",
            "item": `${SITE_URL}/about`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "Blog",
            "item": `${SITE_URL}/blog`
          }
        ]
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] font-sans py-8 md:py-12 px-4 md:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      <div className="max-w-3xl mx-auto space-y-6">

        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-50 hover:border-blue-300 transition-all shadow-xs"
          >
            <ArrowLeft className="w-4 h-4 stroke-[3] text-blue-600" />
            <span>Back to Home</span>
          </Link>

          <Link
            href="/about"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 font-bold text-xs sm:text-sm hover:bg-blue-100 transition-all"
          >
            <User className="w-4 h-4" />
            <span>About Us</span>
          </Link>
        </div>

        {/* All Blog Guides Directory */}
        <section className="bg-white rounded-[2rem] p-5 md:p-7 border-2 border-slate-100 shadow-md space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-blue-600">
                All Articles & Guides
              </p>
              <h2 className="text-xl md:text-2xl font-black text-[#0F172A]">
                Explore Otterleo Blog Posts
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {BLOG_POSTS.map((post) => {
              const Icon = post.icon;
              return (
                <Link
                  key={post.href + post.title}
                  href={post.href}
                  className="group p-4 rounded-2xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-slate-200 hover:border-blue-300 transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200/70">
                        <Icon className="w-3.5 h-3.5" />
                        {post.badge}
                      </span>
                    </div>
                    <h3 className="text-sm md:text-base font-black text-[#0F172A] group-hover:text-blue-700 leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed">
                      {post.summary}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1 text-xs font-extrabold text-blue-600 pt-1">
                    <span>Read Guide</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Main Article Container */}
        <article className="bg-white rounded-[2.5rem] p-6 md:p-12 border-2 border-slate-100 shadow-xl relative overflow-hidden">

          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-[#64748B] mb-6 font-semibold">
            <Link href="/" className="hover:underline hover:text-[#2563EB]">Home</Link> &gt;{' '}
            <Link href="/about" className="hover:underline hover:text-[#2563EB]">About</Link> &gt;{' '}
            <span className="text-[#2563EB] font-bold">Blog</span>
          </nav>

          {/* Primary SEO H1 Heading */}
          <h1 className="text-3xl md:text-5xl font-black text-[#0F172A] leading-tight tracking-tight mb-4">
            How to Draw for Beginners: Easy Sketches, Grid Tools & AI Feedback
          </h1>

          {/* Author Meta */}
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 pb-6 mb-8 text-xs sm:text-sm text-[#64748B] font-medium">
            <span>By <Link href="/about" className="font-extrabold text-[#0F172A] hover:text-[#2563EB] hover:underline">Harjass Digga (Founder, Otterleo)</Link></span>
            <span>•</span>
            <span>Updated December 1, 2026</span>
            <span>•</span>
            <span className="bg-[#EFF6FF] text-[#2563EB] px-3 py-1 rounded-full font-bold text-xs">
              Free to Start • Drawing Learning Website
            </span>
          </div>

          {/* AI / GEO Summary Box for Featured Snippets */}
          <div className="bg-[#F0F9FF] border-l-4 border-[#2563EB] p-5 rounded-r-2xl mb-8">
            <p className="text-xs font-black uppercase text-[#2563EB] tracking-wider mb-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-600" /> Quick Overview: How to Learn Drawing Online
            </p>
            <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
              If you want to learn <strong>how to draw from scratch</strong>, starting with <strong>easy sketches to draw</strong>, step-by-step practice, and <strong>instant AI sketch feedback</strong> helps you improve much faster than guessing on your own. <Link href="/" className="text-[#2563EB] underline font-bold">Otterleo</Link> is <strong>free to start</strong> and gives beginners a <strong>grid maker for drawing</strong>, guided challenges, streaks, and AI feedback on sketches.
            </p>
          </div>

          {/* Main Article Body */}
          <div className="space-y-6 text-[#475569] leading-relaxed text-base md:text-lg">
            <p>
              Learning <strong>how to draw</strong> doesn&apos;t have to feel overwhelming. Whether you are searching for <strong>sketching for beginners</strong> guides or practical <strong>pencil sketch tutorials</strong>, having a structured approach makes all the difference when you try to <strong>learn drawing online</strong>.
            </p>

            <p>
              Many beginners look for creative <strong>drawing ideas</strong> or <strong>easy sketches to draw</strong>, but often get stuck because of incorrect proportions, unclear next steps, or no feedback on what to fix. That is why a focused <strong>drawing learning website</strong> with AI sketch feedback and guided steps makes practice much easier.
            </p>

            <h2 className="text-2xl font-black text-[#0F172A] pt-4 mb-3 flex items-center gap-2">
              <Layers className="w-6 h-6 text-[#2563EB]" /> 1. Master Proportions Using a Grid Maker for Drawing
            </h2>
            <p>
              One of the most trusted techniques in <strong>sketching for beginners</strong> is the grid method. By placing a grid over your reference image and your drawing paper, you focus on replicating one small block at a time rather than stressing over the complete drawing at once.
            </p>
            <p>
              Using an online <strong>grid maker for drawing</strong> saves time and reduces proportion guesswork. On Otterleo—built by <strong>Harjass Digga (Harjas Digga)</strong>—artists can split reference images into grids right in the browser and pair that with step-by-step practice.
            </p>

            <h2 className="text-2xl font-black text-[#0F172A] pt-4 mb-3 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-[#2563EB]" /> 2. Explore Easy Sketches to Draw Daily
            </h2>
            <p>
              Consistency builds real skill. Start with basic shapes, shading values, and simple <strong>easy sketches to draw</strong> before moving on to more detailed subjects. Keeping clear <strong>drawing ideas</strong> and short daily streaks makes it easier to show up regularly without feeling stuck.
            </p>

            {/* SEO Comparison Table */}
            <div className="my-8 overflow-x-auto">
              <h3 className="text-lg font-bold text-[#0F172A] mb-3">
                Comparison: Standard Video Tutorials vs. Otterleo Drawing Website
              </h3>
              <table className="w-full text-left text-sm border-collapse border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                <thead>
                  <tr className="bg-[#F1F5F9] text-[#0F172A]">
                    <th className="p-3.5 border border-slate-200 font-black">Feature</th>
                    <th className="p-3.5 border border-slate-200 font-black">Standard Video Tutorials</th>
                    <th className="p-3.5 border border-slate-200 font-black text-blue-600">Otterleo Drawing Website</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-3.5 border border-slate-200 font-bold">Getting Started</td>
                    <td className="p-3.5 border border-slate-200">Scattered Videos & No Structure</td>
                    <td className="p-3.5 border border-slate-200 text-[#2563EB] font-bold">Free to Start + Step-by-Step Flow</td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="p-3.5 border border-slate-200 font-bold">Proportion Control</td>
                    <td className="p-3.5 border border-slate-200">Manual Ruler Drafting</td>
                    <td className="p-3.5 border border-slate-200 text-[#2563EB] font-bold">Built-in Interactive Grid Maker</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 border border-slate-200 font-bold">Daily Guidance</td>
                    <td className="p-3.5 border border-slate-200">Unstructured Random Searches</td>
                    <td className="p-3.5 border border-slate-200 text-[#2563EB] font-bold">Gamified Streaks & Guided Challenges</td>
                  </tr>
                  <tr className="bg-slate-50/50">
                    <td className="p-3.5 border border-slate-200 font-bold">Sketch Feedback</td>
                    <td className="p-3.5 border border-slate-200">None</td>
                    <td className="p-3.5 border border-slate-200 text-[#2563EB] font-bold">Instant AI Sketch Feedback</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2 className="text-2xl font-black text-[#0F172A] pt-4 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-[#2563EB]" /> 3. Get AI Sketch Feedback & Progress Step by Step
            </h2>
            <p>
              Following step-by-step <strong>pencil sketch tutorials</strong> helps you learn line control, shapes, and shading, while getting <strong>AI feedback on your sketches</strong> helps you spot proportion or shading issues early instead of repeating the same mistake.
            </p>

            {/* Call to Action Box */}
            <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-[2rem] p-6 md:p-8 my-10 text-center shadow-sm">
              <div className="flex justify-center mb-4">
                <Image
                  src={MASCOT_GIF_URL}
                  alt="Otto Mascot GIF - Otterleo Coach"
                  width={100}
                  height={100}
                  unoptimized={true}
                  className="w-24 h-auto object-contain"
                />
              </div>
              <h3 className="text-xl md:text-2xl font-black text-[#1E3A8A] mb-2">
                Start Learning Drawing on Otterleo — Free to Start!
              </h3>
              <p className="text-sm md:text-base text-[#1E40AF] mb-6 max-w-xl mx-auto font-medium">
                Try step-by-step drawing challenges, generate reference grids, and get instant AI sketch feedback with Otto.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/signup"
                  className="inline-block bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-base px-8 py-3.5 rounded-full shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                >
                  Get Started Free
                </Link>
                <Link
                  href="/scan"
                  className="inline-block bg-white hover:bg-slate-50 text-blue-600 font-extrabold text-base px-6 py-3.5 rounded-full border-2 border-blue-200 transition-all active:scale-95"
                >
                  Try AI Sketch Scan
                </Link>
              </div>
            </div>

            {/* FAQ Section */}
            <h2 className="text-2xl font-black text-[#0F172A] pt-6 mb-4">
              Frequently Asked Questions (FAQs)
            </h2>
            <div className="space-y-4">
              <div className="bg-[#F8FAFC] p-5 rounded-2xl border border-slate-200">
                <h3 className="font-extrabold text-[#0F172A] mb-1">How do I learn to draw from scratch as a beginner?</h3>
                <p className="text-sm text-[#475569]">
                  Start with simple shapes, light lines, and beginner challenges, use an online grid maker when helpful, and review your sketches with AI feedback so you know what to adjust next.
                </p>
              </div>
              <div className="bg-[#F8FAFC] p-5 rounded-2xl border border-slate-200">
                <h3 className="font-extrabold text-[#0F172A] mb-1">How does Otterleo give AI feedback on sketches?</h3>
                <p className="text-sm text-[#475569]">
                  Otterleo&apos;s artwork scan lets you check your sketches for instant feedback and practical tips so beginners can improve proportions, lines, and shading faster.
                </p>
              </div>
              <div className="bg-[#F8FAFC] p-5 rounded-2xl border border-slate-200">
                <h3 className="font-extrabold text-[#0F172A] mb-1">Is Otterleo free to start?</h3>
                <p className="text-sm text-[#475569]">
                  Yes, Otterleo is free to start, allowing beginners to jump into drawing challenges, practice tools, and feedback without upfront subscription roadblocks.
                </p>
              </div>
            </div>

            {/* Footer Navigation */}
            <div className="border-t border-slate-100 pt-8 mt-12 bg-slate-50 rounded-2xl p-6">
              <h3 className="font-black text-xs text-[#0F172A] uppercase tracking-wider mb-4">
                Explore More Pages
              </h3>
              <div className="flex items-center gap-6 text-sm font-bold flex-wrap">
                <Link href="/" className="flex items-center gap-2 text-slate-600 hover:text-[#2563EB] transition-colors">
                  <Home className="w-4 h-4 text-blue-500" />
                  <span>Home Page</span>
                </Link>
                <Link href="/blog/1" className="flex items-center gap-2 text-slate-600 hover:text-[#2563EB] transition-colors">
                  <Scan className="w-4 h-4 text-blue-500" />
                  <span>Guide 1</span>
                </Link>
                <Link href="/blog/2" className="flex items-center gap-2 text-slate-600 hover:text-[#2563EB] transition-colors">
                  <Flame className="w-4 h-4 text-blue-500" />
                  <span>Guide 2</span>
                </Link>
                <Link href="/blog/3" className="flex items-center gap-2 text-slate-600 hover:text-[#2563EB] transition-colors">
                  <Pencil className="w-4 h-4 text-blue-500" />
                  <span>Guide 3</span>
                </Link>
                <Link href="/blog/4" className="flex items-center gap-2 text-slate-600 hover:text-[#2563EB] transition-colors">
                  <Compass className="w-4 h-4 text-blue-500" />
                  <span>Guide 4</span>
                </Link>
                <Link href="/blog/5" className="flex items-center gap-2 text-slate-600 hover:text-[#2563EB] transition-colors">
                  <Grid className="w-4 h-4 text-blue-500" />
                  <span>Guide 5</span>
                </Link>
                <Link href="/about" className="flex items-center gap-2 text-slate-600 hover:text-[#2563EB] transition-colors">
                  <User className="w-4 h-4 text-blue-500" />
                  <span>About Us</span>
                </Link>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-slate-600 hover:text-[#E1306C] transition-colors"
                >
                  <Camera className="w-4 h-4 text-pink-600" />
                  <span>harjas_gallery</span>
                </a>
              </div>
            </div>

          </div>
        </article>
      </div>
    </div>
  );
}