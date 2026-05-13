# 운영 자동화 배치 샘플 레포

이 프로젝트는 실서비스에서 수행했던 운영 자동화 작업을 포트폴리오용으로 일반화한 샘플 레포입니다.

원본 서비스 코드를 그대로 공개하지 않고, 아래 3가지 시나리오만 추려 별도 배치 애플리케이션으로 재구성했습니다.

- 일일 통계 배치
- 월별 프로모션 쿠폰 자동 생성 배치
- 전일 열람 유저 export 배치

회사명, 서비스명, 도메인, 채널명, 외부 식별자, 내부 스키마 약어는 모두 일반화하거나 제거했습니다.

## 포함된 시나리오

### 1. 일일 통계 배치
- 앱/웹 방문자 수를 외부 분석 클라이언트에서 조회
- 전일 신규 등록 수, 판매중/거래완료 수, 거래 금액 합계 집계
- 신규/누적 회원, 셀러, 파트너사, 자산 수 집계
- 최근 90일 비활성 셀러 중 전일 신규 등록 발생 셀러 추출
- 검증 완료 비율 계산 후 `DailyMetricSnapshot`에 적재

### 2. 월별 프로모션 쿠폰 자동 생성 배치
- 월 시작일~다음 달 말일 범위의 프로모션 쿠폰 생성
- 동일 코드가 있으면 새 코드 재발급
- 쿠폰을 `PricePlan`에 연결
- 생성 결과를 notifier로 전달

### 3. 전일 열람 유저 export 배치
- 전일 `lastViewedAt` 범위의 회원 조회
- CSV 파일 생성
- 생성 결과를 notifier로 전달

## 기술 스택

- Node.js
- Sequelize
- SQLite
- Node.js 내장 테스트 러너 (`node:test`)

## 실행 방법

### 1. 설치
```bash
npm install
```

### 2. 환경 변수
기본값만으로도 실행 가능합니다.

```bash
APP_ANALYTICS_SOURCE=mock
WEB_ANALYTICS_SOURCE=mock
NOTIFIER=console
EXPORT_DIR=./tmp/exports
DB_STORAGE=./tmp/sample-batch.sqlite
```

선택적으로 mock 방문자 수를 지정할 수 있습니다.

```bash
APP_ANALYTICS_MOCK_VISITORS=120
WEB_ANALYTICS_MOCK_VISITORS=80
```

### 3. 데모 데이터 적재
```bash
npm run seed:demo
```

### 4. 배치 실행
```bash
npm run job:daily-analytics
npm run job:coupon
npm run job:export-last-viewed
```

### 5. 테스트 실행
```bash
npm test
```

## 원본 대비 일반화 내용

- 특정 회사/서비스와 연결되는 명칭 제거
- 내부 테이블 접두어와 약어형 컬럼명 제거
- Slack, 분석 도구, 저장소 연동은 mock 가능한 인터페이스로 분리
- 웹 분석 수집 로직은 외부 클라이언트 추상화로 일반화

## 디렉터리 구조

```text
src/
  integrations/
  jobs/
  models/
  seed/
  services/
  utils/
tests/
```

## 참고

이 레포는 운영 자동화 배치의 구조, 집계 로직, 외부 연동 분리, 테스트 전략을 읽기 쉽게 보여주기 위한 샘플입니다.
