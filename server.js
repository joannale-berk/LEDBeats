/**
 * server.js — LUMINARY Music LED Backend
 *
 * Serves the frontend static files and provides the YouTube URL endpoint.
 * YouTube audio extraction is NOT implemented in this MVP.
 * See the TODO comments below for future yt-dlp + ffmpeg integration.
 *
 * Usage:
 *   npm install express
 *   node server.js
 *   → open http://localhost:3000
 */

const express = require('express');
const path    = require('path');

const app  = express();
const PORT = 3000;

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────

// Parse incoming JSON request bodies
app.use(express.json());

// Serve static frontend files from /public
app.use(express.static(path.join(__dirname, 'public')));

// ─── ROUTES ───────────────────────────────────────────────────────────────────

/**
 * POST /api/load-youtube
 *
 * Accepts a YouTube URL and (in a future implementation) would:
 *   1. Validate and sanitize the URL
 *   2. Spawn yt-dlp to download audio stream to a temp file
 *   3. Use ffmpeg to transcode to browser-friendly format (e.g. mp3/ogg)
 *   4. Return a path the frontend can load via <audio src="...">
 *
 * MVP: Returns a structured "not implemented" response.
 * Frontend gracefully degrades to local audio file mode.
 */
app.post('/api/load-youtube', async (req, res) => {
  const { url } = req.body;

  // ── Basic input validation ────────────────────────────────────────────────
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return res.status(400).json({
      status: 'error',
      message: 'No URL provided.',
      audioPath: null,
    });
  }

  const trimmedUrl = url.trim();

  // ── Basic YouTube URL shape check ─────────────────────────────────────────
  const ytRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]+/;
  if (!ytRegex.test(trimmedUrl)) {
    return res.status(400).json({
      status: 'error',
      message: 'Not a valid YouTube URL.',
      audioPath: null,
    });
  }

  console.log(`[YouTube] URL received: ${trimmedUrl}`);

  // ── TODO: Implement YouTube audio extraction pipeline ─────────────────────
  //
  // Step 1 — Download audio with yt-dlp:
  //
  //   const { execFile } = require('child_process');
  //   const tmpPath = path.join(__dirname, 'tmp', `audio_${Date.now()}`);
  //   execFile('yt-dlp', [
  //     '-x',                     // extract audio only
  //     '--audio-format', 'mp3',  // convert to mp3
  //     '-o', tmpPath + '.%(ext)s',
  //     trimmedUrl,
  //   ], (err, stdout, stderr) => { ... });
  //
  // Step 2 — Transcode with ffmpeg if needed:
  //
  //   execFile('ffmpeg', [
  //     '-i', inputPath,
  //     '-b:a', '192k',
  //     outputPath,
  //   ], ...);
  //
  // Step 3 — Serve the file at a static route, return the path:
  //
  //   app.use('/tmp', express.static(path.join(__dirname, 'tmp')));
  //   return res.json({ status: 'ok', audioPath: `/tmp/${filename}` });
  //
  // The frontend would then set:
  //   audioEl.src = data.audioPath;
  //   audioEl.load();
  //
  // ──────────────────────────────────────────────────────────────────────────

  // MVP stub response — tells frontend extraction is not yet available
  return res.status(200).json({
    status: 'not_implemented',
    message: 'YouTube audio extraction is not implemented in this MVP. '
           + 'To enable it, install yt-dlp and ffmpeg, then implement the pipeline '
           + 'in server.js (see TODO comments). Use local audio file mode for now.',
    audioPath: null,
    url: trimmedUrl,
  });
});

// ─── CATCHALL → SPA ──────────────────────────────────────────────────────────

// Serve index.html for any unmatched routes (SPA pattern)
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── START ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log('');
  console.log('  🎵 LUMINARY Music LED Server');
  console.log('  ─────────────────────────────────');
  console.log(`  Running at: http://localhost:${PORT}`);
  console.log('  Mode: MVP (YouTube stub, local audio active)');
  console.log('');
  console.log('  Connect your Arduino, open the URL, and enjoy!');
  console.log('');
});
