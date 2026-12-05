# 버니 런 v1.2.0 성장 통합 라이브 배포

2026-12-05 사용자 “좋아. 라이브 배포 해줘” 승인. 검수 Sites 저장버전18/소스1d4206d34c5a812cedda2202782443ade1510f99의 성장·전투 통합과 모든 높은 길 전용10개(길 바닥7/공중3)를 운영에 승격한다. 생산용 정체성·저장 namespace·랭킹 cookie·문구와 빌드만 변환한다. 기존 변경 중인 release/.sites-checkout 문서는 건드리지 않고 release-growth/.sites-checkout에서 작업했다.

## 데이터 보존과 복구

- 운영 V1.1.1/Sites 저장버전12, 소스b6c716e8e097c88202847f174402230746d60687의 전체 소스 tar: 프로젝트 루트 backups/live-v1.1.1-pre-1.2.0-source.tar.
- backups/live-pre-1.2.0-db.json: records0행/sessions27행, 누락/잘림 없는 읽기 전용 비원자적 스냅샷. 검수DB를 운영에 복사하지 않는다.
- 기존 pd1-bunnyrun:profile-v3 및 그 백업은 읽기 전용으로 남기고 profile-growth-v1에 계승. 원문과 이전 규칙 best/characters/recent를 보존. 재화/스킬/하트/친구/설정/누적은 유지. 기존 코인 중복 합산 없음, 실제 속도/점프 구매 및 선택 레벨 계승.
- 기존 주 프로필이 손상되고 기존 :backup이 유효하면 양쪽 원문을 보존해 복구사본으로 이전한다. quota/readback 실패는 진행을 차단한다. 기기별 localStorage 복구 사본은 중앙 백업이 아니며 모든 기기의 저장상태를 원격 검증할 수 없다.
- 새 growth_sessions/growth_records만 추가. 기존 records/sessions는 유지, 이전 클라이언트의 무규칙 API 요청도 기존 규칙으로 처리한다.
- pd1_player 쿠키, manifest id/start_url/scope './', 기존 v1캐시 계열과 서비스워커 경로 /sw.js 유지. terrain과growth spec을 오프라인 캐시에 포함한다.
- 직전 복구 버전: appgprj_6b01a66606b08191b18e5eac7149deca~appgver_2b8cb69e12808191a0043b3ce447f356 . 긴급 바이너리 복귀 시 DB/새 프로필은 삭제하지 않는다. 구 버전은 성장 프로필을 읽지 못해 당시 재화로 보일 수 있으므로 저장 호환성을 유지하는 전진 수정 우선. 구·신 앱 탭 동시 사용은 원본과 성장 키가 달라 구 탭에서 이후 쌓인 재화를 자동 병합하지 않는다.

## 검증 범위

- 운영 생산패키지51자산 전체 오프라인 응답·terrain/G 로드 순서·안정된 cookie·저장 migration/손상본 복구/오류차단·모의 UI·실제 SQLite 서버 검사·inline 구문 및diff check 통과.
- 검수와 운영의 session/runner/combat/growth spec/shell/terrain/퀴즈는 줄바꿈 정규화 후 동일. production manifest는 종전 identity 그대로 보존. 새로운 게임 규칙을 임의 변경하지 않았다.
- 직전 검수의500시드×10캐릭터 회피5000/공격5000 실패0 및4410전투조합 통과, 자연 플랫폼5000경로19139길 전부10개7:3. 논리 코드가 같아 무의미한 반복 재실행은 생략했다.
- Android/iOS·멀티터치·실기기 설치·오프라인 체감·음향은 미확인. 사용자의 검수/배포 승인과 에이전트의 실기기 검증을 구분한다. 랭킹은 시간/거리/기본통계 검증이며 소유권/생존 완전 권위가 아니다.

## 배포 후 관측

- 운영 Sites13 소스d725910de781adc1f39d705c9a4c9fadc3f6ea3e, 배포appgdep_6b13d68a174881918a216b1c923f865b succeeded. 공개13경로200, session/save/growth/terrain4파일 소스 일치. API production·liveWrites:true·신/구 규칙 확인.
- 기존 records0행/sessions27행은 백업과 동일. 성장 테이블2개만 추가. 공개 랭킹에 허위 제출/기록을 만들지 않음.
- 대문 Sites18 소스057b77cd6d302d4520a4dfdb1119a0854f93bddd, 배포appgdep_6b13d6d1b91c8191abc397d850135e48 succeeded. 공개 버전/안내200.
- 관리실 dad-bunny1.2.0/revision7 저장 후 재조회, 기존 검수/문제 및 다른16게임 원문 보존. backups/ops-full-pre-1.2.0.json, ops-immediate-pre-1.2.0.json, ops-post-1.2.0.json 참조.
- 영수증 backups/live-release-1.2.0-receipt.json. 위 확인은 HTTP/자동 검사이며 실제 모바일 미확인 한계는 그대로다. 검수 원본과 직전 복구 자료는 보존한다.
