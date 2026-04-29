import { test, expect } from '@playwright/test';

test.describe('Hand-drawn Charts App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173');
  });

  test('loads the app', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('手绘图表');
  });

  test('shows chart type selector', async ({ page }) => {
    await expect(page.locator('text=图表类型')).toBeVisible();
  });

  test('shows data input section', async ({ page }) => {
    await expect(page.locator('text=数据录入')).toBeVisible();
  });

  test('shows file import section', async ({ page }) => {
    await expect(page.locator('text=文件导入')).toBeVisible();
  });

  test('shows export panel', async ({ page }) => {
    await expect(page.locator('text=导出图表')).toBeVisible();
  });

  test('can switch chart types', async ({ page }) => {
    // Click on line chart
    await page.click('button:has-text("折线图")');
    await page.waitForTimeout(500);

    // Click on pie chart
    await page.click('button:has-text("饼图")');
    await page.waitForTimeout(500);

    // Click back on bar chart
    await page.click('button:has-text("柱状图")');
    await page.waitForTimeout(500);
  });

  test('can add new data row', async ({ page }) => {
    // Find the label input and value input
    const labelInput = page.locator('input[placeholder="新标签"]');
    const valueInput = page.locator('input[placeholder="数值"]');

    await labelInput.fill('Test Item');
    await valueInput.fill('75');

    // Click add button
    await page.click('button:has-text("添加")');
    await page.waitForTimeout(300);

    // Verify the row was added
    await expect(page.locator('input[placeholder="标签"][value="Test Item"]')).toBeVisible();
  });

  test('renders SVG chart', async ({ page }) => {
    // Wait for chart to render
    await page.waitForSelector('svg');
    const svg = page.locator('svg');
    await expect(svg).toBeVisible();
  });
});
