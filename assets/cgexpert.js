(function customizeShopifyChat() {
  const INITIAL_TEXT = 'Ask CGXpert';
  let hasInteracted = false;

  const SHADOW_STYLES = `
    /* Raise the floating bar and lower stacking order when closed */
    :host([data-cgx-state="closed"]) > div > div:not([style*="inset: 0"]) {
      margin-bottom: var(--cgx-inbox-margin-bottom, 24px) !important;
      z-index: var(--cgx-inbox-z-index, 99) !important;
      transition: none !important;
    }

    /* Handle full-width inset flex wrapper if Shopify uses inset: 0 after closing */
    :host([data-cgx-state="closed"]) > div > div[style*="inset: 0"] {
      padding-bottom: var(--cgx-inbox-margin-bottom, 24px) !important;
      z-index: var(--cgx-inbox-z-index, 99) !important;
      transition: none !important;
    }
  `;

  function isChatOpenOrFocused(root) {
    // 1. Visitor is actively focused inside the floating input
    const active = root.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
      return true;
    }

    // 2. Expanded chat window/iframe is genuinely open and visible
    const panels = root.querySelectorAll('iframe, [role="dialog"]');
    for (let i = 0; i < panels.length; i++) {
      const el = panels[i];
      if (el.offsetHeight > 120) {
        const cs = getComputedStyle(el);
        if (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.1) {
          return true;
        }
      }
    }

    return false;
  }

  function syncShadowRoot(host) {
    const root = host && host.shadowRoot;
    if (!root) return;

    // 1. Keep custom <style> last inside #shadow-root so it always wins cascade order
    let style = root.getElementById('custom-shopify-chat-css');
    if (!style) {
      style = document.createElement('style');
      style.id = 'custom-shopify-chat-css';
      style.textContent = SHADOW_STYLES;
      root.appendChild(style);
    } else if (root.lastElementChild !== style) {
      root.appendChild(style);
    }

    // 2. Toggle open vs. closed state so closing restores the vertical offset
    const open = isChatOpenOrFocused(root);
    if (open) {
      hasInteracted = true;
    }
    const nextState = open ? 'open' : 'closed';
    if (host.getAttribute('data-cgx-state') !== nextState) {
      host.setAttribute('data-cgx-state', nextState);
    }

    // 3. Show "CGExpert" before first interaction; allow "Ask anything" afterward
    if (!hasInteracted) {
      const inputs = root.querySelectorAll('input[placeholder], textarea[placeholder]');
      for (let i = 0; i < inputs.length; i++) {
        if (inputs[i].placeholder !== INITIAL_TEXT) {
          inputs[i].placeholder = INITIAL_TEXT;
        }
      }

      const buttons = root.querySelectorAll('button:not([type="submit"])');
      for (let i = 0; i < buttons.length; i++) {
        const text = buttons[i].textContent.trim();
        if (text.length > 0 && text !== INITIAL_TEXT && !buttons[i].closest('[role="dialog"]')) {
          const walker = document.createTreeWalker(buttons[i], NodeFilter.SHOW_TEXT);
          let node;
          while ((node = walker.nextNode())) {
            if (node.nodeValue.trim().length > 0 && node.nodeValue.trim() !== INITIAL_TEXT) {
              node.nodeValue = INITIAL_TEXT;
            }
          }
        }
      }
    }

    // 4. Reveal host once styles are applied
    if (host.getAttribute('data-cgx-ready') !== 'true') {
      host.setAttribute('data-cgx-ready', 'true');
    }
  }

  function attachToHost(host) {
    if (!host || !host.shadowRoot || host.dataset.cgxAttached === 'true') return;
    host.dataset.cgxAttached = 'true';

    syncShadowRoot(host);

    host.shadowRoot.addEventListener('focusin', () => syncShadowRoot(host));
    host.shadowRoot.addEventListener('focusout', () => {
      requestAnimationFrame(() => syncShadowRoot(host));
    });

    const hostObserver = new MutationObserver(() => syncShadowRoot(host));
    hostObserver.observe(host, {
      attributes: true,
      attributeFilter: ['view', 'floating-input', 'floating-input-pending'],
    });

    const shadowObserver = new MutationObserver(() => syncShadowRoot(host));
    shadowObserver.observe(host.shadowRoot, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['placeholder', 'style', 'class', 'hidden', 'aria-hidden'],
    });
  }

  function tryAttach() {
    const host = document.querySelector('shopify-chat');
    if (!host) return;
    if (host.shadowRoot) {
      attachToHost(host);
    } else {
      requestAnimationFrame(tryAttach);
    }
  }

  tryAttach();

  if (window.customElements && customElements.whenDefined) {
    customElements.whenDefined('shopify-chat').then(tryAttach);
  }

  const domObserver = new MutationObserver(tryAttach);
  domObserver.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
})();