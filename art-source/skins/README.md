# 일러스트 스킨 원본·프롬프트

Built-in image_gen으로 제작했다. CLI/API 대체 생성은 사용하지 않았다. 기존 토끼 PNG는 수정하지 않았다.

선택 원본: cat-v2.png, monkey-v1.png, pig-v1.png, dog-v1.png, crab-v1.png, turtle-v1.png, hamster-v1.png, guineaPig-v2.png (각36칸), rabbit-combat-v1.png 및 mouse-combat-v1.png (각20칸). 기존 토끼/쥐 기본12칸은 bunny-run/dist/assets의 원본을 유지한다.

각 종의 최초 생성 프롬프트는 `종이름-prompt.txt`, 보충 동작은 rabbit-combat-prompt.txt와 mouse-combat-prompt.txt이다. 고양이v2는 동일36포즈를 각 칸 안에서20% 축소하고15% 여백을 두도록 편집했다. 기니피그v2는 동일36포즈를18% 축소하고15% 여백을 두도록 편집했다. 해당 편집은 image_gen을 사용했다. cat-v1과 guineaPig-v1은 여백 미달의 이전 시안이며, pig-v2는 투명 영역이 악화되어 채택하지 않았다.

웹 파일: ../../bunny-run/dist/assets/*-illustrated-v1.webp. `scripts/prepare-skins.py`는 원본을 보관한 채 크기 변경 없이 WebP 품질98로 변환하고 알파 채널의 완전 일치 및 보이는 RGB의 PSNR을 검증한다. 이미지 디자인·배경 제거를 코드로 대체하지 않았다. 원본 PNG를 덮어쓰거나 삭제하지 않는다.

크롭: scripts/create-skin-manifest.cjs가 연결된 본체의 경계에6px 여백을 더한 좌표를 생성한다. 그림이 균등 격자를 조금 넘더라도 다음 칸에서 귀를 잘라 가져오지 않도록 한다. 실제 표시 픽셀은 선택된 원본의 크롭을 그대로 사용한다.

최종 미술 승인은 별도다. 실제 기기의 색상·메모리·연속 동작은 미확인이다.
