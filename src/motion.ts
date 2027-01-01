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
      const image = logo.querySelector('.screen-logo')!;
      const machine = logo.querySelector('.machine')!;
      const sparks = logo.querySelectorAll('.spark');
      const keys = logo.querySelectorAll('.key');
      const { signal } = controller;
      const hero = logo.closest<HTMLElement>('.hero')!;
      const drift = gsap.quickTo(machine, 'rotation', {
        duration: .65, ease: 'power3.out', transformOrigin: '50% 90%',
      });
      const slide = gsap.quickTo('.satellites', 'x', { duration: .8 });
      hero.addEventListener('pointermove', (event: PointerEvent) => {
        const offset = event.clientX / innerWidth - .5;
        drift(offset * 8);
        slide(-offset * 34);
      }, { signal });
      hero.addEventListener('pointerleave', () => { drift(0); slide(0); }, { signal });

      gsap.timeline()
        .from(machine, { x: 55, rotation: 10, opacity: 0, duration: .85,
          transformOrigin: '50% 90%', ease: 'back.out(1.4)' })
        .from(image, { scaleY: .01, transformOrigin: 'center', duration: .35 }, '-=.42');
      const idle = gsap.timeline({ repeat: -1 });
      idle.to(sparks, { scale: .24, rotation: 90, transformOrigin: 'center', duration: 1.25,
        stagger: .32, ease: 'sine.inOut', yoyo: true, repeat: 1 })
        .to('.code', { rotation: -24, transformOrigin: 'center', duration: 2.05,
          ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);
      const typing = gsap.timeline({ repeat: -1, repeatDelay: 2 });
      [14, 19, 30, 4, 33, 41].forEach((index, i) => {
        typing.to(keys[index], { y: 3, fill: '#777', duration: .085, repeat: 1, yoyo: true }, i * .16);
      });
      typing.to('.light', { fill: '#fff', duration: .1, repeat: 5, yoyo: true }, 0);
      const spin = gsap.timeline({ paused: true })
        .to(image, { rotation: 360, transformOrigin: 'center', duration: 1.1, ease: 'power3.inOut' })
        .to('.rays', { scale: 1.65, transformOrigin: 'right bottom', duration: .28,
          yoyo: true, repeat: 1 }, .25)
        .to(keys, { y: 3, fill: '#222', duration: .12, repeat: 1, yoyo: true,
          stagger: .014 }, 0);
      logo.addEventListener('click', () => {
        typing.pause(0);
        spin.restart().eventCallback('onComplete', () => typing.restart());
      }, { signal });
      const visibility = new IntersectionObserver(([entry]) => {
        idle.paused(!entry.isIntersecting);
        typing.paused(!entry.isIntersecting || spin.isActive());
      });
      visibility.observe(hero);
      signal.addEventListener('abort', () => visibility.disconnect());
      gsap.to('.satellites', {
        y: -95, ease: 'none',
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

    };
  });
  document.addEventListener('astro:before-swap', () => media.revert(), { once: true });
});
