/**
 * Motion & Interaction module:
 * - Always enables accessible Integrations filtering and 3-step story selection.
 * - Dynamically imports GSAP + ScrollTrigger + Flip only when reduced-motion is off.
 */

const STORY_DATA = [
  {
    title: 'Connected account feed',
    tag: 'Step 01 of 03',
    desc: 'Live intraday balances ingested from 3 banking institutions and 2 settlement platforms with automatic duplicate suppression.',
    rows: [
      ['Operating Checking (USD)', '$1,850,000', false],
      ['Stripe Settlement Pending', '$412,600', false],
      ['Protected Payroll Buffer', '$950,000', true],
    ],
  },
  {
    title: 'Automated nightly sweep',
    tag: 'Step 02 of 03',
    desc: 'Surplus cash above your payroll buffer sweeps into short-duration Treasury money market funds before market close.',
    rows: [
      ['Daily Sweep Executed', '$1,312,600', true],
      ['Weighted Net Target APY', '4.85%', true],
      ['Estimated Monthly Interest', '$5,305', false],
    ],
  },
  {
    title: 'Live card policy sync',
    tag: 'Step 03 of 03',
    desc: 'Department cards inherit hard spend limits, vendor locks, and automatic GL coding pushed directly to your ERP.',
    rows: [
      ['Cloud Infrastructure Cards', '$42,000 / $50k', false],
      ['Blocked Unapproved Vendor', '$1,840 declined', false],
      ['ERP Journal Synced', 'NetSuite OK', true],
    ],
  },
];

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function initMotion({ root = document, onTrack = () => {} } = {}) {
  const storySection = root.querySelector('[data-kova-scroll-story]');
  const filterGroup = root.querySelector('[data-kova-filter-group]');

  let gsapApi = null;
  let flipPlugin = null;

  function renderStoryStep(index) {
    if (!storySection) return;
    const safeIdx = Math.max(0, Math.min(STORY_DATA.length - 1, Number(index) || 0));
    const entry = STORY_DATA[safeIdx];

    const steps = storySection.querySelectorAll('[data-story-step]');
    steps.forEach((step) => {
      const isCurrent = Number(step.getAttribute('data-story-step')) === safeIdx;
      step.classList.toggle('is-active', isCurrent);
    });

    const titleEl = storySection.querySelector('[data-story-display-title]');
    const tagEl = storySection.querySelector('[data-story-display-tag]');
    const descEl = storySection.querySelector('[data-story-display-desc]');
    const rowsEl = storySection.querySelector('[data-story-display-rows]');

    if (titleEl) titleEl.textContent = entry.title;
    if (tagEl) tagEl.textContent = entry.tag;
    if (descEl) descEl.textContent = entry.desc;
    if (rowsEl) {
      rowsEl.innerHTML = '';
      entry.rows.forEach(([label, value, isYield]) => {
        const row = document.createElement('div');
        row.className = 'story_ledger-row';
        const labelSpan = document.createElement('span');
        labelSpan.textContent = label;
        const valSpan = document.createElement('span');
        valSpan.className = `story_ledger-amount${isYield ? ' is-yield' : ''}`;
        valSpan.textContent = value;
        row.append(labelSpan, valSpan);
        rowsEl.appendChild(row);
      });
    }
  }

  if (storySection) {
    const stepCards = storySection.querySelectorAll('[data-story-step]');
    stepCards.forEach((card) => {
      const stepIdx = card.getAttribute('data-story-step');
      card.addEventListener('click', () => renderStoryStep(stepIdx));
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          renderStoryStep(stepIdx);
        }
      });
    });
  }

  function applyCategoryFilter(category) {
    if (!filterGroup) return;
    const buttons = Array.from(filterGroup.querySelectorAll('[data-kova-filter-btn]'));
    const items = Array.from(filterGroup.querySelectorAll('[data-kova-filter-item]'));

    buttons.forEach((btn) => {
      const isActive = btn.getAttribute('data-kova-filter-btn') === category;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    const updateVisibility = () => {
      items.forEach((item) => {
        const itemCat = item.getAttribute('data-category');
        item.hidden = category !== 'all' && itemCat !== category;
      });
    };

    if (flipPlugin && !prefersReducedMotion()) {
      const state = flipPlugin.getState(items);
      updateVisibility();
      flipPlugin.from(state, {
        duration: 0.35,
        ease: 'power2.out',
        absolute: false,
        onEnter: (elements) =>
          gsapApi.fromTo(elements, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.25 }),
      });
    } else {
      updateVisibility();
    }

    onTrack('integration_filtered', { category });
  }

  if (filterGroup) {
    filterGroup.querySelectorAll('[data-kova-filter-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyCategoryFilter(btn.getAttribute('data-kova-filter-btn') || 'all');
      });
    });
  }

  if (!prefersReducedMotion() && (storySection || filterGroup)) {
    Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('gsap/Flip')])
      .then(([{ gsap }, { ScrollTrigger }, { Flip }]) => {
        gsap.registerPlugin(ScrollTrigger, Flip);
        gsapApi = gsap;
        flipPlugin = Flip;

        if (storySection) {
          const mm = gsap.matchMedia();
          mm.add('(min-width: 992px)', () => {
            const stepEls = Array.from(storySection.querySelectorAll('[data-story-step]'));
            stepEls.forEach((stepEl, idx) => {
              ScrollTrigger.create({
                trigger: stepEl,
                start: 'top 62%',
                end: 'bottom 38%',
                onEnter: () => renderStoryStep(idx),
                onEnterBack: () => renderStoryStep(idx),
              });
            });
          });
        }
      })
      .catch(() => {
        // Native interactions above remain fully functional without GSAP.
      });
  }

  return { renderStoryStep, applyCategoryFilter };
}
