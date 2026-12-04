# V1.1.1 PC 조작 버튼 표시 수정 배포

2026-12-05 사용자 “확인 완료. 라이브 적용” 승인. 검수 소스 `59e57990b4dcd280d43fd9926ca02348a4d0afdb`의 CSS 수정만 현재 운영 V1.1.0에 승격한다. 기본 버튼 padding6px·white-space:nowrap 적용. 버튼 크기·공격 입력·하트 두 줄 표시 유지. 제품 변경은 CSS와 버전/패치노트뿐이다.

## 보존·백업·롤백

- 운영 `server/api.mjs`, `save-system.js`, `session.js`, `runner-core.js`, `combat-core.js`, `manifest.webmanifest`, `arcade-quiz.js`가 직전 커밋과 같음을 git diff로 확인했다. DB/프로필 이전·랭킹 초기화 없음.
- 직전 운영 소스 `4b7f3baed76774df156d47ff07fc69ec4058af3e`: `../../backups/live-v1.1.0-pre-1.1.1-source.tar`.
- `../../backups/live-pre-1.1.1-db.json`: records0건·sessions21건 누락/잘림 없는 읽기 전용 스냅샷. 비원자적 시점 백업이며 이후 사용 데이터는 별도. 기기별 localStorage는 중앙 내보내기가 아니며 기존 키/복구 사본 보존.
- 문제 시 직전 운영 Sites 저장버전11/V1.1.0 `appgprj_6b01a66606b08191b18e5eac7149deca~appgver_df4a41f193088191a04d91fa99ec3687` 재배포. 저장·DB를 되돌리거나 삭제하지 않는다.
- 관리실 원문 및 대문 소스는 `ops-full-pre-1.1.1.json`, `portal-pre-1.1.1-source.tar`로 별도 백업.

## 실제 검증

- 사용자 검수 확인 완료. 에이전트는 PC 로컬 브라우저320/360/399/400/800/1440px에서 점프·근거리·원거리 명칭 모두1줄·가로 넘침false 확인 및 기본1280px 스크린샷 확인. 자세한 측정은 PC-CONTROL-LABEL-FIX.md. Android 실제 기기 재검수는 미실행이며 사용자 최초 보고는 Android 미발생이다.
- 운영 체크아웃 `node scripts/build-production.cjs`, `node tests/production-release.mjs`, `node tests/inline-scripts.cjs`, `git diff --check` 통과.50자산 전체 오프라인 파일200, API 비캐시, 설치id './', 운영 저장키/기존 원문 보존 검사 통과.
- 게임 로직은 바꾸지 않아 기존500시드×10캐릭터 및4,410전투 조합을 불필요하게 재실행하지 않았다. 이번 검증 범위는 승인 CSS 승격과 운영 패키지/저장/PWA 보존이다.

배포 영수증과 공개 HTTP·대문·관리실 결과는 실행 후 추가한다.
