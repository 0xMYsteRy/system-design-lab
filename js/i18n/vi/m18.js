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
      steps: [
        {
          title: "Batch: job lớn trên dữ liệu đã lưu",
          text: "**Xử lý batch** lưu sự kiện trước, rồi chạy một job trên một khối lớn (giờ trước, ngày trước). **MapReduce** chia việc: các task **map** xử lý từng lát song song, bước **shuffle** gom kết quả theo key, và các task **reduce** tổng hợp chúng.\n\nDễ suy luận, dễ chạy lại khi code có bug, và hiệu quả. Nhưng kết quả chỉ mới bằng lần chạy gần nhất.",
        },
        {
          title: "Stream: xử lý ngay khi xảy ra",
          text: "**Xử lý stream** xử lý từng sự kiện (hoặc một cửa sổ nhỏ các sự kiện) ngay khi nó tới: phát hiện gian lận khi quẹt thẻ, dashboard trực tiếp, gợi ý cập nhật theo từng lượt click.\n\nKết quả tươi mới, nhưng job chạy mãi mãi, phải xử lý sự kiện đến muộn và sai thứ tự, và giữ state phải sống sót qua sự cố.",
        },
        {
          title: "Lab: chọn theo tình huống",
          text: "Chọn từng tình huống. Yêu cầu về độ mới quyết định: nếu cần câu trả lời trong vài giây, dùng stream; nếu không, batch thường rẻ và đơn giản hơn.\n\nNhiều công ty chạy cả hai (**kiến trúc Lambda**) hoặc coi mọi thứ là stream và phát lại lịch sử khi cần (**kiến trúc Kappa**, thường trên Kafka).",
          key: "Hãy hỏi \"câu trả lời cần mới đến mức nào?\" trước khi chọn batch hay stream.",
          lab: {
            title: "Tình huống",
            controls: {
              u: [
                "Nhu cầu",
                {
                  report: "Báo cáo doanh thu hằng tháng",
                  fraud: "Chặn thanh toán thẻ gian lận",
                  train: "Huấn luyện lại mô hình gợi ý mỗi đêm",
                  live: "Danh sách \"đang thịnh hành\" trực tiếp",
                },
              ],
            },
          },
        },
      ],
      metrics: {
        mode: "Chế độ",
        fresh: "Độ mới của kết quả",
        cost: "Chi phí / độ phức tạp",
      },
    },
    "stream-windows": {
      title: "Stream: window, watermark và sự kiện đến muộn",
      summary: "Đếm \"lượt click mỗi phút\" nghe dễ, cho đến khi sự kiện đến muộn và sai thứ tự.",
      learn: ["Event time và processing time", "Window tumbling, sliding và session", "Watermark", "Xử lý sự kiện đến muộn"],
      steps: [
        {
          title: "Event time và processing time",
          text: "Mỗi sự kiện có **event time** (lúc nó xảy ra) và **processing time** (lúc job của bạn thấy nó). Điện thoại mất mạng, mạng retry, partition chậm, nên sự kiện đến muộn và sai thứ tự.\n\nĐể đếm đúng \"số click từ 12:00 đến 12:01\", bạn phải gom theo event time và quyết định chờ bao lâu.",
          notes: [
            {
              text: "click lúc 12:00:58 (event time) → tới lúc 12:03:10 (điện thoại đang trong hầm)",
            },
          ],
        },
        {
          title: "Lab: watermark",
          text: "**Watermark** là ước tính của job rằng \"sẽ không còn sự kiện nào cũ hơn T tới nữa\". Khi watermark vượt qua điểm cuối của một cửa sổ, kết quả của cửa sổ đó được phát ra.\n\nKéo thử: chờ ngắn cho số đếm nhanh nhưng thiếu; chờ lâu thì chính xác nhưng chậm. Cửa sổ **tumbling** không chồng lên nhau, **sliding** thì có, **session** đóng lại sau một khoảng không hoạt động.",
          key: "Streaming là đánh đổi giữa độ đầy đủ và latency. Hãy làm nó tường minh bằng watermark và một chính sách cho dữ liệu đến muộn.",
          lab: {
            title: "Thiết lập cửa sổ",
            controls: {
              w: [
                "Loại cửa sổ",
                {
                  tumbling: "Tumbling (cố định, không chồng)",
                  sliding: "Sliding (chồng lên nhau)",
                  session: "Session (theo khoảng nghỉ)",
                },
              ],
              wm: "Watermark: chờ sự kiện đến muộn",
            },
          },
        },
      ],
      metrics: {
        win: "Cửa sổ",
        wait: "Chờ sự kiện tới muộn",
        dropped: "Sự kiện muộn bị bỏ",
        delay: "Độ trễ kết quả",
      },
    },
    "event-sourcing-cqrs": {
      title: "Event sourcing, CQRS và CDC",
      summary: "Lưu mọi thay đổi dưới dạng sự kiện, dựng read model từ đó, và đẩy thay đổi của database tới mọi nơi khác.",
      learn: ["Event sourcing", "CQRS: tách model ghi và model đọc", "Change data capture (CDC)", "Dựng lại dữ liệu dẫn xuất"],
      steps: [
        {
          title: "Event sourcing",
          text: "Thay vì chỉ lưu số dư hiện tại, hãy lưu **mọi thay đổi** dưới dạng sự kiện bất biến: Mở tài khoản, Nạp 100, Rút 30. Trạng thái hiện tại được suy ra bằng cách phát lại các sự kiện.\n\nBạn có một nhật ký kiểm toán hoàn hảo, trả lời được \"số dư thứ Ba tuần trước là bao nhiêu?\", và sửa được bug bằng cách phát lại với code đã sửa.",
          notes: [
            {
              title: "Tài khoản 42",
              text: "1 Mở tài khoản   số dư 0\n2 Nạp 100        số dư 100\n3 Rút 30         số dư 70",
            },
          ],
        },
        {
          title: "CQRS: nhiều read model",
          text: "**CQRS** (Command Query Responsibility Segregation) tách việc ghi khỏi việc đọc. Lệnh đi qua write model; truy vấn đánh vào các **read model** được dựng riêng cho chúng: một bảng số dư, một index tìm kiếm, một kho analytics, mỗi cái được nuôi bằng các sự kiện.\n\nMỗi read model có thể mở rộng, thay đổi hoặc **dựng lại từ đầu** bằng cách phát lại log. Cái giá: read model là eventually consistent và có thêm nhiều máy móc.",
        },
        {
          title: "Change data capture",
          text: "Chưa sẵn sàng cho event sourcing toàn phần? **CDC** đọc chính log replication của database và biến mỗi lần insert/update/delete thành một sự kiện, không cần sửa app.\n\nĐó là cách đáng tin để giữ index tìm kiếm, cache, kho dữ liệu hay service khác đồng bộ với database, thay vì \"ghi kép\" từ app rồi lệch nhau dần.",
          key: "Một nguồn sự thật, nhiều view dẫn xuất được nuôi bằng một log. Nếu một view sai, dựng lại nó từ log.",
        },
      ],
      metrics: {
        truth: "Nguồn sự thật",
        views: "Read model",
      },
    },
  },
  quiz: [
    {
      q: "Chặn một thanh toán thẻ gian lận trước khi nó hoàn tất cần…",
      o: ["Một job batch mỗi đêm", "Xử lý stream", "Một báo cáo hằng tháng", "Một data lake lớn hơn"],
      e: "Quyết định phải được đưa ra trong vài mili-giây sau sự kiện.",
    },
    {
      q: "Watermark đại diện cho điều gì?",
      o: ["Thông báo bản quyền", "Ước tính của job rằng mọi sự kiện tới thời điểm T đã đến", "Throughput tối đa", "Offset của Kafka"],
      e: "Khi watermark vượt qua điểm cuối cửa sổ, cửa sổ đó được phát ra.",
    },
    {
      q: "Trong event sourcing, nguồn sự thật là…",
      o: ["Bảng snapshot mới nhất", "Log sự kiện chỉ ghi nối", "Cache", "Index tìm kiếm"],
      e: "Trạng thái hiện tại được suy ra bằng cách phát lại sự kiện.",
    },
    {
      q: "Cách tốt nhất để giữ Elasticsearch đồng bộ với Postgres?",
      o: ["App ghi vào cả hai (ghi kép)", "Change data capture từ WAL của Postgres", "Chỉ sao chép toàn bộ mỗi đêm", "Xuất dữ liệu thủ công"],
      e: "CDC bắt mọi thay đổi đã commit theo đúng thứ tự, không bị lệch như ghi kép.",
    },
  ],
};
