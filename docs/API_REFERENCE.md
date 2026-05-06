# OmniSync GraphQL API Reference

> **Base URL (Development):** `http://localhost:4000/graphql`
> **Protocol:** HTTP POST with `Content-Type: application/json`

---

## Authentication

OmniSync uses **username-only authentication**. There is no email field anywhere in the system.

All protected operations require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <JWT_TOKEN>
```

---

## Scalars

| Scalar | Description |
|---|---|
| `DateTime` | ISO-8601 string (e.g., `"2024-03-15T10:00:00.000Z"`) |

---

## Types

### `User`

```graphql
type User {
  id:        ID!
  username:  String!      # The ONLY identifier — no email
  createdAt: DateTime!
  updatedAt: DateTime!
  profile:   Profile
  artworks:  [Artwork!]!
}
```

### `Profile`

```graphql
type Profile {
  id:             ID!
  userId:         ID!
  displayName:    String!
  bio:            String
  avatarUrl:      String
  websiteUrl:     String
  socialLinks:    [SocialLink!]!
  followerCount:  Int!
  followingCount: Int!
  createdAt:      DateTime!
  updatedAt:      DateTime!
}
```

### `Artwork`

```graphql
type Artwork {
  id:           ID!
  title:        String!
  description:  String
  imageUrl:     String!
  thumbnailUrl: String
  medium:       ArtworkMedium!
  status:       ArtworkStatus!
  tags:         [String!]!
  viewCount:    Int!
  likeCount:    Int!
  author:       User!
  createdAt:    DateTime!
  updatedAt:    DateTime!
}
```

### `AuthPayload`

```graphql
type AuthPayload {
  token: String!   # JWT valid for 7 days
  user:  User!
}
```

---

## Enums

```graphql
enum ArtworkMedium {
  DIGITAL | OIL | WATERCOLOR | ACRYLIC | SCULPTURE | PHOTOGRAPHY | MIXED_MEDIA
}

enum ArtworkStatus {
  DRAFT | PUBLISHED | ARCHIVED
}
```

---

## Queries

### `me` — Get current authenticated user

```graphql
query GetMe {
  me {
    id
    username
    profile { displayName bio avatarUrl followerCount }
  }
}
```

> Requires `Authorization: Bearer <token>`

---

### `getUser(id: ID!)` — Get user by ID

```graphql
query GetUser($id: ID!) {
  getUser(id: $id) { id username profile { displayName } }
}
```

---

### `getUserByUsername(username: String!)` — Lookup by username

```graphql
query GetUserByUsername($username: String!) {
  getUserByUsername(username: $username) { id username }
}
```

---

### `getArtworks` — Paginated artwork list

```graphql
query GetArtworks($filters: ArtworkFiltersInput, $pagination: PaginationInput) {
  getArtworks(filters: $filters, pagination: $pagination) {
    totalCount
    pageInfo { hasNextPage endCursor }
    edges { cursor node { id title medium likeCount author { username } } }
  }
}
```

**Filter inputs:**

| Field | Type | Description |
|---|---|---|
| `medium` | `ArtworkMedium` | Filter by medium |
| `status` | `ArtworkStatus` | Filter by status |
| `tags` | `[String!]` | Filter by any matching tag |
| `authorId` | `ID` | Filter by user ID |

---

## Mutations

### `registerUser` — Username-only Registration

> ⚠️ No email field. Username is the sole identifier.

```graphql
mutation RegisterUser($input: RegisterInput!) {
  registerUser(input: $input) {
    token
    user { id username }
  }
}
```

**Input:**

```json
{
  "input": {
    "username": "my_username",
    "password": "MinLength8Chars"
  }
}
```

**Validation Rules:**
- `username`: min 3 chars, must be unique
- `password`: min 8 chars

**Response:**

```json
{
  "data": {
    "registerUser": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": { "id": "uuid-v4", "username": "my_username" }
    }
  }
}
```

---

### `loginUser` — Username-only Login

```graphql
mutation LoginUser($input: LoginInput!) {
  loginUser(input: $input) {
    token
    user { id username }
  }
}
```

**Input:**

```json
{
  "input": {
    "username": "my_username",
    "password": "MyPassword1"
  }
}
```

---

### `createArtwork`

> Requires authentication.

```graphql
mutation CreateArtwork($input: CreateArtworkInput!) {
  createArtwork(input: $input) {
    id title status medium createdAt
  }
}
```

**Input:**

```json
{
  "input": {
    "title": "Geometric Resonance",
    "imageUrl": "https://cdn.example.com/artwork.jpg",
    "medium": "DIGITAL",
    "description": "Optional description.",
    "tags": ["abstract", "geometry"]
  }
}
```

---

### `updateProfile`

> Requires authentication.

```graphql
mutation UpdateProfile($input: UpdateProfileInput!) {
  updateProfile(input: $input) {
    displayName bio avatarUrl
  }
}
```

---

### `likeArtwork(id: ID!)`

```graphql
mutation LikeArtwork($id: ID!) {
  likeArtwork(id: $id) { id likeCount }
}
```

---

## Serverless: Image Processor

**Endpoint:** `POST /api/process-image`

**Request:**

```json
{
  "image": "<base64-encoded-image>",
  "options": {
    "maxWidthPx": 2048,
    "jpegQuality": 82,
    "thumbnailWidthPx": 400,
    "thumbnailQuality": 70
  }
}
```

**Response:**

```json
{
  "originalSizeKb": 4200.5,
  "compressedSizeKb": 340.2,
  "compressionRatio": 91.9,
  "format": "jpeg",
  "compressedImage": "<base64>",
  "thumbnailImage": "<base64>"
}
```

**Limits:** Max input 30 MB. Smart-crop thumbnail uses libvips attention detection.
