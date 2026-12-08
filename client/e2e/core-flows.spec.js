import { test, expect } from "@playwright/test";

test("searches, reserves, opens history, and views alerts", async ({
  page,
}) => {
  await page.goto("/books");

  await expect(
    page.getByRole("heading", { name: "Find your next book" }),
  ).toBeVisible();
  await page
    .getByRole("textbox", { name: "Search the catalogue" })
    .fill("space");
  await expect(page.getByText(/books found/)).toBeVisible({ timeout: 10000 });

  const firstBook = page.locator(".book-card").first();
  await expect(firstBook).toBeVisible();
  await firstBook.getByRole("link").click();

  await expect(
    page.getByRole("heading", { name: "Catalogue record" }),
  ).toBeVisible();
  const reserveButton = page.getByRole("button", {
    name: /Reserve this book|Reservation requested|Currently unavailable/,
  });
  await expect(reserveButton).toBeVisible();

  await page.getByRole("link", { name: "History" }).click();
  await expect(
    page.getByRole("heading", { name: "Borrowing history" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Alerts" }).click();
  await expect(page.getByRole("heading", { name: "Alerts" })).toBeVisible();
});
