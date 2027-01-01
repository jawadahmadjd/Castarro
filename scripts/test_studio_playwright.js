const { chromium } = require("playwright");
const path = require("path");
const { requireEnv } = require("./lib/load-env");

async function test() {
  const userDataDir = requireEnv("CASTARRO_CHROME_USER_DATA_DIR");
  const profileDir = process.env.CASTARRO_CHROME_PROFILE || "Default";
  const broadcastId = requireEnv("CASTARRO_TEST_BROADCAST_ID");
  console.log("Launching Playwright persistent context with the configured Chrome profile...");
  
  const context = await chromium.launchPersistentContext(userDataDir, {
    channel: "chrome",
    headless: true,
    args: [
      `--profile-directory=${profileDir}`,
      "--no-sandbox",
      "--disable-dev-shm-usage",
    ],
  });

  const page = await context.newPage();
  console.log(`Navigating to https://studio.youtube.com/video/${broadcastId}/livestreaming ...`);
  await page.goto(`https://studio.youtube.com/video/${broadcastId}/livestreaming`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForTimeout(5000);

  console.log("Current URL:", page.url());
  console.log("Page Title:", await page.title());

  await page.screenshot({ path: "test_studio_shot.png" });
  await context.close();
  console.log("Saved test_studio_shot.png successfully!");
}

test().catch(console.error);
