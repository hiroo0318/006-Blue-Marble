# 작업 인계 보관 기록

### 2026-12-26 · Claude Code · 인수 창 기본 동작 변경

- 완료: 인수 창에서 스페이스바가 인수하지 않기를 실행하게 하고 두 버튼의 강조를 같게 했다. 규칙 문서를 맞췄다.
- 검증: 브라우저에서 통행료 지불 뒤 스페이스바를 연달아 누른 경우와 인수 버튼을 누른 경우를 확인했다.
- 미해결 및 다음 단계: 프로젝트 현황의 미확정 항목을 참조한다.

### 2026-12-26 · Claude Code · 더블일 때 스페이스바 동작 변경

- 완료: 더블로 다시 굴릴 수 있으면 스페이스바가 주사위를 굴리게 하고 규칙 문서를 맞췄다.
- 검증: 브라우저에서 실제 스페이스바로 더블과 일반 턴 마무리를 확인했다.
- 미해결 및 다음 단계: 프로젝트 현황의 미확정 항목을 참조한다.

### 2026-12-26 · Claude Code · 시안과 실물 칸 순서 게임 반영

- 완료: `game.js`, `styles.css`, `index.html`에 2차 시안의 화면과 실물 칸 순서를 적용했다. 우측 패널을 없애고 모든 진행을 중앙 창으로 옮겼으며, 구매 창에 도시증서를, 통행료 창에 계산 내역을 넣었다. 이전 순서의 저장 게임을 옮기는 처리를 추가했다. 주사위·동전·거래·공격 효과는 유지했다.
- 검증: 브라우저 1366×768과 1920×1080에서 2~4인 개인전과 팀전을 자동으로 진행해 오류, 멈춤, 잔액 불일치, 계산서 합계, 화면 넘침을 검사했다. 저장 게임 이전, 지정 이동 카드, 할인·면제, 실제 스페이스바 입력, 되돌리기, 제한 시간 종료를 확인했다. 목적지 선택 창이 오른쪽 위 모서리의 말 가장자리에 드물게 닿는다. 모션 줄이기 설정과 가족 플레이는 이번에 확인하지 않았다.
- 미해결 및 다음 단계: 프로젝트 현황의 미확정 항목을 참조한다. 가족 플레이테스트 후 3D 효과 적용 여부를 정한다.

### 2026-12-26 · Claude Code · PC 디자인 시안 2차

- 완료: `design-review-v2.html`을 추가했다. 이후 요청에 따라 32칸 크기를 통일하고 모서리 그림 칸을 되살렸으며, 우측 패널을 없애고 버튼과 계산서를 중앙으로 옮겼다. 구매 창에 실물 형식의 도시증서를 넣고, 칸이나 자리의 증서를 누르면 해당 증서가 열리게 했다. 그림은 시안 파일에 포함했다. 칸 크기, 상시 상태 표시, 통행료 계산 내역, 도시 선택, 동전 게임, 팀전 장면과 칸 순서 비교를 담았다. 1차 시안과 실제 게임 코드는 수정하지 않았다.
- 검증: 브라우저 1366×768과 1920×1080에서 일곱 장면·두 모드·두 칸 순서의 넘침과 말 가림을 검사했다. 한 자리의 증서가 8장을 넘는 경우와 가족 플레이테스트는 확인하지 않았다.
- 미해결 및 다음 단계: 시안 승인은 프로젝트 현황을 참조한다. → CONTEXT 반영

### 2026-12-26 · Codex · 사방 좌석 디자인 시안

- 완료: 디자인 검토 HTML과 Gamma 문서에 사방 고정 좌석을 반영했다. 2번이 4번에게 내는 통행료 예시에서 양쪽 잔액을 각자 자리에서 갱신한다. 실제 게임은 기존 배치를 유지한다.
- 검증: HTML 구조, 32칸, 네 좌석, 도시 증서 8장, 보관 카드와 정산 전후 잔액을 검사했다. Gamma 첫 장과 검토 기준을 확인했다. 실제 브라우저 배치는 확인하지 못했다.
- 미해결 및 다음 단계: 프로젝트 현황의 미확정 항목을 참조한다. 가족 플레이테스트에서 증서가 늘어날 때 네 자리의 가독성을 확인한다.

### 2026-12-26 · Codex · 포춘카드 진행 간소화와 게임판 범례 이동

- 완료: 지정 이동 카드의 별도 말 이동과 세금 확인 단계를 없앴다. 대상 선택이 필요한 카드는 뽑는 즉시 후보를 열고, 선택지가 없는 경우에는 차례를 마무리한다. 말과 소유 깃발·건물 범례를 게임 메뉴 아래로 옮겼다.
- 검증: Node와 모의 DOM에서 카드 이동 여섯 경로, 스페이스바 납부, 월급 경유, 잔액 부족, 대상 선택 및 방어, 저장 게임 복구, 준비·진행 화면의 범례를 확인했다. 실제 브라우저 배치는 확인하지 못했다.
- 미해결 및 다음 단계: 프로젝트 현황의 미확정 항목을 참조한다. 가족 플레이테스트에서 작은 화면의 메뉴 스크롤과 범례 배치를 확인한다.

### 2026-12-21 · Codex · 상대 땅 통행료 확인 단계 제거

- 완료: 상대 땅에 도착하면 곧바로 납부 화면을 표시한다. 기존 도착 상태로 저장한 게임도 같은 화면으로 이어진다.
- 검증: Node에서 클릭·스페이스바 1회 납부, 납부 전 잔액 유지, 할인과 부족 잔액, 기존 저장 상태를 확인했다. 실제 브라우저 화면은 확인하지 못했다.

### 2026-12-21 · Codex · 통행료 납부 전 소유자 표시

- 완료: 보드 중앙과 진행 패널에 방문자와 소유자의 초상화, 도시, 통행료를 표시했다. 도착 칸의 소유자 표지와 소유자 자리·증서 강조를 정산까지 유지한다.
- 검증: Node에서 1번이 3번 소유 상파울로에 도착하는 경우의 48만 마블 표시, 지불 전 잔액 유지, 할인 적용, 팀전·면제·세금 구분, 정산 후 표시 해제를 검사했다. 실제 브라우저 배치는 확인하지 못했다.

### 2026-12-21 · Codex · 거래와 포춘 카드 연출

- 완료: 마블과 증서의 이동, 공격 대상과 방어 성공, 통행료 면제·할인을 보드와 우측 진행 영역에 표시했다. 팀 거래는 공동 잔액 단위에서 한 번 표시한다.
- 검증: Node에서 거래 경로와 애니메이션 좌표, 팀 자리, 공격 성공과 방어, 도시 교환, 모션 줄이기 및 주요 게임 흐름을 확인했다. 실제 로컬 브라우저 애니메이션은 확인하지 못했다.

### 2026-12-21 · Codex · 게임 옵션·보드 선택·자리 정렬

- 완료: 공격 카드, 제한 시간, 독점 즉시 승리를 시작 옵션에 추가했다. 축전·여행·건설·포춘의 도시 선택을 보드 칸과 중앙 카드로 옮겼다. 데스크톱 우측 조작 영역의 윗선을 위쪽 플레이어에 맞추고, 4인 좌석을 시계 방향으로 배치했다.
- 검증: Node로 공격 카드 제외, 제한 시간 종료와 팀 동률, 독점 해제, 후보 도시와 확정 흐름, 자리 및 턴 순서를 검사했다. Safari에서 시각적 정렬은 직접 확인하지 못했다.

### 2026-12-21 · Codex · 플레이어 캐릭터 4종

- 완료: 내장 ImageGen으로 만든 투명 초상화 4종을 `assets/player-1-green.webp`부터 `assets/player-4-violet.webp`까지 저장했다. 이름 입력, 보드 말, 자리와 현재 차례 표시에 플레이어 번호와 같은 캐릭터를 연결했다.
- 검증: 네 WebP의 해상도·투명도와 코드 경로를 확인했다. 기존 Node 게임 검증을 다시 실행했다.
- 이미지 프롬프트: `An original four-character player-piece sprite atlas for a family tabletop travel game. Genuine transparent background, square 2x2 atlas with four isolated character bust portraits centered in four equal quadrants, generous transparent gutter and generous margins around each portrait for cropping. Upper left: jade-green forest ranger with a broad leaf-shaped cap and green neckerchief. Upper right: terracotta-red railway conductor with a rounded red cap and small brass pin. Lower left: cobalt-blue seafarer with a blue knit watch cap and sailor's jacket. Lower right: violet stargazer with a purple hood and a small golden star clasp. Each character is an adult with a friendly, distinct face and a strong individual silhouette. Warm toy-like painted resin, chunky clean shapes, three-quarter view facing slightly forward, consistent camera, scale and head height, vivid color blocks readable at small UI sizes. Frame each only from head to chest. No plinths, frames, cards, backgrounds, graphics, shadows outside the objects, text, numbers, labels, or existing characters.`

### 2026-12-21 · Codex · 플레이어 카드 영역과 게임판 모서리 정렬

- 완료: 데스크톱에서 보드의 가로세로 기준값을 자리 영역과 공유하도록 바꿨다. 상하 증서는 한 줄로 가로 스크롤하고 좌우 증서는 한 줄로 세로 스크롤한다.
- 검증: 같은 CSS 값으로 보드 면과 자리 영역을 정렬하고 카드 방향을 구분했는지 확인했다. 기존 Node 게임 검증을 다시 실행했다. 브라우저 화면은 직접 검증하지 못했다.

### 2026-12-21 · Codex · 한 화면 플레이와 턴·카드 상호작용 개선

- 완료: 스페이스바 턴 넘기기, 읽기 전용 증서, 자리별 증서·포춘카드, 이동과 도착 표시, 거래 피드백, 데스크톱 높이 맞춤과 보드 중앙 동전 게임을 적용했다.
- 검증: Node에서 수동 거래·턴 전환, 소유 카드, 공격과 보관 방어, 도착 및 구매·납부·매각 잔액 피드백, 동전 게임 성공과 실패를 확인했다. 실제 브라우저 높이와 애니메이션 재생은 로컬 파일 제한으로 확인하지 못했다.

### 2026-12-21 · Codex · 실물 증서·플레이어 자리·이벤트 표시

- 완료: 실물 증서 기준의 가격과 저장 게임 업데이트를 구현했다. 게임판 사방의 플레이어 자리, 도시 이벤트 배지, 짙은 테이블 테마와 좁은 화면 레이아웃을 추가했다.
- 검증: 작성 세션에서 ui-publisher 지침으로 시각 위계와 반응형 코드를 검토했다. Node에서 증서 금액, 저장 이전, 팀별 자리, 복수 이벤트와 정산, 기존 주사위 흐름을 확인했다.
- 미해결: 브라우저 360px·1280px 렌더링은 로컬 파일 제한으로 확인하지 못했다. 시드니 땅 매각비는 사진이 잘려 4만 마블을 적용했다. → CONTEXT 반영

### 2026-12-21 · Codex · 보드 아트 및 색상 반영

- 완료: `assets/board-town.webp`를 내장 ImageGen으로 생성하고 보드 중앙과 모서리 칸에 적용했다. 도시 색상 그룹과 시각 표현을 연결했다.
- 검증: 일반도시 18곳·8개 색상 그룹의 구성과 색 대비, 이미지 형식, 소유 표시와 주요 게임 흐름을 확인했다. 로컬 브라우저 화면 확인은 남아 있다.
- 이미지 프롬프트: `Asset type: square board-center illustration for an original Korean family property tabletop game. Create a premium hand-painted isometric miniature city diorama with a winding ivory board-game road connecting colorful neighborhoods and a turquoise bay. The small-scale buildings are saturated jade, ultramarine, coral, lime, golden orange, and lavender, with 3D sculpted resin depth, warm tabletop lighting, botanical details, and expressive shadows. Concentrate scenery across the lower 65 percent and around the side edges. Keep the upper center dark deep teal and visually calm for a live Korean title overlay. Distinct original architecture, an editorial collectible board-game aesthetic, edge-to-edge artwork. No text, letters, numbers, logos, borders, property tiles, labels, UI, trademarks, or recreations of any existing game. Square 1:1.`

### 2026-12-21 · Codex · 한바퀴 로컬 구현

- 완료: 개인전 2~4인과 4인 2:2 팀전, 직접 입력·이동·구매, 금액 정산, 카드, 증서 편집, 특수 칸, 파산과 독점 승리를 구현했다.
- 검증: Node에서 게임판 생성, 개인전과 팀전, 거래와 공유 잔액, 더블과 무인도, 세계여행, 카드와 승패, 저장 복원을 확인했다. 브라우저의 로컬 파일 제한으로 실제 화면 플레이는 확인하지 못했다.
- 미해결: 브라우저에서 가족 플레이테스트가 남아 있다. → CONTEXT 반영
- 다음 단계: 같은 기기에서 실제 플레이하며 모바일 화면과 턴 안내를 확인한다.

### 2026-12-21 · Codex · 최종 게임 규칙 확정

- 완료: 첨부 설명서와 사용자의 보완 규칙을 우선순위에 따라 문서화했다. 팀 공동 정산과 세부 턴 예외, 거래 금액의 실물 도시증서 입력 기준을 확정했다.
- 검증: 주요 예외 조항과 정산 예시가 문서 전반에 일관되게 반영됐는지 확인했다. 플레이테스트는 진행하지 않았다.
- 미해결: 전체 도시증서 데이터와 게임 실행 환경은 프로젝트 현황을 참조한다. → CONTEXT 반영
- 다음 단계: 구현 요청 시 최종 규칙을 기준으로 수동 진행과 금액 계산의 화면 입력·상태를 설계한다.

### 2026-12-21 · Codex · 사진 기준 기본 룰 재정리

- 완료: 이전 초안과 첨부 설명서의 차이, 칸별 처리, 승리·파산, 수동 턴과 자동 정산 흐름을 정리했다.
- 검증: 설명서 사진 9장과 게임판 사진 1장을 대조하고 요건과 정산 예시를 확인했다. 플레이테스트는 진행하지 않았다.
- 미해결: 전체 도시증서 가격표와 사진에 명시되지 않은 세부 판정은 프로젝트 현황을 참조한다. → CONTEXT 반영
- 다음 단계: 화면이나 실물에서 말·카드·소유권을 기록하는 방식을 정할 때 누락된 자료와 세부 판정을 확인한다.

### 2026-12-21 · Codex · 규칙 및 게임판 참고 자료 등록

- 완료: 프로젝트 현황에 규칙 사진과 게임판 사진의 위치를 기록했다.
- 검증: 규칙 사진 9장과 게임판 사진 1장의 파일 경로를 확인했다. 규칙 본문 판독과 기존 기획안 대조는 후속 작업이다.
- 미해결: 세부 룰과 수치 검토는 프로젝트 현황의 기존 미확정 항목을 참조한다. → CONTEXT 반영
- 다음 단계: 규칙 사진에서 턴 순서, 특수 칸, 정산 및 종료 조건을 파악하고 초안과 대조한다.

### 2026-12-21 · Codex · 기본 룰 및 턴 흐름 기획

- 완료: 게임 준비, 칸별 행동, 정산, 턴 순서, 탈락 및 승리 조건을 기본 룰 초안에 정리했다.
- 검증: 문서의 턴 예시 계산과 정산 범위를 확인했다. 실제 플레이테스트는 진행하지 않았다.
- 미해결: 실행 환경, 룰과 수치 검토, 기록 방식과 저장 여부는 프로젝트 현황의 기존 미확정 항목을 참조한다. → CONTEXT 반영
- 다음 단계: 기본 룰 검토 후 보드 배치와 칸별 가격, 카드 효과를 구체화한다.

### 2026-12-21 · Codex · 프로젝트 하네스 구축

- 완료: 공유 작업 지침과 Claude Code 가져오기 설정을 만들고, 프로젝트 현황·결정·인계 문서를 작성했다.
- 검증: 루트 진입 파일의 참조와 하네스 문서 구조를 검사했다. 게임 코드가 없는 단계여서 게임 실행 및 테스트는 수행하지 않았다.
- 미해결: 게임 형태, 기본 룰, 자동 처리 범위 및 저장 여부는 프로젝트 현황의 미확정 목록을 참조한다. → CONTEXT 반영
- 다음 단계: 게임 기획 요청이 오면 미확정 항목 중 플레이 흐름에 영향을 주는 항목부터 구체화한다.
