# 버니 런 V1.1.0 라이브 배포

사용자 승인: “라이브 반영해줘”. 승인된 검수 소스 `a4334f60a10fadc5b353f0a61aaae5a4ccde81a9`의 수집 위치70/30 및 하트 버튼 표시를 현재 운영 V1.0.0에 승격한다. 기존 운영용 UI·저장·API·퀴즈·PWA 식별자는 보존한다. 버전은1.1.0으로 기록한다.

## 변경

- 개별 필드 아이템 지면70%/공중30%, 일반·황금 공통. 기존 종류·수·주기·보상 및 안전 보류 유지.
- 하트 버튼64×64, 보유량/남은 횟수 고정 두 줄. 효과·사용 제한은 유지.
- 메인/크레딧/HTTP/release.json 버전, 패치노트 갱신. V1.0.0 패치노트 이력 유지.
- 운영 `server/api.mjs`, `save-system.js`, `manifest.webmanifest`, `arcade-quiz.js`는 배포 전 기준 커밋과 동일하다. DB 스키마/운영 프로필 이전·랭킹 초기화 없음.

## 백업·롤백

- 직전 운영 Sites 저장버전10: `appgprj_6b01a66606b08191b18e5eac7149deca~appgver_44c3672763c48191945644bac688a5b5`.
- 직전 운영 소스 `320d967027fd76e862d3176e701b5066b8138946`를 `../../backups/live-v1.0.0-pre-1.1.0-source.tar`로 보존.
- `../../backups/live-pre-1.1.0-db.json`: 운영 records0건·sessions17건, 누락/잘림 없는 읽기 전용 스냅샷. 살아 있는 DB의 비원자적 시점 백업이며 이후 사용자 변경은 별도다. 브라우저별 저장 원문은 중앙에서 내보낼 수 없고 기존 기기 키/복구 사본을 그대로 유지한다.
- 문제 시 위 **저장버전10/V1.0.0** 재배포. 이번 변경에는 DB 이전이 없으므로 저장/DB를 삭제·초기화하거나 과거 상태로 덮어쓰지 않는다. 과거 v0.5/저장버전8은 이번 롤백 대상이 아니다.

## 검사

- 검수의500시드×10캐릭터 회피/공격 각각5000경로 및 실제 배치 분포·도달성 검사는 같은 `session.js`/`shell.css`이므로 해당 증거를 재사용한다. 실제 생성 지면70.182%/공격 병행70.253%, 실패0. 수집량과 등장 이력의 간접 변화는 ITEM-PLACEMENT-7030.md에 공개했다.
- 운영 체크아웃에서 `node tests/phase2.cjs`(4,410조합), `phase3-save.cjs`, `recovery.cjs`, `inline-scripts.cjs`, `scripts/build-production.cjs`, `tests/production-release.mjs`를 실제 실행해 통과했다.
- 새 하트 문구 식을 실행해 `1개\n남은 2회`가 정확히 두 줄임을 확인했다. 브라우저 실제 픽셀 배치 검사는 아니다.
- 새 운영 Worker50자산 전체 오프라인 파일200, API 캐시 제외, 설치id './', 운영 저장키/원본 보존·복구사본·quota 차단 통과.
- 실제 Android/iOS·설치PWA·멀티터치·음향/시각 체감은 미확인이다. 이전 빌드의 실기기 검수를 이번 버전 통과로 전용하지 않는다.

## 실제 배포 결과

- 운영 Sites 저장버전11, 소스 `eac1d3785e6710296a2a55350074157c51cecf52`, 배포 `appgdep_6b12bf5c33c481918cc4e268ed96364f` **succeeded**.
- 운영 URL https://bunny-meadow-run-sm-1121.snugbrink3.chatgpt.site . 공개 HTTP 메인·release.json·패치노트·SW·manifest·session/app/CSS·랭킹 API9경로200 확인. 버전1.1.0 및 새 배치/하트 코드·기존 설치id·캐시 해시 확인. 랭킹0건(허위 기록 생성 안 함).
- GitHub 운영 main에 동일 소스 저장. 개발·검수 브랜치와 별도 유지.
- 아빠네 오락실 대문 저장버전16, 소스 `6ea1640a6becab927fe363dcd5d28fa4dcd8759b`, 배포 `appgdep_6b12bfd0cb908191b1aaad1abaf3d449` **succeeded**. 버전1.1.0과 지면 당근/하트 표시 안내 갱신.
- 관리실 dad-bunny 버전1.1.0, revision5, 새 배포 이력 추가. 기존7개 개별 검수·문제 기록과 다른16게임은 원문 비교 보존 확인. 관리실 소스 자체는 변경하지 않음. 네이티브 표 조회는 긴 값 잘림이 있어 소유자용 API로 전체17게임을 백업한 후 낙관적 revision 검증으로 저장했다. 최초 인증 헤더 형식 오류401 후 올바른 Bearer 형식으로 재실행 성공.
- 백업 `../../backups/ops-full-pre-1.1.0.json`, `ops-immediate-pre-1.1.0.json`, `ops-post-1.1.0.json`, `portal-pre-1.1.0-source.tar`; 배포 영수증 `live-release-1.1.0-receipt.json`.
- 기존 설치 앱에서 예전 화면이 보이면 `/update.html`의 “새 버전 확인·적용”으로 업데이트한다. 사이트 저장소를 지울 필요 없음.
- 원격 HTTP/네이티브 배포 검증 완료와 실제 브라우저/기기 검수는 구분한다. 후자는 미확인이다.
