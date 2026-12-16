// Vietnamese text for m15. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Độ tin cậy (Reliability)",
  blurb: "Săn single point of failure, rate limit bằng token bucket, và chặn bão retry.",
  lessons: {
    "redundancy-failover": {
      title: "Dự phòng và failover",
      summary: "Săn các single point of failure rồi loại bỏ từng cái, lên tới cả một datacenter.",
      learn: ["Tìm single point of failure", "Failover active-passive và active-active", "Failover và promote database", "Availability zone"],
    },
    "rate-limiting": {
      title: "Rate limiting",
      summary: "Bảo vệ service khỏi lũ request, client lạm dụng và script mất kiểm soát bằng token bucket.",
      learn: ["Vì sao cần rate limit", "Token bucket và leaky bucket", "Fixed window và sliding window", "Giới hạn phân tán với Redis; phản hồi 429"],
    },
    "timeouts-retries": {
      title: "Timeout, retry và circuit breaker",
      summary: "Retry làm những trục trặc nhỏ biến mất, cho đến khi nó biến một phút chậm thành sự cố kéo dài cả giờ. Cách retry an toàn.",
      learn: ["Vì sao mọi lời gọi cần timeout", "Bão retry và khuếch đại tải", "Exponential backoff có jitter", "Circuit breaker, bulkhead và suy giảm có kiểm soát"],
    },
  },
};
