import React, { Suspense, lazy, useRef, useMemo, useState, useEffect, createContext, useContext, useCallback } from 'react';
import { ApolloClient, InMemoryCache, ApolloProvider, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { registerServiceWorker } from './serviceWorker';

// ─────────────────────────────────────────────────────────────
// Lazy-loaded pages (code-splitting)
// ─────────────────────────────────────────────────────────────
const HomePage      = lazy(() => import('./pages/HomePage'));
const DiscoverPage  = lazy(() => import('./pages/DiscoverPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AuthPage      = lazy(() => import('./pages/AuthPage'));

// ─────────────────────────────────────────────────────────────
// Theme System
// ─────────────────────────────────────────────────────────────
type Theme = 'vibrant-light' | 'black-matte';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'black-matte',
  toggleTheme: () => undefined,
});

export const useTheme = (): ThemeContextValue => useContext(ThemeContext);

// ─────────────────────────────────────────────────────────────
// Auth Context
// ─────────────────────────────────────────────────────────────
interface AuthContextValue {
  token: string | null;
  setToken: (token: string | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  token: null,
  setToken: () => undefined,
  logout: () => undefined,
});

export const useAuth = (): AuthContextValue => useContext(AuthContext);

// ─────────────────────────────────────────────────────────────
// Apollo Client Factory
// ─────────────────────────────────────────────────────────────
function createApolloClient(getToken: () => string | null): ApolloClient<object> {
  const httpLink = createHttpLink({
    uri: import.meta.env['VITE_GRAPHQL_URI'] ?? 'http://localhost:4000/graphql',
  });

  const authLink = setContext((_, { headers }: { headers?: Record<string, string> }) => {
    const token = getToken();
    return {
      headers: {
        ...headers,
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    };
  });

  const errorLink = onError(({ graphQLErrors, networkError }) => {
    if (graphQLErrors) {
      graphQLErrors.forEach(({ message, locations, path }) => {
        console.error(`[GraphQL Error] Message: ${message}, Path: ${String(path)}, Location: ${JSON.stringify(locations)}`);
      });
    }
    if (networkError) {
      console.error(`[Network Error] ${networkError.message}`);
    }
  });

  return new ApolloClient({
    link: from([errorLink, authLink, httpLink]),
    cache: new InMemoryCache({
      typePolicies: {
        Query: {
          fields: {
            getArtworks: { keyArgs: ['filters'], merge(_, incoming: unknown) { return incoming; } },
          },
        },
      },
    }),
    defaultOptions: {
      watchQuery: { fetchPolicy: 'cache-and-network', errorPolicy: 'all' },
      query: { fetchPolicy: 'cache-first', errorPolicy: 'all' },
    },
  });
}

// ─────────────────────────────────────────────────────────────
// 3D Background — Technology-themed (NOT space/stars/galaxy)
// Kinetic data-node wireframe grid with animated edges
// ─────────────────────────────────────────────────────────────

interface DataNodeProps {
  position: [number, number, number];
  scale: number;
  speed: number;
  color: string;
}

function DataNode({ position, scale, speed, color }: DataNodeProps): React.JSX.Element {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime * speed;
    meshRef.current.rotation.x = t * 0.4;
    meshRef.current.rotation.y = t * 0.6;
    meshRef.current.rotation.z = t * 0.2;
  });

  return (
    <Float speed={speed * 0.8} rotationIntensity={0.4} floatIntensity={0.6}>
      <mesh ref={meshRef} position={position} scale={scale}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={color}
          wireframe
          transparent
          opacity={0.55}
          emissive={color}
          emissiveIntensity={0.3}
        />
      </mesh>
    </Float>
  );
}

function CyberGrid(): React.JSX.Element {
  const gridRef = useRef<THREE.GridHelper>(null);

  useFrame((state) => {
    if (!gridRef.current) return;
    gridRef.current.position.z = ((state.clock.elapsedTime * 0.5) % 2) - 1;
    const material = gridRef.current.material;
    if (material instanceof THREE.Material && 'opacity' in material) {
      material.opacity = 0.08 + Math.sin(state.clock.elapsedTime * 0.5) * 0.04;
    }
  });

  return (
    <gridHelper
      ref={gridRef}
      args={[60, 40, '#7c3aed', '#4f46e5']}
      rotation={[Math.PI / 2, 0, 0]}
      position={[0, 0, -8]}
    />
  );
}

interface ConnectionLinesProps {
  points: THREE.Vector3[];
  color: string;
}

function ConnectionLines({ points, color }: ConnectionLinesProps): React.JSX.Element {
  const lineRef = useRef<THREE.LineSegments>(null);

  const geometry = useMemo(() => {
    const positions: number[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      if (a && b) {
        positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geo;
  }, [points]);

  useFrame((state) => {
    if (!lineRef.current) return;
    const mat = lineRef.current.material as THREE.LineBasicMaterial;
    mat.opacity = 0.2 + Math.sin(state.clock.elapsedTime * 0.8) * 0.15;
  });

  return (
    <lineSegments ref={lineRef} geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={0.25} linewidth={1} />
    </lineSegments>
  );
}

interface TechBackgroundSceneProps {
  theme: Theme;
}

function TechBackgroundScene({ theme }: TechBackgroundSceneProps): React.JSX.Element {
  const isLight = theme === 'vibrant-light';
  const primaryColor  = isLight ? '#6d28d9' : '#7c3aed';
  const accentColor   = isLight ? '#2563eb' : '#4f46e5';
  const tertiaryColor = isLight ? '#0891b2' : '#06b6d4';

  const nodePoints = useMemo<THREE.Vector3[]>(
    () =>
      Array.from({ length: 20 }, () =>
        new THREE.Vector3(
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 8 - 4
        )
      ),
    []
  );

  const nodes = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        position: [
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 10,
          -3 - Math.random() * 5,
        ] as [number, number, number],
        scale: 0.15 + Math.random() * 0.45,
        speed: 0.3 + Math.random() * 0.7,
        color: [primaryColor, accentColor, tertiaryColor][i % 3] ?? primaryColor,
      })),
    [primaryColor, accentColor, tertiaryColor]
  );

  return (
    <>
      <ambientLight intensity={isLight ? 0.4 : 0.15} />
      <pointLight position={[10, 10, 10]} intensity={isLight ? 0.8 : 0.5} color={primaryColor} />
      <pointLight position={[-10, -5, 5]} intensity={isLight ? 0.6 : 0.35} color={accentColor} />
      <CyberGrid />
      <ConnectionLines points={nodePoints} color={primaryColor} />
      {nodes.map((n) => (
        <DataNode key={n.id} position={n.position} scale={n.scale} speed={n.speed} color={n.color} />
      ))}
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// Navigation Bar
// ─────────────────────────────────────────────────────────────
interface NavItem {
  to: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/',          label: 'Home'      },
  { to: '/discover',  label: 'Discover'  },
  { to: '/dashboard', label: 'Dashboard' },
];

function NavBar({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }): React.JSX.Element {
  const isLight = theme === 'vibrant-light';

  const navBase = 'bg-white/40 border-white/20 dark:bg-black/40 dark:border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)]';

  const linkActive = 'text-indigo-600 dark:text-white font-bold bg-white/50 dark:bg-white/[0.08] px-3 py-1.5 rounded-lg border border-white/40 dark:border-white/[0.08]';
    
  const linkInactive = 'text-neutral-600 hover:text-indigo-600 dark:text-neutral-300 dark:hover:text-white px-3 py-1.5';

  return (
    <nav
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 sm:gap-6 px-6 py-3 rounded-2xl backdrop-blur-2xl border ${navBase} transition-all duration-300`}
      style={{ minWidth: 'min(90vw, 480px)' }}
    >
      <span className="text-lg font-extrabold bg-gradient-to-r from-indigo-500 to-purple-500 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent select-none mr-2 sm:mr-4 tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        OmniSync
      </span>
      <div className="flex items-center gap-1 sm:gap-2">
        {NAV_ITEMS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `text-sm transition-all duration-200 ${isActive ? linkActive : linkInactive}`
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
      <button
        onClick={onToggleTheme}
        aria-label="Toggle theme"
        className="ml-auto text-xs px-3 py-1.5 rounded-xl border border-white/30 dark:border-white/[0.12] bg-white/40 dark:bg-white/[0.06] hover:bg-white/60 dark:hover:bg-white/[0.1] text-neutral-700 dark:text-slate-300 hover:text-neutral-900 dark:hover:text-white transition-all duration-200"
      >
        {isLight ? '🌙 Matte' : '☀️ Light'}
      </button>
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────
// Page Loader Fallback
// ─────────────────────────────────────────────────────────────
function PageLoader(): React.JSX.Element {
  return (
    <div className="flex items-center justify-center h-full w-full min-h-[50vh]">
      <motion.div
        className="w-12 h-12 rounded-full border-2 border-violet-500 border-t-transparent"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Root App
// ─────────────────────────────────────────────────────────────
export default function App(): React.JSX.Element {
  const [theme, setTheme] = useState<Theme>('black-matte');
  const [token, setTokenState] = useState<string | null>(
    () => localStorage.getItem('omnisync_token')
  );

  const tokenRef = useRef<string | null>(token);
  tokenRef.current = token;

  const setToken = useCallback((t: string | null) => {
    setTokenState(t);
    if (t) localStorage.setItem('omnisync_token', t);
    else localStorage.removeItem('omnisync_token');
  }, []);

  const logout = useCallback(() => setToken(null), [setToken]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'black-matte' ? 'vibrant-light' : 'black-matte'));
  }, []);

  const apolloClient = useMemo(
    () => createApolloClient(() => tokenRef.current),
    []
  );

  useEffect(() => {
    void registerServiceWorker();
  }, []);

  const isLight = theme === 'vibrant-light';
  const bgClass = isLight
    ? 'bg-gradient-to-br from-indigo-100 via-purple-50 to-cyan-100'
    : 'bg-[#080810]';

  return (
    <ApolloProvider client={apolloClient}>
      <AuthContext.Provider value={{ token, setToken, logout }}>
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
          <BrowserRouter>
            {/* ── 3D Canvas — fixed behind everything at -z-10 ── */}
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ zIndex: -10 }}
            >
              <Canvas
                camera={{ position: [0, 0, 12], fov: 60 }}
                gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                dpr={[1, 1.5]}
              >
                <TechBackgroundScene theme={theme} />
              </Canvas>
            </div>

            {/* ── App Shell — transparent so 3D shows through ── */}
            <div
              className="relative min-h-screen transition-colors duration-500"
              data-theme={theme}
              style={{
                backgroundColor: isLight ? 'rgba(238,235,255,0.55)' : 'transparent',
                zIndex: 0,
              }}
            >
              <NavBar theme={theme} onToggleTheme={toggleTheme} />

              <main className="pt-28 pb-16 px-4 sm:px-6 max-w-7xl mx-auto">
                <AnimatePresence mode="wait">
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route path="/"          element={<HomePage />} />
                      <Route path="/discover"  element={<DiscoverPage />} />
                      <Route path="/dashboard" element={<DashboardPage />} />
                      <Route path="/auth"      element={<AuthPage />} />
                    </Routes>
                  </Suspense>
                </AnimatePresence>
              </main>
            </div>
          </BrowserRouter>
        </ThemeContext.Provider>
      </AuthContext.Provider>
    </ApolloProvider>
  );
}
