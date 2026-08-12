// KAMP v3 — E2E 스모크 스위트
// 실행: npm run build && npm run test:e2e
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("kamp3:pref:onboarded", "1"));
  await page.reload();
  await page.waitForLoadState("networkidle");
});

test("대시보드가 콘솔 에러 없이 렌더된다", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await expect(page.locator("#root")).toContainText("KAMP");
  expect(errors).toHaveLength(0);
});

test("커맨드 팔레트(Ctrl+K)로 탭 이동이 된다", async ({ page }) => {
  await page.keyboard.press("Control+k");
  const input = page.locator("input[aria-label='검색어 입력']");
  await expect(input).toBeVisible();
  await input.fill("소통게시판");
  await page.keyboard.press("Enter");
  await expect(page.locator("#root")).toContainText("글쓰기");
});

test("라이트 테마 전환이 반영된다 (live binding)", async ({ page }) => {
  await page.locator("span[title='스타일 설정']").click();
  const lightBtn = page.getByRole("button", { name: /테마:.*라이트/ });
  await lightBtn.waitFor({ state: "visible" });
  await lightBtn.click();
  await expect
    .poll(
      () => page.locator("[role='main']").evaluate((el) => getComputedStyle(el).backgroundColor),
      { timeout: 5000 }
    )
    .toMatch(/25[0-5]|24[4-9]/);
});

test("게시판 글 작성·영속·삭제가 동작한다", async ({ page }) => {
  await page.keyboard.press("Control+k");
  await page.locator("input[aria-label='검색어 입력']").fill("소통게시판");
  await page.keyboard.press("Enter");
  await page.getByText("✍️ 글쓰기").click();
  await page.locator("input[placeholder='제목을 입력하세요']").fill("E2E 테스트 글");
  await page.locator("textarea").fill("자동화 검증 본문");
  await page.getByText("게시하기").click();
  await expect(page.locator("#root")).toContainText("E2E 테스트 글");
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#root")).toContainText("E2E 테스트 글");
  await page.getByText("🗑 삭제").first().click();
  await expect(page.locator("#root")).not.toContainText("E2E 테스트 글");
});
