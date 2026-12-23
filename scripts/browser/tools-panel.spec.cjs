const {test, expect} = require('@playwright/test');
const {mkdirSync} = require('node:fs');
const path = require('node:path');

const shots = (info) => {
  const dir = process.env.ALLNOTE_SCREENSHOTS || info.outputPath('screenshots');
  mkdirSync(dir, {recursive: true});
  return dir;
};

async function openEditor(page) {
  await page.goto('/#editor');
  await expect(page.locator('#editor .CodeMirror')).toBeVisible();
  await page.locator('#editor .CodeMirror').click();
}

test('the Tools panel groups every tool, filters by name and runs tools', async ({page}) => {
  await openEditor(page);
  await expect(page.getByRole('toolbar', {name: 'Editor tools'})).toHaveCount(0);
  await page.getByRole('button', {name: 'Tools', exact: true}).first().click();
  const panel = page.locator('[data-side=tools]');
  await expect(panel).toBeVisible();
  await expect(panel.locator('.tool-group-name')).toHaveText(['File', 'Edit', 'View', 'JSON', 'Privacy', 'Help & About']);
  await expect(page.getByRole('searchbox', {name: 'Filter tools'})).toBeFocused();

  await panel.getByRole('button', {name: /^Edit/}).click();
  await expect(panel.getByRole('button', {name: /Sort lines A → Z/})).toBeVisible();
  await panel.getByRole('button', {name: /^Edit/}).click();
  await expect(panel.getByRole('button', {name: /Sort lines A → Z/})).toBeHidden();

  await page.getByRole('searchbox', {name: 'Filter tools'}).fill('dupl');
  await expect(panel.locator('.tool-item:visible')).toHaveCount(1);
  await page.getByRole('searchbox', {name: 'Filter tools'}).fill('nothing like this');
  await expect(page.locator('#tools-empty')).toBeVisible();
  await page.getByRole('searchbox', {name: 'Filter tools'}).fill('word wrap');
  await panel.getByRole('button', {name: /Word wrap/}).click();
  await expect(panel.locator('#wrap-button')).toHaveAttribute('aria-pressed', 'true');

  const toolsMenu = page.locator('#menus').getByRole('button', {name: 'Tools'});
  await toolsMenu.click();
  await expect(panel).toBeHidden();
  await toolsMenu.click();
  await expect(panel).toBeVisible();
});

test('the JSON group opens first for a JSON file', async ({page}) => {
  await openEditor(page);
  await page.locator('#file-list').getByRole('button', {name: /sample\.json/}).click();
  await page.locator('.rail').getByRole('button', {name: 'Tools'}).click();
  const json = page.locator('.tool-group[data-group=json]');
  await expect(json.locator('.tool-group-toggle')).toHaveAttribute('aria-expanded', 'true');
  await expect(json.locator('.tool-group-context')).toBeVisible();
  await page.locator('#editor .CodeMirror').click();
  await page.keyboard.press('Alt+KeyM');
  await expect(page.locator('#toasts')).toContainText('JSON minified.');
  await page.keyboard.press('Alt+KeyJ');
  await expect(page.locator('.CodeMirror-code')).toContainText('"workspace": "My workspace"');
});

test('new shortcuts run their tools and keep existing ones', async ({page}) => {
  await openEditor(page);
  await page.keyboard.press('Alt+KeyL');
  await expect(page.locator('#minimap')).toBeHidden();
  await page.keyboard.press('Alt+KeyL');
  await expect(page.locator('#minimap')).toBeVisible();
  await page.keyboard.press('Control+Backslash');
  await expect(page.locator('#secondary-pane')).toBeVisible();
  await page.keyboard.press('Control+Backslash');
  await expect(page.locator('#secondary-pane')).toBeHidden();
  await page.keyboard.press('Alt+Equal');
  await expect(page.locator('#zoom-status')).toHaveText('108%');
  await page.keyboard.press('Alt+Digit0');
  await expect(page.locator('#zoom-status')).toHaveText('100%');
  await page.keyboard.press('Alt+KeyA');
  await expect(page.getByRole('heading', {name: 'Mask for AI'})).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('#editor .CodeMirror').click();
  await page.keyboard.press('Alt+KeyZ');
  await expect(page.locator('#wrap-button')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Control+Alt+KeyD');
  await expect(page.locator('#diff-dialog')).toBeVisible();
});

test('Help & About has eight pages, opened from the panel and by shortcut', async ({page}, info) => {
  await openEditor(page);
  await page.keyboard.press('F1');
  const dialog = page.locator('#help-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#help-page-title')).toHaveText('Help and guides');
  await page.keyboard.press('Alt+Slash');
  await expect(page.locator('#help-page-title')).toHaveText('Keyboard shortcuts');
  await expect(page.locator('#help-page')).toContainText('Mask personal info for AI');
  await page.screenshot({path: path.join(shots(info), 'tools-help-shortcuts.png')});
  const titles = ['Help and guides', 'Keyboard shortcuts', 'About Note Studio Pro', 'Privacy policy', 'Terms of use', 'Open-source licences', 'Accessibility statement', 'Legal notice (imprint)'];
  for (const title of titles) {
    await page.locator('#help-links').getByRole('button', {name: title}).click();
    await expect(page.locator('#help-page-title')).toHaveText(title);
  }
  await page.getByRole('button', {name: 'Back to editor'}).click();
  await expect(dialog).toBeHidden();
  await page.locator('.rail').getByRole('button', {name: 'Tools'}).click();
  await page.locator('[data-side=tools]').getByRole('button', {name: /^Help & About/}).click();
  await page.locator('[data-side=tools]').getByRole('button', {name: /Privacy policy/}).click();
  await expect(page.locator('#help-page-title')).toHaveText('Privacy policy');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('all five themes render the Tools panel', async ({page}, info) => {
  await openEditor(page);
  await page.locator('#file-list').getByRole('button', {name: /sample\.json/}).click();
  for (const [theme, label] of [['light', 'Light'], ['dark', 'Dark'], ['contrast', 'High contrast'], ['paper', 'Paper'], ['ocean', 'Ocean']]) {
    await page.locator('.rail').getByRole('button', {name: 'Theme'}).click();
    await page.getByRole('button', {name: label, exact: true}).click();
    await expect(page.locator('body')).toHaveAttribute('data-theme', theme);
    await page.locator('.rail').getByRole('button', {name: 'Tools'}).click();
    await expect(page.locator('[data-side=tools]')).toBeVisible();
    await page.screenshot({path: path.join(shots(info), `tools-panel-${theme}.png`)});
  }
});

test('phone layout keeps the rail and opens panels over the editor', async ({page}, info) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/#editor');
  await expect(page.locator('.rail')).toBeVisible();
  await page.locator('.rail').getByRole('button', {name: 'Tools'}).click();
  await expect(page.locator('[data-side=tools]')).toBeVisible();
  await page.screenshot({path: path.join(shots(info), 'tools-panel-phone.png')});
  await page.locator('[data-side=tools]').getByRole('button', {name: 'Hide Tools'}).click();
  await expect(page.locator('[data-side=tools]')).toBeHidden();
});
