import { test, expect } from "@playwright/test";

test("Check Post Pay git changes done", async ({ page }) => {
  await page.goto("https://my426318.s4hana.cloud.sap/ui#Customer-postPayment");

  await page.locator('//input[@placeholder="Email, User ID or Login Name"]').fill("babu.manickam@qeagle.com");
  await page.locator('//div[@class="fn-button__text"]').click();
  await page.getByLabel('Password *').fill('Tuna@321');
  await page.getByRole('button', { name: /sign in/i }).click();

  await page.waitForSelector(`//input[contains(@id,'post.docDateInput-datePicker-inner')]`);
  await page.locator(`//input[contains(@id,'post.docDateInput-datePicker-inner')]`).fill("2025-09-02");
  await page.locator(`//input[contains(@id,"post.fiscalPeriod-input-inner")]`).fill("09");
  await page.locator(`//input[contains(@id,"post.gLAccount-input-inner")]`).click();
  await page.locator('(//bdi[text()="Petty Cash"])[1]').click();
  await page.locator(`//span[contains(@id,'post.amountInTransCrcyInput-sfEdit-input-vhi')]`).click();
  await page.locator(`(//input[@aria-label="Search"])[1]`).fill("INR");
  await page.locator(`//div[contains(@id,"post.amountInTransCrcyInput-sfEdit-input-valueHelpDialog-smartFilterBar-btnBasicSearch-search")]`).click();
  await page.locator(`//span[text()="Indian Rupee"]`).click();
  await page.locator(` //input[contains(@id,"post.amountInTransCrcyInput-input-inner")]`).fill("500");
  await page.locator(`//bdi[text()="Post"]`).click();

  const errorMsg = await page.locator(`//div[@class="sapMSLITitleOnly"]`).textContent();
  expect(errorMsg).toContain("Posting is only possible with a zero balance; correct document");
  await page.locator(`//bdi[text()="OK"]`).click();

  await page.locator(`//bdi[text()="Account Type/Account ID"]//following::span[text()="Customer"]`).click();
  await page.locator(`//li[contains(@id,"post.AccountType.Customer")]`).click();
  await page.locator(`//span[contains(@id,'post.customerAccountInput-input-vhi')]`).click();
  await page.waitForSelector('text=Select: Customer', { timeout: 30000 });
  await page.locator('text=SILVERSTAR').first().click();
  await page.locator(`(//bdi[text()="Propose Items"])[1]`).click();

  await page.waitForSelector(`(//span[contains(@id,'amountText')])`);
  const columnValues = await page.locator(`(//span[contains(@id,'amountText')])`).all();
  const count = columnValues.length;

  let amountToUse: number | null = null;

  for (let index = 0; index < count; index++) {
    await page.waitForTimeout(1000);
    const elementText = await columnValues[index].innerText();

    if (elementText === null) {
      break;
    }

    const cleanText = elementText.replace(/[^\d.-]/g, "").trim();
    const value = Number(cleanText);

    if (!isNaN(value) && value > 0) {
      amountToUse = value;
      await page.locator(`//tr[.//span[text()='${elementText}']]//button`).click();  
      console.log(amountToUse);
      await page.locator(` //input[contains(@id,"post.amountInTransCrcyInput-input-inner")]`).fill(amountToUse?.toString() || "NULL");
      await page.locator(`//bdi[text()="Post"]`).click();

      const successMsg = await page.locator('//span[contains(text(),"Success")]').textContent();
      expect(successMsg).toContain("Success");
      break;
    } else if (value < 0) {
      console.log(`negative value: ${value}`);
    }
  }
});
