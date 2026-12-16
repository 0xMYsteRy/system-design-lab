// Vietnamese text for m12. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Giao tiếp giữa các thành phần",
  blurb: "Kiểu API, message queue, pub/sub và đảm bảo giao nhận, và các giao thức real-time.",
  lessons: {
    "api-styles": {
      title: "REST, gRPC và GraphQL",
      summary: "Ba cách để client và service nói chuyện, cùng những thói quen thiết kế API quan trọng khi lớn.",
      learn: ["Resource và verb trong REST", "GraphQL: hỏi đúng thứ mình cần", "gRPC giữa các service", "Phân trang, versioning và idempotency key"],
    },
    "message-queues": {
      title: "Message queue",
      summary: "Đưa việc chậm vào hàng đợi, để worker xử lý dần, và hấp thụ đột biến mà không rớt request.",
      learn: ["Producer, queue và consumer", "Tách rời và san tải", "Tồn đọng khi consumer không theo kịp", "Mở rộng consumer"],
    },
    "pubsub-delivery": {
      title: "Pub/sub, đảm bảo giao nhận và DLQ",
      summary: "Một sự kiện tới nhiều subscriber, \"at-least-once\" thực sự nghĩa là gì, và message độc đi đâu.",
      learn: ["Point-to-point và publish-subscribe", "At-most / at-least / exactly-once", "Consumer idempotent", "Dead letter queue; Kafka, RabbitMQ và SQS"],
    },
    "realtime-updates": {
      title: "Real-time: polling, SSE và WebSocket",
      summary: "Push và pull, và bốn cách đưa tin lên màn hình ngay khi nó xảy ra.",
      learn: ["Mô hình push và pull", "Short polling và long polling", "Server-Sent Events", "WebSocket và chi phí khi mở rộng"],
    },
  },
};
