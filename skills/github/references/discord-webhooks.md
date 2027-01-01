# 저장소 Discord 알림 연결

DaleStudy 저장소의 GitHub 활동은 저장소 웹훅으로 Discord 채널에 알린다. Discord 웹훅 주소 끝에 `/github`를 붙이면 Discord가 GitHub 이벤트를 메시지로 바꿔 준다.

웹훅을 만들거나 바꾸려면 저장소 Admin 권한이 필요하다. Write 작업이므로 대상 저장소, 채널, 이벤트를 보여 주고 사용자 확인을 받은 뒤 실행한다.

## 채널

| 채널 | 대상 |
| --- | --- |
| `#깃허브알람📮` | 기본. 대부분의 프로젝트 저장소 |
| 전용 알람 채널 | 활동이 많아 따로 보는 저장소. 예: `daleui` → `#디자인시스템-알람🎨`, `leetcode-study` → `#리트코드-알람🔔` |
| 스터디 채널 | 스터디 저장소. 예: `book-study` → `#독서-스터디📚` |

한 이벤트는 한 채널에만 보낸다. 예를 들어 `DaleStudy` 저장소는 Discussions를 `#모집공고🏃`로, 나머지 이벤트는 `#깃허브알람📮`으로 보낸다.

## 이벤트

기본 이벤트는 `issues`, `pull_request`, `release`, `star`, `watch`, `team_add`이고 content type은 `json`이다.

- `deployment`와 `deployment_status`는 넣지 않는다. PR 미리보기가 GitHub 배포로 기록되므로 PR마다 알림이 쌓인다.
- 같은 저장소의 다른 웹훅이 이미 보내는 이벤트는 뺀다.

## 연결 절차

채널마다 Discord 웹훅 하나를 여러 저장소가 같이 쓴다. 같은 채널로 보내는 저장소가 있으면 그 주소를 재사용하고, 없을 때만 Discord 채널 설정의 연동 → 웹후크에서 새로 만든다.

웹훅 주소에는 토큰이 들어 있어 주소를 가진 누구나 그 채널에 글을 쓸 수 있다. 주소는 셸 변수에만 담고 출력하거나 파일, 커밋, 대화에 남기지 않는다.

```bash
# 1. 같은 채널로 보내는 저장소의 Discord 웹훅마다 어느 채널로 가는지 확인한다
#    (웹훅 정보는 인증 없이 조회되고 토큰은 출력하지 않는다)
gh api repos/DaleStudy/<기존 저장소>/hooks \
  --jq '.[] | select(.config.url | test("discord")) | "\(.id) \(.config.url)"' |
  while read -r id url; do
    echo "$id $(curl -s "${url%/github}" | jq -c '{name, channel_id}')"
  done

# 2. 보낼 채널의 훅 ID로 주소 하나만 가져온다 (끝에 /github가 붙어 있다)
url=$(gh api repos/DaleStudy/<기존 저장소>/hooks/<훅 ID> --jq .config.url)

# 3. 새 저장소에 웹훅을 만든다
jq -n --arg url "$url" '{
  name: "web",
  active: true,
  events: ["issues", "pull_request", "release", "star", "watch", "team_add"],
  config: {url: $url, content_type: "json"}
}' | gh api -X POST repos/DaleStudy/<새 저장소>/hooks --input - --jq '{id, events}'

# 4. 생성 직후 GitHub이 보낸 ping이 204로 성공했는지 확인한다
gh api repos/DaleStudy/<새 저장소>/hooks/<id> --jq .last_response
```
