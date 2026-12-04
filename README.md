# 냉털 셰프 – Android APK 프로젝트

© 2026 드르륵의자 (Instagram @drrk_chair). All rights reserved.
앱 디자인·구성·기본 레시피의 저작권은 드르륵의자에게 있습니다. `hall.js`의 명예의 전당 레시피는 만개의레시피 각 작성자의 저작물이며, 메뉴명·재료 정보만 정리하고 원문으로 연결합니다.

`index.html` 앱을 WebView로 감싼 안드로이드 앱입니다 (오프라인 동작, 저장 기능 유지). 아이폰은 GitHub Pages 웹앱 주소에서 "홈 화면에 추가"로 사용.
앱 화면은 `app/src/main/assets/` 안에 있으니, HTML을 고치면 그 파일만 바꾸고 다시 빌드하면 됩니다.

## 방법 1 — GitHub (PC에 아무것도 설치 안 해도 됨)
1. GitHub에 새 저장소를 만들고 이 폴더 전체를 올립니다.
2. **Actions** 탭 → *Build APK* 실행이 끝나면, 실행 결과 하단 **Artifacts**에서 `naengteol-chef-apk`를 내려받습니다.
3. 압축을 풀어 나온 `app-release.apk`를 폰에 옮겨 설치합니다 (출처를 알 수 없는 앱 설치 허용 필요).

## 방법 2 — Android Studio
1. Android Studio에서 이 폴더를 **Open** 합니다.
2. 메뉴 **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
3. `app/build/outputs/apk/` 에 APK가 생성됩니다.

## 방법 3 — 명령줄 (Android SDK 설치된 PC)
```
./gradlew assembleRelease      # Windows: gradlew.bat assembleRelease
```

※ 현재는 디버그 키로 서명되어 바로 설치는 되지만, Play 스토어 배포 시에는 본인 서명 키로 바꿔야 합니다.


## 함께 쓰기(파티) 설정 — 한 번만
1. https://console.firebase.google.com 에서 **프로젝트 추가** (Google 애널리틱스는 꺼도 됨)
2. 프로젝트 첫 화면의 **웹 앱 추가(</>)** → 앱 이름 입력 → 나오는 `firebaseConfig` 값을 복사
3. **Authentication → 시작하기 → 로그인 방법 → 익명** 사용 설정
4. **Firestore Database → 데이터베이스 만들기** (위치: asia-northeast3 서울, 프로덕션 모드)
5. Firestore의 **규칙** 탭에 이 저장소의 `firestore.rules` 내용을 붙여넣고 **게시**
6. `app/src/main/assets/firebase-config.js`의 `window.FIREBASE_CONFIG = null;`을 복사한 값으로 바꾸기


## 글꼴 안내
- Pretendard: SIL Open Font License (`assets/fonts/OFL.txt`)
- 메이플스토리 서체: 넥슨 서체의 지적 재산권을 포함한 모든 권리는 (주)넥슨코리아에 있습니다. 넥슨 서체 라이선스에 따라 파일을 수정하지 않고 임베디드 폰트로 사용합니다 (`assets/fonts/Maplestory-NOTICE.txt`).
- 갈무리(Galmuri11) © Lee Minseo: SIL Open Font License (`assets/fonts/Galmuri-LICENSE.txt`)
- 넥슨 Lv.1 고딕: (주)넥슨코리아, SIL Open Font License로 임베딩해 사용합니다.

## 캐릭터 파츠
- `assets/avatar-atlas.png`: 앱 주인이 제공한 직장인 컨셉 파츠 시트를 수정 없이 잘라(배경만 투명) 모은 이미지예요. `avatar.js`가 레이어로 조합해요.
- 코인은 미션으로 모으고, 코디 창에서 입어 본 뒤 저장할 때 사요. (기기별 저장)


## 화면 구조 (하단 5탭)
| 탭 | 내용 | 파일 |
|---|---|---|
| 상점 | 코디(오늘의 추천·랜덤 박스·피팅룸) / 꾸미기(마을 소품) / 부스트(코인 2배) | `js/shop.js` |
| 식단 | 파티 마을 · 같이 식단(끼니별) · 날짜별 이야기 · 사진 인증+댓글 · 채팅 | `js/community.js` |
| 냉장고 | 재료 넣기/빼기 · 수량 · 보관(냉장/냉동/실온) · 유통기한 · 보기 필터 | `js/core.js` |
| 레시피 | 재료 매칭률 · 부족 재료 · 모드/시간/도구/난이도 필터 · 상세 · 요리 완료 | `js/core.js`, `js/missions.js` |
| 미션 | 일간/주간/도전 · 보상 받기 | `js/missions.js` |

- `index.html`: 화면 뼈대 + 기본 스타일, `css/ui.css`: 도트 게임 UI
- 스크립트 순서: `hall.js → firebase-config.js → avatar.js → js/core.js → js/pixel.js → js/missions.js → js/shop.js → js/community.js → js/nav.js`
- Firestore: `parties/{pid}`(냉장고·식단·아바타) / `msgs`(채팅) / `posts`(사진·이야기) / `posts/{id}/comments`(댓글). 규칙은 `firestore.rules`를 Firebase 콘솔에 붙여넣고 게시하세요.
