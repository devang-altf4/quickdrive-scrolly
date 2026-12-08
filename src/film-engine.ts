export type Orientation = 'landscape' | 'portrait';
export type Sequence = { count: number; w: number; h: number; chapterStarts: number[] };
export type Manifest = Record<Orientation, Sequence> & { poster: string };

function isSequence(value: Sequence | undefined) {
  return value && Number.isInteger(value.count) && value.count >= 5 && value.w > 0 && value.h > 0 &&
    Array.isArray(value.chapterStarts) && value.chapterStarts.length === 5 &&
    value.chapterStarts.every((index, chapter, starts) =>
      Number.isInteger(index) && index < value.count && (chapter === 0 ? index === 0 : index > starts[chapter - 1]));
}

export async function loadManifest(signal: AbortSignal): Promise<Manifest> {
  const response = await fetch('/film/manifest.json', { signal });
  if (!response.ok) throw new Error('Film manifest unavailable');
  const manifest = await response.json() as Manifest;
  if (!isSequence(manifest.landscape) || !isSequence(manifest.portrait) ||
    typeof manifest.poster !== 'string' || !manifest.poster.startsWith('/film/')) {
    throw new Error('Invalid film manifest');
  }
  return manifest;
}

export function connectFilm(
  canvas: HTMLCanvasElement, orientation: Orientation, sequence: Sequence,
  onLoad: (percent: number) => void, onUnavailable: () => void,
) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) { onUnavailable(); return; }

  const { count, chapterStarts } = sequence;
  const last = count - 1;
  const controller = new AbortController();
  const sources = new Map<number, Blob>();
  const requests = new Map<number, Promise<Blob | undefined>>();
  const failed = new Set<number>();
  const downloaded = new Set<number>();
  const full = new Map<number, ImageBitmap>();
  const previews = new Map<number, ImageBitmap>();
  const decoding = new Map<number, Promise<void>>();
  const anchors = new Set([...chapterStarts, last]);
  const previewStep = Math.max(4, Math.ceil(count / 48));
  let sourceBytes = 0;
  let current = 0;
  let target = 0;
  let frame = 0;
  let idle = 0;
  let timer = 0;
  let backgroundIndex = 0;
  let priorityActive = false;
  let priorityIndex = -1;
  let active = true;
  let lastPaint = -1;
  let lastPosition = -1;
  let lastBitmap: ImageBitmap | undefined;
  let percent = -1;

  function wake() {
    if (!frame && !controller.signal.aborted && active) frame = requestAnimationFrame(tick);
  }

  function frameSource(index: number) {
    const stored = sources.get(index);
    if (stored) {
      sources.delete(index);
      sources.set(index, stored);
      return Promise.resolve(stored);
    }
    if (failed.has(index) || controller.signal.aborted) return Promise.resolve(undefined);
    const existing = requests.get(index);
    if (existing) return existing;

    const url = '/film/' + orientation + '/f_' + String(index + 1).padStart(4, '0') + '.webp';
    const pending = (async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('Frame unavailable');
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        sources.set(index, blob);
        sourceBytes += blob.size;
        const budget = 64 * 1024 * 1024;
        for (const [oldIndex, oldBlob] of sources) {
          if (sourceBytes <= budget) break;
          sources.delete(oldIndex);
          sourceBytes -= oldBlob.size;
        }
        downloaded.add(index);
        const next = Math.floor(downloaded.size / count * 100);
        if (next !== percent) { percent = next; onLoad(next); }
        return blob;
      } catch {
        if (!controller.signal.aborted) failed.add(index);
      }
    })().finally(() => requests.delete(index));
    requests.set(index, pending);
    return pending;
  }

  async function decode(index: number, preview = false) {
    const store = preview ? previews : full;
    if (store.has(index)) return;
    const key = preview ? count + index : index;
    const existing = decoding.get(key);
    if (existing) return existing;
    const pending = (async () => {
      const blob = await frameSource(index);
      if (!blob || controller.signal.aborted) return;
      let bitmap: ImageBitmap;
      try {
        bitmap = preview
          ? await createImageBitmap(blob, { resizeWidth: orientation === 'portrait' ? 216 : 384, resizeQuality: 'medium' })
          : await createImageBitmap(blob);
      } catch {
        failed.add(index);
        return;
      }
      if (controller.signal.aborted) { bitmap.close(); return; }
      store.set(index, bitmap);
      if (!preview && full.size > 22) {
        let farthest = index;
        let distance = -1;
        for (const candidate of full.keys()) {
          if (candidate === lastPaint) continue;
          const gap = Math.abs(candidate - current);
          if (gap > distance) { farthest = candidate; distance = gap; }
        }
        full.get(farthest)?.close();
        full.delete(farthest);
      }
      wake();
    })().finally(() => decoding.delete(key));
    decoding.set(key, pending);
    return pending;
  }

  const openingCount = Math.min(20, count);
  const background = [
    ...Array.from(anchors).filter(index => index >= openingCount),
    ...Array.from({ length: count - openingCount }, (_, index) => index + openingCount)
      .filter(index => !anchors.has(index)),
  ];

  function loadInIdle() {
    if (controller.signal.aborted || backgroundIndex >= background.length) return;
    const batch = async () => {
      idle = 0;
      timer = 0;
      const indices = background.slice(backgroundIndex, backgroundIndex + 6);
      backgroundIndex += indices.length;
      await Promise.all(indices.map(index =>
        anchors.has(index) || index % previewStep === 0 ? decode(index, true) : frameSource(index)));
      loadInIdle();
    };
    if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(() => void batch(), { timeout: 250 });
    else timer = window.setTimeout(() => void batch(), 50);
  }

  async function loadOpening() {
    for (let index = 0; index < openingCount; index += 5) {
      if (controller.signal.aborted) return;
      await Promise.all(Array.from({ length: Math.min(5, openingCount - index) }, (_, step) => decode(index + step)));
    }
    if (controller.signal.aborted) return;
    if (!full.size) { onUnavailable(); return; }
    await decode(0, true);
    loadInIdle();
  }

  async function prioritize(index: number) {
    if (priorityActive) return;
    priorityActive = true;
    priorityIndex = index;
    const direction = target < current ? -1 : 1;
    const next = [index, index + direction, index + direction * 2, index - direction, Math.round(target)]
      .filter((value, position, values) => value >= 0 && value <= last && values.indexOf(value) === position);
    await Promise.all(next.map(value => decode(value)));
    priorityActive = false;
    const latest = Math.round(current);
    if (latest !== index && !full.has(latest)) wake();
  }

  function paint(index: number, position: number) {
    let nearest = -1;
    let bitmap: ImageBitmap | undefined;
    let distance = Infinity;
    for (const store of [full, previews]) {
      for (const [candidate, image] of store) {
        const gap = Math.abs(index - candidate);
        if (gap < distance) { nearest = candidate; distance = gap; bitmap = image; }
      }
    }
    if (!bitmap || !ctx || (lastBitmap === bitmap && lastPosition === position)) return;
    const progress = position / last;
    const dive = Math.min(1, progress / 0.2);
    const pullout = Math.max(0, (progress - 0.73) / 0.27);
    const bend = Math.max(0, 1 - Math.abs(progress - 0.5) / 0.15);
    const roll = Math.sin(bend * Math.PI / 2) * 0.014;
    const zoom = 1 + dive * 0.06 - pullout * 0.06;
    const { width, height } = canvas;
    const scale = Math.max(width / bitmap.width, height / bitmap.height) * zoom;
    const pan = Math.sin(progress * Math.PI * 2) * dive * (1 - pullout) * width * 0.011;

    ctx.setTransform(1, 0, 0, 1, width / 2 + pan, height / 2);
    ctx.rotate(roll);
    ctx.drawImage(bitmap, -bitmap.width * scale / 2, -bitmap.height * scale / 2, bitmap.width * scale, bitmap.height * scale);
    lastBitmap = bitmap;
    lastPaint = nearest;
    lastPosition = position;
    canvas.dataset.frame = String(nearest);
  }

  let lastTick = 0;
  function tick(now: number) {
    frame = 0;
    const elapsed = lastTick ? Math.min(50, now - lastTick) : 16.7;
    lastTick = now;
    const difference = target - current;
    current += Math.abs(difference) < 0.08 ? difference : difference * (1 - Math.exp(-elapsed / 90));
    const index = Math.round(current);
    if (!full.has(index) || (target !== current && priorityIndex !== index)) void prioritize(index);
    paint(index, current);
    if (current !== target) wake();
    else lastTick = 0;
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1, sequence.w * 2 / bounds.width, sequence.h * 2 / bounds.height);
    canvas.width = Math.max(1, Math.round(bounds.width * dpr));
    canvas.height = Math.max(1, Math.round(bounds.height * dpr));
    lastPosition = -1;
    paint(Math.round(current), current);
    wake();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener('resize', resize);
  resize();
  void loadOpening();

  return {
    update(progress: number, visible: boolean) {
      target = progress * last;
      active = visible;
      wake();
    },
    destroy() {
      controller.abort();
      cancelAnimationFrame(frame);
      if (idle) window.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      for (const store of [full, previews]) for (const bitmap of store.values()) bitmap.close();
      delete canvas.dataset.frame;
    },
  };
}
