import React, { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import { GET_ME, GET_ARTWORKS_BY_USER } from '../graphql/queries';
import { useAuth } from '../App';

// ── Lazy-loaded sub-component ──
const ArtworkUploadPanel = lazy(() => import('../components/ArtworkUploadPanel'));

interface UserProfile {
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  followerCount: number;
  followingCount: number;
}

interface MeData {
  me: {
    id: string;
    username: string;
    createdAt: string;
    profile: UserProfile | null;
  } | null;
}

interface ArtworkNode {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  imageUrl: string;
  medium: string;
  likeCount: number;
  viewCount: number;
  status: string;
}

interface ArtworksByUserData {
  getArtworksByUser: {
    totalCount: number;
    edges: Array<{ cursor: string; node: ArtworkNode }>;
  };
}

interface ArtworksByUserVars {
  userId: string;
  pagination: { first: number };
}

function StatBadge({ label, value }: { label: string; value: number | string }): React.JSX.Element {
  return (
    <div className="bg-white/50 border-white/40 dark:bg-black/40 backdrop-blur-xl dark:border-white/10 rounded-2xl p-5 text-center shadow-[0_4px_16px_rgba(0,0,0,0.1)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)]">
      <p className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">{value}</p>
      <p className="text-xs font-bold tracking-widest uppercase text-neutral-600 dark:text-slate-400 mt-2">{label}</p>
    </div>
  );
}

export default function DashboardPage(): React.JSX.Element {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const { data: meData, loading: meLoading } = useQuery<MeData>(GET_ME, { skip: !token });
  const userId = meData?.me?.id;

  const { data: artworksData, loading: artworksLoading } = useQuery<ArtworksByUserData, ArtworksByUserVars>(
    GET_ARTWORKS_BY_USER,
    { skip: !userId, variables: { userId: userId ?? '', pagination: { first: 12 } } }
  );

  if (!token) {
    return (
      <div className="bg-white/50 border-white/40 dark:bg-black/40 backdrop-blur-2xl dark:border-white/10 rounded-3xl p-12 text-center max-w-md mx-auto shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)] mt-12">
        <p className="text-5xl mb-6">🔐</p>
        <h2 className="text-2xl font-extrabold text-neutral-900 dark:text-white mb-3 tracking-tight">
          Access Restricted
        </h2>
        <p className="text-sm text-neutral-600 dark:text-slate-400 mb-8 leading-relaxed font-medium">
          You need an account to access the dashboard and manage your artworks.
        </p>
        <button 
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-600 dark:to-purple-600 text-white font-bold tracking-wide shadow-[0_4px_16px_rgba(79,70,229,0.3)] dark:shadow-[0_0_24px_rgba(124,58,237,0.4)] hover:shadow-[0_6px_24px_rgba(79,70,229,0.4)] dark:hover:shadow-[0_0_36px_rgba(124,58,237,0.6)] transition-all duration-200 hover:-translate-y-0.5"
          onClick={() => void navigate('/auth')}
        >
          Go to Sign In
        </button>
      </div>
    );
  }

  const user = meData?.me;
  const artworks = artworksData?.getArtworksByUser.edges.map((e) => e.node) ?? [];
  const totalArtworks = artworksData?.getArtworksByUser.totalCount ?? 0;
  const totalLikes = artworks.reduce((sum, a) => sum + a.likeCount, 0);
  const totalViews = artworks.reduce((sum, a) => sum + a.viewCount, 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="bg-white/50 border-white/40 dark:bg-black/40 backdrop-blur-2xl dark:border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 shadow-[0_4px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)]"
      >
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 dark:from-violet-600 dark:to-cyan-500 flex items-center justify-center text-3xl font-extrabold text-white shrink-0 shadow-lg border border-white/20">
          {user?.username?.charAt(0).toUpperCase() ?? '?'}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">
            {meLoading ? 'Loading…' : (user?.profile?.displayName ?? user?.username ?? 'Your Dashboard')}
          </h1>
          <p className="text-sm text-indigo-600 dark:text-violet-400 font-bold mt-1">
            @{user?.username ?? '…'}
          </p>
        </div>
        <button 
          className="px-5 py-2.5 rounded-xl border border-white/40 dark:border-white/[0.12] bg-white/40 dark:bg-white/[0.06] hover:bg-red-50 hover:border-red-200 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:border-red-500/30 dark:hover:text-red-400 text-neutral-700 dark:text-slate-300 text-sm font-bold transition-all duration-200 shadow-sm dark:shadow-none"
          onClick={logout}
        >
          Sign Out
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatBadge label="Artworks" value={totalArtworks} />
        <StatBadge label="Total Likes" value={totalLikes} />
        <StatBadge label="Total Views" value={totalViews} />
      </div>

      {/* Upload Panel — lazy loaded */}
      <Suspense fallback={
        <div className="bg-white/50 border-white/40 dark:bg-black/40 dark:border-white/10 rounded-3xl p-8 animate-pulse h-40 flex items-center justify-center">
          <p className="text-sm font-bold text-neutral-500 dark:text-slate-500">Loading upload panel…</p>
        </div>
      }>
        <ArtworkUploadPanel />
      </Suspense>

      {/* Artworks Grid */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight">
            Your Artworks <span className="text-neutral-500 dark:text-slate-500 ml-2 text-base font-bold">({totalArtworks})</span>
          </h2>
        </div>

        {artworksLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-white/40 border border-white/30 dark:bg-white/[0.02] dark:border-white/[0.04] aspect-[4/3] animate-pulse" />
            ))}
          </div>
        )}

        {!artworksLoading && artworks.length === 0 && (
          <div className="bg-white/30 border border-white/40 dark:bg-white/[0.02] dark:border-white/[0.04] border-dashed rounded-3xl p-16 text-center shadow-sm dark:shadow-none">
            <p className="text-4xl mb-4 opacity-50">🎨</p>
            <p className="text-neutral-600 dark:text-slate-400 text-sm font-bold">
              You haven't uploaded any artworks yet. Use the panel above to get started.
            </p>
          </div>
        )}

        {artworks.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {artworks.map((artwork) => (
              <motion.div
                key={artwork.id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white/50 border-white/40 dark:bg-black/40 backdrop-blur-xl dark:border-white/10 shadow-sm dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] hover:shadow-xl hover:border-white/60 dark:hover:border-white/20 transition-all duration-300 cursor-pointer"
                whileHover={{ y: -6, scale: 1.02 }}
              >
                <div className="aspect-[4/3] bg-neutral-200 dark:bg-neutral-900 relative overflow-hidden">
                  <img
                    src={artwork.thumbnailUrl ?? artwork.imageUrl}
                    alt={artwork.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    loading="lazy"
                  />
                  <span className={`absolute top-3 right-3 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full backdrop-blur-md shadow-lg border ${
                    artwork.status === 'PUBLISHED' 
                      ? 'bg-emerald-500/90 text-white border-emerald-400/30' 
                      : 'bg-slate-500/80 text-white border-slate-400/30'
                  }`}>
                    {artwork.status}
                  </span>
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <p className="text-sm font-bold text-neutral-900 dark:text-white truncate tracking-tight">{artwork.title}</p>
                  <p className="text-xs font-semibold text-neutral-600 dark:text-slate-400">♥ {artwork.likeCount} · 👁 {artwork.viewCount}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
