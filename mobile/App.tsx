import React, { useState, useCallback, createContext, useContext } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ApolloClient, InMemoryCache, ApolloProvider, createHttpLink, from, useQuery, useMutation } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { MMKV } from 'react-native-mmkv';
import { gql } from '@apollo/client';

// ─────────────────────────────────────────────────────────────
// Storage (MMKV — faster than AsyncStorage)
// ─────────────────────────────────────────────────────────────
const storage = new MMKV({ id: 'omnisync-storage' });

// ─────────────────────────────────────────────────────────────
// GraphQL Operations (shared schema with web client)
// ─────────────────────────────────────────────────────────────
const REGISTER_USER = gql`
  mutation RegisterUser($input: RegisterInput!) {
    registerUser(input: $input) {
      token
      user { id username }
    }
  }
`;

const LOGIN_USER = gql`
  mutation LoginUser($input: LoginInput!) {
    loginUser(input: $input) {
      token
      user { id username }
    }
  }
`;

const GET_ARTWORKS = gql`
  query GetArtworks($pagination: PaginationInput) {
    getArtworks(pagination: $pagination) {
      totalCount
      edges {
        node {
          id title medium likeCount viewCount
          thumbnailUrl imageUrl
          author { username profile { displayName } }
        }
      }
    }
  }
`;

// ─────────────────────────────────────────────────────────────
// Auth Context
// ─────────────────────────────────────────────────────────────
interface AuthContextValue {
  token: string | null;
  setToken: (t: string | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  token: null,
  setToken: () => undefined,
  logout: () => undefined,
});

const useAuth = (): AuthContextValue => useContext(AuthContext);

// ─────────────────────────────────────────────────────────────
// Apollo Client
// ─────────────────────────────────────────────────────────────
const GRAPHQL_URI = 'http://localhost:4000/graphql'; // update for production

function buildApolloClient(): ApolloClient<object> {
  const httpLink = createHttpLink({ uri: GRAPHQL_URI });

  const authLink = setContext((_, { headers }: { headers?: Record<string, string> }) => {
    const token = storage.getString('auth_token') ?? null;
    return {
      headers: { ...headers, ...(token ? { authorization: `Bearer ${token}` } : {}) },
    };
  });

  return new ApolloClient({
    link: from([authLink, httpLink]),
    cache: new InMemoryCache(),
    defaultOptions: {
      watchQuery: { fetchPolicy: 'cache-and-network' },
    },
  });
}

const apolloClient = buildApolloClient();

// ─────────────────────────────────────────────────────────────
// Palette
// ─────────────────────────────────────────────────────────────
const C = {
  bg:        '#080810',
  surface:   '#12101e',
  border:    'rgba(124,58,237,0.25)',
  primary:   '#7c3aed',
  accent:    '#4f46e5',
  cyan:      '#06b6d4',
  text:      '#f1f5f9',
  muted:     'rgba(241,245,249,0.55)',
  card:      'rgba(255,255,255,0.05)',
} as const;

// ─────────────────────────────────────────────────────────────
// Auth Screen — username-only (no email)
// ─────────────────────────────────────────────────────────────
interface AuthPayload {
  token: string;
  user: { id: string; username: string };
}
interface AuthData { registerUser?: AuthPayload; loginUser?: AuthPayload }
interface AuthVars { input: { username: string; password: string } }

function AuthScreen(): React.JSX.Element {
  const { setToken } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [registerUser, { loading: rLoading }] = useMutation<AuthData, AuthVars>(REGISTER_USER);
  const [loginUser,    { loading: lLoading }] = useMutation<AuthData, AuthVars>(LOGIN_USER);
  const loading = rLoading || lLoading;

  const handleSubmit = useCallback(async () => {
    setError(null);
    if (!username.trim() || !password.trim()) { setError('Username and password required.'); return; }
    try {
      let token: string | undefined;
      if (mode === 'register') {
        const { data } = await registerUser({ variables: { input: { username: username.trim(), password } } });
        token = data?.registerUser?.token;
      } else {
        const { data } = await loginUser({ variables: { input: { username: username.trim(), password } } });
        token = data?.loginUser?.token;
      }
      if (token) {
        storage.set('auth_token', token);
        setToken(token);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  }, [username, password, mode, registerUser, loginUser, setToken]);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.authContainer}>
        <Text style={styles.brand}>OmniSync</Text>
        <Text style={styles.authTitle}>
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </Text>
        <Text style={styles.authSubtitle}>
          {mode === 'login' ? 'Sign in with your username' : 'No email required'}
        </Text>

        {/* Mode toggle */}
        <View style={styles.tabRow}>
          {(['login', 'register'] as const).map((m) => (
            <TouchableOpacity key={m} style={[styles.tab, mode === m && styles.tabActive]} onPress={() => setMode(m)}>
              <Text style={[styles.tabText, mode === m && styles.tabTextActive]}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor={C.muted}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={C.muted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          style={[styles.btnPrimary, loading && styles.btnDisabled]}
          onPress={() => void handleSubmit()}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.btnPrimaryText}>
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Text>
          }
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ─────────────────────────────────────────────────────────────
// Artwork Feed Screen
// ─────────────────────────────────────────────────────────────
interface ArtworkItem {
  id: string;
  title: string;
  medium: string;
  likeCount: number;
  viewCount: number;
  author: { username: string; profile: { displayName: string } | null };
}

interface ArtworksData {
  getArtworks: { totalCount: number; edges: Array<{ node: ArtworkItem }> };
}

function ArtworkCard({ artwork }: { artwork: ArtworkItem }): React.JSX.Element {
  return (
    <View style={styles.card}>
      <View style={styles.cardMediumBadge}>
        <Text style={styles.cardMediumText}>{artwork.medium}</Text>
      </View>
      <Text style={styles.cardTitle}>{artwork.title}</Text>
      <Text style={styles.cardAuthor}>
        by {artwork.author.profile?.displayName ?? artwork.author.username}
      </Text>
      <View style={styles.cardStats}>
        <Text style={styles.cardStat}>♥ {artwork.likeCount}</Text>
        <Text style={styles.cardStat}>👁 {artwork.viewCount}</Text>
      </View>
    </View>
  );
}

function DiscoverScreen(): React.JSX.Element {
  const { logout } = useAuth();
  const { data, loading, error, refetch } = useQuery<ArtworksData>(GET_ARTWORKS, {
    variables: { pagination: { first: 20 } },
  });

  const artworks = data?.getArtworks.edges.map((e) => e.node) ?? [];

  return (
    <View style={styles.flex}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover</Text>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator color={C.primary} size="large" style={{ marginTop: 40 }} />}
      {error && <Text style={styles.errorText}>{error.message}</Text>}

      <FlatList<ArtworkItem>
        data={artworks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ArtworkCard artwork={item} />}
        contentContainerStyle={styles.listContent}
        onRefresh={() => void refetch()}
        refreshing={loading}
        ListEmptyComponent={
          !loading ? <Text style={[styles.cardAuthor, { textAlign: 'center', marginTop: 40 }]}>
            No artworks found.
          </Text> : null
        }
      />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// Root App
// ─────────────────────────────────────────────────────────────
export default function App(): React.JSX.Element {
  const [token, setTokenState] = useState<string | null>(
    () => storage.getString('auth_token') ?? null
  );

  const setToken = useCallback((t: string | null) => {
    setTokenState(t);
    if (t) storage.set('auth_token', t);
    else storage.delete('auth_token');
  }, []);

  const logout = useCallback(() => setToken(null), [setToken]);

  return (
    <ApolloProvider client={apolloClient}>
      <AuthContext.Provider value={{ token, setToken, logout }}>
        <SafeAreaView style={styles.safeArea}>
          <StatusBar style="light" backgroundColor={C.bg} />
          {token ? <DiscoverScreen /> : <AuthScreen />}
        </SafeAreaView>
      </AuthContext.Provider>
    </ApolloProvider>
  );
}

// ─────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  flex:            { flex: 1, backgroundColor: C.bg },
  safeArea:        { flex: 1, backgroundColor: C.bg },
  brand:           { fontSize: 28, fontWeight: '800', color: C.primary, marginBottom: 8, textAlign: 'center' },
  authContainer:   { flex: 1, justifyContent: 'center', paddingHorizontal: 28, paddingBottom: 40 },
  authTitle:       { fontSize: 22, fontWeight: '700', color: C.text, textAlign: 'center', marginBottom: 6 },
  authSubtitle:    { fontSize: 13, color: C.muted, textAlign: 'center', marginBottom: 24 },
  tabRow:          { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 4, marginBottom: 20, gap: 4 },
  tab:             { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  tabActive:       { backgroundColor: C.primary },
  tabText:         { color: C.muted, fontSize: 13, fontWeight: '600' },
  tabTextActive:   { color: '#fff' },
  input:           { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 13, color: C.text, fontSize: 15, marginBottom: 14 },
  btnPrimary:      { backgroundColor: C.primary, borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 6, shadowColor: C.primary, shadowOpacity: 0.45, shadowRadius: 16, elevation: 6 },
  btnDisabled:     { opacity: 0.55 },
  btnPrimaryText:  { color: '#fff', fontWeight: '700', fontSize: 15 },
  errorText:       { color: '#f87171', fontSize: 13, marginBottom: 10, textAlign: 'center' },
  header:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  headerTitle:     { fontSize: 22, fontWeight: '800', color: C.text },
  logoutBtn:       { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: C.border },
  logoutText:      { color: C.muted, fontSize: 12, fontWeight: '600' },
  listContent:     { paddingHorizontal: 16, paddingBottom: 24 },
  card:            { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16, marginBottom: 12 },
  cardMediumBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(124,58,237,0.3)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 8 },
  cardMediumText:  { color: '#a78bfa', fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  cardTitle:       { color: C.text, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  cardAuthor:      { color: C.muted, fontSize: 12, marginBottom: 8 },
  cardStats:       { flexDirection: 'row', gap: 16 },
  cardStat:        { color: C.muted, fontSize: 12 },
});
