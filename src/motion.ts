import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

document.addEventListener('astro:page-load', () => {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: reduce)', () => {
    const logo = document.querySelector<HTMLButtonElement>('.hero-logo');
    if (logo) logo.disabled = true;
  });
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const scroll = new Lenis({ autoRaf: true, lerp: .115, syncTouch: false });
    const controller = new AbortController();
    const logo = document.querySelector<HTMLButtonElement>('.hero-logo');
    if (logo) {
      logo.disabled = false;
      const image = logo.querySelector('img')!;
      const tiltX = gsap.quickTo(image, 'rotationX', { duration: .55, ease: 'power3.out' });
      const tiltY = gsap.quickTo(image, 'rotationY', { duration: .55, ease: 'power3.out' });
      const { signal } = controller;
      logo.addEventListener('pointermove', event => {
        const rect = logo.getBoundingClientRect();
        tiltX((.5 - (event.clientY - rect.top) / rect.height) * 42);
        tiltY(((event.clientX - rect.left) / rect.width - .5) * 42);
      }, { signal });
      logo.addEventListener('pointerleave', () => { tiltX(0); tiltY(0); }, { signal });
      logo.addEventListener('click', () => {
        gsap.to(image, { rotation: '+=360', duration: 1.4, ease: 'power3.inOut', overwrite: 'auto' });
      }, { signal });
      gsap.to(logo, {
        rotation: 32, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('.intro', {
        yPercent: -22, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    }
    const statement = document.querySelector('.statement');
    if (statement) {
      gsap.from(statement.querySelectorAll('span'), {
        opacity: .48, y: 8, duration: 1, stagger: .32, ease: 'sine.inOut',
        scrollTrigger: {
          trigger: statement, start: 'top 90%', end: 'top 48%', scrub: .25,
        },
      });
    }
    const headings = 'main h2:not(.statement), .pageTitle h1, .domain strong, .event h3';
    document.querySelectorAll(headings).forEach(heading => {
      gsap.from(heading, {
        opacity: .65, y: 10, duration: .6, ease: 'power2.out',
        scrollTrigger: { trigger: heading, start: 'top 92%', once: true },
      });
    });
    return () => {
      scroll.destroy();
      controller.abort();
      if (logo) gsap.killTweensOf(logo.querySelector('img'));
    };
  });
  document.addEventListener('astro:before-swap', () => media.revert(), { once: true });
});
