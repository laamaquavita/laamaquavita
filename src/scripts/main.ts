import { siteConfig } from '../config/site.config';
import { buildWhatsAppEnquiryUrl, validateEnquiry } from '../utils/enquiry';

function initMobileMenu(): void {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!toggleBtn || !drawer) return;

  const setOpen = (open: boolean) => {
    toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggleBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    if (open) {
      drawer.classList.remove('hidden');
    } else {
      drawer.classList.add('hidden');
    }
  };

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isExpanded);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggleBtn.focus();
    }
  });
}

function initDropdowns(): void {
  const groups = Array.from(document.querySelectorAll<HTMLElement>('[data-dropdown]'));
  if (groups.length === 0) return;

  const closeAll = (except?: HTMLElement) => {
    for (const group of groups) {
      if (group === except) continue;
      group.removeAttribute('data-open');
      const btn = group.querySelector<HTMLButtonElement>('button[aria-expanded]');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  };

  for (const group of groups) {
    const btn = group.querySelector<HTMLButtonElement>('button[aria-expanded]');
    if (!btn) continue;

    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = group.getAttribute('data-open') === 'true';
      closeAll(group);
      if (!isOpen) {
        group.setAttribute('data-open', 'true');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        group.removeAttribute('data-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.addEventListener('click', (event) => {
    const target = event.target as Node | null;
    if (!target) return;
    const inside = groups.some((g) => g.contains(target));
    if (!inside) closeAll();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAll();
  });
}

function initFaqAccordions(): void {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-faq-button]'));
  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const panelId = btn.getAttribute('aria-controls');
      if (!panelId) return;
      const panel = document.getElementById(panelId);
      if (!panel) return;

      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !isExpanded;
      btn.setAttribute('aria-expanded', nextExpanded ? 'true' : 'false');
      panel.hidden = !nextExpanded;

      const icon = btn.querySelector<HTMLElement>('[data-faq-icon]');
      if (icon) {
        icon.textContent = nextExpanded ? '−' : '+';
      }
    });
  }
}

function initScrollReveals(): void {
  const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (elements.length === 0) return;

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || typeof IntersectionObserver === 'undefined') {
    for (const el of elements) el.classList.add('is-visible');
    return;
  }

  document.documentElement.classList.add('js-ready');

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  for (const el of elements) {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      el.classList.add('is-visible');
    } else {
      observer.observe(el);
    }
  }
}

function setFieldError(form: HTMLFormElement, fieldName: string, message?: string): void {
  const input = form.querySelector<HTMLElement>(`[name="${fieldName}"]`);
  const errorEl = form.querySelector<HTMLElement>(`[data-error-for="${fieldName}"]`);
  if (input) {
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.classList.add('border-red-600');
    } else {
      input.removeAttribute('aria-invalid');
      input.classList.remove('border-red-600');
    }
  }
  if (errorEl) {
    errorEl.textContent = message ?? '';
    errorEl.hidden = !message;
  }
}

function initEnquiryForms(): void {
  const forms = Array.from(document.querySelectorAll<HTMLFormElement>('[data-enquiry-form]'));
  for (const form of forms) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const data = new FormData(form);
      const rawInput = {
        name: String(data.get('name') ?? ''),
        phone: String(data.get('phone') ?? ''),
        service: String(data.get('service') ?? ''),
        message: String(data.get('message') ?? ''),
      };

      const result = validateEnquiry(rawInput);

      setFieldError(form, 'name', result.errors.name);
      setFieldError(form, 'phone', result.errors.phone);
      setFieldError(form, 'service', result.errors.service);
      setFieldError(form, 'message', result.errors.message);

      const successBox = form.querySelector<HTMLElement>('[data-enquiry-success]');
      if (!result.valid) {
        if (successBox) successBox.hidden = true;
        const firstInvalid = form.querySelector<HTMLElement>('[aria-invalid="true"]');
        firstInvalid?.focus();
        return;
      }

      const whatsappUrl = buildWhatsAppEnquiryUrl(
        siteConfig.whatsapp.numberE164Digits,
        result.sanitized
      );

      if (successBox) {
        const link = successBox.querySelector<HTMLAnchorElement>('[data-whatsapp-launch]');
        const preview = successBox.querySelector<HTMLElement>('[data-whatsapp-preview]');
        if (link) {
          link.href = whatsappUrl;
        }
        if (preview) {
          preview.textContent = `Service: ${result.sanitized.service} — ${result.sanitized.name} (${result.sanitized.phone})`;
        }
        successBox.hidden = false;
      }

      // Trigger safe external WhatsApp handoff without window.open/alert
      const launcher = document.createElement('a');
      launcher.href = whatsappUrl;
      launcher.target = '_blank';
      launcher.rel = 'noopener noreferrer';
      launcher.className = 'sr-only';
      document.body.appendChild(launcher);
      launcher.click();
      launcher.remove();
    });

    // Clear individual field errors as the user types/changes input
    for (const field of ['name', 'phone', 'service', 'message']) {
      const el = form.querySelector(`[name="${field}"]`);
      el?.addEventListener('input', () => setFieldError(form, field, undefined));
      el?.addEventListener('change', () => setFieldError(form, field, undefined));
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initDropdowns();
  initFaqAccordions();
  initScrollReveals();
  initEnquiryForms();
});
