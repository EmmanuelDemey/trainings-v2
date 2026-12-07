const scenario = async (page) => {
  await page.goto('', { waitUntil: 'networkidle' });
  await page.addMilestone('Home loaded');

  await page.type('input[type="search"]', 'lake');
  await page.waitForNetworkIdle();
  await page.addMilestone('Search typed');

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle' }),
    page.click('a[href^="/trails/"]'),
  ]);
  await page.addMilestone('Trail opened');

  await page.scrollToEnd();
  await page.waitForNetworkIdle();
  await page.addMilestone('Trail read');
};

module.exports = scenario;
