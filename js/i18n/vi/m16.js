// Vietnamese text for m16. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Khả năng quan sát (Observability)",
  blurb: "Log, metric và trace, SLO và cảnh báo theo burn rate, và học từ sự cố.",
  lessons: {
    "logs-metrics-traces": {
      title: "Log, metric và trace",
      summary: "Ba tín hiệu để hiểu một hệ thống đang chạy, và tín hiệu nào trả lời câu hỏi nào.",
      learn: ["Metric: con số theo thời gian", "Log: sự kiện có chi tiết", "Distributed trace xuyên các service", "Correlation ID"],
      steps: [
        {
          title: "Metric",
          text: "**Metric** là những con số rẻ được lấy mẫu theo thời gian: tốc độ request, tỉ lệ lỗi, latency theo percentile, CPU, độ sâu queue. Dashboard và cảnh báo được xây trên chúng.\n\nBắt đầu với **RED** cho mọi service (Rate, Errors, Duration) và **USE** cho tài nguyên (Utilisation, Saturation, Errors).",
        },
        {
          title: "Log",
          text: "**Log** ghi lại từng sự kiện với đầy đủ chi tiết. Hãy làm chúng **có cấu trúc** (JSON có các trường), kèm request ID hoặc trace ID, và đừng bao giờ log secret hay dữ liệu cá nhân bạn không cần.\n\nLog là tín hiệu chi tiết nhất và cũng đắt nhất khi lưu ở quy mô lớn, nên hãy lấy mẫu các log debug ồn ào.",
          notes: [
            {
              text: "{\"level\":\"error\",\"trace\":\"7f3a\",\"order\":812,\"msg\":\"card declined\"}",
            },
          ],
        },
        {
          title: "Distributed trace",
          text: "Một **trace** theo dõi một request qua mọi service. Mỗi chặng là một **span** có thời điểm bắt đầu và thời lượng, nối với nhau bằng trace ID truyền qua header (OpenTelemetry chuẩn hóa việc này).\n\nBiểu đồ thác nước cho thấy ngay service nào ngốn thời gian, điều mà log của riêng một service không thể cho biết.",
          notes: [
            {
              title: "Trace 7f3a (thác nước)",
              text: "gateway   ████████████████████ 1,920 ms\n orders    ███████████████████  1,880 ms\n  fraud     █████████████████    1,710 ms  ← đây\n  payments              ██        150 ms",
            },
          ],
        },
        {
          title: "Lab: tín hiệu nào?",
          text: "Chọn từng triệu chứng và xem tín hiệu nào trả lời nhanh nhất. Trên thực tế bạn di chuyển qua lại: một cảnh báo **metric** bật lên, một **trace** chỉ ra service nào, **log** của trace ID đó cho biết vì sao.",
          key: "Truyền một trace ID qua mọi service và đưa nó vào mọi dòng log. Nó buộc cả ba tín hiệu lại với nhau.",
          lab: {
            title: "Điều tra",
            controls: {
              s: [
                "Triệu chứng",
                {
                  slow: "p99 của thanh toán từ 200 ms lên 2 s",
                  errors: "Tỉ lệ lỗi vọt lên 5% lúc 14:02",
                  why: "Một khách hàng nói đơn của họ bị lỗi",
                },
              ],
            },
          },
        },
      ],
      metrics: {
        sig: "Tín hiệu tốt nhất",
        q: "Trả lời được",
      },
    },
    "slos-alerting": {
      title: "SLI, SLO, cảnh báo và postmortem",
      summary: "Định nghĩa \"đang chạy tốt\" bằng con số, cảnh báo khi đốt error budget, và học từ mọi sự cố.",
      learn: ["SLI, SLO và SLA", "Cảnh báo theo tốc độ đốt error budget", "Cảnh báo theo triệu chứng, không theo nguyên nhân", "Postmortem không đổ lỗi"],
      steps: [
        {
          title: "SLI, SLO, SLA",
          text: "**SLI** (chỉ số) là một phép đo hành vi tốt, như \"tỉ lệ request thành công dưới 300 ms\". **SLO** (mục tiêu) là đích nội bộ: 99,9% trong 30 ngày. **SLA** là hợp đồng với khách hàng, thường lỏng hơn SLO, có kèm tiền phạt.\n\nKhoảng cách giữa 100% và SLO là **error budget**.",
          notes: [
            {
              text: "SLI: tốt/tổng đo được · SLO: mục tiêu 99,9% / 30 ngày · SLA: hợp đồng kèm phạt",
            },
          ],
        },
        {
          title: "Lab: cảnh báo theo burn rate",
          text: "**Burn rate** là tốc độ bạn tiêu error budget: 1× là tiêu vừa hết trong 30 ngày. Burn 14× làm cạn nó trong khoảng hai ngày, nên phải gọi người trực. Burn 2× là một ticket xử lý trong giờ làm việc.\n\nThử 0,5% lỗi trong 2 giờ, rồi 5% trong 1 giờ.",
          key: "Cảnh báo theo triệu chứng người dùng thấy (SLO burn), không phải mọi lần CPU nhảy vọt. Mỗi lần gọi người trực phải cần một con người, ngay lập tức.",
          lab: {
            title: "Tỉ lệ lỗi hiện tại",
            controls: {
              err: "Request lỗi ngay lúc này",
              hours: "Kéo dài bao lâu",
            },
          },
        },
        {
          title: "Sự cố và postmortem",
          text: "Trong sự cố, một người điều phối, những người khác điều tra, và có người lo liên lạc với người dùng. **Giảm thiệt hại trước** (rollback, failover, cắt bớt tải), chẩn đoán sau.\n\nSau đó, viết **postmortem không đổ lỗi**: tập trung vào cách hệ thống đã để sự cố xảy ra, không phải ai đã bấm nút. Các đầu việc hành động là cách độ tin cậy thực sự được cải thiện.",
          notes: [
            {
              title: "Postmortem không đổ lỗi",
              text: "diễn biến · ảnh hưởng · các nguyên nhân gốc (số nhiều)\nđiều gì làm tốt · điều gì là may mắn\nđầu việc có người chịu trách nhiệm và hạn chót",
            },
          ],
        },
      ],
      metrics: {
        slo: "SLO",
        burn: "Burn rate",
        left: "Ngân sách còn lại (30 ngày)",
        page: "Gọi người trực?",
      },
    },
  },
  quiz: [
    {
      q: "Latency p99 tăng gấp đôi và bạn cần biết service nào trong 8 service là thủ phạm. Tín hiệu tốt nhất?",
      o: ["Metric CPU", "Một distributed trace", "Access log của gateway", "Một SLA"],
      e: "Trace cho thấy thời gian ở từng service của một request.",
    },
    {
      q: "Thứ gì buộc log, metric và trace lại với nhau?",
      o: ["Một database dùng chung", "Một trace/correlation ID truyền qua mọi lời gọi", "Cùng màu dashboard", "NTP"],
      e: "Có một ID trong mọi dòng log và span, bạn nhảy qua lại giữa các tín hiệu được.",
    },
    {
      q: "SLO 99,9% trong 30 ngày; tỉ lệ lỗi hiện tại 1,44%. Burn rate?",
      o: ["1,4×", "14,4×", "144×", "0,14×"],
      e: "1,44% ÷ ngân sách 0,1% = 14,4×: ngân sách cả tháng hết trong khoảng 2 ngày.",
    },
    {
      q: "Cảnh báo nào là thực hành tốt?",
      o: ["CPU > 70% trên bất kỳ máy nào", "Error budget của thanh toán đang cháy nhanh", "Disk > 50%", "Mọi dòng log có WARN"],
      e: "Cảnh báo theo triệu chứng người dùng thấy; nguyên nhân thuộc về dashboard.",
    },
  ],
};
