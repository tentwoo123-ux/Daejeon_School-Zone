# GitHub Pages 배포 방법

이 프로젝트는 빌드 과정이 필요 없는 정적 웹사이트입니다. 아래 파일만 GitHub에 올라가면 모바일과 컴퓨터에서 접속할 수 있습니다.

## GitHub에 올릴 파일

- `index.html`
- `app.js`
- `styles.css`
- `data.js`
- `.nojekyll`
- `README.md`
- `DEPLOY.md`

`data/` 폴더와 `.env` 파일은 올리지 않습니다. `data.js` 안에 웹사이트 표시용 분석 결과가 이미 들어 있습니다.

## 가장 쉬운 방법: GitHub 웹에서 업로드

1. GitHub에 로그인합니다.
2. 오른쪽 위 `+` 버튼을 누르고 `New repository`를 선택합니다.
3. 저장소 이름을 예: `daejeon-schoolzone-risk`로 입력합니다.
4. `Public`을 선택합니다.
5. `Create repository`를 누릅니다.
6. `uploading an existing file`을 누릅니다.
7. 아래 파일을 끌어다 놓습니다.
   - `index.html`
   - `app.js`
   - `styles.css`
   - `data.js`
   - `.nojekyll`
   - `README.md`
   - `DEPLOY.md`
8. `Commit changes`를 누릅니다.

## GitHub Pages 켜기

1. 저장소 화면에서 `Settings`로 들어갑니다.
2. 왼쪽 메뉴에서 `Pages`를 누릅니다.
3. `Build and deployment` 아래 `Source`를 `Deploy from a branch`로 둡니다.
4. `Branch`를 `main`, 폴더를 `/root`로 선택합니다.
5. `Save`를 누릅니다.
6. 1~3분 정도 기다리면 접속 주소가 생깁니다.

주소 형식은 보통 아래처럼 나옵니다.

```text
https://깃허브아이디.github.io/daejeon-schoolzone-risk/
```

## 수정 후 다시 올릴 때

데이터나 화면을 고친 뒤에는 `data.js`, `app.js`, `styles.css`, `index.html` 중 바뀐 파일만 다시 업로드하면 됩니다.
