// The build planner in a real browser, against the production build.
import { expect, test, type Page } from '@playwright/test';

// A link shared from the legacy planner: Speeder Bike, Clean Racer, levels 4 7 5 8 0 6, nothing else.
const SHARED = 'gr2-m106475806';

const ready = async (page: Page): Promise<void> => {
  await page.waitForFunction(() => document.querySelector('astro-island[ssr]') === null);
};
const topSpeed = (page: Page) => page.locator('.speed-panel .poster .number');
// the toolbar's message line (the stat rows' <output> levels are status regions too)
const statusLine = (page: Page) => page.locator('.build-planner > .toolbar > .status');

test.beforeEach(async ({ context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
});

test('a link shared from the legacy planner opens the same build with the same numbers', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`/#${SHARED}`);
  await ready(page);
  await expect(statusLine(page)).toHaveText('Build loaded from the link.');
  await expect(page.locator('.vehicle-name')).toHaveText('Speeder Bike');
  await expect(topSpeed(page)).toHaveText('418');
  const tiles = page.locator('.speed-panel .boosts .number');
  await expect(tiles.nth(0)).toContainText('504');
  await expect(tiles.nth(1)).toContainText('589');
  await expect(tiles.nth(2)).toContainText('+24/80'); // Surge: sustained / burst
  await expect(tiles.nth(3)).toContainText('+8'); // Slipstream
  await expect(page.getByRole('group', { name: 'Boost level' }).getByRole('button', { name: 'Level 8' })).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('build a part in: add from the drawer, count its procs, change rarity, copy the link', async ({ page }) => {
  await page.goto(`/#${SHARED}`);
  await ready(page);

  const opener = page.getByRole('button', { name: 'Add part' });
  await opener.click();
  const drawer = page.getByRole('dialog', { name: 'Add a part' });
  await drawer.getByRole('searchbox', { name: 'Search parts' }).fill('calibrating');
  await drawer.getByRole('button', { name: 'Add Calibrating Landings I', exact: true }).click();
  // the parts drawer stays open for more picks (ADR 0021), and says how many slots are used
  await expect(drawer).toBeVisible();
  await expect(drawer.getByText('1 of 10 part slots used', { exact: false })).toBeVisible();
  await expect(drawer.getByRole('button', { name: 'Add Calibrating Landings I', exact: true })).toBeFocused(); // focus stays put
  await page.keyboard.press('Escape');
  await expect(drawer).not.toBeVisible();
  await expect(opener).toBeFocused();

  await page.getByRole('spinbutton', { name: /Calibrating Landings I/ }).fill('4');
  await expect(topSpeed(page)).toHaveText('435'); // the live planner shows 435 for this

  const rarity = page.getByRole('group', { name: 'Calibrating Landings rarity' });
  await rarity.getByRole('button', { name: 'Epic' }).click();
  await expect(page.locator('.part-row .name')).toHaveText('Calibrating Landings II');
  await expect(page.getByRole('spinbutton', { name: /Calibrating Landings II/ })).toHaveValue('4'); // count carried over

  await page.getByRole('button', { name: 'Copy build link' }).click();
  await expect(statusLine(page)).toHaveText('Build link copied. Anyone opening it gets this build.');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/#gr2-m106475806\.[0-9a-z]{2}$/);
});

test('one rarity per part family: an owned family shows green as in build, and more parts can be added', async ({ page }) => {
  await page.goto(`/#${SHARED}`);
  await ready(page);
  await page.getByRole('button', { name: 'Add part' }).click();
  const drawer = page.getByRole('dialog', { name: 'Add a part' });
  const search = drawer.getByRole('searchbox', { name: 'Search parts' });
  await search.fill('Afterburner Efficiency');
  await drawer.getByRole('button', { name: 'Add Afterburner Efficiency I', exact: true }).click();
  const card = drawer.locator('.part-card').filter({ hasText: 'In build' });
  await expect(card).toHaveCount(1);
  await expect(card).toHaveClass(/-owned/);
  await expect(card).toHaveCSS('border-top-color', await page.evaluate(() => {
    // the --color-up token, resolved to rgb() the way computed styles report it
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-up)';
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }));
  const owned = card.getByRole('button', { name: /^Add Afterburner Efficiency/ });
  await expect(owned).toBeDisabled();
  await owned.click({ force: true }); // clicking it again adds nothing
  await expect(drawer.getByText('1 of 10 part slots used', { exact: false })).toBeVisible();

  // a second part, in the same visit to the drawer
  await search.fill('Ability Catalyst');
  await drawer.getByRole('button', { name: 'Add Ability Catalyst', exact: true }).click();
  await expect(drawer.getByText('2 of 10 part slots used', { exact: false })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.part-row')).toHaveCount(2);
});

test('part cards: the whole card adds the part, and single-rarity parts show every rarity with the others off', async ({ page }) => {
  await page.goto(`/#${SHARED}`);
  await ready(page);
  await page.getByRole('button', { name: 'Add part' }).click();
  const drawer = page.getByRole('dialog', { name: 'Add a part' });
  await drawer.getByRole('searchbox', { name: 'Search parts' }).fill('Ability Catalyst');
  const card = drawer.locator('.part-card').first();
  await expect(card.getByRole('button', { name: 'Add', exact: true })).toHaveCount(0);
  const chips = card.getByRole('group', { name: 'Ability Catalyst rarity' }).getByRole('button');
  await expect(chips).toHaveCount(4);
  await expect(chips.and(page.locator(':enabled'))).toHaveCount(1);

  // the chips still work inside the clickable card: switching a multi-rarity family doesn't add it
  await drawer.getByRole('searchbox', { name: 'Search parts' }).fill('Afterburner Efficiency');
  await drawer.getByRole('group', { name: 'Afterburner Efficiency rarity' }).getByRole('button', { name: 'Epic' }).click();
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('button', { name: 'Add Afterburner Efficiency III', exact: true })).toBeVisible();
  await drawer.getByRole('searchbox', { name: 'Search parts' }).fill('Ability Catalyst');

  // a click on the strip, beside the chips, still adds the part
  const strip = await card.locator('.strip').boundingBox();
  if (!strip) throw new Error('no strip');
  await page.mouse.click(strip.x + 6, strip.y + strip.height / 2);
  await expect(drawer).toBeVisible(); // the parts drawer stays open (ADR 0021)
  await expect(page.locator('.part-row').filter({ hasText: 'Ability Catalyst' })).toHaveCount(1);
});

test('edits survive a reload, and the stale link is dropped from the address bar', async ({ page }) => {
  await page.goto(`/#${SHARED}`);
  await ready(page);
  await page.getByRole('group', { name: 'Battery level' }).getByRole('button', { name: 'Level 3' }).click();
  await expect(page).not.toHaveURL(/#gr2-/);
  await page.reload();
  await ready(page);
  await expect(page.getByRole('group', { name: 'Battery level' }).getByRole('button', { name: 'Level 3' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.vehicle-name')).toHaveText('Speeder Bike');
});

test('Campaign: ranks, favours, and back to Multiplayer drops the favours', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('group', { name: 'Game mode' }).getByRole('button', { name: 'Campaign' }).click();
  await expect(page.getByRole('group', { name: 'Style rank' })).toBeVisible();
  await page.getByRole('button', { name: 'Add favour' }).click();
  const drawer = page.getByRole('dialog', { name: 'Add a favour' });
  await drawer.locator('.favour-row').first().getByRole('button', { name: 'Add' }).click();
  await expect(page.locator('.favour-row')).toHaveCount(1);
  await page.getByRole('group', { name: 'Game mode' }).getByRole('button', { name: 'Multiplayer Tour' }).click();
  await expect(page.locator('.favour-row')).toHaveCount(0);
});

test('choosing a style brings its starting abilities; abilities fill and empty slots', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Change', exact: true }).click();
  const drawer = page.getByRole('dialog', { name: 'Choose a racer style' });
  const option = drawer.getByRole('button').filter({ hasText: 'Brawler' });
  await option.click();
  await expect(drawer).not.toBeVisible();
  await expect(page.locator('.style-panel .titles .name')).toContainText('Brawler');
  await expect(page.getByRole('button', { name: /^Ability 1: Ion Bolt/ })).toBeVisible();

  await page.getByRole('button', { name: 'Remove Ion Bolt' }).click();
  await expect(page.getByRole('button', { name: 'Ability 1: empty. Add an ability' })).toBeVisible();
});

test('no racer style: clearing the style drops its abilities, keeps levels, and survives a link and a reload', async ({ page }) => {
  await page.goto(`/#${SHARED}`);
  await ready(page);
  const styleName = page.locator('.style-panel .titles .name');
  const change = page.getByRole('button', { name: 'Change', exact: true });
  await change.click();
  await page.getByRole('dialog', { name: 'Choose a racer style' }).getByRole('button').filter({ hasText: 'Brawler' }).click();
  await expect(page.getByRole('button', { name: /^Ability 1: Ion Bolt/ })).toBeVisible();

  await change.click();
  const drawer = page.getByRole('dialog', { name: 'Choose a racer style' });
  await drawer.getByRole('button').filter({ hasText: 'No racer style' }).click();
  await expect(drawer).not.toBeVisible();
  await expect(change).toBeFocused();
  await expect(styleName).toHaveText('No racer style');
  await expect(page.locator('.style-panel .traits')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ability 1: empty. Add an ability' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Boost level' }).getByRole('button', { name: 'Level 8' })).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await ready(page);
  await expect(styleName).toHaveText('No racer style');

  // the same build as a link: the style digits are zz
  await page.goto('/#gr2-m1zz475806');
  await ready(page);
  await expect(statusLine(page)).toHaveText('Build loaded from the link.');
  await expect(page.locator('.vehicle-name')).toHaveText('Speeder Bike');
  await expect(styleName).toHaveText('No racer style');
  await expect(page.getByRole('group', { name: 'Boost level' }).getByRole('button', { name: 'Level 8' })).toHaveAttribute('aria-pressed', 'true');
});

test('pasting a bad code explains instead of breaking', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('textbox', { name: 'Build code' }).fill('not a code');
  await page.getByRole('button', { name: 'Load', exact: true }).click();
  await expect(statusLine(page)).toContainText("isn't valid");
});

test('no sideways scrolling, in either theme', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(`/#${SHARED}`);
    await ready(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test('What changes keeps labels readable next to long values', async ({ page }) => {
  // Ability Catalyst adds "Refill time (empty to full): 5 s → …", which once squeezed its label to a letter per line
  await page.goto(`/#${SHARED}`);
  await ready(page);
  await page.getByRole('button', { name: 'Add part' }).click();
  const drawer = page.getByRole('dialog', { name: 'Add a part' });
  await drawer.getByRole('searchbox', { name: 'Search parts' }).fill('Ability Catalyst');
  await drawer.getByRole('button', { name: 'Add Ability Catalyst', exact: true }).click();
  await page.keyboard.press('Escape'); // the parts drawer stays open after a pick (ADR 0021)
  await page.getByRole('spinbutton', { name: /Ability Catalyst/ }).fill('2');
  await expect(page.locator('.change-row').filter({ hasText: 'Refill time' })).toBeVisible();
  const narrowest = await page.locator('.change-row .field').evaluateAll((els) => Math.min(...els.map((e) => e.getBoundingClientRect().width)));
  expect(narrowest).toBeGreaterThan(120);
  const overflowing = await page.locator('.change-row').evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => `${e.querySelector('.field')?.textContent.trim().slice(0, 40) ?? ''} ${String(e.scrollWidth)}/${String(e.clientWidth)}`));
  expect(overflowing).toEqual([]);
});

test('stat pips stay on one line, clickable and clear of the level, however narrow the row', async ({ page }) => {
  await page.goto(`/#${SHARED}`);
  await ready(page);
  const row = page.locator('.stat-row').first();
  for (const width of [620, 440, 399, 340, 300, 280]) {
    await row.evaluate((el, w) => { el.style.width = `${String(w)}px`; }, width);
    // Playwright refuses to click a pip that something else (the level) covers
    await row.getByRole('button', { name: 'Level 10' }).click();
    await expect(row.locator('output')).toHaveText('10');
    const clear = await row.evaluate((el) => {
      const pips = el.querySelector('.stat-pips');
      const level = el.querySelector('output');
      if (!pips || !level) return false;
      const a = pips.getBoundingClientRect();
      const b = level.getBoundingClientRect();
      const sameLine = Math.abs(a.top + a.height / 2 - (b.top + b.height / 2)) < 6;
      return pips.scrollWidth <= Math.ceil(a.width) && a.right <= b.left && sameLine;
    });
    expect(clear, `row at ${String(width)}px`).toBe(true);
    await row.getByRole('button', { name: 'Level 3' }).click();
  }
});

test('vehicle traits explain themselves on hover and on keyboard focus', async ({ page }) => {
  await page.goto(`/#${SHARED}`);
  await ready(page);
  const trait = page.locator('.vehicle-traits .hover-tip').first();
  await trait.hover();
  const tip = page.getByRole('tooltip');
  await expect(tip).toBeVisible();
  await expect(tip).not.toBeEmpty();
  await page.mouse.move(0, 0);
  await expect(tip).toBeHidden();
  await trait.focus();
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
});

test('favourites: save a build, rename it, load it back after a reload, remove it', async ({ page }) => {
  await page.goto(`/#${SHARED}`);
  await ready(page);
  await page.evaluate(() => { localStorage.removeItem('swgr-favorites'); });
  await page.getByRole('button', { name: /Save to favourites/ }).click();
  await expect(page.getByRole('button', { name: /In favourites/ })).toBeVisible();

  await page.getByRole('button', { name: 'New build' }).click();
  await page.reload();
  await ready(page);
  await page.getByRole('button', { name: /^Favourites/ }).click();
  const drawer = page.getByRole('dialog', { name: 'Favourites' });
  const row = drawer.locator('.favorite-row');
  await expect(row).toHaveCount(1);
  // the best boost with every on/off situational effect triggered: above the plain build's 589 km/h
  const best = Number(await row.locator('.speed .number').textContent());
  expect(best).toBeGreaterThan(589);
  await row.getByRole('button', { name: /^Rename/ }).click();
  await drawer.getByRole('textbox', { name: 'Favourite name' }).fill('Bike ramjet');
  await page.keyboard.press('Enter');
  await row.getByRole('button', { name: 'Copy link to Bike ramjet' }).click();
  await expect(row.getByRole('status')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/#gr2-m106475806$/);
  await row.getByRole('button', { name: 'Load Bike ramjet' }).click();
  await expect(drawer).toBeHidden();
  await expect(topSpeed(page)).toHaveText('418');

  await page.getByRole('button', { name: /^Favourites/ }).click();
  await row.getByRole('button', { name: 'Remove Bike ramjet' }).click();
  await expect(drawer.getByText('No favourites yet')).toBeVisible();
});


test('panel titles collapse their panel, and the choice survives a reload', async ({ page }) => {
  await page.goto(`/#${SHARED}`);
  await ready(page);
  await page.evaluate(() => { localStorage.removeItem('swgr-collapsed'); });
  const toggle = page.getByRole('button', { name: /^Installed parts/ });
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByText('No parts yet.')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Add part' })).toBeVisible(); // the header's actions stay

  await page.reload();
  await ready(page);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(page.getByText('No parts yet.')).toBeVisible();
  await page.getByRole('button', { name: /^What changes/ }).click();
  await expect(page.locator('.change-row').first()).toBeHidden();
});

test('panels can be dragged or moved into another column, and the layout survives a reload', async ({ page }) => {
  await page.goto(`/#${SHARED}`);
  await ready(page);
  await page.evaluate(() => { localStorage.removeItem('swgr-layout'); });
  const columnOf = (title: RegExp) =>
    page.getByRole('button', { name: title }).evaluate((el) => {
      const stack = el.closest('.stack, .side');
      if (!stack) return -1;
      return [...document.querySelectorAll('.layout .stack, .layout > .side')].indexOf(stack);
    });
  expect(await columnOf(/^What changes/)).toBe(2);

  await page.getByRole('button', { name: 'Arrange panels' }).click();
  const drawer = page.getByRole('dialog', { name: 'Arrange panels' });
  const board = drawer.getByRole('group', { name: 'Panel layout' });
  // drag What changes to the top of the left column
  await board.locator('[data-id="changes"]').dragTo(board.locator('[data-id="vehicle"]'), { targetPosition: { x: 20, y: 4 } });
  await expect(board.getByRole('region', { name: 'Left column' }).locator('[data-id]').first()).toHaveAttribute('data-id', 'changes');
  // the keyboard route: Vehicle stats to the middle column; focus stays on the panel's buttons
  await board.getByRole('button', { name: 'Move Vehicle stats to the Middle column' }).click();
  await expect(board.getByRole('region', { name: 'Middle column' }).locator('[data-id="vehicle"]')).toBeVisible();
  await expect(page.locator(':focus')).toHaveAttribute('aria-label', /^Move Vehicle stats/);
  await page.keyboard.press('Escape');

  expect(await columnOf(/^What changes/)).toBe(0);
  expect(await columnOf(/^Vehicle stats/)).toBe(1);
  await page.reload();
  await ready(page);
  expect(await columnOf(/^What changes/)).toBe(0);
  expect(await columnOf(/^Vehicle stats/)).toBe(1);

  await page.getByRole('button', { name: 'Arrange panels' }).click();
  await drawer.getByRole('button', { name: 'Reset to default' }).click();
  await page.keyboard.press('Escape');
  expect(await columnOf(/^What changes/)).toBe(2);
  expect(await page.evaluate(() => localStorage.getItem('swgr-layout'))).toBeNull();
});
