---
source: https://helpdesk.dooray.com/v2/wapi/shared-tree/9wWo-xwiR66BO5LGshgVTg/pages/2939987647631384419
pageId: "2939987647631384419"
subject: "서비스 API"
breadcrumb: "Home / 🔌 Dooray! API"
dooray_created_at: "2021-02-08T18:50:39+09:00"
dooray_updated_at: "2026-12-09T22:13:23+09:00"
note: |
  이 파일은 .github/workflows/sync-dooray-api-docs.yml 로 자동 갱신됩니다.
  손으로 편집하지 마세요. 업스트림이 갱신되면 bot/dooray-api-docs 브랜치에 PR 이 자동으로 열립니다.
---

${toc}

# 기본

## End Point

* 민간 클라우드

    * [https://api.dooray.com](https://api.dooray.com)
* 공공 클라우드

    * [https://api.gov-dooray.com](https://api.gov-dooray.com)
* 공공 업무망 클라우드

    * [https://api.gov-dooray.co.kr](https://api.gov-dooray.co.kr)
* 금융 클라우드

    * [https://api.dooray.co.kr](https://api.dooray.co.kr)

## 인증

### 개인 API 인증 토큰 발급 과정

* 개인설정 > API > 개인 인증 토큰 메뉴에서 생성합니다.

### 개인 API 인증 토큰 사용 방법

* API 호출시 `Authorization` 헤더와 함께 사용합니다.

```
# 민간 클라우드
$ curl -H 'Authorization: dooray-api {TOKEN}' https://api.dooray.com/project/v1/projects/{project-id}

# 공공 클라우드
$ curl -H 'Authorization: dooray-api {TOKEN}' https://api.gov-dooray.com/project/v1/projects/{project-id}

# 공공 업무망 클라우드
$ curl -H 'Authorization: dooray-api {TOKEN}' https://api.gov-dooray.co.kr/project/v1/projects/{project-id}

# 금융 클라우드
$ curl -H 'Authorization: dooray-api {TOKEN}' https://api.dooray.co.kr/project/v1/projects/{project-id}
```

### 개인 API 인증 토큰 권한

* 토큰을 발급 받은 계정과 동일한 권한을 갖습니다.
* API 로 작업한 내용은 해당 사용자가 로그인하여 Dooray 를 직접 사용하는 것과 차이가 없습니다.
* ACL 도 해당 계정에 적용되는 것과 동일하게 적용됩니다. (IP ACL, User ACL)

## TLS 지원

보안 위험성으로 인해 TLS 1.0, TLS 1.1 버전은 더이상 지원하지 않습니다.

따라서, Dooray-API를 사용하실 때에는 TLS 1.2 이상 버전으로 요청해주셔야 정상 이용 가능합니다.

## 메시지

* json 포맷을 사용합니다.

### 요청 메시지

* 모든 요청에 'Authorization' 헤더를 포함하여 요청합니다.
* json body 를 포함하여 보내야 하는 메시지의 경우, `Content-Type` 헤더를 명시하여야 합니다.

```
    Content-Type: application/json
```

### 응답 메시지

* 응답결과 json에 스펙에 명시되지 않은 추가 필드가 응답될 수 있습니다.

    * 클라이언트에서는 스펙에 명시되지 않은 추가 필드는 무시합니다.

#### 응답 결과 해석

* HTTP Status 응답 코드와 Body 내의 `header` 블럭을 사용하여 기본 결과를 표시합니다.
* 사용하는 HTTP Status 응답코드는 다음과 같습니다.

    * 200: 성공
    * 301: 리소스의 위치가 다른 곳인 경우
    * 302: 리소스의 위치가 다른 곳인 경우
    * 303: 리소스의 위치가 다른 곳인 경우
    * 307: 리소스의 위치가 다른 곳인 경우
    * 400: 사용자 입력 오류
    * 401: 인증되지 않은 요청인 경우 (예, Authorization 헤더가 없는 경우, 토큰이 폐기된 경우, 잘못된 토큰을 보낸 경우)
    * 403: 권한이 없는 경우(예, 프로젝트 어드민만 할 수 있는 작업을 일반 멤버가 하는 경우)
    * 404: 존재하지 않는 리소스를 요청하는 경우. (예외적으로 권한이 없는 리소스의 경우에도 404가 나오는 경우가 있음)
    * 409: 중복되는 리소스 생성 요청의 경우
    * 415: Content-Type 이 맞지 않는 경우
    * 429: 너무 많은 요청을 보내는 경우
    * 500: 서버에서 작업에 실패한 경우
* 그 외 상세한 정보가 필요한 경우 응답 body 내의 `header.resultCode, header.resultMessage` 를 사용합니다.

    * `header.resultMessage` 는 사람을 위해 제공되는 필드입니다.
    * `header.resultMessage` 는 이해하기 쉬운 형태로 예고 없이 변경될 수 있습니다.
    * `header.resultMessage` 는 적절한 응답인지 확인을 위해 프로그램 로직에서 사용하는 것을 지양해야합니다.

### 요청 제한(Rate limiter)

* API 요청에는 요청 제한이 적용됩니다.
* Token Bucket 알고리즘 기반으로 동작하며, 1초마다 토큰이 보충됩니다.

#### 응답 헤더

API 응답에는 다음의 Rate Limit 관련 헤더가 포함됩니다.

| 헤더 이름 | 설명 |
| ----- | --- |
| X-RateLimit-Remaining | 현재 남아있는 토큰 수 |
| X-RateLimit-Requested-Tokens | 이번 요청에서 사용된 토큰 수 |
| X-RateLimit-Burst-Capacity | 최대 토큰 용량 (버스트 허용량) |
| X-RateLimit-Replenish-Rate | 1초당 보충되는 토큰 수 |

#### 토큰 보충

* 토큰은 1초마다 `X-RateLimit-Replenish-Rate` 값만큼 자동으로 보충됩니다.
* 보충된 토큰은 `X-RateLimit-Burst-Capacity` 를 초과할 수 없습니다.
* `X-RateLimit-Replenish-Rate` 및 `X-RateLimit-Burst-Capacity` 설정 값은 사전 고지 없이 변경될 수 있습니다.

    * 고정 값이 아닌 응답 헤더에서 받은 값을 사용하시기 바랍니다.

#### 요청 제한 초과 시

* 토큰이 부족한 경우 HTTP 429 (Too Many Requests) 응답이 반환됩니다.
* 429응답을 받으셨다면, 잠시 후 다시 요청해 주세요.

# API Spec

## Common > Members

### GET /common/v1/members

* 멤버 목록을 응답

#### Request

* Parameters

```
    externalEmailAddresses={},{}    /* 멤버 검색 조건: 외부 이메일, 정확히 일치해야 응답 (like 검색 아님) */
    name={}                         /* 멤버 검색 조건: 사용자 이름 */
    userCode={}                     /* 멤버 검색 조건: 사용자 ID like */
    userCodeExact={}                /* 멤버 검색 조건: 사용자 ID exact match */
    idProviderUserId={}             /* 멤버 검색 조건: SSO 연결한 경우, SSO 가 제공하는 사용자 ID  (예. 사번) */
    page={}                         /* 시작: 0, 기본값: 0 */
    size={}                         /* 기본값: 20, 최댓값: 100 */
```

##### 요청 예제

```
GET /common/v1/members?externalEmailAddresses=hongildong01@xxx.dooray.com,rabbit33@xxx.dooray.com&page=0&size=20
* 사용자의 외부 메일주소와 일치하는 멤버 목록 응답
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [{
        "id": "{id}",                                           /* Dooray Member Id */
        "name": "{name}",                                       /* 사용자 이름 */
        "userCode": "",                                         /* 사용자 ID */
        "externalEmailAddress": "{extenralEmailAddress}"        /* 외부 이메일 주소 */

    }],
    "totalCount": 1                                             /* 필터 조건에 맞는 전체 아이템 수 */
}
```

* HTTP 응답코드

    * 200
    * 400 요청에 `externalEmailAddresses` (필수 필드) 정보가 없는 경우
    * 401
    * 403
    * 500
* 404 는 없음, 조건에 해당하는 것이 없는 경우 빈 배열 응답
* `externalEmailAddresses` 는 필수 인자. 요청에 없는 경우 HTTP 응답코드 400 을 응답.

### GET /common/v1/members/{member-id}

* 멤버 상세 내용 응답

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",                           /* Dooray Member Id */
        "idProviderType": "",               /* sso, service */
        "idProviderUserId": "",
        "name": "",
        "userCode": "",
        "externalEmailAddress": "",
        "defaultOrganization": {
            "id": ""
        },
        "locale": "",
        "timezoneName": "",
        "englishName": "",
        "nativeName": "",
        "nickname": "",
        "displayMemberId": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400 요청에 `member-id` (필수 필드) 정보가 없는 경우
    * 401 권한 에러
    * 403 권한 에러
    * 404 member-id에 해당하는 멤버가 없는 경우
    * 500

\`\`

### GET /common/v1/members/me

* 헤더에 입력한 개인 인증 토큰에 대한 멤버의 정보를 응답합니다.

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",                           /* Dooray Member Id */
        "idProviderType": "",               /* sso, service */
        "idProviderUserId": "",
        "name": "",
        "userCode": "",
        "externalEmailAddress": "",
        "defaultOrganization": {
            "id": ""
        },
        "locale": "",
        "timezoneName": "",
        "englishName": "",
        "nativeName": "",
        "nickname": "",
        "displayMemberId": ""
    }
}
```

* HTTP 응답코드

    * 200 성공
    * 401 개인 인증 토큰 에러
    * 500 서버 에러

## Common > IncomingHooks

### POST /common/v1/incoming-hooks

* incoming hook 생성 요청

#### Request

* Body

```javascript
{
    "name": "",                         /* Dooray 화면에 표시되는 Bot 이름 */
    "serviceType": "",                  /* 서비스타입 gitlab */
    "projectIds": [""]                  /* project-id */
}
```

* 사용가능한서비스 타입

    * github
    * jenkins
    * trello
    * newrelic
    * jira
    * bitbucket
    * ifttt
    * incoming

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",                       /* 생성된 incoming hook id */
        "url": ""                       /* 생성된 incoming hook url  예) https://hook.dooray.com/services/.... */
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 500

### GET /common/v1/incoming-hooks/{incoming-hook-id}

* incoming-hook 정보 하나를 확인

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "1",                  /* incoming hook id */
        "name": "gitlab",           /* Dooray 화면에 표시되는 Bot 이름 */
        "serviceType": "gitlab",    /* 서비스타입 */
        "projects": [{
            "id": ""
        }],
        "url": ""                   /* incoming hook url */
    }
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

### DELETE /common/v1/incoming-hooks/{incoming-hook-id}

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

## Common > Streams

### GET /common/v1/streams

* 사용자의 두레이 내에서 발생한 활동(피드) 목록을 응답
* 요청 시간 기준 최근 2주 내역만 조회되며, 항상 최신 활동순으로 정렬됩니다.

주의: 마지막 페이지까지 조회 방법

size=20으로 요청하더라도 응답 배열에 항상 20개의 데이터가 반환되는 것은 아닙니다.
응답 건수가 size보다 적다고 해서 마지막 페이지에 도달한 것은 아니므로, 마지막 응답의 cursor 값을 다음 요청의 before 파라미터로 전달하여 조회를 계속해야 합니다.
응답 배열이 비어([]) 반환될 때까지 반복 호출하여 모든 데이터를 조회하시기 바랍니다.

#### Request

* Parameters

```
    size={}     /* 기본값: 20, 최댓값: 200 */
    before={}   /* 커서. 직전 응답의 cursor 값을 넣어 다음 페이지를 조회 (timestamp) */
    read={}     /* 읽음 여부 필터 (true/false) */
```

##### 요청 예제

```
GET /common/v1/streams?size=20 // 최신 20개 내용 조회
* 그 다음 페이지: GET /common/v1/streams?size=20&before={직전 응답의 cursor} // 직전 응답 기준 최신 20개
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [
        /* 이벤트 타입별 객체. 각 원소는 { "type": "{타입}", "{타입}": {...} } 형태이며, type 값에 따라 모델이 다름. 아래 타입별 스펙 참고 */
    ],
    "cursor": "1781768002000000000"     /* 다음 페이지 조회용 커서. 다음 요청의 before 파라미터로 사용 */
}
```

* `result[]` 의 각 원소는 `{ "type": "{타입}", "{타입}": { ... } }` 형태입니다.
* 응답되는 이벤트 타입: `project`, `mail`, `schedule`, `event`, `post`, `page`, `pageComment`, `fileEvent`
* 위 목록에 없는 활동은 `{ "type": "unknown" }` 형태로만 응답되며 타입별 객체가 없습니다. 알 수 없는 `type` 은 무시하도록 구현해 주세요.

##### type: project (프로젝트 멤버 변경 등)

```javascript
{
    "type": "project",
    "project": {
        "id": "",                                   /* 프로젝트 ID */
        "name": "",                                 /* 프로젝트 이름 */
        "actor": { "organizationMemberId": "" },    /* 행위자 */
        "action": "invited",                        /* invited, leaved, archived, activated, code_changed, open_permission_changed, open_organizations_changed */
        "actionDetail": { "type": "invited" },
        "at": "2026-06-15T11:32:46+09:00"           /* 발생 일시 */
    }
}
```

##### type: mail (메일 수신)

```javascript
{
    "type": "mail",
    "mail": {
        "id": "",                                   /* 메일 ID */
        "folder": { "id": "", "name": "" },         /* 메일 폴더 */
        "sentAt": "",                               /* 발송 일시 */
        "subject": "",                              /* 제목 */
        "users": {
            "from": { "type": "emailUser", "emailUser": { "name": "", "emailAddress": "" } }
        },
        "body": { "mimeType": "text/plain", "content": "" }
    }
}
```

##### type: schedule (일정)

```javascript
{
    "type": "schedule",
    "schedule": {
        "read": false,                              /* 읽음 여부 */
        "id": "",                                   /* 일정 ID */
        "calendarId": "",
        "users": {                                  /* member.status: accepted, declined, tentative, not_confirmed */
            "from": { "type": "member", "member": { "organizationMemberId": "", "name": "", "emailAddress": "", "status": "accepted" } },
            "to": [ { "type": "member", "member": { "organizationMemberId": "", "name": "", "status": "not_confirmed" } } ],
            "cc": []
        },
        "startedAt": "2026-06-15T11:30:00+09:00",   /* 종일 일정(wholeDayFlag=true)이면 날짜 형식: 2026-06-15+09:00 */
        "endedAt": "2026-06-15T12:30:00+09:00",     /* 종일 일정이면 날짜 형식: 2026-06-16+09:00 */
        "wholeDayFlag": false,                      /* 종일 일정 여부 */
        "subject": "",
        "recurrenceType": "none",                   /* none(반복일정 아님), unmodified(일반 반복 일정), modified(반복 일정 중 이 일정만 수정한 경우)*/
        "recurrenceRule": {                         /* 반복 일정인 경우 */
            "frequency": "",                        /* daily, weekly, monthly, yearly */
            "interval": 1,
            "until": "",                        /* datetime 반복 종료 날짜 */
            "byday": "",                        /* SU, MO, TU, WE, TH, FR, ST, 1 MO, 2 TU, -1 WE, -2 TH etc. */
            "bymonth": "",                      /* 1 - 12 */
            "bymonthday": "",                   /* 1 - 31 */
        }
    }
}
```

##### type: event (업무 댓글 등)

```javascript
{
    "type": "event",
    "event": {
        "read": false,                              /* 읽음 여부 */
        "id": "",                                   /* 이벤트 ID. 업무 댓글 조회 API 의 댓글 ID 와 동일 */
        "type": "comment",                          /* 이벤트 상세 타입 */
        "postId": "",                               /* 연관 업무(post) ID */
        "creator": { "type": "member", "member": { "organizationMemberId": "", "name": "", "isBot": false } },
        "body": { "mimeType": "text/x-markdown", "content": "" },
        "createdAt": "",                            /* 원본 댓글 작성 일시 */
        "updatedAt": ""                             /* 원본 댓글 수정 일시 */
    }
}
```

* `event.id` 는 `GET /project/v1/projects/{project-id}/posts/{post-id}/logs` 응답의 `id` 와 같은 값입니다.
* `event.createdAt` 은 스트림에 기록된 시각이 아니라 원본 댓글의 작성 시각입니다.
* `event.creator.member.isBot` 은 봇 또는 에이전트 계정이면 `true` 입니다. 값이 없으면 필드 자체가 응답에 포함되지 않습니다.
* `isBot` 은 업무 댓글 작성자에 제공됩니다. 다른 `type` 의 작성자 정보에서는 제공을 보장하지 않으므로 없을 수 있다는 전제로 처리해 주세요.
* 메일로 유입된 업무 댓글은 `creator.type` 이 `emailUser` 이며 `member` 가 없어 `isBot` 도 없습니다. `creator` 자체가 없는 경우도 있습니다.

##### type: post (업무)

```javascript
{
    "type": "post",
    "post": {
        "read": false,                              /* 읽음 여부 */
        "id": "",                                   /* 업무 ID */
        "projectId": "",
        "users": {
            "from": { "type": "member", "member": { "organizationMemberId": "", "name": "" } },
            "to": [ { "type": "member", "member": { "organizationMemberId": "", "name": "" } } ],
            "cc": []
        },
        "subject": "",
        "body": { "mimeType": "text/x-markdown", "content": "" },
        "createdAt": "",
        "updatedAt": ""
    }
}
```

##### type: page (위키 페이지)

```javascript
{
    "type": "page",
    "page": {
        "read": false,                              /* 읽음 여부 */
        "id": "",                                   /* 페이지 ID */
        "wikiId": "",
        "parentPageId": "",
        "subject": "",
        "referrers": [ { "organizationMemberId": "" } ],    /* 참조자 */
        "body": { "mimeType": "text/x-markdown", "content": "" },
        "creator": { "organizationMemberId": "", "name": "" },
        "createdAt": "2026-06-15T11:30:00+09:00"
    }
}
```

##### type: pageComment (위키 페이지 댓글)

```javascript
{
    "type": "pageComment",
    "pageComment": {
        "read": false,                              /* 읽음 여부 */
        "id": "",                                   /* 댓글 ID */
        "pageId": "",
        "wikiId": "",                               /* 부모 페이지의 위키 ID. 없으면 null */
        "body": { "mimeType": "text/x-markdown", "content": "" },
        "creator": { "organizationMemberId": "", "name": "" },
        "createdAt": ""
    }
}
```

##### type: fileEvent (드라이브 파일 이벤트)

```javascript
{
    "type": "fileEvent",
    "fileEvent": {
        "read": false,                              /* 읽음 여부 */
        "id": "",                                   /* 이벤트 ID */
        "type": "event",
        "fileId": "",
        "creator": { "type": "member", "member": { "organizationMemberId": "", "name": "" } },
        "action": "insert",                         /* 파일 액션 */
        "actionDetail": { "type": "FILE_TO_USER_INSERT" }
    }
}
```

* HTTP 응답코드

    * 200
    * 401
    * 500

## Project > Category

프로젝트 카테고리 관련 API

### GET /project/v1/project-categories

프로젝트 카테고리 목록 조회

프로젝트 카테고리 생성은 admin 페이지에 접속하여 추가할 수 있습니다.

* `admin 페이지 > 테넌트 관리 > 프로젝트 > 카테고리 관리`

#### Request

* Parameters

    * 없음

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": [
        {
            "id": "4148669017736732092",
            "parentProjectCategoryId": null,
            "name": "프로젝트 문의",
            "order": 0
        },
        {
            "id": "4148669060715012360",
            "parentProjectCategoryId": "4148669017736732092",
            "name": "CS",
            "order": 0
        }
    ]
}
```

* HTTP 응답코드

    * 200
    * 401
    * 500

## Project > Projects

* 프로젝트 관련 API

### POST /project/v1/projects

* 프로젝트 생성

#### Request

* Body

```javascript
{
    "projectCategoryId": "{projectCategoryId}", /* Optional 프로젝트 카테고리 설정시 사용*/
    "code": "",                         /* 화면에 보이는 프로젝트 명 */
    "description": "",
    "scope": "private"                  /* private | public */
}
```

* 요청자가 속한 organization 소속으로 project 를 생성

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 409
    * 500

### GET /project/v1/projects

* 접근 가능한 프로젝트 목록

#### Request

* Parameters:

```
  member=me
  page={}           /* 페이지번호(0 base), Default value : 0 */
  size={}           /* 페이지사이즈: 20, 최댓값: 100 */
  type={}           /* private, public (default public) */
  scope={}          /* type이 public인경우, private, public (default private) */
  state={}          /* active,archived */
```

#### Response

```javascript
{
   "header":{
      "isSuccessful":true,
      "resultCode":0,
      "resultMessage":"Success"
   },
   "result":[
      {
         "id":"1",
         "code":"techcenter",
         "description":"기술센터 업무용 프로젝트 입니다.",
         "state": "",
         "scope":"public",
         "type" : "project", /* PUBLIC: 일반 프로젝트, PRIVATE: 개인간 프로젝트 */
         "organization":{
            "id":"1"
         },
         "drive":{
            "id":"1"
         },
         "wiki":{
            "id":"1"
         },
         "projectCategoryId": null  /* nullable 값이 있으면, 카테고리 있는 프로젝트 */
      }
   ],
   "totalCount":1
}
```

* Parameters

    * member=me

        * 내가 속한 프로젝트만 응답
    * state=active, archived

        * 프로젝트 상태가 active 또는 archived 인 목록요청
        * state 종류는 다음과 같음: active\|archived\|deleted
    * scope=private,public

        * 프로젝트 접근범위가 private 또는 public인 목록 요청
        * scope 종류는 다음과 같음: private\|public

            * private: 프로젝트 멤버만 접근 가능한 프로젝트
            * public: guest가 아닌 org 멤버면 누구나 접근 가능한 프로젝트

                * 권한 세부 설정이 필요함
        * type=private,pubilc

            * type=private 이 포함되면 개인 프로젝트를 응답
            * 개인 프로젝트가 응답에 포함되는 경우, 항상 제일 처음에 응답됨
            * type 조건이 명시되지 않는 경우 type=public 으로 동작
* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}

* 프로젝트 한 개의 정보를 확인

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "code": "",
        "description": "",
        "scope": "private",
        "organizationId": "",
        "projectCategoryId": null  /* nullable 값이 있으면, 카테고리 있는 프로젝트 */
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### PUT /project/v1/projects/{project-id}

* 프로젝트 정보를 수정합니다.
* 프로젝트 어드민 권한이 필요합니다.

#### Request

* Body

```javascript
{
    "code": "",                                 /* 화면에 보이는 프로젝트 명 */
    "description": "",
    "projectCategoryId": "{projectCategoryId}"  /* Optional 프로젝트 카테고리 변경 시 사용 */
}
```

* 요청 본문에 포함하지 않은 필드는 변경되지 않습니다.
* `code` 는 다른 프로젝트와 중복될 수 없으며, 3 \~ 30 자로 입력합니다.
* `projectCategoryId` 는 `GET /project/v1/project-categories` 로 조회한 카테고리의 id 를 사용합니다.
* 보관(archived) 상태인 프로젝트는 수정할 수 없습니다. `POST /project/v1/projects/{project-id}/set-active` 로 사용 상태로 되돌린 후 수정합니다.

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 400 - 요청 본문이 없거나, 이미 사용 중인 프로젝트 명이거나, `code`/`description` 형식·길이 제한을 위반한 경우, 존재하지 않는 프로젝트 카테고리인 경우, 보관 상태인 프로젝트를 수정하려는 경우
    * 401
    * 403 - 프로젝트를 수정할 권한이 없는 경우
    * 404 - 존재하지 않는 프로젝트인 경우
    * 500

### POST /project/v1/projects/{project-id}/set-archive

* 프로젝트를 보관(archived) 상태로 변경합니다.
* 프로젝트 어드민 권한이 필요합니다.

#### Request

* Body

    * 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403 - 프로젝트를 수정할 권한이 없는 경우
    * 404 - 존재하지 않는 프로젝트인 경우
    * 500

### POST /project/v1/projects/{project-id}/set-active

* 보관(archived) 상태인 프로젝트를 사용(active) 상태로 되돌립니다.
* 프로젝트 어드민 권한이 필요합니다.

#### Request

* Body

    * 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403 - 프로젝트를 수정할 권한이 없는 경우
    * 404 - 존재하지 않는 프로젝트인 경우
    * 500

### POST /project/v1/projects/is-creatable

* 프로젝트를 생성할 수 있는 지 확인합니다.

#### Request

```javascript
{
    "code": ""
}
```

* 이미 존재하지 않는 프로젝트여야 합니다.
* 이름이 조건에 맞아야 합니다. (한중일영숫자 특수문자 일부)

#### Response

* 성공

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* 실패
* HTTP 응답코드

    * 200
    * 400 - 조건에 맞지 않는 이름
    * 401
    * 403
    * 404
    * 409 - 이미 존재하는 이름

## Project > Projects > Services

* 프로젝트 하위 서비스(업무·위키·드라이브) 권한 관련 API

### GET /project/v1/projects/{project-id}/services/{service}

* 프로젝트 하위 서비스(업무·위키·드라이브)의 사용 여부와 권한 설정을 조회합니다.

#### Request

* Path

    * `service`: `post`(업무), `wiki`(위키), `drive`(드라이브) 중 하나

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "use": true,                         /* 서비스 사용 여부 */
        "permission": {
            "organizationIdList": ["{organizationId}"], /* read/register 가 all 일 때 공개할 조직 */
            "read": "basic",                 /* 읽기 */
            "register": "basic",             /* 등록 */
            "update": "basic",               /* 수정 */
            "delete": "fromOnly",            /* 이동·삭제·공유 */
            "commentUpdateOrDelete": "fromOnly" /* 댓글 수정·삭제 */
        }
    }
}
```

* 권한 값

    * `all`: `organizationIdList` 에 지정한 조직의 멤버
    * `basic`: 프로젝트 멤버와 등록자·담당자·참조자 (위키는 등록자·참조자, 드라이브는 등록자)
    * `projectMemberOnly`: 프로젝트 멤버
    * `fromOnly`: 본인이 등록한 것만
    * `none`: 허용하지 않음
* 서비스별 설정 가능한 값

| 필드 | post | wiki | drive |
| --- | ---- | ---- | ----- |
| read | all, basic | all, basic | all, basic |
| register | all, basic | all, basic | all, basic |
| update | none, basic, projectMemberOnly, fromOnly | none, basic, projectMemberOnly, fromOnly | none, basic, fromOnly |
| delete | none, projectMemberOnly, fromOnly | fromOnly | projectMemberOnly, fromOnly |
| commentUpdateOrDelete | none, fromOnly | none, fromOnly | fromOnly |

* HTTP 응답코드

    * 200
    * 401
    * 404 - 존재하지 않는 프로젝트이거나, 지원하지 않는 `service` 인 경우
    * 500

### PUT /project/v1/projects/{project-id}/services/{service}

* 프로젝트 하위 서비스를 사용하도록 켜거나 권한을 설정합니다. 사용 해제는 지원하지 않습니다.
* 프로젝트 어드민 권한이 필요합니다.

#### Request

* Path

    * `service`: `post`, `wiki`, `drive` 중 하나
* Body

```javascript
{
    "permission": {
        "organizationIdList": ["{organizationId}"],
        "read": "all",
        "register": "basic",
        "update": "projectMemberOnly",
        "delete": "fromOnly",
        "commentUpdateOrDelete": "fromOnly"
    }
}
```

* 권한 값

    * `all`: `organizationIdList` 에 지정한 조직의 멤버
    * `basic`: 프로젝트 멤버와 등록자·담당자·참조자 (위키는 등록자·참조자, 드라이브는 등록자)
    * `projectMemberOnly`: 프로젝트 멤버
    * `fromOnly`: 본인이 등록한 것만
    * `none`: 허용하지 않음
* 서비스별 설정 가능한 값

| 필드 | post | wiki | drive |
| --- | ---- | ---- | ----- |
| read | all, basic | all, basic | all, basic |
| register | all, basic | all, basic | all, basic |
| update | none, basic, projectMemberOnly, fromOnly | none, basic, projectMemberOnly, fromOnly | none, basic, fromOnly |
| delete | none, projectMemberOnly, fromOnly | fromOnly | projectMemberOnly, fromOnly |
| commentUpdateOrDelete | none, fromOnly | none, fromOnly | fromOnly |

* `register` 는 `read` 보다 넓게 설정할 수 없습니다. 예: `read` 가 `basic` 이면 `register` 는 `all` 로 설정할 수 없습니다.
* 드라이브

    * `update` 가 `basic` 이면 멤버가 모든 파일을 편집할 수 있습니다.
    * `delete` 가 `projectMemberOnly` 이면 등록자와 멤버, `fromOnly` 이면 등록자와 관리자가 할 수 있습니다.
* `use`

    * 생략하거나 `true` 만 보낼 수 있습니다. 생략하면 사용 여부는 바뀌지 않습니다.
    * `null` 은 생략과 같습니다.
    * `false` 등 그 밖의 값은 400 으로 거절합니다.
* `permission` 을 보내면 `organizationIdList` 는 보낸 목록으로 통째로 바뀝니다. 생략하면 공개 조직이 모두 삭제됩니다.
* 히든 프로젝트는 `read`, `register` 를 변경할 수 없습니다.

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 400 - 요청 본문이 없거나, `use` 에 `true`·`null` 외의 값을 보낸 경우
    * 401
    * 403 - 프로젝트 어드민 권한이 없거나, 히든 프로젝트의 `read`/`register` 를 변경하려는 경우
    * 404 - 존재하지 않는 프로젝트이거나, 지원하지 않는 `service` 인 경우
    * 500

## Project > Projects > Workflows

* 프로젝트 업무 상태 관련 API

### GET /project/v1/projects/{project-id}/workflows

* {project-id}에 해당하는 프로젝트의 업무 상태를 조회합니다.

#### Request

* 없음

#### Response

```javascript
{
  "header": {
    "resultCode": 0,
    "resultMessage": "",
    "isSuccessful": true
  },
  "result": [
    {
      "id": "1",
      "name": "대기",
      "order": 0,                                   /* 같은 workflow class 내에서의 순서 */
      "names": [
        { "locale": "ko_KR", "name": "대기" },
        { "locale": "en_US", "name": "대기" },
        { "locale": "ja_JP", "name": "대기" },
        { "locale": "zh_CN", "name": "대기" }
      ],
      "class": "backlog"
    },
    {
      "id": "2",
      "name": "등록",
      "order": 100,
      "names": [
        { "locale": "en_US", "name": "To Do" },
        { "locale": "ko_KR", "name": "할 일" },
        { "locale": "zh_CN", "name": "要做" },
        { "locale": "ja_JP", "name": "登録" }
      ],
      "class": "registered"
    },
    {
      "id": "3",
      "name": "진행",
      "order": 200,
      "names": [
        { "locale": "ko_KR", "name": "진행" },
        { "locale": "zh_CN", "name": "进行中" },
        { "locale": "en_US", "name": "Doing" },
        { "locale": "ja_JP", "name": "進行中" }
      ],
      "class": "working"
    },
    {
      "id": "4",
      "name": "완료",
      "order": 400,
      "names": [
        { "locale": "ko_KR", "name": "완료" },
        { "locale": "zh_CN", "name": "完成" },
        { "locale": "en_US", "name": "Done" },
        { "locale": "ja_JP", "name": "完了" }
      ],
      "class": "closed"
    }
  ],
  "totalCount": 4
}
```

* workflow class 종류

    * backlog: 대기
    * registered: 등록 (= 할 일)
    * working: 진행 중
    * closed: 완료
* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### POST /project/v1/projects/{project-id}/workflows

* 업무 상태를 추가합니다.

#### Request

```javascript
{
    "name": "완료",                              // 업무 상태 이름
    "order": 400,                                // 정렬 순서
    "names": [                                   // 다국어 설정
        { "locale": "ko_KR", "name": "완료" },
        { "locale": "zh_CN", "name": "完成" },
        { "locale": "en_US", "name": "Done" },
        { "locale": "ja_JP", "name": "完了" }
    ],
    "class": "closed"                            // 업무 상태 class - backlog: 대기, registered: 등록 (= 할 일), working: 진행 중, closed: 완료
}
```

#### Response

```javascript
{
  "header": {
    "resultCode": 0,
    "resultMessage": "",
    "isSuccessful": true
  },
  "result": null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### PUT /project/v1/projects/{project-id}/workflows/{workflow-id}

* 업무 상태를 수정합니다.

#### Request

```javascript
{
    "name": "완료",                              // 업무 상태 이름
    "order": 400,                                // 정렬 순서
    "names": [                                   // 다국어 설정
        { "locale": "ko_KR", "name": "완료" },
        { "locale": "zh_CN", "name": "完成" },
        { "locale": "en_US", "name": "Done" },
        { "locale": "ja_JP", "name": "完了" }
    ],
    "class": "closed"                            // 업무 상태 class - backlog: 대기, registered: 등록 (= 할 일), working: 진행 중, closed: 완료
}
```

#### Response

```javascript
{
  "header": {
    "resultCode": 0,
    "resultMessage": "",
    "isSuccessful": true
  },
  "result": null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### POST /project/v1/projects/{project-id}/workflows/{workflow-id}/delete

* 업무 상태를 삭제합니다.

#### Request

```javascript
{
    "toBeWorkflowId": "3629707640373969653"
}
```

* 삭제될 상태로 설정된 업무의 상태를 toBeWorkflowId로 변경합니다.

#### Response

```javascript
{
  "header": {
    "resultCode": 0,
    "resultMessage": "",
    "isSuccessful": true
  },
  "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

## Project > Projects > EmailAddress

* 프로젝트 메일 관련 API

### POST /project/v1/projects/{project-id}/email-addresses

* 프로젝트 하위에 이메일 생성

#### Request

* Body

```javascript
{
    "emailAddress": "",
    "name": ""
}
```

* emailAddress

    * 해당 프로젝트에서 앞으로 수신에 사용할 메일 주소이므로 다음의 제약을 지켜서 생성 요청 해야 함

        * 도메인 파트는 해당 테넌트에서 메일 수신 도메인으로 사용할 수 있는 것을 사용해야 함

            * `{domain}.dooray.com` 혹은 별도 등록한 사용자 메일 도메인
        * 로컬 파트는 해당 테넌트에서 다른 곳(아래)에서 현재까지 사용되지 않는 것이어야 함

            * 사용자 메일 주소 (alias 포함)
            * 다른 프로젝트의 메일주소
            * 메신저 대화방에 부여된 메일 주소
            * DL 에 부여된 메일 주소
    * 제약사항에 위배되는 경우 HTTP 응답코드 `400` 응답을 함

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 409
    * 500

### GET /project/v1/projects/{project-id}/email-addresses/{email-address-id}

* 프로젝트 메일 정보 확인

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "emailAddress": "",
        "name": ""
    }
}
```

## Project > Projects > Tags

* 프로젝트 태그 관련 API

### POST /project/v1/projects/{project-id}/tags

* 프로젝트에 태그 생성

#### Request

* Body

```javascript
{
    "name": "",
    "color": "ffffff"
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 409
    * 500

### 참고

* 태그 생성

    * {group name}:{tag name}

        * group name 선택사항
        * group name 이 없으면 개별 태그 생성

#### 개별 태그

* Request Body

```javascript
{
    "name": "myTag",
    "color": "ffffff"
}
```

#### 그룹 태그

* Request Body

```javascript
{
    "name": "myGroup:myTag1",
    "color": "ffffff"
}
```

* Request Body

```javascript
{
    "name": "myGroup:myTag2",
    "color": "ffffff"
}
```

### GET /project/v1/projects/{project-id}/tags

#### Request

* Parameters

```
    page={}       /* 기본값 0 */
    size={}       /* 기본값: 20, 최댓값: 100 */
```

#### Response

* Body

```
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": [{
        "id": "1",
        "name": "Q1가입경로: 기타",
        "color": "c6eab3",
        "tagGroup": {
            "id": "",
            "name": "",
            "mandatory": true,
            "selectOne": false
        }
    },{
        "id": "2",
        "name": " 본사권유",
        "color": "c6eab3",
        "tagGroup": null
    }],
    "totalCount": 2
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 404
    * 500
* tagGroup

    * mandatory

        * true인 경우

            * 업무등록시 해당 tag group에서 하나이상의 tag가 할당 되어야 함
    * selectOne

        * true인 경우

            * 업무등록시 해당 그룹에서 하나의 tag를 할당 되어야 함
        * false인 경우

            * 업무등록시 해당 그룹에서 하나 이상의 tag를 할당 되어야 함

### GET /project/v1/projects/{project-id}/tags/{tag-id}

* 프로젝트 태그 정보 확인

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "name": "",
        "color": "ffffff",
        "tagGroup": {
            "id": "",
            "name": "",
            "mandatory": true,
            "selectOne": false
        }
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 404
    * 500

### PUT /project/v1/projects/{project-id}/tag-groups/{id}

* 태그 그룹 수정

#### Request

```
{
    "mandatory": true,                  /* 해당 tag 그룹 내의 태그를 필수 태그로 지정 */
    "selectOne": false                  /* 해당 tag 그룹 내의 태그는 하나만 선택 가능 */
}
```

#### Response

```
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

## Project > Projects > Milestones

### POST /project/v1/projects/{project-id}/milestones

* 단계 생성

#### Request

```javascript
{
    "name":"단계 1단계",
    "startedAt":"2015-06-22+09:00",
    "endedAt":"2015-08-22+09:00"
}
```

#### Response

```javascript
{
    "header":{
        "isSuccessful":true,
        "resultCode":0,
        "resultMessage":""
    },
    "result":{
        "id":""
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}/milestones

* 프로젝트 단계 목록 확인

#### Request

* Parameters

```
    page={}             /* 기본값: 0 */
    size={}             /* 기본값: 20, 최댓값: 100 */
    status={}           /* open | closed */
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [{
        "id": "1",
        "name": "단계 1단계",
        "status": "open",                             /* open, closed */
        "startedAt": "2019-06-20+09:00",
        "endedAt": "2019-08-25+09:00",
        "closedAt": null,
        "createdAt": "2019-06-20T11:30:00+09:00",
        "updatedAt": "2019-08-20T11:30:00+09:00",
    }],
    "totalCount": "1"
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404 project-id 가 존재하지 않는 경우
    * 500

### GET /project/v1/projects/{project-id}/milestones/{milestone-id}

* 단계 상세 조회

#### Request

* 없음

#### Response

```javascript
{
    "header":{
        "isSuccessful":true,
        "resultCode":0,
        "resultMessage":""
    },
    "result":{
        "id":"1",
        "name":"단계 1단계",
        "status":"open",
        "startedAt":"2015-06-20+09:00",
        "endedAt":"2015-08-25+09:00",
        "closedAt":null,
        "createdAt":"2015-06-20T11:30:00+09:00",
        "updatedAt":"2015-08-20T11:30:00+09:00"

    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### PUT /project/v1/projects/{project-id}/milestones/{milestone-id}

* 단계 수정

#### Request

```javascript
{
    "name":"단계 2단계",
    "status":"closed",
    "startedAt":"2015-07-22+09:00",
    "endedAt":"2015-08-22+09:00"
}
```

#### Response

```javascript
{
    "header":{
        "isSuccessful":true,
        "resultCode":0,
        "resultMessage":""
    },
    "result":null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### DELETE /project/v1/projects/{project-id}/milestones/{milestone-id}

* 단계 삭제

#### Request

* 없음

#### Response

```javascript
{
    "header":{
        "isSuccessful":true,
        "resultCode":0,
        "resultMessage":""
    },
    "result":null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

## Project > Projects > Task Hooks

* 업무 Hook 에 관련한 API
* 프로젝트의 업무에서 발생한 이벤트를 지정한 URL 로 전송합니다.

### POST /project/v1/projects/{project-id}/task-hooks

* 업무 Hook 생성

#### Request

* Body

```javascript
{
    "url": "",                                          /* 필수. 이벤트를 수신할 URL */
    "sendEvents": [ "postCreated", "postCommentCreated", "postTagChanged", "postDueDateChanged", "postWorkflowChanged" ],
    "option": { // Optional.  postCreated, postBodyChanged, postCommentCreated, postCommentUpdated event 에 사용가능
        "body" : {
            "include": false,
            "embedInlineImage": false
        }
    }
}
```

* `sendEvents` 에 사용할 수 있는 이벤트

    * postCreated, postTagChanged, postWorkflowChanged, postDueDateChanged, postCommentCreated, postSubjectChanged, postBodyChanged, postUserChanged, postMilestoneChanged, postParentChanged, postMoved
    * 1개 url 이 여러 이벤트를 모두 받는 것이 가능.
    * 목록에 없는 값은 무시되며, 유효한 이벤트가 하나도 없으면 400 으로 응답합니다.
* option은 postCreated, postBodyChanged, postCommentCreated, postCommentUpdated 이벤트에 사용 가능

    * body.include - true시 hook request body에 body 내용을 포함
    * body.embedInlineImage - true시 인라인 이미지 url을 base64 이미지 형태로 변경 응답
    * option 을 생략하면 body.include 는 true, body.embedInlineImage 는 false 로 생성됩니다.

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400 url 이 없거나 형식이 아닌 경우, 유효한 sendEvents 가 없는 경우
    * 401
    * 403 프로젝트 관리자가 아닌 경우
    * 404 project-id 에 해당하는 프로젝트가 없는 경우
    * 500

### GET /project/v1/projects/{project-id}/task-hooks

* 업무 Hook 목록 조회

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [
        {
            "id": "",
            "url": "",
            "sendEvents": [ "postCreated" ],
            "active": true,
            "option": { "body": { "include": false, "embedInlineImage": false } },
            "createdAt": "2026-10-28T10:00:00+09:00",
            "updatedAt": "2026-10-28T10:00:00+09:00"
        }
    ]
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}/task-hooks/{task-hook-id}

* 업무 Hook 단건 조회

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "url": "",
        "sendEvents": [ "postCreated" ],
        "active": true,
        "option": { "body": { "include": false, "embedInlineImage": false } },
        "createdAt": "2026-10-28T10:00:00+09:00",
        "updatedAt": "2026-10-28T10:00:00+09:00"
    }
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404 task-hook-id 에 해당하는 Hook 이 없는 경우
    * 500

### DELETE /project/v1/projects/{project-id}/task-hooks/{task-hook-id}

* 업무 Hook 삭제

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404 task-hook-id 에 해당하는 Hook 이 없는 경우
    * 500

## Project > Projects > Project Hooks

* 프로젝트 Hook 에 관련한 API
* 프로젝트 자체(상태, 코드, 멤버, 서비스 사용 여부)의 변경 이벤트를 지정한 URL 로 전송합니다.

### POST /project/v1/projects/{project-id}/project-hooks

* 프로젝트 Hook 생성

#### Request

* Body

```javascript
{
    "url": "",                                          /* 필수. 이벤트를 수신할 URL */
    "sendEvents": [ "stateChanged", "codeChanged", "memberChanged" ]
}
```

* `sendEvents` 에 사용할 수 있는 이벤트

    * stateChanged - 프로젝트 상태 변경 (사용/보관)
    * codeChanged - 프로젝트 코드 변경
    * memberChanged - 프로젝트 멤버 변경
    * driveUseFlagChanged - 프로젝트 드라이브 사용 여부 변경
    * wikiUseFlagChanged - 프로젝트 위키 사용 여부 변경
    * 1개 url 이 여러 이벤트를 모두 받는 것이 가능.
    * 목록에 없는 값은 무시되며, 유효한 이벤트가 하나도 없으면 400 으로 응답합니다.

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400 url 이 없거나 형식이 아닌 경우, 유효한 sendEvents 가 없는 경우
    * 401
    * 403 프로젝트 관리자가 아닌 경우
    * 404 project-id 에 해당하는 프로젝트가 없는 경우
    * 500

### GET /project/v1/projects/{project-id}/project-hooks

* 프로젝트 Hook 목록 조회
* 요청·응답 형태는 [GET task-hooks](#get-projectv1projectsproject-idtask-hooks) 와 같습니다.
* 응답에 `option` 이 포함되지만 프로젝트 Hook 에는 적용되지 않으므로 무시하면 됩니다.

### GET /project/v1/projects/{project-id}/project-hooks/{project-hook-id}

* 프로젝트 Hook 단건 조회
* 요청·응답 형태는 [GET task-hooks/{task-hook-id}](#get-projectv1projectsproject-idtask-hookstask-hook-id) 와 같습니다.
* 404 project-hook-id 에 해당하는 Hook 이 없는 경우

### DELETE /project/v1/projects/{project-id}/project-hooks/{project-hook-id}

* 프로젝트 Hook 삭제
* 요청·응답 형태는 [DELETE task-hooks/{task-hook-id}](#delete-projectv1projectsproject-idtask-hookstask-hook-id) 와 같습니다.
* 404 project-hook-id 에 해당하는 Hook 이 없는 경우

## Project > Projects > Members

* 프로젝트 멤버 관련 API

### POST /project/v1/projects/{project-id}/members

* 프로젝트에 멤버 추가

#### Request

* Body

```javascript
{
    "organizationMemberId": "",
    "role": "member"                                /* admin | member */
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 409
    * 500

### GET /project/v1/projects/{project-id}/members

* 프로젝트 멤버 확인

#### Request

* Parameters

```
    page={}                         /* 기본값: 0 */
    size={}                         /* 기본값: 20, 최댓값: 100 */
    roles={project-role-list}       /* admin, member, 디폴트 모두 조회 */
```

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [{
        "organizationMemberId": "1",
        "role": "admin"             /* admin | member */
    }],
    "totalCount": "1"
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}/members/{member-id}

* 프로젝트 멤버 확인

#### Request

* 없음

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "organizationMemberId": "1",
        "role": "admin"             /* admin | member | postuser | leaver */
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### DELETE /project/v1/projects/{project-id}/members/{member-id}

* 프로젝트 멤버 삭제

#### Request

* 없음

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

## Project > Projects > MemberGroups

* 프로젝트 멤버 그룹 관련 API

### GET /project/v1/projects/{project-id}/member-groups

* 프로젝트 멤버그룹목록 확인

#### Request

```
    page={}         /* 기본값: 0 */
    size={}         /* 기본값: 20, 최댓값: 100 */
```

#### Response

```javascript
{
   "header":{
      "isSuccessful":true,
      "resultCode":0,
      "resultMessage":""
   },
   "result":[
      {
         "id":"1",
         "code":"mygroup",
         "project":{
            "id":"100",
            "code": "project-code"
         },
         "createdAt":"2021-11-25T15:09:31+09:00",
         "updatedAt":"2021-11-25T15:09:31+09:00"
      }
   ]
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}/member-groups/{member-group-id}

* 프로젝트 멤버그룹 확인

#### Request

\*없음

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "1",
        "code": "mygroup",
        "project": {
            "id": "100",
            "code": "project-code"
        },
        "createdAt": "2021-11-25T15:09:31+09:00",
        "updatedAt": "2021-11-25T15:09:31+09:00",
        "members": [
            {
                "organizationMember": {
                    "id": "1000",
                    "name": ""
                }
            }
        ]
    }
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

## Project > Projects > Template

### POST /project/v1/projects/{project-id}/templates

* 프로젝트에 업무 템플릿 등록

#### Request

* Body

```javascript
{
    "templateName": "요건 등록",                /* 필수 필드 */
    "users": {
        "to": [{
            "type": "member",
            "member": {
                "organizationMemberId": "1"
            }
        }, {
            "type": "member",
            "member": {
                "organizationMemberId": "2"
            }
        }, {
            "type": "emailUser",
            "emailUser": {
                "emailAddress": "",
                "name": ""
            }
        }],
        "cc": []
    },
    "body": {
        "mimeType": "text/x-markdown",          /* text/html text/x-markdown */
        "content": ""
    },
    "guide": {                                  /* 템플릿 쓰기 창에서 사용자에게 보여주는 가이드 내용 */
        "mimeType": "text/x-markdown",          /* text/html text/x-markdown */
        "content": ""
    },
    "subject": "템플릿 테스트",
    "dueDate": "2019-09-25T23:59:00+09:00",
    "dueDateFlag": true,
    "milestoneId": "1",                         /* 프로젝트에 속한 단계 중 선택, 단계ID */
    "tagIds": ["1"],                            /* 프로젝트에 속한 Tag 중 선택, TagID 목록 */
    "priority": "none",                         /* hightest, high, normal, low, lowest, none */
    "isDefault": false                          /* 템플릿을 해당 프로젝트의 기본 템플릿으로 할지 결정 */
                                                /* 기본 템플릿은 업무쓰기 창을 열때, 사용자의 별도 선택 없이 템플릿 내용이 바로 채워지는 형태 */
}
```

* templateName 만 필수 필드, 나머지 필드는 모두 optional
* dueDate, dueDateFlag 의미

    * 일정없음

        * dueDateFlag:false
    * 일정이 있으나, 날짜가 미정인 상태

        * dueDateFlag:true dueDate:null
    * 일정이 있고, 날짜가 정해진 상태

        * dueDateFlag:true dueDate:2019-04-15T12:34:56+09:00

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "1"
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}/templates

* 템플릿 목록 응답 합니다

    * body, guide 등은 포함하지 않습니다.

#### Request

* Parameters

```
    page={}            /* 기본값: 0 */
    size={}            /* 기본값: 20, 최댓값: 100 */
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [{
        "id": "",
        "templateName": "템플릿 이름",
        "project": {
            "id": "",
            "code": ""
        },
        "users": {
            "to": [{
                "type": "member",
                "member": {
                    "organizationMemberId": "1",
                }
            },{
                "type": "emailuser",
                "emailuser": {
                    "emailAddress": "",
                    "name": ""
                }
            }],
            "cc": [],
        },
        "subject": "템플릿 테스트",
        "dueDate": "",
        "dueDateFlag": true,
        "milestone": {
            "id": "1",
            "name": ""
        },
        "tags": [{
            "id": "1"
        }],
        "isDefault": true,
        "priority": ""
    }],
    "totalCount": 1
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}/templates/{template-id}

#### Request

* Parameters

```
interpolation={}            /* true false(default) */
```

* `interpolation=true` 인 경우 ${year} 등의 [템플릿 매크로](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/2896332917094559861)를 치환하여 응답합니다.

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "templateName": "템플릿 이름",
        "project": {
            "id": "",
            "code": ""
        },
        "users": {
            "to": [{
                "type": "member",
                "member": {
                    "organizationMemberId": "1",
                }
            },{
                "type": "emailuser",
                "emailuser": {
                    "emailAddress": "",
                    "name": ""
                }
            }],
            "cc": [],
        },
        "body": {
            "mimeType": "text/x-markdown",               /* text/html text/x-markdown */
            "content": ""
        },
        "guide": {
            "mimeType": "text/x-markdown",               /* text/html text/plain text/x-markdown */
            "content": ""
        },
        "subject": "템플릿 테스트",
        "dueDate": "",
        "dueDateFlag": true,
        "milestone": {
            "id": "1",
            "name": ""
        },
        "tags": [{
            "id": "1"
        }],
        "isDefault": true,
        "priority": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### PUT /project/v1/projects/{project-id}/templates/{template-id}

#### Request

* Body

```javascript
{
    "templateName": "요건 등록",                /* 필수 필드 */
    "users": {
        "to": [{
            "type": "member",
            "member": {
                "organizationMemberId": "1"
            }
        }, {
            "type": "member",
            "member": {
                "organizationMemberId": "2"
            }
        }, {
            "type": "emailUser",
            "emailUser": {
                "emailAddress": "",
                "name": ""
            }
        }],
        "cc": []
    },
    "body": {
        "mimeType": "text/x-markdown",          /* text/html text/x-markdown */
        "content": ""
    },
    "guide": {                                  /* 템플릿 쓰기 창에서 사용자에게 보여주는 가이드 내용 */
        "mimeType": "text/x-markdown",          /* text/html text/x-markdown */
        "content": ""
    },
    "subject": "템플릿 테스트",
    "dueDate": "2019-09-25T23:59:00+09:00",
    "dueDateFlag": true,
    "milestoneId": "1",                         /* 프로젝트에 속한 단계 중 선택, 단계ID */
    "tagIds": ["1"],                            /* 프로젝트에 속한 Tag 중 선택, TagID 목록 */
    "priority": "none",                         /* hightest, high, normal, low, lowest, none */
    "isDefault": false                          /* 템플릿을 해당 프로젝트의 기본 템플릿으로 할지 결정 */
                                                /* 기본 템플릿은 업무쓰기 창을 열때, 사용자의 별도 선택 없이 템플릿 내용이 바로 채워지는 형태 */
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### DELETE /project/v1/projects/{project-id}/templates/{template-id}

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

## Project > Posts

* 업무 관리

### GET /project/v1/posts (Deprecated)

* **Deprecated** — `GET /project/v2/projects/*/posts` 를 사용해 주세요. `projectIds` 를 지정하면 이 API 와 동일하게 동작합니다.
* 여러 프로젝트의 업무 목록을 한 번에 조회
* 프로젝트별로 묶지 않고 단일 목록으로 응답합니다. 각 업무의 `project.id` 로 소속 프로젝트를 구분합니다.
* **조회 범위는 요청자가 멤버인 프로젝트로 제한됩니다.** `projectIds` 에 멤버가 아닌 프로젝트를 넣어도 그 프로젝트의 업무는 응답에 포함되지 않습니다.
* 멤버가 아닌 프로젝트에서 본인이 담당자·참조자인 업무도 이 API 로는 조회되지 않습니다. 해당 업무는 `GET /project/v1/projects/{project-id}/posts` 로 조회해 주세요.
* 업무 제목·본문·댓글 등 검색어 필터는 지원하지 않습니다. 제목 검색은 `GET /project/v2/projects/*/posts` 의 `subjects` 를, 그 외 검색은 `GET /project/v1/projects/{project-id}/posts` 를 프로젝트별로 호출해 주세요.

#### Request

* Parameters

```
# 필수 조건
    projectIds={projectId},{}                   /* 조회할 프로젝트 ID 목록. 최대 100 개 */

# 페이징 조건
    page={}                                     /* 기본값 0 */
    size={}                                     /* 기본값 20, 최댓값 100 */

# 필터 조건
    postWorkflowClasses={},{}                   /* backlog registered working closed */
    toMemberIds={organizationMemberId}          /* 특정 멤버가 담당자인 업무 목록 */
    createdAt={DATE_PATTERN}                    /* 생성시간 기준 필터 */
    updatedAt={DATE_PATTERN}                    /* 업데이트 기준 필터 */
    dueAt={DATE_PATTERN}                        /* 만기시간 기준 필터 */

    {DATE_PATTERN} 은 `GET /project/v1/projects/{project-id}/posts` 와 동일합니다.

# 정렬 조건
    order={}                                    /* postDueAt, postUpdatedAt, createdAt. 역순 정렬은 `-` 를 앞에 붙임 */
```

* `projectIds` 가 없거나, 비어 있거나, 숫자가 아니거나, 100 개를 초과하면 400 을 응답합니다.
* 그 외 `GET /project/v1/projects/{project-id}/posts` 의 필터 조건도 같은 값 처리 규칙으로 전달됩니다. 단 `tagIds` `milestoneIds` `postWorkflowIds` `parentPostId` `postNumber` 는 특정 프로젝트 안에서만 의미가 있는 식별자이므로 사용을 권장하지 않습니다.

#### Response

* Body

    * `GET /project/v1/projects/{project-id}/posts` 와 동일한 업무 객체 목록입니다.

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [{
        "id": "",                               /* 업무 ID */
        "subject": "",                          /* 업무 제목 */
        "project": {
            "id": "",                           /* 프로젝트 ID */
            "code": ""                          /* 프로젝트 명칭 */
        },
        "taskNumber": "",                       /* projectCode/number */
        "closed": false,
        "createdAt": "",
        "updatedAt": "",
        "dueDate": "",
        "dueDateFlag": "",
        "number": 1,                            /* 업무 번호. 1 부터 시작 */
        "priority": "",
        "parent": {                             /* 상위 업무 */
            "id": "",
            "number": "",
            "subject": ""
        },
        "workflowClass": "working",             /* registered, working, closed */
        "workflow": {
            "id": "",
            "name": ""
        },
        "milestone": {
            "id": "",
            "name": ""
        },
        "tags": [{
            "id": ""
        }],
        "users": {
            "from": { "type": "member", "member": { "organizationMemberId": "" } },
            "to": [{
                "type": "member",               /* member, emailUser, group */
                "member": { "organizationMemberId": "" },
                "workflow": { "id": "", "name": "" }
            }],
            "cc": [{
                "type": "group",
                "group": {
                    "projectMemberGroupId": "",
                    "members": [{ "organizationMemberId": "" }]
                }
            }]
        }
    }],
    "totalCount": 10
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 500

### GET /project/v2/projects/\*/posts

* 여러 프로젝트의 업무 목록을 한 번에 조회하거나, 요청자가 멤버인 전체 프로젝트에서 업무 제목으로 검색
* `projectIds` 와 `subjects` 중 하나를 지정합니다.

    * `projectIds` 를 지정하면 `GET /project/v1/posts` 와 동일하게 동작합니다.
    * `subjects` 를 지정하면 요청자가 멤버인 전체 프로젝트에서 제목으로 검색합니다. 특정 프로젝트로 범위를 좁힐 수 없습니다.
* 프로젝트별로 묶지 않고 단일 목록으로 응답합니다. 각 업무의 `project.id` 로 소속 프로젝트를 구분합니다.
* **조회 범위는 요청자가 멤버인 프로젝트로 제한됩니다.** 멤버가 아닌 프로젝트에서 본인이 담당자·참조자인 업무는 조회되지 않습니다.
* 업무 본문·댓글 등 제목 외 검색어 필터는 지원하지 않습니다.

#### Request

* Parameters

```
# 필수 조건 (둘 중 하나)
    projectIds={projectId},{}                   /* 조회할 프로젝트 ID 목록. 최대 100 개 */
    subjects={}                                 /* 업무 제목 검색어. 요청자가 멤버인 전체 프로젝트에서 검색 */

# 페이징 조건
    page={}                                     /* 기본값 0 */
    size={}                                     /* 기본값 20, 최댓값 100 */

# 필터 조건
    postWorkflowClasses={},{}                   /* backlog registered working closed */
    toMemberIds={organizationMemberId}          /* 특정 멤버가 담당자인 업무 목록 */
    createdAt={DATE_PATTERN}                    /* 생성시간 기준 필터 */
    updatedAt={DATE_PATTERN}                    /* 업데이트 기준 필터. projectIds 모드에서만 사용 */
    dueAt={DATE_PATTERN}                        /* 만기시간 기준 필터 */

    {DATE_PATTERN} 은 `GET /project/v1/projects/{project-id}/posts` 와 동일합니다.

# 정렬 조건
    order={}                                    /* postDueAt, postUpdatedAt, createdAt. 역순 정렬은 `-` 를 앞에 붙임 */
```

* `projectIds` 와 `subjects` 를 함께 지정하거나, 둘 다 없으면 400 을 응답합니다.
* `projectIds` 가 숫자가 아니거나 100 개를 초과하면 400 을 응답합니다.
* 경로는 `/project/v2/projects/*/posts` 형태만 허용합니다. `*` 를 인코딩한 `%2A` 를 쓰거나 경로 끝에 `/` 를 붙이면 400 을 응답합니다.
* 쿼리 값에 `&`(인코딩 `%26`)를 포함하거나, `=` 없는 키(예: `?keyword`)를 보내면 400 을 응답합니다.
* `projectIds` 모드는 `GET /project/v1/projects/{project-id}/posts` 의 그 외 필터 조건도 같은 값 처리 규칙으로 전달합니다. 단 `tagIds` `milestoneIds` `postWorkflowIds` `parentPostId` `postNumber` 는 특정 프로젝트 안에서만 의미가 있는 식별자이므로 사용을 권장하지 않습니다.
* `subjects` 모드는 적용되는 필터만 전달합니다.

    * 사용 가능: `page` `size` `order` `postWorkflowClasses` `postWorkflowIds` `workflowIds` `fromMemberIds` `toMemberIds` `ccMemberIds` `tagIds` `milestoneIds` `createdAt` `dueAt` `postNumber` `toMemberSize`
    * 그중 `tagIds` `milestoneIds` `postWorkflowIds` `workflowIds` `postNumber` 는 특정 프로젝트 안에서만 의미가 있는 식별자이므로 사용을 권장하지 않습니다.
    * `subject`(단수) `fromEmailAddress` `parentPostId` 는 전달되지 않습니다.
    * `toMemberSize` 는 `0`(담당자가 없는 업무)만 의미가 있습니다.
    * 검색어가 `{프로젝트코드}/{업무번호}` 꼴이면 제목이 일치하는 업무와 그 업무 경로에 해당하는 업무를 함께 조회합니다.

#### Response

* Body

    * `GET /project/v1/posts` 와 동일한 업무 객체 목록입니다.

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [{
        "id": "",                               /* 업무 ID */
        "subject": "",                          /* 업무 제목 */
        "project": {
            "id": "",                           /* 프로젝트 ID */
            "code": ""                          /* 프로젝트 명칭 */
        },
        "taskNumber": "",                       /* projectCode/number */
        "closed": false,
        "createdAt": "",
        "updatedAt": "",
        "dueDate": "",
        "dueDateFlag": "",
        "number": 1,                            /* 업무 번호. 1 부터 시작 */
        "priority": "",
        "parent": {                             /* 상위 업무 */
            "id": "",
            "number": "",
            "subject": ""
        },
        "workflowClass": "working",             /* registered, working, closed */
        "workflow": {
            "id": "",
            "name": ""
        },
        "milestone": {
            "id": "",
            "name": ""
        },
        "tags": [{
            "id": ""
        }],
        "users": {
            "from": { "type": "member", "member": { "organizationMemberId": "" } },
            "to": [{
                "type": "member",               /* member, emailUser, group */
                "member": { "organizationMemberId": "" },
                "workflow": { "id": "", "name": "" }
            }],
            "cc": [{
                "type": "group",
                "group": {
                    "projectMemberGroupId": "",
                    "members": [{ "organizationMemberId": "" }]
                }
            }]
        }
    }],
    "totalCount": 10
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 500

### GET /project/v1/posts/{post-id}

* {project-id} 없이 업무 조회

#### Request

* Parameters

    * 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
       "id": "",                                   /* 업무 ID */
       "subject": "",                              /* 업무 제목 */
       "project": {                                /* 업무가 속한 프로젝트 */
           "id": "",                               /* 업무가 속한 프로젝트의 ID */
           "code": ""                              /* 업무가 속한 프로젝트의 명칭 */
       },
       "taskNumber": "",                           /* projectCode/number */
       "closed": false,                            /* 업무 완료 상태 */
       "createdAt": "",                            /* 업무 생성 날짜시간 ISO8601 포맷 */
       "dueDate": "",                              /* 업무 만기 날짜시간 ISO8601 포맷 */
       "dueDateFlag": "",
       "updatedAt": "",                            /* 업무 업데이트 날짜 시간 */
       "number": 1,                                /* 업무 번호. "#{프로젝트명}/{업무번호}" 포맷으로 쓸 때의 {업무번호}. 1 부터 시작 */
       "priority": "",
       "parent": {                                 /* 현재 업무의 상위 업무 */
           "id": "",                               /* 상위업무 ID */
           "number": "",                           /* 상위 업무 번호. 참고 상위-하위 업무 관계는 같은 프로젝트 내에서만 가능 */
           "subject": ""                           /* 상위 업무 제목 */
       },
       "workflowClass": "registered",              /* registered | working | closed  각각 등록 진행중 완료  */
       "workflow": {
           "id": "1",
           "name": "등록"
       },
       "milestone": {                              /*   단계 */
           "id": "1",                              /*   단계 ID */
           "name": "단계"                         /*   단계 이름 */
       },
       "tags": [{                                  /* 업무에 달린 태그의 목록 */
           "id": ""                                /* 태그 ID */
       }],
       "body": {
           "mimeType": "text/x-markdown",          /* 업무 본문의 content type, text/html, text/x-markdown */
           "content": "new body"                   /* 업무 본문 */
       },
       "users": {                                  /* 업무와 연관된 사용자들 */
           "from": {                               /* 업무를 생성한 사람 */
               "type": "member",                   /* (member | emailuser) 프로젝트 멤버가 생성할 수도 있고, 이메일로 생성할 수도 있음 */
               "member": {                         /* 멤버가 생성한 경우 */
                   "organizationmemberid": ""      /* 멤버ID */
               }
           },
           "to": [{                                /* 업무 담당자 목록 */
               "type": "member",                   /* member | emailUser | group */
                                                   /* 업무 담당자는 멤버(member) 또는 이메일주소(emailUser) 또는 프로젝트 그룹(group) 이 될 수 있음 */
               "member": {                         /* 업무 담당자가 멤버인 경우 */
                   "organizationMemberId": ""      /* 멤버 ID */
               },
               "workflow": {
                   "id": "1",
                   "name": "등록"
               }
           },{
               "type": "emailUser",                /* member | emailUser | group */
               "emailUser": {                      /* 업무 담당자에 이메일 주소가 있는 경우 */
                   "emailAddress": "",              /* 이메일 주소 */
                   "name": ""
               },
               "workflow": {
                   "id": "1",
                   "name": "등록"
               }
           }],
           "cc": [{                                /* 업무 참조자 목록 */
               "type": "group",
               "group": {                          /* "프로젝트 그룹(group)" 이 있는 경우 */
                   "projectMemberGroupId": "",     /* 그룹 ID */
                   "members": [{                   /* 그룹에 속한 멤버 목록 */
                       "organizationMemberId": ""  /* 멤버 ID */
                   }]
               }
           }]
       },
      "files": [{
        "id": "",
        "name": "",
        "size": ""
      }]
    }
}
```

* HTTP 상태 코드

    * 200
    * 401
    * 403
    * 404 post-id 가 존재하지 않는 경우
    * 500

### POST /project/v1/post-drafts

* 임시 업무 생성
* 생성된 임시 업무 ID 와 URL 을 응답합니다.

    * 사용자 브라우저에서 임시 업무를 이어서 쓸 수 있는 쓰기창 URL 이 제공됩니다.
    * URL 에는 도메인은 제공되지 않습니다. 도메인을 붙여서 사용해야 합니다.

#### Request

* Body

```javascript
{
    "projectId": "3677278773994971294",             /* 프로젝트 id */ 
    "users": {
        "to": [{                                    /* 업무 담당자 목록 */
            "type": "member",
            "member": {
                "organizationMemberId": "3710916047251229765"
            }
        }, {
            "type": "emailUser",
            "emailUser": {
                "emailAddress": "hong@example.com",
                "name": "123"
            }
        }],
        "cc": [{                                    /* 업무 참조자 목록 */
            "type": "member",
            "member": {
                "organizationMemberId": "2"
            }
        }]
    },
    "subject": "제목을 입력합니다.",                     /* 필수 필드 */
    "body": {
        "mimeType": "text/html",                    /* text/html text/x-markdown */
        "content": "본문을 입력합니다."                  /* 업무 본문 */
    },
    "dueDate": "2019-10-08T18:00:00+09:00",         /* 만기일, null 일 수 있음 */
    "dueDateFlag": true,                            /* 제거 예정 필드. true 로만 사용하기를 권장 */
    "milestoneId": "1",
    "tagIds": ["1", "2"],
    "priority": "none"                              /* highest, high, normal, low, lowest, none */
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "4097351331779866861",
        "url": "/task/write/draft/4097351331779866861"
    }
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

### POST /project/v1/post-drafts/{post-draft-id}/files

* 임시 업무에 첨부파일 추가
* 파일 관련 API는 다른 API와 동작과정이 다릅니다. 아래 가이드를 참고하시기 바랍니다.

    * [참고 가이드](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/3817617091196252578)

#### Request

* Header

    * Content-Type: multipart/form-data

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "4097351331779866861"
    }
}
```

* HTTP 응답코드

    * 200
    * 307
    * 401
    * 403
    * 404
    * 500

## Project > Projects > Posts

* 프로젝트 업무를 관리

### POST /project/v1/projects/{project-id}/posts

* 프로젝트 내에 업무를 생성

#### Request

* Body

```javascript
{
    "parentPostId": "1",                            /* 하위업무로 만드는 경우 상위업무의 Id 를 지정 */
    "users": {
        "to": [{                                    /* 업무 담당자 목록 */
            "type": "member",
            "member": {
                "organizationMemberId": "1"
            }
        }, {
            "type": "emailUser",
            "emailUser": {
                "emailAddress": "",
                "name": ""
            }
        }],
        "cc": [{                                    /* 업무 참조자 목록 */
            "type": "member",
            "member": {
                "organizationMemberId": "2"
            }
        }]
    },
    "subject": "제목을 입력합니다.",
    "body": {
        "mimeType": "text/html",                    /* text/html text/x-markdown */
        "content": "본문을 입력합니다."             /* 업무 본문 */
    },
    "dueDate": "2019-10-08T18:00:00+09:00",         /* 만기일, null 일 수 있음 */
    "dueDateFlag": true,                            /* 제거 예정 필드. true 로만 사용하기를 권장 */
    "startedAt": "2026-10-01T15:00:00+09:00",       /* 시작일, null 일 수 있음 */
    "endedAt": "2026-10-03T18:00:00+09:00",         /* 종료일, null 일 수 있음 */
    "milestoneId": "1",
    "tagIds": ["1", "2"],
    "priority": "none"                              /* highest, high, normal, low, lowest, none */
}
```

* startedAt, endedAt 포맷

    * 요청: ISO8601 날짜시간. `2026-10-01T15:00:00Z` (UTC) 와 `2026-10-01T15:00:00+09:00` (오프셋) 모두 허용
    * 응답(조회): UTC `Z` 표기로 응답. 예) `2026-10-01T06:00:00Z`. 값이 null 인 경우 해당 필드는 응답 본문에 포함되지 않음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}/posts

* 업무 목록을 응답합니다.

#### Request

* Parameters

```
# 페이징 조건
    page={}                                 /* 기본값 0 */
    size={}                                 /* 기본값 20, 최댓값 100 */

# 필터 조건
    fromEmailAddress={}                     /* From 이메일 주소로 업무 필터링 */
    fromMemberIds={organizationMemberId}    /* 특정 멤버가 작성한 업무 목록 */
    toMemberSize=0,1                                      /* 업무 담당자 수 - 아래 설명 참고 */
    toMemberIds={organizationMemberId}      /* 특정 멤버가 담당자인 업무 목록 */
    ccMemberIds={organizationMemberId}      /* 특정 멤버가 참조자인 업무 목록 */
    tagIds={tagId}                          /* 특정 태그가 붙은 업무 목록 */
    parentPostId={postId}                   /* 특정 업무의 하위 업무 목록 */
    postNumber={업무번호}                   /* 특정 업무의 번호 */
    postWorkflowClasses={},{}               /* backlog registered working closed */
    postWorkflowIds={},{}                   /* 해당 프로젝트에 정의된 workflowId 로 필터 */
    milestoneIds={milestoneId},{}           /* 단계 ID 기준 필터 */
    subjects={}                             /* 업무 제목으로 필터 */

    createdAt={DATE_PATTERN}                /* 생성시간 기준 필터 */
    updatedAt={DATE_PATTERN}                /* 업데이트 기준 필터 */
    dueAt={DATE_PATTERN}                    /* 만기시간 기준 필터 */

    {DATE_PATTERN}
        * today                             /* 오늘 */
        * thisweek                          /* 이번 주*/
        * prev-{N}d                         /* 이전 N 일(day) */
        * next-{N}d                         /* 이후 N 일(day) */
        * 2021-01-01T00:00:00+09:00~2021-01-10T00:00:00+09:00

    참고: 시간표현은 ISO8601 을 따릅니다. 한 주의 시작은 월요일로 정합니다.

# 정렬 조건
    order={}                                /* postDueAt        만기일 기준 정렬, 역순 정렬은 `-` 를 앞에 붙임 */
                                            /* postUpdatedAt    업데이트 기준 정렬 */
                                            /* createdAt        업무 생성일 기준 정렬 */
                                            /* 역순 정렬은 조건 앞에 `-` 를 붙임, 예) order=-createdAt */
```

toMemberSize (업무 담당자 수)

* available values: 0, 1, null

    * 0 - 담당자가 없는 업무만 조회
    * 1 - toMemberIds와 같이 사용. toMemberIds[0]의 해당 하는 멤버가 혼자 담당인 업무
* Body

    * 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [{
       "id": "",                                   /* 업무 ID */
       "subject": "",                              /* 업무 제목 */
       "project": {                                /* 업무가 속한 프로젝트 */
           "id": "",                                 /* 업무가 속한 프로젝트의 ID */
           "code": ""                                /* 업무가 속한 프로젝트의 명칭 */
       },
       "taskNumber": "",                           /* projectCode/number */
       "closed": false,                            /* 업무 완료 상태 */
       "createdAt": "",                            /* 업무 생성 날짜시간 ISO8601 포맷 */
       "dueDate": "",                              /* 업무 만기 날짜시간 ISO8601 포맷 */
       "dueDateFlag": "",
       "startedAt": "2026-10-01T06:00:00Z",        /* 업무 시작 날짜시간 ISO8601 포맷(UTC). 값이 없으면 필드 자체가 응답에 포함되지 않음 */
       "endedAt": "2026-10-03T09:00:00Z",          /* 업무 종료 날짜시간 ISO8601 포맷(UTC). 값이 없으면 필드 자체가 응답에 포함되지 않음 */
       "updatedAt": "",                            /* 업무 업데이트 날짜 시간 */
       "number": 1,                                /* 업무 번호. "#{프로젝트명}/{업무번호}" 포맷으로 쓸 때의 {업무번호}. 1 부터 시작 */
       "priority": "",
       "parent": {                                 /* 현재 업무의 상위 업무 */
           "id": "",                               /* 상위업무 ID */
           "number": "",                           /* 상위 업무 번호. 참고 상위-하위 업무 관계는 같은 프로젝트 내에서만 가능 */
           "subject": ""                           /* 상위 업무 제목 */
       },
       "workflowClass": "working",                 /* registered | working | closed  각각 등록 진행중 완료  */
       "milestone": {                              /* 단계 */
           "id": "",                               /*   단계 ID */
           "name": ""                              /*   단계 이름 */
       },
       "tags": [{                                  /* 업무에 달린 태그의 목록 */
           "id": ""                                /* 태그 ID */
       }],
       "users": {                                  /* 업무와 연관된 사용자들 */
           "from": {                               /* 업무를 생성한 사람 */
               "type": "member",                   /* (member | emailuser) 프로젝트 멤버가 생성할 수도 있고, 이메일로 생성할 수도 있음 */
               "member": {                         /* 멤버가 생성한 경우 */
                   "organizationmemberid": ""      /* 멤버ID */
               }
           },
           "to": [{                                /* 업무 담당자 목록 */
               "type": "member",                   /* member | emailUser | group */
                                                   /* 업무 담당자는 멤버(member) 또는 이메일주소(emailUser) 또는 프로젝트 그룹(group) 이 될 수 있음 */
               "member": {                         /* 업무 담당자가 멤버인 경우 */
                   "organizationMemberId": ""      /* 멤버 ID */
               },
               "workflow": {
                 "id": "1",
                 "name": "등록"
               }
           },{
               "type": "emailUser",                /* member | emailUser | group */
               "emailUser": {                      /* 업무 담당자에 이메일 주소가 있는 경우 */
                   "emailAddress": "",              /* 이메일 주소 */
                   "name": ""
               },
               "workflow": {
                 "id": "1",
                 "name": "등록"
               }
           }],
           "cc": [{                                /* 업무 참조자 목록 */
               "type": "group",
               "group": {                          /* "프로젝트 그룹(group)" 이 있는 경우 */
                   "projectMemberGroupId": "",     /* 그룹 ID */
                   "members": [{                   /* 그룹에 속한 멤버 목록 */
                       "organizationMemberId": ""  /* 멤버 ID */
                   }]
               }
           }]
       },
      "workflow": {
        "id": "",
        "name": ""
      }
    }],
    "totalCount": 10
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}/posts/{post-id}

* 업무 상세 응답.

#### Request

* Parameters

    * 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
       "id": "",                                   /* 업무 ID */
       "subject": "",                              /* 업무 제목 */
       "project": {                                /* 업무가 속한 프로젝트 */
           "id": "",                               /* 업무가 속한 프로젝트의 ID */
           "code": ""                              /* 업무가 속한 프로젝트의 명칭 */
       },
       "taskNumber": "",                           /* projectCode/number */
       "closed": false,                            /* 업무 완료 상태 */
       "createdAt": "",                            /* 업무 생성 날짜시간 ISO8601 포맷 */
       "dueDate": "",                              /* 업무 만기 날짜시간 ISO8601 포맷 */
       "dueDateFlag": "",
       "startedAt": "2026-10-01T06:00:00Z",        /* 업무 시작 날짜시간 ISO8601 포맷(UTC). 값이 없으면 필드 자체가 응답에 포함되지 않음 */
       "endedAt": "2026-10-03T09:00:00Z",          /* 업무 종료 날짜시간 ISO8601 포맷(UTC). 값이 없으면 필드 자체가 응답에 포함되지 않음 */
       "updatedAt": "",                            /* 업무 업데이트 날짜 시간 */
       "number": 1,                                /* 업무 번호. "#{프로젝트명}/{업무번호}" 포맷으로 쓸 때의 {업무번호}. 1 부터 시작 */
       "priority": "",
       "parent": {                                 /* 현재 업무의 상위 업무 */
           "id": "",                               /* 상위업무 ID */
           "number": "",                           /* 상위 업무 번호. 참고 상위-하위 업무 관계는 같은 프로젝트 내에서만 가능 */
           "subject": ""                           /* 상위 업무 제목 */
       },
       "workflowClass": "registered",              /* registered | working | closed  각각 등록 진행중 완료  */
       "workflow": {
           "id": "1",
           "name": "등록"
       },
       "milestone": {                              /*   단계 */
           "id": "1",                              /*   단계 ID */
           "name": "단계"                         /*   단계 이름 */
       },
       "tags": [{                                  /* 업무에 달린 태그의 목록 */
           "id": ""                                /* 태그 ID */
       }],
       "body": {
           "mimeType": "text/x-markdown",          /* 업무 본문의 content type, text/html, text/x-markdown */
           "content": "new body"                   /* 업무 본문 */
       },
       "users": {                                  /* 업무와 연관된 사용자들 */
           "from": {                               /* 업무를 생성한 사람 */
               "type": "member",                   /* (member | emailuser) 프로젝트 멤버가 생성할 수도 있고, 이메일로 생성할 수도 있음 */
               "member": {                         /* 멤버가 생성한 경우 */
                   "organizationmemberid": ""      /* 멤버ID */
               }
           },
           "to": [{                                /* 업무 담당자 목록 */
               "type": "member",                   /* member | emailUser | group */
                                                   /* 업무 담당자는 멤버(member) 또는 이메일주소(emailUser) 또는 프로젝트 그룹(group) 이 될 수 있음 */
               "member": {                         /* 업무 담당자가 멤버인 경우 */
                   "organizationMemberId": ""      /* 멤버 ID */
               },
               "workflow": {
                   "id": "1",
                   "name": "등록"
               }
           },{
               "type": "emailUser",                /* member | emailUser | group */
               "emailUser": {                      /* 업무 담당자에 이메일 주소가 있는 경우 */
                   "emailAddress": "",              /* 이메일 주소 */
                   "name": ""
               },
               "workflow": {
                   "id": "1",
                   "name": "등록"
               }
           }],
           "cc": [{                                /* 업무 참조자 목록 */
               "type": "group",
               "group": {                          /* "프로젝트 그룹(group)" 이 있는 경우 */
                   "projectMemberGroupId": "",     /* 그룹 ID */
                   "members": [{                   /* 그룹에 속한 멤버 목록 */
                       "organizationMemberId": ""  /* 멤버 ID */
                   }]
               }
           }]
       },
      "files": [{
        "id": "",
        "name": "",
        "size": ""
      }]
    }
}
```

* HTTP 상태 코드

    * 200
    * 401
    * 403
    * 404 project-id, post-id 가 존재하지 않는 경우
    * 500

### PUT /project/v1/projects/{project-id}/posts/{post-id}

* 업무 수정.

#### Request

* Body

```javascript
{
    "users": {
        "to": [{                                    /* 업무 담당자 목록 */
            "type": "member",
            "member": {
                "organizationMemberId": "1"
            }
        }, {
            "type": "emailUser",
            "emailUser": {
                "emailAddress": "",
                "name": ""
            }
        }],
        "cc": [{                                    /* 업무 참조자 목록 */
            "type": "member",
            "member": {
                "organizationMemberId": "2"
            }
        }]
    },
    "subject": "제목을 입력합니다.",
    "body": {
        "mimeType": "text/html",                    /* text/html text/x-markdown */
        "content": "본문을 입력합니다."             /* 업무 본문 */
    },
    "version": 5,                                   /* null인경우 최신 버전으로 적용, version이 명시된 경우 수정하려는 버전과 다른경우 conflict 409 응답 */
    "dueDate": "2019-10-08T18:00:00+09:00",         /* 만기일, null 일 수 있음 */
    "dueDateFlag": true,                            /* 제거 예정 필드. true 로만 사용하기를 권장 */
    "startedAt": "2026-10-01T15:00:00+09:00",       /* 시작일, null 일 수 있음 */
    "endedAt": "2026-10-03T18:00:00+09:00",         /* 종료일, null 일 수 있음 */
    "milestoneId": "1",
    "tagIds": ["1", "2"],
    "priority": "none",                              /* hightest, high, normal, low, lowest, none */
    "estimatedDays": 0                              /* 소요일 nullable */
}
```

* startedAt, endedAt 포맷

    * 요청: ISO8601 날짜시간. `2026-10-01T15:00:00Z` (UTC) 와 `2026-10-01T15:00:00+09:00` (오프셋) 모두 허용
    * 응답(조회): UTC `Z` 표기로 응답. 예) `2026-10-01T06:00:00Z`. 값이 null 인 경우 해당 필드는 응답 본문에 포함되지 않음

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": null
}
```

* HTTP 상태 코드

    * 200
    * 401
    * 403
    * 404 project-id, post-id 가 존재하지 않는 경우
    * 500

### PUT /project/v1/projects/{project-id}/posts/{post-id}/to/{organization-member-id}

* 담당자(organization-member-id) 1명의 상태를 변경함

    * organization-member-id외에 편의상 "me"를 허용 (요청자)

#### Request

* Body

```javascript
{
  "workflowId": ""
}
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": null
}
```

* HTTP 상태 코드

    * 200
    * 401
    * 403
    * 404 project-id, post-id 가 존재하지 않는 경우
    * 500

### POST /project/v1/projects/{project-id}/posts/{post-id}/set-workflow

* 업무 전체의 상태를 변경

#### Request

* Body

```javascript
{
  "workflowId": ""
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 상태 코드

    * 200
    * 401
    * 403
    * 404 project-id, post-id 가 존재하지 않는 경우
    * 500

### POST /project/v1/projects/{project-id}/posts/{post-id}/set-done

* 업무 상태를 완료로 변경

    * 업무 완료 클래스내에 workflow 가 여러가지인 경우, 대표 상태로 변경
    * 완료 이전으로 되어 있던 담당자들의 상태가 모두 변경됨

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 상태 코드

    * 200
    * 401
    * 403
    * 404 project-id, post-id 가 존재하지 않는 경우
    * 500

### POST /project/v1/projects/{project-id}/posts/{post-id}/set-parent-post

* `{post-id}` 업무의 상위 업무 설정
* 계층 구조 설정은 할 수 없습니다. 즉, 상위업무를 가진 하위업무를 상위 업무로 설정할 수 없습니다.

#### Request

* Body

```javascript
{
    "parentPostId": "1" // 상위 업무로 설정할 업무의 id
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "post": {
            "id": ""
        },
        "project": {                                /* 업무가 속한 프로젝트 */
           "id": "",                               /* 업무가 속한 프로젝트의 ID */
        },

    }
}
```

* HTTP 응답 코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### POST /project/v1/projects/{project-id}/posts/{post-id}/move

* 다른 프로젝트로 이동

    * 단계 및 태그는 정보가 사라짐.

#### Request

* Body

```javascript
{
    "targetProjectId": "1",         /* 선택필드, 대상 프로젝트, 지정되지 않은경우 동일 프로젝트로 간주 */
    "includeSubPosts": true         /* default: true */
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "post": {
            "id": ""
        },
        "project": {                                /* 업무가 속한 프로젝트 */
           "id": "",                               /* 업무가 속한 프로젝트의 ID */
        },

    }
}
```

* HTTP 응답 코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### POST /project/v1/projects/{project-id}/posts/{post-id}/files

* 업무 파일 등록
* 파일 관련 API는 다른 API와 동작과정이 다릅니다. 아래 가이드를 참고하시기 바랍니다.

    * [참고 가이드](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/3817617091196252578)

#### Request

* Header

    * Content-Type: multipart/form-data

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },

    "result": {
       "id": ""
    }
}
```

* HTTP 상태 코드

    * 200
    * 307
    * 401
    * 403
    * 404 project-id, post-id 가 존재하지 않는 경우
    * 500

### GET /project/v1/projects/{project-id}/posts/{post-id}/files

* general 타입만 응답

#### Request

* Parameters

    * 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "totalCount": "1",
    "result": [
        {
        "id": "",
        "name": "",
        "size": "",
        "mimeType":"",
        "createdAt": "2014-10-08T19:20:23+09:00",
        "creator": {
            "type": "member",   /* member, emailUser */
            "member": {
                "organizationMemberId": 1
            }
        }
      }
    ]
}
```

* HTTP 상태 코드

    * 200
    * 401
    * 403
    * 404 project-id, post-id 가 존재하지 않는 경우
    * 500
* 생성자가 내부 멤버인 경우

```javascript
{
    "creator": {
        "type": "member",
        "member": {
            "organizationMemberId": 1
        }
    }
}
```

* 생성자가 이메일 유저인 경우 (이메일 수신이 댓글로 달리는 경우)

```javascript
{
    "creator": {
        "type": "emailUser",
        "emailUser": {
            "emailAddress": "",
            "name": ""
        }
    }
}
```

### GET /project/v1/projects/{project-id}/posts/{post-id}/files/{file-id}?media=meta

* 파일 상세정보

#### Request

* Parameters

```
  media=meta        /* 파일의 메타 정보 응답 */
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "name": "",
        "size": "",
        "mimeType":"",
        "createdAt": "2014-10-08T19:20:23+09:00",
        "creator": {
            "type": "member",   /* member, emailUser */
            "member": {
                "organizationMemberId": 1
            }
        }
    }
}
```

* HTTP 상태 코드

    * 200
    * 401
    * 403
    * 404 project-id, post-id 가 존재하지 않는 경우
    * 500

### GET /project/v1/projects/{project-id}/posts/{post-id}/files/{file-id}?media=raw

* 업무 첨부파일 다운로드
* 파일 관련 API는 다른 API와 동작과정이 다릅니다. 아래 가이드를 참고하시기 바랍니다.

    * [참고 가이드](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/3817617091196252578)

#### Request

* Parameters

```
  media=raw
```

#### Response

* 파일 다운로드
* HTTP 상태 코드

    * 200
    * 307
    * 401
    * 403
    * 404 project-id, post-id 가 존재하지 않는 경우
    * 500

### DELETE /project/v1/projects/{project-id}/posts/{post-id}/files/{file-id}

#### Request

* 없음

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 상태 코드

    * 200
    * 401
    * 403
    * 404 project-id, post-id 가 존재하지 않는 경우
    * 500

## Project > Projects > Posts > Logs

* 업무 댓글 관련 API
* mimetype

    * text/x-markdown \| text/html 지원

### POST /project/v1/projects/{project-id}/posts/{post-id}/logs

* 업무에 댓글을 생성
* 본문에 멤버·멤버 그룹을 멘션하는 표기와 멘션이 업무의 담당자·참조자를 변경하는 동작은 아래 `댓글 멘션 표기` 절을 참고하세요.
* 응답의 `body.content` 는 멘션이 재렌더링된 결과입니다.

#### Request

* Body

```javascript
{
    "attachFileIds": ["{attach-file-id}"],
    "body": {
        "content": "",
        "mimeType": "text/x-markdown"           /* text/x-markdown | text/html */
    }
}
```

`attachFileIds` 필드는 [업무에 파일 등록 API](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/2939987647631384419#POST-%2Fproject%2Fv1%2Fprojects%2F%7Bproject-id%7D%2Fposts%2F%7Bpost-id%7D%2Ffiles) 요청하시고 응답으로 받은 `id` 값을 넣어주실 수 있습니다.

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}/posts/{post-id}/logs

* 업무 댓글 목록 확인

#### Request

* Parameters:

```
    page={}             /* 기본값 0 */
    size={}             /* 기본값 20, 최댓값 100 */
    order={}            /* createdAt   기본값,오래된것부터
                          -createdAt  최근것부터
                          존재하지 않을 시 log-id 기준으로 오래된 순 반환
                          */
```

#### Response

```javascript
{
    "header":{
        "isSuccessful":true,
        "resultCode":0,
        "resultMessage":""
    },
    "totalCount":"1",
    "result":[
        {
            "id":"1",
            "post": {
                "id": ""
            },
            "type":"comment",                           /* comment | event */
            "subtype":"general",                        /* general | from_email | sent_email */
            "createdAt":"2014-10-08T19:23:32+09:00",
            "modifiedAt":"2014-10-08T19:23:32+09:00",
            "creator":{
                "type":"member",
                "member":{
                    "organizationMemberId":1
                }
            },
            "mailUsers":{
                "from":{
                    "name":"",
                    "emailAddress":""
                },
                "to":[
                    {
                        "name":"",
                        "emailAddress":""
                    }
                ],
                "cc":[
                    {
                        "name":"",
                        "emailAddress":""
                    }
                ]
            },
            "body":{
                "mimeType":"",
                "content":"최종 기획 확인 바랍니다."
            }
        }
    ]
}
```

* 이벤트 생성자가 내부 멤버인 경우

```javascript
{
    "creator": {
        "type": "member",
        "member": {
            "organizationMemberId": 1
        }
    }
}
```

* 이벤트 생성자가 이메일 유저인 경우 (이메일 수신이 댓글로 달리는 경우)

```javascript
{
    "creator": {
        "type": "emailUser",
        "emailUser": {
            "emailAddress": "",
            "name": ""
        }
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /project/v1/projects/{project-id}/posts/{post-id}/logs/{log-id}

* 업무 댓글 내용을 확인

#### Request

* 없음

#### Response

* Body

```javascript
{
   "header":{
      "isSuccessful":true,
      "resultCode":0,
      "resultMessage":""
   },
   "result":{
      "id":"",
      "post":{
         "id":""
      },
      "type":"",
      "subtype":"",
      "createdAt":"",
      "creator":{
         "type":"member",
         "member":{
            "organizationMemberId":""
         }
      },
      "mailUsers":{
         "from":{
            "name":"",
            "emailAddress":""
         },
         "to":[
            {
               "name":"",
               "emailAddress":""
            }
         ],
         "cc":[
            {
               "name":"",
               "emailAddress":""
            }
         ]
      },
      "body":{
         "mimeType":"text/html",
         "content":""
      },
      "files": [
        {
          "id": "",
          "name": "",
          "size": 0
        }
      ]
   }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### PUT /project/v1/projects/{project-id}/posts/{post-id}/logs/{log-id}

* 업무 댓글 수정

    * 이메일로 발송된 메일은 수정이 불가능함
* 본문에 멤버·멤버 그룹을 멘션하는 표기와 그 부작용은 아래 `댓글 멘션 표기` 절을 참고하세요. 수정 시에는 `->` / `->>` 커맨드가 효력이 없습니다.
* 응답의 `body.content` 는 멘션이 재렌더링된 결과입니다.

#### Request

```javascript
{
    "attachFileIds": ["{attach-file-id}"],
    "body":{
        "mimeType":"",
        "content":"최종 기획 확인 바랍니다."
    }
}
```

`attachFileIds` 필드는 [업무에 파일 등록 API](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/2939987647631384419#POST-%2Fproject%2Fv1%2Fprojects%2F%7Bproject-id%7D%2Fposts%2F%7Bpost-id%7D%2Ffiles) 요청하시고 응답으로 받은 `id` 값을 넣어주실 수 있습니다.

#### Response

```javascript
{
    "header":{
        "isSuccessful":true,
        "resultCode":0,
        "resultMessage":""
    },
    "result":null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### DELETE /project/v1/projects/{project-id}/posts/{post-id}/logs/{log-id}

* 업무 댓글 삭제

#### Request

* 없음

#### Response

```javascript
{
    "header":{
        "isSuccessful":true,
        "resultCode":0,
        "resultMessage":""
    },
    "result":null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### POST /project/v1/posts/logs/fetch

* 여러 업무의 댓글을 한 번에 조회
* 기준 시각(`createdAt`) 이후에 달린 댓글만 조회할 수 있습니다.
* 업무별로 묶지 않은 하나의 목록으로 응답합니다.

#### Request

* Parameters:

```
    page={}             /* 기본값 0 */
    size={}             /* 기본값 100, 최댓값 100. 100 을 넘으면 100 으로 조정 */
```

* `page`, `size` 외의 파라미터와 숫자가 아닌 값은 무시합니다.
* Body:

```javascript
{
    "taskIds": ["4447386643478650449", "4422215579538446714"],  /* 필수. 업무 ID 목록. 1~100개. 중복은 제거 */
    "createdAt": "2026-10-20T09:00:00+09:00~",                  /* 필수. 작성 시각 범위 */
    "order": "-createdAt"                                       /* createdAt: 오래된것부터
                                                                   -createdAt: 최근것부터 (기본값) */
}
```

* `createdAt` 형식

    * `2026-10-20T09:00:00+09:00~` : 이 시각 이후
    * `2026-10-20T09:00:00+09:00~2026-10-20T18:00:00+09:00` : 구간
    * `today` / `thisweek` / `prev-{N}d` / `next-{N}d` : 예약어
    * 시작 시각은 필수입니다. `~2026-10-20T18:00:00+09:00` 처럼 시작 시각이 없으면 오류입니다.
    * 시작·끝 시각과 같은 시각에 달린 댓글은 포함하지 않습니다.
* 읽을 수 없는 업무는 오류 없이 결과에서 제외합니다.

    * 권한이 없거나 존재하지 않는 업무, 삭제된 프로젝트의 업무가 해당합니다.
    * 읽기 권한 기준은 업무 단건 조회와 같습니다.
* 댓글만 응답합니다. 업무 이력(event)은 포함하지 않습니다.

#### Response

```javascript
{
    "header":{
        "isSuccessful":true,
        "resultCode":0,
        "resultMessage":""
    },
    "result":[
        {
            "id":"4447390000000000001",                 /* 댓글 ID */
            "type":"comment",                           /* comment 고정 */
            "task":{
                "id":"4447386643478650449",             /* 댓글이 달린 업무 ID */
                "project":{
                    "id":"3787724725029315943"          /* 업무가 속한 프로젝트 ID */
                }
            },
            "creator":{
                "type":"member",
                "member":{
                    "organizationMemberId":"4178148724132429664"
                }
            },
            "createdAt":"2026-10-20T10:12:00+09:00",
            "modifiedAt":"2026-10-20T10:12:00+09:00",
            "body":{
                "mimeType":"text/x-markdown",
                "content":"확인했습니다."
            },
            "files":[                                   /* 일반 첨부파일. 없으면 빈 배열 */
                {
                    "id":"4447390000000000101",
                    "name":"보고서.pdf",
                    "mimeType":"application/pdf",
                    "size":1024,
                    "createdAt":"2026-10-20T10:11:00+09:00",
                    "creator":{
                        "type":"member",
                        "member":{
                            "organizationMemberId":"4178148724132429664"
                        }
                    }
                }
            ]
        }
    ],
    "totalCount":1                                      /* 조건에 맞는 전체 댓글 수 */
}
```

* `creator.type` 이 `member` 면 `member.organizationMemberId` 를, `emailUser`(이메일로 들어온 댓글)면 `emailUser.emailAddress`, `emailUser.name` 을 응답합니다.
* `createdAt`, `modifiedAt` 은 +09:00 오프셋으로 응답합니다.
* `(page + 1) * size < totalCount` 이면 다음 페이지가 있습니다.
* 최근것부터 페이지를 넘기는 사이 새 댓글이 달리면 같은 댓글이 다음 페이지에 다시 나올 수 있습니다. `id` 로 중복을 제거하세요.
* HTTP 응답코드

    * 200
    * 400

        * `taskIds` 누락·빈 배열·100개 초과, `createdAt` 누락·형식 오류, `order` 값 오류 (resultCode: -22400008)
    * 401
    * 403
    * 500

### 댓글 멘션 표기

* 댓글 본문(`body.content`)에서 멤버·멤버 그룹을 멘션하는 표기와 그 부작용

#### 멘션 표기 - 마크다운

* `body.mimeType` 이 `text/x-markdown` 인 경우의 표기입니다.
* 멤버 멘션

```
[@표시텍스트](dooray://{tenantId}/members/{organizationMemberId})
```

* 표시텍스트 안의 `[`, `]` 는 `&#91;`, `&#93;` 로 이스케이프합니다.
* 표시텍스트가 실제 멤버 이름과 달라도 멘션은 성공합니다. 대상 판정은 URL 의 ID 로만 합니다.
* 호출자와 같은 조직의 활성 멤버만 멘션됩니다. 다른 조직 멤버를 지정하면 멘션이 생성되지 않습니다.
* 탈퇴 멤버, 봇 계정, 이관된 계정은 활성 멤버가 아니므로 같은 조직이어도 멘션되지 않습니다.
* 멤버 그룹 멘션

```
[@프로젝트코드/그룹코드](dooray://{tenantId}/member-groups/{groupId})
```

* `member-groups` 는 조직 그룹이 아니라 프로젝트 멤버 그룹입니다.
* **대상 업무와 같은 프로젝트인지는 검증하지 않습니다.** 다른 프로젝트의 그룹을 멘션해도 거부되지 않고, 그 그룹 멤버가 이 업무의 참조자로 추가되며 이 프로젝트의 멤버로도 편입됩니다.
* 프로젝트 전체를 가리키는 전용 토큰은 없습니다. 프로젝트마다 자동 생성되는 시스템 그룹을 위 형식으로 멘션하며, 이 그룹의 표시텍스트는 `프로젝트코드/all` 입니다.

#### 멘션 표기 - HTML

* `body.mimeType` 이 `text/html` 인 경우의 표기입니다.
* 멤버 멘션

```
<a class="mention-member" data-dooray-href="dooray://{tenantId}/members/{id}" data-id="{id}">표시텍스트</a>
```

* 멤버 그룹 멘션

```
<a class="mention-group" data-dooray-href="dooray://{tenantId}/member-groups/{id}" data-id="{id}">표시텍스트</a>
```

* 화면에 렌더링되는 형태를 입력으로도 그대로 받습니다.
* 표시텍스트가 실제 이름과 달라도 되는 점은 마크다운과 같습니다.
* XSS 필터에서 보존이 보장되는 속성은 `data-dooray-href`, `data-id`, `target` 입니다.

#### 멘션은 업무의 담당자·참조자를 변경합니다

* 커맨드 없는 순수 멘션은 대상을 해당 업무의 참조자(cc)로 추가합니다.
* 멘션 앞에 `->` 를 붙이면 업무 담당자를 이 대상으로 전부 교체합니다. 기존 담당자는 참조자로 내려갑니다.

```
->[@홍길동](dooray://{tenantId}/members/{organizationMemberId}) 확인 부탁합니다.
```

* 멘션 앞에 `->>` 를 붙이면 기존 담당자를 유지한 채 담당자를 추가합니다.

```
->>[@홍길동](dooray://{tenantId}/members/{organizationMemberId}) 같이 봐주세요.
```

* `->`, `->>` 문자열은 저장 본문에서 제거되지 않습니다.
* `->`, `->>` 는 댓글 생성에만 적용됩니다. 댓글 수정에서는 두 커맨드가 일반 멘션과 동일하게 처리되어, 담당자는 바뀌지 않고 참조자만 추가됩니다.
* 프로젝트 멤버가 아닌 조직 멤버를 멘션하면 대상이 해당 프로젝트의 멤버(`TASKUSER` 역할)로 자동 편입됩니다. 프로젝트 멤버 목록 조회 결과가 바뀝니다.
* 업무를 변경하지 않고 알림만 보내려는 용도에는 멘션이 적절하지 않을 수 있습니다.

#### 알림

* 알림 후보는 업무의 담당자, 참조자, 등록자와 본문에서 추출한 멘션 대상이며, 실제 수신 여부는 각자의 알림 설정에 따라 갈립니다.
* 댓글 작성자 본인은 항상 제외됩니다.
* 참조자는 기본 설정에서 댓글 알림이 비활성이므로, 그 댓글에서 멘션되지 않으면 수신하지 않습니다. 담당자와 등록자는 기본 활성입니다.
* 이메일 유저와 탈퇴한 멤버는 대상에서 제외됩니다.
* 담당자·참조자가 받는 알림과 종류가 같습니다. 멘션 전용 알림은 없습니다.
* 댓글 생성 시에는 `->` / `->>` 로 담당자가 변경되어도 담당자 지정 알림이 발송되지 않습니다.
* 댓글 수정 시에 멘션으로 참조자가 새로 추가되면, 그 대상에게 업무 추가 알림이 발송됩니다.

#### 조회 시 동작

* 댓글 조회 응답의 `body.content` 는 저장된 원문이 아니라 재렌더링된 결과입니다.
* 멘션의 표시 이름은 현재 멤버 이름으로 갱신됩니다.
* 링크 URL 뒤에 `member`, `owner`, `admin`, `me` 같은 힌트가 붙어 나올 수 있습니다. 조회하는 사용자 기준으로 서버가 채우는 표시용 값이며 안정된 계약이 아닙니다. 요청 본문에 넣는 입력 규격도 아닙니다.
* **본인이 멘션되었는지는 힌트로 판단하지 말고, `dooray://{tenantId}/members/{id}` 의 ID 를 파싱해 본인 ID 와 비교해야 합니다.**
* 멘션 대상을 지정하는 요청 필드는 없습니다. 멘션 여부는 본문 파싱으로만 구분합니다.
* 응답의 `mailUsers.to` / `mailUsers.cc` 는 메일로 주고받은 댓글의 메일 수신자이며 멘션과는 무관합니다.

## Project > 업무 Hook 형태

* 업무 변경시 발송되는 훅 형태

    * 업무 등록, 댓글 등록, 태그 변경

### 업무 등록

```javascript
{
    "hookEventType": "postCreated",                 /* 업무 생성시 */
    "hookVersion": 2,                               /* hook message format version */
    "post": {
        "id": "",                                   /* 업무 ID */
        "subject": "",                              /* 업무 제목 */
        "createdAt": "",                            /* 업무 생성 날짜시간 ISO8601 포맷 */
        "dueDate": "",                              /* 업무 만기 날짜시간 ISO8601 포맷 */
        "dueDateFlag": "",
        "updatedAt": "",                            /* 업무 업데이트 날짜 시간 */
        "number": 1,                                /* 업무 번호. "#{프로젝트명}/{업무번호}" 포맷으로 쓸 때의 {업무번호}. 1 부터 시작 */
        "priority": "",
        "parent": {                                 /* 현재 업무의 상위 업무 */
            "id": "",                               /* 상위업무 ID */
            "number": "",                           /* 상위 업무 번호. 참고 상위-하위 업무 관계는 같은 프로젝트 내에서만 가능 */
            "subject": ""                           /* 상위 업무 제목 */
        },
        "tags": [{                                  /* 업무에 달린 태그의 목록 */
            "id": "",                               /* 태그 ID */
            "name": "",                             /* 태그 이름 */
        }],
        "body": {
            "mimeType": "text/x-markdown",          /* 업무 본문의 content type, text/html, text/x-markdown */
            "content": "new body"                   /* 업무 본문 */
        },
        "users": {                                  /* 업무와 연관된 사용자들 */
            "from": {                               /* 업무를 생성한 사람 */
                "type": "member",                   /* (member | emailuser) 프로젝트 멤버가 생성할 수도 있고, 이메일로 생성할 수도 있음 */
                "member": {                         /* 멤버가 생성한 경우 */
                    "organizationmemberid": "",     /* 멤버ID */
                    "name": ""                      /* 멤버 이름 */
                }
            },
            "to": [{                                /* 업무 담당자 목록 */
                "type": "member",                   /* member | emailUser | group */
                                                    /* 업무 담당자는 멤버(member) 또는 이메일주소(emailUser) 또는 프로젝트 그룹(group) 이 될 수 있음 */
                "member": {                         /* 업무 담당자가 멤버인 경우 */
                    "organizationMemberId": "",     /* 멤버 ID */
                    "name": ""                      /* 멤버 이름 */
                }
            },{
                "type": "emailUser",                /* member | emailUser | group */
                "emailUser": {                      /* 업무 담당자에 이메일 주소가 있는 경우 */
                    "emailAddress": "",             /* 이메일 주소 */
                    "name": ""                      /* 이름 */
                }
            }],
            "cc": [{                                /* 업무 참조자 목록 */
                "type": "group",
                "group": {                          /* "프로젝트 그룹(group)" 이 있는 경우 */
                    "projectMemberGroupId": "",     /* 그룹 ID */
                    "members": [{                   /* 그룹에 속한 멤버 목록 */
                        "organizationMemberId": "", /* 멤버 ID */
                        "name": ""                  /* 멤버 이름 */
                    }]
                }
            }]
        }
    },
    "tenant": {                                     /* 업무가 속한 테넌트 */
        "id": "",                                   /* 테넌트 ID */
    },
    "project": {                                    /* 업무가 속한 프로젝트 */
        "id": "",                                   /* 업무가 속한 프로젝트의 ID */
        "code": ""                                  /* 업무가 속한 프로젝트의 명칭 */
    },
    "source": {                                     /* 이벤트 생성자 정보 */
        "type": "member",                            /* memeber emailUser 두 가지 타입이 가능 */
        "member": {
            "id": "",
            "name": "",
            "userCode": "",
            "emailAddress": ""
        }
    }
}
```

### 업무 태그 변경

```javascript
{
    "hookEventType": "postTagChanged",              /* 태그 변경시 */
    "hookVersion": 2,                               /* hook message format version */
    "addedTags": [{                                 /* 추가된 태그의 목록 */
        "id": "",                                   /* 태그 ID */
        "name": "",                                 /* 태그 이름 */
    }],
    "removedtags": [{                               /* 삭제된 태그 목록 */
        "id": "",                                   /* 태그 ID */
        "name": "",                                 /* 태그 이름 */
    }],
    "tags": [{                                      /* 태그 변경의 결과로 현재 태그의 목록 */
        "id": "",                                   /* 태그 ID */
        "name": "",                                 /* 태그 이름 */
    }],
    "post": {                                       /* 업무 간략 정보 */
        "id": "",
        "subject": "",
        "number": 1
    },
    "project": {                                    /* 프로젝트 간략 정보 */
        "id": "",
        "code": ""
    },
    "organization": {                               /* 조직 간략 정보 */
        "id": ""
    },
    "tenant": {                                     /* 태넌트 간략 정보 */
        "id": ""
    },
    "source": {                                     /* 이벤트 생성자 정보 */
        "type": "member",
        "member": {
            "id": "",
            "name": "",
            "userCode": "",
            "emailAddress": ""
        }
    }
}
```

### 업무 상태 변경

```javascript
{
    "hookEventType": "postWorkflowChanged",         /* 업무 상태 변경시 */
    "hookVersion": 2,
    "workflow": {                                   /* 변경 후 업무 상태 */
        "id": "",
        "names": [{
            "locale": "",                           /* workflow locale   "ko_KR", "en_US" 등 가능 */
            "name": "",                             /* workflow locale에 맞는 이름  */
        }],
        "class": ""                                 /* backlog, registered, working, closed  순서대로 백로그, 할일, 진행중, 완료 */
    },
    "post": {                                       /* 업무 간략 정보 */
        "id": "",
        "subject": "",
        "number": 1
    },
    "project": {                                    /* 프로젝트 간략 정보 */
        "id": "",
        "code": "",
    },
    "tenant": {                                     /* 테넌트 간략 정보 */
        "id": "",
    },
    "source": {                                     /* 이벤트 생성자 정보 */
        "type": "member",
        "member": {
            "id": "",
            "name": "",
            "userCode": "",
            "emailAddress": ""
        }
    }
}
```

### 업무 만기일 변경

```javascript
{
    "hookEventType": "postDueDateChanged",
    "hookVersion": 2,
    "dueDate": "",                                  /* 변경 후 만기일 일정 */
    "dueDateFlag": "",                              /* 변경 후 만기일 관련 flag */
    "post": {                                       /* 업무 간략 정보 */
        "id": "",
        "subject": "",
        "number": 1
    },
    "project": {                                    /* 프로젝트 간략 정보 */
        "id": "",
        "code": ""
    },
    "tenant": {                                     /* 태넌트 간략 정보 */
        "id": ""
    },
    "source": {                                     /* 이벤트 생성자 정보 */
        "type": "member",
        "member": {
            "id": "",
            "name": "",
            "userCode": "",
            "emailAddress": ""
        }
    }
}
```

* 참고

    * 일정없음 - 일정 관리를 하지 않는 업무

        * `dueDateFlag: false`
    * 일정있으나 아직 미정

        * `dueDateFlag: true, dueDate: null`
    * 일정 정해진 경우

        * `dueDateFlag: true, dueDate: "2019-04-15T12:34:56+09:00"`

### 업무 제목 변경

```javascript
{
    "hookEventType": "postSubjectChanged",
    "hookVersion": 2,
    "subject": "업무 제목",
    "post": {
        "id": "",
        "subject": "",
        "number": 1
    },
    "project": {
        "id": "",
        "code": ""

    },
    "tenant": {
        "id": ""
    },
    "source": {
        "type": "member",
        "member": {
            "id": "",
            "name": "",
            "userCode": "",
            "emailAddress": ""
        }
    }
}
```

### 업무 본문 변경

```javascript
{
    "hookEventType": "postBodyChanged",
    "hookVersion": 2,
    "body": {                               /* 변경 후 본문 */
        "content": "본문",
        "mimeType": "text/plain"
    },
    "post": {
        "id": "",
        "subject": "",
        "number": 1
    },
    "project": {
        "id": "",
        "code": ""
    },
    "tenant": {
        "id": ""
    },
    "source": {
        "type": "member",
        "member": {
            "id": "",
            "name": "",
            "userCode": "",
            "emailAddress": ""
        }
    }
}
```

### 업무 담당자(to), 참조자(cc) 변경

```javascript
{
    "hookEventType": "postUserChanged",
    "hookVersion": 2,
    "users": {                              /* 변경된 후의 최종 상태 */
        "to": [
        ],
        "cc": [
        ]
    },
    "post": {
        "id": "",
        "subject": "",
        "number": 1
    },
    "project": {
        "id": "",
        "code": ""
    },
    "tenant": {
        "id": ""
    },
    "source": {
        "type": "member",
        "member": {
            "id": "",
            "name": "",
            "userCode": "",
            "emailAddress": ""
        }
    }
}
```

### 업무 단계 변경

```javascript
{
    "hookEventType": "postMilestoneChanged",
    "hookVersion": 2,
    "milestone": {                         /* 변경된 후의 단계*/
        "name": "",
        "id": "",
        "status": "open",                  /* open closed */
        "projectId": "",
        "createdAt": "",
        "updatedAt": "",
        "startedAt": "",
        "endedAt": "",
    },
    "post": {
        "id": "",
        "subject": "",
        "number": 1
    },
    "project": {
        "id": "",
        "code": ""
    },
    "tenant": {
        "id": ""
    },
    "source": {
        "type": "member",
        "member": {
            "id": "",
            "name": "",
            "userCode": "",
            "emailAddress": ""
        }
    }
}
```

### 댓글 생성

```javascript
{
    "hookEventType": "postCommentCreated",          /* 업무 댓글 생성시 */
    "hookVersion": 2,                               /* hook message format version */
    "comment": {                                    /* 댓글 */
        "id": "",                                   /* 댓글 ID */
        "subtype": "general",                       /* 댓글 종류 genenal | from_email | sent_email */
        "createdAt": "",                            /* ISO8601 */
        "body": {
            "mimeType": "text/x-markdown",          /* 댓글 내용 mediatype */
            "content": "new comment",               /* 댓글 내용 */
        },
        "creator": {                                /* 댓글 생성자 */
            "type": "member",
            "member": {
                "organizationMemberId": "",
                "name": ""
            }
        },
    },
    "post": {                                       /* 업무 간략 정보 */
        "id": "",
        "subject": "",
        "number": 1
    },
    "project": {                                    /* 프로젝트 간략 정보 */
        "id": "",
        "code": ""
    },
    "organization": {                               /* 조직 간략 정보 */
        "id": ""
    },
    "tenant": {                                     /* 태넌트 간략 정보 */
        "id": ""
    },
    "source": {                                     /* 이벤트 생성자 정보 */
        "type": "emailUser",                         /* memeber emailUser 두 가지 타입이 가능 */
        "emailUser": {
            "name": "",
            "emailAddress": ""
        }
    }

}
```

## Calendar > Calendars

### POST /calendar/v1/calendars

#### Request

* 개인 캘린더의 경우

```javascript
{
    "name": "개인업무",
    "type": "private",                  /* private */
    "calendarMemberList": [{            /* 공유멤버, type 이 private 인 경우만 가능, */
        "type": "member",               /* member | distributionList */
        "member": {
            "organizationMemberId": ""
        },
        "role": "view"            /* delegatee, all, read_write, view, opaque_view */
    }, {
        "type": "distributionList",     /* member | distributionList */
        "distributionList": {
            "emailAddress": ""
        },
        "role": "view"            /* delegatee, all, read_write, view, opaque_view */
    }],
    "me": { /* 개인 설정 */
        "color": "ffffff",
        "notification": {
            "enabled": true,
            "alarms": [{
                "action": "mail",                        /* mail app */
                "trigger": "TRIGGER:-PT10M",             /* rfc2445, duration, trigger */
                "wholeDayTrigger": "TRIGGER:-PT10M",     /* rfc2445, duration, trigger */
            },
            {
                "action": "custom",                      /* mail app */
                "trigger": "TRIGGER:-PT10M",             /* rfc2445, duration, trigger */
                "wholeDayTrigger": "TRIGGER:-PT10M",     /* rfc2445, duration, trigger */
                "option": {
                        "type": "dooray",
                        "params": {
                            "channelIdList": [] /* channelId*/
                        }
                    }
            },
            {
                "action": "custom",
                "trigger": "TRIGGER:-PT10M",
                "wholeDayTrigger": "TRIGGER:-PT10M",
                "option": {
                    "type": "slack",
                    "params": {
                        "url": "" /* hook url */
                    }
                }
            }]
        }
    }
}
```

* 프로젝트 캘린더는 지원하지 않음
* 구독 캘린더의 경우

```javascript
{
        "name": "한국 공휴일 구독",
        "type": "subscription",
        "me": {
            "color": "#ffffff"
        },
        "calendarUrl":""
}
```

* `color` 필드는 만드는 사용자 개인에게 할당되는 값.

#### Response

```javascript
    {
        "header": {
            "isSuccessful": true,
            "resultCode": 0,
            "resultMessage": ""
        },
        "result": {
            "id": ""
        }
    }
```

### GET /calendar/v1/calendars

* 캘린더 목록 api
* 구독캘린더는 응답하지 않음
* 프로젝트 캘린더 (추후 제공 예정, 일정 미정)

#### Request

* Parameters

```
    size={}
    page={}             /* 0 이 기본값 */
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },

    "result": [{ // 사용자 개인 캘린더 (private)
        "id": "1",
        "name": "내 캘린더",
        "type": "private", // private, project, subscription
        "createdAt": "",
        "ownerOrganizationMemberId": "",
        "me": {
            "default": "true",
            "color": "#333333",
            "listed": "true",
            "checked": "true",
            "role": "owner",
            "order": 1
        }
    }, { // 프로젝트 공유 캘린더 (project, 추후 제공 예정)
        "id": "3",
        "name": "개발프로젝트", // 프로젝트 코드명과 동일함
        "type": "project",
        "createdAt": "",
        "projectId": "1",
        "ownerOrganizationMemberId": "",
        "me": {
            "default": "false",
            "color": "#ffffff",
            "listed": "true",
            "checked": "false",
            "role": "owner",
            "order": 2 /*  */
        }
    }],
    "totalCount": "2"
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403

### GET /calendar/v1/calendars/{calendar-id}

* 캘린더 상세 api

#### Request

* 없음

#### Response

* 개인캘린더에 위임정보가 있는 경우 응답에 포함
* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "1",
        "name": "내 캘린더",
        "type": "private", // private, project
        "createdAt": "",
        "ownerOrganizationMemberId": "",
        "calendarMemberList": [{
            "type": "member",
            "member": {
                "organizationMemberId": ""
            },
            "role": "owner"
        }, {
            "type": "member",
            "member": {
                "organizationMemberId": ""
            },
            "role": "view" /* owner, delegatee, all, read_write, view, opaque_view */
        }],
        "me": {
                "role": "owner",
                "color": "#333333",
                "listed": true,
                "checked": false,
                "order": 1,
                "default": true
            },
    }
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403

### DELETE /calendar/v1/calendars/{calendar-id}

* 캘린더 삭제

#### Request

* Parameters

| # | name | type | available value | default | desc |
| --- | ---- | ---- | --------------- | ------- | ---- |
| 1 | calendar-id | path | number | - | 캘린더 id |

* Body

    * 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403

### PUT /calendar/v1/calendars/{calendar-id}/members

캘린더 멤버 설정

* 캘린더 마스터 멤버는 수정할 수 없습니다.
* 마스터 외 캘린더에 속한 멤버를 설정합니다. (override 방식으로 동작)

#### Request

* Parameters

| # | name | type | available value | default | desc |
| --- | ---- | ---- | --------------- | ------- | ---- |
| 1 | calendar-id | path | number | - | 캘린더 id |

* Body

```javascript
{
    "calendarMemberList": [
        {                                           /* 공유멤버, type 이 private 인 경우만 가능, */
            "type": "member",               /* member | distributionList */
            "member": {
                "organizationMemberId": ""
            },
            "role": "view"            /* delegatee, all, read_write, view, opaque_view */
        },
        {
            "type": "distributionList",     /* member | distributionList */
            "distributionList": {
                "emailAddress": ""
            },
            "role": "view"            /* delegatee, all, read_write, view, opaque_view */
        }
    ]
}
```

role

* delegatee - 마스터 대신 일정 관리
* all - 캘린더 및 일정 관리
* read\_write - 일정 관리
* view - 일정 조회 (상세 정보 확인)
* opaque\_view - 일정 있음/없음만 조회 (상세 정보 숨김)

organizationMemberId / emailAddress

* 두레이에 존재하지 않는 organizationMemberId 혹은 distributionList.emailAddress(그룹메일 이메일 주소) 라면, 무시 됩니다.

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultMessage": "",
        "resultCode": 0
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403

## Calendar > Calendars > Events

### POST /calendar/v1/calendars/{calendar-id}/events

* 일정을 등록

#### Request

* Body

```javascript
{
    "users": {
        "to": [{
            "type": "member",
            "member": {
                "organizationMemberId": "1"
            }
        }, {
            "type": "member",
            "member": {
                "organizationMemberId": "2"
            }
        }, {
            "type": "emailUser",
            "emailUser": {
                "emailAddress": "hong@example.com",
                "name": ""
            }
        }],
        "cc": [{
            "type": "member",
            "member": {
                "organizationMemberId": "4"
            }
        }]
    },
    "subject": "두레이 캘린더 스펙 회의",
    "body": {
        "mimeType": "text/html",
        "content": "캘린더 스펙 협의를 위한 회의 입니다. ... ",
    },
    "startedAt": "2015-09-16T11:30:00+09:00",
    "endedAt": "2015-09-16T12:30:00+09:00",
    "wholeDayFlag": false,                  /* 종일 일정인 경우 true */
    "location": "4-5 회의실",
    "recurrenceRule": {                     /* 반복 일정인 경우, 반복 일정 규칙 */
        "frequency": "",                    /* daily, weekly, monthly, yearly  */
        "interval": 1,
        "until": "",                        /* datetime 반복 종료 날짜 */
        "byday": "",                        /* SU, MO, TU, WE, TH, FR, ST, 1 MO, 2 TU, -1 WE, -2 TH etc. */
        "bymonth": "",                      /* 1 - 12 */
        "bymonthday": "",                   /* 1 - 31 */
        "timezoneName":"Asia/Seoul"
    },
    "personalSettings": {
        "alarms": [{
            "action": "mail",               /* mail app */
            "trigger": "TRIGGER:-PT10M"     /* rfc2445, duration, trigger */
        }],
        "busy": true,                       /* true: 바쁨, false: 한가함 표시 */
        "class": "public"                   /* pubilc: 공개, private: 비공개 */
    },
    "sendMail": true                        /* 생략 시 true. false 면 참석자에게 초대 메일을 보내지 않음 */
}
```

wholeDayFlag 가 `true` 인 경우, `startdAt`, `endedAt` 포맷은 다음과 같습니다.

```
    "startedAt": "2015-09-08+09:00",
    "endedAt": "2015-09-09+09:00",
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""                            /* 생성된 event id */
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 500

### GET /calendar/v1/calendars/\*/events

* 일정(이벤트) 목록 api(최대 1년치)
* 일정(이벤트) 목록 응답시에는 본문(body) 포함되지 않음
* `구독캘린더는 일정(이벤트) 목록에 포함하지 않음`
* `*` 부분에 `calendar-id`는 들어갈 수 없음

    * 오직 `*` 만 입력 가능
    * 특정 calendar-id에 해당하는 일정만 보고 싶은 경우 `calendars` query parameter 참고

#### Request

* Parameters

```
    timeMin="2014-10-08T09:30:00+09:00" # 필수 - 이 시간 이후(inclusive)의 일정(이벤트)를 응답
    timeMax="2014-10-09T09:30:00+09:00" # 필수 - 이 시간 미만(exclusive)의 일정(이벤트)를 응답
    calendars=1,2,3,4                   # calenadarId List
    postType=toMe                       # toMe, toCcMe, fromToCcMe
    category=general                    # general, post, milestone
```

`timeMin` 와 `timeMax` 쿼리 파라미터는 필수 입니다.

##### 요청 예제

```
# calendars(1,2,3)에 속하는 일정 중 2020년 8월의 일정
.../events?calendars=1,2,3&timeMin="2020-08-01T00:00:00+09:00"&timeMax="2020-09-01T00:00:00+09:00"
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [
        /* 사용자 개인 캘린더의 일정 */
        {
            "id": "1",
            "masterScheduleId": "1",
            "calendar": {
                "id": "1",
                "name": "내 캘린더"
            },
            "recurrenceId": null,
            "startedAt": "2015-09-08T10:30:00+09:00",
            "endedAt": "2015-09-08T11:30:00+09:00",
            "location": "4-5 회의실",
            "subject": "출시계획회의",
            "createdAt": "2014-10-18T09:30:00+09:00",
            "updatedAt": "2014-10-28T09:30:00+09:00",
            "category": "general",
            "wholeDayFlag": false,
            "tenant": {
                "id": ""                        /* 테넌트 ID */
            },
            "uid": "1@dooray.com",
            "recurrenceType": "none",           /* none, modified, unmodified */
            "conferencing": {                   /* 화상회의 */
                "key": "d8dc14e0-7c84-11e9-82bd-a16c37b70ab4",
                "serviceType": "roundee",
                "url": "https://www.roundee.io/schedule/d8dc14e0-7c84-11e9-82bd-a16c37b70ab4"
            },
            "users": {                          /* 일정 목록 응답에는 users 포함되지 않음 */
            },
            "hasOtherAttendees": true,          /* 등록자 본인 외에 다른 참석자가 있으면 true */
            "me": {
                "type": "member",
                "member": {
                    "organizationMemberId": "1",
                    "emailAddress": "",
                    "name": ""
                },
                "status": "accepted",
                "userType": "to"                /* from, to, cc */
            }
        },
        /* 프로젝트 캘린더의 일정 (추후 제공 예정) */
        {
            "id": "3",
            "masterScheduleId": "3",
            "calendar": {
                "id": "3",
                "name": "개발프로젝트"
            },
            "recurrenceId": null,
            "startedAt": "2015-09-08T10:30:00+09:00",
            "endedAt": "2015-09-08T11:30:00+09:00",
            "location": null,
            "subject": "프로젝트 회고",
            "createdAt": "2014-10-18T09:30:00+09:00",
            "updatedAt": "2014-10-28T09:30:00+09:00",
            "category": "general",
            "users": {
            },
            "me": {
                "type": "member",
                "member": {
                    "organizationMemberId": "1",
                    "emailAddress": "",
                    "name": ""
                },
                "status": "accepted",
                "userType": "to" /* from, to, cc */
            },
            "tenant": {
                "id": "",
                /* 테넌트 ID */
            },
            "uid": "3@dooray.com",
            "recurrenceType": "none"
        },
        /* 프로젝트 캘린더의 업무 (추후 제공 예정) */
        {
            "id": "3234234",                        /* 업무 ID */
            "masterScheduleId": "3234234",          /* 업무 ID */
            "calendar": {
                "id": "3",
                "name": "개발프로젝트"
            },
            "project": {
                "id": "3",
                "name": "개발프로젝트"
            },
            "recurrenceId": null,
            "startedAt": null,
            "endedAt": null,
            "dueDate": "2014-11-28T09:00:00+09:00", /* post 를 일정 형태로 보는 경우에만 값이 있음 */
            "location": null,
            "subject": "버그 1",
            "createdAt": "2014-10-18T09:30:00+09:00",
            "updatedAt": "2014-10-28T09:30:00+09:00",
            "category": "post",
            "users": null,
            "tenant": {
                "id": ""                            /* 테넌트 ID */
            },
            "uid": "3234234+post@dooray.com",
            "recurrenceType": "none"
        },

        // 프로젝트 캘린더의 단계 (추후 제공 예정)
        {
            "id": "12",                             /* 단계(마일스톤) ID */
            "masterScheduleId": "12",               /* 단계(마일스톤) ID */
            "calendar": {
                "id": "3",
                "name": "개발프로젝트"
            },
            "project": {
                "id": "3",
                "name": "개발프로젝트"
            },
            "recurrenceId": null,
            "startedAt": "2016-07-07T10:00:00+09:00",
            "endedAt": "2016-08-07T10:00:00+09:00",
            "dueDate": null,
            "location": null,
            "subject": "단계 23",
            "createdAt": "2014-10-18T09:30:00+09:00",
            "updatedAt": "2014-10-28T09:30:00+09:00",
            "category": "post",
            "users": null,                          /* 단계은 from, to, cc 모두 의미가 없음. */
            "tenant": {
                "id": ""                            /* 테넌트 ID */
            },
            "uid": "12+milestone@dooray.com",
            "recurrenceType": "none"
        }
    ]
}
```

* `hasOtherAttendees` 는 수락/거절 상태와 무관하게 참석자 존재 여부만 나타냅니다. 같은 이메일 주소로 중복 등록된 참석자는 한 명으로 셉니다.
* `hasOtherAttendees` 는 일정 목록 응답과 구독 캘린더의 일정 상세 응답에 포함됩니다. 그 밖의 일정 상세 응답과, 공유 캘린더의 `일정 유무만 보기` 권한에서는 포함되지 않습니다.
* HTTP 응답코드

    * 200
    * 401
    * 403

### GET /calendar/v1/calendars/{calendar-id}/events/{event-id}

* 일정(이벤트) 상세 조회

    * 내용(body 필드) 포함

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "1",
        "masterScheduleId": "1",
        "calendar": {
            "id": "1",
            "name": "내 캘린더"
        },
        "recurrenceId": null,
        "startedAt": "2015-09-08T10:30:00+09:00",
        "endedAt": "2015-09-08T11:30:00+09:00",
        "location": "4-5 회의실",
        "subject": "출시계획회의",
        "body": {
            "mimeType": "",
            "content": "",
        },
        "createdAt": "2014-10-18T09:30:00+09:00",
        "updatedAt": "2014-10-28T09:30:00+09:00",
        "category": "general",
        "wholeDayFlag": false,
        "users": {
            "from": {                                       /* organizer 의 의미 */
                "type": "member",
                "member": {
                    "organizationMemberId": "1",
                    "name": "",
                    "emailAddress": ""
                },
                "status": ""
            },
            "to": [{
                "type": "member",
                "member": {
                    "organiztaionMemberId": "1",
                    "name": "",
                    "emailAddress": ""
                },
                "status": "accepted"                        /* accepted|declined|tentative|not_confirmed */
                                                            /* 업무인 경우 항상 accepted */

            }],
            "cc": [{
                    "type": "member",
                    "member": {
                        "organizationMemberId": "2",
                        "name": "",
                        "emailAddress": ""
                    },
                    "status": "accepted"                    /* accepted|declined|tentative|not_confirmed */
                                                            /* 업무인 경우 항상 accepted */
                },
                {
                    "type": "emailUser",
                    "emailUser": {
                        "emailAddress": "kim@example.com",
                        "name": ""
                    },
                    "status": "accepted"
                }
            ]
        },
        "me": {
            "type": "member",
            "member": {
                "organizationMemberId": "1",
                "name": "",
                "emailAddress": ""
            },
            "status": "accepted",
            "userType": "to" /* from, to, cc */
        },
        "files": [{
            "id": "",
            "name": "",
            "size": ""
        }],
        "tenant": {
            "id": "",                         /* 테넌트 ID */
        },
        "uid": "1@dooray.com",
        "recurrenceType": "none",             /* none(반복일정 아님), modified(이 일정만 수정 경우), unmodified */
        "recurrenceRule": {                   /* 반복 일정인 경우, 반복 일정 룰 */
            "frequency": "",                  /* daily, weekly, monthly, yearly  */
            "interval": 1,
            "until": "",                      /* datetime  */
            "byday": "",                      /* SU, MO, TU, WE, TH, FR, ST, 1 MO, 2 TU, -1 WE, -2 TH etc. */
            "bymonth": "",                    /* 1 - 12 */
            "bymonthday": ""                  /* 1 - 31 */
        }
    }
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403

### PUT /calendar/v1/calendars/{calendar-id}/events/{event-id}

* 일정(이벤트) 수정

    * 빈 값이 아닌 필드만 업데이트 함

#### Request

* Body

```javascript
{
    "users": {
        "to": [{
            "type": "member",
            "member": {
                "organizationMemberId": "1"
            }
        }, {
            "type": "emailUser",
            "emailUser": {
                "emailAddress": "hong@example.com",
                "name": "홍길동"
            }
        }],
        "cc": [{
            "type": "member",
            "member": {
                "organizationMemberId": "4"
            }
        }]
    },
    "subject": "두레이 캘린더 스펙 회의",
    "body": {
        "mimeType": "text/html",
        "content": "캘린더 스펙 협의를 위한 회의 입니다. ... ",
    },
    "startedAt": "2015-09-16T11:30:00+09:00",
    "endedAt": "2015-09-16T12:30:00+09:00",
    "wholeDayFlag": false,                  /* 종일 일정인 경우 true */
    "location": "4-5 회의실",
    "recurrenceRule": {                     /* 반복 일정인 경우, 반복 일정 규칙 */
        "frequency": "",                    /* daily, weekly, monthly, yearly  */
        "interval": 1,
        "until": "",                        /* datetime 반복 종료 날짜 */
        "byday": "",                        /* SU, MO, TU, WE, TH, FR, ST, 1 MO, 2 TU, -1 WE, -2 TH etc. */
        "bymonth": "",                      /* 1 - 12 */
        "bymonthday": "",                   /* 1 - 31 */
        "timezoneName":"Asia/Seoul"
    },
    "personalSettings": {
        "alarms": [{
            "action": "mail",               /* mail app */
            "trigger": "TRIGGER:-PT10M"     /* rfc2445, duration, trigger */
        }],
        "busy": true,                       /* true: 바쁨, false: 한가함 표시 */
        "class": "public"                   /* pubilc: 공개, private: 비공개 */
    },
    "sendMail": true                        /* 생략 시 true. false 면 참석자에게 초대·변경·취소 메일을 보내지 않음 */
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403

### POST /calendar/v1/calendars/{calendar-id}/events/{event-id}/delete

* 이벤트를 삭제합니다.

#### Request

* Body

```javascript
{
    "deleteType": "this" // this - 해당 이벤트만 삭제, wholeFromThis - 해당 이벤트 이후 반복 이벤트 삭제, whole - 전체 반복 이벤트 삭제
}
```

* curl example

단순 단건 이벤트 삭제

```
curl --location 'https://api.dooray.com/calendar/v1/calendars/3216797327178181418/events/3748560866668749754/delete' \
--header 'Authorization: dooray-api {TOKEN}' \
--header 'Content-Type: application/json'
```

반복 이벤트 삭제

```
curl --location 'https://api.dooray.com/calendar/v1/calendars/3216797327178181418/events/3748560866668749754-20240228T013000Z/delete' \
--header 'Authorization: dooray-api {TOKEN}' \
--header 'Content-Type: application/json' \
--data '{
    "deleteType": "wholeFromThis"
}'
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403

### POST /calendar/v1/calendars/{calendar-id}/events/{event-id}/set-status

* 이벤트 참석 응답(참석 상태)을 변경
* 변경 대상은 인증 토큰 사용자 본인입니다. 단, 호출자가 `{calendar-id}` 의 대리인으로 지정되어 있으면 그 캘린더 소유자의 참석 상태가 변경됩니다.
* 그 밖의 참석자 상태는 변경할 수 없습니다. 요청 본문에 대상을 지정하는 필드가 없습니다.
* **변경 대상이 해당 일정의 담당자(to) 또는 참조자(cc)가 아니면 403 을 응답합니다.** 일정을 만들기만 하고 참석자에 포함되지 않은 등록자는 이 API 를 사용할 수 없습니다.
* `{event-id}` 는 이벤트 조회 응답의 `id` 를 그대로 사용합니다.
* **반복 이벤트의 적용 범위는 해당 회차가 개별 수정되었는지에 따라 달라집니다.** 범위를 지정하는 파라미터는 없습니다.

    * `개별 수정` 은 그 회차만 따로 편집해 반복 시리즈와 별개의 일정 데이터가 생긴 상태입니다.
    * 개별 수정되지 않은 회차에 응답하면 반복 시리즈 전체에 적용됩니다.
    * 개별 수정된 회차에 응답하면 그 회차에만 적용됩니다.
    * 회차 단위로 응답하려면 먼저 그 회차를 개별 수정해 주세요.
* 참석 상태가 실제로 바뀐 경우에만 일정 등록자에게 응답 메일이 발송됩니다. 같은 상태를 다시 요청하면 발송되지 않습니다.

#### Request

* Body

```javascript
{
    "status": "accepted"                /* accepted 참석, declined 불참, tentative 미정 */
}
```

* 위 필드 외에는 무시됩니다.

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403 변경 대상이 해당 일정의 담당자 또는 참조자가 아닌 경우

## Calendar > Busy Hours

### POST /calendar/v1/fetch-busy-hours

사용자별 바쁨 시간 조회

* 요청한 `organizationMemberIds` 순서대로 응답합니다.
* 조회 기간은 7일 미만이어야 합니다. `beginDateTime` 과 `endDateTime` 의 차이가 7일 이상이면 400 으로 응답합니다.
* 한 번에 조회 가능한 사용자는 최대 20명입니다. 20명을 초과하면 400 으로 응답합니다.

#### Request

* Body

```javascript
{
    "organizationMemberIds": [                  /* 조회할 조직 멤버 id 목록, 필수, 비어있을 수 없음, 최대 20개 */
        "{organizationMemberId}"
    ],
    "beginDateTime": "2026-09-01T00:00:00+09:00",  /* 확인할 일정 범위의 시작 시간, 필수 */
    "endDateTime": "2026-09-04T00:00:00+09:00"     /* 확인할 일정 범위의 마지막 시간, 필수, beginDateTime 으로부터 7일 미만 */
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultMessage": "",
        "resultCode": 0
    },
    "result": [
        {
            "member": {
                "id": "3948172650391847263",
                "name": "홍길동",
                "primaryDepartment": {              /* 주 소속 부서, 없으면 id 와 name 이 각각 null */
                    "id": "5720483916274095318",
                    "name": "플랫폼개발팀"
                },
                "defaultOrganization": {
                    "id": "1837465920184736251",
                    "name": "두레이"
                },
                "positionName": null                /* 직책명, 없으면 null */
            },
            "busyHours": [                          /* 요청 기간 내 바쁨 시간, 정렬 순서 보장 안 됨 */
                {
                    "startedAt": "2026-09-03T11:00:00+09:00",
                    "endedAt": "2026-09-03T11:30:00+09:00"
                }
            ],
            "officeHours": [                        /* 요청 기간 내 날짜별 근무 시간 */
                {
                    "begin": "2026-09-03T11:11:00+09:00",
                    "end": "2026-09-03T12:11:00+09:00"
                }
            ],
            "outOfOfficeHours": [                   /* 요청 기간 내 부재 시간 */
                {
                    "begin": "2026-09-03T13:00:00+09:00",
                    "end": "2026-09-03T14:00:00+09:00"
                }
            ]
        }
    ]
}
```

* HTTP 응답코드

    * 200
    * 400 - 조회 기간이 7일 이상인 경우
    * 400 - 조회 대상 사용자가 20명을 초과한 경우
    * 400 - 요청 본문이 올바르지 않은 경우 (`organizationMemberIds` 가 비어있거나 `beginDateTime`/`endDateTime` 이 없는 경우)
    * 401
    * 403

## Drive > Drives

### GET /drive/v1/drives

* 드라이브 목록을 확인

#### Request

* Parameters

```
  projectId={}
  type={}               /* private project */
  scope={}              /* type이 project인 경우, private public */
  state=active,archived /* 요청값이 없으면, default=active */
```

* type

    * private: 개인 드라이브 /\* default\*/
    * project: 프로젝트 트라이브
* scope: type이 project 인경우

    * private: 일반 프로젝트의 드라이브 /\* default\*/
    * public: 공개 프로젝트의 드라이브
* state=active, archived

    * 프로젝트 상태가 active 또는 archived 인 프로젝트 드라이브 목록요청
    * state 종류는 다음과 같음: active\|archived\|deleted
* 쓰기만 공개된 프로젝트의 드라이브는 조회되지 않습니다.

##### 요청 예제

```
GET /drive/v1/drives?type=private                   # 개인드라이브 조회
GET /drive/v1/drives?type=project&scope=private     # 일반 프로젝트 드라이브 조회
GET /drive/v1/drives?type=project&scope=public      # 공개 프로젝트 드라이브 조회
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [{
        "id": "",
        "project": {
            "id": ""
        },
        "name": null,                           /* 개인 드라이브는 이름이 없음 */
        "type": "private"                       /* project, private */
    }, {
        "id": "",
        "project": {
            "id": ""
        },
        "name": "{project-name}",               /* 프로젝트 이름 */
        "type": "project"                       /* project, private */
    }],
    "totalCount": 2,
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 500

### GET /drive/v1/drives/{drive-id}

* 드라이브 하나의 정보를 확인

#### Request

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "project": {
            "id": ""
        },
        "name": null,                         /* 개인 드라이브는 이름이 없음 */
        "type": "private",                    /* project, private */
        "members": [{
            "organiationMemberId": "1",
            "role": "owner"
        }]
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### GET /drive/v2/drives/{drive-id}/changes

* 드라이브 내에 변경사항을 응답합니다.

#### Request

* Parameters

    * latestRevision - 조회할 변경사항 기준 점 (기본 0)
    * fileId - latestRevision과 fileId에 해당하는 변경사항 이후 조회시 사용
    * size - 조회할 개수 (기본 20, limit 200)
    * ex)

        * revision=1\&size=10 - revision=1 이후 변경된 10개 조회
        * revision=1\&fileId=1001\&size=30 - revision=1, fileId가 1001이후 변경된 30개의 목록

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": [{ 
      "revision": "",
      "changeType": "",           /* updated | deleted */
      "file": {
          "id": "",
          "type": "",             /* folder | file */
          "revision": "",         /* 위의 revision 과 동일함 */
          "version": 1,           /* changeType 이 deleted 인 경우 데이타 없음 */
          "size": 1,
          "name": "",             /* changeType 이 deleted 인 경우 데이타 없음 */
          "path": "",             /* changeType 이 deleted 인 경우 데이타 없음 */
          "hash": ""              /* changeType 이 deleted 인 경우 데이타 없음 */
      }
  }]
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

## Drive > Files

### GET /drive/v1/files/{file-id}?media=meta

{file-id} 로만 파일 조회합니다.

* 파일 다운로드시 응답의 driveId로 `GET /drive/v1/drives/{drive-id}/files/{file-id}?media=raw` API 를 사용
* GET /drive/v1/files/{file-id}?media=raw 는 제공하지 않음

#### Request

* Parameters

```
  media=meta              /* meta */
```

* `media=meta` 는 파일의 meta 정보 (필수)

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "driveId": "",
        "name": "",
        "version": 1,
        "createdAt": "",
        "updatedAt": "",
        "creator": {
            "organizationMemberId": "1"
        },
        "lastUpdater": {
            "organizationMemberId": "2",
        },
        "type": "file",                        /* folder, file */
        "hasFolders": null,                    /* folder 가 아니므로, null */
        "subType": "doc",                      /* folder(root, trash, users), file(etc, doc, photo, movie, music, zip) */
        "mimeType": "",
        "size": 123,                           /* folder 인 경우 size 는 null */
        "annotations": {
            "favorited": true,
            "favoritedAt": ""
        },
        "parentFile": {                        /* 파일인 경우 parent 가 언제나 있음 */
            "id": "",
            "path": ""                         /* parent 의 full-path  */
        }
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 409
    * 500

## Drive > Drives > Files

### POST /drive/v1/drives/{drive-id}/files?parentId={}

* 파일 1개를 업로드 함

    * `file-api.dooray.com` 에서 수행해야 함
    * 특정 폴더 (parentId={id}) 에 업로드
* 파일 관련 API는 다른 API와 동작과정이 다릅니다. 아래 가이드를 참고하시기 바랍니다.

    * [참고 가이드](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/3817617091196252578)

#### Request

* Parameters

```
    parentId={}
```

* multipart/form upload

    * 업로드는 1개씩 진행해야 함

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "name": "",
        "version": 1,
        "revision": "",
        "createdAt": "",
        "updatedAt": "",
        "creator": {
            "organizationMemberId": "1"
        },
        "lastUpdater": {
            "organizationMemberId": "2",
        },
        "type": "file",                        /* folder, file */
        "hasFolders": null,                    /* folder 가 아니므로, null */
        "subType": "doc",                      /* folder(root, trash, users), file(etc, doc, photo, movie, music, zip) */
        "mimeType": "",
        "size": 123,                           /* folder 인 경우 size 는 null */
        "annotations": {
            "favorited": true,
            "favoritedAt": ""
        },
        "parentFile": {                        /* 파일인 경우 parent 가 언제나 있음 */
            "id": "",
            "path": ""
        }
    }
}
```

* HTTP 응답 코드

    * 200
    * 307 file-api.dooray.com 로 요청해야 할 것을 api.dooray.com 에 호출하면 307 응답이 나갑니다.
    * 401
    * 403
    * 404
    * 409
    * 500

### GET /drive/v1/drives/{drive-id}/files

#### Request

* Parameters

```
type=folder
subTypes=root,trash
parentId={}
page={}
size={}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [{
        "id": "",
        "driveId": "",
        "name": "",
        "version": 1,
        "revision": "",
        "createdAt": "",
        "updatedAt": "",
        "creator": {
            "organizationMemberId": "1"
        },
        "lastUpdater": {
            "organizationMemberId": "2",
        },
        "type": "folder",                       /* folder, file */
        "hasFolders": true,
        "subType": "root",                      /* folder(root, trash, users), file(etc, doc, photo, movie, music, zip) */
        "mimeType": null,
        "size": null,                           /* folder 인 경우 size 는 null */
        "annotations": {
            "favorited": false,
            "favoritedAt": null
        }
    }, {
        "id": "",
        "name": "",
        "version": 1,
        "revision": "",
        "createdAt": "",
        "updatedAt": "",
        "creator": {
            "organizationMemberId": "1"
        },
        "lastUpdater": {
            "organizationMemberId": "2",
        },
        "type": "folder",                      /* folder, file */
        "hasFolders": false,                   /* trash 는 subfolder 가 없는 것으로 정의 함 언제나 false */
        "subType": "trash",                    /* folder(root, trash, users), file(etc, doc, photo, movie, music, zip) */
        "mimeType": null,
        "size": null,                          /* folder 인 경우 size 는 null */
        "annotations": {
            "favorited": false,
            "favoritedAt": null
        }
    }]
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### GET /drive/v1/drives/{drive-id}/files/{file-id}?media=meta

#### Request

* Parameters

```
  media=meta              /* raw, meta */
```

* `media=meta` 는 파일의 meta 정보

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "driveId": "",
        "name": "",
        "version": 1,
        "revision": "",
        "createdAt": "",
        "updatedAt": "",
        "creator": {
            "organizationMemberId": "1"
        },
        "lastUpdater": {
            "organizationMemberId": "2",
        },
        "type": "file",                        /* folder, file */
        "hasFolders": null,                    /* folder 가 아니므로, null */
        "subType": "doc",                      /* folder(root, trash, users), file(etc, doc, photo, movie, music, zip) */
        "mimeType": "",
        "size": 123,                           /* folder 인 경우 size 는 null */
        "annotations": {
            "favorited": true,
            "favoritedAt": ""

        },
        "parentFile": {                        /* 파일인 경우 parent 가 언제나 있음 */
            "id": "",
            "path": ""                         /* parent 의 full-path  */
        }
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### GET /drive/v1/drives/{drive-id}/files/{file-id}?media=raw

* 파일 1개 다운로드

    * file-api.dooray.com 사용해야 함
* 파일 관련 API는 다른 API와 동작과정이 다릅니다. 아래 가이드를 참고하시기 바랍니다.

    * [참고 가이드](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/3817617091196252578)

#### Request

* Parameters

```
  media=raw                /* raw, meta */
```

* `media=raw` 는 실제 파일 다운로드

#### Response

* 실제 파일 다운로드
* HTTP 응답 코드

    * 200
    * 307
    * 401
    * 403
    * 404
    * 500

### PUT /drive/v1/drives/{drive-id}/files/{file-id}?media=meta

* 이름 변경

#### Request

* Body

```javascript
{
    "name": ""
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### PUT /drive/v1/drives/{drive-id}/files/{file-id}?media=raw

* 파일 업데이트(새버전 업로드)
* multipart/form upload

    * 업로드는 1개씩 진행해야 함
* 파일 관련 API는 다른 API와 동작과정이 다릅니다. 아래 가이드를 참고하시기 바랍니다.

    * [참고 가이드](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/3817617091196252578)

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "version": 1
    }
}
```

* HTTP 응답 코드

    * 200
    * 307
    * 401
    * 403
    * 404
    * 409
    * 500

### DELETE /drive/v1/drives/{drive-id}/files/{file-id}

* 휴지통 폴더에 있는 파일을 영구삭제합니다.
* 파일을 휴지통 폴더로 이동하려면 아래 API를 이용합니다.

    * POST /drive/v1/drives/{drive-id}/files/{file-id}/move

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 500

### POST /drive/v1/drives/{drive-id}/files/{folder-id}/create-folder

* 폴더 생성

#### Request

* Body

```javascript
{
    "name": ""
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 409
    * 500

### POST /drive/v1/drives/{drive-id}/files/{file-id}/copy

* 파일 복사

#### Request

* Body

```javascript
{
    "destinationDriveId": "",
    "destinationFileId": ""                 /* folder */
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 409
    * 500

### POST /drive/v1/drives/{drive-id}/files/{file-id}/move

* 파일 이동

#### Request

* Body

```javascript
{
    "destinationFileId": ""                 /* folder-id */
}
```

휴지통으로 이동시

```javascript
{
    "destinationFileId": "trash"
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 409
    * 500

## Drive > Drives > Files > SharedLinks

### POST /drive/v1/drives/{drive-id}/files/{file-id}/shared-links

* 공유링크 생성

    * 파일공유링크는 프로젝트관리자와 생성자만 가능.

#### Request

```javascript
    {
        "scope": "memberAndGuestAndExternal",    /* member: 손님을 제외한 조직 내 사용자(멤버, 업무계정) 공유
                                                    memberAndGuest: 조직 내 모든 사용자(멤버, 업무계정, 손님) 공유
                                                    memberAndGuestAndExternal: 내,외부 상관없이 공유 */
        "expiredAt": "2016-10-10T11:22:33+09:00"        /* null 불가능 */
    }
```

#### Response

```javascript
    {
        "header": {
            "isSuccessful": true,
            "resultCode": 0,
            "resultMessage": ""
        },
        "result": {
            "id": "1"
        }
    }
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 500

### GET /drive/v1/drives/{drive-id}/files/{file-id}/shared-links

* 파일에 생성된 모든 공유링크 조회

#### Request

* Parameters:

```
    valid=true                  /* true: 유효한 링크, default | false: 만료된 링크 */
```

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "totalCount": "1",
    "result": [{
            "id": "1",
            "sharedLink": "{url}",
            "scope": "memberAndGuestAndExternal", /* member | memberAndGuest |  memberAndGuestAndExternal, */

    }]
}
```

* 요청자의 권한이 `project admin`이면 해당 파일에 생성된 링크 전체를 응답
* 그 외의 경우는 자신이 생성한 정보만 응답
* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

### GET /drive/v1/drives/{drive-id}/files/{file-id}/shared-links/{link-id}

* 특정 공유링크 조회

#### Request

* Parameters:

    * 없음

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
            "id": "1",
            "createdAt": "2016-04-19T16:27:00+09:00",
            "expiredAt": "2016-05-19T16:27:00+09:00",
            "creator": {
                "organizationMemberId": "1"
            },
            "sharedLink": "{url}",
            "scope": "memberAndGuestAndExternal", /* member | memberAndGuest |  memberAndGuestAndExternal, */

    }
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404
    * 500

### PUT /drive/v1/drives/{drive-id}/files/{file-id}/shared-links/{link-id}

* 특정 공유링크 수정

#### Request

```javascript
 {
    "expiredAt": "2021-10-10T11:22:33+09:00",
    "scope": "memberAndGuestAndExternal", /* member | memberAndGuest |  memberAndGuestAndExternal */
}
```

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### DELETE /drive/v1/drives/{drive-id}/files/{file-id}/shared-links/{link-id}

* 특정 공유링크 삭제

#### Request

* 없음

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

## Drive > Webhooks

* 드라이브 Hook 에 관련한 API
* 드라이브(프로젝트)에서 발생한 이벤트를 지정한 URL 로 전송합니다.
* `project-id` 는 드라이브가 속한 프로젝트의 id 입니다.
* 조회(목록/단건)는 드라이브에 접근할 수 있는 사용자(멤버 및 프로젝트 공개 권한 보유자), 생성/수정/삭제는 드라이브 관리자만 가능합니다.

    * 조회 응답에는 Hook `url` 이 그대로 포함됩니다.
* `project-id`, `drive-hook-id` 는 숫자만 허용하며, 그 외 값은 400 으로 응답합니다.

### POST /project/v1/projects/{project-id}/drive-hooks

* 드라이브 Hook 생성

#### Request

* Body

```javascript
{
    "url": "",                                          /* 필수. 이벤트를 수신할 URL. http/https 이고 host 가 있는 형식 */
    "slackChannel": "",                                 /* Optional. 저장만 되며 발송 메시지에는 포함되지 않음 */
    "eventTypes": [ "fileCreated", "folderCreated" ],   /* 필수. 수신할 이벤트 목록. 1개 이상 */
    "messageType": "dooray",                            /* 필수. dooray | slack */
    "enabled": true                                     /* Optional. 미지정시 false (Hook 이 비활성 상태로 생성됨) */
}
```

* `eventTypes` 에 사용할 수 있는 이벤트는 [Drive > 드라이브 Hook 형태 > 이벤트 타입](#이벤트-타입) 표의 38종입니다.

    * 1개 url 이 여러 이벤트를 모두 받는 것이 가능.
    * 목록에 없는 값은 사용할 수 없습니다.
* `url` 은 scheme 이 `http` 또는 `https` 이고 host 가 있는 형식만 허용합니다.
* `messageType` 은 Hook 으로 전송되는 메시지의 포맷

    * dooray - Dooray! 형식
    * slack - Slack incoming webhook 형식
    * 형식별 상세한 메시지 형태는 [Drive > 드라이브 Hook 형태](#drive--드라이브-hook-형태) 참고

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""                                        /* 생성된 drive-hook-id */
    }
}
```

* HTTP 응답코드

    * 200
    * 400 url/eventTypes/messageType 이 없거나 url 형식이 잘못된 경우
    * 500 eventTypes/messageType 에 허용하지 않는 값을 넣거나, enabled 가 boolean 이 아니거나, JSON 형식이 잘못된 경우
    * 401
    * 403 드라이브 관리자가 아니거나, 드라이브에 접근할 수 없거나, 보관된 드라이브인 경우
    * 404 project-id 에 해당하는 드라이브가 없는 경우
    * 429
    * 500

### GET /project/v1/projects/{project-id}/drive-hooks

* 드라이브 Hook 목록 조회

#### Request

* Query

```
enabled={}      /* Optional. true | false. 미지정시 전체 */
page={}         /* 기본값: 0 */
size={}         /* 기본값: 100, 최대값: 100 */
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [
        {
            "id": "",                                   /* drive-hook-id */
            "url": "https://example.com/hook",
            "slackChannel": null,
            "eventTypes": [ "fileCreated", "folderCreated" ],
            "messageType": "dooray",                    /* dooray | slack */
            "enabled": true,
            "createOrganizationMemberId": "",           /* 생성한 멤버 ID */
            "createdAt": "2026-10-28T10:00:00+09:00",   /* 생성 날짜시간 ISO8601 */
            "updateOrganizationMemberId": "",           /* 마지막으로 수정한 멤버 ID */
            "updatedAt": "2026-10-28T10:00:00+09:00"    /* 수정 날짜시간 ISO8601 */
        }
    ],
    "totalCount": 1                                     /* 필터 조건에 맞는 전체 Hook 수 */
}
```

* 모든 ID 는 문자열로 내려갑니다.
* HTTP 응답코드

    * 200
    * 400 size 가 100 을 넘거나 숫자가 아닌 경우
    * 401
    * 403
    * 404 project-id 에 해당하는 드라이브가 없는 경우
    * 429
    * 500 enabled 가 true/false 가 아닌 경우

### GET /project/v1/projects/{project-id}/drive-hooks/{drive-hook-id}

* 드라이브 Hook 단건 조회

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "url": "https://example.com/hook",
        "slackChannel": null,
        "eventTypes": [ "fileCreated", "folderCreated" ],
        "messageType": "dooray",
        "enabled": true,
        "createOrganizationMemberId": "",
        "createdAt": "2026-10-28T10:00:00+09:00",
        "updateOrganizationMemberId": "",
        "updatedAt": "2026-10-28T10:00:00+09:00"
    }
}
```

* 필드는 목록 조회 항목과 같습니다.
* HTTP 응답코드

    * 200
    * 401
    * 403
    * 404 project-id 에 해당하는 드라이브가 없거나, drive-hook-id 에 해당하는 Hook 이 없는 경우
    * 429
    * 500

### PUT /project/v1/projects/{project-id}/drive-hooks/{drive-hook-id}

* 드라이브 Hook 수정
* 전체 필드를 교체합니다. 생략한 Optional 필드는 기본값(`enabled` 는 false, `slackChannel` 은 null)으로 덮어씁니다.

#### Request

* Body

```javascript
{
    "url": "",                                          /* 필수. http/https 이고 host 가 있는 형식 */
    "slackChannel": "",                                 /* Optional */
    "eventTypes": [ "fileMoved" ],                      /* 필수. 1개 이상 */
    "messageType": "slack",                             /* 필수. dooray | slack */
    "enabled": true                                     /* Optional. 미지정시 false */
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 400 url/eventTypes/messageType 이 없거나 url 형식이 잘못된 경우
    * 500 eventTypes/messageType 에 허용하지 않는 값을 넣거나, enabled 가 boolean 이 아니거나, JSON 형식이 잘못된 경우
    * 401
    * 403 드라이브 관리자가 아니거나, 드라이브에 접근할 수 없거나, 보관된 드라이브인 경우
    * 404 project-id 에 해당하는 드라이브가 없거나, drive-hook-id 에 해당하는 Hook 이 없는 경우
    * 429
    * 500

### DELETE /project/v1/projects/{project-id}/drive-hooks/{drive-hook-id}

* 드라이브 Hook 삭제

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 401
    * 403 드라이브 관리자가 아니거나, 드라이브에 접근할 수 없거나, 보관된 드라이브인 경우
    * 404 project-id 에 해당하는 드라이브가 없거나, drive-hook-id 에 해당하는 Hook 이 없는 경우
    * 429
    * 500

## Drive > 드라이브 Hook 형태

* 드라이브 Hook 등록 후, 드라이브에서 이벤트가 발생했을 때 등록한 URL 로 발송되는 메시지 형태
* 발송 방식

    * Method: POST
    * Header: `Content-Type: application/json`
* Hook 생성시 지정한 `messageType` 에 따라 body 형태가 다름

    * dooray - Dooray! 형식
    * slack - Slack incoming webhook 형식

### 이벤트 타입

| `webhookType` | 설명 | 비고 |
| ----------- | --- | --- |
| fileCreated | 파일 생성 |  |
| fileRenamed | 파일 이름 변경 |  |
| fileUpdated | 파일 수정 |  |
| fileMoved | 파일 이동 | 다른 드라이브로 이동하면 원본/대상 드라이브 양쪽으로 각각 1건 발송 (`moveType`) |
| fileTrashed | 파일 휴지통 이동 |  |
| fileCopied | 파일 복사 |  |
| fileRestored | 파일 복원 |  |
| fileVersionRestored | 파일 버전 복원 |  |
| fileVersionDeleted | 파일 버전 삭제 |  |
| filePermanentlyDeleted | 파일 완전 삭제 |  |
| fileLocked | 파일 잠금 |  |
| fileUnlocked | 파일 잠금 해제 |  |
| fileUserAdded | 파일 담당자 추가 |  |
| fileUserChanged | 파일 담당자 변경 |  |
| fileUserRemoved | 파일 담당자 삭제 |  |
| fileCcUserAdded | 파일 참조자 추가 |  |
| fileCcUserChanged | 파일 참조자 변경 |  |
| fileCcUserRemoved | 파일 참조자 삭제 |  |
| fileTagAdded | 파일 태그 추가 |  |
| fileTagRemoved | 파일 태그 삭제 |  |
| folderCreated | 폴더 생성 |  |
| folderRenamed | 폴더 이름 변경 |  |
| folderMoved | 폴더 이동 | 다른 드라이브로 이동하면 원본/대상 드라이브 양쪽으로 각각 1건 발송 (`moveType`) |
| folderTrashed | 폴더 휴지통 이동 |  |
| folderRestored | 폴더 복원 |  |
| folderCopied | 폴더 복사 |  |
| folderFilesAdded | 폴더에 파일 추가 |  |
| folderRestrictionEnabled | 폴더 접근 제한 설정 |  |
| folderRestrictionDisabled | 폴더 접근 제한 해제 |  |
| folderAdminAdded | 폴더 관리자 추가 |  |
| folderAdminChanged | 폴더 관리자 변경 |  |
| folderAdminRemoved | 폴더 관리자 삭제 |  |
| folderMemberAdded | 폴더 멤버 추가 |  |
| folderMemberChanged | 폴더 멤버 변경 |  |
| folderMemberRemoved | 폴더 멤버 삭제 |  |
| sharedLinkCreated | 공유 링크 생성 |  |
| sharedLinkUpdated | 공유 링크 수정 |  |
| sharedLinkDeleted | 공유 링크 삭제 |  |

### dooray 형식

#### 전체 스키마

```javascript
{
    "webhookType": "fileMoved",                                 /* 이벤트 타입 */
    "titleLink": "https://{domain}/drive/{drive-id}/{file-id}", /* 대상 파일/폴더로 이동하는 링크. 만들 수 없으면 없음 */
    "version": 2,                                               /* hook message format version */
    "tenant": {                                                 /* 드라이브가 속한 테넌트 */
        "id": "1000"                                            /* 테넌트 ID */
    },
    "project": {                                                /* 드라이브가 속한 프로젝트 */
        "id": "2000",                                           /* 프로젝트 ID */
        "code": "DRIVE"                                         /* 프로젝트 코드 */
    },
    "file": {                                                   /* 대상이 파일인 이벤트에만 있음 */
        "id": "3000",                                           /* 파일 ID */
        "name": "설계서.pdf"                                      /* 파일 이름. 제한 폴더 하위면 마스킹 */
    },
    "folder": {                                                 /* 대상이 폴더인 이벤트에만 있음 */
        "id": "4000",                                           /* 폴더 ID */
        "name": "Restricted 3"                                  /* 폴더 이름. 제한 폴더(또는 하위)면 마스킹 */
    },
    "source": {                                                 /* 이벤트 생성자 정보. 시스템 이벤트(자동 삭제 등)면 없음 */
        "type": "member",                                       /* member 고정 */
        "member": {
            "id": "10",                                         /* 멤버 ID */
            "name": "홍길동",                                     /* 멤버 이름 */
            "userCode": "hong",                                 /* 멤버 아이디 */
            "emailAddress": "hong@example.com"                  /* 멤버 이메일 주소 */
        }
    },
    "moveType": "out"                                           /* 다른 드라이브로 이동한 경우에만 있음. out | in */
}
```

* 모든 ID 는 문자열로 내려갑니다. `version` 만 숫자입니다.
* `titleLink`, `file`, `folder`, `source`, `moveType` 은 값이 없으면 **키 자체가 내려가지 않습니다.**
* 스펙에 명시되지 않은 추가 필드가 내려올 수 있으므로, 클라이언트에서는 무시해야 합니다.

#### moveType 규칙

* `fileMoved`, `folderMoved` 에서 다른 드라이브로 이동한 경우에만 포함됩니다. 같은 드라이브 안의 이동에는 없습니다.

    * `out` - 원본 드라이브의 Hook 으로 발송
    * `in` - 대상 드라이브의 Hook 으로 발송
* `out` 의 `titleLink` 는 원본 드라이브 기준 링크입니다.
* `project` 는 각 Hook 이 등록된 드라이브의 프로젝트입니다.

#### 파일 생성 (fileCreated)

```javascript
{
    "webhookType": "fileCreated",
    "titleLink": "https://example.dooray.com/drive/5000/3000",
    "version": 2,
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "DRIVE" },
    "file": { "id": "3000", "name": "설계서.pdf" },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

#### 다른 드라이브로 폴더 이동 (folderMoved, 원본 드라이브)

```javascript
{
    "webhookType": "folderMoved",
    "titleLink": "https://example.dooray.com/drive/5000/4000",
    "version": 2,
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "DRIVE" },
    "folder": { "id": "4000", "name": "회의록" },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    },
    "moveType": "out"
}
```

### slack 형식

* Hook 생성시 `messageType` 을 `slack` 으로 지정한 경우, Slack incoming webhook 형식으로 발송됩니다.

```javascript
{
    "text": "File Created",                                     /* 이벤트 타입별 메시지. 아래 표 참고 */
    "attachments": [{
        "color": "#36a64f",                                     /* 고정값 */
        "title": "DRIVE | 설계서.pdf",                             /* "{프로젝트 코드} | {파일/폴더 이름}" */
        "text": "Added file: 설계서.pdf",                          /* 이벤트 타입별로 다름. 아래 표 참고 */
        "footer": "Dooray!",                                    /* 고정값 */
        "author_name": "홍길동, hong@example.com",                /* "{이벤트 생성자 이름}, {이메일 주소}". 시스템 이벤트면 "SYSTEM" */
        "title_link": "https://example.dooray.com/drive/5000/3000"  /* dooray 형식의 titleLink 와 동일. 만들 수 없으면 null */
    }],
    "icon_url": "https://dooray.com/static_images/icon/dooray.png"
}
```

* `{이름}` 은 대상 파일/폴더의 이름이며, 제한 폴더 마스킹이 적용된 값입니다.

| `webhookType` | `text` | `attachments[0].text` |
| ----------- | ---- | ------------------- |
| fileCreated | File Created | `Added file: {이름}` |
| fileRenamed | File Renamed | `Renamed file: {이름}` |
| fileUpdated | File Updated | `Updated file: {이름}` |
| fileMoved | File Moved | `Moved file: {이름}` |
| fileTrashed | File Trashed | `Trashed file: {이름}` |
| fileCopied | File Copied | `Copied file: {이름}` |
| fileRestored | File Restored | `Restored file: {이름}` |
| fileVersionRestored | File Version Restored | `Restored file version: {이름}` |
| fileVersionDeleted | File Version Deleted | `Deleted file version: {이름}` |
| filePermanentlyDeleted | File Permanently Deleted | `Permanently deleted file: {이름}` |
| folderCreated | Folder Created | `Added folder: {이름}` |
| folderRenamed | Folder Renamed | `Renamed folder: {이름}` |
| folderMoved | Folder Moved | `Moved folder: {이름}` |
| folderTrashed | Folder Trashed | `Trashed folder: {이름}` |
| folderRestored | Folder Restored | `Restored folder: {이름}` |
| 그 외 | 이벤트별 영문 메시지 (예: `File Locked`, `Shared Link Created`, `Folder Member Added`) | `{text}: {이름}` (예: `File Locked: 설계서.pdf`) |

### 참고

* 드라이브 Hook 은 best-effort 알림입니다. 발송에 실패한 메시지는 재발송하지 않습니다.
* 해당 드라이브에 그 이벤트를 구독 중인 활성 Hook 이 없으면 발송하지 않습니다.

## Wiki > Pages

### GET /wiki/v1/wikis

* 접근 가능한 위키 목록

#### Request

* Parameters:

```
  page={}       /* 페이지번호(0 base), Default value : 0 */
  size={}       /* 페이지사이즈, Default value : 20 */
```

#### Response

```javascript
{
  "header": {
    "isSuccessful": true,
    "resultCode": 0,
    "resultMessage": "Success"
  },
  "result": [
      {
        "id": "100",
        "project": {
            "id": "10"
        },
        "name": "Dooray-공지사항",
        "type": "public",
        "scope": "public",
        "home": {
          "pageId": "1001"
        }
      }
    ],
    "totalCount": 1
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /wiki/v1/pages/{page-id}

조회 가능한 위키 페이지{page-id} 상세 조회

#### Request

* path: {page-id} - 위키 페이지 id

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultMessage": "",
        "resultCode": 0
    },
    "result": {
        "id": "100",
        "wikiId": "1",
        "version": "2",
        "parentPageId": "10",
        "subject": "공지사항",
        "body": {
            "mimeType": "text/x-markdown",          /* text/x-markdown */
            "content": "위키 본문 내용"
        },
        "root": true,
        "createdAt": "2023-04-21T15:47:14+09:00",
        "updatedAt": "2023-09-14T12:26:19+09:00",
        "creator": {
            "type": "member",
            "member": {
                "organizationMemberId": "3521165460461543659"
            }
        },
        "referrers": [                           /* 참조자 */
            {
                "type": "member",
                "member": {
                    "organizationMemberId": ""
                }
            }
        ],
        "files": [{
            "id": "3751642702429982329",
            "name": "test.xlsx",
            "size": 5167119,
            "attachFileId": "3751642694059202495"
        }],
        "images": [{  // 인라인 이미지 파일 목록
            "id": "4071828729722696495",
            "name": "Inline-image-2025-06-02 15.03.20.400.png",
            "size": 52911,
            "attachFileId": "3627153387907672202"
        }]
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### POST /wiki/v1/wikis/{wiki-id}/pages

* 위키 페이지 생성

#### Request

* Header

```
    Content-Type: application/json
```

* Body

```javascript
{
    "parentPageId": "{parentPageId}",       /* wiki 부모 페이지를 지정 */
    "subject": "두레이 사용법",
    "body": {
        "mimeType": "text/x-markdown",      /* text/x-markdown */
        "content": "위키 본문 내용"
    },
    "attachFileIds": [ "{attachFileId}" ],
    "referrers": [                           /* 참조자 설정 */
        {
            "type": "member",
            "member": {
                "organizationMemberId": ""
            }
        }
    ]
}
```

* 본문은 markdown 형식으로 처리됩니다.
* referrers 필드는 위키의 참조자를 설정합니다.

    * type 필드는 member 고정값 입니다.

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": "Success"
    },
    "result": {
        "id": "100",
        "wikiId": "1",
        "parentPageId": "10",
        "version": 2
    }
}
```

* HTTP 응답 코드

    * 200
    * 201
    * 401
    * 403
    * 404
    * 409
    * 415
    * 500

### GET /wiki/v1/wikis/{wiki-id}/pages

* 위키 페이지들 한 depth(sibling) 페이지들 조회

#### Request

* Parameters

```
  parentPageId={}               /* 상위 페이지 아이디(null 이면 최상위 페이지들 조회) */
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": "Success"
    },
    "result": [{
        "id": "100",
        "wikiId": "1",
        "version": "2",
        "parentPageId": "10",
        "subject": "공지사항",
        "root": true,
        "creator": {
            "type": "member",
            "member": {
                "organizationMemberId": "2139624229289676300"
            }
        }
    }]
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### GET /wiki/v1/wikis/{wiki-id}/pages/{page-id}

* 위키 페이지 1개를 응답

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": "Success"
    },
    "result": {
        "id": "100",
        "wikiId": "1",
        "version": "2",
        "parentPageId": "10",
        "subject": "공지사항",
        "body": {
            "mimeType": "text/x-markdown",          /* text/x-markdown */
            "content": "위키 본문 내용"
        },
        "root": true,
        "createdAt": "2019-08-08T16:58:27+09:00",
        "creator": {
            "type": "member",
            "member": {
                "organizationMemberId": "2139624229289676300",
            }
        },
        "updatedAt": "2019-08-08T16:58:27+09:00",
        "referrers": [                           /* 참조자 */
            {
                "type": "member",
                "member": {
                    "organizationMemberId": ""
                }
            }
        ],
        "files": [{  // 첨부 파일 목록
            "id": "4071828729722696495",
            "name": "test.xlsx",
            "size": 52911
        }],
        "images": [{  // 인라인 이미지 파일 목록
            "id": "4071828729722696495",
            "name": "Inline-image-2025-06-02 15.03.20.400.png",
            "size": 52911
        }]
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 409
    * 500

### PUT /wiki/v1/wikis/{wiki-id}/pages/{page-id}

* 위키 페이지 1건 제목+본문 수정

#### Request

* Body

```javascript
{
    "subject": "두레이 사용법",
    "body": {
        "mimeType": "text/x-markdown",          /* text/x-markdown */
        "content": "위키 본문 내용 블라블라..."
    },
    "referrers": [                           /* 참조자 설정 */
        {
            "type": "member",
            "member": {
                "organizationMemberId": ""
            }
        }
    ]
}
```

* referrers 필드는 위키의 참조자를 설정합니다.

    * type 필드는 member 고정값 입니다.
    * 기존의 참조자는 모두 지워지고 입력된 참조자로 덮어씁니다.
    * 필드값이 null이면, 기존의 참조자는 모두 지워집니다.
* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 409
    * 500

### PUT /wiki/v1/wikis/{wiki-id}/pages/{page-id}/title

* 위키 페이지 1건 제목 수정

#### Request

* Body

```javascript
{
    "subject": "두레이 사용법"
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": "Success"
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 409 제목이 겹치는 경우
    * 500

### PUT /wiki/v1/wikis/{wiki-id}/pages/{page-id}/content

* 위키 페이지 1건 내용 수정

#### Request

* Body

```javascript
{
    "body": {
        "mimeType": "text/x-markdown",          /* text/x-markdown */
        "content": "위키 본문 내용"
    }
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": "Success"
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### PUT /wiki/v1/wikis/{wiki-id}/pages/{page-id}/referrers

* page-id에 해당하는 wiki의 참조자를 업데이트 합니다.

#### Request

* Body

```javascript
{
  "referrers": [
    {
      "type": "member",
      "member": {
        "organizationMemberId": "3021133863024909194"
      }
    }
  ]
}
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": "Success"
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### POST /wiki/v1/wikis/{wiki-id}/pages/{page-id}/move

* 위키 페이지의 순서를 변경하거나, 다른 위키 또는 다른 부모 페이지의 하위로 이동합니다.
* 하위 페이지까지 함께 이동할지 여부를 선택할 수 있습니다.

#### Request

* Path

    * {wiki-id} - 이동시킬 페이지가 속한 위키 id
    * {page-id} - 이동시킬 위키 페이지 id
* Body

```javascript
{
    "targetWikiId": "",       /* 이동 대상 위키 id (옵션)*/
    "targetParentPageId": "", /* 이동 대상 부모 페이지 id (필수) */
    "withChildren": true,                        /* 하위 페이지까지 함께 이동 여부 (default: true) */
    "beforePageId": ""        /* 이 페이지 바로 뒤에 위치시킴 (옵션) */
}
```

필드 설명

* beforePageId - 정렬 기준 이전 페이지 아이디. null이면 정렬 변경 없음. 0이면 맨 앞으로 이동

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": "Success"
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### DELETE /wiki/v1/wikis/{wiki-id}/pages/{page-id}

* 위키 페이지 1건을 삭제합니다.

#### Request

* Path

    * {wiki-id} - 삭제할 페이지가 속한 위키 id
    * {page-id} - 삭제할 위키 페이지 id

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": "Success"
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

## Wiki > Pages > Comments

### POST /wiki/v1/wikis/{wiki-id}/pages/{page-id}/comments

`{pageId}` 에 해당하는 위키 페이지에 댓글을 추가합니다.
content 형식은 `text/x-markdown`(마크다운) 형식만 제공합니다.

* 본문에 멤버를 멘션하는 표기와 그 부작용은 아래 `멘션 표기` 절을 참고하세요.

#### Request

* Body

```javascript
{
    "body": {
        "content": "댓글 내용 작성"
    }
}
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": {
        "id": "3972742540415907781" // 생성한 위키 댓글의 두레이 ID
    }
}
```

* HTTP 응답 코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /wiki/v1/wikis/{wiki-id}/pages/{page-id}/comments

댓글 목록을 조회합니다.

* 최신순으로 응답합니다. 0 page에 첫번째 원소가 가장 최신의 댓글

#### Request

* parameter

```
size={}             /* 기본값: 20, 최대값: 100*/
page={}             /* 기본값: 0 */
```

* Body

없음

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": [ // 배열
        {
            "id": "3950295078642684620", // 위키 댓글 두레이 ID
            "page": {
                "id": "3521165468947041024" // 위키 페이지 두레이 ID
            },
            "createdAt": "2024-12-03T17:51:10+09:00", // 위키 댓글 생성일자 ISO8601 형식
            "modifiedAt": "2024-12-03T17:51:10+09:00", // 위키 댓글 생성일자 ISO8601 형식
            "creator": {
                "type": "member", // member 고정
                "member": { 
                    "organizationMemberId": "3521165460461543659", // 댓글 생성자의 두레이 ID
                    "name": "두레이" // 댓글 생성자 이름
                }
            },
            "body": {
                "mimeType": "text/x-markdown", // 고정 댓글 본문 형식 text/x-markdown
                "content": "hello" // 댓글 본문
            }
        }
        //, ...
    ],
    "totalCount": 27 // 댓글 총 개수
}
```

* HTTP 응답 코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /wiki/v1/wikis/{wiki-id}/pages/{page-id}/comments/{comment-id}

#### Request

* Body

없음

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": { // 오브젝트
        "id": "3950295078642684620", // 위키 댓글 두레이 ID
        "page": {
            "id": "3521165468947041024" // 위키 페이지 두레이 ID
        },
        "createdAt": "2024-12-03T17:51:10+09:00", // 위키 댓글 생성일자 ISO8601 형식
        "modifiedAt": "2024-12-03T17:51:10+09:00", // 위키 댓글 생성일자 ISO8601 형식
        "creator": {
            "type": "member", // member 고정
            "member": { 
                "organizationMemberId": "3521165460461543659", // 댓글 생성자의 두레이 ID
                "name": "두레이" // 댓글 생성자 이름
            }
        },
        "body": {
            "mimeType": "text/x-markdown", // 고정 댓글 본문 형식 text/x-markdown
            "content": "hello" // 댓글 본문
        }
    }
}
```

* HTTP 응답 코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### PUT /wiki/v1/wikis/{wiki-id}/pages/{page-id}/comments/{comment-id}

`commentId` 에 해당하는 댓글 내용 변경

* 본문에 멤버를 멘션하는 표기와 그 부작용은 아래 `멘션 표기` 절을 참고하세요. 수정 시에도 등록과 동일하게 멘션 대상이 페이지 참조자로 추가됩니다.

#### Request

* Body

```javascript
{
    "body": {
        "content": "댓글 내용 작성"
    }
}
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### DELETE /wiki/v1/wikis/{wiki-id}/pages/{page-id}/comments/{comment-id}

`commentId`에 해당하는 댓글 삭제

#### Request

* Body

없음

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### POST /wiki/v1/pages/comments/fetch

여러 위키 페이지의 댓글을 한 번에 조회합니다.

* 기준 시각(`createdAt`) 이후에 달린 댓글만 조회할 수 있습니다.
* 페이지별로 묶지 않은 하나의 목록으로 응답합니다.
* 페이지 댓글만 응답합니다.

#### Request

* parameter

```
size={}             /* 기본값: 100, 최대값: 100. 100 을 넘으면 100 으로 조정 */
page={}             /* 기본값: 0 */
```

* Body

```javascript
{
    "pageIds": ["4160398149589957545", "4160398149589957546"], // 필수. 위키 페이지 ID 목록. 1~100개. 중복은 제거
    "createdAt": "2026-10-20T09:00:00+09:00~", // 필수. 작성 시각 범위
    "order": "-createdAt" // createdAt: 오래된순, -createdAt: 최신순 (기본값)
}
```

* `createdAt` 형식

    * `2026-10-20T09:00:00+09:00~` : 이 시각 이후
    * `2026-10-20T09:00:00+09:00~2026-10-20T18:00:00+09:00` : 구간
    * `today` / `thisweek` / `prev-{N}d` : 예약어 (요청자 시간대 기준)
    * 시작 시각은 필수입니다. `~2026-10-20T18:00:00+09:00` 처럼 시작 시각이 없으면 오류입니다.
    * 시작·끝 시각과 같은 시각에 달린 댓글은 포함하지 않습니다.
* 읽을 수 없는 페이지는 오류 없이 결과에서 제외합니다.

    * 권한이 없거나 존재하지 않는 페이지, 삭제된 페이지, 비활성·삭제된 위키의 페이지가 해당합니다.
    * 읽기 권한 기준은 페이지 단건 조회와 같습니다.

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": [ // 배열
        {
            "id": "4447390000000000001", // 위키 댓글 두레이 ID
            "page": {
                "id": "4160398149589957545", // 댓글이 달린 위키 페이지 두레이 ID
                "wiki": {
                    "id": "3787724725101234567", // 페이지가 속한 위키 두레이 ID
                    "projectId": "3787724725029315943" // 위키의 프로젝트 두레이 ID
                }
            },
            "creator": {
                "type": "member", // member 고정
                "member": {
                    "organizationMemberId": "4178148724132429664" // 댓글 생성자의 두레이 ID
                }
            },
            "createdAt": "2026-10-20T10:12:00+09:00", // 위키 댓글 생성일자 ISO8601 형식
            "modifiedAt": "2026-10-20T10:12:00+09:00", // 위키 댓글 수정일자 ISO8601 형식
            "body": {
                "mimeType": "text/x-markdown", // 고정 댓글 본문 형식 text/x-markdown
                "content": "확인했습니다." // 댓글 본문
            },
            "files": [ // 일반 첨부파일. 없으면 빈 배열
                {
                    "id": "4447390000000000101",
                    "name": "보고서.pdf",
                    "mimeType": "application/pdf",
                    "size": 1024,
                    "createdAt": "2026-10-20T10:11:00+09:00",
                    "creator": {
                        "type": "member",
                        "member": {
                            "organizationMemberId": "4178148724132429664"
                        }
                    }
                }
            ]
        }
        //, ...
    ],
    "totalCount": 1 // 조건에 맞는 전체 댓글 수
}
```

* `createdAt`, `modifiedAt` 은 요청자 시간대 오프셋으로 응답합니다.
* `(page + 1) * size < totalCount` 이면 다음 페이지가 있습니다.
* 최신순으로 페이지를 넘기는 사이 새 댓글이 달리면 같은 댓글이 다음 페이지에 다시 나올 수 있습니다. `id` 로 중복을 제거하세요.
* HTTP 응답 코드

    * 200
    * 400

        * `pageIds` 누락·빈 배열·100개 초과, `createdAt` 누락·형식 오류, `order` 값 오류 (resultCode: -16400001)
    * 401
    * 403
    * 500

### 멘션 표기

* 댓글 본문에서 멤버를 멘션하는 표기와 그 부작용
* 멘션 토큰 자체는 업무 댓글과 같습니다. 표기와 이스케이프 규칙은 `Project > Projects > Posts > Logs` 의 `댓글 멘션 표기` 절을 참고하세요.
* 아래 네 가지가 업무 댓글과 다릅니다.

#### HTML 입력은 지원하지 않습니다

* 요청 본문에 `mimeType` 을 지정할 수 없으며, 본문은 항상 마크다운(`text/x-markdown`)으로 처리됩니다.
* `"mimeType": "text/html"` 을 보내도 오류가 아니라 무시됩니다.

#### 그룹 멘션은 효력이 없습니다

* 위키 댓글은 멤버 멘션만 사용합니다.
* 그룹을 멘션해도 참조자 추가도, 알림도 발생하지 않습니다.

#### 멘션은 페이지 참조자를 추가합니다

* 멤버를 멘션하면 대상이 위키 페이지의 참조자로 자동 추가됩니다.
* 해당 위키의 멤버가 아니던 대상은 `PAGE_USER` 역할의 위키 멤버로 신규 생성됩니다.
* 정보차단벽으로 차단된 멤버를 멘션하면 댓글이 저장되기 전에 검사가 실패하여 댓글 등록 자체가 실패합니다.

#### `->` / `->>` 커맨드는 효력이 없습니다

* 위키에는 담당자 개념이 없어 커맨드를 해석하지 않습니다. `->`, `->>` 문자열은 본문에 그대로 남고, 대상은 일반 멘션과 동일하게 처리됩니다.

#### 알림

* 알림 후보는 기존 페이지 참조자, 멘션된 멤버, 페이지 최초 생성자입니다.
* 각자의 개인 알림 설정에 따라 걸러지며, 댓글 작성자 본인은 제외됩니다.

#### 조회 시 동작

* 조회 응답의 `body.content` 가 재렌더링되어 반환되는 동작은 업무 댓글과 같습니다.

## Wiki > Pages > SharedLinks

### GET /wiki/v1/wikis/{wiki-id}/pages/{page-id}/shared-links

위키 페이지의 공유 링크 목록을 조회합니다.

#### Request

* parameter

```
    size={}             /* 기본값: 20, 최대값: 200 */
    page={}             /* 기본값: 0 */
    valid=true/false    /* 기본값: true */
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": [
        {
            "id": "4137990094391229247",
            "sharedLink": "https://...dooray.com/share/pages/Bs2yH2dMQFCDieisu3A8Ag",
            "scope": "member", /* member | memberAndGuest |  memberAndGuestAndExternal */
            "includeDescendants": true // true - 하위 페이지 포함 공유, false - 본 페이지만 공유
        }
    ],
    "totalCount": 1
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

## Wiki > Attach Files

### GET /wiki/v1/wikis/{wiki-id}/attachFiles/{attach-file-id}

* {attach-file-id} 에 해당하는 파일 다운로드
* 파일 관련 API는 다른 API와 동작과정이 다릅니다. 아래 가이드를 참고하시기 바랍니다.

    * [참고 가이드](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/3817617091196252578)

        `{attach-file-id}` 는 [페이지 상세 조회 API](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/2939987647631384419#GET-%2Fwiki%2Fv1%2Fwikis%2F%7Bwiki-id%7D%2Fpages%2F%7BpageId%7D)(GET /wiki/v1/wikis/{wiki-id}/pages/{page-id})의 응답 중 `$.result.files[].attachFileId` 혹은 `$.result.images[].attachFileId` 에 해당하는 값을 넣어 요청할 수 있습니다.

#### Request

* Body

없음

#### Response

* 파일 다운로드
* HTTP 상태 코드

    * 200
    * 307
    * 401
    * 403
    * 404 wiki-id, attach-file-id 가 존재하지 않는 경우
    * 500

## Wiki > Pages > Files

### POST /wiki/v1/wikis/{wiki-id}/pages/{page-id}/files

* 이미 생성되어 있는 페이지에 연결되는 파일 1개 올림
* 파일 관련 API는 다른 API와 동작과정이 다릅니다. 아래 가이드를 참고하시기 바랍니다.

    * [참고 가이드](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/3817617091196252578)

#### Request

* header

    * Content-Type: multipart/form-data
* body

```
    type=general            /* form-data 내에 포함되어야 함. general | inline_image */
    file                    /* file content */
```

* form-data 필드 순서가 중요합니다. 반드시 `type` 필드를 먼저 보내고, 그 다음에 `file` 필드를 보내야 정상 동작합니다.
* `type` 종류

    * `general` - 일반 첨부 파일
    * `inline_image` - 위키 페이지 본문에 삽입할 인라인 이미지

        * 업로드 후 응답의 `$.result.name` 과 `$.result.attachFileId` 를 사용하여 위키 페이지 본문 내에 다음과 같이 이미지를 삽입할 수 있습니다.

        ```
        ![{$.result.name}](/wikis/{wiki-id}/files/{$.result.attachFileId})
        
        e.g.) ![image.png](/share/tree/9wWo-xwiR66BO5LGshgVTg/pages/2939987647631384419/attach-files/4332191948198981118)
        ```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "2541304532468051951",
        "attachFileId": "2541304532468051951",
        "name": "jwt-handbook-v0_14_1.pdf",
        "mimeType": "application/pdf",
        "type": "general",
        "size": 1728914,
        "createdAt": "2019-08-08T16:58:27+09:00"
    }
}
```

* HTTP 응답 코드

    * 201
    * 307
    * 400
    * 401
    * 403
    * 404
    * 500

### GET /wiki/v1/wikis/{wiki-id}/pages/{page-id}/files/{file-id}

* 페이지에 첨부되어 있는 파일 다운로드
* 파일 관련 API는 다른 API와 동작과정이 다릅니다. 아래 가이드를 참고하시기 바랍니다.

    * [참고 가이드](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/3817617091196252578)

`{file-id}` 는 [페이지 상세 조회 API](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/2939987647631384419#GET-%2Fwiki%2Fv1%2Fwikis%2F%7Bwiki-id%7D%2Fpages%2F%7BpageId%7D)(GET /wiki/v1/wikis/{wiki-id}/pages/{page-id})의 응답 중 `$.result.files[].id` 혹은 `$.result.images[].id` 에 해당하는 값을 넣어 요청할 수 있습니다.

#### Request

* Body

없음

#### Response

* 파일 다운로드
* HTTP 상태 코드

    * 200
    * 307
    * 401
    * 403
    * 404 wiki-id, file-id 가 존재하지 않는 경우
    * 500

### DELETE /wiki/v1/wikis/{wiki-id}/pages/{page-id}/files/{file-id}

* 페이지에 첨부되어 있는 파일 삭제

`{file-id}` 는 [페이지 상세 조회 API](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/2939987647631384419#GET-%2Fwiki%2Fv1%2Fwikis%2F%7Bwiki-id%7D%2Fpages%2F%7BpageId%7D)(GET /wiki/v1/wikis/{wiki-id}/pages/{page-id})의 응답 중 `$.result.files[].id` 혹은 `$.result.images[].id` 에 해당하는 값을 넣어 요청할 수 있습니다.

#### Request

* Body

없음

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 400
    * 401
    * 403
    * 404 wiki-id, file-id 가 존재하지 않는 경우
    * 500

## Wiki > Files

### POST /wiki/v1/wikis/{wiki-id}/files

* 파일 1개 올림
* 파일 관련 API는 다른 API와 동작과정이 다릅니다. 아래 가이드를 참고하시기 바랍니다.

    * [참고 가이드](https://helpdesk.dooray.com/share/pages/9wWo-xwiR66BO5LGshgVTg/3817617091196252578)

#### Request

* header

    * Content-Type: multipart/form-data
* body

```
    type=general            /* form-data 내에 포함되어야 함 */
    file                    /* file content */
```

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "2541304532468051951",
        "attachFileId": "2541304532468051951",
        "name": "jwt-handbook-v0_14_1.pdf",
        "mimeType": "application/pdf",
        "type": "general",
        "size": 1728914,
        "createdAt": "2019-08-08T16:58:27+09:00"
    }
}
```

* HTTP 응답 코드

    * 201
    * 307
    * 400
    * 401
    * 403
    * 404
    * 500

## Wiki > Webhooks

* 위키 Hook 에 관련한 API
* 위키 프로젝트에서 발생한 이벤트를 지정한 URL 로 전송합니다.
* 모든 API 는 위키 관리자 권한이 필요합니다. (조회 포함)

### POST /project/v1/projects/{project-id}/wiki-hooks

* 위키 Hook 생성
* `project-id` 는 위키가 속한 프로젝트의 id 입니다.

#### Request

* Body

```javascript
{
    "url": "",                                          /* 필수. 이벤트를 수신할 URL. https 만 허용 */
    "eventTypes": [ "pageCreated", "pageUpdated" ],     /* 필수. 수신할 이벤트 목록 */
    "messageType": "dooray",                            /* 필수. dooray | slack */
    "enabled": true                                     /* Optional. 미지정시 false (Hook 이 비활성 상태로 생성됨) */
}
```

* `eventTypes` 에 사용할 수 있는 이벤트

    * pageCreated - 페이지 생성
    * pageUpdated - 페이지 수정 (발행된 페이지만)
    * pageDeleted - 페이지 삭제
    * pageMoved - 페이지 이동
    * pageReferrerUpdated - 페이지 참조자 변경
    * pageFileCreated - 페이지 파일 추가 (파일 1개당 1건)
    * pageFileDeleted - 페이지 파일 삭제 (파일 1개당 1건)
    * pageCommentCreated - 페이지 댓글 생성
    * pageCommentUpdated - 페이지 댓글 수정
    * pageCommentDeleted - 페이지 댓글 삭제
* `eventTypes` 에는 필요한 이벤트를 등록

    * 1개 url 이 여러 이벤트를 모두 받는 것이 가능.
    * 목록에 없는 값을 보내면 400 으로 응답합니다.
* `url` 은 scheme 이 `https` 이고 host 가 있는 형식만 허용합니다.
* `messageType` 은 Hook 으로 전송되는 메시지의 포맷

    * dooray - Dooray! 형식
    * slack - Slack incoming webhook 형식
    * 형식별 상세한 메시지 형태는 [Wiki > 위키 Hook 형태](#wiki--위키-hook-형태) 참고

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400 url 이 없거나 https 형식이 아닌 경우, 지원하지 않는 eventTypes/messageType 을 보낸 경우, project-id 가 숫자가 아닌 경우
    * 401
    * 403 위키 관리자가 아니거나, 사용할 수 없는 상태의 위키인 경우
    * 404 project-id 에 해당하는 위키가 없는 경우
    * 409 저장 중 충돌이 발생한 경우
    * 429
    * 500

### GET /project/v1/projects/{project-id}/wiki-hooks

* 위키 Hook 목록 조회

#### Request

* Query

    * enabled: Optional. true \| false. 미지정시 전체
    * page: Optional. 기본값 0
    * size: Optional. 기본값 50

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": [
        {
            "id": "",                                   /* 위키 Hook id */
            "url": "",
            "eventTypes": [ "pageCreated" ],
            "messageType": "dooray",                    /* dooray | slack */
            "enabled": true,
            "createOrganizationMemberId": "",           /* 생성한 멤버 id */
            "createdAt": "2026-10-28T12:00:00+09:00",   /* ISO8601 */
            "updateOrganizationMemberId": "",           /* 마지막으로 수정한 멤버 id. 수정 이력이 없으면 null */
            "updatedAt": "2026-10-28T12:00:00+09:00"    /* ISO8601. 수정 이력이 없으면 null */
        }
    ],
    "totalCount": 1
}
```

* HTTP 응답코드

    * 200
    * 400 project-id 가 숫자가 아닌 경우
    * 401
    * 403 위키 관리자가 아니거나, 사용할 수 없는 상태의 위키인 경우
    * 404 project-id 에 해당하는 위키가 없는 경우
    * 429
    * 500

### GET /project/v1/projects/{project-id}/wiki-hooks/{wiki-hook-id}

* 위키 Hook 단건 조회

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",                                       /* 위키 Hook id */
        "url": "",
        "eventTypes": [ "pageCreated" ],
        "messageType": "dooray",                        /* dooray | slack */
        "enabled": true,
        "createOrganizationMemberId": "",               /* 생성한 멤버 id */
        "createdAt": "2026-10-28T12:00:00+09:00",       /* ISO8601 */
        "updateOrganizationMemberId": "",               /* 마지막으로 수정한 멤버 id. 수정 이력이 없으면 null */
        "updatedAt": "2026-10-28T12:00:00+09:00"        /* ISO8601. 수정 이력이 없으면 null */
    }
}
```

* HTTP 응답코드

    * 200
    * 400 project-id 또는 wiki-hook-id 가 숫자가 아닌 경우
    * 401
    * 403 위키 관리자가 아니거나, 사용할 수 없는 상태의 위키인 경우
    * 404 project-id 에 해당하는 위키가 없거나, wiki-hook-id 에 해당하는 위키 Hook 이 없는 경우 (resultCode -16404002)
    * 429
    * 500

### PUT /project/v1/projects/{project-id}/wiki-hooks/{wiki-hook-id}

* 위키 Hook 수정
* **전체 교체**입니다. 바꾸지 않는 값도 포함해 모든 필드를 보내야 합니다.

    * `enabled` 를 생략하면 false 로 바뀝니다.

#### Request

* Body

```javascript
{
    "url": "",                                          /* 필수. https 만 허용 */
    "eventTypes": [ "pageCreated", "pageUpdated" ],     /* 필수. 검증하지 않으므로 빈 배열이나 미지정시 오류 없이 모든 이벤트 구독이 해제됨 */
    "messageType": "dooray",                            /* 필수. dooray | slack. 검증하지 않으므로 미지정시 500 */
    "enabled": true                                     /* 미지정시 false */
}
```

* 각 필드의 의미와 허용 값은 POST 와 같습니다.
* `eventTypes` 와 `messageType` 은 값이 비어 있는지 검증하지 않습니다. 반드시 보내야 하며, 기존 값을 유지하려면 조회한 값을 그대로 보내야 합니다.

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": ""
    }
}
```

* HTTP 응답코드

    * 200
    * 400 project-id 또는 wiki-hook-id 가 숫자가 아닌 경우, url 이 없거나 https 형식이 아닌 경우, 지원하지 않는 eventTypes/messageType 을 보낸 경우
    * 401
    * 403 위키 관리자가 아니거나, 사용할 수 없는 상태의 위키인 경우
    * 404 project-id 에 해당하는 위키가 없거나, wiki-hook-id 에 해당하는 위키 Hook 이 없는 경우 (resultCode -16404002)
    * 409 저장 중 충돌이 발생한 경우
    * 429
    * 500 messageType 을 보내지 않은 경우

### DELETE /project/v1/projects/{project-id}/wiki-hooks/{wiki-hook-id}

* 위키 Hook 삭제
* Hook 의 발송 로그도 함께 삭제됩니다.

#### Response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

* HTTP 응답코드

    * 200
    * 400 project-id 또는 wiki-hook-id 가 숫자가 아닌 경우
    * 401
    * 403 위키 관리자가 아니거나, 사용할 수 없는 상태의 위키인 경우
    * 404 project-id 에 해당하는 위키가 없거나, wiki-hook-id 에 해당하는 위키 Hook 이 없는 경우 (resultCode -16404002)
    * 429
    * 500

## Wiki > 위키 Hook 형태

* 위키 Hook 등록 후, 위키 페이지에서 이벤트가 발생했을 때 등록한 URL 로 발송되는 메시지 형태
* 발송 방식

    * Method: POST
    * Header: `Content-Type: application/json`
* Hook 생성시 지정한 `messageType` 에 따라 body 형태가 다름

    * dooray - Dooray! 형식
    * slack - Slack incoming webhook 형식

### 이벤트 타입

| `webhookType` | 설명 | 비고 |
| ----------- | --- | --- |
| pageCreated | 페이지 생성 |  |
| pageUpdated | 페이지 수정 | 발행(publish) 된 페이지만 발송 |
| pageDeleted | 페이지 삭제 |  |
| pageMoved | 페이지 이동 | 다른 위키로 이동한 경우 목적지/원본 위키 양쪽으로 각각 1건 발송 |
| pageReferrerUpdated | 페이지 참조자 변경 |  |
| pageFileCreated | 페이지 파일 추가 | 파일 1개당 1건 발송 |
| pageFileDeleted | 페이지 파일 삭제 | 파일 1개당 1건 발송. 완전 삭제는 발송하지 않음 |
| pageCommentCreated | 페이지 댓글 생성 |  |
| pageCommentUpdated | 페이지 댓글 수정 |  |
| pageCommentDeleted | 페이지 댓글 삭제 |  |

### dooray 형식

#### 전체 스키마

```javascript
{
    "webhookType": "pageCommentCreated",                        /* 이벤트 타입 */
    "version": 2,                                               /* hook message format version */
    "titleLink": "https://{domain}/project/pages/123#comment-456",  /* 이벤트가 발생한 위치의 링크 */
    "tenant": {                                                 /* 페이지가 속한 테넌트 */
        "id": "1000"                                            /* 테넌트 ID */
    },
    "project": {                                                /* 위키가 속한 프로젝트 */
        "id": "2000",                                           /* 프로젝트 ID */
        "code": "WIKI"                                          /* 프로젝트 코드 */
    },
    "page": {                                                   /* 모든 이벤트에 항상 포함 */
        "id": "123",                                            /* 페이지 ID */
        "title": "페이지 제목",                                   /* 페이지 제목 */
        "version": 7,                                           /* 페이지 버전. 숫자 */
        "createdAt": "2026-09-03T10:00:00+09:00",               /* 페이지 생성 날짜시간 ISO8601 포맷 */
        "updatedAt": "2026-09-03T11:00:00+09:00",               /* 페이지 수정 날짜시간. 수정된 적이 없으면 없음 */
        "deletedAt": "2026-09-03T12:00:00+09:00"                /* 페이지 삭제 날짜시간. pageDeleted 에만 있음 */
    },
    "comment": {                                                /* 댓글 이벤트에만 있음 */
        "id": "456",                                            /* 댓글 ID */
        "mimeType": "text/x-markdown",                          /* 댓글 본문의 content type. text/html, text/x-markdown */
        "content": "댓글 본문",                                   /* 댓글 본문 */
        "createdAt": "2026-09-03T10:00:00+09:00",               /* 댓글 생성 날짜시간 */
        "updatedAt": "2026-09-03T10:30:00+09:00",               /* 댓글 수정 날짜시간. 수정된 적이 없으면 없음 */
        "deletedAt": "2026-09-03T11:00:00+09:00"                /* 댓글 삭제 날짜시간. pageCommentDeleted 에만 있음 */
    },
    "file": {                                                   /* 파일 이벤트에만 있음 */
        "id": "789",                                            /* 파일 ID */
        "name": "설계서.pdf",                                     /* 파일 이름 */
        "mimeType": "application/pdf",                          /* 파일의 content type */
        "fileType": "attach",                                   /* 파일 종류 */
        "size": 102400,                                         /* 파일 크기(bytes). 숫자 */
        "createdAt": "2026-09-03T10:00:00+09:00",               /* 파일 추가 날짜시간 */
        "deletedAt": "2026-09-03T11:00:00+09:00"                /* 파일 삭제 날짜시간. pageFileDeleted 에만 있음 */
    },
    "referrers": {                                              /* pageReferrerUpdated 에만 있음 */
        "added": [{                                             /* 추가된 참조자 목록 */
            "id": "10",                                         /* 멤버 ID */
            "name": "홍길동",                                     /* 멤버 이름 */
            "userCode": "hong",                                 /* 멤버 아이디 */
            "emailAddress": "hong@example.com"                  /* 멤버 이메일 주소 */
        }],
        "removed": []                                           /* 제거된 참조자 목록 */
    },
    "source": {                                                 /* 이벤트 생성자 정보 */
        "type": "member",                                       /* member 고정 */
        "member": {
            "id": "10",                                         /* 멤버 ID */
            "name": "홍길동",                                     /* 멤버 이름 */
            "userCode": "hong",                                 /* 멤버 아이디 */
            "emailAddress": "hong@example.com"                  /* 멤버 이메일 주소 */
        }
    }
}
```

* 모든 ID 는 문자열로 내려갑니다. `page.version`, `file.size` 만 숫자입니다.
* 날짜시간은 ISO8601 포맷이며 offset(`+09:00`) 을 포함합니다. 초 단위까지 유효합니다.
* `comment`, `file`, `referrers`, `source` 와 각 블록의 `updatedAt`, `deletedAt` 은 값이 없으면 **키 자체가 내려가지 않습니다.**

    * `updatedAt` 이 없으면 "생성 후 수정된 적 없음" 을 의미합니다.
* 스펙에 명시되지 않은 추가 필드가 내려올 수 있으므로, 클라이언트에서는 무시해야 합니다.

#### 이벤트별 포함 블록

| `webhookType` | page | comment | file | referrers |
| ----------- | ---- | ------- | ---- | --------- |
| pageCreated | O |  |  |  |
| pageUpdated | O |  |  |  |
| pageDeleted | O |  |  |  |
| pageMoved | O |  |  |  |
| pageReferrerUpdated | O |  |  | O |
| pageFileCreated | O |  | O |  |
| pageFileDeleted | O |  | O |  |
| pageCommentCreated | O | O |  |  |
| pageCommentUpdated | O | O |  |  |
| pageCommentDeleted | O | O |  |  |

#### titleLink 규칙

| `webhookType` | titleLink |
| ----------- | --------- |
| pageDeleted | `https://{domain}/wiki/{project-id}` (위키 홈) |
| pageCommentCreated, pageCommentUpdated | `https://{domain}/project/pages/{page-id}#comment-{comment-id}` |
| 그 외 | `https://{domain}/project/pages/{page-id}` |

#### 페이지 생성 (pageCreated)

```javascript
{
    "webhookType": "pageCreated",
    "version": 2,
    "titleLink": "https://example.dooray.com/project/pages/123",
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "WIKI" },
    "page": {
        "id": "123",
        "title": "페이지 제목",
        "version": 1,
        "createdAt": "2026-09-03T10:00:00+09:00"    /* 생성 직후이므로 updatedAt 없음 */
    },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

#### 페이지 수정 (pageUpdated)

```javascript
{
    "webhookType": "pageUpdated",
    "version": 2,
    "titleLink": "https://example.dooray.com/project/pages/123",
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "WIKI" },
    "page": {
        "id": "123",
        "title": "페이지 제목",
        "version": 7,                               /* 수정될 때마다 증가 */
        "createdAt": "2026-09-03T10:00:00+09:00",
        "updatedAt": "2026-09-03T11:00:00+09:00"
    },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

#### 페이지 삭제 (pageDeleted)

```javascript
{
    "webhookType": "pageDeleted",
    "version": 2,
    "titleLink": "https://example.dooray.com/wiki/2000",     /* 삭제된 페이지 대신 위키 홈 링크 */
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "WIKI" },
    "page": {
        "id": "123",
        "title": "페이지 제목",
        "version": 7,
        "createdAt": "2026-09-03T10:00:00+09:00",
        "updatedAt": "2026-09-03T11:00:00+09:00",
        "deletedAt": "2026-09-03T12:00:00+09:00"
    },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

#### 페이지 이동 (pageMoved)

```javascript
{
    "webhookType": "pageMoved",
    "version": 2,
    "titleLink": "https://example.dooray.com/project/pages/123",
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "WIKI" },
    "page": {
        "id": "123",
        "title": "페이지 제목",
        "version": 7,
        "createdAt": "2026-09-03T10:00:00+09:00",
        "updatedAt": "2026-09-03T11:00:00+09:00"
    },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

* 다른 위키로 이동한 경우, 원본 위키와 목적지 위키에 등록된 Hook 으로 각각 발송됩니다.

    * 이때 `project` 는 각 Hook 이 등록된 위키의 프로젝트입니다.

#### 페이지 참조자 변경 (pageReferrerUpdated)

```javascript
{
    "webhookType": "pageReferrerUpdated",
    "version": 2,
    "titleLink": "https://example.dooray.com/project/pages/123",
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "WIKI" },
    "page": {
        "id": "123",
        "title": "페이지 제목",
        "version": 7,
        "createdAt": "2026-09-03T10:00:00+09:00",
        "updatedAt": "2026-09-03T11:00:00+09:00"
    },
    "referrers": {
        "added": [
            { "id": "11", "name": "김두레", "userCode": "kim", "emailAddress": "kim@example.com" }
        ],
        "removed": [
            { "id": "12", "name": "이두레", "userCode": "lee", "emailAddress": "lee@example.com" }
        ]
    },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

#### 페이지 파일 추가 (pageFileCreated)

```javascript
{
    "webhookType": "pageFileCreated",
    "version": 2,
    "titleLink": "https://example.dooray.com/project/pages/123",
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "WIKI" },
    "page": {
        "id": "123",
        "title": "페이지 제목",
        "version": 7,
        "createdAt": "2026-09-03T10:00:00+09:00",
        "updatedAt": "2026-09-03T11:00:00+09:00"
    },
    "file": {
        "id": "789",
        "name": "설계서.pdf",
        "mimeType": "application/pdf",
        "fileType": "attach",
        "size": 102400,
        "createdAt": "2026-09-03T11:00:00+09:00"
    },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

* 여러 파일을 한 번에 추가해도 파일 1개당 1건씩 발송됩니다.

#### 페이지 파일 삭제 (pageFileDeleted)

```javascript
{
    "webhookType": "pageFileDeleted",
    "version": 2,
    "titleLink": "https://example.dooray.com/project/pages/123",
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "WIKI" },
    "page": {
        "id": "123",
        "title": "페이지 제목",
        "version": 7,
        "createdAt": "2026-09-03T10:00:00+09:00",
        "updatedAt": "2026-09-03T11:00:00+09:00"
    },
    "file": {
        "id": "789",
        "name": "설계서.pdf",
        "mimeType": "application/pdf",
        "fileType": "attach",
        "size": 102400,
        "createdAt": "2026-09-03T11:00:00+09:00",
        "deletedAt": "2026-09-03T12:00:00+09:00"
    },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

* 파일 1개당 1건씩 발송되며, 완전 삭제(erase)는 발송되지 않습니다.

#### 페이지 댓글 생성 (pageCommentCreated)

```javascript
{
    "webhookType": "pageCommentCreated",
    "version": 2,
    "titleLink": "https://example.dooray.com/project/pages/123#comment-456",
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "WIKI" },
    "page": {
        "id": "123",
        "title": "페이지 제목",
        "version": 7,
        "createdAt": "2026-09-03T10:00:00+09:00",
        "updatedAt": "2026-09-03T11:00:00+09:00"
    },
    "comment": {
        "id": "456",
        "mimeType": "text/x-markdown",
        "content": "댓글 본문",
        "createdAt": "2026-09-03T12:00:00+09:00"
    },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

#### 페이지 댓글 수정 (pageCommentUpdated)

```javascript
{
    "webhookType": "pageCommentUpdated",
    "version": 2,
    "titleLink": "https://example.dooray.com/project/pages/123#comment-456",
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "WIKI" },
    "page": {
        "id": "123",
        "title": "페이지 제목",
        "version": 7,
        "createdAt": "2026-09-03T10:00:00+09:00",
        "updatedAt": "2026-09-03T11:00:00+09:00"
    },
    "comment": {
        "id": "456",
        "mimeType": "text/x-markdown",
        "content": "수정된 댓글 본문",
        "createdAt": "2026-09-03T12:00:00+09:00",
        "updatedAt": "2026-09-03T12:30:00+09:00"
    },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

#### 페이지 댓글 삭제 (pageCommentDeleted)

```javascript
{
    "webhookType": "pageCommentDeleted",
    "version": 2,
    "titleLink": "https://example.dooray.com/project/pages/123",  /* 삭제된 댓글이므로 앵커 없음 */
    "tenant": { "id": "1000" },
    "project": { "id": "2000", "code": "WIKI" },
    "page": {
        "id": "123",
        "title": "페이지 제목",
        "version": 7,
        "createdAt": "2026-09-03T10:00:00+09:00",
        "updatedAt": "2026-09-03T11:00:00+09:00"
    },
    "comment": {
        "id": "456",
        "mimeType": "text/x-markdown",
        "content": "댓글 본문",
        "createdAt": "2026-09-03T12:00:00+09:00",
        "deletedAt": "2026-09-03T13:00:00+09:00"
    },
    "source": {
        "type": "member",
        "member": { "id": "10", "name": "홍길동", "userCode": "hong", "emailAddress": "hong@example.com" }
    }
}
```

### slack 형식

* Hook 생성시 `messageType` 을 `slack` 으로 지정한 경우, Slack incoming webhook 형식으로 발송됩니다.

```javascript
{
    "text": "Comment Added",                                    /* 이벤트 타입별 메시지. 아래 표 참고 */
    "attachments": [{
        "color": "#36a64f",                                     /* 고정값 */
        "title": "WIKI | 페이지 제목",                             /* "{프로젝트 코드} | {페이지 제목}" */
        "text": "댓글 본문 발췌",                                   /* 이벤트 타입별로 다름. 아래 표 참고 */
        "footer": "Dooray!",                                    /* 고정값 */
        "author_name": "홍길동, hong@example.com",                /* "{이벤트 생성자 이름}, {이메일 주소}" */
        "title_link": "https://example.dooray.com/project/pages/123#comment-456"  /* dooray 형식의 titleLink 와 동일 */
    }],
    "icon_url": "https://dooray.com/static_images/icon/dooray.png"
}
```

| `webhookType` | `text` | `attachments[0].text` |
| ----------- | ---- | ------------------- |
| pageCreated | Page Created | `""` |
| pageUpdated | Page Updated | `""` |
| pageDeleted | Page Deleted | `""` |
| pageMoved | Page Moved | `""` |
| pageReferrerUpdated | Referrers Updated | `Referrers changed — {추가된 수} added, {제거된 수} removed.` |
| pageFileCreated | File Added | `Attached: {파일 이름}` |
| pageFileDeleted | File Removed | `Removed: {파일 이름}` |
| pageCommentCreated | Comment Added | 댓글 본문 발췌(최대 200자, 초과시 `…` 로 절단) |
| pageCommentUpdated | Comment Updated | 댓글 본문 발췌(최대 200자, 초과시 `…` 로 절단) |
| pageCommentDeleted | Comment Deleted | `""` |

### 참고

* 위키 Hook 은 best-effort 알림입니다. 발송에 실패한 메시지는 재발송하지 않습니다.
* 해당 위키에 그 이벤트를 구독 중인 활성 Hook 이 없으면 발송하지 않습니다.

## Messenger > Channels

### POST /messenger/v1/channels/direct-send

* 1:1 메시지를 전송

#### Request

* Body

```javascript
{
    "text": "Hello World!!",              // 필수(required)
    "organizationMemberId": "1",          // 필수(required)
    "notificationText": "Hello World!!"   // 옵션(option)
}
```

* notificationText: 푸시 알림 본문. 없거나 공백뿐이면 기존처럼 text 로 알림. 최대 12000자

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": {
        "id": 4006824347670772680 // log-id
    }
}
```

* id(log-id): 메세지 id

### GET /messenger/v1/channels

* 속한 대화방 목록 조회

#### Request

* 없음

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "totalCount": 2,
    "result": [{
        "id": "2138186748229007787",
        "title": "",
        "organization": {
            "id": "2131218346506734372"
        },
        "type": "direct",               /* direct(1:1), private(일반 채널), me(나와의 대화), bot(봇이 만든 채널) */
        "users": {
            "participants": [           /* 대화방 멤버 아이디 리스트 */
                {
                    "type": "member",
                    "member": {
                        "organizationMemberId": "2138167606271073201"
                    },
                },
                {
                    "type": "member",
                    "member": {
                        "organizationMemberId": "1136202552584980936"
                    }
                }
            ]
        },
        "me": {
            "type": "member",
            "member": {
                "organizationMemberId": "2138167606271073201"
            },
            "role": "member",           /* member, creator, admin */
        },
        "capacity": 2,                  /* 대화방 참여가능 인원 */
        "status": "normal",             /* 대화방 상태 system, normal, archived, deleted */
        "createdAt": "2020-08-16T12:30:00+09:00",
        "updatedAt": "2020-08-25T12:30:00+09:00",
        "displayed": true,              /* 숨기기 여부 */
        "role": "member",               /* member, creator, admin */
        "archivedAt": null
    }]
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 500

### POST /messenger/v1/channels?idType={email\|member-id}

* 대화방 생성 (direct \| private)
* 대화방이 이미 있을경우 `CHANNEL_ALREADY_EXISTS_ERROR(-300101)` 에러를 반환

#### Request

* Body

```javascript
{
    "type":"private",
    "capacity":"100",
    "memberIds":["20000000000000"],
    "title": "Title"
}
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": {
        "id": "2790449730960545466"
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 500

### POST /messenger/v1/channels/{channel-id}/members/join

* 대화방 멤버 조인

#### Request

* Body

```javascript
{
    "memberIds":["2131762672128832968"]
}
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 500

### POST /messenger/v1/channels/{channel-id}/members/leave

* 대화방 멤버 제거

#### Request

* Body

```javascript
{
    "memberIds":["2131762672128832968"]
}
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 500

### POST /messenger/v1/channels/{channel-id}/logs

* 대화방에 메시지 전송
* `{channelId}` 부분에 `POST /messenger/v1/channels/{channel-id}/threads/create-and-send` API 응답의 `$.result.threadChannelId` 값을 넣어 요청할 수 있습니다.

    * `$.result.threadChannelId`에 해당하는 쓰레드에 메시지를 보냅니다.

#### Request

* Body

```javascript
{
    "text": "hi"
}
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": {
        "id": "3986497071236383013",           // log-id
        "channelId": "3986497069711082184"
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### PUT /messenger/v1/channels/{channel-id}/logs/{log-id}

* `{log-id}` 에 해당하는 메시지를 수정합니다.

    * `{log-id}`는 아래 API 응답에서 확인할 수 있습니다.

        * `POST /messenger/v1/channels/{channel-id}/logs` 채널(혹은 쓰레드 채널)에 메시지 전송
        * `POST /messenger/v1/channels/{channel-id}/threads/create-and-send` 채널에 메시지 전송

#### Request

```javascript
{
   "text": "update message"      // 필수(required)
}
```

#### Response

```javascript
{
   "header": {
      "resultCode": 0,
      "resultMessage": "",
      "isSuccessful": true
   },
   "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### DELETE /messenger/v1/channels/{channel-id}/logs/{log-id}

#### Request

없음

#### Response

```javascript
{
   "header": {
      "resultCode": 0,
      "resultMessage": "",
      "isSuccessful": true
   },
   "result": null
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### POST /messenger/v1/channels/{channel-id}/logs/{log-id}/reply

* 대화방의 특정 메시지에 답장(reply)을 보냅니다.

#### Request

* Body

```javascript
{
    "text": "답장 메시지"       // 필수(required)
}
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": {
        "id": "3986497071236383013",           // log-id
        "channelId": "3986497069711082184"
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### POST /messenger/v1/channels/{channel-id}/threads/create-and-send

* 대화방에 쓰레드를 가진 메시지 전송

#### Request

* Body

```javascript
{
  "text": "대화방에 보낼 메시지",       // 필수(required)
  "threadText": "글타래에 보낼 메시지",  // 옵션(option)
  "notificationText": "푸시 알림 본문"   // 옵션(option)
}
```

* notificationText: 대화방 메시지(text)의 푸시 알림 본문. 없거나 공백뿐이면 기존처럼 text 로 알림. threadText 에는 적용되지 않음. 최대 12000자

#### Response

* Body

```javascript
{
   "header": {
      "resultCode": 0,
      "resultMessage": "",
      "isSuccessful": true
   },
   "result": {
      "id": "3986497071236383013", // 쓰레드 채널의 log-id
      "channelId": "3986497069711082184" 
   }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

### POST /messenger/v1/channels/{channel-id}/logs/{log-id}/threads/create-and-send

* 특정 메시지(log-id)를 기반으로 글타래(thread)를 생성하고 메시지를 전송합니다.
* `{log-id}`는 글타래를 생성할 대상 메시지의 log-id입니다.

#### Request

* Body

```javascript
{
    "text": "대화방에 보낼 메시지",       // 필수(required)
}
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": {
        "id": "3986497071236383013",              // 쓰레드 메시지를 전송할  메시지의 log-id
        "channelId": "3986497069711082184"
    }
}
```

* HTTP 응답 코드

    * 200
    * 401
    * 403
    * 404
    * 500

## Reservation > ResourcesCategory

### GET /reservation/v1/resource-categories

`사용함` 상태의 자원 유형 목록을 조회합니다.

* 자원 유형

    * 공간(meetingRoom)
    * 사무기기(oa)
    * 휴대폰(mobile)
    * 차량(vehicle)
* 페이지네이션 기능이 있습니다.

    * size는 기본 20, 최대 20까지 설정 가능합니다.

#### Request

* parameter

```
    size={}             /* 기본값: 20, 최대값: 20 */
    page={}             /* 기본값: 0 */
```

#### Response

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": [
        {
            "id": "3464559075285364937",    /* 자원 유형 id */
            "type": "meetingRoom",          /* 자원 유형 타입 (meeting, oa, mobile, vehicle) */
            "name": "회의실"                  /* 자원 유형 이름 */
        }
    ],
    "totalCount": 5
}
```

## Reservation > Resources

### GET /reservation/v1/resources

* 사용 권한과 관계없이 '사용함' 상태의 자원 목록을 제공합니다. (기본 페이지 사이즈: 20)
* 해당 api는 자원예약 관리자용 입니다.

#### Request

* Parameters

```
    resourceCategoryId={}       /* 필수값 아님 */
```

`resourceCategoryId`값은 자원 유형 조회 api로 확인할 수 있습니다.

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "totalCount": "1",
    "result": [{
        "id": "3",
        "name": "회의실 4-0",
        "use": true
    }]
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 500

### GET /reservation/v1/resources/{resource-id}

* 자원 단건 조회

#### Request

없음

#### Response

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": {
        "id": "1",
        "resourceCategory": {                             /* 리소스 카테고리(공간, 사무기기, 휴대폰, 차량)의 Id */
          "id": ""
        },                        
        "name": "갤럭시",                                   /* 자원 명 */
        "description": "갤럭시",                            /* 자원 설명 */
        "use": true,                                      /* 사용 여부 true 사용자가 예약 가능함. */
        "displayOrder": 1,
        "users": {                                        /* 사용 권한 */
            "users": [                                    /* 자원을 사용할 수 있는 멤버 혹은 부서 */
                {
                    "type": "department",                 /* 타입 - department, member */
                    "department": {
                        "departmentId": ""                /* 부서 Id */
                    }
                },
                {
                    "type": "member",
                    "member": {
                        "organizationMemberId": ""        /* 멤버 Id */
                    }
                }
              ],
              "managers": [                               /* 자원을 수정할 수 있는 멤버 정보 */
                  {
                      "type": "member",                   /* 타입 - department, member */
                      "member": {
                          "organizationMemberId": ""
                      }
                  }
              ]
        },
        "useAdvanceReservationDays": false,               /* 사전 예약 가능일 사용 여부 */
        "advanceReservationDays": 30,                     /* 사전 예약 가능일 */
        "reservationUnit": "hourDay",                     /* 예약 단위 - hourDay(시간단위/일단위), hour(시간단위), day(일단위)*/
        "operatingHoursOpen": "00:00",                    /* 사용 가능 시작 시간 */
        "operatingHoursClose": "23:59",                   /* 사용 가능 끝 시간 */
        "operatingHoursTimezoneName": "Asia/Seoul",       /* 기준시 */
        "repeatable": true,                               /* 반복 예약 사용 */
        "useApproval": false,                             /* 사용 승인 */
        "maxRepeatYear": 1,                               /* 반복 예약 최대 기간 */
        "detail": { // 아래 Detail 블록 항목 참고
        }
    }
}
```

##### Detail 블록

* detail 블록은 resourceCategoryId의 유형에 따라 결정됩니다.

    * meetingRoom - 공간
    * oa - 사무기기
    * mobile - 휴대폰
    * vehicle - 차량
* meetingRoom

```javascript
{
    "detail":{
        "resourceCategoryType": "meetingRoom",   // (필수) 공간
        "meetingRoom": {
            "meetingRoomType": "meetingRoom",    // (필수) meetingRoom(회의실), recordingRoom(음향시설)
            "capacity": 10,                      // 회의실 인원 수 
            "presentationAvailable": true,       // PT 가능 여부
            "mobilePresentationAvailable": true, // 모바일 PT 가능 여부
            "conferencingAvailable": true        // 화상회의 가능 여부 
        }
    }
}
```

* oa

```javascript
{
    "detail": {
        "resourceCategoryType": "oa",           // 사무장비
        "oa": {
            "deviceType": "desktop",            // desktop, laptop, monitor, projector, camera, camcorder, others
            "manufacturer": "제조사",             // 제조사
            "serialNumber": "일련번호",            // 일련 번호
            "deviceDescription": "기타"          // 장비 설명
        }
    }
}
```

* mobile

```javascript
{
    "detail": {                                 
        "resourceCategoryType": "mobile",       // 모바일 기기
        "mobile": {
            "osType": "ios",                    // ios, android
            "manufacturer": "제조사",             // 제조사
            "osVersion": "OS 버전",              // os 버전
            "serialNumber": "일련번호",           // 일련번호
            "managementNumber": "자산번호",       // 자산번호
            "deviceDescription": "기타"          // 장비 설명
        }
    }
}
```

* vehicle

```javascript
{
    "detail": {
        "resourceCategoryType": "vehicle",        // 차량
        "vehicle": {
            "vehicleType": "compactCar",          // compactCar-소형, mediumSedan-준/중형, fullSizeSedan-대형
            "capacity": 4,                        // 승차 인원
            "licensePlateNumber": "차랑번호",       // 차량번호
            "serialNumber": "일련번호",             // 일련번호
            "managementNumber": "자산번호",         // 자산번호
            "deviceDescription": "기타"            // 장비 설명
        }
    }
}
```

### GET /reservation/v1/reservable-resources

* 예약 가능한 자원을 조회합니다.

#### Request

* Parameters

```
resourceCategoryId={}
```

#### Response

* Body

```javascript
{
    "header": {
        "resultCode": 0,
        "resultMessage": "",
        "isSuccessful": true
    },
    "result": [
        {
            "id": "3797903366225868327",
            "name": "PC",
            "use": true
        }
    ],
    "totalCount": 1
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 500

## Reservation > Resource Reservations

### GET /reservation/v1/resource-reservations

* 선택한 자원의 예약정보 제공 (선택된 resource, 시간에 맞게 필터)

#### Request

* Parameters

```
    size={}             /* 기본값: 20, 최대값: 20 */
    page={}             /* 기본값: 0 */
    timeMin={}          /* 필수필드 ISO8601 형식 예) 2022-06-01T00:00:00+09:00 */
    timeMax={}          /* 필수필드 ISO8601 형식 예) 2022-06-02T00:00:00+09:00 */
    resourceIds={},{}   /* 선택필드 값이 없는 경우 전체 resource 에 대해 응답 */
```

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "totalCount": "1",
    "result": [{
        "id": "7",
        "resource": {
            "id": "5",
            "name": "회의실 4-0",
            "operationHour": {
                "open": "00:00",
                "close": "23:59",
                "timezone": "Asia/Seoul"
            }
        },
        "subject": "주간회의 (Weekly Meeting)",       /* 내용 (예약명/내용, 일정 제목) */
        "startedAt": "2021-06-16T15:30:00+09:00",     /* 시작 시간 */
        "endedAt": "2021-06-16T16:30:00+09:00",       /* 종료 시간 */
        "wholeDayFlag": false,
        "users": {
            "from": {                                 /* 예약자 */
                "type": "member",
                "member": {
                    "organizationMemberId": "1",
                    "name":""
                }
            }
        }
    }]
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 500

### POST /reservation/v1/resource-reservations

* 자원 예약 하기

#### Request

* Body

```javascript
{
    "resourceId": "3464559076075555811",
    "recurrenceRule": {                           // 반복 규칙
        "frequency": "weekly",                    // 주간 - daily(일), weekly (주), monthly(월), 년(yearly)
        "interval": 1,                            // 빈도 횟수
        "until": "2023-01-26T21:30:00+09:00",     // 반복 설정 종료 시간
        "byday":"",                               // 요일 목록 - SU, MO, TU, WE, TH, FR, ST, 1MO, 2TU, -1WE, -2TH etc.
        "bymonthday":"",                          // 일 목록 - 1 ~ 31
        "bymonth":"",                             // 월 목록 - 1 ~ 12
        "timezoneName":"Asia/Seoul"
    },
    "subject": "test2",
    "alarms": [                                   // 예약 10분 전 메일 알림
        {
            "action": "mail",                     // mail 고정
            "trigger": "TRIGGER:-PT10M"
        }
    ],
    "class": "public",
    "startedAt": "2023-02-06T21:30:00+09:00",
    "endedAt": "2023-02-06T22:00:00+09:00",
    "wholeDayFlag": false
}
```

* recurrenceRule(반복 예약 규칙) 예시

1(interval)일 마다(매일) 18시 예약

```javascript
{
    "recurrenceRule": {
        "frequency": "daily",
        "interval": 1,
        "startedAt": "2023-02-08T03:30:00+09:00",
        "until": "2023-02-25T18:30:00+09:00",
        "timezoneName": "Asia/Seoul"
    }
}
```

2(interval)주 마다 금요일, 토요일 14시 예약

```javascript
{
    "recurrenceRule": {
        "frequency": "weekly",
        "interval": 2,
        "startedAt": "2023-02-08T03:30:00+09:00",
        "until": "2023-02-25T14:30:00+09:00",
        "byday": "FR,SA",
        "timezoneName": "Asia/Seoul"
    }
}
```

매월 23일 마다 오전 3시 예약

```javascript
{
    "recurrenceRule": {
        "frequency": "monthly",
        "interval": 1,
        "startedAt": "2023-02-08T03:30:00+09:00",
        "until": "2023-10-25T14:30:00+09:00",
        "bymonthday": 23,
        "timezoneName": "Asia/Seoul"
    }
}
```

#### response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "",
        "masterResourceReservationId": "" // 예약은 반복될 수 있어 원본 아이디가 있습니다. 전체 수정, 부분 수정(부분 수정이나, 이 예약만 수정시 필요)
    }
}
```

* masterResourceReservationId는 원본 예약의 id입니다.

### GET /reservation/v1/resource-reservations/{resource-reservation-id}

{resource-reservation-id}는 `GET /reservation/v1/resource-reservations` API를 조회하여 알 수 있습니다.

url example)

* 'https://api.dooray.com/reservation/v1/resource-reservations/3464565902183898633'

    * 반복 설정이 없는 자원 예약 조회
* 'https://api.dooray.com/reservation/v1/resource-reservations/3464565902183898633-20230202T090000Z'

    * 반복 설정된 예약 중 2023-02-02 18:00:00(+9:00) 예약 조회

#### Request

* 없음

#### Response

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": {
        "id": "7",
        "resource": {
            "id": "5",
            "name": "회의실 4-0",
            "operationHour": {
                "open": "00:00",
                "close": "23:59",
                "timezone": "Asia/Seoul"
            }
        },
        "subject": "주간회의 (Weekly Meeting)",       /* 내용 (예약명/내용, 일정 제목) */
        "startedAt": "2021-06-16T15:30:00+09:00",     /* 시작 시간 */
        "endedAt": "2021-06-16T16:30:00+09:00",       /* 종료 시간 */
        "wholeDayFlag": false,
        "users": {
            "from": {                                 /* 예약자 */
                "type": "member",
                "member": {
                    "organizationMemberId": "1",
                    "name":""
                },
                "departments": [{                     /* 부서정보 */
                    "id": "",
                    "externalKey": "",
                    "name": ""
                }]
            }
        }
    }
}
```

* HTTP 응답코드

    * 200
    * 400
    * 401
    * 403
    * 404
    * 500

### PUT /reservation/v1/resource-reservations/{resource-reservation-id}

* 자원 예약 내용을 수정합니다.

#### request

* body

```javascript
{
    "recurrenceRule": {                           // 반복 규칙
        "frequency": "weekly",                    // 주간 - daily(일), weekly (주), monthly(월), 년(yearly)
        "interval": 1,                            // 빈도 횟수
        "until": "2023-01-26T21:30:00+09:00",     // 반복 설정 종료 시간
        "byday":"",                               // 요일 목록 - SU, MO, TU, WE, TH, FR, ST, 1 MO, 2 TU, -1 WE, -2 TH etc.
        "bymonthday":"",                          // 일 목록 - 1 ~ 31
        "bymonth":"",                             // 월 목록 - 1 ~ 12
        "timezoneName":"Asia/Seoul"
    },
    "subject": "예약 내용",                          // 예약 내용
    "alarms": [                                    // 알림
        {
            "action": "mail",
            "trigger": "TRIGGER:-PT10M"
        }
    ],
    "class": "public",                              // 내용의 공개 범위
    "startedAt": "2023-02-06T21:30:00+09:00",       // 예약 시작
    "endedAt": "2023-02-06T22:00:00+09:00",         // 예약 끝
    "wholeDayFlag": false,                          // 종일 예약
    "updateType": "whole", // whole(전체 반복 예약 수정), this(이 예약만 수정), wholeFromThis(이 예약 이후부터 모두 수정)
}
```

* recurrenceRule을 수정하시면 `updateType`값이 whole이어야만 합니다.

#### response

* body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

### DELETE /reservation/v1/resource-reservations/{resource-reservation-id}

* 자원 예약 삭제

#### request

* 반복 예약이 설정되어 있는 자원 예약을 삭제하는 경우

    * deleteType 에 따라 예약을 삭제할 수 있습니다.

        * whole - 해당 예약의 모든 반복 예약 삭제
        * this - 이 예약만 삭제
        * wholeFromThis - 이 예약 이후 반복 예약 삭제 (포함)
    * example) DELETE /reservation/v1/resource-reservations/3464670985061333000-20230224T023000Z
* Body

```javascript
{
    "deleteType": "whole" // whole(전체 반복 예약 삭제), this(이 예약만 삭제), wholeFromThis(이 예약 이후부터 모두 삭제)
}
```

* 반복 예약이 설정이 없는 자원 예약의 경우

    * deleteType을 넣지 않습니다.
    * example) DELETE /reservation/v1/resource-reservations/3464670985061333000
* Body

```javascript
{
    "deleteType": ""
}
```

#### response

* Body

```javascript
{
    "header": {
        "isSuccessful": true,
        "resultCode": 0,
        "resultMessage": ""
    },
    "result": null
}
```

## Contact > Contacts

### GET /contacts/v1/contacts

내 주소록 목록 조회

#### Request

* Parameters

```
page=0        // 기본값 0
size=20       // 기본값 20
```

#### Response

```
{
    "header": {
        "isSuccessful": true,
        "resultMessage": "",
        "resultCode": 0
    },
    "result": [
        {
            "id": "3742225405315792781",
            "name": "admin",
            "nickname": "admin",
            "photo": "",
            "jobTitle": "",
            "company": "example",
            "department": "example",
            "note": "",
            "created": "",
            "updated": "",
            "emails": [
                {
                    "emailAddress": "admin@example.dooray.com",
                    "default": true,
                    "typeName": "office",
                    "type": "office"
                }
            ],
            "phones": [
                {
                    "countryCode": "+82",
                    "number": "010-0000-0000",
                    "numberWithCountryCode": "+82 010-0000-0000",
                    "default": true,
                    "typeName": "mobile",
                    "type": "mobile"
                }
            ],
            "anniversaries": [
                {
                    "value": "2025-10-21",
                    "calendarType": "gregorian",
                    "typeName": "anniversary",
                    "type": "anniversary"
                },
                {
                    "value": "2025-10-20",
                    "calendarType": "gregorian",
                    "typeName": "birthday",
                    "type": "birthday"
                }
            ],
            "socialMedia": [
                {
                    "value": "line-account",
                    "typeName": "line",
                    "type": "line"
                }
            ],
            "urls": [
                {
                    "value": "https://home-page.com",
                    "typeName": "homepage",
                    "type": "homepage"
                }
            ]
        }
        , ...
    ],
    "totalCount": 5
}
```

### GET /contacts/v1/contacts/{contact-id}

내 주소록 단건 조회

#### Request

* Path Variable

    * contact-id

        * 목록 조회 API 혹은 내 주소록 검색 API 응답으로 확인

#### Response

```
{
    "header": {
        "isSuccessful": true,
        "resultMessage": "",
        "resultCode": 0
    },
    "result": {
        "id": "3742225405315792781",
        "name": "admin",
        "nickname": "admin",
        "photo": "",
        "jobTitle": "",
        "company": "example",
        "department": "example",
        "note": "",
        "created": "",
        "updated": "",
        "emails": [
            {
                "emailAddress": "admin@example.dooray.com",
                "default": true,
                "typeName": "office",
                "type": "office"
            }
        ],
        "phones": [
            {
                "countryCode": "+82",
                "number": "010-0000-0000",
                "numberWithCountryCode": "+82 010-0000-0000",
                "default": true,
                "typeName": "mobile",
                "type": "mobile"
            }
        ],
        "anniversaries": [
            {
                "value": "2025-10-21",
                "calendarType": "gregorian",
                "typeName": "anniversary",
                "type": "anniversary"
            },
            {
                "value": "2025-10-20",
                "calendarType": "gregorian",
                "typeName": "birthday",
                "type": "birthday"
            }
        ],
        "socialMedia": [
            {
                "value": "line-account",
                "typeName": "line",
                "type": "line"
            }
        ],
        "urls": [
            {
                "value": "https://home-page.com",
                "typeName": "homepage",
                "type": "homepage"
            }
        ]
    }
}
```

### POST /contacts/v1/contacts/search

내 연락처 내의 정보만 검색할 수 있습니다.

#### Request

Request Body

```
{
    "all": ["test"] // 검색어
}
```

#### Response

```
{
    "header": {
        "isSuccessful": true,
        "resultMessage": "",
        "resultCode": 0
    },
    "result": [
        {
            "id": "4171279934961346616",       // 주소록 아이디 contact-id
            "type": "contact",                 // 주소록 type
            "name": "홍길동",                    
            "nickname": "의적",                 
            "company": "활빈당",                
            "department": "돌격부서",
            "jobTitle": "두목",
            "emailAddress": "hongildong@example.com",
            "profileImage": "" 
        }
    ],
    "totalCount": 1
}
```
