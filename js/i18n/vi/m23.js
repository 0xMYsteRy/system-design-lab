// Vietnamese text for m23. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Thêm case study",
  blurb: "Thêm sáu thiết kế kinh điển: rate limiter, thông báo, autocomplete, web crawler, key-value store và thanh toán.",
  lessons: {
    "design-rate-limiter": {
      title: "Thiết kế rate limiter",
      summary: "Một bộ giới hạn dùng chung cho API công khai: thuật toán nào, bộ đếm đặt ở đâu, và chuyện gì xảy ra khi Redis sập.",
      learn: ["Limiter đặt ở đâu", "Fixed window, sliding window và token bucket", "Đếm trên 50 node gateway", "429, Retry-After và fail open"],
    },
    "design-notification-system": {
      title: "Thiết kế hệ thống thông báo",
      summary: "Push, email và SMS cho hàng triệu người dùng: queue cho từng kênh, retry không gây spam, và tôn trọng lựa chọn từ chối.",
      learn: ["Một API, nhiều kênh", "Mỗi kênh một queue", "Retry, backoff và gửi trùng", "Tùy chọn, độ ưu tiên và giờ yên tĩnh"],
    },
    "design-search-autocomplete": {
      title: "Thiết kế autocomplete cho ô tìm kiếm",
      summary: "Gợi ý 5 kết quả hàng đầu ngay khi người dùng gõ, dưới 100 ms, cho từng phím gõ của hàng triệu người.",
      learn: ["Vì sao phím gõ nhân traffic lên", "Cây tiền tố lưu sẵn top-k ở mỗi node", "Dựng index offline", "Cache ở edge và shard theo tiền tố"],
    },
    "design-web-crawler": {
      title: "Thiết kế web crawler",
      summary: "Tải một tỉ trang mỗi tháng mà không dội vào site nào, không crawl lại cùng URL, và không sa vào bẫy vô tận.",
      learn: ["URL frontier", "Lịch sự: queue theo host và giãn cách", "Bloom filter cho câu hỏi \"đã gặp chưa?\"", "Bẫy, robots.txt và độ ưu tiên crawl lại"],
    },
    "design-key-value-store": {
      title: "Thiết kế key-value store phân tán",
      summary: "Kho kiểu Dynamo: consistent hashing, bản sao, quorum điều chỉnh được, và tự sửa chữa sau sự cố.",
      learn: ["Chia phân vùng bằng consistent hashing", "Nhân bản lên N node", "Quorum: R + W > N", "Hinted handoff, read repair và Merkle tree"],
    },
    "design-payment-system": {
      title: "Thiết kế hệ thống thanh toán",
      summary: "Trừ tiền thẻ đúng một lần, giữ sổ cái luôn cân, và đối soát với thế giới bên ngoài.",
      learn: ["Vì sao ở đây đúng quan trọng hơn nhanh", "Idempotency key chấm dứt trừ tiền hai lần", "Sổ cái ghi kép", "Webhook, trạng thái và đối soát"],
    },
  },
};
