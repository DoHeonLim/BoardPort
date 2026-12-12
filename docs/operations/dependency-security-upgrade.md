# 프레임워크·의존성 보안 업그레이드 운영 기록

## 목적

BoardPort v1.3.0에서 오래된 프레임워크와 production 의존성을 갱신하고, v1.4.0 준비 과정에서 Turbopack과 Serwist 빌드를 분리한 결과까지 기록한다.

최종 확인일은 `2026-09-14`이며, 버전 판단은 [Next.js 16 업그레이드 가이드](https://nextjs.org/docs/app/guides/upgrading/version-16), [Next.js 2026년 8월 보안 릴리스](https://nextjs.org/blog/august-2026-security-release), [Next.js PWA 가이드](https://nextjs.org/docs/app/guides/progressive-web-apps), [Serwist Next.js 가이드](https://serwist.pages.dev/docs/next/getting-started)를 따른다.

## 적용 범위

- Next.js `14.2.26` → `16.3.3`
- React·React DOM `18.3.1` → `19.2.8`
- Prisma CLI·Client·adapter `7.0.1` → `7.9.1`
- Supabase JS, bcrypt, sharp, validator, ECharts, iron-session 등 직접 의존성 갱신
- `next-pwa`와 Workbox 6 의존 경로 제거, Serwist `9.5.12` 전환
- `next lint` 제거에 따라 ESLint 9 flat config와 `eslint .` 사용

## Next.js 16 호환 정책

- `params`, `searchParams`, `headers()`, `cookies()`는 비동기 API로 사용한다.
- `revalidateTag`는 기존 즉시 만료 의미를 유지하도록 `{ expire: 0 }` 프로필을 명시한다. Server Action에서 수정 직후 새 상세 데이터를 읽어야 하는 경로는 `updateTag`를 사용한다.
- 요청 전 인증·인가 파일은 `middleware.ts` 대신 `proxy.ts` 규약을 사용한다.
- Server Component의 `dynamic(..., { ssr: false })`는 Client Component loader로 경계를 옮긴다.
- 개발 서버와 Next.js 애플리케이션 빌드는 Turbopack을 사용한다.
- Serwist는 Next.js 플러그인 결합 대신 `next build --turbopack` 완료 후 `serwist build serwist.config.mjs`를 실행해 서비스 워커를 별도로 생성한다.
- 빌드 분리 후에도 `/sw.js`, offline fallback과 production service worker E2E를 유지한다.

## PWA 보존 항목

- `/sw.js` 자동 등록과 `/` scope
- document 네트워크 실패 시 `/offline` fallback
- `pwa-push.js`의 푸시 표시 직전 세션·endpoint 소유권 재검증
- 서비스 워커 즉시 활성화와 기존 탭 제어
- API·RSC·HTML은 runtime cache에서 제외하고 `/_next/static`, `/images`만 캐시해 계정 전환 시 사용자 응답 잔존을 차단

production build를 `next start`로 실행한 Chromium smoke에서 서비스 워커 활성 URL, 오프라인 document fallback, 공개 페이지 3개를 확인한다.

## audit 판정

`npm audit --omit=dev` 기준 취약점은 49건(critical 1 포함)에서 3건(high 3)으로 감소했다.

남은 3건은 `prisma → @prisma/config → deepmerge-ts@7` 한 경로가 package 단위로 집계된 결과다. npm의 자동 수정 제안은 Prisma `7.9.1`을 `6.12.0`으로 강제 다운그레이드하므로 적용하지 않는다. 이 경로는 application request runtime이 아니라 Prisma CLI 설정 처리 경로이며 다음 Prisma 7 패치에서 `deepmerge-ts >= 8` 반영 여부를 재확인한다.

CI의 `npm run audit:production`은 이 high 3건을 검사 결과에 출력하고 critical 취약점이 발견되면 실패하도록 설정한다. 코드에 포함된 비밀 값은 별도 `Dependency and Secret Audit` job에서 전체 Git 이력을 Gitleaks로 검사한다.

다음 명령은 사용하지 않는다.

```bash
npm audit fix --force
```

## 검증 명령

```bash
npm run test
npx tsc --noEmit
npm run lint
npm run build
npx prisma validate
npm run audit:production
git diff --check
```

## 병합 전 후속 확인

[Next.js 2026년 8월 보안 릴리스](https://nextjs.org/blog/august-2026-security-release)에서 안내한 두 건의 critical 취약점을 수정하기 위해 Next.js와 `eslint-config-next`를 `16.3.3`으로 맞췄다. `master` 병합 전 전체 품질 게이트와 Preview smoke를 다시 실행한다.

배포 Preview에서는 PWA 설치, 오프라인 fallback, 실제 Web Push 수신·클릭 이동을 한 번 더 smoke test한다.

## 2026-12-12 critical 취약점 대응

`develop` 기준 `npm run audit:production`이 새로 공개된 critical 2건으로 실패해 아래와 같이 갱신했다.

| 패키지                                    | 변경                | 사유                                                                                          |
| ----------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------- |
| `next`, `eslint-config-next`              | `16.3.8` → `16.4.6` | `16.0.0` – `16.4.4` 범위의 Image Optimization·`use cache`·Server Actions 관련 critical 취약점 |
| `cross-spawn` (eslint·Prisma 간접 의존성) | `7.0.6` → `7.1.2`   | `7.0.0` – `7.1.0` 범위의 Windows 명령·인자 주입 취약점                                        |

- Next.js는 기존 정책대로 정확한 버전으로 고정하고, 취약 범위를 벗어나는 가장 작은 마이너 업데이트인 16.4 계열 최신 패치를 선택했다.
- `cross-spawn`은 상위 패키지의 허용 범위 안에서 lockfile만 갱신했다.
- 갱신 후 critical은 0건이며, 남은 high 14건과 moderate 4건(brace-expansion, browserslist, deepmerge-ts, effect, fast-uri, glob, minimatch, mysql2, postcss-selector-parser, source-map-js, zod 등)은 Serwist·Prisma·빌드 도구 경로에 있어 별도 검토한다.
- `npm audit fix --force`가 제안하는 `next@16.5.1`, `zod@4` 업그레이드는 범위 밖 변경이라 적용하지 않는다.
