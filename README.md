# 컴투스프로야구 V26 스킬 점수 계산기

서버 없이 동작하는 정적 웹앱입니다.

## 특징
- 타자 / 투수 점수표 내장
- 시그니처 / 임팩트 / 골든글러브 / 올스타 / 국가대표 / 기타 선택
- 스크린샷 OCR: Tesseract.js를 사용해 브라우저 안에서 처리
- 스킬과 레벨 수동 수정 가능
- 점수 자동 합산
- 점수표 직접 수정, JSON 내보내기/불러오기
- 서버/DB 불필요

## 0원 배포 방법 — GitHub Pages
1. GitHub에서 새 Public repository 생성
2. 이 폴더의 `index.html`, `styles.css`, `app.js`, `data.js`를 업로드
3. Repository → Settings → Pages
4. Source에서 `Deploy from a branch`
5. Branch `main`, folder `/ (root)` 선택 후 Save
6. 잠시 후 `https://아이디.github.io/저장소이름/` 주소가 생성됩니다.

GitHub Pages의 공개 정적 사이트 범위 내에서는 서버를 따로 운영하지 않으므로 서버비가 들지 않습니다.

## 중요한 점
- `점수표 직접 수정`은 사용자의 브라우저 localStorage에만 저장됩니다.
- 모든 사용자에게 점수표 업데이트를 배포하려면 `data.js`를 수정한 뒤 GitHub에 다시 올리세요.
- OCR 라이브러리는 CDN으로 불러옵니다. 별도 API 키나 유료 OCR 서버가 필요 없습니다.
- OCR 결과는 게임 스크린샷 UI/폰트에 따라 오인식할 수 있으므로 최종 스킬명과 레벨을 사용자가 수정할 수 있게 설계했습니다.

## 로컬 테스트
`index.html`을 직접 열어도 기본 계산은 가능합니다.
OCR은 브라우저 보안 정책에 따라 로컬 파일에서 제한될 수 있으니 GitHub Pages에서 테스트하는 것을 권장합니다.
