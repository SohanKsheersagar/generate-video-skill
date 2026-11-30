import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { basename, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const MAX_THUMBNAIL_BYTES = 2 * 1024 * 1024;
const MAX_TITLE_CHARS = 100;
const MAX_DESCRIPTION_BYTES = 5000;
const MAX_TAGS_COUNT = 30;
const MAX_TAGS_CHARS = 500;

export function sanitizeSlug(value) {
  const slug = String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (!slug) throw new Error('Provide a non-empty video name or directory slug.');
  return slug;
}

export function validateYouTubeMetadata(meta) {
  const title = String(meta.title ?? '').trim();
  const description = String(meta.description ?? '').trim();
  const tags = Array.isArray(meta.tags)
    ? meta.tags.map((item) => String(item).trim()).filter(Boolean)
    : [];
  const queries = Array.isArray(meta.queries)
    ? meta.queries.map((item) => String(item).trim()).filter(Boolean)
    : [];

  if (!title || title.length > MAX_TITLE_CHARS) {
    throw new Error(`Title must be 1 to ${MAX_TITLE_CHARS} characters (got ${title.length}).`);
  }
  if (/[<>]/.test(title + description)) {
    throw new Error('Title and description must not contain angle brackets (< or >).');
  }
  if (Buffer.byteLength(description, 'utf8') > MAX_DESCRIPTION_BYTES) {
    throw new Error(`Description exceeds ${MAX_DESCRIPTION_BYTES} UTF-8 bytes.`);
  }
  if (tags.length > MAX_TAGS_COUNT) {
    throw new Error(`Use at most ${MAX_TAGS_COUNT} tags (got ${tags.length}).`);
  }
  const tagsLength = tags.map((tag) => (/\s/.test(tag) ? `"${tag}"` : tag)).join(',').length;
  if (tagsLength > MAX_TAGS_CHARS) {
    throw new Error(`Combined tags exceed ${MAX_TAGS_CHARS} characters (got ${tagsLength}).`);
  }

  return {
    title,
    description,
    tags,
    queries,
    categoryId: String(meta.categoryId || '27'),
    privacy: ['private', 'unlisted', 'public'].includes(meta.privacy) ? meta.privacy : 'private',
    publishAt: meta.publishAt ? String(meta.publishAt).trim() : undefined,
    playlistId: meta.playlistId ? String(meta.playlistId).trim() : undefined,
    playlistTitle: meta.playlistTitle ? String(meta.playlistTitle).trim() : undefined,
    madeForKids: typeof meta.madeForKids === 'boolean' ? meta.madeForKids : false,
    containsSyntheticMedia: typeof meta.containsSyntheticMedia === 'boolean' ? meta.containsSyntheticMedia : false,
  };
}

async function fileExists(path) {
  try {
    const info = await stat(path);
    return info.isFile() ? info : null;
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function firstExisting(candidates) {
  for (const candidate of candidates) {
    if (candidate && (await fileExists(candidate))) return candidate;
  }
  return null;
}

async function exportThumbnail(source, destDir, slug) {
  const ext = extname(source).toLowerCase();
  const safeExt = ext === '.png' ? '.png' : '.jpg';
  const target = join(destDir, `${slug}-thumbnail${safeExt}`);
  if (resolve(source) !== resolve(target)) {
    await copyFile(source, target);
  }
  const info = await stat(target);
  if (info.size <= MAX_THUMBNAIL_BYTES) return target;

  // YouTube caps custom thumbnails at 2 MB; compress to JPEG if larger.
  const jpegTarget = join(destDir, `${slug}-thumbnail.jpg`);
  const result = spawnSync('ffmpeg', ['-y', '-i', source, '-q:v', '3', jpegTarget], { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`Thumbnail exceeds 2 MB and ffmpeg conversion failed: ${result.stderr}`);
  }
  const jpegInfo = await stat(jpegTarget);
  if (jpegInfo.size > MAX_THUMBNAIL_BYTES) {
    throw new Error(`Converted thumbnail is still larger than 2 MB (${jpegInfo.size} bytes).`);
  }
  return jpegTarget;
}

export function formatSeoMarkdown(meta, { slug, platform, files }) {
  const lines = [
    `# ${meta.title}`,
    '',
    `- **Slug:** \`${slug}\``,
    `- **Platform:** \`${platform}\``,
    `- **Privacy (default):** \`${meta.privacy}\``,
    '',
    '## Title',
    '',
    meta.title,
    '',
    '## Description',
    '',
    meta.description,
    '',
    '## Tags',
    '',
    meta.tags.join(', '),
    '',
  ];
  if (meta.queries.length) {
    lines.push('## Target Search Queries (YT SEO Query Test)', '');
    for (const query of meta.queries) lines.push(`- ${query}`);
    lines.push('');
  }
  lines.push('## Deliverable Files', '');
  for (const [label, filePath] of Object.entries(files)) {
    if (filePath) lines.push(`- **${label}:** \`${filePath}\``);
  }
  lines.push('');
  return lines.join('\n');
}

export async function finalizeBundle(options) {
  const dir = resolve(options.dir);
  const slug = sanitizeSlug(options.name || basename(dir));
  const platform = String(options.platform || 'youtube').toLowerCase();
  const outDir = join(dir, 'out');
  const pkgDir = join(outDir, 'package', platform);

  await mkdir(dir, { recursive: true });

  const mp4Source = await firstExisting([
    join(pkgDir, 'video.mp4'),
    join(outDir, `video-${platform}.mp4`),
    join(outDir, 'video.mp4'),
  ]);
  if (!mp4Source) throw new Error(`No rendered MP4 found in ${outDir}. Run explainroo render first.`);

  const srtSource = await firstExisting([join(pkgDir, 'video.srt'), join(outDir, 'video.srt')]);
  const vttSource = await firstExisting([join(pkgDir, 'video.vtt'), join(outDir, 'video.vtt')]);
  const thumbSource = await firstExisting([
    options.thumbnail ? resolve(options.thumbnail) : null,
    join(pkgDir, 'video.cover.jpg'),
    join(outDir, 'video.cover.jpg'),
  ]);

  const videoPath = join(dir, `${slug}.mp4`);
  if (resolve(mp4Source) !== resolve(videoPath)) await copyFile(mp4Source, videoPath);

  let srtPath = null;
  if (srtSource) {
    srtPath = join(dir, `${slug}.srt`);
    if (resolve(srtSource) !== resolve(srtPath)) await copyFile(srtSource, srtPath);
  }

  let vttPath = null;
  if (vttSource) {
    vttPath = join(dir, `${slug}.vtt`);
    if (resolve(vttSource) !== resolve(vttPath)) await copyFile(vttSource, vttPath);
  }

  const thumbnailPath = thumbSource ? await exportThumbnail(thumbSource, dir, slug) : null;

  let metadataPath = null;
  let seoPath = null;
  let validated = null;

  if (options.meta) {
    const raw = JSON.parse(await readFile(resolve(options.meta), 'utf8'));
    validated = validateYouTubeMetadata(raw);
    const files = { videoPath, thumbnailPath, srtPath, vttPath };
    seoPath = join(dir, 'seo.md');
    await writeFile(seoPath, formatSeoMarkdown(validated, { slug, platform, files }), 'utf8');

    const manifest = {
      slug,
      platform,
      createdAt: new Date().toISOString(),
      files,
      seo: validated,
      youtubeUploadInput: {
        videoPath,
        ...(thumbnailPath ? { thumbnailPath } : {}),
        ...(srtPath || vttPath ? { captionPath: srtPath || vttPath } : {}),
        title: validated.title,
        description: validated.description,
        tags: validated.tags,
        categoryId: validated.categoryId,
        privacy: validated.privacy,
        ...(validated.publishAt ? { publishAt: validated.publishAt } : {}),
        ...(validated.playlistId ? { playlistId: validated.playlistId } : {}),
        ...(validated.playlistTitle ? { playlistTitle: validated.playlistTitle } : {}),
        madeForKids: validated.madeForKids,
        containsSyntheticMedia: validated.containsSyntheticMedia,
      },
    };
    metadataPath = join(dir, 'metadata.json');
    await writeFile(metadataPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  }

  return {
    directory: dir,
    slug,
    platform,
    videoPath,
    thumbnailPath,
    srtPath,
    vttPath,
    seoPath,
    metadataPath,
    seo: validated,
  };
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const value = argv[i + 1];
    if (!value || value.startsWith('--')) throw new Error(`Missing value for --${key}`);
    args[key] = value;
    i += 1;
  }
  if (!args.dir) {
    throw new Error('Usage: node finalize-bundle.mjs --dir videos/<name> [--platform youtube|shorts|reels] [--thumbnail path] [--meta seo.json] [--name slug]');
  }
  return args;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const result = await finalizeBundle(parseArgs(process.argv.slice(2)));
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  } catch (error) {
    process.stderr.write(`Error: ${error.message}\n`);
    process.exitCode = 1;
  }
}
