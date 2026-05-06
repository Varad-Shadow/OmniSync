import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@apollo/client';
import { CREATE_ARTWORK, GET_ARTWORKS_BY_USER } from '../graphql/queries';
import { useAuth } from '../App';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────
interface CreateArtworkData {
  createArtwork: { id: string; title: string; status: string };
}

interface CreateArtworkVars {
  input: {
    title: string;
    description?: string;
    imageUrl: string;
    medium: string;
    tags?: string[];
  };
}

type ArtworkMedium = 'DIGITAL' | 'OIL' | 'WATERCOLOR' | 'ACRYLIC' | 'PHOTOGRAPHY' | 'MIXED_MEDIA';

const MEDIUMS: ArtworkMedium[] = ['DIGITAL', 'OIL', 'WATERCOLOR', 'ACRYLIC', 'PHOTOGRAPHY', 'MIXED_MEDIA'];

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────
export default function ArtworkUploadPanel(): React.JSX.Element {
  const { token } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [medium, setMedium] = useState<ArtworkMedium>('DIGITAL');
  const [tagsInput, setTagsInput] = useState('');
  const [success, setSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [createArtwork, { loading }] = useMutation<CreateArtworkData, CreateArtworkVars>(
    CREATE_ARTWORK,
    { refetchQueries: [GET_ARTWORKS_BY_USER] }
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setFormError(null);

      if (!title.trim() || !imageUrl.trim()) {
        setFormError('Title and image URL are required.');
        return;
      }

      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      try {
        await createArtwork({
          variables: {
            input: {
              title: title.trim(),
              description: description.trim() || undefined,
              imageUrl: imageUrl.trim(),
              medium,
              tags,
            },
          },
        });

        setSuccess(true);
        setTitle('');
        setDescription('');
        setImageUrl('');
        setTagsInput('');
        setMedium('DIGITAL');
        setTimeout(() => { setSuccess(false); setIsOpen(false); }, 2000);
      } catch (err: unknown) {
        setFormError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
      }
    },
    [title, description, imageUrl, medium, tagsInput, createArtwork]
  );

  if (!token) return <></>;

  return (
    <div className="bg-white/50 border-white/40 dark:bg-black/40 backdrop-blur-2xl dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_4px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)]">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight">
            Upload Artwork
          </h2>
          <p className="text-sm font-medium text-neutral-600 dark:text-slate-400 mt-1">
            Share your latest creation with the community.
          </p>
        </div>
        <button
          id="toggle-upload-panel"
          className={`px-5 py-2.5 rounded-xl font-bold tracking-wide transition-all duration-200 ${
            isOpen 
              ? 'bg-white/40 border border-white/30 text-neutral-700 hover:bg-white/60 hover:text-neutral-900 dark:bg-white/[0.06] dark:border-white/[0.12] dark:text-slate-300 dark:hover:bg-white/[0.1] dark:hover:text-white shadow-sm dark:shadow-none' 
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-600 dark:to-purple-600 text-white shadow-[0_4px_16px_rgba(79,70,229,0.3)] dark:shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:shadow-[0_6px_24px_rgba(79,70,229,0.4)] dark:hover:shadow-[0_0_30px_rgba(124,58,237,0.6)] hover:-translate-y-0.5'
          }`}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? 'Close Panel' : '+ New Artwork'}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.form
            key="upload-form"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: 'hidden' }}
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-5 pt-8 mt-4 border-t border-white/30 dark:border-white/[0.08]"
            noValidate
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold mb-2 tracking-widest uppercase text-neutral-700 dark:text-slate-400">
                  Title *
                </label>
                <input
                  id="artwork-title"
                  type="text"
                  className="w-full px-4 py-3.5 rounded-xl bg-white/50 border border-white/40 dark:bg-black/40 dark:border-white/10 text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-violet-500 focus:ring-1 focus:ring-indigo-500 dark:focus:ring-violet-500 transition-all duration-200 shadow-inner dark:shadow-none"
                  placeholder="Artwork title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-2 tracking-widest uppercase text-neutral-700 dark:text-slate-400">
                  Medium *
                </label>
                <div className="relative">
                  <select
                    id="artwork-medium"
                    className="w-full px-4 py-3.5 rounded-xl bg-white/50 border border-white/40 dark:bg-black/40 dark:border-white/10 text-neutral-900 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-violet-500 focus:ring-1 focus:ring-indigo-500 dark:focus:ring-violet-500 transition-all duration-200 appearance-none shadow-inner dark:shadow-none"
                    value={medium}
                    onChange={(e) => setMedium(e.target.value as ArtworkMedium)}
                  >
                    {MEDIUMS.map((m) => <option key={m} value={m} className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">{m}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-neutral-500 dark:text-slate-400">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-2 tracking-widest uppercase text-neutral-700 dark:text-slate-400">
                Image URL *
              </label>
              <input
                id="artwork-image-url"
                type="url"
                className="w-full px-4 py-3.5 rounded-xl bg-white/50 border border-white/40 dark:bg-black/40 dark:border-white/10 text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-violet-500 focus:ring-1 focus:ring-indigo-500 dark:focus:ring-violet-500 transition-all duration-200 shadow-inner dark:shadow-none"
                placeholder="https://example.com/artwork.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-2 tracking-widest uppercase text-neutral-700 dark:text-slate-400">
                Description
              </label>
              <textarea
                id="artwork-description"
                className="w-full px-4 py-3.5 rounded-xl bg-white/50 border border-white/40 dark:bg-black/40 dark:border-white/10 text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-violet-500 focus:ring-1 focus:ring-indigo-500 dark:focus:ring-violet-500 transition-all duration-200 resize-none min-h-[100px] shadow-inner dark:shadow-none"
                rows={3}
                placeholder="Describe your artwork…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-2 tracking-widest uppercase text-neutral-700 dark:text-slate-400">
                Tags (comma-separated)
              </label>
              <input
                id="artwork-tags"
                type="text"
                className="w-full px-4 py-3.5 rounded-xl bg-white/50 border border-white/40 dark:bg-black/40 dark:border-white/10 text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 dark:focus:border-violet-500 focus:ring-1 focus:ring-indigo-500 dark:focus:ring-violet-500 transition-all duration-200 shadow-inner dark:shadow-none"
                placeholder="abstract, geometry, blue"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>

            {formError && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="text-sm font-bold text-red-600 dark:text-red-400 bg-red-100/50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3"
              >
                {formError}
              </motion.p>
            )}

            {success && (
              <motion.p
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100/50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl px-4 py-3 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Artwork published successfully!
              </motion.p>
            )}

            <div className="pt-2">
              <button
                id="artwork-submit"
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-600 dark:to-purple-600 text-white font-bold tracking-wide shadow-[0_4px_16px_rgba(79,70,229,0.3)] dark:shadow-[0_0_24px_rgba(124,58,237,0.4)] hover:shadow-[0_6px_24px_rgba(79,70,229,0.4)] dark:hover:shadow-[0_0_36px_rgba(124,58,237,0.6)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                {loading ? 'Uploading…' : 'Publish Artwork'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
