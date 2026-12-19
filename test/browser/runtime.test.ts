import { afterEach, describe, expect, it } from 'vitest';
import { type RuntimeHandle, startRuntime } from '../../src/runtime.js';

const hosts: HTMLElement[] = [];
const handles: RuntimeHandle[] = [];

function mount() {
  const host = document.createElement('div');
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  hosts.push(host);
  return root;
}

afterEach(() => {
  while (handles.length) handles.pop()?.destroy();
  while (hosts.length) hosts.pop()?.remove();
});

describe('safe browser runtime', () => {
  it('styles initial DOM synchronously via adoptedStyleSheets', () => {
    const root = mount();
    const el = document.createElement('div');
    el.className = 'flex p-4';
    root.append(el);

    const rt = startRuntime({ root, observe: false });
    handles.push(rt);

    expect(root.adoptedStyleSheets).toContain(rt.sheet);
    const style = getComputedStyle(el);
    expect(style.display).toBe('flex');
    expect(style.paddingTop).toBe('16px');
  });

  it('observes added elements and class attribute mutations in real time', async () => {
    const root = mount();
    const rt = startRuntime({ root });
    handles.push(rt);

    const el = document.createElement('div');
    el.className = 'm-2';
    root.append(el);

    await Promise.resolve();
    await new Promise((r) => setTimeout(r, 20));
    expect(getComputedStyle(el).marginTop).toBe('8px');

    el.className = 'm-4';
    await new Promise((r) => setTimeout(r, 20));
    expect(getComputedStyle(el).marginTop).toBe('16px');
  });

  it('blocks untrusted url() by default and permits allow-listed URLs', () => {
    const root = mount();
    const el = document.createElement('div');
    el.className = 'bg-[url(https://evil.example/track.png)] p-2';
    root.append(el);

    const blocked = startRuntime({ root, observe: false });
    handles.push(blocked);
    expect(blocked.classes.has('bg-[url(https://evil.example/track.png)]')).toBe(false);
    expect(getComputedStyle(el).paddingTop).toBe('8px');

    const root2 = mount();
    const el2 = document.createElement('div');
    el2.className = 'bg-[url(https://cdn.example/bg.png)]';
    root2.append(el2);

    const allowed = startRuntime({
      root: root2,
      observe: false,
      allowedUrls: ['https://cdn.example/'],
    });
    handles.push(allowed);
    expect(allowed.classes.has('bg-[url(https://cdn.example/bg.png)]')).toBe(true);
  });

  it('enforces maxClasses, maxClassLength, initialClasses warm-up, and destroy()', () => {
    const root = mount();
    const rt = startRuntime({
      root,
      observe: false,
      maxClasses: 2,
      maxClassLength: 10,
      initialClasses: ['p-2'],
    });
    handles.push(rt);

    rt.update(['p-2', 'a'.repeat(20), 'm-2', 'm-4', 'm-8']);
    expect(rt.classes.has('p-2')).toBe(false);
    expect(rt.classes.has('m-2')).toBe(true);
    expect(rt.classes.has('m-4')).toBe(true);
    expect(rt.classes.has('m-8')).toBe(false);

    rt.destroy();
    expect(root.adoptedStyleSheets).not.toContain(rt.sheet);
    // Double destroy is a safe no-op.
    rt.destroy();
  });
});
