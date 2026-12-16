// Vietnamese text for m16. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Khả năng quan sát (Observability)",
  blurb: "Log, metric và trace, SLO và cảnh báo theo burn rate, và học từ sự cố.",
  lessons: {
    "logs-metrics-traces": {
      title: "Log, metric và trace",
      summary: "Ba tín hiệu để hiểu một hệ thống đang chạy, và tín hiệu nào trả lời câu hỏi nào.",
      learn: ["Metric: con số theo thời gian", "Log: sự kiện có chi tiết", "Distributed trace xuyên các service", "Correlation ID"],
    },
    "slos-alerting": {
      title: "SLI, SLO, cảnh báo và postmortem",
      summary: "Định nghĩa \"đang chạy tốt\" bằng con số, cảnh báo khi đốt error budget, và học từ mọi sự cố.",
      learn: ["SLI, SLO và SLA", "Cảnh báo theo tốc độ đốt error budget", "Cảnh báo theo triệu chứng, không theo nguyên nhân", "Postmortem không đổ lỗi"],
    },
  },
};
