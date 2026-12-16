// Vietnamese text for m05. Keys match the English module; missing keys fall back to English.
export default {
  title: "Cân bằng tải (Load Balancing)",
  blurb: "Health check, load balancer dự phòng, sáu thuật toán đua với nhau, L4 và L7.",
  lessons: {
    "lb-basics": {
      title: "Cơ bản về load balancer",
      summary: "Chia traffic, né server hỏng nhờ health check, và tránh để chính load balancer thành single point of failure.",
      learn: ["Load balancer làm gì", "Health check", "Active-passive và active-active", "Load balancer phần cứng và phần mềm"],
    },
    "lb-algorithms": {
      title: "Các thuật toán cân bằng tải",
      summary: "Round robin, weighted, least connections, least response time, IP hash và random, chạy đua trên cùng một luồng traffic.",
      learn: ["Mỗi thuật toán chọn server thế nào", "Vì sao round robin chật vật khi server không đều", "Least connections và least response time", "Khi nào IP hash có ích, khi nào gây hại"],
    },
    "l4-vs-l7": {
      title: "Layer 4 và Layer 7, TLS và draining",
      summary: "Cân bằng theo kết nối hay theo request HTTP, terminate TLS, và rút server ra mà không làm rớt người dùng.",
      learn: ["Cân bằng L4 (TCP) và L7 (HTTP)", "Định tuyến theo path và header", "TLS termination", "Connection draining"],
    },
  },
};
