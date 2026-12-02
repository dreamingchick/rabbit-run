# PHASE 0 · 2026-12-02

운영 변경 없이 조사했다. 운영 Site는 `appgprj_6b01a66606b08191b18e5eac7149deca`, URL은 `https://bunny-meadow-run-sm-1121.snugbrink3.chatgpt.site`, 조회 당시 저장 버전 8이다.

운영 소스: `../baseline/site/.sites-checkout`, commit `5a6928240a71e72d148edee6fd069f09779cf07b`. 정적 dist이며 Worker/DB 바인딩은 없다. GitHub 원본 `dreamingchick/rabbit-run` main은 `2fe1bf2d8589ab7acada3a753e341dddff50c985`. 운영에만 arcade-quiz.js/css가 있고 game/index/sw도 다르다. 개발 브랜치 `development/approved-q1-q32-20261202`에 운영 정적 소스를 가져왔다. 운영 프로젝트 ID는 개발 설정에 복사하지 않았다.

대문 복귀 URL은 `https://dads-arcade.snugbrink3.chatgpt.site/`. 현재 게임 소스에서 온라인 랭킹 API·서버 스키마·관리실 저장소는 확인되지 않았다. 외부 클래식 서버가 없다고 단정하지 않는다. 새 서버는 승인받은 별도 검수 환경에만 구성한다.

실측 소스 상수: 속도 300px/s, 중력1700, 점프초속도640, 18px/m, 충돌 가로 -17~+31 (W48). 체공 약 .75294초, 최대 높이120.4706. 점프1회, 홀드에 따른 높이 변경 없음. 기존 바위/나무토막은 w34~49, h30~46이고 등급 구분 없음.

저장 키는 bunny-run-best, bunny-run-traits-v2, 이전 bunny-run-economy-v1이다. 운영 브라우저의 개인 저장 내용은 접근하지 않았으며 실제 사용자 데이터 백업·복원은 미확인이다. 소스 20파일은 SHA256 목록 작성 후 별도 경로에 복원하여 20/20 해시 일치를 확인했다. `../../backups/source-manifest.json` 및 `reports/phase0-evidence.json` 참조. 이는 **소스 복원** 증거이며 개인 저장·서버 랭킹 백업 증거가 아니다.

퀴즈 문제은행은 실제 100문항이며 ID 중복·정답 범위 오류 없음. 현행은 from=dads-arcade일 때만 퀴즈를 요구한다. 신규 검수판은 모든 시작·재시작에 적용한다.

과거 버전에는 높은 길 생성 때 기존 장애물을 지우던 코드가 있었으나 현재 운영 spawnHighZone에는 그 삭제가 없다. 현행 소멸 문제가 재현됐다고 주장하지 않는다. 새 런타임의 개체 삭제는 정상 화면 이탈로만 제한하고 수명 로그로 검증한다.

기존 GitHub 테스트를 운영 파일에 붙이면 CRLF 문자열 치환 실패로 테스트 훅이 생성되지 않는다. 원본 게임과 하네스 실패를 분리하고, 개발 검사에서 줄바꿈 정규화 후 재실행한다. 실제 Android/iOS·설치형 검수 및 운영 데이터 백업은 배포 게이트에 남겨둔다.

운영 main·랭킹·대문·개인 저장을 변경하지 않았다. 검수 프로젝트는 별도 origin·저장 namespace·DB를 사용한다. PHASE1의 러닝 시드 검사는 전투 혼합 배치나 최종 PHASE7 통과와 동일하지 않다.
