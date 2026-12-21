import { expect, test } from "@playwright/test";

test("full BriefReady workflow", async ({ page, browser }) => {
  await page.goto("/");

  const textarea = page.getByLabel("Paste client request");
  await textarea.fill("Build a modern website quickly.");
  await page.getByRole("button", { name: "Analyse request" }).click();

  await expect(page.getByText(/Analysis complete:/i)).toBeVisible();

  // Click the finding for "modern" and verify exact highlight text
  await page
    .getByRole("button", { name: /Unclear: design style, quote "modern"/i })
    .click();
  await expect(page.getByTestId("active-highlight")).toHaveText("modern");

  // Edit the brief and click Copy
  const briefBox = page.getByLabel("Editable draft brief");
  const updatedBrief = `${await briefBox.inputValue()}\nNotes: Client confirmed domain exists.`;
  await briefBox.fill(updatedBrief);
  await page.getByRole("button", { name: "Copy", exact: true }).click();

  // Attempt to save (skip save/delete assertions if backend has no Supabase configured)
  const saveButton = page.getByRole("button", { name: "Save brief" });
  await saveButton.click();

  const notConfiguredNotice = page.getByText(
    "Saving is not configured on the backend server.",
  );
  const savedLink = page.locator('a[href*="/brief/"]');

  await Promise.race([
    notConfiguredNotice.waitFor({ state: "visible", timeout: 10_000 }).catch(() => {}),
    savedLink.waitFor({ state: "visible", timeout: 10_000 }).catch(() => {}),
  ]);

  if (await notConfiguredNotice.isVisible()) {
    test.skip(true, "Supabase is not configured on the local backend.");
    return;
  }

  const shareUrl = await savedLink.getAttribute("href");
  expect(shareUrl).toBeTruthy();

  // Open returned link in a NEW browser context with no storage
  const freshContext = await browser.newContext();
  const sharedPage = await freshContext.newPage();
  await sharedPage.goto(shareUrl!);

  await expect(sharedPage.getByText(/Analysis complete:/i)).toBeVisible();
  await expect(sharedPage.getByLabel("Editable draft brief")).toHaveValue(
    updatedBrief,
  );

  // Export Markdown
  await sharedPage.getByRole("button", { name: "Copy Markdown" }).click();
  const downloadPromise = sharedPage.waitForEvent("download");
  await sharedPage.getByRole("button", { name: "Download .md" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("briefready-brief.md");

  // Delete the brief and verify link shows "Brief not found"
  await sharedPage.getByRole("button", { name: "Delete this brief" }).click();
  await sharedPage.getByRole("button", { name: "Confirm delete" }).click();
  await expect(sharedPage.getByText("Brief deleted")).toBeVisible();

  await sharedPage.reload();
  await expect(sharedPage.getByText("Brief not found")).toBeVisible();

  await freshContext.close();
});
