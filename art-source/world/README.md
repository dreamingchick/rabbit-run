# 몬스터·소품 일러스트 원본

OpenAI ImageGen으로 기존 A안 토끼를 참고해 제작한 1차 검수본. 원본 PNG와 생성 프롬프트를 함께 보존한다. 외부 게임 이미지 사용 없음. 최종 미술 승인 전.

- slime-v1.png / slime-prompt.txt: 슬라임 20프레임
- zombie-v1.png / zombie-prompt.txt: 비유혈 좀비 20프레임
- poop-v1.png / poop-prompt.txt: 익살스러운 똥 몬스터 20프레임
- props-v1.png / props-prompt.txt: 4열×2행, 바위 소·중·대·일반 당근 / 나무토막 소·중·대·황금 당근

몬스터 순서: 이동6, 전조4, 공격4, 피격2, 소멸4. 게임은 해당 상태의 실제 시간으로 프레임을 선택한다. 소멸은 기존 kill 이벤트의 종류를 사용한다.

`scripts/create-world-art-manifest.cjs`는 소스의 보이는 연결 요소를 분석해 프레임 사각형을 기록한다. `scripts/prepare-world-art.py`는 배포용 WebP q98을 만들며 크기·알파 완전 일치와 가시 RGB PSNR≥35를 검증한다. PNG 자체를 재가공하거나 덮어쓰지 않는다. 실제 결과는 reports/world-art-delivery.json.
