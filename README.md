# 키즈핫딜픽 링크 페이지

브랜드 키즈 특가를 한 페이지에 모은 모바일 링크 페이지입니다.
인스타그램·유튜브 프로필 링크로 쓰는 주소: **https://hyungkyuchoi89-max.github.io/kids-hotdeal-pick/**

## 고치는 법

| 바꾸고 싶은 것 | 고칠 파일 |
|---|---|
| 상품·가격·링크 | `data/products.json` |
| 문구·구조 | `index.html` |
| 디자인 | `assets/app.css` |
| 브랜드 대표 이미지 | `assets/img/<브랜드>.jpg` |

`data/products.json` 의 `products` 배열만 고치면 페이지가 그대로 따라 바뀝니다(최저가 순으로 자동 정렬, 브랜드별로 묶여 표시).

```json
{
  "brand": "아디다스 키즈",
  "category": "운동화",
  "band": "1만원대",
  "price": 19000,
  "list_price": 99900,
  "discount_rate": 80,
  "image": "assets/img/adidas_kids.jpg",
  "url": "https://link.coupang.com/...",
  "checked_at": "2026-12-11 12:05"
}
```

- `url` 이 비어 있으면 버튼이 `준비 중` 으로 바뀝니다.
- 고친 뒤 1~2분이면 페이지에 반영됩니다(CSS·JS 는 내용 해시가 붙어 자동으로 새로 받습니다).
- 맨 위 `checked_label` 은 "가격 확인 시각"으로 페이지에 그대로 표시됩니다.

## 안내

이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.
가격·재고는 수시로 바뀌므로 최종 금액은 링크에서 확인해 주세요.
