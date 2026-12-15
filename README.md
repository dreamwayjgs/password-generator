# 비밀번호 생성기 · Noriai

설치나 회원가입 없이 브라우저에서 무작위 비밀번호와 암호 문구를 생성하는 무료 오픈소스 도구입니다.

**[비밀번호 생성기 열기](https://dreamwayjgs.github.io/password-generator/)**

## 사용 방법

- **무작위 비밀번호**: 길이와 문자 종류를 선택하고 숫자와 특수문자의 최소 개수를 지정할 수 있습니다.
- **암호 문구**: 단어 수와 구분자를 고르고 숫자나 특수문자를 추가할 수 있습니다.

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
