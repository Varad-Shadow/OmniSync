import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@apollo/client';
import { GET_ARTWORKS } from '../graphql/queries';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────
interface ArtworkNode {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  thumbnailUrl: string | null;
  medium: string;
  status: string;
  tags: string[];
  viewCount: number;
  likeCount: number;
  createdAt: string;
  author: {
    id: string;
    username: string;
    profile: { displayName: string; avatarUrl: string | null } | null;
  };
}

interface ArtworkEdge {
  cursor: string;
  node: ArtworkNode;
}

interface ArtworkConnection {
  totalCount: number;
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
  edges: ArtworkEdge[];
}

interface GetArtworksData {
  getArtworks: ArtworkConnection;
}

type MediumFilter = 'ALL' | 'DIGITAL' | 'OIL' | 'WATERCOLOR' | 'ACRYLIC' | 'PHOTOGRAPHY';

const MEDIUM_FILTERS: MediumFilter[] = ['ALL', 'DIGITAL', 'OIL', 'WATERCOLOR', 'ACRYLIC', 'PHOTOGRAPHY'];

// ─────────────────────────────────────────────────────────────
// ArtworkCard
// ─────────────────────────────────────────────────────────────
function ArtworkCard({ artwork }: { artwork: ArtworkNode }): React.JSX.Element {
  return (
    <motion.div
      className="group flex flex-col overflow-hidden rounded-2xl bg-white/50 border-white/40 dark:bg-black/40 backdrop-blur-xl dark:border-white/10 shadow-sm dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] hover:shadow-xl hover:border-white/60 dark:hover:border-white/20 transition-all duration-300 cursor-pointer"
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <div className="relative overflow-hidden aspect-video bg-neutral-200 dark:bg-neutral-900">
        <img
          src={artwork.thumbnailUrl ?? artwork.imageUrl}
          alt={artwork.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-40 group-hover:opacity-60 dark:from-black/80 dark:opacity-60 dark:group-hover:opacity-80 transition-opacity duration-300" />
        <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-indigo-600/90 dark:bg-violet-600/90 text-white backdrop-blur-md shadow-lg border border-white/20 dark:border-white/10">
          {artwork.medium}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-grow gap-3">
        <div>
          <h3 className="font-bold text-base text-neutral-900 dark:text-white truncate tracking-tight">
            {artwork.title}
          </h3>
          <p className="text-xs text-neutral-600 dark:text-slate-400 mt-1">
            by <span className="text-neutral-900 font-medium dark:text-slate-200">{artwork.author.profile?.displayName ?? artwork.author.username}</span>
          </p>
        </div>
        
        <div className="flex items-center gap-4 text-xs font-semibold text-neutral-600 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-indigo-500 dark:text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
            {artwork.viewCount}
          </span>
          <span className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-rose-500 dark:text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            {artwork.likeCount}
          </span>
        </div>
        
        <div className="flex flex-wrap gap-1.5 pt-2 mt-auto">
          {artwork.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-[10px] font-bold tracking-wide uppercase px-2 py-1 rounded-md bg-white/60 border border-white/50 text-neutral-700 dark:bg-white/[0.06] dark:border-white/[0.08] dark:text-slate-300">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// DiscoverPage
// ─────────────────────────────────────────────────────────────
export default function DiscoverPage(): React.JSX.Element {
  const [mediumFilter, setMediumFilter] = useState<MediumFilter>('ALL');

  const { data, loading, error } = useQuery<GetArtworksData>(GET_ARTWORKS, {
    variables: {
      filters: mediumFilter !== 'ALL' ? { medium: mediumFilter } : {},
      pagination: { first: 20 },
    },
  });

  const artworks = data?.getArtworks.edges.map((e) => e.node) ?? [];

  return (
    <div className="space-y-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="bg-white/50 border-white/40 dark:bg-black/40 backdrop-blur-2xl dark:border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-[0_4px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)]"
      >
        <div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent mb-2 tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Discover
          </h1>
          <p className="text-sm font-semibold text-neutral-600 dark:text-slate-400">
            {data?.getArtworks.totalCount ?? 0} artworks from the community
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {MEDIUM_FILTERS.map((m) => (
            <button
              key={m}
              onClick={() => setMediumFilter(m)}
              className={`text-[10px] sm:text-xs font-bold tracking-wider uppercase px-4 py-2.5 rounded-xl transition-all duration-200 ${
                mediumFilter === m
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-600 dark:to-purple-600 text-white shadow-[0_4px_16px_rgba(79,70,229,0.3)] dark:shadow-[0_0_16px_rgba(124,58,237,0.4)] border border-transparent'
                  : 'bg-white/40 border border-white/30 text-neutral-600 hover:text-neutral-900 hover:bg-white/60 dark:bg-white/[0.04] dark:border-white/[0.08] dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white shadow-sm dark:shadow-none'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </motion.div>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-white/40 border border-white/30 dark:bg-white/[0.02] dark:border-white/[0.04] aspect-[4/3] animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <div className="bg-white/50 border-white/40 dark:bg-black/40 backdrop-blur-2xl dark:border-white/10 rounded-3xl p-8 text-center shadow-sm">
          <p className="text-red-600 dark:text-red-400 text-sm font-bold">Error loading artworks: {error.message}</p>
        </div>
      )}

      {!loading && artworks.length === 0 && (
        <div className="bg-white/50 border-white/40 dark:bg-black/40 backdrop-blur-2xl dark:border-white/10 rounded-3xl p-16 text-center shadow-[0_4px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          <p className="text-5xl mb-4">🎨</p>
          <p className="text-neutral-600 dark:text-slate-400 text-base font-bold">No artworks found. Try a different filter.</p>
        </div>
      )}

      {artworks.length > 0 && (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          initial="hidden"
          animate="visible"
          variants={{
            visible: { transition: { staggerChildren: 0.07 } },
            hidden: {},
          }}
        >
          {artworks.map((artwork) => (
            <motion.div
              key={artwork.id}
              variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.4 }}
            >
              <ArtworkCard artwork={artwork} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
