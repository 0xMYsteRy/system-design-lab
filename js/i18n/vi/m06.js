// Vietnamese text for m06. Keys match the English module; missing keys fall back to English.
export default {
  title: "Mạng phân phối nội dung (CDN)",
  blurb: "Cache ở edge khắp thế giới, tỉ lệ hit, cache header và phát hành phiên bản mới an toàn.",
  lessons: {
    "cdn-how": {
      title: "CDN hoạt động thế nào",
      summary: "Bản sao nội dung đặt trên server gần mỗi người dùng: trang nhanh hơn và origin nhàn hơn nhiều.",
      learn: ["Edge server (PoP) và origin", "Cache hit và miss ở edge", "Vì sao CDN giảm latency và chi phí", "Thứ gì nên đưa lên CDN"],
    },
    "cdn-caching-rules": {
      title: "Cache header, đánh phiên bản và invalidation",
      summary: "Báo cho CDN và trình duyệt giữ nội dung bao lâu, và phát hành bản mới mà không dính file cũ.",
      learn: ["Cache-Control và max-age", "Tên file có đánh phiên bản (fingerprint)", "Invalidation và purge", "CDN push và pull"],
    },
  },
};
