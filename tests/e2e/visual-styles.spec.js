import { test, expect } from './coverage.js';
import { mockCatalogRequests, openSettingsModal, waitForCatalogLoad } from './test-helper.js';

const STYLE_KEY = 'scorecards_visual_style';
const styles = ['refined', 'console', 'matrix'];
const themes = ['light', 'dark'];
const widths = [320, 360, 390, 430, 768, 1440];

async function selectStyle(page, name) {
  await openSettingsModal(page);
  await page.getByRole('radio', { name }).check();
  await page.getByRole('button', { name: 'Close modal' }).click();
}

test.describe('Visual styles', () => {
  test.beforeEach(async ({ page }) => {
    await mockCatalogRequests(page);
  });

  test('uses native controls and persists, reloads, and resets independently from theme', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForCatalogLoad(page);
    await page.evaluate(() => localStorage.setItem('theme', 'dark'));
    await openSettingsModal(page);

    const refined = page.getByRole('radio', { name: /Refined catalog/ });
    await expect(refined).toBeChecked();
    await refined.focus();
    await refined.press('ArrowRight');

    await expect(page.getByRole('radio', { name: /Quality console/ })).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-visual-style', 'console');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect
      .poll(() => page.evaluate((key) => localStorage.getItem(key), STYLE_KEY))
      .toBe('console');

    await page.reload();
    await waitForCatalogLoad(page);
    await expect(page.locator('html')).toHaveAttribute('data-visual-style', 'console');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await openSettingsModal(page);
    await page.getByRole('button', { name: 'Reset visual style' }).click();
    await expect(page.getByRole('radio', { name: /Refined catalog/ })).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-visual-style', 'refined');
    await expect
      .poll(() => page.evaluate((key) => localStorage.getItem(key), STYLE_KEY))
      .toBeNull();
  });

  test('falls back from invalid storage and keeps a blocked-storage selection for the session', async ({
    page,
  }) => {
    await page.addInitScript((key) => localStorage.setItem(key, 'unknown'), STYLE_KEY);
    await page.goto('/');
    await waitForCatalogLoad(page);
    await expect(page.locator('html')).toHaveAttribute('data-visual-style', 'refined');

    await page.evaluate((key) => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function setItem(name, value) {
        if (name === key) {
          throw new DOMException('blocked', 'SecurityError');
        }
        return original.call(this, name, value);
      };
    }, STYLE_KEY);
    await openSettingsModal(page);
    await page.getByRole('radio', { name: /Signal matrix/ }).check();

    await expect(page.locator('html')).toHaveAttribute('data-visual-style', 'matrix');
    await expect(page.getByText(/browser storage is unavailable/)).toBeVisible();
  });

  test('keeps comparison cells aligned and mobile list actions reachable', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    await waitForCatalogLoad(page);
    await page.getByRole('button', { name: 'Switch to list view' }).click();

    for (const name of [/Refined catalog/, /Quality console/, /Signal matrix/]) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await selectStyle(page, name);
      const header = page.locator('.service-comparison-header');
      const card = page.locator('.service-card').first();
      expect(await card.ariaSnapshot()).toContain('Score');
      expect(await card.ariaSnapshot()).toContain('Last updated');
      const columns = await header
        .locator('span')
        .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().x));
      const cells = await card.locator(':scope > [data-label]').evaluateAll((nodes) =>
        nodes.map((node) => {
          const { x } = node.getBoundingClientRect();
          return { x };
        })
      );
      expect(cells).toHaveLength(columns.length);
      cells.forEach((cell, index) => expect(Math.abs(cell.x - columns[index])).toBeLessThan(2));
      await testInfo.attach(`${name.source}-desktop`, {
        body: await page.screenshot(),
        contentType: 'image/png',
      });

      for (const width of [320, 768, 900, 920, 960]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(card.getByRole('link', { name: 'View on GitHub' })).toBeVisible();
        await expect(card.locator('[data-label="Status"]')).toBeVisible();
        const tracks = await card.evaluate((node) =>
          getComputedStyle(node).gridTemplateColumns.split(' ')
        );
        expect(tracks).toHaveLength(2);
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
          .toBe(true);
        expect(
          await card.evaluate((node) => {
            const bounds = node.getBoundingClientRect();
            return [...node.children].every((child) => {
              const rect = child.getBoundingClientRect();
              return rect.left >= bounds.left && rect.right <= bounds.right;
            });
          })
        ).toBe(true);
        if (width === 320) {
          await testInfo.attach(`${name.source}-mobile`, {
            body: await page.screenshot(),
            contentType: 'image/png',
          });
        }
      }

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.getByRole('tab', { name: 'Teams' }).click();
      const team = page.locator('.team-card').first();
      await expect(team).toHaveAccessibleName(/Avg Score/);
      await expect(team).toHaveAccessibleName(/Services/);
      await expect(team).toHaveAccessibleName(/Installed/);
      await page.getByRole('tab', { name: 'Services' }).click();
    }
  });

  test('keeps zero-service team comparison cells complete without stray rank counts', async ({
    page,
  }, testInfo) => {
    await page.route('**/raw.githubusercontent.com/**/teams/all-teams.json*', (route) =>
      route.fulfill({
        json: {
          teams: {
            unassigned: { id: 'unassigned', name: 'Unassigned', aliases: [] },
          },
          count: 1,
          generated_at: '2026-09-26T00:00:00Z',
        },
      })
    );
    await page.goto('/');
    await waitForCatalogLoad(page);
    await page.getByRole('tab', { name: 'Teams' }).click();
    await page.getByRole('button', { name: 'Switch to list view' }).click();
    const card = page.locator('.team-card').filter({ hasText: 'Unassigned' });

    for (const name of [/Refined catalog/, /Quality console/, /Signal matrix/]) {
      await selectStyle(page, name);
      for (const width of [1440, 320]) {
        await page.setViewportSize({ width, height: 900 });
        const stale = card.locator('[data-label="Stale"]');
        await expect(stale).toBeVisible();
        await expect(stale.locator('.team-stat-value')).toHaveText('0');
        await expect(stale).not.toHaveClass(/warning/);
        await expect(card).toHaveAccessibleName(/0 Stale/);
        await expect(card.locator('.mini-rank-badge')).toBeHidden();
        if (width === 1440) {
          const heading = await page.locator('.team-comparison-header span').last().boundingBox();
          const value = await stale.boundingBox();
          expect(value.x + value.width / 2).toBeGreaterThan(heading.x);
          expect(value.x + value.width / 2).toBeLessThan(heading.x + heading.width);
        }
        await testInfo.attach(`${name.source}-zero-team-${width}`, {
          body: await card.screenshot(),
          contentType: 'image/png',
        });
      }
    }
  });

  test('keeps refined team descriptions below the name and channel', async ({ page }, testInfo) => {
    await page.goto('/');
    await waitForCatalogLoad(page);
    await page.getByRole('tab', { name: 'Teams' }).click();
    const card = page.locator('.team-card').filter({ hasText: 'Platform' }).first();
    await expect(card.locator('.team-slack')).toBeVisible();
    await expect(card.locator('.team-card-description')).toBeVisible();

    for (const width of [320, 920, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await card.evaluate((node) => {
        const header = node.querySelector('.team-card-header').getBoundingClientRect();
        const name = node.querySelector('.team-card-name').getBoundingClientRect();
        const channel = node.querySelector('.team-slack').getBoundingClientRect();
        const description = node.querySelector('.team-card-description').getBoundingClientRect();
        return {
          top: description.top,
          precedingBottom: Math.max(name.bottom, channel.bottom),
          width: description.width,
          headerWidth: header.width,
        };
      });
      expect(layout.top).toBeGreaterThanOrEqual(layout.precedingBottom);
      expect(layout.width).toBeCloseTo(layout.headerWidth, 0);
      await testInfo.attach(`refined-team-${width}`, {
        body: await card.screenshot(),
        contentType: 'image/png',
      });
    }
  });

  test('mounts and allows style selection when storage access is denied', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('blocked', 'SecurityError');
        },
      });
    });
    await page.goto('/');
    await waitForCatalogLoad(page);
    await selectStyle(page, /Signal matrix/);
    await expect(page.locator('html')).toHaveAttribute('data-visual-style', 'matrix');
    await expect(page.locator('.service-card').first()).toBeVisible();
  });

  test('distinguishes layouts and adapts the matrix without horizontal overflow', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForCatalogLoad(page);

    await expect(page.locator('.service-comparison-header')).toBeHidden();
    await selectStyle(page, /Quality console/);
    await expect(page.locator('.service-comparison-header')).toBeVisible();

    await selectStyle(page, /Signal matrix/);
    await expect(page.locator('.service-comparison-header')).toBeVisible();

    for (const width of [320, 360, 390, 430, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
        .toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 900 });
    await expect(page.locator('.matrix-adaptation-note')).toBeVisible();
    await expect
      .poll(() =>
        page
          .locator('[data-label="Score"]')
          .first()
          .evaluate((node) => getComputedStyle(node, '::before').content)
      )
      .toBe('"Score"');

    const firstRecord = await page.locator('.service-card').first().boundingBox();
    expect(firstRecord).not.toBeNull();
    expect(firstRecord.y).toBeLessThan(900);
  });

  test('preserves filters, detail navigation, routes, and data while switching styles', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForCatalogLoad(page);
    const search = page.getByRole('textbox', { name: 'Search services...' });
    await search.fill('test-repo-perfect');
    await expect(page.locator('.service-card')).toHaveCount(1);

    await selectStyle(page, /Quality console/);
    await expect(search).toHaveValue('test-repo-perfect');
    await expect(page.locator('.service-card')).toHaveCount(1);
    await page.locator('.service-card').click();
    await expect(page.locator('#service-modal')).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByRole('tab', { name: 'Teams' }).click();
    await expect(page).toHaveURL(/#\/teams$/);
    await expect(page.locator('.team-card').first()).toBeVisible();
    const teamCount = await page.locator('.team-card').count();
    await selectStyle(page, /Signal matrix/);
    await expect(page.locator('.team-card')).toHaveCount(teamCount);
  });

  test('separates no matches, loading, and load errors', async ({ page }) => {
    await page.goto('/');
    await waitForCatalogLoad(page);
    const search = page.getByRole('textbox', { name: 'Search services...' });
    await search.fill('no-service-can-match-this');
    await expect(
      page.getByRole('heading', { name: 'No services match your filters' })
    ).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(search).toHaveValue('');
    await expect(page.locator('.service-card').first()).toBeVisible();

    let releaseCatalog;
    const catalogReleased = new Promise((resolve) => {
      releaseCatalog = resolve;
    });
    await page.route(
      '**/raw.githubusercontent.com/**/registry/all-services.json*',
      async (route) => {
        await catalogReleased;
        await route.fallback();
      }
    );
    const navigation = page.reload();
    await expect(page.getByRole('heading', { name: 'Loading services' })).toBeVisible();
    releaseCatalog();
    await navigation;
    await waitForCatalogLoad(page);

    await page.unroute('**/raw.githubusercontent.com/**/registry/all-services.json*');
    await page.route('**/raw.githubusercontent.com/**/registry/all-services.json*', (route) =>
      route.fulfill({ status: 500, json: { error: 'fixture failure' } })
    );
    await page.route('**/api.github.com/repos/**/git/trees/**', (route) =>
      route.fulfill({ status: 500, json: { error: 'fixture failure' } })
    );
    await page.reload();
    await expect(page.getByRole('alert')).toContainText('Could not load services');
  });

  test('shows a truly empty catalog instead of a filter message', async ({ page }) => {
    await page.route('**/raw.githubusercontent.com/**/registry/all-services.json*', (route) =>
      route.fulfill({ json: { services: [], generated_at: 'fixture' } })
    );
    await page.route('**/api.github.com/repos/**/git/trees/**', (route) =>
      route.fulfill({ json: { tree: [] } })
    );
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'No services in this catalog yet' })
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Clear filters' })).toHaveCount(0);
  });

  test('covers every style, theme, and requested width with populated and empty catalogs', async ({
    page,
  }, testInfo) => {
    test.setTimeout(120_000);
    const results = [];

    const verifySurface = async (state) => {
      for (const visualStyle of styles) {
        for (const theme of themes) {
          await page.evaluate(
            ({ styleKey, visualStyle: nextStyle, theme: nextTheme }) => {
              localStorage.setItem(styleKey, nextStyle);
              localStorage.setItem('theme', nextTheme);
            },
            { styleKey: STYLE_KEY, visualStyle, theme }
          );
          await page.reload();
          if (state === 'populated') {
            await waitForCatalogLoad(page);
          } else {
            await expect(
              page.getByRole('heading', { name: 'No services in this catalog yet' })
            ).toBeVisible();
          }

          for (const width of widths) {
            await page.setViewportSize({ width, height: 900 });
            const dimensions = await page.evaluate(() => ({
              viewport: window.innerWidth,
              document: document.documentElement.scrollWidth,
            }));
            expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
            await expect(page.locator('html')).toHaveAttribute('data-visual-style', visualStyle);
            await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
            results.push({ state, visualStyle, theme, width, ...dimensions });
          }
        }
      }
    };

    await page.goto('/');
    await waitForCatalogLoad(page);
    await verifySurface('populated');

    await page.route('**/raw.githubusercontent.com/**/registry/all-services.json*', (route) =>
      route.fulfill({ json: { services: [], generated_at: 'fixture' } })
    );
    await page.route('**/api.github.com/repos/**/git/trees/**', (route) =>
      route.fulfill({ json: { tree: [] } })
    );
    await verifySurface('empty');

    await testInfo.attach('visual-style-verification-matrix', {
      body: JSON.stringify(results, null, 2),
      contentType: 'application/json',
    });
    expect(results).toHaveLength(72);
  });
  test('applies the saved composition to a real Swagger fixture and missing-parameter state', async ({
    page,
  }) => {
    await page.addInitScript((key) => localStorage.setItem(key, 'matrix'), STYLE_KEY);

    await page.route(/^https:\/\/.*/, (route) => {
      const url = route.request().url();
      if (url === 'https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css') {
        return route.fulfill({
          contentType: 'text/css',
          path: 'tests/e2e/fixtures/swagger-ui-5.11.0.css',
        });
      }
      if (new URL(url).pathname.endsWith('/catalog/results/fixture/api/results.json')) {
        return route.fulfill({
          json: {
            service: {
              name: 'Fixture API',
              openapi: { spec_file: 'openapi.yaml', branch: 'main' },
            },
          },
        });
      }
      if (url === 'https://raw.githubusercontent.com/fixture/api/main/openapi.yaml') {
        return route.fulfill({
          contentType: 'application/json',
          json: {
            openapi: '3.0.0',
            info: { title: 'Fixture', version: '1.0.0' },
            paths: {
              '/ping': {
                get: {
                  summary: 'Ping',
                  responses: { 200: { description: 'OK' } },
                },
              },
            },
          },
        });
      }
      return route.fallback();
    });

    await page.goto('api-explorer.html?org=fixture&repo=api&catalog_owner=fixture');
    await expect(page.locator('html')).toHaveAttribute('data-visual-style', 'matrix');
    await expect(page.getByRole('heading', { name: 'Fixture API' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'GET /ping Ping', exact: true })).toBeVisible();

    await page.goto('api-explorer.html');
    await expect(page.getByText(/Missing parameters/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'API Explorer' })).toBeVisible();
    await expect(page.locator('body')).not.toContainText('null/null');
  });

  test('disables decorative motion when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await waitForCatalogLoad(page);
    await openSettingsModal(page);

    const duration = await page
      .locator('.settings-animate')
      .first()
      .evaluate((node) => Number.parseFloat(getComputedStyle(node).animationDuration));
    expect(duration).toBeLessThanOrEqual(0.001);
  });
});
