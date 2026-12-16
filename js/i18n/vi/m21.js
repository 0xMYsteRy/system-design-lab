// Vietnamese text for m21. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Chủ đề chuyên sâu",
  blurb: "Cell và shuffle sharding, tail latency ở quy mô lớn, và phục vụ LLM.",
  lessons: {
    "cells-shuffle-sharding": {
      title: "Cell và shuffle sharding",
      summary: "Giới hạn phạm vi ảnh hưởng: chia hệ thống thành các cell độc lập, và cho mỗi khách hàng một tổ hợp server riêng.",
      learn: ["Phạm vi ảnh hưởng (blast radius)", "Kiến trúc dựa trên cell", "Shuffle sharding chống tenant độc hại", "Cô lập nhiều tenant"],
    },
    "tail-latency": {
      title: "Tail latency ở quy mô lớn",
      summary: "Khi một request tỏa ra 100 server, server chậm nhất quyết định. Vì sao p99 chi phối, và hedged request.",
      learn: ["Fan-out khuếch đại tail latency", "Xác suất một lời gọi bị chậm", "Hedged request và tied request", "Các mẹo khác để thuần hóa tail"],
    },
    "llm-serving": {
      title: "Phục vụ LLM và hệ thống AI",
      summary: "GPU, batching, KV cache và retrieval: thiết kế hệ thống đằng sau một trợ lý chat.",
      learn: ["Vì sao phục vụ LLM khác biệt", "Continuous batching: throughput và latency", "KV cache và giới hạn bộ nhớ", "RAG: retrieval-augmented generation"],
    },
  },
};
