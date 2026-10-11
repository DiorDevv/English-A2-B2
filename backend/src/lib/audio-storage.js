import path from 'path';
import fs from 'fs';
import {Readable} from 'stream';
import {fileURLToPath} from 'url';
import logger from './logger.js';

// Speaking recordings are stored in a private Vercel Blob store when
// BLOB_READ_WRITE_TOKEN is set (serverless /tmp is wiped between invocations),
// otherwise on local disk (Docker / development).
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = path.join(__dirname, '../../audio');

const CONTENT_TYPES = {
  '.webm': 'audio/webm',
  '.mp4': 'audio/mp4',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
};

const contentTypeFor = fn => CONTENT_TYPES[path.extname(fn)] || 'application/octet-stream';
const blobPath = fn => `audio/${fn}`;

// Filenames are generated server-side; still reject anything that is not a plain file name.
export function isSafeFilename(fn) {
  return typeof fn === 'string' && /^[A-Za-z0-9_.-]+$/.test(fn) && !fn.startsWith('.');
}

if (!useBlob && !fs.existsSync(AUDIO_DIR)) {
  try { fs.mkdirSync(AUDIO_DIR, {recursive: true}); } catch (e) { logger.error('Audio dir:', e.message); }
}

export async function saveAudio(fn, buf) {
  if (useBlob) {
    const {put} = await import('@vercel/blob');
    await put(blobPath(fn), buf, {access: 'private', contentType: contentTypeFor(fn), addRandomSuffix: false});
    return;
  }
  await fs.promises.writeFile(path.join(AUDIO_DIR, fn), buf);
}

// Returns {stream, contentType} or null when the recording does not exist.
export async function readAudio(fn) {
  if (useBlob) {
    const {get} = await import('@vercel/blob');
    const result = await get(blobPath(fn), {access: 'private'});
    if (!result || !result.stream) return null;
    return {stream: Readable.fromWeb(result.stream), contentType: result.blob.contentType || contentTypeFor(fn)};
  }
  const filePath = path.join(AUDIO_DIR, fn);
  if (!fs.existsSync(filePath)) return null;
  return {stream: fs.createReadStream(filePath), contentType: contentTypeFor(fn)};
}
