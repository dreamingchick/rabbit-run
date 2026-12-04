# 현재 라이브: v1.1.1 (2026-12-05)

사용자 “확인 완료. 라이브 적용” 승인으로 PC 버튼 줄바꿈 수정을 운영 Sites 저장버전12로 반영했다. 운영 소스 `b6c716e8e097c88202847f174402230746d60687`, 대문 저장버전17, 관리실 dad-bunny revision6. 승인 CSS의 공개 HTTP 일치 및 버전/PWA/랭킹 API 확인. 저장·게임 로직 변경 없음. 이번 직전 롤백은 저장버전11/V1.1.0이다. 상세 `../../release/.sites-checkout/reports/LIVE-RELEASE-1.1.1.md`.

---

# 이전 기록: v1.1.0 (2026-12-04)

사용자 “라이브 반영해줘” 승인으로 수집 위치70/30과 하트 버튼 두 줄 표시를 운영에 반영했다. 운영 Sites 저장버전11, 배포 소스 `eac1d3785e6710296a2a55350074157c51cecf52`, GitHub main은 배포 결과 문서 커밋 `4b7f3ba`까지 보존했다. 대문 저장버전16 및 관리실 dad-bunny revision5 동기화 완료. 공개 HTTP 새 버전/자산/랭킹 API 확인, 실제 기기 검수는 미확인. 이 development는 검수 환경으로 유지한다. 상세 보고는 `../../release/.sites-checkout/reports/LIVE-RELEASE-1.1.0.md`, 영수증은 `../../backups/live-release-1.1.0-receipt.json`. 롤백은 이번 직전 운영 저장버전10/V1.0.0이며 DB/기기 저장은 유지한다.

---

# 이전 기록: v1.0.0 라이브 배포 완료

사용자 명시 승인: “좋아. 패치노트 제작해서 라이브 배포하도록 해.”

- 운영 게임: https://bunny-meadow-run-sm-1121.snugbrink3.chatgpt.site
- 패치노트: /patch-notes.html / 기존 앱 업데이트: /update.html
- 최종 운영/GitHub main 소스:320d967027fd76e862d3176e701b5066b8138946. 운영용 checkout은 ../release/.sites-checkout이며, 이 development는 별도 비공개 검수 환경으로 계속 유지한다.
- 대문은 v1.0.0으로 동기화(Sites 버전15), 관리실 dad-bunny의 버전/기능/소스 및 배포 전·후 확인 이력 저장 완료. 확인하지 않은 개별 실기기 체크리스트는 임의 통과하지 않았다.
- 운영 v8 소스20/20파일을 백업에서 복원해 Git바이트 SHA256 일치. 기존 브라우저 원문 키 보존, 최초 이전 전 복구 사본 저장/재조회 및 quota실패 차단. 새 운영DB sessions/records는 검수DB와 분리하며 기존DB가 없었음을 배포 전 확인했다.
- 운영용 이전/저장/복구/PWA identity/전체캐시 검사는 통과. 게임 수치는 검수 소스be7867c와 바이트 일치하여 기존15,000경로/4,410조합 결과를 재사용했다.
- 공개 IAB 브라우저에서 패치노트/메인/업데이트/오프라인 준비/랭킹 조회, 퀴즈→플레이→일시정지→메인과59m기록 유지 확인. 최종 공개 안내 문구 정리 뒤 재확인했다. 허위 온라인 랭킹 기록 생성 없음.
- 롤백은 기존 Sites 저장버전8로 복귀. 새 저장/DB를 삭제하거나 기존 키에 역덮어쓰지 않는다. 상세 원본 백업·롤백 계획은 ../release/.sites-checkout/reports/LIVE-RELEASE-1.0.0.md, 배포영수증은 ../backups/live-release-1.0.0-receipt.json.
