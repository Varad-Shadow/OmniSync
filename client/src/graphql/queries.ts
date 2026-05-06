import { gql } from '@apollo/client';

// ─────────────────────────────────────────────────────────────
// Fragments
// ─────────────────────────────────────────────────────────────

export const USER_FIELDS = gql`
  fragment UserFields on User {
    id
    username
    createdAt
    updatedAt
  }
`;

export const PROFILE_FIELDS = gql`
  fragment ProfileFields on Profile {
    id
    userId
    displayName
    bio
    avatarUrl
    websiteUrl
    followerCount
    followingCount
    socialLinks {
      platform
      url
    }
    createdAt
    updatedAt
  }
`;

export const ARTWORK_FIELDS = gql`
  fragment ArtworkFields on Artwork {
    id
    title
    description
    imageUrl
    thumbnailUrl
    medium
    status
    tags
    viewCount
    likeCount
    createdAt
    updatedAt
  }
`;

// ─────────────────────────────────────────────────────────────
// Queries
// ─────────────────────────────────────────────────────────────

export const GET_ME = gql`
  ${USER_FIELDS}
  ${PROFILE_FIELDS}
  query GetMe {
    me {
      ...UserFields
      profile {
        ...ProfileFields
      }
    }
  }
`;

export const GET_USER = gql`
  ${USER_FIELDS}
  ${PROFILE_FIELDS}
  query GetUser($id: ID!) {
    getUser(id: $id) {
      ...UserFields
      profile {
        ...ProfileFields
      }
    }
  }
`;

export const GET_USER_BY_USERNAME = gql`
  ${USER_FIELDS}
  ${PROFILE_FIELDS}
  query GetUserByUsername($username: String!) {
    getUserByUsername(username: $username) {
      ...UserFields
      profile {
        ...ProfileFields
      }
    }
  }
`;

export const GET_PROFILE = gql`
  ${PROFILE_FIELDS}
  query GetProfile($userId: ID!) {
    getProfile(userId: $userId) {
      ...ProfileFields
    }
  }
`;

export const GET_ARTWORKS = gql`
  ${ARTWORK_FIELDS}
  query GetArtworks($filters: ArtworkFiltersInput, $pagination: PaginationInput) {
    getArtworks(filters: $filters, pagination: $pagination) {
      totalCount
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
      edges {
        cursor
        node {
          ...ArtworkFields
          author {
            id
            username
            profile {
              displayName
              avatarUrl
            }
          }
        }
      }
    }
  }
`;

export const GET_ARTWORK = gql`
  ${ARTWORK_FIELDS}
  query GetArtwork($id: ID!) {
    getArtwork(id: $id) {
      ...ArtworkFields
      author {
        id
        username
        profile {
          displayName
          avatarUrl
          websiteUrl
        }
      }
    }
  }
`;

export const GET_ARTWORKS_BY_USER = gql`
  ${ARTWORK_FIELDS}
  query GetArtworksByUser($userId: ID!, $pagination: PaginationInput) {
    getArtworksByUser(userId: $userId, pagination: $pagination) {
      totalCount
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        cursor
        node {
          ...ArtworkFields
        }
      }
    }
  }
`;

// ─────────────────────────────────────────────────────────────
// Mutations
// ─────────────────────────────────────────────────────────────

export const REGISTER_USER = gql`
  ${USER_FIELDS}
  mutation RegisterUser($input: RegisterInput!) {
    registerUser(input: $input) {
      token
      user {
        ...UserFields
      }
    }
  }
`;

export const LOGIN_USER = gql`
  ${USER_FIELDS}
  mutation LoginUser($input: LoginInput!) {
    loginUser(input: $input) {
      token
      user {
        ...UserFields
      }
    }
  }
`;

export const UPDATE_PROFILE = gql`
  ${PROFILE_FIELDS}
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      ...ProfileFields
    }
  }
`;

export const CREATE_ARTWORK = gql`
  ${ARTWORK_FIELDS}
  mutation CreateArtwork($input: CreateArtworkInput!) {
    createArtwork(input: $input) {
      ...ArtworkFields
    }
  }
`;

export const UPDATE_ARTWORK = gql`
  ${ARTWORK_FIELDS}
  mutation UpdateArtwork($id: ID!, $input: UpdateArtworkInput!) {
    updateArtwork(id: $id, input: $input) {
      ...ArtworkFields
    }
  }
`;

export const DELETE_ARTWORK = gql`
  mutation DeleteArtwork($id: ID!) {
    deleteArtwork(id: $id)
  }
`;

export const LIKE_ARTWORK = gql`
  mutation LikeArtwork($id: ID!) {
    likeArtwork(id: $id) {
      id
      likeCount
    }
  }
`;
