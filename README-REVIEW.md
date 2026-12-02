# PD1-bunnyrun 개발 검수

운영과 분리된 검수 브랜치: `development/approved-q1-q32-20261202`.
검수 전용 Site: `appgprj_6b102bd42268819197de5a96fbfa773d`.
운영 배포 승인은 없으며 운영 Site 및 GitHub main에는 반영하지 않는다.

확정 사양은 GAME_DESIGN.md, BALANCE_SPEC.md, UI_UX_SPEC.md, ART_AUDIO_SPEC.md를 따른다. 추가 승인 사항은 reports/APPROVALS.md, 단계별 실제 결과와 미확인은 reports/PROGRESS.md에 기록한다.

`node scripts/build-review.cjs`로 검수 Worker를 만든다. `node scripts/serve-review.mjs`는 별도 로컬 SQLite를 사용하는 개발 서버다. `tests/`의 수치·시드·저장·서버·오프라인 검사는 reports/PROGRESS.md의 명령으로 실행한다. 생성물과 DB는 Git에서 제외한다.

현재 아트/음원은 1차 코드형 검수 리소스이며 최종 품질 승인이 아니다. 실제 Android/iOS 설치·멀티터치 검수, 실제 운영 데이터 복원 및 외부 클래식 랭킹 확인은 미완료다. 서버는 제출 범위와 중복을 검사하지만 모든 입력·생존·소유권을 서버에서 재연하지 않는다.
