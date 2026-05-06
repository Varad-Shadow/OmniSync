import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import jwt from 'jsonwebtoken';
import { typeDefs } from './graphql/typeDefs.js';
import { resolvers } from './graphql/resolvers/index.js';
import { imageProcessorMiddleware } from './serverless/imageProcessor.js';
import * as Sentry from '@sentry/node';

// Initialize Monitoring
Sentry.init({
  dsn: process.env['SENTRY_DSN'] || '', // Put real DSN here for prod
  tracesSampleRate: 1.0,
});

// ─────────────────────────────────────────────────────────────
// GraphQL Context
// ─────────────────────────────────────────────────────────────

interface JwtPayload {
  userId: string;
}

interface GraphQLContext {
  userId: string | null;
}

function buildContext(req: express.Request): GraphQLContext {
  const authHeader = req.headers.authorization ?? '';
  if (!authHeader.startsWith('Bearer ')) return { userId: null };

  const token = authHeader.slice(7);
  const secret = process.env['JWT_SECRET'];
  if (!secret) return { userId: null };

  try {
    const payload = jwt.verify(token, secret) as JwtPayload;
    return { userId: payload.userId };
  } catch {
    return { userId: null };
  }
}

// ─────────────────────────────────────────────────────────────
// Bootstrap
// ─────────────────────────────────────────────────────────────

async function bootstrap(): Promise<void> {
  const PORT = parseInt(process.env['PORT'] ?? '4000', 10);
  const app = express();
  const httpServer = http.createServer(app);

  // Apollo Server
  const server = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
    introspection: process.env['NODE_ENV'] !== 'production',
  });

  await server.start();

  // Global middleware
  app.use(cors<cors.CorsRequest>({
    origin: process.env['CLIENT_ORIGIN'] ?? 'http://localhost:5173',
    credentials: true,
  }));
  app.use(express.json({ limit: '35mb' }));

  // GraphQL endpoint
  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => buildContext(req),
    })
  );

  // Serverless image processing endpoint
  app.post('/api/process-image', imageProcessorMiddleware);

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  await new Promise<void>((resolve) => httpServer.listen({ port: PORT }, resolve));

  console.log(`🚀 OmniSync GraphQL server ready at http://localhost:${PORT}/graphql`);
  console.log(`📷 Image processor ready at http://localhost:${PORT}/api/process-image`);
}

bootstrap().catch((err: unknown) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
