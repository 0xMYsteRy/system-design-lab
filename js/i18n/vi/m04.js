// Vietnamese text for m04. Keys match the English module; missing keys fall back to English.
export default {
  title: "Mở rộng quy mô (Scaling)",
  blurb: "Scale up và scale out, server stateless, auto-scaling, và cách từng tầng lớn lên.",
  lessons: {
    "vertical-horizontal": {
      title: "Scale dọc và scale ngang",
      summary: "Mua máy to hơn hay thêm máy: giới hạn, chi phí và cách mỗi kiểu hỏng.",
      learn: ["Scale up (dọc)", "Scale out (ngang)", "Vì sao scale out cần load balancer", "Khi nào chọn kiểu nào"],
    },
    "stateless-services": {
      title: "Service stateless và session",
      summary: "Vì sao app server nên quên mọi thứ giữa các request, và session nên để ở đâu.",
      learn: ["\"State\" nghĩa là gì với một server", "Sticky session và các vấn đề của nó", "Chuyển session sang kho dùng chung", "Token như một lựa chọn khác"],
    },
    "auto-scaling": {
      title: "Auto-scaling",
      summary: "Cho số server chạy theo traffic trong ngày, và những thiết lập giúp việc đó an toàn.",
      learn: ["Scale theo một chỉ số (CPU, request)", "Kích thước fleet tối thiểu và tối đa", "Độ trễ khi scale out và thời gian khởi động", "Tiết kiệm so với fleet cố định"],
    },
    "scaling-components": {
      title: "Mở rộng từng tầng",
      summary: "Web server, app server, cache và database mỗi thứ scale một kiểu. Checklist cho cả bốn.",
      learn: ["Mở rộng tầng web/app", "Mở rộng tầng cache", "Mở rộng tầng database", "Checklist mở rộng"],
    },
  },
};
