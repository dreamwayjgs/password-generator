# 비밀번호 생성기 · Noriai

설치나 회원가입 없이 브라우저에서 무작위 비밀번호와 암호 문구를 생성하는 무료 오픈소스 도구입니다.

**[비밀번호 생성기 열기](https://dreamwayjgs.github.io/password-generator/)**

## 사용 방법

- **무작위 비밀번호**: 길이와 문자 종류를 선택하고 숫자와 특수문자의 최소 개수를 지정할 수 있습니다.
- **암호 문구**: 단어 수와 구분자를 고르고 숫자나 특수문자를 추가할 수 있습니다.

## Chrome·Edge 확장 프로그램으로 사용하기

1. [확장 프로그램 ZIP 다운로드](https://github.com/dreamwayjgs/password-generator/releases/download/v1.0.0-beta.1/noriai-password-generator-1.0.0.zip) 후 계속 사용할 폴더에 압축을 풉니다.
2. Chrome은 `chrome://extensions/`, Edge는 `edge://extensions/`에서 **개발자 모드**를 켭니다.
3. **압축해제된 확장 프로그램을 로드합니다**를 누르고 `manifest.json`이 있는 폴더를 선택합니다. 저장소를 직접 내려받았다면 `public/` 폴더입니다.
4. 확장 프로그램 아이콘을 눌러 생성기를 엽니다. 팝업 상단 버튼으로 브라우저의 비밀번호 관리자(Edge에서는 Microsoft 암호 관리자)를 새 탭에서 열 수 있습니다.

팝업을 닫으면 생성 기록은 사라지고 설정만 유지됩니다.

## 비밀번호 처리 방식

브라우저의 Web Crypto API(`crypto.getRandomValues`)로 난수를 생성합니다.
생성한 비밀번호는 서버로 전송하지 않습니다. 브라우저의 `localStorage`에는 생성 설정만 저장하며, 화면에 표시되는 생성 기록은 새로고침하면 사라집니다.

## 로컬 실행

저장소 루트에서 다음 명령을 실행한 뒤 [localhost:8000](http://localhost:8000/)을 엽니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

## 라이선스

[MIT](LICENSE) © 2026 dreamwayjgs
