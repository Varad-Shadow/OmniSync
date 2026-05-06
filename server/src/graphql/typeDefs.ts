import { gql } from 'graphql-tag';

export const typeDefs = gql`
  # ─────────────────────────────────────────────────────────────
  # Scalars
  # ─────────────────────────────────────────────────────────────
  scalar DateTime
  scalar Upload

  # ─────────────────────────────────────────────────────────────
  # Enums
  # ─────────────────────────────────────────────────────────────
  enum ArtworkStatus {
    DRAFT
    PUBLISHED
    ARCHIVED
  }

  enum ArtworkMedium {
    DIGITAL
    OIL
    WATERCOLOR
    ACRYLIC
    SCULPTURE
    PHOTOGRAPHY
    MIXED_MEDIA
  }

  # ─────────────────────────────────────────────────────────────
  # User — username-only auth (no email)
  # ─────────────────────────────────────────────────────────────
  type User {
    id: ID!
    username: String!
    createdAt: DateTime!
    updatedAt: DateTime!
    profile: Profile
    artworks: [Artwork!]!
  }

  type Profile {
    id: ID!
    userId: ID!
    displayName: String!
    bio: String
    avatarUrl: String
    websiteUrl: String
    socialLinks: [SocialLink!]!
    followerCount: Int!
    followingCount: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type SocialLink {
    platform: String!
    url: String!
  }

  # ─────────────────────────────────────────────────────────────
  # Artwork
  # ─────────────────────────────────────────────────────────────
  type Artwork {
    id: ID!
    title: String!
    description: String
    imageUrl: String!
    thumbnailUrl: String
    medium: ArtworkMedium!
    status: ArtworkStatus!
    tags: [String!]!
    viewCount: Int!
    likeCount: Int!
    author: User!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type ArtworkConnection {
    edges: [ArtworkEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }

  type ArtworkEdge {
    node: Artwork!
    cursor: String!
  }

  type PageInfo {
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
    startCursor: String
    endCursor: String
  }

  # ─────────────────────────────────────────────────────────────
  # Auth Payloads
  # ─────────────────────────────────────────────────────────────
  type AuthPayload {
    token: String!
    user: User!
  }

  # ─────────────────────────────────────────────────────────────
  # Image Processing Result
  # ─────────────────────────────────────────────────────────────
  type ProcessedImage {
    originalUrl: String!
    compressedUrl: String!
    thumbnailUrl: String!
    originalSizeKb: Float!
    compressedSizeKb: Float!
    compressionRatio: Float!
  }

  # ─────────────────────────────────────────────────────────────
  # Inputs
  # ─────────────────────────────────────────────────────────────
  input RegisterInput {
    username: String!
    password: String!
  }

  input LoginInput {
    username: String!
    password: String!
  }

  input UpdateProfileInput {
    displayName: String
    bio: String
    avatarUrl: String
    websiteUrl: String
    socialLinks: [SocialLinkInput!]
  }

  input SocialLinkInput {
    platform: String!
    url: String!
  }

  input CreateArtworkInput {
    title: String!
    description: String
    imageUrl: String!
    medium: ArtworkMedium!
    tags: [String!]
  }

  input UpdateArtworkInput {
    title: String
    description: String
    status: ArtworkStatus
    tags: [String!]
  }

  input ArtworkFiltersInput {
    medium: ArtworkMedium
    status: ArtworkStatus
    tags: [String!]
    authorId: ID
  }

  input PaginationInput {
    first: Int
    after: String
    last: Int
    before: String
  }

  # ─────────────────────────────────────────────────────────────
  # Root Operations
  # ─────────────────────────────────────────────────────────────
  type Query {
    # Auth context
    me: User

    # User queries
    getUser(id: ID!): User
    getUserByUsername(username: String!): User

    # Profile queries
    getProfile(userId: ID!): Profile

    # Artwork queries
    getArtwork(id: ID!): Artwork
    getArtworks(
      filters: ArtworkFiltersInput
      pagination: PaginationInput
    ): ArtworkConnection!
    getArtworksByUser(
      userId: ID!
      pagination: PaginationInput
    ): ArtworkConnection!
  }

  type Mutation {
    # Username-only auth — no email anywhere
    registerUser(input: RegisterInput!): AuthPayload!
    loginUser(input: LoginInput!): AuthPayload!

    # Profile management
    updateProfile(input: UpdateProfileInput!): Profile!

    # Artwork CRUD
    createArtwork(input: CreateArtworkInput!): Artwork!
    updateArtwork(id: ID!, input: UpdateArtworkInput!): Artwork!
    deleteArtwork(id: ID!): Boolean!

    # Interactions
    likeArtwork(id: ID!): Artwork!
  }
`;
