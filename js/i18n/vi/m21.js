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
      steps: [
        {
          title: "Một fleet khổng lồ",
          text: "Mọi khách hàng dùng chung một fleet. Một khách hàng bắt đầu gửi request làm sập server, hoặc một lần đẩy cấu hình lỗi được phát hành. Mọi khách hàng cùng bị ảnh hưởng một lúc.\n\n**Phạm vi ảnh hưởng** (blast radius) của bất kỳ sự cố nào là cả hệ thống. Ở quy mô lớn, điều đó không chấp nhận được.",
        },
        {
          title: "Lab: cell và shuffle sharding",
          text: "**Cell**: chia hệ thống thành vài bản sao hoàn chỉnh, độc lập, mỗi bản phục vụ một lát khách hàng cố định. Một sự cố, một lần deploy lỗi hay một khách hàng độc hại bị khoanh lại trong một cell.\n\n**Shuffle sharding** đi xa hơn: mỗi khách hàng nhận một tổ hợp nhỏ ngẫu nhiên các worker. Hai khách hàng hiếm khi trùng hẳn cùng một tổ hợp, nên một khách hàng xấu gần như không làm hại ai khác.",
          key: "Ở quy mô lớn, hãy thiết kế cho phạm vi ảnh hưởng nhỏ: cell, shuffle sharding, và deploy từng cell một.",
          lab: {
            title: "Thiết kế cô lập",
            controls: {
              m: [
                "Thiết kế",
                {
                  cells: "Cell: mỗi khách hàng ở 1 trong 3 cell (2 worker mỗi cell)",
                  shuffle: "Shuffle sharding: mỗi khách hàng nhận 2 worker ngẫu nhiên trong 6",
                },
              ],
            },
          },
        },
      ],
      metrics: {
        mode: "Thiết kế",
        hit: "Số khách hàng bị ảnh hưởng",
      },
    },
    "tail-latency": {
      title: "Tail latency ở quy mô lớn",
      summary: "Khi một request tỏa ra 100 server, server chậm nhất quyết định. Vì sao p99 chi phối, và hedged request.",
      learn: ["Fan-out khuếch đại tail latency", "Xác suất một lời gọi bị chậm", "Hedged request và tied request", "Các mẹo khác để thuần hóa tail"],
      steps: [
        {
          title: "Lab: fan-out và hedging",
          text: "Mỗi server lá trả lời trong 10 ms, nhưng 1% số lần mất trọn một giây (GC pause, hàng xóm ồn ào). Một server: người dùng hiếm khi để ý. Một lượt tìm kiếm hỏi **100** server phải chờ cái chậm nhất, nên **63%** request của người dùng bị chậm.\n\nBật **hedged request**: nếu một shard chưa trả lời khi tới mốc p95 của nó, gửi cùng request tới một replica và dùng câu trả lời nào về trước.",
          key: "Khi fan-out lớn, p99 của mỗi server trở thành trung vị của người dùng. Hãy thuần hóa phần đuôi, đừng chỉ tinh chỉnh số trung bình.",
          lab: {
            title: "Fan-out",
            controls: {
              n: "Số server mỗi request chạm tới",
              hedge: "Hedged request (gửi lại tới replica sau p95)",
            },
          },
        },
        {
          title: "Thêm mẹo cho phần đuôi",
          text: "Công cụ tìm kiếm thường trả về kết quả **đủ tốt**: nếu 2 trên 100 shard bị muộn, trả lời luôn mà không cần chúng. **Tied request** gửi tới hai replica cùng lúc và hủy bên thua. Giữ việc nền (compaction, job batch) tránh xa các máy nhạy cảm với latency, và giảm fan-out khi có thể.\n\nLối nghĩ này đến từ bài báo \"The Tail at Scale\" của Google, tài liệu bắt buộc phải đọc cho thiết kế cấp Staff.",
          notes: [
            {
              title: "Bộ công cụ thuần hóa phần đuôi",
              text: "hedged / tied request\nít tầng fan-out hơn (shard lớn hơn)\nkết quả đủ tốt: bỏ qua kẻ đến muộn\nqueue riêng cho việc chậm\nưu tiên traffic tương tác",
            },
          ],
        },
      ],
      metrics: {
        fan: "Fan-out",
        pslow: "Request dính server chậm",
        p99: "p99 người dùng thấy",
      },
    },
    "llm-serving": {
      title: "Phục vụ LLM và hệ thống AI",
      summary: "GPU, batching, KV cache và retrieval: thiết kế hệ thống đằng sau một trợ lý chat.",
      learn: ["Vì sao phục vụ LLM khác biệt", "Continuous batching: throughput và latency", "KV cache và giới hạn bộ nhớ", "RAG: retrieval-augmented generation"],
      steps: [
        {
          title: "Khác với một API thông thường",
          text: "Một request LLM có thể mất vài giây và sinh đầu ra **từng token một**, stream về cho người dùng. Nó chạy trên GPU đắt đỏ, memory của GPU giữ trọng số mô hình cộng một **KV cache** cho mỗi cuộc hội thoại đang hoạt động.\n\nNên mục tiêu thiết kế thay đổi: tối đa hóa mức sử dụng GPU, stream token thật nhanh, và rate limit theo **token**, không theo request.",
        },
        {
          title: "Lab: batching",
          text: "GPU tính toán ma trận rất nhanh nhưng việc sinh token bị giới hạn bởi việc đọc trọng số từ memory. Phục vụ nhiều request trong cùng một **batch** tái dùng mỗi lần đọc cho nhiều người dùng. **Continuous batching** thêm và bớt request khỏi batch ở mỗi bước.\n\nTăng kích thước batch và xem throughput và chi phí cải thiện, rồi tăng độ dài ngữ cảnh cho tới khi **KV cache** hết memory.",
          key: "Phục vụ LLM là bài toán memory: trọng số + KV cache phải vừa trên GPU. Batching đổi một chút latency lấy rất nhiều throughput.",
          lab: {
            title: "Bộ lập lịch",
            controls: {
              b: "Số request gộp chung một batch mỗi GPU",
              ctx: "Độ dài ngữ cảnh trung bình",
            },
          },
        },
        {
          title: "RAG: trả lời từ dữ liệu của bạn",
          text: "**Retrieval-augmented generation**: biến câu hỏi thành embedding, tìm những đoạn tài liệu giống nhất trong **vector database**, và đưa chúng vào prompt. Mô hình trả lời từ dữ liệu của bạn mà không cần huấn luyện lại, và có thể dẫn nguồn.\n\nXung quanh nó là các thành phần thiết kế hệ thống quen thuộc: cache cho prompt lặp lại, queue cho job dài, hạn mức token theo từng tenant, và đánh giá, giám sát chất lượng câu trả lời.",
        },
      ],
      metrics: {
        batch: "Kích thước batch",
        tput: "Token / s mỗi GPU",
        ttft: "Thời gian tới token đầu",
        cost: "Chi phí mỗi 1M token",
      },
    },
  },
  quiz: [
    {
      q: "Mục tiêu chính của kiến trúc dựa trên cell là gì?",
      o: ["Giảm latency", "Giới hạn phạm vi ảnh hưởng của sự cố và deploy lỗi", "Ít server hơn", "Code đơn giản hơn"],
      e: "Các cell độc lập khoanh sự cố trong một lát khách hàng.",
    },
    {
      q: "Mỗi server chậm 1% số lần. Một request chạm 100 server bị chậm khoảng…",
      o: ["1% số lần", "10% số lần", "63% số lần", "100% số lần"],
      e: "1 − 0,99^100 ≈ 0,63.",
    },
    {
      q: "Hedged request làm gì?",
      o: ["Retry sau timeout 30 s", "Gửi bản trùng tới replica khác nếu bản đầu chậm, dùng câu trả lời về trước", "Cache request", "Bỏ request chậm"],
      e: "Nó cắt phần đuôi với cái giá vài phần trăm tải thêm.",
    },
    {
      q: "Vì sao continuous batching tăng throughput của LLM?",
      o: ["Nó bỏ qua token", "Mỗi lần đọc qua trọng số mô hình phục vụ nhiều request cùng lúc", "Nó dùng CPU", "Nó rút ngắn prompt"],
      e: "Việc sinh token bị giới hạn bởi băng thông memory; batching chia sẻ lượt đọc trọng số cho nhiều người dùng.",
    },
  ],
};
