import { GraphQLScalarType, Kind } from 'graphql';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

// ─────────────────────────────────────────────────────────────
// Domain Types (strict — no `any`)
// ─────────────────────────────────────────────────────────────

interface UserRecord {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ProfileRecord {
  id: string;
  userId: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  websiteUrl: string | null;
  socialLinks: SocialLinkRecord[];
  followerCount: number;
  followingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

interface SocialLinkRecord {
  platform: string;
  url: string;
}

interface ArtworkRecord {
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
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface GraphQLContext {
  userId: string | null;
}

interface RegisterInput {
  username: string;
  password: string;
}

interface LoginInput {
  username: string;
  password: string;
}

interface UpdateProfileInput {
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  websiteUrl?: string;
  socialLinks?: SocialLinkRecord[];
}

interface CreateArtworkInput {
  title: string;
  description?: string;
  imageUrl: string;
  medium: string;
  tags?: string[];
}

interface UpdateArtworkInput {
  title?: string;
  description?: string;
  status?: string;
  tags?: string[];
}

interface PaginationInput {
  first?: number;
  after?: string;
  last?: number;
  before?: string;
}

interface ArtworkFiltersInput {
  medium?: string;
  status?: string;
  tags?: string[];
  authorId?: string;
}

// ─────────────────────────────────────────────────────────────
// In-Memory Mock Database
// ─────────────────────────────────────────────────────────────

const usersDb = new Map<string, UserRecord>();
const profilesDb = new Map<string, ProfileRecord>();
const artworksDb = new Map<string, ArtworkRecord>();

// Seed data
const seedUserId = uuidv4();
const seedProfileId = uuidv4();
const seedArtworkId = uuidv4();

usersDb.set(seedUserId, {
  id: seedUserId,
  username: 'omnisync_demo',
  passwordHash: bcrypt.hashSync('Demo@1234', 10),
  createdAt: new Date('2024-01-01T00:00:00Z'),
  updatedAt: new Date('2024-01-01T00:00:00Z'),
});

profilesDb.set(seedUserId, {
  id: seedProfileId,
  userId: seedUserId,
  displayName: 'OmniSync Demo Artist',
  bio: 'Exploring the intersection of art and technology.',
  avatarUrl: null,
  websiteUrl: 'https://omnisync.io',
  socialLinks: [{ platform: 'twitter', url: 'https://twitter.com/omnisync' }],
  followerCount: 142,
  followingCount: 37,
  createdAt: new Date('2024-01-01T00:00:00Z'),
  updatedAt: new Date('2024-01-01T00:00:00Z'),
});

artworksDb.set(seedArtworkId, {
  id: seedArtworkId,
  title: 'Geometric Resonance',
  description: 'An exploration of kinetic wireframe geometry.',
  imageUrl: 'https://via.placeholder.com/1200x800',
  thumbnailUrl: 'https://via.placeholder.com/400x300',
  medium: 'DIGITAL',
  status: 'PUBLISHED',
  tags: ['geometric', 'digital', 'wireframe'],
  viewCount: 512,
  likeCount: 89,
  authorId: seedUserId,
  createdAt: new Date('2024-02-15T10:00:00Z'),
  updatedAt: new Date('2024-02-15T10:00:00Z'),
});

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function getJwtSecret(): string {
  const secret = process.env['JWT_SECRET'];
  if (!secret) throw new Error('JWT_SECRET is not set in environment variables.');
  return secret;
}

function signToken(userId: string): string {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: '7d' });
}

function assertAuthenticated(context: GraphQLContext): string {
  if (!context.userId) {
    throw new Error('Authentication required. Please log in.');
  }
  return context.userId;
}

function paginateArray<T extends { id: string; createdAt: Date }>(
  items: T[],
  pagination?: PaginationInput
): { edges: Array<{ node: T; cursor: string }>; pageInfo: { hasNextPage: boolean; hasPreviousPage: boolean; startCursor: string | null; endCursor: string | null }; totalCount: number } {
  const sorted = [...items].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const first = pagination?.first ?? 20;
  const sliced = sorted.slice(0, first);

  const edges = sliced.map((node) => ({
    node,
    cursor: Buffer.from(node.id).toString('base64'),
  }));

  return {
    edges,
    pageInfo: {
      hasNextPage: sorted.length > first,
      hasPreviousPage: false,
      startCursor: edges[0]?.cursor ?? null,
      endCursor: edges[edges.length - 1]?.cursor ?? null,
    },
    totalCount: sorted.length,
  };
}

// ─────────────────────────────────────────────────────────────
// Custom Scalar: DateTime
// ─────────────────────────────────────────────────────────────

const DateTimeScalar = new GraphQLScalarType({
  name: 'DateTime',
  description: 'ISO-8601 DateTime scalar',
  serialize(value: unknown): string {
    if (value instanceof Date) return value.toISOString();
    throw new Error('DateTime scalar serialization error: expected Date instance');
  },
  parseValue(value: unknown): Date {
    if (typeof value === 'string') return new Date(value);
    throw new Error('DateTime scalar parse error: expected ISO string');
  },
  parseLiteral(ast): Date {
    if (ast.kind === Kind.STRING) return new Date(ast.value);
    throw new Error('DateTime scalar literal error: expected string literal');
  },
});

// ─────────────────────────────────────────────────────────────
// Resolvers
// ─────────────────────────────────────────────────────────────

export const resolvers = {
  DateTime: DateTimeScalar,

  // ── Field Resolvers ──────────────────────────────────────────
  User: {
    profile: (parent: UserRecord): ProfileRecord | undefined => profilesDb.get(parent.id),
    artworks: (parent: UserRecord): ArtworkRecord[] =>
      [...artworksDb.values()].filter((a) => a.authorId === parent.id),
  },

  Artwork: {
    author: (parent: ArtworkRecord): UserRecord => {
      const user = usersDb.get(parent.authorId);
      if (!user) throw new Error(`User with id ${parent.authorId} not found.`);
      return user;
    },
  },

  // ── Queries ──────────────────────────────────────────────────
  Query: {
    me: (_parent: unknown, _args: unknown, context: GraphQLContext): UserRecord | undefined => {
      if (!context.userId) return undefined;
      return usersDb.get(context.userId);
    },

    getUser: (_parent: unknown, args: { id: string }): UserRecord | undefined =>
      usersDb.get(args.id),

    getUserByUsername: (_parent: unknown, args: { username: string }): UserRecord | undefined =>
      [...usersDb.values()].find((u) => u.username === args.username),

    getProfile: (_parent: unknown, args: { userId: string }): ProfileRecord | undefined =>
      profilesDb.get(args.userId),

    getArtwork: (_parent: unknown, args: { id: string }): ArtworkRecord | undefined =>
      artworksDb.get(args.id),

    getArtworks: (
      _parent: unknown,
      args: { filters?: ArtworkFiltersInput; pagination?: PaginationInput }
    ) => {
      let items = [...artworksDb.values()];
      const { filters } = args;

      if (filters?.medium) items = items.filter((a) => a.medium === filters.medium);
      if (filters?.status) items = items.filter((a) => a.status === filters.status);
      if (filters?.authorId) items = items.filter((a) => a.authorId === filters.authorId);
      if (filters?.tags && filters.tags.length > 0) {
        items = items.filter((a) => filters.tags!.some((t) => a.tags.includes(t)));
      }

      return paginateArray(items, args.pagination);
    },

    getArtworksByUser: (
      _parent: unknown,
      args: { userId: string; pagination?: PaginationInput }
    ) => {
      const items = [...artworksDb.values()].filter((a) => a.authorId === args.userId);
      return paginateArray(items, args.pagination);
    },
  },

  // ── Mutations ────────────────────────────────────────────────
  Mutation: {
    /**
     * Register with username + password ONLY — no email field.
     */
    registerUser: async (
      _parent: unknown,
      args: { input: RegisterInput }
    ): Promise<{ token: string; user: UserRecord }> => {
      const { username, password } = args.input;

      const existing = [...usersDb.values()].find((u) => u.username === username);
      if (existing) throw new Error(`Username "${username}" is already taken.`);

      if (username.length < 3) throw new Error('Username must be at least 3 characters long.');
      if (password.length < 8) throw new Error('Password must be at least 8 characters long.');

      const passwordHash = await bcrypt.hash(password, 12);
      const id = uuidv4();
      const now = new Date();

      const user: UserRecord = { id, username, passwordHash, createdAt: now, updatedAt: now };
      usersDb.set(id, user);

      // Auto-create blank profile
      const profile: ProfileRecord = {
        id: uuidv4(),
        userId: id,
        displayName: username,
        bio: null,
        avatarUrl: null,
        websiteUrl: null,
        socialLinks: [],
        followerCount: 0,
        followingCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      profilesDb.set(id, profile);

      return { token: signToken(id), user };
    },

    /**
     * Login with username + password ONLY.
     */
    loginUser: async (
      _parent: unknown,
      args: { input: LoginInput }
    ): Promise<{ token: string; user: UserRecord }> => {
      const { username, password } = args.input;
      const user = [...usersDb.values()].find((u) => u.username === username);

      if (!user) throw new Error('Invalid username or password.');

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) throw new Error('Invalid username or password.');

      return { token: signToken(user.id), user };
    },

    updateProfile: (
      _parent: unknown,
      args: { input: UpdateProfileInput },
      context: GraphQLContext
    ): ProfileRecord => {
      const userId = assertAuthenticated(context);
      const profile = profilesDb.get(userId);
      if (!profile) throw new Error('Profile not found.');

      const updated: ProfileRecord = {
        ...profile,
        ...(args.input.displayName !== undefined && { displayName: args.input.displayName }),
        ...(args.input.bio !== undefined && { bio: args.input.bio }),
        ...(args.input.avatarUrl !== undefined && { avatarUrl: args.input.avatarUrl }),
        ...(args.input.websiteUrl !== undefined && { websiteUrl: args.input.websiteUrl }),
        ...(args.input.socialLinks !== undefined && { socialLinks: args.input.socialLinks }),
        updatedAt: new Date(),
      };

      profilesDb.set(userId, updated);
      return updated;
    },

    createArtwork: (
      _parent: unknown,
      args: { input: CreateArtworkInput },
      context: GraphQLContext
    ): ArtworkRecord => {
      const userId = assertAuthenticated(context);
      const id = uuidv4();
      const now = new Date();

      const artwork: ArtworkRecord = {
        id,
        title: args.input.title,
        description: args.input.description ?? null,
        imageUrl: args.input.imageUrl,
        thumbnailUrl: null,
        medium: args.input.medium,
        status: 'DRAFT',
        tags: args.input.tags ?? [],
        viewCount: 0,
        likeCount: 0,
        authorId: userId,
        createdAt: now,
        updatedAt: now,
      };

      artworksDb.set(id, artwork);
      return artwork;
    },

    updateArtwork: (
      _parent: unknown,
      args: { id: string; input: UpdateArtworkInput },
      context: GraphQLContext
    ): ArtworkRecord => {
      const userId = assertAuthenticated(context);
      const artwork = artworksDb.get(args.id);
      if (!artwork) throw new Error('Artwork not found.');
      if (artwork.authorId !== userId) throw new Error('Unauthorized: you do not own this artwork.');

      const updated: ArtworkRecord = {
        ...artwork,
        ...(args.input.title !== undefined && { title: args.input.title }),
        ...(args.input.description !== undefined && { description: args.input.description }),
        ...(args.input.status !== undefined && { status: args.input.status }),
        ...(args.input.tags !== undefined && { tags: args.input.tags }),
        updatedAt: new Date(),
      };

      artworksDb.set(args.id, updated);
      return updated;
    },

    deleteArtwork: (
      _parent: unknown,
      args: { id: string },
      context: GraphQLContext
    ): boolean => {
      const userId = assertAuthenticated(context);
      const artwork = artworksDb.get(args.id);
      if (!artwork) throw new Error('Artwork not found.');
      if (artwork.authorId !== userId) throw new Error('Unauthorized.');
      artworksDb.delete(args.id);
      return true;
    },

    likeArtwork: (
      _parent: unknown,
      args: { id: string },
      _context: GraphQLContext
    ): ArtworkRecord => {
      const artwork = artworksDb.get(args.id);
      if (!artwork) throw new Error('Artwork not found.');
      const updated: ArtworkRecord = { ...artwork, likeCount: artwork.likeCount + 1 };
      artworksDb.set(args.id, updated);
      return updated;
    },
  },
};
