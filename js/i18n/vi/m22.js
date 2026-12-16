// Vietnamese text for m22. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Case study",
  blurb: "Sáu bản thiết kế đầy đủ từ yêu cầu đến mở rộng: từ URL shortener đến gọi xe.",
  lessons: {
    "design-url-shortener": {
      title: "Thiết kế URL shortener",
      summary: "Rút gọn link dài và chuyển hướng hàng tỉ lượt click thật nhanh. Bài khởi động kinh điển.",
      learn: ["Ước lượng hệ thống đọc nhiều", "Sinh key ngắn duy nhất", "Cache redirect", "301 hay 302 và thống kê click"],
    },
    "design-news-feed": {
      title: "Thiết kế news feed",
      summary: "Bài mới của mọi người bạn theo dõi trong dưới 200 ms, và câu hỏi nên làm việc vào lúc nào.",
      learn: ["Fan-out khi ghi và fan-out khi đọc", "Vì sao người nổi tiếng làm push thuần thất bại", "Cách lai", "Lưu feed và phân trang bằng cursor"],
    },
    "design-chat": {
      title: "Thiết kế hệ thống chat",
      summary: "Hàng triệu kết nối mở, tin nhắn đến trong vài mili-giây, không mất gì khi ai đó offline.",
      learn: ["Gateway WebSocket và định tuyến kết nối", "Chuyển tin giữa các gateway", "Lưu tin nhắn theo cuộc hội thoại", "Giao tin khi offline và trạng thái online"],
    },
    "design-video-streaming": {
      title: "Thiết kế dịch vụ streaming video",
      summary: "Upload kiểu YouTube, transcode thành thang bitrate, và streaming thích ứng từ CDN tới mọi kiểu mạng.",
      learn: ["Pipeline upload và transcode", "Segment và thang bitrate", "Adaptive bitrate streaming (HLS/DASH)", "Vì sao CDN là phần lớn hệ thống"],
    },
    "design-ticket-booking": {
      title: "Thiết kế hệ thống đặt vé",
      summary: "Một buổi hòa nhạc mở bán: 2 triệu người, 50.000 chỗ, và không chỗ nào được bán hai lần.",
      learn: ["Giữ chỗ có thời hạn", "Chiến lược khóa khi tranh chấp cao", "Phòng chờ ảo", "Thanh toán idempotent"],
    },
    "design-ride-hailing": {
      title: "Thiết kế ứng dụng gọi xe",
      summary: "Theo dõi một triệu tài xế đang di chuyển, tìm người gần nhất trong vài mili-giây, và ghép khách công bằng.",
      learn: ["Xử lý cập nhật vị trí liên tục", "Index không gian bằng ô geohash", "Ghép cặp và điều phối", "Trạng thái chuyến đi và giá surge"],
    },
  },
};
