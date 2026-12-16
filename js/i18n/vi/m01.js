// Vietnamese text for m01. Keys match the English module; missing keys fall back to English.
export default {
  title: "Cách tiếp cận một bài thiết kế",
  blurb: "Một request thực sự đi qua những đâu, latency và percentile, và phương pháp cho mọi câu hỏi thiết kế.",
  lessons: {
    "request-travels": {
      title: "Một request đi qua những đâu",
      summary: "Từ lúc gõ URL đến khi thấy trang: từng chặng, và mili-giây bị tốn ở đâu.",
      learn: ["DNS, TCP, TLS và HTTP mỗi thứ làm gì", "Vì sao số vòng round trip quyết định latency", "Cache DNS và tái dùng kết nối giúp tiết kiệm thời gian thế nào"],
    },
    "latency-throughput": {
      title: "Latency, Throughput và Percentile",
      summary: "Một request nhanh đến đâu so với xử lý được bao nhiêu request, và vì sao server bận lại chậm đột ngột.",
      learn: ["Latency và throughput", "Vì sao p99 quan trọng hơn trung bình", "Mức sử dụng làm hàng đợi bùng nổ thế nào", "Định luật Little"],
    },
    "design-method": {
      title: "Phương pháp thiết kế và các nguyên tắc cốt lõi",
      summary: "Một lộ trình lặp lại được, từ đề bài mơ hồ đến bản thiết kế, và ba nguyên tắc để soát lại mọi sơ đồ.",
      learn: ["Phương pháp thiết kế 5 bước", "Yêu cầu chức năng và phi chức năng", "Không có single point of failure", "Không có nút thắt cổ chai", "Mỗi phần một trách nhiệm"],
    },
  },
};
