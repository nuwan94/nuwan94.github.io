// Umami analytics events. The script itself (page views included) is loaded in
// index.html and only reports from nuwan.dev, so local development is silent.
type Umami = { track: (event: string, data?: Record<string, string>) => void };

export function track(event: string, data?: Record<string, string>) {
  try {
    (window as unknown as { umami?: Umami }).umami?.track(event, data);
  } catch {
    // analytics must never break the site
  }
}

// One delegated listener labels the links worth counting.
export function trackClicks() {
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as HTMLElement).closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') ?? '';
      if (/\.(pdf|docx)$/i.test(href)) track('cv-download', { format: href.split('.').pop()!.toLowerCase() });
      else if (href.startsWith('mailto:')) track('email-click');
      else if (/wa\.me/i.test(href)) track('outbound-click', { site: 'whatsapp' });
      else if (/linkedin\.com/i.test(href)) track('outbound-click', { site: 'linkedin' });
      else if (/github\.com\/nuwan94\/?$/i.test(href)) track('outbound-click', { site: 'github' });
      else if (/thalkotevillas\.com/i.test(href)) track('outbound-click', { site: 'thalkote' });
    },
    true,
  );
}
