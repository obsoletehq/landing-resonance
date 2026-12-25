import {useEffect, type RefObject} from 'react';
import {clamp, smoothstep} from '@/src/lib/dither';

/** Must match the media query that pins the scene in hero.css. */
const PINNED =
  '(min-width: 960px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)';

/** The app window of the screenshot, and where My Wave sits in it (logical pixels). */
const APP = {width: 1440, height: 789, radius: 17};
const APP_ORB = {x: 1020, y: 48, width: 390};
const APP_TITLE = {x: 92, y: 72, size: 80};
const PAGE_RADIUS = 20;
/** The share of the pinned scroll the zoom takes; the window rests for the remainder. */
const ZOOM_SHARE = 0.82;
/** How far the finished window leans to the pointer, in degrees. */
const LEAN = 1.8;
/** How much of the page's height the edge between the poster and the app fades over, in %. */
const WIPE_SOFTNESS = 42;

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export interface HeroParts {
  stage: RefObject<HTMLElement | null>;
  scene: RefObject<HTMLElement | null>;
  window: RefObject<HTMLElement | null>;
  page: RefObject<HTMLElement | null>;
  title: RefObject<HTMLElement | null>;
  foot: RefObject<HTMLElement | null>;
  orb: RefObject<HTMLElement | null>;
  halo: RefObject<HTMLElement | null>;
}

/**
 * Scrolling pulls the camera back: the poster shrinks into the home page of the real app. The orb
 * and the title travel to the exact places My Wave has in the screenshot, where the title gives
 * way to the app's own and the orb simply stays, alive.
 */
export function useHeroZoom(parts: HeroParts) {
  useEffect(() => {
    const elements = Object.fromEntries(
      Object.entries(parts).map(([name, ref]) => [name, (ref as RefObject<HTMLElement>).current]),
    ) as Record<keyof HeroParts, HTMLElement>;
    if (Object.values(elements).some((element) => !element)) return;
    const {stage, scene, page, title, foot, orb, halo} = elements;
    const appWindow = elements.window;
    const query = window.matchMedia(PINNED);

    let box = {bar: 0, width: 0, viewport: 0, page: 0, scale: 1, rest: 0};
    let titleAt = {x: 0, y: 0, size: 1};
    let orbAt = {x: 0, y: 0, width: 1};
    let zoom = 0;
    const lean = {x: 0, y: 0, toX: 0, toY: 0};
    let request = 0;
    let last = 0;

    const measure = () => {
      const viewport = window.innerHeight;
      const width = scene.offsetWidth;
      const bar = scene.offsetTop;
      const final = Math.min(
        1240,
        width - 128,
        ((viewport - 120) * APP.width) / APP.height,
      );
      page.style.height = '';
      box = {
        bar,
        width,
        viewport,
        page: page.offsetHeight,
        scale: final / width,
        rest: (viewport - (final * APP.height) / APP.width) / 2,
      };
      const name = title.lastElementChild as HTMLElement;
      titleAt = {
        x: title.offsetLeft,
        y: title.offsetTop,
        size: Number.parseFloat(getComputedStyle(name).fontSize),
      };
      orbAt = {x: orb.offsetLeft, y: orb.offsetTop, width: orb.offsetWidth};
    };

    const apply = (z: number) => {
      const unit = box.width / APP.width;
      const camera = ease(z);
      const scale = lerp(1, box.scale, camera);
      const top = lerp(box.bar, box.rest, camera) - box.bar;
      const tilt = LEAN * smoothstep(0.75, 1, z);
      scene.style.transform = `perspective(1800px) translate3d(0, ${top}px, 0) scale(${scale}) rotateX(${-lean.y * tilt}deg) rotateY(${lean.x * tilt}deg)`;

      const move = ease(clamp(z / 0.52));
      const orbScale = lerp(1, (APP_ORB.width * unit) / orbAt.width, move);
      orb.style.transform = `translate3d(${(APP_ORB.x * unit - orbAt.x) * move}px, ${(APP_ORB.y * unit - orbAt.y) * move}px, 0) scale(${orbScale})`;

      const titleScale = lerp(1, (APP_TITLE.size * unit) / titleAt.size, move);
      title.style.transform = `translate3d(${(APP_TITLE.x * unit - titleAt.x) * move}px, ${(APP_TITLE.y * unit - titleAt.y) * move}px, 0) scale(${titleScale})`;
      title.style.opacity = String(1 - smoothstep(0.47, 0.57, z));

      const gone = smoothstep(0, 0.16, z);
      foot.style.opacity = String(1 - gone);
      foot.style.transform = `translate3d(0, ${-60 * gone}px, 0)`;
      foot.style.visibility = gone >= 1 ? 'hidden' : '';

      // the page takes the shape of the window behind it, then uncovers it from below
      const windowHeight = APP.height * unit;
      page.style.height = `${lerp(box.page, windowHeight, smoothstep(0, 0.16, z))}px`;
      page.style.borderRadius = `${lerp(PAGE_RADIUS, APP.radius * unit, z)}px`;
      const wipe = lerp(-WIPE_SOFTNESS, 100, smoothstep(0.16, 0.74, z));
      page.style.maskImage = `linear-gradient(to top, transparent ${wipe}%, #000 ${wipe + WIPE_SOFTNESS}%)`;
      page.style.visibility = wipe >= 100 ? 'hidden' : '';
      appWindow.style.opacity = String(smoothstep(0.1, 0.17, z));
      halo.style.opacity = String(smoothstep(0.45, 1, z));
    };

    const target = () => {
      const length = stage.offsetHeight - box.viewport;
      return length > 0 ? clamp(-stage.getBoundingClientRect().top / (length * ZOOM_SHARE)) : 0;
    };

    const run = (now: number) => {
      request = 0;
      if (!query.matches) return;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016;
      last = now;
      const to = target();
      zoom = Math.abs(to - zoom) < 0.0004 ? to : zoom + (to - zoom) * (1 - Math.exp(-dt * 13));
      const follow = 1 - Math.exp(-dt * 6);
      lean.x += (lean.toX - lean.x) * follow;
      lean.y += (lean.toY - lean.y) * follow;
      const leaning = zoom > 0.75 && Math.abs(lean.toX - lean.x) + Math.abs(lean.toY - lean.y) > 0.002;
      apply(zoom);
      if (zoom !== to || leaning) request = requestAnimationFrame(run);
      else last = 0;
    };
    const wake = () => {
      if (!request) request = requestAnimationFrame(run);
    };

    const point = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      lean.toX = (event.clientX / window.innerWidth) * 2 - 1;
      lean.toY = (event.clientY / window.innerHeight) * 2 - 1;
      if (zoom > 0.75) wake();
    };

    const reset = () => {
      cancelAnimationFrame(request);
      request = 0;
      [scene, page, title, foot, orb, halo, appWindow].forEach((element) => {
        element.style.cssText = '';
      });
      if (!query.matches) return;
      measure();
      zoom = target();
      apply(zoom);
    };

    reset();
    // the title is measured again once its font has arrived
    document.fonts.ready.then(reset);
    stage.addEventListener('pointermove', point);
    window.addEventListener('scroll', wake, {passive: true});
    window.addEventListener('resize', reset);
    query.addEventListener('change', reset);
    return () => {
      cancelAnimationFrame(request);
      stage.removeEventListener('pointermove', point);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', reset);
      query.removeEventListener('change', reset);
    };
  }, []);
}
