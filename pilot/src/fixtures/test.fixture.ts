import { test as base, expect } from '@playwright/test';
import { CatalogPage } from '../pages/catalog.page.js';
import { pilotOrigin } from '../configuration/pilot.js';

export const test = base.extend<{ catalog: CatalogPage }>({
  catalog: async ({ page, context }, use, testInfo) => {
    const blockedRequests: string[] = [];
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin === pilotOrigin && url.pathname === '/' && route.request().method() === 'GET') {
        await route.continue();
      } else {
        blockedRequests.push(`${route.request().method()} ${url.origin}${url.pathname}`);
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
