/**
 * File Name : features/user/types.ts
 * Description : 유저 도메인 공통 타입 (types/profile.ts 통합)
 * Author : 임도헌
 *
 * History
 * Date        Author   Status    Description
 * 2026.01.24  임도헌   Created   types/profile.ts 내용 통합
 * 2026.02.04  임도헌   Modified  userProfile 타입에 isBlocked 필드 추가 (차단 여부)
 * 2026.02.06  임도헌   Modified  관리자용 타입 추가
 * 2026.02.15  임도헌   Modified  UserProfile에 location 관련 필드 추가
 * 2026.02.24  임도헌   Modified  CurrentUserForEdit 타입에 kakao_id를 추가
 * 2026.03.07  임도헌   Modified  섹션 제목 및 타입 설명 정리
 * 2026.03.12  임도헌   Modified  프로필 이미지 애니메이션 메타 저장용 avatarAnimated 필드 추가
 * 2026.03.21  임도헌   Modified  방송국 소개 수정용 ChannelDescriptionActionState 타입 추가
 * 2026.04.03  임도헌   Modified  관리자 필터 및 액션 상태 type alias 설명 보강
 * 2026.05.08  임도헌   Modified  팔로우 액션 결과 타입을 user types로 이동
 * 2026.05.16  임도헌   Modified  팔로우 캐시 동기화용 페이지/통계 타입 추가
 * 2026.05.17  임도헌   Modified  차단 관리 모달용 차단 유저 요약 타입 추가
 * 2026.06.18  임도헌   Modified  지역 정규화 정책에 맞춰 UserProfile 지역 필드 설명 최신화
 * 2026.09.11  임도헌   Modified  통합 찜 목록 탭·페이지·개수 타입 추가
 * 2026.12.12  임도헌   Modified  CurrentUserForEdit에서 phone 필드 제거
 */

import type { Role } from "@/generated/prisma/enums";
import type { PostDetail } from "@/features/post/types";
import type { VodForGrid } from "@/features/stream/types";

// =============================================================================
// 1. Entity / UI Types
// =============================================================================

/** 유저 최소 정보 (Lite) */
export type UserLite = {
  id: number;
  username: string;
  avatar: string | null;
};

/** 차단 관리 모달에서 사용하는 차단 대상 사용자 요약 */
export interface BlockedUserSummary {
  blocked: UserLite;
}

/** 프로필 조회 결과 (상세) */
export interface UserProfile {
  id: number;
  username: string;
  avatar: string | null;
  email: string | null;
  created_at: Date;
  emailVerified: boolean;
  locationName?: string | null;
  region1?: string | null; // 지역 필터 1차 단위(카카오 1depth 또는 도 단위의 시/군)
  region2?: string | null; // 지역 필터 2차 단위(구/군, 없으면 region1)
  region3?: string | null; // 동/읍/면
  _count: {
    followers: number;
    following: number;
  };
  // Viewer Context
  isMe: boolean;
  isFollowing: boolean; // viewer -> target
  isBlocked: boolean; // viewer -> target 차단 여부
  viewerId?: number | null;
}

/**
 * 팔로우 리스트 아이템
 * - 버튼 상태 및 섹션 분리용 필드 포함
 */
export type FollowListUser = {
  id: number;
  username: string;
  avatar: string | null;

  /** 버튼(토글) 상태 SSOT: viewer -> rowUser */
  isFollowedByViewer: boolean;

  /**
   * 섹션 분리용 SSOT: owner 기준 맞팔 여부
   * (followers: owner->row, following: row->owner)
   */
  isMutualWithOwner: boolean;
};

/** 팔로우 리스트 커서 */
export type FollowListCursor = { lastId: number } | null;

/** 팔로우/언팔로우 토글 서버 액션 결과 */
export type FollowActionResult =
  | {
      success: true;
      changed: boolean;
      isFollowing: boolean;
      delta: number;
      counts: { viewerFollowing: number; targetFollowers: number };
    }
  | { success: false; error: string; code?: string };

/** 팔로우 통계 캐시 상태 */
export type FollowStatsCache = {
  isFollowing: boolean;
  followerCount: number;
  followingCount: number;
};

/** 팔로우 목록 무한스크롤 페이지 */
export type FollowListPage = {
  users: FollowListUser[];
  nextCursor: FollowListCursor;
};

/** 프로필 리뷰 아이템 */
export interface ProfileReview {
  id: number;
  rate: number;
  payload?: string | null;
  created_at: Date;
  user?: {
    id: number;
    username: string;
    avatar: string | null;
  };
  product: {
    id: number;
    title: string;
  };
}

/** 리뷰 리스트 커서 */
export type ReviewCursor = { lastCreatedAt: Date; lastId: number } | null;

/** 유저 평점 요약 */
export interface ProfileAverageRating {
  averageRating: number; // 0~5
  reviewCount: number;
}

/** 뱃지 정보 */
export type Badge = {
  id: number;
  name: string;
  icon: string;
  description: string;
};

/** 프로필 편집용 현재 유저 정보 */
export type CurrentUserForEdit = {
  id: number;
  username: string;
  email: string | null;
  avatar: string | null;
  avatarAnimated: boolean;
  github_id: string | null;
  kakao_id: string | null;
  created_at: Date;
  updated_at: Date;
  emailVerified: boolean;
  needsEmailSetup: boolean;
  needsPasswordSetup: boolean;
};

/** 관리자용 유저 리스트 아이템 타입 */
export type AdminUserItem = {
  id: number;
  username: string;
  email: string | null;
  avatar: string | null;
  role: Role;
  bannedAt: Date | null;
  created_at: Date;
  _count: {
    posts: number;
    products: number;
    reports_received: number;
  };
};

/** 관리자용 유저 리스트 응답 타입 */
export type AdminUserListResponse = {
  items: AdminUserItem[];
  total: number;
  totalPages: number;
  currentPage: number;
};

/** 관리자 유저 목록 조회 입력값 */
export type UserFilter = {
  query?: string;
  role?: Role | "ALL" | "BANNED";
  page?: number;
  limit?: number;
};

export interface AdminUserInsights {
  labels: string[];
  signupSeries: {
    name: string;
    color: string;
    values: number[];
  }[];
  statusSlices: {
    label: string;
    value: number;
    color: string;
  }[];
  summary: {
    totalUsers: number;
    todaySignups: number;
    bannedUsers: number;
    adminUsers: number;
  };
}

// =============================================================================
// 2. Action / Form State Types
// =============================================================================

/** 프로필 편집 액션의 폼 검증 및 제출 결과 */
export type EditProfileActionState = {
  success: boolean;
  errors?: {
    fieldErrors?: Record<string, string[]>;
    formErrors?: string[];
  };
};

/** 방송국 소개 수정 액션의 단순 결과 상태 */
export type ChannelDescriptionActionState = {
  success: boolean;
  error?: string;
  value?: string | null;
};

/** 비밀번호 변경 액션의 필드별 오류 상태 */
export type ChangePasswordActionState = {
  success: boolean;
  errors?: {
    currentPassword?: string[];
    password?: string[];
    confirmPassword?: string[];
    _?: string[]; // 전역 에러
  };
};
/** 관심 목록에서 선택할 콘텐츠 범위 */
export type MyLikesTab = "products" | "posts" | "recordings";

/** 찜한 시각이 포함된 게시글 목록 항목 */
export interface LikedPostListItem extends PostDetail {
  liked_at: Date | string;
}

/** 삭제 후에도 정렬 경계를 유지하는 관심 목록 복합 커서 */
export interface MyLikesCursor {
  id: number;
  likedAt: string;
}

/** 찜한 게시글 페이지 */
export interface LikedPostsPage {
  posts: LikedPostListItem[];
  nextCursor: MyLikesCursor | null;
}

/** 찜한 다시보기 페이지 */
export interface LikedRecordingsPage {
  recordings: VodForGrid[];
  nextCursor: MyLikesCursor | null;
}

/** 관심 목록 탭별 개수 */
export type MyLikesCounts = Record<MyLikesTab, number>;
