import { test, expect } from '../../src/fixtures/test.fixture.js';

// Independent oracle: documentation/pilot/cases.md v1; no app-data imports.
const initialTitles = ['Aurora Demo', 'Harbor Demo', 'Comet Demo', 'Meadow Demo'];

test('PILOT-001 shows the initial catalog and default controls', async ({ catalog }) => {
  await expect(catalog.cards).toHaveCount(4);
  await expect(catalog.titles).toHaveText(initialTitles);
  await expect(catalog.searchInput).toHaveValue('');
  await expect(catalog.category).toHaveValue('All');
  await expect(catalog.emptyState).toBeHidden();
  await expect(catalog.dialog).toBeHidden();
});

const searchCases: readonly { id: string; behavior: string; query: string; title: string }[] = [
  { id: 'PILOT-002', behavior: 'exact title', query: 'Aurora Demo', title: 'Aurora Demo' },
  { id: 'PILOT-003', behavior: 'mixed case', query: 'hArBoR dEmO', title: 'Harbor Demo' },
  { id: 'PILOT-004', behavior: 'substring', query: 'met', title: 'Comet Demo' },
  { id: 'PILOT-005', behavior: 'surrounding whitespace', query: '  Meadow Demo  ', title: 'Meadow Demo' },
];

for (const scenario of searchCases) {
  test(`${scenario.id} finds one title using ${scenario.behavior}`, async ({ catalog }) => {
    await catalog.searchFor(scenario.query);
    await expect(catalog.cards).toHaveCount(1);
    await expect(catalog.titles).toHaveText([scenario.title]);
    await expect(catalog.emptyState).toBeHidden();
  });
}

test('PILOT-006 shows the empty state for an unknown title', async ({ catalog }) => {
  await catalog.searchFor('Unknown title');
  await expect(catalog.cards).toHaveCount(0);
  await expect(catalog.emptyState).toBeVisible();
  await expect(catalog.dialog).toBeHidden();
});

test('PILOT-007 selects only slots without changing the query', async ({ catalog }) => {
  await catalog.filterBy('Slots');
  await expect(catalog.cards).toHaveCount(2);
  await expect(catalog.titles).toHaveText(['Aurora Demo', 'Comet Demo']);
  await expect(catalog.searchInput).toHaveValue('');
  await expect(catalog.emptyState).toBeHidden();
});

test('PILOT-008 requires both title and category to match', async ({ catalog }) => {
  await catalog.searchFor('Harbor');
  await catalog.filterBy('Slots');
  await expect(catalog.cards).toHaveCount(0);
  await expect(catalog.emptyState).toBeVisible();
});

test('PILOT-009 clears the query while preserving the selected category', async ({ catalog }) => {
  await catalog.filterBy('Tables');
  await catalog.searchFor('Harbor');
  await expect(catalog.titles).toHaveText(['Harbor Demo']);
  await catalog.clearSearch();
  await expect(catalog.searchInput).toHaveValue('');
  await expect(catalog.category).toHaveValue('Tables');
  await expect(catalog.cards).toHaveCount(2);
  await expect(catalog.titles).toHaveText(['Harbor Demo', 'Meadow Demo']);
  await expect(catalog.emptyState).toBeHidden();
});

test('PILOT-010 opens a preview and restores focus after closing it', async ({ catalog }) => {
  await catalog.showPreview('Comet Demo');
  await expect(catalog.dialog).toBeVisible();
  await expect(catalog.dialog).toHaveAccessibleName('Comet Demo');
  await expect(catalog.previewNotice).toBeVisible();
  await expect(catalog.previewActions).toHaveText(['Close preview']);
  await expect(catalog.previewLinks).toHaveCount(0);
  await catalog.dismissPreview();
  await expect(catalog.dialog).toBeHidden();
  await expect(catalog.previewTrigger('Comet Demo')).toBeFocused();
  await expect(catalog.cards).toHaveCount(4);
  await expect(catalog.titles).toHaveText(initialTitles);
});
