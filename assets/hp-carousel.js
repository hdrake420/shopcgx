/* =========================================================
   HP Carousel
   Used by the "Home Page Collections Carousel" section.
   Upload to: assets/hp-carousel.js
   ========================================================= */
(function () {
  if (window.customElements.get('hp-carousel')) return;

  class HpCarousel extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('[data-hp-track]');
      this.prevBtn = this.querySelector('[data-hp-prev]');
      this.nextBtn = this.querySelector('[data-hp-next]');

      // Static (4 or fewer cards) - nothing to do, original layout stays as-is.
      if (!this.track) {
        this.setAttribute('data-static', '');
        return;
      }

      this.onPrev = () => this.go(-1);
      this.onNext = () => this.go(1);
      this.onScroll = () => this.updateButtons();
      this.onKey = (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); this.go(-1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); this.go(1); }
      };
      this.onBlockSelect = (e) => this.scrollToBlock(e);

      if (this.prevBtn) this.prevBtn.addEventListener('click', this.onPrev);
      if (this.nextBtn) this.nextBtn.addEventListener('click', this.onNext);
      this.track.addEventListener('scroll', this.onScroll, { passive: true });
      this.track.addEventListener('keydown', this.onKey);

      // Theme editor: jump to a card when it is selected in the sidebar
      document.addEventListener('shopify:block:select', this.onBlockSelect);

      if ('ResizeObserver' in window) {
        this.ro = new ResizeObserver(() => this.refresh());
        this.ro.observe(this.track);
      } else {
        this.onResize = () => this.refresh();
        window.addEventListener('resize', this.onResize);
      }

      // Re-check once images load (card heights / widths can shift)
      this.track.querySelectorAll('img').forEach((img) => {
        if (!img.complete) img.addEventListener('load', () => this.refresh(), { once: true });
      });

      this.refresh();
    }

    disconnectedCallback() {
      if (!this.track) return;
      if (this.prevBtn) this.prevBtn.removeEventListener('click', this.onPrev);
      if (this.nextBtn) this.nextBtn.removeEventListener('click', this.onNext);
      this.track.removeEventListener('scroll', this.onScroll);
      this.track.removeEventListener('keydown', this.onKey);
      document.removeEventListener('shopify:block:select', this.onBlockSelect);
      if (this.ro) this.ro.disconnect();
      if (this.onResize) window.removeEventListener('resize', this.onResize);
    }

    get items() {
      return Array.from(this.track.querySelectorAll(':scope > .hp-style-wrapper'));
    }

    getGap() {
      const cs = getComputedStyle(this.track);
      const gap = parseFloat(cs.columnGap);
      return isNaN(gap) ? 0 : gap;
    }

    // Width of one card + the gap after it
    getStep() {
      const first = this.items[0];
      if (!first) return this.track.clientWidth;
      return first.getBoundingClientRect().width + this.getGap();
    }

    // Number of FULL cards in view (from the CSS var for the current breakpoint)
    getVisibleCount() {
      const v = parseInt(getComputedStyle(this.track).getPropertyValue('--hp-visible'), 10);
      return isNaN(v) || v < 1 ? 1 : v;
    }

    // Line the arrows up with the right edge of the last fully visible card (the 4th on desktop)
    alignNav() {
      const nav = this.querySelector('[data-hp-nav]');
      const first = this.items[0];
      if (!nav || !first) return;

      const cs = getComputedStyle(this.track);
      const trackRect = this.track.getBoundingClientRect();
      const contentLeft = trackRect.left + (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.paddingLeft) || 0);

      const v = this.getVisibleCount();
      const cardW = first.getBoundingClientRect().width;
      const lastCardRight = contentLeft + v * cardW + (v - 1) * this.getGap();

      const navRight = nav.getBoundingClientRect().right;
      const offset = Math.max(0, navRight - lastCardRight);
      this.style.setProperty('--hp-nav-offset', offset + 'px');
    }

    go(direction) {
      const step = this.getStep();
      const count = this.dataset.advance === 'page' ? this.getVisibleCount() : 1;
      const maxScroll = this.track.scrollWidth - this.track.clientWidth;

      // Snap to the nearest card index so repeated clicks never drift
      const currentIndex = Math.round(this.track.scrollLeft / step);
      const target = Math.min(Math.max((currentIndex + direction * count) * step, 0), maxScroll);

      this.track.scrollTo({ left: target, behavior: this.prefersReducedMotion() ? 'auto' : 'smooth' });
    }

    scrollToBlock(event) {
      if (!event.detail || event.detail.sectionId !== this.dataset.sectionId) return;
      const el = this.track.querySelector('#block-' + event.detail.blockId);
      if (!el) return;
      const offset = el.getBoundingClientRect().left - this.track.getBoundingClientRect().left;
      this.track.scrollTo({ left: this.track.scrollLeft + offset, behavior: 'smooth' });
    }

    refresh() {
      // Feed the real gap (from the stylesheet) into the column-width calc
      this.track.style.setProperty('--hp-gap', this.getGap() + 'px');
      this.updateButtons();
      this.alignNav();
    }

    updateButtons() {
      const maxScroll = this.track.scrollWidth - this.track.clientWidth;
      const atStart = this.track.scrollLeft <= 1;
      const atEnd = this.track.scrollLeft >= maxScroll - 1;

      // Hide arrows entirely if everything fits (e.g. large screens with few cards)
      this.toggleAttribute('data-static', maxScroll <= 1);

      if (this.prevBtn) this.prevBtn.disabled = atStart;
      if (this.nextBtn) this.nextBtn.disabled = atEnd;
    }

    prefersReducedMotion() {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  }

  window.customElements.define('hp-carousel', HpCarousel);
})();
