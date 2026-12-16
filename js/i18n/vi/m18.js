// Vietnamese text for m18. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Xử lý dữ liệu",
  blurb: "Batch và stream, window và watermark, event sourcing, CQRS và change data capture.",
  lessons: {
    "batch-vs-stream": {
      title: "Xử lý batch và stream",
      summary: "Xử lý dữ liệu hôm qua bằng job lớn, hay phản ứng với từng sự kiện trong vài giây. MapReduce, Spark và stream.",
      learn: ["Xử lý batch và MapReduce", "Xử lý stream", "Latency, chi phí và độ đơn giản", "Kiến trúc Lambda và Kappa"],
    },
    "stream-windows": {
      title: "Stream: window, watermark và sự kiện đến muộn",
      summary: "Đếm \"lượt click mỗi phút\" nghe dễ, cho đến khi sự kiện đến muộn và sai thứ tự.",
      learn: ["Event time và processing time", "Window tumbling, sliding và session", "Watermark", "Xử lý sự kiện đến muộn"],
    },
    "event-sourcing-cqrs": {
      title: "Event sourcing, CQRS và CDC",
      summary: "Lưu mọi thay đổi dưới dạng sự kiện, dựng read model từ đó, và đẩy thay đổi của database tới mọi nơi khác.",
      learn: ["Event sourcing", "CQRS: tách model ghi và model đọc", "Change data capture (CDC)", "Dựng lại dữ liệu dẫn xuất"],
    },
  },
};
