import * as THREE from 'three';
import { END } from '../content.js';

/**
 * Scene 4 — concise transition bridge from the 3D UV lithography scene
 * directly into the NBL lab landing section (#lab).
 */
export function createEndLinks(root) {
  const wrap = document.createElement('div');
  wrap.className = 'endlinks';
  wrap.innerHTML = `
    <p class="endlinks__kicker">NEUROMORPHIC BIOELECTRONICS LAB · NIT CALICUT</p>
    <h2 class="endlinks__heading">From Silicon &amp; Light to Living Signals</h2>
    <p class="endlinks__lead">Keep scrolling to enter the lab — or jump straight to a section:</p>
    <nav class="endlinks__pills" aria-label="Quick links">
      ${END.links
        .filter((l) => l.href !== '#lab')
        .map(
          (l) => `<a class="endlinks__pill" href="${l.href}">${l.label}</a>`
        )
        .join('')}
    </nav>
    <a class="endlinks__enter" href="#lab">Scroll to enter NBL ↓</a>
  `;
  root.appendChild(wrap);

  const pills = Array.from(wrap.querySelectorAll('.endlinks__pill'));
  const enter = wrap.querySelector('.endlinks__enter');

  return {
    element: wrap,

    /**
     * @param {number} p global scroll progress
     */
    update(p) {
      const inView = p > 0.72 && p < 0.955;
      if (!inView) {
        wrap.style.opacity = '0';
        wrap.style.visibility = 'hidden';
        wrap.style.pointerEvents = 'none';
        return;
      }

      const fadeIn = THREE.MathUtils.smoothstep(p, 0.725, 0.775);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.875, 0.95);
      const alpha = fadeIn * fadeOut;
      wrap.style.opacity = String(alpha);
      wrap.style.visibility = alpha > 0.01 ? 'visible' : 'hidden';

      const interactive = alpha > 0.25 ? 'auto' : 'none';
      const pillBar = wrap.querySelector('.endlinks__pills');
      if (pillBar) pillBar.style.pointerEvents = interactive;
      if (enter) enter.style.pointerEvents = interactive;

      const t = THREE.MathUtils.clamp((p - 0.73) / 0.12, 0, 1);
      pills.forEach((el, i) => {
        const u = THREE.MathUtils.clamp((t - i * 0.06) / 0.55, 0, 1);
        const e = u * u * (3 - 2 * u);
        el.style.opacity = String(e);
        el.style.transform = `translate3d(0, ${(1 - e) * 18}px, 0)`;
      });
    },
  };
}
