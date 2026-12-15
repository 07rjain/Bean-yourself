import React, { useEffect, useRef, useState } from 'react';
import { choiceInput, numberInput, useWorkspaceWebMcp } from './webmcp.js';

// Propagate from the unpainted boundary into the mask, one ring at a time.
export function fillMask(image, mask) {
  const { width: w, height: h, data } = image;
  const n = w * h,
    state = new Uint8Array(n),
    queue = new Uint32Array(n);
  let tail = 0;
  for (let i = 0; i < n; i++) state[i] = mask[i * 4 + 3] ? 1 : 0;
  function neighbors(i, visit) {
    if (i % w) visit(i - 1);
    if ((i + 1) % w) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < n - w) visit(i + w);
  }
  function enqueue(i) {
    if (state[i] === 1) {
      state[i] = 2;
      queue[tail++] = i;
    }
  }
  for (let i = 0; i < n; i++)
    if (state[i] === 1)
      neighbors(i, (j) => {
        if (!state[j]) enqueue(i);
      });
  if (!tail) throw new Error('Paint over the object and leave some surrounding pixels uncovered.');
  let head = 0;
  while (head < tail) {
    const start = head,
      end = tail;
    for (; head < end; head++) {
      const i = queue[head],
        sum = [0, 0, 0, 0];
      let count = 0;
      neighbors(i, (j) => {
        if (state[j]) enqueue(j);
        else {
          for (let c = 0; c < 4; c++) sum[c] += data[4 * j + c];
          count++;
        }
      });
      for (let c = 0; c < 4; c++) data[4 * i + c] = sum[c] / count;
    }
    for (let k = start; k < end; k++) state[queue[k]] = 0;
  }
}

export function ObjectRemover({ tool, incoming, remember }) {
  const photo = useRef(),
    mask = useRef(),
    stroke = useRef(),
    original = useRef(),
    version = useRef(0);
  const [size, setSize] = useState(40),
    [ready, setReady] = useState(false),
    [painted, setPainted] = useState(false);
  const [message, setMessage] = useState('Choose a local photo to begin.');
  function clear() {
    const canvas = mask.current;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    stroke.current = null;
    setPainted(false);
    setMessage('Brush over a small object, then select Fill selection.');
  }
  async function load(file) {
    const id = ++version.current;
    setReady(false);
    try {
      const bitmap = await createImageBitmap(file);
      try {
        if (version.current !== id || !photo.current) return;
        if (bitmap.width * bitmap.height > 16000000 || Math.max(bitmap.width, bitmap.height) > 8192)
          throw new Error();
        for (const canvas of [photo.current, mask.current]) {
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
        }
        const ctx = photo.current.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(bitmap, 0, 0);
        original.current = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
        clear();
        setReady(true);
      } finally {
        bitmap.close();
      }
    } catch {
      if (id === version.current)
        setMessage('Choose a raster image up to 16 megapixels and 8192 pixels per side.');
    }
  }
  useEffect(() => {
    if (incoming.length) void load(incoming[0]);
  }, [incoming]);
  function draw(event) {
    const canvas = mask.current,
      rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * canvas.width) / rect.width,
      y = ((event.clientY - rect.top) * canvas.height) / rect.height;
    if (event.type === 'pointerdown') {
      canvas.setPointerCapture(event.pointerId);
      stroke.current = { x, y, id: event.pointerId };
    }
    if (stroke.current?.id !== event.pointerId) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#ff406f';
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(stroke.current.x, stroke.current.y);
    ctx.lineTo(x + 0.001, y);
    ctx.stroke();
    stroke.current = { x, y, id: event.pointerId };
    setPainted(true);
  }
  function run({ brush = size, action = 'Prepare' } = {}) {
    setSize(brush);
    if (!ready || !painted) {
      const message = ready
        ? 'Brush over an object in the workspace.'
        : 'Choose a photo and brush over an object.';
      setMessage(message);
      return { status: 'needs_input', message };
    }
    if (action === 'Prepare') return { status: 'ok', message: 'Selection ready in the workspace.' };
    const canvas = photo.current,
      ctx = canvas.getContext('2d');
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    fillMask(image, mask.current.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data);
    ctx.putImageData(image, 0, 0);
    clear();
    setMessage('Selection filled. Save the PNG or brush another area.');
    return { status: 'ok', downloads: 1, message: 'Updated image available in the workspace.' };
  }
  useWorkspaceWebMcp(
    tool,
    {
      brush: numberInput('Brush diameter in image pixels', 1, 500),
      action: choiceInput('Prepare the brush or fill the user-painted selection', ['Prepare', 'Fill']),
    },
    {},
    run,
  );
  function save() {
    photo.current.toBlob((blob) => {
      if (!blob) return setMessage('PNG export failed.');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'cleaned.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });
  }
  return (
    <section className="shell tool-workspace">
      <h1>{tool.name}</h1>
      <p className="muted">{tool.description} Works best on plain backgrounds.</p>
      <div className="panel stack">
        <label className="field">
          Local photo
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                remember([file]);
                void load(file);
              }
              e.target.value = '';
            }}
          />
        </label>
        <label className="field">
          Brush · {size} px
          <input type="range" min="1" max="500" value={size} onChange={(e) => setSize(+e.target.value)} />
        </label>
        <div className="form-actions">
          <button
            className="btn accent"
            disabled={!painted || !ready}
            onClick={() => {
              try {
                run({ action: 'Fill' });
              } catch (e) {
                setMessage(e.message);
              }
            }}
          >
            Fill selection
          </button>
          <button className="btn" disabled={!ready} onClick={clear}>
            Clear mask
          </button>
          <button
            className="btn"
            disabled={!ready}
            onClick={() => {
              photo.current.getContext('2d').putImageData(original.current, 0, 0);
              clear();
            }}
          >
            Restore original
          </button>
          <button className="btn" disabled={!ready || painted} onClick={save}>
            Save PNG
          </button>
        </div>
        <p role="status">{message}</p>
        <div
          hidden={!ready}
          style={{ position: 'relative', width: 'fit-content', maxWidth: '100%', marginInline: 'auto' }}
        >
          <canvas ref={photo} style={{ display: 'block', maxWidth: '100%', maxHeight: '65vh' }} />
          <canvas
            ref={mask}
            aria-label="Brush selection"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              opacity: 0.6,
              touchAction: 'none',
              cursor: 'crosshair',
            }}
            onPointerDown={draw}
            onPointerMove={draw}
            onLostPointerCapture={() => {
              stroke.current = null;
            }}
          />
        </div>
      </div>
    </section>
  );
}
