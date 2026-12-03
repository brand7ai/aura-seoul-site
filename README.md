# AURA SEOUL 웹사이트

아우라서울 첫 체험 클래스 안내·예약 사이트입니다. 한국어·영어·일본어 3개 언어로 되어 있습니다.
빌드 과정이 없는 HTML/CSS/JavaScript 사이트라서 파일을 고치면 바로 반영됩니다.

| 주소 | 파일 |
|---|---|
| `/` 한국어 | `index.html` |
| `/en/` 영어 | `en/index.html` |
| `/ja/` 일본어 | `ja/index.html` |

```
assets/
  css/style.css   디자인 전체 (세 언어 공통)
  js/main.js      동작: 첫 화면 슬라이드, 예약 폼, 비포·애프터 비교, 오시는 길 영상 구간 이동
  img/            사진 (파일명으로 용도 구분)
```

---

## 1. 사이트 올리기 (Netlify, 처음 한 번)

예약 신청 폼을 별도 서버 없이 받기 위해 **Netlify**를 권장합니다.

1. https://app.netlify.com 에서 **GitHub 계정으로 가입**합니다.
2. **Add new site → Import an existing project → GitHub** 를 선택하고 이 저장소를 고릅니다.
3. 설정은 다음처럼 비워 두거나 입력합니다.
   - Build command: **(비움)**
   - Publish directory: **`.`** (점 하나)
4. **Deploy** 를 누르면 `xxxx.netlify.app` 주소가 생깁니다.
5. 도메인을 연결하려면 **Domain management → Add a domain** 에서 안내를 따릅니다.

이후에는 GitHub의 파일이 바뀔 때마다 **자동으로 다시 배포**됩니다.
잘못 고쳤을 때는 Netlify의 **Deploys** 목록에서 이전 배포를 골라 **Publish deploy** 하면 바로 되돌아갑니다.

## 2. 예약 신청 받기

- 사이트 하단 "예약 신청" 폼은 Netlify에 올리면 자동으로 접수됩니다.
- 접수 내역: Netlify 사이트 → **Forms → booking**
- 새 신청을 이메일로 받기: **Site configuration → Notifications → Emails and webhooks → Form submission notifications → Add notification** 에서 받을 이메일을 등록하세요.
- 접수 항목: 이름, 연락처, 클래스(1DAY/3DAY), 희망 날짜, 3DAY 일정(연속 3일), 희망 시간대, 요청 사항, 언어(ko/en/ja), 동의 여부
- 개인정보: 폼 문구대로 **상담이 끝나면 접수 내역을 삭제**해 주세요(Forms 화면에서 삭제).
- Netlify가 아닌 곳에 올리면 폼이 접수되지 않고, 손님에게 "전화로 예약해 주세요" 안내가 나옵니다. 접수되지 않았는데 "접수 완료"로 보이는 일은 없습니다.

> Netlify 메뉴 이름은 화면 개편에 따라 조금 다를 수 있습니다.

> Cal.com 예약·결제를 연결하면 이 폼을 Cal.com 예약 화면으로 바꿀 수 있습니다. 연결 작업은 Brand7이 진행합니다.

## 3. 내용 고치기

AI 도구로 고치실 때는 이 저장소를 열고 원하는 내용을 말하면 됩니다. 함께 지켜 주세요.

- **세 언어를 함께 고치기**: 가격·선물·주소·전화번호처럼 사실이 바뀌면 `index.html`, `en/index.html`, `ja/index.html` 세 파일을 모두 고쳐야 합니다.
- **디자인**은 `assets/css/style.css` 한 곳만 고치면 세 언어에 모두 반영됩니다.
- **화면에 나오는 동작 문구**(날짜 안내, 오류 메시지 등)는 `assets/js/main.js` 위쪽 `TEXT` 에 언어별로 있습니다.
- **사진 교체**는 `assets/img/` 에 같은 이름으로 덮어쓰면 됩니다.
- **예약 폼의 `name="booking"`, `data-netlify`, 숨은 입력칸은 지우지 마세요.** 지우면 접수가 멈춥니다.

AI 도구용 작업 규칙은 `AGENTS.md` 에 정리해 두었습니다.

## 4. 공개 전에 채워야 할 것

- [ ] 푸터 **대표자명·사업자등록번호**(현재 `000` 표시)
- [ ] **이용약관·개인정보처리방침** 링크(현재 `#`)
- [ ] **고객 후기** 3개(현재 "샘플" 문구와 별점) — 실제 후기로 바꾸거나 영역을 빼 주세요
- [ ] **비포·애프터 사진**의 게시 동의 확인
- [ ] 1DAY $20 / 3DAY $30 가격과 할인 표기, 취소·변경 규정 최종 확인
- [ ] 영어·일본어 문구의 원어민 검수
- [ ] **검색 노출 차단 해제**: 지금은 링크를 아는 사람만 보도록 검색엔진 노출을 막아 두었습니다. 정식 공개 때 세 HTML 파일의 `<meta name="robots" ...>` 줄과 `_headers` 파일을 지우고, Netlify **Project configuration → General → Project name** 에서 주소를 원하는 이름으로 바꾸세요.

## 5. 내 컴퓨터에서 미리 보기

```bash
python3 -m http.server 8000
```

브라우저에서 http://localhost:8000 을 엽니다. 이 방식에서는 예약 폼 접수가 동작하지 않으며, Netlify에 올리면 정상 동작합니다.

---

원본: Framer 사이트(https://streamlined-building-192790.framer.app)의 3개 언어 화면을 2026년 12월 3일에 HTML로 옮겼습니다. 사진은 같은 사이트에서 사용하던 파일입니다. 오시는 길 영상은 Brand7 유튜브 채널에 일부 공개로 올려 삽입했습니다(한국어 OUMb00SQ2S4, 영어 he4O_uTxkeo, 일본어 li9FEA-f8ew). 영상을 바꾸려면 세 HTML 파일의 `routeVideo` 주소 속 영상 ID를 바꾸세요.
