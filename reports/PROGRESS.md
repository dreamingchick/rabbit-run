# PHASE 0~7 개발·검수 상태 · 2026-12-03

**라이브 미배포.** 운영 Site/main/대문/개인 데이터/운영 랭킹에 쓰지 않는다. 개발 Site는 `appgprj_6b102bd42268819197de5a96fbfa773d`이며 운영 ID와 다르다. 개발 브랜치는 `development/approved-q1-q32-20261202`.

|단계|구현/변경 파일|실제 검사|남은 실패·미확인/다음 작업|
|---|---|---|---|
|0|실제 Sites/GitHub 원본 비교, 소스20파일 해시·복원, 퀴즈100문항 조사. PHASE0.md|scripts/audit-baseline.cjs, scripts/capture-public.cjs|실제 사용자 브라우저 저장·외부 클래식 서버 백업은 미확인. 라이브 적용 전에 필요|
|1|qa/runner-core.js, approved-spec.js: 500m/135%/1초 전환/3등급/정상 이탈 삭제|tests/phase1.cjs: 500시드×10종, ST17까지 8000m, 5000경로 0실패|500시드는 무한한 모든 미래 배치의 증명이 아님|
|2|qa/combat-core.js: HP/전조/공격/공유무적/교전/투사체/보류형 생성|tests/phase2.cjs: 4410조합, 쿨타임·하트·사망 경계. tests/mixed-placement.cjs 5000경로 0실패|정밀 난이도/몬스터 2마리 동시 구간 활용도와 인간 조작 체감 검수 필요|
|3|qa/save-system.js, session.js: 즉시 보상·성장·10종·하트·첫클리어|tests/phase3-save.cjs, phase-boundaries.cjs, recovery.cjs|실제 인간 수급률/성장 시간은 미측정. 자동 회피 봇은 인간 밸런스 실측 대체가 아님|
|4|qa/app.js, shell.css, review.html: 메인/상점/기록/설정/퀴즈/카운트다운/멀티포인터 처리|실제 IAB 브라우저: 시작, 2오답 교체, 3초 시작, 2m 일시정지 유지, 종료·복귀·기록, 6뷰포트 320~768 가로 넘침0, 조작80px|Android/iOS 실기기 멀티터치·잠금·설치·safe-area는 미확인|
|5|save-system.js, server/api.mjs, drizzle: 마이그레이션/복원/DB·세션·신규 랭킹|SQLite 실제 스키마 테스트 및 복구·중복·오프라인 거부 검사|서버는 범위 검사 수준. 로컬 소유권/생존/매 입력을 서버 권위로 검증하지 않음. 기존 클래식 온라인 서버는 확인되지 않았고 임의 기록 생성 안 함|
|6|qa/art-audio.js: 자체 코드형 10종/3종/8배경/9BGM·30SFX 카탈로그, 원본 토끼/크레딧 별도 보존|코드 리소스 수/캐시 검사, 브라우저 시각 스모크|**1차 코드형 검수 리소스**. 원본 A안 동급 일러스트 품질·9개 동작 전체·테마 악기·음향 실기기 검수는 미완료. 최종 아트 승인 상태 아님|
|7|tests 및 reports 증거, 빌드 운영ID 차단, 분리 검수 배포|자동 수치/시드/저장/서버/PWA/브라우저 일부 통과|**종합 QA 완료 아님.** 실기기·운영 데이터 복구·아트/사운드·서버 신뢰 게이트 남음. 라이브 승인 없음|

## 테스트 명령

검수 링크: https://pd1-bunnyrun-review-20261202.snugbrink3.chatgpt.site (소유자 전용 로그인). 별도 D1 DB 배포 후 실제 브라우저 랭킹 조회 성공. 운영 Site는 읽기 전용 재조회 결과 버전8 유지. GitHub 검수 브랜치 저장 완료. 첫 검수 배포 소스 커밋은 `4c312c86af9b2da94c48529a879823c8f63d9929`이며 이후 수정본의 정확한 해시는 Git 이력을 따른다.

후속 보완: 캐릭터 9동작의 코드형 포즈·종류별 꼬리·하트·기쁨 및 소멸 이펙트, 30종 효과음 이벤트 연결, 사망 직후 전투음 재시작 차단. `/qa/resources.html`에서 비교 가능. `tests/resources.cjs`의 렌더링 수치·효과음6개 제한 검사는 통과했으나 지각 품질 검사는 아니다. `tests/server.mjs`에 상위100 밖 내 순위·동점·전체 중복 제거를 추가해 통과했다.

로컬 PWA 캐시 업데이트를 실제 브라우저에서 적용하여 재화25/최고314m가 유지됨을 확인했다. 이전 캐시를 사용하는 비교판의 신규 함수 누락 오류는 업데이트 적용 후 재현되지 않았다. 실제 모바일 구버전 업데이트는 별도 검수 대상이다.

`node tests/phase1.cjs`, `node tests/phase2.cjs`, `node tests/phase3-save.cjs`, `node tests/phase-boundaries.cjs`, `node tests/recovery.cjs`, `node tests/mixed-placement.cjs`, `node tests/server.mjs`, `node scripts/build-review.cjs`, `node tests/artifact.mjs`.

## 브라우저 증거와 범위
IAB 데스크톱 브라우저에서 320×568, 360×640, 375×667, 390×844, 412×915, 768×1024 viewport override를 사용했다. 메인과 플레이에서 가로 넘침 없음, 점프/공격 버튼80×80 및 화면 내부 배치를 DOM 실측. 이는 실제 Android/iOS 기기 검수가 아니다. 콘솔 오류 0건을 확인한 구간은 시작·플레이 스모크에 한정한다. 실사용자 데이터로 마이그레이션하지 않았으며 검수 origin의 데이터만 생성했다.

## 라이브 배포 게이트
사용자의 명시적 배포 승인, 실제 운영 데이터 백업/복원 확인, 실기기/최종 아트/음원 QA, 서버 검증 한계 수용 및 보완, 패치노트·대문·관리실 동기화와 롤백 계획을 충족한 뒤에만 운영 반영한다. 현재 게이트는 닫혀 있다.

## 챠챠 배경 재사용
사용자 프로젝트의 실제 paintCountryside 도형·색감·흐림/캐시를 재사용해 기존8테마를 구성했다. 상세 출처와 범위는 CHACHA-BACKGROUND-REFERENCE.md. backgrounds/background-cache/resources/artifact 검사가 통과했다. 챠챠 원본 및 운영 파일은 수정하지 않았다. 최종 아트 및 모바일 실기기 성능 승인은 별도다.

## 남은8종 스킨 및 전용 동작
고양이부터8종 새 일러스트와 토끼/쥐 전투 보충 시트를 반영했다. SKIN-REMAKE-2.md에 원본·프롬프트·630렌더 검사·브라우저 결과 및 돼지 저알파 잔여/실기기 미확인을 구분했다. 플레이어 그림은 임시 도형에서 일러스트로 교체됐지만, 몬스터/음원 최종 품질과 실기기·운영 게이트는 여전히 남는다.

## 몬스터·소품 일러스트 반영
3종×20프레임과 장애물6종·당근2종을 연결했다. WORLD-ART-REVISION.md에 실제 검사와 미확인 범위를 기록했다. 전용 /qa/world-art.html에서 확인한다. 확정 수치·시뮬레이션·저장은 변경하지 않았다. 최종 미술 및 실기기 승인은 별도다.
