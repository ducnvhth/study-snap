/**
 * StudySnap — Bộ xử lý Ghi âm Giọng nói (MediaRecorder), Tải file Audio/Video
 * & Trình phát Voice tương tác (Play/Pause, Tua đoạn cần nghe, -5s, Thời lượng 00:00 / 01:18)
 */

window.StudySnapAudio = (function () {
  let activeRecorder = null;
  let isProcessingRecording = false;
  let recordedChunks = [];
  let timerInterval = null;
  let startTime = 0;

  // Quản lý các phiên phát âm thanh tương tác (Play / Pause / Seek / Time readout)
  const playerSessions = {};
  const resolvedMediaCache = {};
  const resolvedBlobCache = {};
  const inflightMediaFetches = {};
  const driveMediaErrors = {};
  const dataBlobUrlCache = {};
  const MEDIA_CACHE_NAME = 'studysnap-drive-media-v3';
  let activePlayerId = null;

  const AUDIO_EXT_MIME_MAP = {
    m4a: 'audio/mp4',
    m4b: 'audio/mp4',
    aac: 'audio/aac',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    ogg: 'audio/ogg',
    oga: 'audio/ogg',
    opus: 'audio/opus',
    weba: 'audio/webm',
    webm: 'audio/webm',
    flac: 'audio/flac',
    caf: 'audio/x-caf',
    amr: 'audio/amr',
    '3gp': 'audio/3gpp'
  };

  const VIDEO_EXT_MIME_MAP = {
    mp4: 'video/mp4',
    m4v: 'video/mp4',
    mov: 'video/quicktime',
    avi: 'video/x-msvideo',
    mkv: 'video/x-matroska',
    ogv: 'video/ogg',
    webm: 'video/webm',
    '3gp': 'video/3gpp'
  };

  const IMAGE_EXT_MIME_MAP = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif',
    heic: 'image/heic',
    heif: 'image/heif',
    bmp: 'image/bmp'
  };

  function isVideoSubmission(url, mediaType, mimeType) {
    const cleanType = String(mediaType || '').trim().toLowerCase();
    const cleanMime = String(mimeType || '').trim().toLowerCase();
    const cleanUrl = String(url || '').trim().toLowerCase();
    if (cleanType === 'image' || cleanMime.indexOf('image/') === 0 || cleanUrl.indexOf('data:image/') === 0) {
      return false;
    }
    if (cleanType === 'video' || cleanMime.indexOf('video/') === 0 || cleanUrl.indexOf('data:video/') === 0) {
      return true;
    }
    if (cleanType === 'audio') return false;
    return /(?:[?&]mime=video(?:%2f|\/))|\.(?:mp4|mov|m4v|avi|mkv|ogv)(?:$|[?#])/i.test(cleanUrl);
  }

  function parseImageSubmissionUrls(rawUrl) {
    if (Array.isArray(rawUrl)) {
      return rawUrl.map(function (u) { return String(u || '').trim(); }).filter(Boolean);
    }
    const clean = String(rawUrl || '').trim();
    if (!clean) return [];
    if (clean.charAt(0) === '[') {
      try {
        const parsed = JSON.parse(clean);
        if (Array.isArray(parsed)) {
          return parsed.map(function (u) { return String(u || '').trim(); }).filter(Boolean);
        }
      } catch (e) {}
    }
    return [clean];
  }

  function isImageSubmission(url, mediaType, mimeType) {
    const cleanType = String(mediaType || '').trim().toLowerCase();
    const cleanMime = String(mimeType || '').trim().toLowerCase();
    if (cleanType === 'image' || cleanMime.indexOf('image/') === 0) {
      return true;
    }
    if (cleanType === 'video' || cleanType === 'audio') {
      return false;
    }
    const urls = parseImageSubmissionUrls(url);
    if (!urls.length) return false;
    return urls.every(function (u) {
      const low = u.toLowerCase();
      return (
        low.indexOf('data:image/') === 0 ||
        low.indexOf('demo:image') === 0 ||
        /(?:[?&]mime=image(?:%2f|\/))|\.(?:jpg|jpeg|png|webp|gif|heic|heif|bmp)(?:$|[?#])/i.test(low)
      );
    });
  }

  function showGlobalAudioToast(msg) {
    if (typeof document === 'undefined' || !msg) return;
    const toast = document.getElementById('toast-banner');
    const text = document.getElementById('toast-message');
    const appToast = !toast ? document.getElementById('app-toast') : null;
    const targetToast = toast || appToast;
    const targetText = (toast && text) ? text : appToast;
    if (targetToast && targetText) {
      targetText.textContent = msg;
      targetToast.classList.add('is-visible');
      clearTimeout(window.__audioToastTimer);
      window.__audioToastTimer = setTimeout(function () {
        targetToast.classList.remove('is-visible');
      }, 4200);
    }
  }

  function normalizePlayableMime(rawMime, fallbackMime, fileName) {
    const clean = String(rawMime || '').split(';')[0].trim().toLowerCase();
    const extMatch = String(fileName || '').match(/\.([a-z0-9]+)$/i);
    const ext = extMatch ? extMatch[1].toLowerCase() : '';
    if (clean === 'audio/x-m4a' || clean === 'audio/m4a' || clean === 'audio/mp4a-latm') return 'audio/mp4';
    if (clean === 'audio/mp3') return 'audio/mpeg';
    if (clean === 'audio/x-wav' || clean === 'audio/wave') return 'audio/wav';
    if (clean === 'audio/x-aac' || clean === 'audio/x-hx-aac-adts' || clean === 'audio/aacp') return 'audio/aac';
    if (clean === 'video/mp4' && (ext === 'm4a' || ext === 'm4b' || fallbackMime === 'audio/mp4')) return 'audio/mp4';
    if (!clean || clean === 'application/octet-stream' || clean === 'binary/octet-stream') {
      if (fallbackMime && String(fallbackMime).toLowerCase().indexOf('video/') === 0) {
        return (ext && VIDEO_EXT_MIME_MAP[ext]) || fallbackMime;
      }
      if (ext && AUDIO_EXT_MIME_MAP[ext]) return AUDIO_EXT_MIME_MAP[ext];
      if (ext && VIDEO_EXT_MIME_MAP[ext]) return VIDEO_EXT_MIME_MAP[ext];
      return fallbackMime || 'audio/webm';
    }
    return clean;
  }

  function isLikelyTextErrorBytes(bytes) {
    if (!bytes || bytes.length < 4) return false;
    let i = 0;
    while (i < bytes.length && i < 32 && bytes[i] <= 0x20) i++;
    if (i >= bytes.length) return true;
    const c0 = bytes[i];
    if (c0 === 0x3c) {
      const sample = String.fromCharCode(
        bytes[i] || 0,
        bytes[i + 1] || 0,
        bytes[i + 2] || 0,
        bytes[i + 3] || 0,
        bytes[i + 4] || 0
      ).toLowerCase();
      if (sample.indexOf('<!doc') === 0 || sample.indexOf('<html') === 0 || sample.indexOf('<?xml') === 0 || sample.indexOf('<err') === 0) {
        return true;
      }
    }
    if (c0 === 0x7b && (bytes[i + 1] === 0x22 || bytes[i + 1] === 0x7d)) {
      return true;
    }
    return false;
  }

  function sniffAudioMimeFromBytes(bytes, currentMime, expectVideo, expectImage) {
    const normalizedCur = normalizePlayableMime(currentMime, expectImage ? 'image/jpeg' : (expectVideo ? 'video/mp4' : ''), '');
    const prefersImage = Boolean(
      expectImage || (normalizedCur && normalizedCur.indexOf('image/') === 0)
    );
    const prefersVideo = Boolean(
      !prefersImage && (expectVideo || (currentMime && String(currentMime).toLowerCase().indexOf('video/') === 0))
    );
    if (bytes && bytes.length >= 4) {
      if (isLikelyTextErrorBytes(bytes)) {
        return '';
      }
      // PNG: 89 50 4E 47
      if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
        return 'image/png';
      }
      // JPEG: FF D8 FF
      if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
        return 'image/jpeg';
      }
      // GIF: GIF8
      if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
        return 'image/gif';
      }
      // WEBP: RIFF....WEBP
      if (bytes.length >= 12 &&
          bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
          bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
        return 'image/webp';
      }
      // RIFF....WAVE -> WAV
      if (bytes.length >= 12 &&
          bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
          bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45) {
        return 'audio/wav';
      }
      // Apple Core Audio (.caf)
      if (bytes[0] === 0x63 && bytes[1] === 0x61 && bytes[2] === 0x66 && bytes[3] === 0x66) {
        return 'audio/x-caf';
      }
      // #!AMR voice format
      if (bytes.length >= 5 &&
          bytes[0] === 0x23 && bytes[1] === 0x21 && bytes[2] === 0x41 && bytes[3] === 0x4d && bytes[4] === 0x52) {
        return 'audio/amr';
      }
      // ID3 tag -> MP3
      if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
        return 'audio/mpeg';
      }
      // Distinguish ADTS AAC (layer == 00) from MPEG Layer 1/2/3 (layer != 00)
      if (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) {
        if ((bytes[1] & 0xf6) === 0xf0) {
          return 'audio/aac';
        }
        if ((bytes[1] & 0x06) !== 0x00) {
          return 'audio/mpeg';
        }
      }
      // ISO Base Media (.m4a / .mp4 / .mov / .3gp / heic) -> ....ftyp + major brand
      if (bytes.length >= 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
        const brand = String.fromCharCode(bytes[8] || 0, bytes[9] || 0, bytes[10] || 0, bytes[11] || 0).toLowerCase();
        if (brand === 'heic' || brand === 'heix' || brand === 'mif1' || brand === 'hevc') return 'image/heic';
        if (brand === 'm4a ' || brand === 'm4b ') return 'audio/mp4';
        if (brand === 'qt  ') return 'video/quicktime';
        if (brand.indexOf('3gp') === 0 || brand.indexOf('3g2') === 0) {
          return prefersVideo ? 'video/3gpp' : 'audio/3gpp';
        }
        return prefersVideo ? 'video/mp4' : 'audio/mp4';
      }
      // OggS
      if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) {
        return 'audio/ogg';
      }
      // fLaC
      if (bytes[0] === 0x66 && bytes[1] === 0x4c && bytes[2] === 0x61 && bytes[3] === 0x43) {
        return 'audio/flac';
      }
      // EBML / WebM
      if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
        return prefersVideo ? 'video/webm' : 'audio/webm';
      }
    }
    return normalizedCur || (prefersImage ? 'image/jpeg' : (prefersVideo ? 'video/mp4' : 'audio/webm'));
  }

  async function ensurePlayableAudioBlob(blob, hintName, expectVideo, expectImage) {
    if (!blob || blob.size === 0) return null;
    const rawType = String(blob.type || '').trim().toLowerCase();
    const fallbackHint = expectImage ? 'image/jpeg' : (expectVideo ? 'video/mp4' : '');
    let detected = normalizePlayableMime(rawType, fallbackHint, hintName);
    if (typeof blob.slice === 'function') {
      try {
        const headerBuf = await blob.slice(0, 64).arrayBuffer();
        const headerBytes = new Uint8Array(headerBuf);
        if (isLikelyTextErrorBytes(headerBytes)) {
          return null;
        }
        const sniffed = sniffAudioMimeFromBytes(headerBytes, rawType, expectVideo, expectImage);
        if (sniffed) detected = sniffed;
      } catch (e) {}
    }
    if (detected && detected !== rawType && typeof Blob !== 'undefined') {
      return new Blob([blob], { type: detected });
    }
    return blob;
  }

  function dataUrlToBlobSync(dataUrl, hintName) {
    const s = String(dataUrl || '');
    if (s.indexOf('data:') !== 0 || typeof atob !== 'function' || typeof Uint8Array === 'undefined' || typeof Blob === 'undefined') {
      return null;
    }
    const commaIdx = s.indexOf(',');
    if (commaIdx < 0) return null;
    const meta = s.slice(5, commaIdx);
    const b64 = s.slice(commaIdx + 1);
    const rawMime = meta.split(';')[0] || '';
    try {
      const binary = atob(b64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const mimeType = sniffAudioMimeFromBytes(bytes, normalizePlayableMime(rawMime, '', hintName));
      if (!mimeType) return null;
      return new Blob([bytes], { type: mimeType });
    } catch (e) {
      return null;
    }
  }

  function dataUrlToBlobUrlSync(dataUrl, hintName) {
    const s = String(dataUrl || '');
    if (!s || s.indexOf('data:') !== 0) return '';
    if (dataBlobUrlCache[s]) return dataBlobUrlCache[s];
    const blob = dataUrlToBlobSync(s, hintName);
    if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const objUrl = URL.createObjectURL(blob);
      dataBlobUrlCache[s] = objUrl;
      return objUrl;
    }
    return '';
  }

  function cacheDriveMediaFromDataUrl(urlOrId, dataUrl, hintName) {
    const fileId = extractDriveFileId(urlOrId) || String(urlOrId || '').trim();
    if (!fileId || !dataUrl || String(dataUrl).indexOf('data:') !== 0) return '';
    const isImg = String(dataUrl).toLowerCase().indexOf('data:image/') === 0;
    const blob = dataUrlToBlobSync(dataUrl, hintName);
    if (!blob) return '';
    writeBrowserCachedMedia(fileId, blob);
    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const objUrl = URL.createObjectURL(blob);
      if (isImg) resolvedMediaCache['image:' + fileId] = objUrl;
      else resolvedMediaCache[fileId] = objUrl;
      if (isImg) resolvedBlobCache['image:' + fileId] = blob;
      else resolvedBlobCache[fileId] = blob;
      delete driveMediaErrors[fileId];
      return objUrl;
    }
    return '';
  }

  async function readBrowserCachedMedia(fileId, expectVideo, expectImage) {
    if (!fileId || typeof caches === 'undefined') return '';
    try {
      const cache = await caches.open(MEDIA_CACHE_NAME);
      const cached = await cache.match('https://studysnap-media-cache.local/drive/' + encodeURIComponent(fileId));
      if (!cached) return '';
      const rawBlob = await cached.blob();
      const blob = await ensurePlayableAudioBlob(rawBlob, '', expectVideo, expectImage);
      if (!blob || blob.size === 0) return '';
      const cacheSlot = expectImage ? 'image:' + fileId : (expectVideo ? 'video:' + fileId : fileId);
      resolvedBlobCache[cacheSlot] = blob;
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        return URL.createObjectURL(blob);
      }
      return '';
    } catch (e) {
      return '';
    }
  }

  async function writeBrowserCachedMedia(fileId, blob) {
    if (!fileId || !blob || typeof caches === 'undefined' || typeof Response === 'undefined') return;
    try {
      const cache = await caches.open(MEDIA_CACHE_NAME);
      const headers = { 'Content-Type': normalizePlayableMime(blob.type, 'audio/webm', '') };
      await cache.put(
        'https://studysnap-media-cache.local/drive/' + encodeURIComponent(fileId),
        new Response(blob, { status: 200, headers: headers })
      );
    } catch (e) {
      // Ignore cache quota errors
    }
  }

  async function dataUrlToBlob(dataUrl) {
    const syncBlob = dataUrlToBlobSync(dataUrl);
    if (syncBlob) return syncBlob;
    try {
      const res = await fetch(dataUrl);
      return await ensurePlayableAudioBlob(await res.blob(), '');
    } catch (e) {
      return null;
    }
  }

  function canStreamViaEdgeMediaProxy() {
    const backendMode =
      window.StudySnapStore && typeof window.StudySnapStore.getBackendMode === 'function'
        ? window.StudySnapStore.getBackendMode()
        : '';
    return Boolean(
      typeof window !== 'undefined' &&
      window.location &&
      /^https?:$/i.test(String(window.location.protocol || '')) &&
      backendMode !== 'gas'
    );
  }

  async function resolveDriveMediaSource(driveFileId, opts) {
    if (!driveFileId) return '';
    const expectVideo = Boolean(opts && opts.expectVideo);
    const expectImage = Boolean(opts && opts.expectImage);
    const bypassCache = Boolean(opts && opts.bypassCache);
    const cacheSlot = expectImage
      ? 'image:' + driveFileId
      : (expectVideo ? 'video:' + driveFileId : driveFileId);
    if (!bypassCache && resolvedMediaCache[cacheSlot]) return resolvedMediaCache[cacheSlot];
    if (!bypassCache && !expectVideo && !expectImage && resolvedMediaCache[driveFileId]) return resolvedMediaCache[driveFileId];
    if (!bypassCache && inflightMediaFetches[cacheSlot]) return await inflightMediaFetches[cacheSlot];

    delete driveMediaErrors[driveFileId];

    const runResolve = (async function () {
      let lastErrMsg = '';
      try {
        if (!bypassCache) {
          const cachedObjUrl = await readBrowserCachedMedia(driveFileId, expectVideo, expectImage);
          if (cachedObjUrl) {
            resolvedMediaCache[cacheSlot] = cachedObjUrl;
            return cachedObjUrl;
          }
        }

        const canUseEdgeMedia = canStreamViaEdgeMediaProxy();
        if (canUseEdgeMedia) {
          try {
            const edgeUrl =
              '/api?action=media&fileId=' +
              encodeURIComponent(driveFileId) +
              (expectImage ? '&mime=image%2Fjpeg' : (expectVideo ? '&mime=video%2Fmp4' : '')) +
              (bypassCache ? '&nocache=1' : '');
            const edgeRes = await fetch(edgeUrl, { credentials: 'same-origin' });
            const ct = String(edgeRes.headers.get('content-type') || '').toLowerCase();
            if (edgeRes.ok && ct.indexOf('application/json') === -1 && ct.indexOf('text/') === -1 && ct.indexOf('xml') === -1) {
              const rawBlob = await edgeRes.blob();
              const blob = await ensurePlayableAudioBlob(rawBlob, '', expectVideo, expectImage);
              if (blob && blob.size > 0) {
                await writeBrowserCachedMedia(driveFileId, blob);
                resolvedBlobCache[cacheSlot] = blob;
                const objUrl =
                  typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
                    ? URL.createObjectURL(blob)
                    : '';
                if (objUrl) {
                  resolvedMediaCache[cacheSlot] = objUrl;
                  return objUrl;
                }
              }
            }
          } catch (edgeErr) {
            // Fall through to GAS Drive Bridge getMedia
          }
        }

        const gasUrl =
          window.StudySnapStore && window.StudySnapStore.getGasUrl
            ? window.StudySnapStore.getGasUrl()
            : '';
        if (!gasUrl) {
          driveMediaErrors[driveFileId] = 'Chưa cấu hình cầu nối Google Drive (GAS) để tải tệp media.';
          return '';
        }

        const fetchReq = fetch(gasUrl + '?action=getMedia&fileId=' + encodeURIComponent(driveFileId)).then(function (r) {
          return r.json();
        });
        const json = window.StudySnapLoading
          ? await window.StudySnapLoading.trackPromise('getMedia', fetchReq)
          : await fetchReq;

        if (json && json.ok && json.dataUrl) {
          const blob = await dataUrlToBlob(json.dataUrl);
          const safeBlob = blob ? await ensurePlayableAudioBlob(blob, json.fileName || '', expectVideo, expectImage) : blob;
          if (safeBlob && safeBlob.size > 0) {
            await writeBrowserCachedMedia(driveFileId, safeBlob);
            resolvedBlobCache[cacheSlot] = safeBlob;
            if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
              const objUrl = URL.createObjectURL(safeBlob);
              resolvedMediaCache[cacheSlot] = objUrl;
              return objUrl;
            }
          }
          resolvedMediaCache[cacheSlot] = json.dataUrl;
          return json.dataUrl;
        }
        if (json && json.error) {
          lastErrMsg = String(json.error);
        }
        driveMediaErrors[driveFileId] = lastErrMsg || 'Không thể đọc tệp từ Google Drive.';
        return '';
      } catch (err) {
        driveMediaErrors[driveFileId] = 'Lỗi kết nối khi tải tệp từ Google Drive.';
        return '';
      } finally {
        if (inflightMediaFetches[cacheSlot] === runResolve) {
          delete inflightMediaFetches[cacheSlot];
        }
      }
    })();

    if (!bypassCache) {
      inflightMediaFetches[cacheSlot] = runResolve;
    }
    return await runResolve;
  }

  const PLAYER_ICONS = {
    play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>',
    pause: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>',
    rewind: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>',
    video: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 8-6 4 6 4V8Z"></path><rect width="14" height="12" x="2" y="6" rx="2" ry="2"></rect></svg>',
    image: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path></svg>',
    zoomIn: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>',
    rotateCw: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path></svg>',
    chevronLeft: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>',
    chevronRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>',
    history: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l4 2"></path></svg>',
    restore: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 14 4 9 9 4"></polyline><path d="M20 20v-7a4 4 0 0 0-4-4H4"></path></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
    external: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
  };

  function escapeAttr(val) {
    return String(val === undefined || val === null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDuration(seconds) {
    const safeSec = Math.max(0, Math.floor(Number(seconds) || 0));
    const mins = Math.floor(safeSec / 60);
    const secs = Math.floor(safeSec % 60);
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function parseDurationToSeconds(durationStr) {
    if (!durationStr) return 45;
    const clean = String(durationStr).trim();
    const parts = clean.split(':');
    if (parts.length === 2) {
      const m = parseInt(parts[0], 10) || 0;
      const s = parseInt(parts[1], 10) || 0;
      return Math.max(1, m * 60 + s);
    }
    const num = parseFloat(clean);
    return isFinite(num) && num > 0 ? Math.round(num) : 45;
  }

  function extractDriveFileId(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    const isDriveHost =
      trimmed.indexOf('drive.google.com') !== -1 ||
      trimmed.indexOf('docs.google.com') !== -1 ||
      trimmed.indexOf('drive.usercontent.google.com') !== -1;
    const isMediaProxy = trimmed.indexOf('action=media') !== -1 && trimmed.indexOf('fileId=') !== -1;
    if (!isDriveHost && !isMediaProxy) {
      return '';
    }
    const idMatch = trimmed.match(/[?&](?:id|fileId)=([a-zA-Z0-9_-]+)/) || trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
    return idMatch && idMatch[1] ? idMatch[1] : '';
  }

  /**
   * Tạo HTML cho Trình phát Voice tương tác (Play/Pause + Tua đoạn cần nghe + Thời lượng 00:00 / 01:18)
   * @param {Object} opts
   *   - id: mã định danh duy nhất cho trình phát
   *   - url: đường dẫn audio/video (data:, blob:, https:, hoặc demo:)
   *   - duration: chuỗi thời lượng (ví dụ: "01:18")
   *   - label: nhãn hiển thị (ví dụ: "Bài HS", "Voice GV", "Ghi âm bài nộp")
   *   - fallbackText: câu thoại dự phòng nếu là dữ liệu mẫu
   *   - lang: ngôn ngữ đọc ('zh-CN' hoặc 'vi-VN')
   *   - compact: true nếu hiển thị gọn trong ô bảng tổng hợp
   *   - variant: 'student' | 'teacher'
   */
  function renderVoicePlayer(opts) {
    const id = opts.id || ('vp-' + Math.random().toString(36).slice(2, 9));
    const isTeacherVariant = opts.variant === 'teacher';
    const requireReal = Boolean(opts.requireRealAudio) || isTeacherVariant;
    const url = opts.url !== undefined && opts.url !== null && String(opts.url).trim() !== ''
      ? String(opts.url).trim()
      : (requireReal ? '' : 'demo:voice');
    const durationStr = formatDuration(parseDurationToSeconds(opts.duration || '00:40'));
    const label = opts.label || 'Bản thu âm';
    const fallbackText = requireReal
      ? ''
      : (opts.fallbackText !== undefined ? String(opts.fallbackText) : '你好，老师！我是越南学生。');
    const lang = opts.lang || 'zh-CN';
    const compactClass = opts.compact ? ' is-compact' : '';
    const variantClass = isTeacherVariant ? ' is-teacher-voice' : ' is-student-voice';

    const existing = playerSessions[id];
    const isPlaying = existing && existing.isPlaying;
    const errText = existing && existing.errorMessage ? existing.errorMessage : '';
    const currentSec = existing ? existing.currentSeconds : 0;
    const totalSec = existing && existing.totalSeconds ? existing.totalSeconds : parseDurationToSeconds(durationStr);
    const playbackRate = existing && existing.playbackRate ? existing.playbackRate : 1;
    const currentStr = formatDuration(currentSec);
    const totalStr = formatDuration(totalSec);
    const percent = totalSec > 0 ? Math.min(100, Math.round((currentSec / totalSec) * 1000) / 10) : 0;
    const speedBtnHtml = opts.showSpeedToggle
      ? '<button type="button" class="voice-ctrl-btn voice-speed-btn" data-vp-action="speed" ' +
        'title="Chuyển tốc độ nghe (Chuẩn 1.0x / Chậm 0.8x)" aria-label="Tốc độ nghe">' +
        '<span data-vp-speed>' + (playbackRate === 0.8 ? '0.8x' : '1.0x') + '</span>' +
        '</button>'
      : '';

    return (
      '<div class="voice-player-bar' + compactClass + variantClass + (isPlaying ? ' is-playing' : '') + (errText ? ' has-error' : '') + '" ' +
        'data-voice-player="' + escapeAttr(id) + '" ' +
        'data-voice-url="' + escapeAttr(url) + '" ' +
        'data-voice-duration="' + escapeAttr(totalStr) + '" ' +
        'data-voice-fallback="' + escapeAttr(fallbackText) + '" ' +
        'data-voice-lang="' + escapeAttr(lang) + '" ' +
        'data-voice-variant="' + (isTeacherVariant ? 'teacher' : 'student') + '"' +
        (requireReal ? ' data-voice-require-real="1"' : '') + '>' +
        '<button type="button" class="voice-ctrl-btn voice-play-toggle" data-vp-action="toggle" ' +
          'title="' + (isPlaying ? 'Tạm dừng (Pause)' : 'Phát (Play)') + '" ' +
          'aria-label="' + (isPlaying ? 'Tạm dừng âm thanh' : 'Phát âm thanh') + '">' +
          '<span class="vp-icon-play"' + (isPlaying ? ' style="display:none;"' : '') + '>' + PLAYER_ICONS.play + '</span>' +
          '<span class="vp-icon-pause"' + (isPlaying ? '' : ' style="display:none;"') + '>' + PLAYER_ICONS.pause + '</span>' +
          '<span class="vp-icon-loading" style="display:none;"><span class="ss-spinner ss-spinner-sm" aria-hidden="true"></span></span>' +
        '</button>' +
        '<button type="button" class="voice-ctrl-btn voice-rewind-btn" data-vp-action="rewind" ' +
          'title="Tua lại 5 giây để nghe lại đoạn vừa rồi" aria-label="Tua lại 5 giây">' +
          '<span>-5s</span>' +
        '</button>' +
        speedBtnHtml +
        '<div class="voice-timeline-col">' +
          '<div class="voice-meta-row">' +
            '<span class="voice-label-text">' + escapeAttr(label) + '</span>' +
            '<span class="voice-time-badge tabular-nums">' +
              '<span data-vp-current>' + escapeAttr(currentStr) + '</span>' +
              ' / ' +
              '<span data-vp-total>' + escapeAttr(totalStr) + '</span>' +
            '</span>' +
          '</div>' +
          '<input type="range" class="voice-seek-slider" data-vp-slider ' +
            'min="0" max="100" step="0.5" value="' + percent + '" ' +
            'aria-label="Thanh tua thời gian nghe ' + escapeAttr(label) + '">' +
          '<div class="voice-error-note" data-vp-error role="status"' + (errText ? '' : ' hidden') + '>' + escapeAttr(errText) + '</div>' +
          '<div class="voice-drive-fallback" data-vp-fallback hidden></div>' +
        '</div>' +
      '</div>'
    );
  }

  function getDriveVideoPreviewUrl(fileId) {
    return fileId ? 'https://drive.google.com/file/d/' + encodeURIComponent(fileId) + '/preview' : '';
  }

  function getDriveExternalViewUrl(fileId) {
    return fileId ? 'https://drive.google.com/file/d/' + encodeURIComponent(fileId) + '/view' : '';
  }

  function getImmediateVideoSrc(rawUrl, mimeType) {
    const clean = String(rawUrl || '').trim();
    if (!clean || clean.indexOf('demo:') === 0) return '';
    if (clean.indexOf('data:') === 0) {
      return dataUrlToBlobUrlSync(clean) || clean;
    }
    if (clean.indexOf('blob:') === 0) return clean;
    const driveId = extractDriveFileId(clean);
    if (driveId) {
      if (resolvedMediaCache['video:' + driveId]) return resolvedMediaCache['video:' + driveId];
      if (resolvedMediaCache[driveId]) return resolvedMediaCache[driveId];
      if (canStreamViaEdgeMediaProxy()) {
        const cleanMime = String(mimeType || 'video/mp4').split(';')[0].trim();
        return '/api?action=media&fileId=' + encodeURIComponent(driveId) + (cleanMime ? '&mime=' + encodeURIComponent(cleanMime) : '');
      }
      return '';
    }
    return clean;
  }

  /**
   * Tạo HTML cho trình phát Video BVN (hiển thị hình ảnh + âm thanh trực tiếp cho Giáo viên & Học sinh)
   */
  function renderVideoPlayer(opts) {
    const id = (opts && opts.id) || ('vid-' + Math.random().toString(36).slice(2, 9));
    const url = opts && opts.url ? String(opts.url).trim() : '';
    const durationStr = formatDuration(parseDurationToSeconds((opts && opts.duration) || '01:15'));
    const label = (opts && opts.label) || 'Video BVN học sinh nộp';
    const mimeType = (opts && opts.mimeType) || 'video/mp4';
    const gradeKey = (opts && opts.gradeKey) || '';
    const isDemo = !url || url.indexOf('demo:') === 0;
    const driveId = extractDriveFileId(url);
    const driveViewUrl = getDriveExternalViewUrl(driveId);

    if (opts && opts.compact) {
      if (isDemo) {
        return (
          '<div class="video-compact-bar is-demo">' +
            '<span class="video-compact-label">' + PLAYER_ICONS.video + '<span>' + escapeAttr(label) + ' • ' + escapeAttr(durationStr) + ' (Dữ liệu mẫu)</span></span>' +
          '</div>'
        );
      }
      return (
        '<div class="video-compact-bar">' +
          '<button type="button" class="btn btn-secondary btn-sm video-compact-trigger" data-video-compact-open ' +
            'data-video-url="' + escapeAttr(url) + '" ' +
            'data-video-label="' + escapeAttr(label) + '" ' +
            'data-video-duration="' + escapeAttr(durationStr) + '" ' +
            'data-video-mime="' + escapeAttr(mimeType) + '"' +
            (gradeKey ? ' data-video-grade-key="' + escapeAttr(gradeKey) + '"' : '') + '>' +
            PLAYER_ICONS.video +
            '<span>Xem Video (' + escapeAttr(durationStr) + ')</span>' +
          '</button>' +
          (driveViewUrl
            ? '<a class="btn btn-outline btn-xs video-drive-ext-link" href="' + escapeAttr(driveViewUrl) + '" target="_blank" rel="noopener noreferrer" title="Mở video gốc trên Google Drive">' + PLAYER_ICONS.external + '<span>Drive</span></a>'
            : '') +
        '</div>'
      );
    }

    if (isDemo) {
      return (
        '<div class="video-player-card is-demo" data-video-player="' + escapeAttr(id) + '">' +
          '<div class="video-player-header">' +
            '<div class="video-player-title-wrap">' + PLAYER_ICONS.video + '<span class="video-player-title">' + escapeAttr(label) + '</span></div>' +
            '<span class="voice-time-badge tabular-nums">' + escapeAttr(durationStr) + '</span>' +
          '</div>' +
          '<div class="video-demo-notice">Đây là dữ liệu mẫu minh họa — chưa có tệp video thật do học sinh tải lên.</div>' +
        '</div>'
      );
    }

    const immediateSrc = getImmediateVideoSrc(url, mimeType);
    const drivePreviewBtn = driveId
      ? '<button type="button" class="voice-ctrl-btn voice-rewind-btn" data-video-action="drive-embed" title="Chuyển sang trình phát Google Drive nếu trình duyệt không hỗ trợ định dạng video này">Drive Player</button>'
      : '';

    return (
      '<div class="video-player-card" data-video-player="' + escapeAttr(id) + '" ' +
        'data-video-url="' + escapeAttr(url) + '" ' +
        'data-video-label="' + escapeAttr(label) + '" ' +
        'data-video-duration="' + escapeAttr(durationStr) + '" ' +
        'data-video-mime="' + escapeAttr(mimeType) + '"' +
        (driveId ? ' data-video-drive-id="' + escapeAttr(driveId) + '"' : '') + '>' +
        '<div class="video-player-header">' +
          '<div class="video-player-title-wrap">' +
            PLAYER_ICONS.video +
            '<span class="video-player-title">' + escapeAttr(label) + '</span>' +
          '</div>' +
          '<div class="video-player-controls">' +
            '<span class="voice-time-badge tabular-nums">' + escapeAttr(durationStr) + '</span>' +
            '<button type="button" class="voice-ctrl-btn voice-rewind-btn" data-video-action="rewind" title="Tua lại 5 giây">-5s</button>' +
            '<button type="button" class="voice-ctrl-btn voice-speed-btn" data-video-action="speed" title="Đổi tốc độ phát 1.0x / 0.8x">1.0x</button>' +
            drivePreviewBtn +
            (driveViewUrl
              ? '<a class="voice-ctrl-btn voice-rewind-btn video-drive-link" href="' + escapeAttr(driveViewUrl) + '" target="_blank" rel="noopener noreferrer" title="Mở video trên Google Drive">' + PLAYER_ICONS.external + '<span>Drive</span></a>'
              : '') +
          '</div>' +
        '</div>' +
        '<div class="video-player-stage" data-video-stage>' +
          '<video class="ss-video-element" controls playsinline preload="metadata" data-video-el' +
            (immediateSrc ? ' src="' + escapeAttr(immediateSrc) + '"' : '') + '>' +
            'Trình duyệt chưa hỗ trợ phát video trực tiếp.' +
          '</video>' +
          '<div class="video-player-status" data-video-status hidden></div>' +
        '</div>' +
      '</div>'
    );
  }

  function switchVideoCardToDriveEmbed(cardEl, driveId, label) {
    if (!cardEl || !driveId) return;
    cardEl.dataset.videoStage = 'embed';
    const stage = cardEl.querySelector('[data-video-stage]');
    const prevVideo = cardEl.querySelector('[data-video-el]');
    if (prevVideo && typeof prevVideo.pause === 'function') {
      try { prevVideo.pause(); } catch (e) {}
    }
    if (stage) {
      const previewUrl = getDriveVideoPreviewUrl(driveId);
      stage.innerHTML =
        '<iframe class="ss-video-iframe" src="' + escapeAttr(previewUrl) + '" ' +
          'allow="autoplay; fullscreen" allowfullscreen loading="lazy" ' +
          'title="' + escapeAttr(label || 'Video BVN học sinh trên Google Drive') + '"></iframe>';
    }
    cardEl.querySelectorAll('[data-video-action="rewind"], [data-video-action="speed"], [data-video-action="drive-embed"]').forEach(function (b) {
      b.style.display = 'none';
    });
    let caption = cardEl.querySelector('[data-video-caption]');
    if (!caption && typeof document !== 'undefined' && typeof document.createElement === 'function') {
      caption = document.createElement('div');
      caption.className = 'video-player-caption';
      caption.setAttribute('data-video-caption', '1');
      cardEl.appendChild(caption);
    }
    if (caption) {
      caption.textContent = 'Đang hiển thị qua trình phát Google Drive (hỗ trợ mọi định dạng video .mp4 / .mov iPhone).';
    }
  }

  function hydrateVideoCard(cardEl) {
    if (!cardEl || cardEl.dataset.videoHydrated === '1') return;
    cardEl.dataset.videoHydrated = '1';
    const rawUrl = (cardEl.getAttribute('data-video-url') || '').trim();
    if (!rawUrl || rawUrl.indexOf('demo:') === 0) return;

    const driveId = cardEl.getAttribute('data-video-drive-id') || extractDriveFileId(rawUrl);
    const label = cardEl.getAttribute('data-video-label') || 'Video BVN';
    const videoEl = cardEl.querySelector('[data-video-el]');
    const statusEl = cardEl.querySelector('[data-video-status]');
    if (!videoEl) return;

    videoEl.addEventListener('play', function () {
      pauseAllExcept(null, videoEl);
    });

    async function tryResolveFallbackFromDrive() {
      const stageState = cardEl.dataset.videoStage || '';
      if (stageState === 'embed') return;

      if (driveId && stageState !== 'trying-gas') {
        cardEl.dataset.videoStage = 'trying-gas';
        if (statusEl) {
          statusEl.textContent = 'Đang tải video từ Google Drive...';
          statusEl.hidden = false;
        }
        const resolved = await resolveDriveMediaSource(driveId, { expectVideo: true });
        if (statusEl) statusEl.hidden = true;
        if (cardEl.dataset.videoStage === 'embed') return;
        const currentSrc = videoEl.getAttribute('src') || '';
        if (resolved && resolved !== currentSrc) {
          videoEl.setAttribute('src', resolved);
          try { videoEl.load(); } catch (e) {}
          return;
        }
      }

      if (driveId) {
        switchVideoCardToDriveEmbed(cardEl, driveId, label);
      } else if (statusEl) {
        statusEl.textContent = 'Trình duyệt không giải mã được tệp video này. Khuyên dùng file .mp4 (H.264).';
        statusEl.hidden = false;
      }
    }

    videoEl.addEventListener('error', function () {
      tryResolveFallbackFromDrive();
    });

    const curSrc = videoEl.getAttribute('src') || '';
    if (!curSrc && driveId) {
      tryResolveFallbackFromDrive();
    }
  }

  function hydrateVideoPlayers(rootEl) {
    if (typeof document === 'undefined') return;
    const scope = rootEl && typeof rootEl.querySelectorAll === 'function' ? rootEl : document;
    if (!scope || typeof scope.querySelectorAll !== 'function') return;
    scope.querySelectorAll('[data-video-player]').forEach(function (cardEl) {
      hydrateVideoCard(cardEl);
    });
  }

  let activeVideoModalEl = null;

  function closeVideoModal() {
    if (!activeVideoModalEl) return;
    const body = activeVideoModalEl.querySelector('[data-video-modal-body]');
    if (body) {
      body.querySelectorAll('video').forEach(function (v) {
        try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {}
      });
      body.querySelectorAll('iframe').forEach(function (f) {
        try { f.setAttribute('src', 'about:blank'); } catch (e) {}
      });
      body.innerHTML = '';
    }
    activeVideoModalEl.classList.remove('is-open');
  }

  function openVideoModal(opts) {
    if (typeof document === 'undefined' || !document.body) return;
    pauseAllExcept(null, null);

    let modal = document.getElementById('ss-video-preview-modal');
    if (!modal && typeof document.createElement === 'function') {
      modal = document.createElement('div');
      modal.id = 'ss-video-preview-modal';
      modal.className = 'modal-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'ss-video-modal-title');
      modal.innerHTML =
        '<div class="modal-dialog video-modal-dialog">' +
          '<div class="modal-header">' +
            '<h3 id="ss-video-modal-title" style="display:flex;align-items:center;gap:8px;min-width:0;">' +
              PLAYER_ICONS.video +
              '<span data-video-modal-heading style="overflow:hidden;text-overflow:ellipsis;">Video BVN học sinh</span>' +
            '</h3>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-video-modal-close aria-label="Đóng cửa sổ video">' + PLAYER_ICONS.close + '</button>' +
          '</div>' +
          '<div data-video-modal-body></div>' +
          '<div class="banner-actions" style="justify-content:flex-end;gap:10px;margin-top:14px;">' +
            '<button type="button" class="btn btn-primary btn-sm" data-video-modal-grade style="display:none;">Chấm &amp; Chữa BVN bạn này</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-video-modal-close>Đóng</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);
      modal.addEventListener('click', function (ev) {
        if (ev.target === modal || ev.target.closest('[data-video-modal-close]')) {
          closeVideoModal();
        }
      });
    }
    if (!modal) return;
    activeVideoModalEl = modal;

    const headingEl = modal.querySelector('[data-video-modal-heading]');
    if (headingEl) headingEl.textContent = (opts && opts.label) || 'Video BVN học sinh';

    const bodyEl = modal.querySelector('[data-video-modal-body]');
    if (bodyEl) {
      bodyEl.innerHTML = renderVideoPlayer({
        id: 'modal-video-player',
        url: (opts && opts.url) || '',
        duration: (opts && opts.duration) || '01:15',
        label: (opts && opts.label) || 'Video BVN học sinh nộp',
        mimeType: (opts && opts.mimeType) || 'video/mp4',
        compact: false
      });
      hydrateVideoPlayers(bodyEl);
    }

    const gradeBtn = modal.querySelector('[data-video-modal-grade]');
    if (gradeBtn) {
      if (opts && typeof opts.onGrade === 'function') {
        gradeBtn.style.display = 'inline-flex';
        gradeBtn.onclick = function () {
          closeVideoModal();
          opts.onGrade();
        };
      } else {
        gradeBtn.style.display = 'none';
        gradeBtn.onclick = null;
      }
    }

    modal.classList.add('is-open');
  }

  function syncPlayerDom(playerId) {
    const session = playerSessions[playerId];
    if (!session || typeof document === 'undefined') return;
    const escapedId = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(playerId) : playerId;
    const containers = document.querySelectorAll('[data-voice-player="' + escapedId + '"]');
    containers.forEach(function (el) {
      const isLoading = Boolean(session.fetchingDriveMedia);
      const errMsg = session.errorMessage || '';
      el.classList.toggle('is-playing', Boolean(session.isPlaying) && !isLoading);
      el.classList.toggle('is-loading', isLoading);
      el.classList.toggle('has-error', Boolean(errMsg));
      const playIcon = el.querySelector('.vp-icon-play');
      const pauseIcon = el.querySelector('.vp-icon-pause');
      const loadingIcon = el.querySelector('.vp-icon-loading');
      const toggleBtn = el.querySelector('[data-vp-action="toggle"]');
      const errEl = el.querySelector('[data-vp-error]');
      if (playIcon) playIcon.style.display = !isLoading && !session.isPlaying ? '' : 'none';
      if (pauseIcon) pauseIcon.style.display = !isLoading && session.isPlaying ? '' : 'none';
      if (loadingIcon) loadingIcon.style.display = isLoading ? 'inline-flex' : 'none';
      if (errEl) {
        errEl.textContent = errMsg;
        errEl.hidden = !errMsg;
      }
      const fallbackEl = el.querySelector('[data-vp-fallback]');
      if (fallbackEl) {
        const fbDriveId = session.driveFallbackId || '';
        const showFb = Boolean(fbDriveId && (errMsg || session.showDriveEmbed));
        fallbackEl.hidden = !showFb;
        if (!showFb) {
          if (fallbackEl.innerHTML) fallbackEl.innerHTML = '';
        } else {
          const driveViewUrl = 'https://drive.google.com/file/d/' + encodeURIComponent(fbDriveId) + '/view';
          const drivePreviewUrl = getDriveVideoPreviewUrl(fbDriveId);
          const isTinyCorrupt = Boolean(session.tinyCorruptBytes);
          const wantedState = fbDriveId + ':' + (isTinyCorrupt ? 'tiny' : (session.showDriveEmbed ? 'embed' : 'bar'));
          if (fallbackEl.getAttribute('data-fb-rendered') !== wantedState) {
            fallbackEl.setAttribute('data-fb-rendered', wantedState);
            fallbackEl.innerHTML =
              '<div class="voice-fallback-actions">' +
                (isTinyCorrupt
                  ? ''
                  : (session.showDriveEmbed
                    ? '<button type="button" class="voice-ctrl-btn voice-rewind-btn" data-vp-action="close-drive-embed">' + PLAYER_ICONS.close + '<span>Đóng trình phát Drive</span></button>'
                    : '<button type="button" class="voice-ctrl-btn voice-speed-btn" data-vp-action="drive-embed">' + PLAYER_ICONS.play + '<span>Nghe qua Google Drive</span></button>')) +
                '<a class="voice-ctrl-btn voice-rewind-btn video-drive-link" href="' + escapeAttr(driveViewUrl) + '" target="_blank" rel="noopener noreferrer">' + PLAYER_ICONS.external + '<span>' + (isTinyCorrupt ? 'Kiểm tra file trên Drive' : 'Mở file gốc') + '</span></a>' +
              '</div>' +
              (!isTinyCorrupt && session.showDriveEmbed
                ? '<div class="voice-drive-embed-wrap"><iframe class="voice-drive-iframe" src="' + escapeAttr(drivePreviewUrl) + '" allow="autoplay; encrypted-media" title="Trình phát Google Drive"></iframe></div>'
                : '');
          }
        }
      }
      if (toggleBtn) {
        toggleBtn.disabled = isLoading;
        toggleBtn.setAttribute('aria-busy', isLoading ? 'true' : 'false');
        toggleBtn.setAttribute(
          'title',
          isLoading ? 'Đang tải âm thanh...' : (session.isPlaying ? 'Tạm dừng (Pause)' : 'Phát (Play)')
        );
        toggleBtn.setAttribute(
          'aria-label',
          isLoading ? 'Đang tải âm thanh' : (session.isPlaying ? 'Tạm dừng âm thanh' : 'Phát âm thanh')
        );
      }
      const curEl = el.querySelector('[data-vp-current]');
      const totEl = el.querySelector('[data-vp-total]');
      const slider = el.querySelector('[data-vp-slider]');
      const speedEl = el.querySelector('[data-vp-speed]');
      if (curEl) curEl.textContent = formatDuration(session.currentSeconds);
      if (totEl) totEl.textContent = formatDuration(session.totalSeconds);
      if (speedEl) speedEl.textContent = session.playbackRate === 0.8 ? '0.8x' : '1.0x';
      if (slider && !session.isDraggingSlider) {
        const pct = session.totalSeconds > 0
          ? Math.min(100, Math.round((session.currentSeconds / session.totalSeconds) * 1000) / 10)
          : 0;
        slider.value = String(pct);
      }
    });
  }

  function isAudioUrlLikelyReal(url) {
    const s = String(url || '').trim();
    if (!s || s.indexOf('demo:') === 0) return false;
    return true;
  }

  function getOrCreateSession(playerEl) {
    const id = playerEl.getAttribute('data-voice-player');
    const rawUrl = (playerEl.getAttribute('data-voice-url') || '').trim();
    const variant = playerEl.getAttribute('data-voice-variant') || 'student';
    const requireReal = playerEl.getAttribute('data-voice-require-real') === '1' || variant === 'teacher';
    const driveId = extractDriveFileId(rawUrl);
    let effectiveUrl = (driveId && resolvedMediaCache[driveId]) ? resolvedMediaCache[driveId] : rawUrl;
    if (!driveId && effectiveUrl.indexOf('data:') === 0) {
      effectiveUrl = dataUrlToBlobUrlSync(effectiveUrl) || effectiveUrl;
    }
    const durStr = playerEl.getAttribute('data-voice-duration') || '00:40';
    const fallbackText = requireReal ? '' : (playerEl.getAttribute('data-voice-fallback') || '');
    const lang = playerEl.getAttribute('data-voice-lang') || 'zh-CN';
    const totalSec = parseDurationToSeconds(durStr);

    if (!playerSessions[id] || playerSessions[id].rawUrl !== rawUrl) {
      if (playerSessions[id]) {
        pauseSession(id);
      }
      playerSessions[id] = {
        id: id,
        rawUrl: rawUrl,
        url: effectiveUrl,
        variant: variant,
        fallbackText: fallbackText,
        lang: lang,
        requireReal: requireReal,
        totalSeconds: totalSec,
        currentSeconds: 0,
        playbackRate: 1,
        isPlaying: false,
        audioEl: null,
        simTimer: null,
        isRealAudio: isAudioUrlLikelyReal(effectiveUrl),
        fetchingDriveMedia: false,
        errorMessage: '',
        driveFallbackId: '',
        showDriveEmbed: false,
        tinyCorruptBytes: 0
      };
    } else {
      playerSessions[id].variant = variant;
      playerSessions[id].fallbackText = fallbackText;
      playerSessions[id].requireReal = requireReal;
      if (driveId && resolvedMediaCache[driveId] && playerSessions[id].url !== resolvedMediaCache[driveId]) {
        playerSessions[id].url = resolvedMediaCache[driveId];
      }
    }
    return playerSessions[id];
  }

  function pauseSession(playerId) {
    const session = playerSessions[playerId];
    if (!session) return;
    session.isPlaying = false;
    if (session.simTimer) {
      clearInterval(session.simTimer);
      session.simTimer = null;
    }
    if (session.audioEl) {
      try {
        session.audioEl.pause();
      } catch (e) {
        // ignore
      }
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        // ignore
      }
    }
    if (activePlayerId === playerId) {
      activePlayerId = null;
    }
    syncPlayerDom(playerId);
  }

  function pauseAllVideos(exceptVideoEl) {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    document.querySelectorAll('.ss-video-element').forEach(function (vEl) {
      if (vEl && vEl !== exceptVideoEl && typeof vEl.pause === 'function' && !vEl.paused) {
        try {
          vEl.pause();
        } catch (e) {
          // ignore
        }
      }
    });
  }

  function pauseAllExcept(playerId, exceptVideoEl) {
    Object.keys(playerSessions).forEach(function (id) {
      if (id !== playerId && playerSessions[id] && playerSessions[id].isPlaying) {
        pauseSession(id);
      }
    });
    pauseAllVideos(exceptVideoEl || null);
  }

  function startSimulatedPlayback(session) {
    if (session.simTimer) clearInterval(session.simTimer);
    if (session.currentSeconds >= session.totalSeconds) {
      session.currentSeconds = 0;
    }
    session.isPlaying = true;
    activePlayerId = session.id;
    syncPlayerDom(session.id);

    // Chỉ đọc mẫu dự phòng cho demo học sinh, TUYỆT ĐỐI KHÔNG tự đọc AI TTS cho Voice Feedback giáo viên hoặc audio yêu cầu file thật
    if (!session.requireReal && session.variant !== 'teacher' && 'speechSynthesis' in window && session.fallbackText) {
      try {
        window.speechSynthesis.cancel();
        const ratio = session.totalSeconds > 0 ? session.currentSeconds / session.totalSeconds : 0;
        const fullText = String(session.fallbackText);
        const startIdx = Math.min(fullText.length - 1, Math.max(0, Math.floor(fullText.length * ratio)));
        const slicedText = fullText.slice(startIdx) || fullText;
        const utter = new SpeechSynthesisUtterance(slicedText);
        utter.lang = session.lang || 'zh-CN';
        utter.rate = 0.92 * (session.playbackRate || 1);
        window.speechSynthesis.speak(utter);
      } catch (e) {
        // ignore
      }
    }

    let lastTick = Date.now();
    session.simTimer = setInterval(function () {
      if (!session.isPlaying) return;
      const now = Date.now();
      const delta = (now - lastTick) / 1000;
      lastTick = now;
      session.currentSeconds = Math.min(session.totalSeconds, session.currentSeconds + delta);
      syncPlayerDom(session.id);

      if (session.currentSeconds >= session.totalSeconds) {
        clearInterval(session.simTimer);
        session.simTimer = null;
        session.isPlaying = false;
        session.currentSeconds = 0;
        if (activePlayerId === session.id) activePlayerId = null;
        syncPlayerDom(session.id);
      }
    }, 200);
  }

  function attachRealAudioEvents(session, audio) {
    audio.addEventListener('loadedmetadata', function () {
      if (isFinite(audio.duration) && audio.duration > 0) {
        session.totalSeconds = Math.max(1, Math.round(audio.duration));
        syncPlayerDom(session.id);
      }
    });

    audio.addEventListener('timeupdate', function () {
      if (!session.isDraggingSlider) {
        session.currentSeconds = audio.currentTime || 0;
        if (isFinite(audio.duration) && audio.duration > 0) {
          session.totalSeconds = Math.max(1, Math.round(audio.duration));
        }
        syncPlayerDom(session.id);
      }
    });

    audio.addEventListener('ended', function () {
      session.isPlaying = false;
      session.currentSeconds = 0;
      if (activePlayerId === session.id) activePlayerId = null;
      syncPlayerDom(session.id);
    });
  }

  function notifyPlayerError(session, message) {
    if (!session) return;
    session.isPlaying = false;
    session.fetchingDriveMedia = false;
    session.errorMessage = String(message || 'Không phát được tệp âm thanh.');
    if (activePlayerId === session.id) activePlayerId = null;
    syncPlayerDom(session.id);
    showGlobalAudioToast(session.errorMessage);
  }

  function configureAudioElementSource(session, srcUrl) {
    if (!session.audioEl) {
      const audio = new Audio();
      audio.preload = 'metadata';
      attachRealAudioEvents(session, audio);
      session.audioEl = audio;
    }
    if (session.loadedSrcUrl !== srcUrl) {
      session.audioEl.src = srcUrl;
      session.loadedSrcUrl = srcUrl;
    }
    try {
      session.audioEl.playbackRate = session.playbackRate || 1;
    } catch (e) {
      // ignore
    }
    if (session.currentSeconds >= session.totalSeconds) {
      session.currentSeconds = 0;
    }
    if (session.audioEl.readyState >= 1) {
      if (Math.abs((session.audioEl.currentTime || 0) - session.currentSeconds) > 0.5) {
        try {
          session.audioEl.currentTime = session.currentSeconds;
        } catch (e) {}
      }
    } else if (session.currentSeconds > 0) {
      const targetSec = session.currentSeconds;
      session.audioEl.addEventListener(
        'loadedmetadata',
        function onMetaSeek() {
          session.audioEl.removeEventListener('loadedmetadata', onMetaSeek);
          try {
            if (targetSec > 0) session.audioEl.currentTime = targetSec;
          } catch (e) {}
        },
        { once: true }
      );
    }
  }

  async function decodeBlobToPlayableWavUrl(blob) {
    if (!blob || !blob.size || blob.size > 25 * 1024 * 1024 || typeof window === 'undefined') {
      return null;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx || typeof blob.arrayBuffer !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return null;
    }
    let ctx = null;
    try {
      ctx = new AudioCtx();
      const arrBuf = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrBuf);
      if (!decoded || !decoded.length || !decoded.sampleRate) return null;
      const chCount = Math.max(1, decoded.numberOfChannels || 1);
      const mono = new Float32Array(decoded.length);
      for (let c = 0; c < chCount; c++) {
        const chData = decoded.getChannelData(c);
        for (let i = 0; i < decoded.length; i++) {
          mono[i] += chData[i] / chCount;
        }
      }
      const wavBytes = encodeMonoWavBytes(mono, decoded.sampleRate);
      const wavBlob = new Blob([wavBytes], { type: 'audio/wav' });
      const wavUrl = URL.createObjectURL(wavBlob);
      return { url: wavUrl, blob: wavBlob, durationSec: Math.round(decoded.duration || 0) };
    } catch (e) {
      return null;
    } finally {
      if (ctx && typeof ctx.close === 'function') {
        try { await ctx.close(); } catch (closeErr) {}
      }
    }
  }

  async function tryDecodeAndPlayBlob(session, blob, driveFileId) {
    if (!blob || !blob.size) return false;
    const repaired = await ensurePlayableAudioBlob(blob, '', false);
    if (repaired && repaired.type !== blob.type && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const repairedUrl = URL.createObjectURL(repaired);
      configureAudioElementSource(session, repairedUrl);
      try {
        await session.audioEl.play();
        session.url = repairedUrl;
        if (driveFileId) {
          resolvedMediaCache[driveFileId] = repairedUrl;
          resolvedBlobCache[driveFileId] = repaired;
        }
        return true;
      } catch (e) {}
    }

    const wavRes = await decodeBlobToPlayableWavUrl(repaired || blob);
    if (wavRes && wavRes.url) {
      configureAudioElementSource(session, wavRes.url);
      try {
        await session.audioEl.play();
        session.url = wavRes.url;
        if (wavRes.durationSec > 0) session.totalSeconds = Math.max(1, wavRes.durationSec);
        if (driveFileId) {
          resolvedMediaCache[driveFileId] = wavRes.url;
          resolvedBlobCache[driveFileId] = wavRes.blob;
          writeBrowserCachedMedia(driveFileId, wavRes.blob);
        }
        syncPlayerDom(session.id);
        return true;
      } catch (e) {}
    }
    return false;
  }

  async function tryRecoverAudioPlayback(session, driveFileId) {
    let tinySize = 0;
    let curBlob = driveFileId ? resolvedBlobCache[driveFileId] : null;
    if (!curBlob && session.url && (session.url.indexOf('blob:') === 0 || session.url.indexOf('data:') === 0) && typeof fetch === 'function') {
      try {
        curBlob = await fetch(session.url).then(function (r) { return r.blob(); });
      } catch (e) {
        curBlob = null;
      }
    }
    if (curBlob && curBlob.size > 0 && curBlob.size < 128) {
      tinySize = curBlob.size;
    }
    if (curBlob && await tryDecodeAndPlayBlob(session, curBlob, driveFileId)) {
      return true;
    }
    if (driveFileId) {
      delete resolvedMediaCache[driveFileId];
      delete resolvedBlobCache[driveFileId];
      const freshSrc = await resolveDriveMediaSource(driveFileId, { bypassCache: true });
      if (freshSrc) {
        session.url = freshSrc;
        configureAudioElementSource(session, freshSrc);
        try {
          await session.audioEl.play();
          return true;
        } catch (freshErr) {
          const freshBlob = resolvedBlobCache[driveFileId];
          if (freshBlob && freshBlob.size > 0 && freshBlob.size < 128) {
            tinySize = freshBlob.size;
          }
          if (freshBlob && await tryDecodeAndPlayBlob(session, freshBlob, driveFileId)) {
            return true;
          }
        }
      }
      delete resolvedMediaCache[driveFileId];
      delete resolvedBlobCache[driveFileId];
    }
    if (tinySize > 0) {
      session.tinyCorruptBytes = tinySize;
    }
    return false;
  }

  async function playSession(session) {
    pauseAllExcept(session.id);
    session.errorMessage = '';
    session.driveFallbackId = '';
    session.showDriveEmbed = false;
    session.tinyCorruptBytes = 0;

    const rawUrl = String(session.rawUrl || '').trim();
    const isExplicitDemo = rawUrl.indexOf('demo:') === 0;
    if (!rawUrl || (session.requireReal && isExplicitDemo)) {
      const noRealMsg = session.variant === 'teacher'
        ? 'Chưa có bản thu giọng nói thật từ giáo viên. Giáo viên cần tự thu âm Voice Feedback.'
        : 'Chưa có tệp âm thanh để phát. Hãy tải file audio hoặc dán đường dẫn hợp lệ.';
      notifyPlayerError(session, noRealMsg);
      return;
    }

    if (!session.isRealAudio) {
      startSimulatedPlayback(session);
      return;
    }

    if (session.fetchingDriveMedia) return;

    const driveFileId = extractDriveFileId(rawUrl);
    if (driveFileId && !resolvedMediaCache[driveFileId]) {
      session.fetchingDriveMedia = true;
      session.isPlaying = false;
      syncPlayerDom(session.id);
      const resolvedSrc = await resolveDriveMediaSource(driveFileId);
      session.fetchingDriveMedia = false;
      if (!resolvedSrc) {
        session.driveFallbackId = driveFileId;
        const driveErr = driveMediaErrors[driveFileId] || 'Không tải được tệp âm thanh từ Google Drive. Kiểm tra quyền chia sẻ hoặc dùng trình phát Google Drive bên dưới.';
        notifyPlayerError(session, driveErr);
        return;
      }
      session.url = resolvedSrc;
    } else if (session.url && session.url.indexOf('data:') === 0) {
      const objUrl = dataUrlToBlobUrlSync(session.url);
      if (objUrl) session.url = objUrl;
    }

    configureAudioElementSource(session, session.url);

    session.isPlaying = true;
    activePlayerId = session.id;
    syncPlayerDom(session.id);

    try {
      await session.audioEl.play();
    } catch (err) {
      if (err && err.name === 'NotAllowedError') {
        session.isPlaying = false;
        if (activePlayerId === session.id) activePlayerId = null;
        notifyPlayerError(session, 'Tệp âm thanh đã tải xong — hãy bấm nút Phát (▶) một lần nữa để nghe.');
        return;
      }
      if (session.url && session.url.indexOf('data:') === 0) {
        const fallbackBlobUrl = dataUrlToBlobUrlSync(session.url);
        if (fallbackBlobUrl && fallbackBlobUrl !== session.url) {
          session.url = fallbackBlobUrl;
          configureAudioElementSource(session, fallbackBlobUrl);
          try {
            await session.audioEl.play();
            return;
          } catch (retryErr) {
            err = retryErr;
          }
        }
      }
      const mediaErrCode = session.audioEl && session.audioEl.error ? session.audioEl.error.code : 0;
      const isDecodeFailure = mediaErrCode === 4 || mediaErrCode === 3 || (err && err.name === 'NotSupportedError');
      if (isDecodeFailure || driveFileId) {
        session.fetchingDriveMedia = true;
        session.isPlaying = false;
        syncPlayerDom(session.id);
        const recovered = await tryRecoverAudioPlayback(session, driveFileId);
        session.fetchingDriveMedia = false;
        if (recovered) {
          session.isPlaying = true;
          activePlayerId = session.id;
          syncPlayerDom(session.id);
          return;
        }
      }
      const finalErrCode = session.audioEl && session.audioEl.error ? session.audioEl.error.code : mediaErrCode;
      if (driveFileId) {
        session.driveFallbackId = driveFileId;
      }
      let errMsg = 'Không phát được tệp âm thanh. Hãy kiểm tra lại file đã tải lên hoặc đường dẫn audio.';
      if (finalErrCode === 2) {
        errMsg = 'Lỗi mạng khi tải tệp âm thanh. Vui lòng kiểm tra kết nối rồi bấm Phát lại.';
      } else if (session.tinyCorruptBytes > 0) {
        errMsg = 'Tệp của học sinh bị lỗi rỗng dữ liệu (chỉ ' + session.tinyCorruptBytes + ' bytes — 0:00 âm thanh do lỗi lúc thu/tải lên). Hãy nhắc học sinh thu lại hoặc gửi file khác.';
      } else if (driveFileId) {
        errMsg = 'Trình duyệt không giải mã trực tiếp được định dạng tệp này — hãy bấm "Nghe qua Google Drive" bên dưới.';
      } else if (finalErrCode === 4 || (err && err.name === 'NotSupportedError')) {
        errMsg = 'Trình duyệt không giải mã được tệp âm thanh này hoặc link file bị chặn. Khuyên dùng .mp3 / .m4a / .wav.';
      }
      notifyPlayerError(session, errMsg);
    }
  }

  function seekSessionToSeconds(session, targetSec) {
    const clamped = Math.max(0, Math.min(session.totalSeconds, targetSec));
    session.currentSeconds = clamped;

    if (session.isRealAudio && session.audioEl) {
      try {
        session.audioEl.currentTime = clamped;
      } catch (e) {
        // ignore
      }
    } else if (session.isPlaying) {
      startSimulatedPlayback(session);
      return;
    }
    syncPlayerDom(session.id);
  }

  // Lắng nghe sự kiện toàn cục cho mọi trình phát `.voice-player-bar`
  if (typeof document !== 'undefined') {
    document.addEventListener('click', function (ev) {
      const actionBtn = ev.target.closest('[data-vp-action]');
      if (actionBtn) {
        const playerEl = actionBtn.closest('[data-voice-player]');
        if (!playerEl) return;

        const action = actionBtn.getAttribute('data-vp-action');
        const session = getOrCreateSession(playerEl);

        if (action === 'toggle') {
          if (session.isPlaying) {
            pauseSession(session.id);
          } else {
            playSession(session);
          }
        } else if (action === 'rewind') {
          const nextSec = Math.max(0, session.currentSeconds - 5);
          seekSessionToSeconds(session, nextSec);
        } else if (action === 'speed') {
          session.playbackRate = session.playbackRate === 0.8 ? 1 : 0.8;
          if (session.audioEl) {
            try {
              session.audioEl.playbackRate = session.playbackRate;
            } catch (e) {
              // ignore
            }
          }
          if (session.isPlaying && !session.isRealAudio) {
            startSimulatedPlayback(session);
          } else {
            syncPlayerDom(session.id);
          }
        } else if (action === 'drive-embed') {
          pauseSession(session.id);
          session.showDriveEmbed = true;
          if (!session.driveFallbackId) {
            session.driveFallbackId = extractDriveFileId(session.rawUrl);
          }
          syncPlayerDom(session.id);
        } else if (action === 'close-drive-embed') {
          session.showDriveEmbed = false;
          syncPlayerDom(session.id);
        }
        return;
      }

      const vidActionBtn = ev.target.closest('[data-video-action]');
      if (vidActionBtn) {
        const vidCard = vidActionBtn.closest('[data-video-player]');
        if (!vidCard) return;
        const vidAction = vidActionBtn.getAttribute('data-video-action');
        const videoEl = vidCard.querySelector('[data-video-el]');
        if (vidAction === 'rewind' && videoEl) {
          try {
            videoEl.currentTime = Math.max(0, (videoEl.currentTime || 0) - 5);
          } catch (e) {}
        } else if (vidAction === 'speed' && videoEl) {
          const nextRate = Math.abs((videoEl.playbackRate || 1) - 0.8) < 0.05 ? 1 : 0.8;
          try {
            videoEl.playbackRate = nextRate;
          } catch (e) {}
          vidActionBtn.textContent = nextRate === 0.8 ? '0.8x' : '1.0x';
        } else if (vidAction === 'drive-embed') {
          const driveId = vidCard.getAttribute('data-video-drive-id') || extractDriveFileId(vidCard.getAttribute('data-video-url') || '');
          if (driveId) {
            switchVideoCardToDriveEmbed(vidCard, driveId, vidCard.getAttribute('data-video-label') || '');
          }
        }
        return;
      }

      const compactBtn = ev.target.closest('[data-video-compact-open]');
      if (compactBtn) {
        openVideoModal({
          url: compactBtn.getAttribute('data-video-url') || '',
          label: compactBtn.getAttribute('data-video-label') || 'Video BVN học sinh',
          duration: compactBtn.getAttribute('data-video-duration') || '01:15',
          mimeType: compactBtn.getAttribute('data-video-mime') || 'video/mp4'
        });
      }
    });

    document.addEventListener('input', function (ev) {
      const slider = ev.target.closest('[data-vp-slider]');
      if (!slider) return;
      const playerEl = slider.closest('[data-voice-player]');
      if (!playerEl) return;

      const session = getOrCreateSession(playerEl);
      session.isDraggingSlider = true;
      const pct = parseFloat(slider.value) || 0;
      const targetSec = (pct / 100) * session.totalSeconds;
      session.currentSeconds = targetSec;

      const curEl = playerEl.querySelector('[data-vp-current]');
      if (curEl) curEl.textContent = formatDuration(targetSec);
    });

    document.addEventListener('change', function (ev) {
      const slider = ev.target.closest('[data-vp-slider]');
      if (!slider) return;
      const playerEl = slider.closest('[data-voice-player]');
      if (!playerEl) return;

      const session = getOrCreateSession(playerEl);
      session.isDraggingSlider = false;
      const pct = parseFloat(slider.value) || 0;
      const targetSec = (pct / 100) * session.totalSeconds;
      seekSessionToSeconds(session, targetSec);
    });
  }

  /**
   * Bộ FFT Radix-2 thực dụng thuần JS cho lọc tạp âm STFT không cần thư viện ngoài
   */
  function fftRadix2(re, im, inverse) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) {
        j ^= bit;
      }
      j ^= bit;
      if (i < j) {
        const tr = re[i];
        re[i] = re[j];
        re[j] = tr;
        const ti = im[i];
        im[i] = im[j];
        im[j] = ti;
      }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const halfLen = len >> 1;
      const angle = ((inverse ? 2 : -2) * Math.PI) / len;
      const wStepRe = Math.cos(angle);
      const wStepIm = Math.sin(angle);
      for (let i = 0; i < n; i += len) {
        let wRe = 1;
        let wIm = 0;
        for (let j = 0; j < halfLen; j++) {
          const idx1 = i + j;
          const idx2 = idx1 + halfLen;
          const tRe = re[idx2] * wRe - im[idx2] * wIm;
          const tIm = re[idx2] * wIm + im[idx2] * wRe;
          re[idx2] = re[idx1] - tRe;
          im[idx2] = im[idx1] - tIm;
          re[idx1] += tRe;
          im[idx1] += tIm;
          const nextWRe = wRe * wStepRe - wIm * wStepIm;
          wIm = wRe * wStepIm + wIm * wStepRe;
          wRe = nextWRe;
        }
      }
    }
    if (inverse) {
      for (let i = 0; i < n; i++) {
        re[i] /= n;
        im[i] /= n;
      }
    }
  }

  function percentileFromSorted(sortedArr, ratio) {
    if (!sortedArr || sortedArr.length === 0) return 0;
    const idx = Math.min(sortedArr.length - 1, Math.max(0, Math.floor((sortedArr.length - 1) * ratio)));
    return sortedArr[idx];
  }

  /**
   * Lọc tạp âm phổ STFT Wiener mượt (tránh méo/nước sôi) từ các khung nền yên tĩnh nhất
   */
  function spectralSuppressStationaryNoise(samples) {
    const n = samples.length;
    const fftSize = 512;
    const hop = 256;
    if (n < fftSize * 4) {
      return new Float32Array(samples);
    }

    const halfBins = (fftSize >> 1) + 1;
    const win = new Float32Array(fftSize);
    for (let i = 0; i < fftSize; i++) {
      win[i] = Math.sin((Math.PI * (i + 0.5)) / fftSize);
    }

    const frameStarts = [];
    for (let pos = 0; pos + fftSize <= n; pos += hop) {
      frameStarts.push(pos);
    }
    if (frameStarts.length === 0 || frameStarts[frameStarts.length - 1] + fftSize < n) {
      frameStarts.push(Math.max(0, n - fftSize));
    }
    const numFrames = frameStarts.length;
    if (numFrames < 8) {
      return new Float32Array(samples);
    }

    const frameInfos = [];
    const nonZeroEnergies = [];
    const re = new Float32Array(fftSize);
    const im = new Float32Array(fftSize);

    for (let f = 0; f < numFrames; f++) {
      const start = frameStarts[f];
      let timeEnergy = 0;
      for (let j = 0; j < fftSize; j++) {
        const s = start + j < n ? samples[start + j] : 0;
        const w = s * win[j];
        re[j] = w;
        im[j] = 0;
        timeEnergy += w * w;
      }
      fftRadix2(re, im, false);
      const specRe = new Float32Array(halfBins);
      const specIm = new Float32Array(halfBins);
      const pow = new Float32Array(halfBins);
      for (let k = 0; k < halfBins; k++) {
        specRe[k] = re[k];
        specIm[k] = im[k];
        pow[k] = re[k] * re[k] + im[k] * im[k];
      }
      frameInfos.push({ start: start, specRe: specRe, specIm: specIm, pow: pow, energy: timeEnergy });
      if (timeEnergy > 1e-8) {
        nonZeroEnergies.push(timeEnergy);
      }
    }

    if (nonZeroEnergies.length < 6) {
      return new Float32Array(samples);
    }
    const sortedEnergies = nonZeroEnergies.slice().sort(function (a, b) { return a - b; });
    const quietThreshold = percentileFromSorted(sortedEnergies, 0.14);
    const speechRefEnergy = percentileFromSorted(sortedEnergies, 0.85);
    if (speechRefEnergy <= quietThreshold * 1.6) {
      return new Float32Array(samples);
    }

    const noisePow = new Float32Array(halfBins);
    let noiseFramesCount = 0;
    for (let f = 0; f < numFrames; f++) {
      if (frameInfos[f].energy > 1e-8 && frameInfos[f].energy <= quietThreshold * 1.08) {
        for (let k = 0; k < halfBins; k++) {
          noisePow[k] += frameInfos[f].pow[k];
        }
        noiseFramesCount++;
      }
    }
    if (noiseFramesCount === 0) {
      return new Float32Array(samples);
    }
    for (let k = 0; k < halfBins; k++) {
      noisePow[k] /= noiseFramesCount;
    }

    const out = new Float32Array(n);
    const olaWeight = new Float32Array(n);
    const prevPow = new Float32Array(halfBins);
    const prevGain = new Float32Array(halfBins);
    prevGain.fill(1.0);
    const overSub = 1.65;
    const minSpecGain = 0.20;

    for (let f = 0; f < numFrames; f++) {
      const info = frameInfos[f];
      const pow = info.pow;

      for (let k = 0; k < halfBins; k++) {
        const left = k > 0 ? pow[k - 1] : pow[k];
        const right = k < halfBins - 1 ? pow[k + 1] : pow[k];
        const freqSmooth = 0.2 * left + 0.6 * pow[k] + 0.2 * right;
        const timeSmooth = f === 0 ? freqSmooth : 0.55 * prevPow[k] + 0.45 * freqSmooth;
        prevPow[k] = timeSmooth;

        const targetG = Math.max(minSpecGain, Math.min(1.0, (timeSmooth - overSub * noisePow[k]) / (timeSmooth + 1e-12)));
        const g = 0.5 * prevGain[k] + 0.5 * targetG;
        prevGain[k] = g;

        re[k] = info.specRe[k] * g;
        im[k] = info.specIm[k] * g;
        if (k > 0 && k < fftSize - k) {
          const mirrorIdx = fftSize - k;
          re[mirrorIdx] = info.specRe[k] * g;
          im[mirrorIdx] = -info.specIm[k] * g;
        }
      }
      im[0] = 0;
      if ((fftSize & 1) === 0) {
        im[fftSize >> 1] = 0;
      }

      fftRadix2(re, im, true);
      const start = info.start;
      for (let j = 0; j < fftSize && start + j < n; j++) {
        const w = win[j];
        out[start + j] += re[j] * w;
        olaWeight[start + j] += w * w;
      }
    }

    for (let i = 0; i < n; i++) {
      out[i] = olaWeight[i] > 1e-6 ? out[i] / olaWeight[i] : samples[i];
    }
    return out;
  }

  /**
   * Cắt khoảng im lặng + tiếng click chuột đầu/cuối, giữ lại lề tự nhiên & lọc cổng nhiễu mượt
   */
  function cleanAndTrimMonoSamples(inputSamples, sampleRate) {
    const sr = sampleRate || 22050;
    const rawLen = inputSamples ? inputSamples.length : 0;
    if (!rawLen) {
      return {
        samples: new Float32Array(0),
        sampleRate: sr,
        rawDurationSec: 0,
        trimmedDurationSec: 0,
        trimmedSeconds: 0
      };
    }

    const rawDurationSec = rawLen / sr;
    const dcCentered = new Float32Array(rawLen);
    let mean = 0;
    for (let i = 0; i < rawLen; i++) mean += inputSamples[i];
    mean /= rawLen;
    for (let i = 0; i < rawLen; i++) dcCentered[i] = inputSamples[i] - mean;

    const denoised = spectralSuppressStationaryNoise(dcCentered);

    const frameSize = Math.max(64, Math.round(sr * 0.01));
    const numFrames = Math.max(1, Math.ceil(rawLen / frameSize));
    const frameRms = new Float32Array(numFrames);
    const activeRmsVals = [];
    for (let f = 0; f < numFrames; f++) {
      const s0 = f * frameSize;
      const s1 = Math.min(rawLen, s0 + frameSize);
      let sumSq = 0;
      for (let i = s0; i < s1; i++) {
        sumSq += denoised[i] * denoised[i];
      }
      const rms = Math.sqrt(sumSq / Math.max(1, s1 - s0));
      frameRms[f] = rms;
      if (rms > 1e-5) activeRmsVals.push(rms);
    }

    const sortedRms = activeRmsVals.slice().sort(function (a, b) { return a - b; });
    const noiseRms = Math.max(0.0008, percentileFromSorted(sortedRms, 0.18));
    const speechRms = percentileFromSorted(sortedRms, 0.88);
    const hasSpeech = speechRms >= Math.max(0.005, noiseRms * 1.85);

    let trimStartSample = 0;
    let trimEndSample = rawLen;

    if (hasSpeech && numFrames >= 8) {
      const trimThresh = Math.min(speechRms * 0.36, Math.max(noiseRms * 2.5, speechRms * 0.08, 0.009));
      const activeMask = new Uint8Array(numFrames);
      for (let f = 0; f < numFrames; f++) {
        activeMask[f] = frameRms[f] >= trimThresh ? 1 : 0;
      }

      const winLen = 6;
      const minHits = 4;
      let firstSpeechFrame = -1;
      for (let f = 0; f <= numFrames - winLen; f++) {
        let hits = 0;
        for (let k = 0; k < winLen; k++) hits += activeMask[f + k];
        if (hits >= minHits) {
          firstSpeechFrame = f;
          break;
        }
      }

      let lastSpeechFrame = -1;
      for (let f = numFrames - winLen; f >= 0; f--) {
        let hits = 0;
        for (let k = 0; k < winLen; k++) hits += activeMask[f + k];
        if (hits >= minHits) {
          lastSpeechFrame = f + winLen - 1;
          break;
        }
      }

      if (firstSpeechFrame >= 0 && lastSpeechFrame >= firstSpeechFrame) {
        const preRollSamples = Math.round(sr * 0.11);
        const postRollSamples = Math.round(sr * 0.15);
        trimStartSample = Math.max(0, firstSpeechFrame * frameSize - preRollSamples);
        trimEndSample = Math.min(rawLen, (lastSpeechFrame + 1) * frameSize + postRollSamples);
        const minKeep = Math.min(rawLen, Math.round(sr * 0.35));
        if (trimEndSample - trimStartSample < minKeep) {
          trimEndSample = Math.min(rawLen, trimStartSample + minKeep);
          trimStartSample = Math.max(0, trimEndSample - minKeep);
        }
      }
    }

    const keptLen = Math.max(1, trimEndSample - trimStartSample);
    const trimmed = denoised.slice(trimStartSample, trimEndSample);

    if (hasSpeech) {
      const keptFrames = Math.max(1, Math.ceil(keptLen / frameSize));
      const keptRms = new Float32Array(keptFrames);
      for (let f = 0; f < keptFrames; f++) {
        const s0 = f * frameSize;
        const s1 = Math.min(keptLen, s0 + frameSize);
        let sumSq = 0;
        for (let i = s0; i < s1; i++) sumSq += trimmed[i] * trimmed[i];
        keptRms[f] = Math.sqrt(sumSq / Math.max(1, s1 - s0));
      }

      const gateOpen = Math.min(speechRms * 0.34, Math.max(noiseRms * 2.2, speechRms * 0.06, 0.007));
      const gateClose = Math.max(0.0005, noiseRms * 1.15);
      const minGateGain = 0.06;
      const frameTargetGain = new Float32Array(keptFrames);

      for (let f = 0; f < keptFrames; f++) {
        const r0 = keptRms[f];
        const r1 = f + 1 < keptFrames ? keptRms[f + 1] : r0;
        const r2 = f + 2 < keptFrames ? keptRms[f + 2] : r1;
        const lookRms = Math.max(r0, r1, r2);
        if (lookRms >= gateOpen) {
          frameTargetGain[f] = 1.0;
        } else if (lookRms <= gateClose) {
          frameTargetGain[f] = minGateGain;
        } else {
          const ratio = (lookRms - gateClose) / Math.max(1e-6, gateOpen - gateClose);
          frameTargetGain[f] = minGateGain + (1.0 - minGateGain) * ratio * ratio;
        }
      }

      const holdFrames = 14;
      let holdCounter = 0;
      for (let f = 0; f < keptFrames; f++) {
        if (frameTargetGain[f] > 0.75) {
          holdCounter = holdFrames;
        } else if (holdCounter > 0) {
          frameTargetGain[f] = Math.max(frameTargetGain[f], 0.85);
          holdCounter--;
        }
      }

      let env = frameTargetGain[0];
      const atkCoeff = Math.exp(-1 / Math.max(1, sr * 0.006));
      const relCoeff = Math.exp(-1 / Math.max(1, sr * 0.16));
      for (let i = 0; i < keptLen; i++) {
        const f = Math.min(keptFrames - 1, Math.floor(i / frameSize));
        const tgt = frameTargetGain[f];
        const c = tgt > env ? atkCoeff : relCoeff;
        env = c * env + (1 - c) * tgt;
        trimmed[i] *= env;
      }
    }

    const fadeInLen = Math.min(Math.floor(keptLen / 3), Math.round(sr * 0.012));
    for (let i = 0; i < fadeInLen; i++) {
      trimmed[i] *= i / Math.max(1, fadeInLen);
    }
    const fadeOutLen = Math.min(Math.floor(keptLen / 3), Math.round(sr * 0.022));
    for (let i = 0; i < fadeOutLen; i++) {
      trimmed[keptLen - 1 - i] *= i / Math.max(1, fadeOutLen);
    }

    let maxAbs = 0;
    for (let i = 0; i < keptLen; i++) {
      const a = Math.abs(trimmed[i]);
      if (a > maxAbs) maxAbs = a;
    }
    if (hasSpeech && maxAbs > 0.008) {
      const normGain = Math.min(10, 0.85 / maxAbs);
      for (let i = 0; i < keptLen; i++) {
        const v = trimmed[i] * normGain;
        trimmed[i] = Math.abs(v) > 0.88 ? Math.tanh(v / 0.88) * 0.88 : v;
      }
    }

    const trimmedDurationSec = keptLen / sr;
    const trimmedSeconds = Math.max(0, Math.round(rawDurationSec - trimmedDurationSec));
    return {
      samples: trimmed,
      sampleRate: sr,
      rawDurationSec: rawDurationSec,
      trimmedDurationSec: trimmedDurationSec,
      trimmedSeconds: trimmedSeconds
    };
  }

  function encodeMonoWavBytes(samples, sampleRate) {
    const numSamples = samples.length;
    const byteLength = 44 + numSamples * 2;
    const buffer = new ArrayBuffer(byteLength);
    const view = new DataView(buffer);

    function writeAscii(offset, str) {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }

    writeAscii(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeAscii(8, 'WAVE');
    writeAscii(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
      const clamped = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      offset += 2;
    }
    return new Uint8Array(buffer);
  }

  async function processRecordedAudioBlob(rawBlob, rawElapsedSec) {
    if (!rawBlob || typeof window === 'undefined') {
      return { blob: rawBlob, durationSec: rawElapsedSec, trimmedSeconds: 0, enhanced: false };
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AudioCtx || !OfflineCtx || typeof rawBlob.arrayBuffer !== 'function') {
      return { blob: rawBlob, durationSec: rawElapsedSec, trimmedSeconds: 0, enhanced: false };
    }

    let ctx = null;
    try {
      ctx = new AudioCtx();
      const arrBuf = await rawBlob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrBuf);
      const chCount = Math.max(1, decoded.numberOfChannels || 1);
      const monoBuf = ctx.createBuffer(1, decoded.length, decoded.sampleRate);
      const monoOut = monoBuf.getChannelData(0);
      for (let c = 0; c < chCount; c++) {
        const chData = decoded.getChannelData(c);
        for (let i = 0; i < decoded.length; i++) {
          monoOut[i] += chData[i] / chCount;
        }
      }

      const targetRate = decoded.duration > 60 ? 16000 : 22050;
      const outLen = Math.max(1, Math.ceil(decoded.duration * targetRate));
      const offline = new OfflineCtx(1, outLen, targetRate);
      const src = offline.createBufferSource();
      src.buffer = monoBuf;

      const hp = offline.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 95;
      hp.Q.value = 0.707;

      const lp = offline.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = Math.min(7800, Math.round(targetRate * 0.44));
      lp.Q.value = 0.707;

      src.connect(hp);
      hp.connect(lp);
      lp.connect(offline.destination);
      src.start(0);

      const rendered = await offline.startRendering();
      const filteredSamples = rendered.getChannelData(0);
      const cleaned = cleanAndTrimMonoSamples(filteredSamples, targetRate);
      const wavBytes = encodeMonoWavBytes(cleaned.samples, targetRate);
      const wavBlob = new Blob([wavBytes], { type: 'audio/wav' });
      return {
        blob: wavBlob,
        durationSec: Math.max(1, Math.round(cleaned.trimmedDurationSec)),
        rawDurationSec: Math.max(1, Math.round(cleaned.rawDurationSec)),
        trimmedSeconds: cleaned.trimmedSeconds,
        enhanced: true
      };
    } catch (e) {
      return { blob: rawBlob, durationSec: rawElapsedSec, trimmedSeconds: 0, enhanced: false };
    } finally {
      if (ctx && typeof ctx.close === 'function') {
        try { await ctx.close(); } catch (closeErr) {}
      }
    }
  }

  /**
   * Bắt đầu thu âm bằng Microphone trình duyệt (kèm lọc tạp âm & cắt im lặng đầu/cuối)
   */
  async function startRecording(onTick, onComplete, onError) {
    try {
      pauseAllExcept(null);
      if (isProcessingRecording) {
        if (typeof onError === 'function') {
          onError('Hệ thống đang xử lý bản thu trước đó, vui lòng đợi 1–2 giây rồi thử lại.');
        }
        return;
      }
      if (activeRecorder && activeRecorder.state !== 'inactive') {
        if (typeof onError === 'function') {
          onError('Đang ghi âm ở một mục khác — vui lòng bấm Dừng trước khi ghi câu tiếp theo.');
        }
        return;
      }
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Trình duyệt hiện tại không hỗ trợ thu âm trực tiếp. Vui lòng chọn tải file lên.');
      }
      let stream = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: false
          }
        });
      } catch (constraintErr) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      const sessionChunks = [];
      recordedChunks = sessionChunks;
      let recordedChunkBytes = 0;
      let mimeType = 'audio/webm';
      if (typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function') {
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          mimeType = 'audio/webm;codecs=opus';
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        }
      }

      const recorderOptions = {
        mimeType: mimeType,
        audioBitsPerSecond: 96000
      };
      let sessionRecorder = null;
      try {
        sessionRecorder = new MediaRecorder(stream, recorderOptions);
      } catch (optErr) {
        try {
          sessionRecorder = new MediaRecorder(stream, { audioBitsPerSecond: 64000 });
        } catch (fallbackErr) {
          sessionRecorder = new MediaRecorder(stream);
        }
      }
      activeRecorder = sessionRecorder;
      sessionRecorder.ondataavailable = function (e) {
        if (e.data && e.data.size > 0) {
          sessionChunks.push(e.data);
          recordedChunkBytes += e.data.size;
        }
      };

      const sessionStartTime = Date.now();
      startTime = sessionStartTime;

      sessionRecorder.onstop = async function () {
        isProcessingRecording = true;
        if (timerInterval) {
          clearInterval(timerInterval);
          timerInterval = null;
        }
        const elapsedSeconds = Math.max(1, Math.round((Date.now() - sessionStartTime) / 1000));
        const actualMime = (sessionRecorder && sessionRecorder.mimeType) || mimeType || 'audio/webm';
        if (activeRecorder === sessionRecorder) {
          activeRecorder = null;
        }
        const rawBlob = new Blob(sessionChunks, { type: actualMime });

        stream.getTracks().forEach(function (track) {
          track.stop();
        });

        if (!rawBlob || rawBlob.size < 128) {
          isProcessingRecording = false;
          if (typeof onError === 'function') {
            onError('Bản thu chưa ghi nhận được âm thanh (tệp trống ' + (rawBlob ? rawBlob.size : 0) + ' bytes). Em hãy kiểm tra Micro hoặc chọn Tải file ghi âm/video từ máy.');
          }
          return;
        }

        let processed;
        try {
          processed = await processRecordedAudioBlob(rawBlob, elapsedSeconds);
        } catch (procErr) {
          processed = { blob: rawBlob, durationSec: elapsedSeconds, trimmedSeconds: 0, enhanced: false };
        }
        const finalBlob = (processed && processed.blob) || rawBlob;
        if (!finalBlob || finalBlob.size < 128) {
          isProcessingRecording = false;
          if (typeof onError === 'function') {
            onError('Dữ liệu bản thu bị lỗi hoặc quá ngắn. Em hãy thử thu lại hoặc tải file từ máy nhé!');
          }
          return;
        }
        const durationText = formatDuration((processed && processed.durationSec) || elapsedSeconds);

        const reader = new FileReader();
        reader.onloadend = function () {
          isProcessingRecording = false;
          if (typeof onComplete === 'function') {
            onComplete({
              dataUrl: reader.result,
              mimeType: finalBlob.type || mimeType || 'audio/wav',
              duration: durationText,
              rawDuration: formatDuration(elapsedSeconds),
              trimmedSeconds: (processed && processed.trimmedSeconds) || 0,
              enhanced: Boolean(processed && processed.enhanced),
              sizeKB: Math.round(finalBlob.size / 1024)
            });
          }
        };
        reader.onerror = function () {
          isProcessingRecording = false;
          if (typeof onError === 'function') {
            onError('Không thể đọc dữ liệu bản thu âm vừa tạo.');
          }
        };
        reader.readAsDataURL(finalBlob);
      };

      try {
        sessionRecorder.start(1000);
      } catch (recStartErr) {
        sessionRecorder.start();
      }

      if (typeof onTick === 'function') {
        onTick('00:00');
      }
      timerInterval = setInterval(function () {
        const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000);
        if (typeof onTick === 'function') {
          const tracks = typeof stream.getAudioTracks === 'function' ? stream.getAudioTracks() : [];
          const allMutedOrEnded = tracks.length > 0 && tracks.every(function (t) {
            return Boolean(t.muted) || t.readyState === 'ended';
          });
          const micWarning = (elapsed >= 3 && recordedChunkBytes === 0) || (elapsed >= 2 && allMutedOrEnded);
          onTick(micWarning ? formatDuration(elapsed) + ' (Chú ý: chưa thấy tín hiệu Micro)' : formatDuration(elapsed));
        }
      }, 500);
    } catch (err) {
      isProcessingRecording = false;
      if (typeof onError === 'function') {
        onError(err && err.message ? err.message : 'Không thể truy cập Microphone.');
      }
    }
  }

  function stopRecording() {
    if (activeRecorder && activeRecorder.state !== 'inactive') {
      isProcessingRecording = true;
      try {
        activeRecorder.stop();
        return true;
      } catch (stopErr) {
        isProcessingRecording = false;
      }
    }
    return false;
  }

  function isRecordingOrProcessing() {
    return Boolean((activeRecorder && activeRecorder.state !== 'inactive') || isProcessingRecording);
  }

  function inferUploadedMediaMeta(file) {
    const rawName = String(file && file.name ? file.name : '');
    const extMatch = rawName.match(/\.([a-z0-9]+)$/i);
    const ext = extMatch ? extMatch[1].toLowerCase() : '';
    const rawType = String(file && file.type ? file.type : '').trim().toLowerCase();

    if (ext && AUDIO_EXT_MIME_MAP[ext] && ext !== 'webm' && ext !== '3gp') {
      return {
        isVideo: false,
        mediaType: 'audio',
        mimeType: normalizePlayableMime(rawType, AUDIO_EXT_MIME_MAP[ext], rawName)
      };
    }

    const isVideo =
      rawType.indexOf('video/') === 0 ||
      Boolean(ext && VIDEO_EXT_MIME_MAP[ext] && ext !== 'webm');
    const mediaType = isVideo ? 'video' : 'audio';
    const mimeType = isVideo
      ? (rawType && rawType !== 'application/octet-stream' && rawType !== 'binary/octet-stream'
          ? rawType
          : (VIDEO_EXT_MIME_MAP[ext] || 'video/mp4'))
      : normalizePlayableMime(rawType, AUDIO_EXT_MIME_MAP[ext] || 'audio/webm', rawName);
    return { isVideo: isVideo, mediaType: mediaType, mimeType: mimeType };
  }

  function normalizeUploadedDataUrlMime(dataUrl, resolvedMime) {
    const s = String(dataUrl || '');
    if (!s || !resolvedMime || s.indexOf('data:') !== 0) return s;
    const commaIdx = s.indexOf(',');
    if (commaIdx < 0) return s;
    const header = s.slice(0, commaIdx).toLowerCase();
    if (
      header === 'data:;base64' ||
      header === 'data:base64' ||
      header.indexOf('application/octet-stream') >= 0 ||
      header.indexOf('binary/octet-stream') >= 0 ||
      header.indexOf('audio/x-m4a') >= 0 ||
      header.indexOf('audio/m4a') >= 0 ||
      header.indexOf('audio/mp3') >= 0 ||
      (resolvedMime === 'audio/mp4' && header.indexOf('video/mp4') >= 0)
    ) {
      return 'data:' + resolvedMime + ';base64,' + s.slice(commaIdx + 1);
    }
    return s;
  }

  /**
   * Đọc file Audio/Video do học sinh hoặc giáo viên tải lên (hỗ trợ chuẩn .m4a Apple MPEG-4 Audio)
   */
  function readUploadedMediaFile(file, callback) {
    if (!file) return;
    if (typeof file.size === 'number' && file.size < 128) {
      showGlobalAudioToast('Tệp chọn bị rỗng hoặc lỗi dữ liệu (chỉ ' + file.size + ' bytes). Vui lòng chọn file âm thanh/video hợp lệ từ máy.');
      return;
    }
    const meta = inferUploadedMediaMeta(file);

    const reader = new FileReader();
    reader.onload = function (ev) {
      const dataUrl = normalizeUploadedDataUrlMime(ev.target.result, meta.mimeType);
      const fallbackDur = meta.isVideo ? '01:15' : '01:10';
      let settled = false;
      let tempObjUrl = '';
      let durTimer = null;

      function finishWithDuration(durText) {
        if (settled) return;
        settled = true;
        if (durTimer) {
          clearTimeout(durTimer);
          durTimer = null;
        }
        if (tempObjUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
          try {
            URL.revokeObjectURL(tempObjUrl);
          } catch (e) {}
        }
        callback({
          mediaType: meta.mediaType,
          dataUrl: dataUrl,
          mimeType: meta.mimeType,
          fileName: file.name,
          duration: durText || fallbackDur,
          sizeKB: Math.round(file.size / 1024)
        });
      }

      const tempEl = document.createElement(meta.isVideo ? 'video' : 'audio');
      tempEl.preload = 'metadata';
      tempEl.onloadedmetadata = function () {
        const dur = isFinite(tempEl.duration) && tempEl.duration > 0
          ? formatDuration(tempEl.duration)
          : fallbackDur;
        finishWithDuration(dur);
      };
      tempEl.onerror = function () {
        finishWithDuration(fallbackDur);
      };
      durTimer = setTimeout(function () {
        finishWithDuration(fallbackDur);
      }, 3000);

      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        try {
          const probeBlob = meta.mimeType && file.type !== meta.mimeType ? file.slice(0, file.size, meta.mimeType) : file;
          tempObjUrl = URL.createObjectURL(probeBlob);
          tempEl.src = tempObjUrl;
          return;
        } catch (e) {
          // Fall through to dataUrl
        }
      }
      tempEl.src = dataUrl;
    };
    reader.onerror = function () {
      showGlobalAudioToast('Không thể đọc tệp âm thanh từ thiết bị. Vui lòng thử chọn lại tệp.');
    };
    reader.readAsDataURL(file);
  }

  let activeTtsAudio = null;
  let activeTtsButton = null;
  let activeTtsToken = 0;
  let activeUtterance = null;
  let activeWebSpeechTimer = null;
  let apiTtsUnavailable = false;
  let cachedVoices = [];
  let voicesListenerBound = false;

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('online', function () {
      apiTtsUnavailable = false;
    });
  }

  function normalizeSpeechText(text) {
    const raw = String(text || '').trim();
    if (!raw) return '';
    // Strip parenthetical annotations ("笔记本（电脑）") or trailing pinyin ("谢谢。(Xièxie.)")
    let cleaned = raw
      .replace(/（[^）]*）/g, ' ')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/…+/g, ' ')
      .replace(/\.{2,}/g, ' ')
      .replace(/[\/｜|]+/g, '，')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) {
      cleaned = raw.replace(/[（）()]/g, '').replace(/\s+/g, ' ').trim();
    }
    return cleaned;
  }

  function setSpeakButtonState(btn, isSpeaking) {
    if (activeTtsButton && activeTtsButton !== btn) {
      activeTtsButton.classList.remove('is-speaking');
      activeTtsButton.removeAttribute('aria-busy');
    }
    if (!btn || !btn.classList) {
      activeTtsButton = null;
      return;
    }
    if (isSpeaking) {
      btn.classList.add('is-speaking');
      btn.setAttribute('aria-busy', 'true');
      activeTtsButton = btn;
    } else {
      btn.classList.remove('is-speaking');
      btn.removeAttribute('aria-busy');
      if (activeTtsButton === btn) {
        activeTtsButton = null;
      }
    }
  }

  function stopSpeaking() {
    activeTtsToken += 1;
    if (activeWebSpeechTimer) {
      clearTimeout(activeWebSpeechTimer);
      activeWebSpeechTimer = null;
    }
    if (activeTtsAudio) {
      try {
        activeTtsAudio.pause();
        activeTtsAudio.removeAttribute('src');
        if (typeof activeTtsAudio.load === 'function') activeTtsAudio.load();
      } catch (err) {
        // Ignore cleanup errors
      }
      activeTtsAudio = null;
    }
    activeUtterance = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (err) {
        // Ignore cancel errors
      }
    }
    if (activeTtsButton && activeTtsButton.classList) {
      activeTtsButton.classList.remove('is-speaking');
      activeTtsButton.removeAttribute('aria-busy');
      activeTtsButton = null;
    }
  }

  function refreshSpeechVoices() {
    const synth = typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis
      : null;
    if (!synth || typeof synth.getVoices !== 'function') return [];
    const list = synth.getVoices() || [];
    if (list.length > 0) {
      cachedVoices = Array.prototype.slice.call(list);
    }
    if (!voicesListenerBound) {
      voicesListenerBound = true;
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', function () {
          const updated = synth.getVoices() || [];
          if (updated.length > 0) cachedVoices = Array.prototype.slice.call(updated);
        });
      }
    }
    return cachedVoices.length > 0 ? cachedVoices : Array.prototype.slice.call(list);
  }

  function selectBestSpeechVoice(targetLang) {
    const voices = refreshSpeechVoices();
    if (!voices.length) return null;
    const norm = String(targetLang || 'zh-CN').trim().toLowerCase().replace('_', '-');
    const base = norm.split('-')[0];
    let bestVoice = null;
    let bestScore = -1;

    for (let i = 0; i < voices.length; i++) {
      const v = voices[i];
      if (!v) continue;
      const vLang = String(v.lang || '').trim().toLowerCase().replace('_', '-');
      const vName = String(v.name || '').trim().toLowerCase();
      const matchesChineseHint = base === 'zh' && (
        vLang.indexOf('zh') === 0 ||
        vLang.indexOf('cmn') === 0 ||
        vName.indexOf('chinese') !== -1 ||
        vName.indexOf('mandarin') !== -1 ||
        vName.indexOf('中文') !== -1 ||
        vName.indexOf('普通话') !== -1
      );
      const matchesBase = vLang === norm || vLang.indexOf(base + '-') === 0 || vLang === base || matchesChineseHint;
      if (!matchesBase) continue;

      let score = 10;
      if (vLang === norm) score += 100;
      else if (base === 'zh' && (vLang === 'zh-cn' || vLang === 'zh-hans' || vLang.indexOf('cmn-hans') === 0)) score += 80;
      else if (base === 'zh' && (vLang === 'zh-tw' || vLang === 'zh-sg')) score += 45;
      else if (base === 'zh' && (vLang === 'zh-hk' || vLang.indexOf('yue') === 0)) score += 10;

      if (vName.indexOf('natural') !== -1 || vName.indexOf('online') !== -1 || vName.indexOf('neural') !== -1 || vName.indexOf('xiaoxiao') !== -1 || vName.indexOf('yunxi') !== -1 || vName.indexOf('google') !== -1 || vName.indexOf('tingting') !== -1 || vName.indexOf('meijia') !== -1) {
        score += 25;
      }
      if (v.localService) score += 5;

      if (score > bestScore) {
        bestScore = score;
        bestVoice = v;
      }
    }

    return bestVoice;
  }

  function speakViaWebSpeech(spokenText, targetLang, token, triggerBtn) {
    if (token !== activeTtsToken) return false;
    const synth = typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis
      : null;

    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      setSpeakButtonState(triggerBtn, false);
      showGlobalAudioToast('Thiết bị không hỗ trợ phát âm hoặc không tải được âm thanh tiếng Trung.');
      return false;
    }

    const voices = refreshSpeechVoices();
    const matchedVoice = selectBestSpeechVoice(targetLang);
    if (voices.length > 0 && !matchedVoice && String(targetLang || '').toLowerCase().indexOf('zh') === 0) {
      setSpeakButtonState(triggerBtn, false);
      showGlobalAudioToast('Chưa tải được âm thanh mẫu và trình duyệt chưa có giọng đọc tiếng Trung.');
      return false;
    }

    const runSpeak = function () {
      if (token !== activeTtsToken) return;
      const utter = new SpeechSynthesisUtterance(spokenText);
      utter.lang = targetLang || 'zh-CN';
      utter.rate = 0.88;
      if (matchedVoice) {
        utter.voice = matchedVoice;
        if (matchedVoice.lang) utter.lang = matchedVoice.lang;
      }

      utter.onstart = function () {
        if (token === activeTtsToken) {
          setSpeakButtonState(triggerBtn, true);
        }
      };
      utter.onend = function () {
        if (activeUtterance === utter) activeUtterance = null;
        if (token === activeTtsToken) {
          setSpeakButtonState(triggerBtn, false);
        }
      };
      utter.onerror = function (ev) {
        if (activeUtterance === utter) activeUtterance = null;
        if (token === activeTtsToken) {
          setSpeakButtonState(triggerBtn, false);
          const errCode = ev && ev.error ? String(ev.error) : '';
          if (errCode !== 'canceled' && errCode !== 'interrupted') {
            showGlobalAudioToast('Không phát được âm thanh tiếng Trung. Vui lòng kiểm tra kết nối mạng.');
          }
        }
      };

      activeUtterance = utter;
      if (synth.paused && typeof synth.resume === 'function') {
        try { synth.resume(); } catch (err) {}
      }
      try {
        synth.speak(utter);
      } catch (err) {
        if (activeUtterance === utter) activeUtterance = null;
        setSpeakButtonState(triggerBtn, false);
        showGlobalAudioToast('Không phát được âm thanh tiếng Trung trên trình duyệt này.');
      }
    };

    const wasBusy = Boolean(synth.speaking || synth.pending);
    try {
      synth.cancel();
    } catch (err) {}

    if (wasBusy) {
      activeWebSpeechTimer = setTimeout(function () {
        activeWebSpeechTimer = null;
        runSpeak();
      }, 50);
    } else {
      runSpeak();
    }
    return true;
  }

  /**
   * Phát âm từ vựng / câu ví dụ (mặc định zh-CN) qua /api?action=tts proxy và tự động dự phòng Web Speech API
   */
  function speakText(text, lang, opts) {
    const spokenText = normalizeSpeechText(text);
    if (!spokenText) return false;
    const targetLang = lang || 'zh-CN';
    const triggerBtn = opts && opts.button ? opts.button : null;

    stopSpeaking();
    const token = activeTtsToken;
    setSpeakButtonState(triggerBtn, true);

    const isFileProtocol = typeof window !== 'undefined' && window.location && window.location.protocol === 'file:';
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const canTryApiProxy = typeof Audio !== 'undefined' && !isFileProtocol && !isOffline && !apiTtsUnavailable;

    if (!canTryApiProxy) {
      return speakViaWebSpeech(spokenText, targetLang, token, triggerBtn);
    }

    const ttsUrl = '/api?action=tts&lang=' + encodeURIComponent(targetLang) + '&q=' + encodeURIComponent(spokenText);
    let settled = false;
    let stallTimer = null;
    const audio = new Audio(ttsUrl);
    audio.preload = 'auto';
    activeTtsAudio = audio;

    const clearStallTimer = function () {
      if (stallTimer) {
        clearTimeout(stallTimer);
        stallTimer = null;
      }
    };

    const fallbackOnce = function () {
      if (settled || token !== activeTtsToken) return;
      settled = true;
      clearStallTimer();
      if (activeTtsAudio === audio) {
        try {
          audio.pause();
          audio.removeAttribute('src');
        } catch (err) {}
        activeTtsAudio = null;
      }
      speakViaWebSpeech(spokenText, targetLang, token, triggerBtn);
    };

    stallTimer = setTimeout(function () {
      fallbackOnce();
    }, 4500);

    audio.onplaying = clearStallTimer;
    audio.oncanplay = clearStallTimer;

    audio.onended = function () {
      clearStallTimer();
      if (token !== activeTtsToken) return;
      settled = true;
      if (activeTtsAudio === audio) activeTtsAudio = null;
      setSpeakButtonState(triggerBtn, false);
    };

    audio.onerror = function () {
      if (typeof fetch === 'function') {
        fetch(ttsUrl, { method: 'HEAD' }).then(function (res) {
          if (res && (res.status === 404 || res.status === 405)) {
            apiTtsUnavailable = true;
          }
        }).catch(function () {});
      }
      fallbackOnce();
    };

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function (err) {
          if (token !== activeTtsToken || (err && err.name === 'AbortError')) return;
          fallbackOnce();
        });
      }
    } catch (err) {
      fallbackOnce();
    }
    return true;
  }

  /**
   * Phát file media thực tế hoặc giọng đọc minh họa (chỉ đọc TTS nếu là dữ liệu mẫu demo:)
   */
  async function playMediaOrDemo(url, fallbackSpeechText, lang) {
    if (!url || String(url).indexOf('demo:teacher-voice') === 0 || lang === 'vi-VN') {
      if (!url || String(url).indexOf('demo:') === 0) {
        showGlobalAudioToast('Chưa có bản thu giọng nói thật từ giáo viên.');
        return;
      }
    }
    if (String(url).indexOf('demo:') === 0) {
      speakText(fallbackSpeechText, lang || 'zh-CN');
      return;
    }
    const driveId = extractDriveFileId(url);
    let targetSrc = String(url);
    if (driveId) {
      targetSrc = (await resolveDriveMediaSource(driveId)) || targetSrc;
    } else if (targetSrc.indexOf('data:') === 0) {
      targetSrc = dataUrlToBlobUrlSync(targetSrc) || targetSrc;
    }
    try {
      const audio = new Audio(targetSrc);
      await audio.play();
    } catch (err) {
      showGlobalAudioToast('Không phát được tệp âm thanh. Vui lòng kiểm tra kết nối hoặc định dạng tệp.');
    }
  }

  function getDriveImageThumbnailUrl(fileId) {
    return fileId ? 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w1600' : '';
  }

  function getImmediateImageSrc(rawUrl) {
    const clean = String(rawUrl || '').trim();
    if (!clean) return '';
    if (clean.indexOf('data:') === 0 || clean.indexOf('blob:') === 0 || clean.indexOf('/api?') === 0) {
      return clean;
    }
    const driveId = extractDriveFileId(clean);
    if (driveId) {
      if (resolvedMediaCache['image:' + driveId]) return resolvedMediaCache['image:' + driveId];
      if (resolvedMediaCache[driveId]) return resolvedMediaCache[driveId];
      if (canStreamViaEdgeMediaProxy()) {
        return '/api?action=media&fileId=' + encodeURIComponent(driveId) + '&mime=image%2Fjpeg';
      }
      return getDriveImageThumbnailUrl(driveId);
    }
    return clean;
  }

  function optimizeImageFile(file, opts) {
    const maxEdge = (opts && opts.maxEdge) || 1600;
    const quality = (opts && opts.quality) || 0.86;
    const maxRawBytes = (opts && opts.maxRawBytes) || 15 * 1024 * 1024;
    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error('Chưa chọn tệp ảnh.'));
        return;
      }
      const rawName = String(file.name || 'anh_bai_lam.jpg');
      const extMatch = rawName.match(/\.([a-z0-9]+)$/i);
      const ext = extMatch ? extMatch[1].toLowerCase() : '';
      const rawType = String(file.type || '').trim().toLowerCase();
      const isImg = rawType.indexOf('image/') === 0 || Boolean(ext && IMAGE_EXT_MIME_MAP[ext]);
      if (!isImg) {
        reject(new Error('Tệp "' + rawName + '" không phải định dạng ảnh hợp lệ (JPG, PNG, WebP...).'));
        return;
      }
      if (typeof file.size === 'number' && file.size > maxRawBytes) {
        reject(new Error('Ảnh "' + rawName + '" quá nặng (> 15 MB). Vui lòng chọn ảnh nhẹ hơn.'));
        return;
      }

      const reader = new FileReader();
      reader.onerror = function () {
        reject(new Error('Không thể đọc tệp ảnh "' + rawName + '" từ thiết bị.'));
      };
      reader.onload = function (ev) {
        const rawDataUrl = String((ev && ev.target && ev.target.result) || '');
        if (!rawDataUrl || rawDataUrl.indexOf('data:') !== 0) {
          reject(new Error('Dữ liệu ảnh "' + rawName + '" không hợp lệ.'));
          return;
        }
        if (typeof Image === 'undefined' || typeof document === 'undefined') {
          resolve({
            mediaType: 'image',
            dataUrl: rawDataUrl,
            mimeType: rawType || IMAGE_EXT_MIME_MAP[ext] || 'image/jpeg',
            fileName: rawName,
            width: 0,
            height: 0,
            sizeKB: Math.max(1, Math.round((file.size || rawDataUrl.length) / 1024))
          });
          return;
        }

        let settled = false;
        const img = new Image();
        const timeoutId = setTimeout(function () {
          if (settled) return;
          settled = true;
          resolve({
            mediaType: 'image',
            dataUrl: rawDataUrl,
            mimeType: rawType || IMAGE_EXT_MIME_MAP[ext] || 'image/jpeg',
            fileName: rawName,
            width: 0,
            height: 0,
            sizeKB: Math.max(1, Math.round((file.size || rawDataUrl.length) / 1024))
          });
        }, 7000);

        img.onload = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timeoutId);
          const w = img.naturalWidth || img.width || 0;
          const h = img.naturalHeight || img.height || 0;
          const keepOriginal =
            w > 0 &&
            h > 0 &&
            Math.max(w, h) <= maxEdge &&
            typeof file.size === 'number' &&
            file.size <= 450 * 1024 &&
            (rawType === 'image/jpeg' || rawType === 'image/png' || rawType === 'image/webp');
          if (keepOriginal) {
            resolve({
              mediaType: 'image',
              dataUrl: rawDataUrl,
              mimeType: rawType,
              fileName: rawName,
              width: w,
              height: h,
              sizeKB: Math.max(1, Math.round(file.size / 1024))
            });
            return;
          }
          try {
            let targetW = w || maxEdge;
            let targetH = h || maxEdge;
            if (Math.max(targetW, targetH) > maxEdge) {
              const scale = maxEdge / Math.max(targetW, targetH);
              targetW = Math.max(1, Math.round(targetW * scale));
              targetH = Math.max(1, Math.round(targetH * scale));
            }
            const canvas = document.createElement('canvas');
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx2d = canvas.getContext('2d');
            if (ctx2d) {
              ctx2d.fillStyle = '#FFFFFF';
              ctx2d.fillRect(0, 0, targetW, targetH);
              ctx2d.drawImage(img, 0, 0, targetW, targetH);
              const compressedUrl = canvas.toDataURL('image/jpeg', quality);
              const estBytes = Math.round((compressedUrl.length * 3) / 4);
              resolve({
                mediaType: 'image',
                dataUrl: compressedUrl,
                mimeType: 'image/jpeg',
                fileName: rawName.replace(/\.[a-z0-9]+$/i, '') + '.jpg',
                width: targetW,
                height: targetH,
                sizeKB: Math.max(1, Math.round(estBytes / 1024))
              });
              return;
            }
          } catch (canvasErr) {}
          resolve({
            mediaType: 'image',
            dataUrl: rawDataUrl,
            mimeType: rawType || IMAGE_EXT_MIME_MAP[ext] || 'image/jpeg',
            fileName: rawName,
            width: w,
            height: h,
            sizeKB: Math.max(1, Math.round((file.size || rawDataUrl.length) / 1024))
          });
        };

        img.onerror = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timeoutId);
          if (typeof file.size === 'number' && file.size > 4.5 * 1024 * 1024) {
            reject(new Error('Trình duyệt không giải mã được ảnh "' + rawName + '" (> 4.5 MB). Em hãy chuyển sang ảnh JPG/PNG nhé.'));
            return;
          }
          resolve({
            mediaType: 'image',
            dataUrl: rawDataUrl,
            mimeType: rawType || IMAGE_EXT_MIME_MAP[ext] || 'image/jpeg',
            fileName: rawName,
            width: 0,
            height: 0,
            sizeKB: Math.max(1, Math.round((file.size || rawDataUrl.length) / 1024))
          });
        };

        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  async function readUploadedImageFiles(fileList, callback, onError, opts) {
    const files = Array.prototype.slice.call(fileList || []).filter(Boolean);
    if (!files.length) return;
    const maxCount = Math.max(1, Number(opts && opts.maxCount) || 5);
    const selected = files.slice(0, maxCount);
    const out = [];
    for (let i = 0; i < selected.length; i++) {
      try {
        const processed = await optimizeImageFile(selected[i], opts);
        out.push(processed);
      } catch (err) {
        if (typeof onError === 'function') {
          onError(err && err.message ? err.message : 'Không thể đọc tệp ảnh.');
        } else {
          showGlobalAudioToast(err && err.message ? err.message : 'Không thể đọc tệp ảnh.');
        }
        return;
      }
    }
    if (files.length > maxCount) {
      showGlobalAudioToast('Đã chọn tối đa ' + maxCount + ' ảnh cho mỗi lần nộp.');
    }
    if (typeof callback === 'function') {
      callback(out);
    }
  }

  function renderImageViewer(opts) {
    const urls = Array.isArray(opts && opts.urls)
      ? opts.urls.map(function (u) { return String(u || '').trim(); }).filter(Boolean)
      : parseImageSubmissionUrls(opts && opts.url);
    const label = (opts && opts.label) || 'Ảnh BVN học sinh nộp';
    const compact = Boolean(opts && opts.compact);
    const editable = Boolean(opts && opts.editable);
    const gradeKey = (opts && opts.gradeKey) || '';

    if (!urls.length) return '';

    const isDemo = urls.every(function (u) { return u.indexOf('demo:') === 0; });
    if (compact) {
      if (isDemo) {
        return (
          '<div class="video-compact-bar is-demo">' +
            '<span class="video-compact-label">' + PLAYER_ICONS.image + '<span>' + escapeAttr(label) + ' (Dữ liệu mẫu)</span></span>' +
          '</div>'
        );
      }
      const firstDriveId = extractDriveFileId(urls[0]);
      const driveViewUrl = getDriveExternalViewUrl(firstDriveId);
      const countText = urls.length > 1 ? ('Xem ' + urls.length + ' ảnh') : 'Xem ảnh bài làm';
      return (
        '<div class="video-compact-bar">' +
          '<button type="button" class="btn btn-secondary btn-sm image-compact-trigger" data-image-compact-open ' +
            'data-image-urls="' + escapeAttr(JSON.stringify(urls)) + '" ' +
            'data-image-label="' + escapeAttr(label) + '"' +
            (gradeKey ? ' data-image-grade-key="' + escapeAttr(gradeKey) + '"' : '') + '>' +
            PLAYER_ICONS.image +
            '<span>' + escapeAttr(countText) + '</span>' +
          '</button>' +
          (driveViewUrl
            ? '<a class="btn btn-outline btn-xs video-drive-ext-link" href="' + escapeAttr(driveViewUrl) + '" target="_blank" rel="noopener noreferrer" title="Mở ảnh gốc trên Google Drive">' + PLAYER_ICONS.external + '<span>Drive</span></a>'
            : '') +
        '</div>'
      );
    }

    if (isDemo) {
      return (
        '<div class="ss-image-card is-demo">' +
          '<div class="ss-image-card-header">' +
            '<div class="ss-image-card-title-wrap">' + PLAYER_ICONS.image + '<span class="ss-image-card-title">' + escapeAttr(label) + '</span></div>' +
          '</div>' +
          '<div class="video-demo-notice">Đây là dữ liệu mẫu minh họa — chưa có ảnh bài làm thật do học sinh tải lên.</div>' +
        '</div>'
      );
    }

    const encodedUrls = escapeAttr(JSON.stringify(urls));
    const singleCls = urls.length === 1 ? ' is-single' : '';
    const thumbsHtml = urls.map(function (u, idx) {
      const driveId = extractDriveFileId(u);
      const imgSrc = getImmediateImageSrc(u);
      const removeBtn = editable
        ? '<button type="button" class="ss-image-remove-btn" data-remove-pending-img="' + idx + '" title="Xóa ảnh này" aria-label="Xóa ảnh ' + (idx + 1) + '">' + PLAYER_ICONS.close + '</button>'
        : '';
      return (
        '<div class="ss-image-thumb-wrap">' +
          '<button type="button" class="ss-image-thumb-btn" data-image-modal-open ' +
            'data-image-urls="' + encodedUrls + '" ' +
            'data-image-index="' + idx + '" ' +
            'data-image-label="' + escapeAttr(label) + '"' +
            (gradeKey ? ' data-image-grade-key="' + escapeAttr(gradeKey) + '"' : '') + ' ' +
            'title="Bấm để phóng to và xoay ảnh">' +
            '<img class="ss-submission-img" src="' + escapeAttr(imgSrc) + '" alt="' + escapeAttr(label + ' - Ảnh ' + (idx + 1)) + '" loading="lazy"' +
              (driveId ? ' data-drive-img-id="' + escapeAttr(driveId) + '"' : '') + '>' +
            '<span class="ss-image-zoom-hint">' + PLAYER_ICONS.zoomIn + '<span>Phóng to' + (urls.length > 1 ? ' (' + (idx + 1) + '/' + urls.length + ')' : '') + '</span></span>' +
          '</button>' +
          removeBtn +
        '</div>'
      );
    }).join('');

    const firstDriveId = extractDriveFileId(urls[0]);
    const driveViewUrl = urls.length === 1 ? getDriveExternalViewUrl(firstDriveId) : '';
    return (
      '<div class="ss-image-card">' +
        '<div class="ss-image-card-header">' +
          '<div class="ss-image-card-title-wrap">' +
            PLAYER_ICONS.image +
            '<span class="ss-image-card-title">' + escapeAttr(label) + '</span>' +
          '</div>' +
          '<div class="ss-image-card-actions">' +
            '<span class="voice-time-badge tabular-nums">' + urls.length + ' ảnh</span>' +
            '<button type="button" class="voice-ctrl-btn voice-rewind-btn" data-image-modal-open data-image-urls="' + encodedUrls + '" data-image-index="0" data-image-label="' + escapeAttr(label) + '"' +
              (gradeKey ? ' data-image-grade-key="' + escapeAttr(gradeKey) + '"' : '') + '>' +
              PLAYER_ICONS.zoomIn + '<span>Xem lớn</span>' +
            '</button>' +
            (driveViewUrl
              ? '<a class="voice-ctrl-btn voice-rewind-btn video-drive-link" href="' + escapeAttr(driveViewUrl) + '" target="_blank" rel="noopener noreferrer" title="Mở ảnh gốc trên Google Drive">' + PLAYER_ICONS.external + '<span>Drive</span></a>'
              : '') +
          '</div>' +
        '</div>' +
        '<div class="ss-image-gallery' + singleCls + '">' + thumbsHtml + '</div>' +
      '</div>'
    );
  }

  function hydrateImageViewers(rootEl) {
    if (typeof document === 'undefined') return;
    const scope = rootEl && typeof rootEl.querySelectorAll === 'function' ? rootEl : document;
    if (!scope || typeof scope.querySelectorAll !== 'function') return;
    scope.querySelectorAll('img[data-drive-img-id]').forEach(function (imgEl) {
      if (imgEl.dataset.imgHydrated === '1') return;
      imgEl.dataset.imgHydrated = '1';
      const driveId = imgEl.getAttribute('data-drive-img-id') || '';
      if (!driveId) return;
      imgEl.addEventListener('error', async function () {
        const stage = imgEl.dataset.imgFallbackStage || '';
        if (stage === 'done') return;
        if (stage !== 'gas') {
          imgEl.dataset.imgFallbackStage = 'gas';
          const resolved = await resolveDriveMediaSource(driveId, { expectImage: true });
          if (resolved && resolved !== imgEl.getAttribute('src')) {
            imgEl.setAttribute('src', resolved);
            return;
          }
        }
        imgEl.dataset.imgFallbackStage = 'done';
        const thumbUrl = getDriveImageThumbnailUrl(driveId);
        if (thumbUrl && imgEl.getAttribute('src') !== thumbUrl) {
          imgEl.setAttribute('src', thumbUrl);
        }
      });
    });
  }

  let activeImageModalEl = null;
  let imageModalState = { urls: [], index: 0, zoom: 1, rotation: 0, label: '' };

  function closeImageModal() {
    if (!activeImageModalEl) return;
    activeImageModalEl.classList.remove('is-open');
    const stageImg = activeImageModalEl.querySelector('[data-img-modal-pic]');
    if (stageImg) stageImg.removeAttribute('src');
  }

  function syncImageModalView() {
    if (!activeImageModalEl) return;
    const urls = imageModalState.urls || [];
    const total = urls.length;
    if (!total) return;
    const idx = Math.max(0, Math.min(total - 1, imageModalState.index));
    imageModalState.index = idx;
    const curUrl = urls[idx];
    const driveId = extractDriveFileId(curUrl);
    const picEl = activeImageModalEl.querySelector('[data-img-modal-pic]');
    const counterEl = activeImageModalEl.querySelector('[data-img-modal-counter]');
    const prevBtn = activeImageModalEl.querySelector('[data-img-modal-prev]');
    const nextBtn = activeImageModalEl.querySelector('[data-img-modal-next]');
    const zoomBtn = activeImageModalEl.querySelector('[data-img-modal-zoom]');
    const driveLink = activeImageModalEl.querySelector('[data-img-modal-drive]');

    if (picEl) {
      picEl.dataset.imgHydrated = '0';
      picEl.dataset.imgFallbackStage = '';
      if (driveId) picEl.setAttribute('data-drive-img-id', driveId);
      else picEl.removeAttribute('data-drive-img-id');
      picEl.src = getImmediateImageSrc(curUrl);
      picEl.style.transform = 'scale(' + imageModalState.zoom + ') rotate(' + imageModalState.rotation + 'deg)';
      picEl.classList.toggle('is-zoomed', imageModalState.zoom > 1);
      hydrateImageViewers(activeImageModalEl);
    }
    if (counterEl) {
      counterEl.textContent = total > 1 ? ('Ảnh ' + (idx + 1) + ' / ' + total) : '1 ảnh';
    }
    if (prevBtn) prevBtn.style.display = total > 1 ? 'inline-flex' : 'none';
    if (nextBtn) nextBtn.style.display = total > 1 ? 'inline-flex' : 'none';
    if (zoomBtn) {
      zoomBtn.textContent = imageModalState.zoom > 1 ? 'Thu 1x' : 'Phóng to 1.8x';
    }
    if (driveLink) {
      const extUrl = getDriveExternalViewUrl(driveId);
      if (extUrl) {
        driveLink.href = extUrl;
        driveLink.style.display = 'inline-flex';
      } else {
        driveLink.style.display = 'none';
      }
    }
  }

  function openImageModal(opts) {
    if (typeof document === 'undefined' || !document.body) return;
    const urls = Array.isArray(opts && opts.urls)
      ? opts.urls.map(function (u) { return String(u || '').trim(); }).filter(Boolean)
      : parseImageSubmissionUrls(opts && opts.url);
    if (!urls.length) return;

    let modal = document.getElementById('ss-image-preview-modal');
    if (!modal && typeof document.createElement === 'function') {
      modal = document.createElement('div');
      modal.id = 'ss-image-preview-modal';
      modal.className = 'modal-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'ss-image-modal-title');
      modal.innerHTML =
        '<div class="modal-dialog image-modal-dialog">' +
          '<div class="modal-header">' +
            '<h3 id="ss-image-modal-title" style="display:flex;align-items:center;gap:8px;min-width:0;">' +
              PLAYER_ICONS.image +
              '<span data-img-modal-heading style="overflow:hidden;text-overflow:ellipsis;">Ảnh bài làm BVN</span>' +
            '</h3>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-img-modal-close aria-label="Đóng cửa sổ xem ảnh">' + PLAYER_ICONS.close + '</button>' +
          '</div>' +
          '<div class="ss-image-lightbox-toolbar">' +
            '<span class="voice-time-badge tabular-nums" data-img-modal-counter>1 ảnh</span>' +
            '<div class="ss-image-lightbox-controls">' +
              '<button type="button" class="btn btn-outline btn-xs" data-img-modal-prev aria-label="Ảnh trước">' + PLAYER_ICONS.chevronLeft + '<span>Trước</span></button>' +
              '<button type="button" class="btn btn-outline btn-xs" data-img-modal-next aria-label="Ảnh tiếp theo"><span>Sau</span>' + PLAYER_ICONS.chevronRight + '</button>' +
              '<button type="button" class="btn btn-outline btn-xs" data-img-modal-zoom>Phóng to 1.8x</button>' +
              '<button type="button" class="btn btn-outline btn-xs" data-img-modal-rotate title="Xoay ảnh 90 độ">' + PLAYER_ICONS.rotateCw + '<span>Xoay 90°</span></button>' +
              '<a class="btn btn-outline btn-xs video-drive-link" data-img-modal-drive href="#" target="_blank" rel="noopener noreferrer" style="display:none;">' + PLAYER_ICONS.external + '<span>Mở Drive</span></a>' +
            '</div>' +
          '</div>' +
          '<div class="ss-image-lightbox-stage">' +
            '<img class="ss-image-lightbox-pic" data-img-modal-pic alt="Ảnh bài tập về nhà học sinh">' +
          '</div>' +
          '<div class="modal-footer" style="margin-top:14px;">' +
            '<button type="button" class="btn btn-primary btn-sm" data-img-modal-grade style="display:none;">Chấm &amp; Chữa BVN bạn này</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-img-modal-close>Đóng</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);
      modal.addEventListener('click', function (ev) {
        if (ev.target === modal || ev.target.closest('[data-img-modal-close]')) {
          closeImageModal();
          return;
        }
        if (ev.target.closest('[data-img-modal-prev]')) {
          imageModalState.index = (imageModalState.index - 1 + imageModalState.urls.length) % imageModalState.urls.length;
          imageModalState.zoom = 1;
          imageModalState.rotation = 0;
          syncImageModalView();
          return;
        }
        if (ev.target.closest('[data-img-modal-next]')) {
          imageModalState.index = (imageModalState.index + 1) % imageModalState.urls.length;
          imageModalState.zoom = 1;
          imageModalState.rotation = 0;
          syncImageModalView();
          return;
        }
        if (ev.target.closest('[data-img-modal-zoom]')) {
          imageModalState.zoom = imageModalState.zoom > 1 ? 1 : 1.8;
          syncImageModalView();
          return;
        }
        if (ev.target.closest('[data-img-modal-rotate]')) {
          imageModalState.rotation = (imageModalState.rotation + 90) % 360;
          syncImageModalView();
        }
      });
      document.addEventListener('keydown', function (ev) {
        if (!activeImageModalEl || !activeImageModalEl.classList.contains('is-open')) return;
        if (ev.key === 'Escape') {
          closeImageModal();
        } else if (ev.key === 'ArrowLeft' && imageModalState.urls.length > 1) {
          imageModalState.index = (imageModalState.index - 1 + imageModalState.urls.length) % imageModalState.urls.length;
          imageModalState.zoom = 1;
          imageModalState.rotation = 0;
          syncImageModalView();
        } else if (ev.key === 'ArrowRight' && imageModalState.urls.length > 1) {
          imageModalState.index = (imageModalState.index + 1) % imageModalState.urls.length;
          imageModalState.zoom = 1;
          imageModalState.rotation = 0;
          syncImageModalView();
        }
      });
    }
    if (!modal) return;
    activeImageModalEl = modal;
    imageModalState = {
      urls: urls,
      index: Math.max(0, Math.min(urls.length - 1, Number(opts && opts.index) || 0)),
      zoom: 1,
      rotation: 0,
      label: (opts && opts.label) || 'Ảnh bài làm BVN'
    };

    const headingEl = modal.querySelector('[data-img-modal-heading]');
    if (headingEl) headingEl.textContent = imageModalState.label;

    const gradeBtn = modal.querySelector('[data-img-modal-grade]');
    if (gradeBtn) {
      if (opts && typeof opts.onGrade === 'function') {
        gradeBtn.style.display = 'inline-flex';
        gradeBtn.onclick = function () {
          closeImageModal();
          opts.onGrade();
        };
      } else {
        gradeBtn.style.display = 'none';
        gradeBtn.onclick = null;
      }
    }

    syncImageModalView();
    modal.classList.add('is-open');
  }

  // Bộ lưu trữ lịch sử bản thu trong IndexedDB (dùng chung cho Voice Feedback & Bản thu bài nghe)
  function createIndexedDbTakeStore(dbName, storeName, maxItems, normalizeEntryFn) {
    let memList = [];
    let loaded = false;
    let dbPromise = null;

    function openDb() {
      if (dbPromise) return dbPromise;
      if (typeof indexedDB === 'undefined') return Promise.resolve(null);
      dbPromise = new Promise(function (resolve) {
        try {
          const req = indexedDB.open(dbName, 1);
          req.onupgradeneeded = function (ev) {
            const db = ev.target.result;
            if (!db.objectStoreNames.contains(storeName)) {
              const store = db.createObjectStore(storeName, { keyPath: 'id' });
              store.createIndex('createdAt', 'createdAt', { unique: false });
            }
          };
          req.onsuccess = function (ev) { resolve(ev.target.result); };
          req.onerror = function () { resolve(null); };
          req.onblocked = function () { resolve(null); };
        } catch (e) {
          resolve(null);
        }
      });
      return dbPromise;
    }

    async function loadAll() {
      if (loaded) return memList.slice();
      const db = await openDb();
      if (!db) {
        loaded = true;
        return memList.slice();
      }
      return await new Promise(function (resolve) {
        try {
          const tx = db.transaction(storeName, 'readonly');
          const req = tx.objectStore(storeName).getAll();
          req.onsuccess = function () {
            const items = Array.isArray(req.result) ? req.result : [];
            items.sort(function (a, b) { return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0); });
            const isProtected = function (it) {
              return it && (it.status === 'pending_upload' || it.status === 'backup_only');
            };
            const hardCap = Math.max(maxItems, 150);
            const kept = [];
            for (let i = 0; i < items.length && kept.length < hardCap; i++) {
              if (kept.length < maxItems || isProtected(items[i])) {
                kept.push(items[i]);
              }
            }
            memList = kept;
            loaded = true;
            resolve(memList.slice());
          };
          req.onerror = function () {
            loaded = true;
            resolve(memList.slice());
          };
        } catch (e) {
          loaded = true;
          resolve(memList.slice());
        }
      });
    }

    async function persistItem(item) {
      const db = await openDb();
      if (!db || !item) return;
      await new Promise(function (resolve) {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).put(item);
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
        } catch (e) {
          resolve();
        }
      });
    }

    async function deleteIdsFromDb(ids) {
      const db = await openDb();
      if (!db || !ids || !ids.length) return;
      await new Promise(function (resolve) {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          ids.forEach(function (id) { store.delete(id); });
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
        } catch (e) {
          resolve();
        }
      });
    }

    async function addTake(rawEntry) {
      if (!rawEntry || !rawEntry.dataUrl) return null;
      await loadAll();
      const nowMs = Date.now();
      const d = new Date(nowMs);
      const pad2 = function (n) { return String(n).padStart(2, '0'); };
      const createdLabel = pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ' · ' + pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1);
      const entry = normalizeEntryFn(rawEntry, nowMs, createdLabel);
      memList = [entry].concat(memList.filter(function (x) { return x && x.id !== entry.id; }));
      let removed = [];
      if (memList.length > maxItems) {
        const isProtectedStatus = function (st) {
          return st === 'pending_upload' || st === 'backup_only';
        };
        const kept = [];
        const evictableIds = [];
        for (let i = 0; i < memList.length; i++) {
          const item = memList[i];
          if (kept.length < maxItems || isProtectedStatus(item.status)) {
            kept.push(item);
          } else {
            evictableIds.push(item.id);
          }
        }
        // Only trim oldest evictable entries first; hard cap only above 150 items
        const hardCap = Math.max(maxItems, 150);
        if (kept.length > hardCap) {
          removed = kept.slice(hardCap);
          memList = kept.slice(0, hardCap);
        } else {
          removed = memList.filter(function (x) { return evictableIds.indexOf(x.id) >= 0; });
          memList = kept;
        }
      }
      await persistItem(entry);
      if (removed.length) {
        await deleteIdsFromDb(removed.map(function (r) { return r.id; }));
      }
      return entry;
    }

    async function markStatus(id, nextStatus, extraFields) {
      if (!id || !nextStatus) return null;
      await loadAll();
      const found = memList.find(function (x) { return x.id === id; });
      if (!found) return null;
      found.status = String(nextStatus);
      if (extraFields && typeof extraFields === 'object') {
        Object.assign(found, extraFields);
      }
      await persistItem(found);
      return found;
    }

    async function removeTake(id) {
      if (!id) return;
      await loadAll();
      memList = memList.filter(function (x) { return x.id !== id; });
      await deleteIdsFromDb([id]);
    }

    async function clearAll() {
      await loadAll();
      const allIds = memList.map(function (x) { return x.id; });
      memList = [];
      await deleteIdsFromDb(allIds);
    }

    function listCached() {
      return memList.slice();
    }

    function getById(id) {
      if (!id) return null;
      return memList.find(function (x) { return x && x.id === id; }) || null;
    }

    return {
      loadAll: loadAll,
      listCached: listCached,
      getById: getById,
      addTake: addTake,
      markStatus: markStatus,
      removeTake: removeTake,
      clearAll: clearAll
    };
  }

  const teacherVoiceHistoryStore = createIndexedDbTakeStore(
    'studysnap_teacher_voice_history_v1',
    'takes',
    25,
    function (rawEntry, nowMs, createdLabel) {
      return {
        id: String(rawEntry.id || ('VH_' + nowMs + '_' + Math.random().toString(36).slice(2, 6).toUpperCase())),
        createdAt: nowMs,
        createdLabel: createdLabel,
        duration: String(rawEntry.duration || '00:01'),
        mimeType: String(rawEntry.mimeType || 'audio/wav'),
        sizeKB: Number(rawEntry.sizeKB || 0) || 0,
        studentId: String(rawEntry.studentId || ''),
        studentName: String(rawEntry.studentName || ''),
        assignmentId: String(rawEntry.assignmentId || ''),
        assignmentTitle: String(rawEntry.assignmentTitle || ''),
        submissionId: String(rawEntry.submissionId || ''),
        status: String(rawEntry.status || 'draft'),
        dataUrl: String(rawEntry.dataUrl)
      };
    }
  );

  const practiceAudioBackupStore = createIndexedDbTakeStore(
    'studysnap_practice_audio_backup_v1',
    'clips',
    80,
    function (rawEntry, nowMs, createdLabel) {
      return {
        id: String(rawEntry.id || ('PA_' + nowMs + '_' + Math.random().toString(36).slice(2, 6).toUpperCase())),
        createdAt: nowMs,
        createdLabel: createdLabel,
        duration: String(rawEntry.duration || '00:30'),
        mimeType: String(rawEntry.mimeType || 'audio/wav'),
        sizeKB: Number(rawEntry.sizeKB || 0) || 0,
        exerciseId: String(rawEntry.exerciseId || ''),
        exerciseTitle: String(rawEntry.exerciseTitle || ''),
        targetKey: String(rawEntry.targetKey || ''),
        label: String(rawEntry.label || ''),
        remoteUrl: String(rawEntry.remoteUrl || ''),
        status: String(rawEntry.status || 'pending_upload'),
        dataUrl: String(rawEntry.dataUrl)
      };
    }
  );

  if (typeof window !== 'undefined') {
    window.StudySnapVoiceHistory = teacherVoiceHistoryStore;
    window.StudySnapPracticeAudioBackup = practiceAudioBackupStore;
  }

  return {
    startRecording: startRecording,
    stopRecording: stopRecording,
    isRecordingOrProcessing: isRecordingOrProcessing,
    readUploadedMediaFile: readUploadedMediaFile,
    readUploadedImageFiles: readUploadedImageFiles,
    optimizeImageFile: optimizeImageFile,
    speakText: speakText,
    stopSpeaking: stopSpeaking,
    normalizeSpeechText: normalizeSpeechText,
    playMediaOrDemo: playMediaOrDemo,
    renderVoicePlayer: renderVoicePlayer,
    renderVideoPlayer: renderVideoPlayer,
    renderImageViewer: renderImageViewer,
    hydrateVideoPlayers: hydrateVideoPlayers,
    hydrateImageViewers: hydrateImageViewers,
    openVideoModal: openVideoModal,
    closeVideoModal: closeVideoModal,
    openImageModal: openImageModal,
    closeImageModal: closeImageModal,
    isVideoSubmission: isVideoSubmission,
    isImageSubmission: isImageSubmission,
    parseImageSubmissionUrls: parseImageSubmissionUrls,
    cacheDriveMediaFromDataUrl: cacheDriveMediaFromDataUrl,
    extractDriveFileId: extractDriveFileId,
    cleanAndTrimMonoSamples: cleanAndTrimMonoSamples,
    encodeMonoWavBytes: encodeMonoWavBytes,
    voiceHistory: teacherVoiceHistoryStore,
    practiceAudioBackup: practiceAudioBackupStore,
    pauseAll: function () {
      stopSpeaking();
      pauseAllExcept(null, null);
    }
  };
})();
