// Vietnamese text for m07. Keys match the English module; missing keys fall back to English.
export default {
  title: "Caching",
  blurb: "Tỉ lệ hit, chính sách ghi, mô phỏng eviction, invalidation, stampede và ước lượng kích thước.",
  lessons: {
    "why-cache": {
      title: "Vì sao cần cache? Tỉ lệ hit và quy tắc 80/20",
      summary: "Giữ dữ liệu nóng trong memory gần code. Tỉ lệ hit tốt giúp trang nhanh và database nhàn.",
      learn: ["Cache là gì", "Quy tắc truy cập 80/20", "Các tầng cache, từ client đến database", "Tỉ lệ hit quyết định latency và tải DB thế nào"],
    },
    "write-policies": {
      title: "Chính sách ghi: through, around, back",
      summary: "Khi dữ liệu thay đổi, ghi vào cache hay database trước sẽ quyết định tốc độ, độ mới và độ an toàn.",
      learn: ["Write-through", "Write-around", "Write-back (write-behind)", "Chọn theo khối lượng công việc"],
    },
    "cache-eviction": {
      title: "Chính sách eviction: LRU, LFU và các loại khác",
      summary: "Cache đầy và một key mới tới. Key cũ nào bị loại? Xem sáu chính sách trên cùng một luồng truy cập.",
      learn: ["Vì sao cache phải loại bớt", "LRU, LFU, FIFO", "MRU, LIFO và ngẫu nhiên", "Chọn chính sách theo kiểu truy cập"],
    },
    "cache-patterns": {
      title: "Pattern cache và invalidation",
      summary: "Ai nạp dữ liệu vào cache, và dữ liệu cũ bị xóa thế nào: TTL, sự kiện và tag.",
      learn: ["Cache-aside, read-through, refresh-ahead", "Hết hạn theo TTL", "Invalidation theo sự kiện", "Cache tag và key nhất quán"],
    },
    "cache-stampede": {
      title: "Stampede, hot key và kích thước cache",
      summary: "Khi một key phổ biến hết hạn, hàng nghìn request cùng lao vào database. Cách ngăn chặn, và cache nên lớn bao nhiêu.",
      learn: ["Vấn đề thundering herd", "Gộp request và lock", "Stale-while-revalidate và TTL có jitter", "Ước lượng kích thước cache"],
    },
  },
};
