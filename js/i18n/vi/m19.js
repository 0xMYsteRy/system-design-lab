// Vietnamese text for m19. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Phát hành an toàn",
  blurb: "Kim tự tháp test và chaos, CI/CD, và các chiến lược deploy đua với một bug ẩn.",
  lessons: {
    "testing-strategy": {
      title: "Chiến lược test: từ kim tự tháp đến chaos",
      summary: "Loại test nào bắt loại bug nào, mỗi loại viết bao nhiêu, và test hành vi phân tán.",
      learn: ["Kim tự tháp test", "Integration test và contract test", "End-to-end test và độ chập chờn", "Load test và chaos engineering"],
    },
    "cicd-deploys": {
      title: "CI/CD và deploy an toàn",
      summary: "Một bản phát hành có bug ẩn: rolling, blue-green, canary và feature flag hạn chế thiệt hại ra sao.",
      learn: ["Pipeline CI/CD", "Deploy rolling và blue-green", "Canary với tự động rollback", "Feature flag và migration database an toàn"],
    },
  },
};
