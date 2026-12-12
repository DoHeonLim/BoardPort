/**
 * File Name : tests/e2e/public-smoke.spec.ts
 * Description : 로그인 전 공개 페이지 smoke 테스트
 * Author : 임도헌
 *
 * History
 * Date        Author   Status    Description
 * 2026.05.24  임도헌   Created   메인, 로그인, 오프라인 공개 페이지 진입 smoke 테스트 추가
 * 2026.08.30  임도헌   Modified  기본 프로필 복귀 경로의 인증 화면 쿼리 생략 검증 추가
 * 2026.09.14  임도헌   Modified  로그인·회원가입 화면의 용어 통일 반영
 * 2026.12.12  임도헌   Modified  SMS 버튼 제거와 /sms 로그인 리다이렉트 검증 반영
 */

import { expect, test } from "@playwright/test";

test.describe("public smoke", () => {
  test("로그인 전 메인에서 핵심 CTA를 확인할 수 있다", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /보드게임과 TRPG의/ })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "로그인하기" })
    ).toHaveAttribute("href", "/login");
    await expect(page.getByRole("link", { name: "회원가입" })).toHaveAttribute(
      "href",
      "/create-account"
    );
  });

  test("로그인 페이지가 기본 입력과 보조 링크를 렌더링한다", async ({
    page,
  }) => {
    await page.goto("/login?callbackUrl=https%3A%2F%2Fexample.com%2Fphishing");

    await expect(
      page.getByRole("heading", { name: "항해 준비" })
    ).toBeVisible();
    await expect(
      page.getByText("이메일 또는 카카오로 로그인하세요")
    ).toBeVisible();
    await expect(page.getByPlaceholder("이메일 주소")).toBeVisible();
    await expect(page.getByPlaceholder("비밀번호")).toBeVisible();

    // 외부 callbackUrl은 로그인 페이지에서 내부 fallback으로 정규화 후 보조 링크에 반영
    await expect(page.getByRole("link", { name: "회원가입" })).toHaveAttribute(
      "href",
      "/create-account?callbackUrl=%2F"
    );
  });

  test("기본 프로필 복귀 경로는 인증 화면 링크의 쿼리에서 생략한다", async ({
    page,
  }) => {
    await page.goto("/login");

    await expect(page.getByRole("link", { name: "회원가입" })).toHaveAttribute(
      "href",
      "/create-account"
    );
    await expect(
      page.getByRole("link", { name: "비밀번호를 잊으셨나요?" })
    ).toHaveAttribute("href", "/forgot-password");
    await expect(
      page.getByRole("link", { name: "카카오로 계속하기" })
    ).toHaveAttribute("href", "/kakao/start");
    await expect(
      page.getByRole("link", { name: "SMS로 계속하기" })
    ).toHaveCount(0);

    await page.goto("/sms?callbackUrl=%2Fchats");
    await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fchats$/);

    await page.goto("/create-account");
    await expect(
      page.getByRole("link", { name: "카카오로 계속하기" })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "SMS로 계속하기" })
    ).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "항해 시작하기" })
    ).toHaveAttribute("href", "/login");
  });

  test("오프라인 fallback 페이지가 재시도 경로를 제공한다", async ({
    page,
  }) => {
    await page.goto("/offline");

    await expect(
      page.getByRole("heading", { name: "항로를 잃었습니다" })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "재시도" })).toHaveAttribute(
      "href",
      "/"
    );
  });
});
