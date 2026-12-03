import { test as base, expect } from '@playwright/test';
import { CatalogPage } from '../pages/catalog.page.js';
import { pilotOrigin } from '../configuration/pilot.js';

export const test = base.extend<{ catalog: CatalogPage; evidence: void }>({
  evidence: [async ({ page }, use, testInfo) => {
    // This adapter is restricted to public synthetic local content. No headers,
    // bodies, query strings or console payloads are persisted.
    const consoleEvents: string[] = [], network: { method: string; target: string; status: number }[] = [];
    const gaps = ['Console payloads omitted by policy; event types only.', 'Network headers, bodies and query strings omitted by policy.', 'Video and trace excluded: binary sanitization unavailable.'];
    let dropped = 0;
    const onConsole = (message: import('@playwright/test').ConsoleMessage): void => {
      if (consoleEvents.length < 200) consoleEvents.push(message.type()); else dropped++;
    };
    const onResponse = (response: import('@playwright/test').Response): void => {
      const url = new URL(response.url());
      if (network.length < 200) network.push({ method: response.request().method(), target: url.origin === pilotOrigin && url.pathname === '/' ? 'local catalog /' : '[outside approved route]', status: response.status() });
      else dropped++;
    };
    page.on('console', onConsole); page.on('response', onResponse);
    try { await use(); }
    finally {
      page.off('console', onConsole); page.off('response', onResponse);
      if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
        if (!page.isClosed() && page.url() === `${pilotOrigin}/`) {
          try { await testInfo.attach('screenshot.png', { body: await page.screenshot({ timeout: 2000 }), contentType: 'image/png' }); }
          catch { gaps.push('Screenshot unavailable: capture failed before context teardown.'); }
        } else gaps.push('Screenshot excluded: page closed or outside approved local target.');
      }
      if (dropped) gaps.push(`${dropped} diagnostic events omitted after the 200-event bounds.`);
      await testInfo.attach('console.log', { body: consoleEvents.join('\n') || 'No console events observed.', contentType: 'text/plain' });
      await testInfo.attach('network.json', { body: JSON.stringify(network), contentType: 'application/json' });
      await testInfo.attach('gaps.json', { body: JSON.stringify(gaps), contentType: 'application/json' });
    }
  }, { auto: true }],
  catalog: async ({ page, context }, use, testInfo) => {
    const blockedRequests: string[] = [];
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin === pilotOrigin && url.pathname === '/' && route.request().method() === 'GET') {
        await route.continue();
      } else {
        blockedRequests.push(`${route.request().method()} [outside approved local route]`);
        await route.abort('blockedbyclient');
      }
    });
    await context.routeWebSocket('**/*', socket => socket.close());
    const catalog = new CatalogPage(page);
    try {
      await catalog.open();
      await use(catalog);
    } finally {
      await testInfo.attach('network-boundary', {
        body: JSON.stringify({ allowedOrigin: pilotOrigin, blockedRequests }),
        contentType: 'application/json',
      });
      expect(blockedRequests, 'No unexpected page requests').toEqual([]);
    }
  },
});
export { expect };
