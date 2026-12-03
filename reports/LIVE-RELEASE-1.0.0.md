# 버니 런 v1.0.0 운영 배포

사용자의 “좋아. 패치노트 제작해서 라이브 배포하도록 해.”를 명시적 운영 배포 승인으로 기록한다. 검수 완료는 사용자가 보고했다. 에이전트가 직접 모든 Android/iOS 실기기 검수를 수행했다고 표현하지 않는다.

검수 소스 be7867ce62e8021a7ee03901e4faefb6c76fbc03의 러닝/전투/렌더링을 승격한다. 이번 변경은 운영용 메인/크레딧/패치노트/버전 표시, 운영 namespace, 사전 복구 사본, 별도 운영 랭킹DB, 기존 PWA 식별자/서비스워커 경로 연결이다. 확정 게임 수치와 캐릭터 배율은 추가 변경하지 않는다.

## 데이터 보존과 복구
- 기존 운영은 정적 Site이며 배포 전 DB binding/table이 없음을 Sites read_database_overview로 확인했다. 신규 운영DB는 검수DB에서 복제하지 않으며 새 sessions/records 스키마만 생성한다. 기존 온라인 랭킹 초기화/백필을 수행하지 않는다.
- 기존 bunny-run-best/bunny-run-traits-v2/bunny-run-economy-v1은 읽기만 한다. 새 pd1-bunnyrun:profile-v3로 코인을1:1복사하고, 클래식 원문/특성/최고 기록을 함께 보존한다. 새 프로필은 기본 토끼/공격Lv0이다. 이전 승인된 이전 기준을 따른다.
- 각 브라우저에서 최초 이전 전 pd1-bunnyrun:legacy-backup-v1:<원문체크섬>에 원문 복구 사본을 저장·재조회한 후 이전한다. quota/무결성 실패는 원본을 유지하고 새 진행을 차단한다. 모든 사용자의 기기 저장을 중앙에서 내보냈다는 뜻이 아니다. 공개 패치노트에 기기별 저장/JSON백업/이전 기준을 명시했다.
- 운영 소스5a6928240a71e72d148edee6fd069f09779cf07b는 workspace/backups/production-v8-exact-source.tar에 보관했고 restore-v8-exact에 복원해20/20 Git 바이트SHA256 일치를 확인했다. 처음 archive의 Windows 줄바꿈 변환 및 검증 출력버퍼 한도를 발견해 원본 LF/큰 버퍼로 보완했다.
- 관리실 변경 전 아빠네 오락실4게임의 전체 기록을 내보내 backups/dads-game-records-pre-v1.json에 보존했다. 대문 소스도 backups/portal-pre-v1-source.tar에 보존했다.

## 롤백
운영 문제가 있으면 기존 saved version `appgprj_6b01a66606b08191b18e5eac7149deca~appgver_54d41c7338f081918f1c52b08b5acf4c`(버전8)을 동일 운영 Site에 재배포한다. 원본 저장키가 남아 있어 기존 게임으로 복귀 가능하다. 새 프로필/운영DB는 지우거나 원본 키에 역으로 덮어쓰지 않는다. 새 모험에서 변한 재화는 v0.5에 역반영하지 않고 v1 저장/백업으로 보존한다. 신규 DB 스키마를 drop/초기화하지 않는다. 대문 버전 표시는 원본 소스로 복구하고 관리실 이전 기록은 보관된 JSON을 기준으로 복구한다.

## 실제 검사
- tests/production-release.mjs: 운영키 분리, 원본 키 보존, 사전복구사본·중복 방지, quota차단, 기존manifest id, 공개메인/패치노트/크레딧/업데이트, 전체 오프라인 파일, API 캐시 제외, QA상태 비공개 통과.
- tests/phase3-save.cjs / recovery.cjs: 이전/재화/기록/복원·오류 회귀 통과. tests/inline-scripts.cjs 구문 검사 통과.
- 원래500시드×10캐릭터 러닝5000/회피혼합5000/공격혼합5000,전투4410조합 검사는 동일 물리 소스의 기존 통과 증거를 재사용했다.
- 로컬 운영 Worker 메인 v1.0.0 및 패치노트 실제 브라우저 표시/업데이트/오프라인 준비 완료를 확인했다. 전체실기기와 실제 사용자 기기 저장 내용은 별도이며, 신규 랭킹 검증은 세션·수치 범위 수준으로 완전한 부정기록 방지가 아니다.

공개 URL https://bunny-meadow-run-sm-1121.snugbrink3.chatgpt.site
패치노트 /patch-notes.html, 업데이트 /update.html. 기존 설치 id './' 유지. 공개 범위 변경 없음.
