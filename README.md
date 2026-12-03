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
