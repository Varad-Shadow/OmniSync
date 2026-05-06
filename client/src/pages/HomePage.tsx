import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// ─────────────────────────────────────────────────────────────
// Animation variants
// ─────────────────────────────────────────────────────────────
const fadeUp = {
  hidden:  { opacity: 0, y: 32 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

// ─────────────────────────────────────────────────────────────
// Feature data
// ─────────────────────────────────────────────────────────────
interface Feature {
  icon: string;
  title: string;
  desc: string;
  accent: string;
}

const FEATURES: Feature[] = [
  {
    icon: '⬡',
    title: 'GraphQL API',
    desc: 'Flexible, typed data fetching with Apollo Client caching and full offline support out of the box.',
    accent: 'from-violet-500 to-purple-700',
  },
  {
    icon: '⚡',
    title: 'PWA Installable',
    desc: 'Install on any device. Works offline. Background sync automatically retries pending mutations.',
    accent: 'from-amber-400 to-orange-600',
  },
  {
    icon: '🌐',
    title: '3D Tech Visualization',
    desc: 'React Three Fiber kinetic geometry — wireframe nodes and a cyber-grid — running at 60 fps.',
    accent: 'from-cyan-400 to-blue-600',
  },
  {
    icon: '🔐',
    title: 'Username Auth',
    desc: 'Secure JWT-based login with username only. No email required, anywhere in the system.',
    accent: 'from-emerald-400 to-teal-600',
  },
  {
    icon: '☁️',
    title: 'Serverless Functions',
    desc: 'Sharp-powered image compression pipeline. Smart-crop thumbnails and EXIF stripping at the edge.',
    accent: 'from-sky-400 to-indigo-600',
  },
  {
    icon: '📱',
    title: 'React Native Mobile',
    desc: 'Expo mobile app sharing the same GraphQL schema and Apollo Client layer as the web.',
    accent: 'from-pink-400 to-rose-600',
  },
];

// ─────────────────────────────────────────────────────────────
// Feature Card
// ─────────────────────────────────────────────────────────────
function FeatureCard({ feature, index }: { feature: Feature; index: number }): React.JSX.Element {
  return (
    <motion.div
      custom={index + 5}
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className={`
        group relative flex flex-col gap-4 p-7 rounded-2xl overflow-hidden
        bg-white/40 border-white/20 dark:bg-black/40 dark:border-white/10 backdrop-blur-xl
        shadow-[0_4px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_4px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)]
        hover:border-white/40 dark:hover:border-white/20 hover:shadow-[0_8px_48px_rgba(0,0,0,0.15)] dark:hover:shadow-[0_8px_48px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.1)]
        transition-all duration-300 cursor-default
      `}
    >
      {/* Glow blob */}
      <div
        className={`absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-2xl bg-gradient-to-br ${feature.accent}`}
      />

      {/* Icon pill */}
      <div
        className={`self-start flex items-center justify-center w-11 h-11 rounded-xl text-xl bg-gradient-to-br ${feature.accent} shadow-lg`}
      >
        {feature.icon}
      </div>

      <div className="flex flex-col gap-2 relative z-10">
        <h3 className="text-base font-semibold text-neutral-900 dark:text-white tracking-tight">
          {feature.title}
        </h3>
        <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          {feature.desc}
        </p>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// Stat pill
// ─────────────────────────────────────────────────────────────
function StatPill({ value, label }: { value: string; label: string }): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-4 rounded-2xl bg-white/40 border border-white/20 dark:bg-black/40 dark:border-white/10 backdrop-blur-xl shadow-sm dark:shadow-none">
      <span className="text-2xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
        {value}
      </span>
      <span className="text-xs text-neutral-600 dark:text-neutral-400 font-medium tracking-wide">{label}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// HomePage
// ─────────────────────────────────────────────────────────────
export default function HomePage(): React.JSX.Element {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-24">

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="flex flex-col items-center text-center gap-8 pt-10 sm:pt-16">

        {/* Badge */}
        <motion.div
          custom={0} variants={fadeUp} initial="hidden" animate="visible"
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
            bg-white/50 border border-white/50 dark:bg-violet-500/10 dark:border-violet-500/25 backdrop-blur-md shadow-sm dark:shadow-none"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-400 animate-pulse" />
          <span className="text-xs font-semibold tracking-widest uppercase text-violet-800 dark:text-violet-300">
            Next-Generation Creative Platform
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          custom={1} variants={fadeUp} initial="hidden" animate="visible"
          className="text-5xl sm:text-6xl md:text-7xl font-extrabold leading-[1.08] tracking-tight"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          <span className="text-neutral-900 dark:text-white">
            Create without
          </span>
          <br />
          <span className="bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
            boundaries.
          </span>
        </motion.h1>

        {/* Sub-headline */}
        <motion.p
          custom={2} variants={fadeUp} initial="hidden" animate="visible"
          className="max-w-2xl text-base sm:text-lg text-neutral-700 dark:text-slate-300 leading-relaxed"
        >
          OmniSync unifies your creative workflow across web, mobile, and cloud.
          Powered by <span className="text-indigo-700 dark:text-indigo-300 font-semibold">Apollo GraphQL</span>,{' '}
          <span className="text-cyan-700 dark:text-cyan-300 font-semibold">React Three Fiber</span>, and a
          glassmorphic UI built for professionals.
        </motion.p>

        {/* CTAs */}
        <motion.div
          custom={3} variants={fadeUp} initial="hidden" animate="visible"
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <button
            id="hero-cta-primary"
            onClick={() => void navigate('/auth')}
            className="
              relative inline-flex items-center gap-2 px-8 py-3.5 rounded-xl
              bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-600
              text-white text-sm font-semibold tracking-wide
              shadow-[0_4px_16px_rgba(79,70,229,0.3)] dark:shadow-[0_0_24px_rgba(124,58,237,0.5)]
              hover:shadow-[0_6px_24px_rgba(79,70,229,0.4)] dark:hover:shadow-[0_0_36px_rgba(124,58,237,0.75)]
              hover:-translate-y-0.5 active:translate-y-0
              transition-all duration-200
            "
          >
            <span>Get Started Free</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>

          <button
            id="hero-cta-secondary"
            onClick={() => void navigate('/discover')}
            className="
              inline-flex items-center gap-2 px-8 py-3.5 rounded-xl
              bg-white/40 border border-white/40 dark:bg-white/[0.06] dark:border-white/[0.12] backdrop-blur-md
              text-neutral-800 dark:text-slate-300 text-sm font-semibold tracking-wide
              hover:bg-white/60 dark:hover:bg-white/[0.1] hover:text-neutral-900 dark:hover:text-white
              transition-all duration-200 shadow-sm dark:shadow-none
            "
          >
            Explore Artworks
          </button>
        </motion.div>

        {/* Stats row */}
        <motion.div
          custom={4} variants={fadeUp} initial="hidden" animate="visible"
          className="flex flex-wrap justify-center gap-3 pt-2"
        >
          <StatPill value="60 fps" label="3D Canvas" />
          <StatPill value="100%" label="TypeScript" />
          <StatPill value="PWA" label="Offline Ready" />
          <StatPill value="JWT" label="Username Auth" />
        </motion.div>
      </section>

      {/* ── FEATURE GRID ─────────────────────────────────────── */}
      <section className="flex flex-col gap-10">
        <motion.div
          custom={4} variants={fadeUp} initial="hidden" animate="visible"
          className="text-center"
        >
          <p className="text-xs font-semibold tracking-widest uppercase text-violet-700 dark:text-violet-400 mb-3">
            Platform Capabilities
          </p>
          <h2
            className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-white tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Everything you need,{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
              synchronized.
            </span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </div>
      </section>

      {/* ── TECH STACK BANNER ────────────────────────────────── */}
      <motion.section
        custom={12} variants={fadeUp} initial="hidden" animate="visible"
        className="
          relative overflow-hidden rounded-3xl p-px
          bg-gradient-to-r from-indigo-600/40 via-purple-600/30 to-cyan-600/40
        "
      >
        {/* Inner glassmorphism surface */}
        <div className="
          relative rounded-[calc(1.5rem-1px)] px-8 py-12 sm:py-16 text-center
          bg-white/60 dark:bg-neutral-950/80 backdrop-blur-2xl
          flex flex-col items-center gap-6 shadow-xl dark:shadow-none
        ">
          {/* Ambient glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-48 -translate-y-1/2 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />

          <p className="text-xs font-semibold tracking-widest uppercase text-violet-700 dark:text-violet-400">
            Built for scale
          </p>

          <h2
            className="relative text-3xl sm:text-4xl md:text-5xl font-extrabold text-neutral-900 dark:text-white tracking-tight max-w-2xl"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Ready to sync your{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-pink-600 to-cyan-600 dark:from-indigo-400 dark:via-pink-400 dark:to-cyan-400 bg-clip-text text-transparent">
              creativity?
            </span>
          </h2>

          <p className="relative text-base text-neutral-700 dark:text-slate-300 max-w-md leading-relaxed">
            Join creators already using OmniSync to publish, share, and grow — across web and mobile.
          </p>

          <div className="relative flex flex-wrap gap-4 justify-center">
            <button
              id="cta-banner-primary"
              onClick={() => void navigate('/auth')}
              className="
                inline-flex items-center gap-2 px-9 py-3.5 rounded-xl
                bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500
                text-white text-sm font-semibold
                shadow-[0_4px_16px_rgba(79,70,229,0.3)] dark:shadow-[0_0_28px_rgba(124,58,237,0.55)]
                hover:shadow-[0_6px_24px_rgba(79,70,229,0.4)] dark:hover:shadow-[0_0_42px_rgba(124,58,237,0.8)]
                hover:-translate-y-0.5 transition-all duration-200
              "
            >
              Create your account
            </button>
            <button
              id="cta-banner-docs"
              onClick={() => void navigate('/discover')}
              className="
                inline-flex items-center gap-2 px-9 py-3.5 rounded-xl
                bg-white/50 border border-white/50 dark:bg-white/[0.06] dark:border-white/[0.12] backdrop-blur-md
                text-neutral-800 dark:text-slate-300 text-sm font-semibold
                hover:bg-white/70 dark:hover:bg-white/[0.1] hover:text-neutral-900 dark:hover:text-white transition-all duration-200
              "
            >
              Browse the gallery
            </button>
          </div>

          {/* Tech pill row */}
          <div className="relative flex flex-wrap justify-center gap-2 pt-2">
            {['TypeScript', 'Apollo GraphQL', 'React Three Fiber', 'Tailwind CSS', 'Workbox PWA', 'Expo'].map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-white/50 border border-white/40 dark:bg-white/[0.06] dark:border-white/[0.10] text-neutral-700 dark:text-slate-300"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Bottom spacer */}
      <div className="h-4" />
    </div>
  );
}
