import type { Locator, Page } from '@playwright/test';

export class CatalogPage {
  readonly cards: Locator;
  readonly titles: Locator;
  readonly searchInput: Locator;
  readonly category: Locator;
  readonly emptyState: Locator;
  readonly dialog: Locator;
  readonly previewNotice: Locator;
  readonly previewActions: Locator;
  readonly previewLinks: Locator;

  constructor(private readonly page: Page) {
    this.cards = page.getByRole('list', { name: 'Catalog', exact: true }).getByRole('listitem');
    this.titles = this.cards.getByRole('heading', { level: 2 });
    this.searchInput = page.getByRole('searchbox', { name: 'Search catalog', exact: true });
    this.category = page.getByRole('combobox', { name: 'Category', exact: true });
    this.emptyState = page.getByText('No matching titles', { exact: true });
    this.dialog = page.getByRole('dialog');
    this.previewNotice = this.dialog.getByText('Preview only — no game session', { exact: true });
    this.previewActions = this.dialog.getByRole('button');
    this.previewLinks = this.dialog.getByRole('link');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async searchFor(query: string): Promise<void> {
    await this.searchInput.fill(query);
  }

  async filterBy(category: 'All' | 'Slots' | 'Tables'): Promise<void> {
    await this.category.selectOption(category);
  }

  async clearSearch(): Promise<void> {
    await this.page.getByRole('button', { name: 'Clear search', exact: true }).click();
  }

  previewTrigger(title: string): Locator {
    return this.page.getByRole('listitem', { name: title, exact: true })
      .getByRole('button', { name: 'Open preview', exact: true });
  }

  async showPreview(title: string): Promise<void> {
    await this.previewTrigger(title).click();
  }

  async dismissPreview(): Promise<void> {
    await this.dialog.getByRole('button', { name: 'Close preview', exact: true }).click();
  }
}
