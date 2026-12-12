/**
 * File Name : lib/constants.ts
 * Description : 상수 파일
 * Author : 임도헌
 *
 * History
 * Date        Author   Status    Description
 * 2024.10.04  임도헌   Created
 * 2024.10.04  임도헌   Modified  패스워드 관련 상수 추가
 * 2024.10.17  임도헌   Modified  이미지 최대 크기 상수 추가
 * 2024.12.10  임도헌   Modified  이미지 스켈레톤 상수 추가
 * 2025.04.13  임도헌   Modified  제품 관련 상수 추가
 * 2025.05.22  임도헌   Modified  스트리밍 접근 제어 상수 추가
 * 2026.01.20  임도헌   Modified  인증 관련 에러 메시지 상수화
 * 2026.01.24  임도헌   Modified  도메인별 상수(AUTH, PRODUCT 등)를 각 Feature로 이관
 * 2026.06.04  임도헌   Modified  인증/프로필 공용 유저명 최대 길이 상수 추가
 * 2026.09.05  임도헌   Modified  메인 다시보기 페이지 크기를 전용 상수 8개로 분리
 */

// 패스워드 설정 (Auth/User 공용 - 여러 도메인에 걸쳐있어 Global 유지)
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_REGEX = new RegExp(
  /^(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).+$/
);
export const PASSWORD_REGEX_ERROR =
  "비밀번호는 소문자, 숫자, 특수문자를 포함해야 합니다.";

// 유저명 설정 (Auth/User 공용 - 가입/온보딩/프로필 수정 기준 통일)
export const USERNAME_MAX_LENGTH = 16;

// 이미지 최대 크기 (Global Utils에서 사용)
export const MAX_PHOTO_SIZE_MB = 10;
export const MAX_PHOTO_SIZE = MAX_PHOTO_SIZE_MB * 1024 * 1024;
export const BLUR_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mO8UA8AAiUBUcc3qzwAAAAASUVORK5CYII=";

// 유저 키워드 최대 갯수
export const MAX_KEYWORD_PER_USER = 10;

// 페이지네이션 (Global Config)
export const POSTS_PAGE_TAKE = 10;
export const PRODUCTS_PAGE_TAKE = 10;
export const STREAMS_PAGE_TAKE = 12;
// 메인 다시보기의 최초 조회·추가 페이지 공통 크기, 라이브·채널 목록과 독립 조정
export const RECORDINGS_PAGE_TAKE = 8;

/**
 * 로그인 없이 접근 가능한 경로 목록 (`proxy.ts`의 인증 경계와 동기화)
 */
export const PUBLIC_ONLY_URLS = [
  "/",
  "/login",
  "/sms", // SMS 로그인 종료 후 레거시 리다이렉트 경로
  "/create-account",
  "/forgot-password",
  "/reset-password",
  "/kakao/start",
  "/kakao/complete",
  "/github/start",
  "/github/complete",
  "/offline",
  "/403",
];
