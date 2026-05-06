import sharp from 'sharp';
import { IncomingMessage, ServerResponse } from 'http';

interface ProcessImageOptions {
  maxWidthPx: number;
  jpegQuality: number;
  thumbnailWidthPx: number;
  thumbnailQuality: number;
}

interface ProcessedImageResult {
  originalSizeKb: number;
  compressedSizeKb: number;
  compressionRatio: number;
  compressedBuffer: Buffer;
  thumbnailBuffer: Buffer;
  format: string;
}

const DEFAULT_OPTIONS: ProcessImageOptions = {
  maxWidthPx: 2048,
  jpegQuality: 82,
  thumbnailWidthPx: 400,
  thumbnailQuality: 70,
};

/**
 * Processes a high-resolution image buffer:
 * - Resizes to max width preserving aspect ratio
 * - Compresses to JPEG with mozjpeg
 * - Generates an attention-cropped thumbnail
 * - Strips EXIF metadata for privacy
 */
export async function processImage(
  inputBuffer: Buffer,
  options: Partial<ProcessImageOptions> = {}
): Promise<ProcessedImageResult> {
  const opts: ProcessImageOptions = { ...DEFAULT_OPTIONS, ...options };
  const originalSizeKb = inputBuffer.length / 1024;
  const metadata = await sharp(inputBuffer).metadata();
  const format = metadata.format ?? 'jpeg';

  const compressedBuffer = await sharp(inputBuffer)
    .rotate()
    .resize({ width: opts.maxWidthPx, withoutEnlargement: true, fit: 'inside' })
    .jpeg({ quality: opts.jpegQuality, mozjpeg: true })
    .withMetadata({ exif: {} })
    .toBuffer();

  const thumbnailBuffer = await sharp(inputBuffer)
    .rotate()
    .resize({ width: opts.thumbnailWidthPx, height: opts.thumbnailWidthPx, fit: 'cover', position: 'attention' })
    .jpeg({ quality: opts.thumbnailQuality, mozjpeg: true })
    .withMetadata({ exif: {} })
    .toBuffer();

  const compressedSizeKb = compressedBuffer.length / 1024;
  const compressionRatio = originalSizeKb > 0 ? (1 - compressedSizeKb / originalSizeKb) * 100 : 0;

  return { originalSizeKb, compressedSizeKb, compressionRatio, compressedBuffer, thumbnailBuffer, format };
}

interface LambdaEvent {
  httpMethod: string;
  body: string | null;
}

interface LambdaResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

/** Serverless Lambda-compatible handler — accepts base64-encoded image in JSON body. */
export async function handler(event: LambdaEvent): Promise<LambdaResponse> {
  const jsonHeaders = { 'Content-Type': 'application/json' };

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: jsonHeaders, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }
  if (!event.body) {
    return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Body required' }) };
  }

  let parsed: { image?: string; options?: Partial<ProcessImageOptions> };
  try {
    parsed = JSON.parse(event.body) as { image?: string; options?: Partial<ProcessImageOptions> };
  } catch {
    return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  if (!parsed.image) {
    return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Missing "image" base64 field' }) };
  }

  const inputBuffer = Buffer.from(parsed.image, 'base64');
  if (inputBuffer.length > 30 * 1024 * 1024) {
    return { statusCode: 413, headers: jsonHeaders, body: JSON.stringify({ error: 'Image exceeds 30MB limit' }) };
  }

  try {
    const result = await processImage(inputBuffer, parsed.options);
    return {
      statusCode: 200,
      headers: jsonHeaders,
      body: JSON.stringify({
        originalSizeKb: Math.round(result.originalSizeKb * 100) / 100,
        compressedSizeKb: Math.round(result.compressedSizeKb * 100) / 100,
        compressionRatio: Math.round(result.compressionRatio * 100) / 100,
        format: result.format,
        compressedImage: result.compressedBuffer.toString('base64'),
        thumbnailImage: result.thumbnailBuffer.toString('base64'),
      }),
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return { statusCode: 500, headers: jsonHeaders, body: JSON.stringify({ error: message }) };
  }
}

/** Express middleware wrapper for local development. */
export function imageProcessorMiddleware(
  req: IncomingMessage & { body?: { image?: string; options?: Partial<ProcessImageOptions> } },
  res: ServerResponse
): void {
  const body = req.body;
  if (!body?.image) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Missing image data' }));
    return;
  }
  processImage(Buffer.from(body.image, 'base64'), body.options)
    .then((result) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        originalSizeKb: Math.round(result.originalSizeKb * 100) / 100,
        compressedSizeKb: Math.round(result.compressedSizeKb * 100) / 100,
        compressionRatio: Math.round(result.compressionRatio * 100) / 100,
        format: result.format,
      }));
    })
    .catch((err: unknown) => {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Error' }));
    });
}
