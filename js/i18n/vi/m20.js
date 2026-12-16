// Vietnamese text for m20. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Đa region và khôi phục thảm họa",
  blurb: "Region active-passive và active-active, quy định lưu trữ dữ liệu, RPO/RTO và các chiến lược DR.",
  lessons: {
    "multi-region": {
      title: "Chạy nhiều region",
      summary: "Phục vụ người dùng từ nhiều region để giảm latency và sống sót, và đối mặt với bài toán dữ liệu đi kèm.",
      learn: ["Vì sao cần nhiều region", "Định tuyến GeoDNS / anycast", "Region active-passive và active-active", "Nhân bản dữ liệu giữa các region và quy định lưu trữ"],
      steps: [
        {
          title: "Một region",
          text: "Mọi thứ chạy trong một region ở Virginia. Người dùng châu Á mất ~230 ms mỗi round trip, và nếu region gặp sự cố lớn (cloud nào cũng vài năm gặp một lần), bạn sập hoàn toàn.\n\nNhiều **availability zone** bảo vệ khỏi sự cố một datacenter. Nhiều **region** bảo vệ khỏi sự cố cả vùng và đưa bạn lại gần người dùng.",
        },
        {
          title: "Lab: region thứ hai",
          text: "Thử ba chế độ, rồi làm sập us-east ở từng chế độ. **Active-passive** đơn giản nhưng chậm cho châu Á và cần failover. **Active-active đọc** phục vụ lượt đọc tại chỗ còn lượt ghi đi về một leader. **Active-active ghi** nhanh nhất ở mọi nơi nhưng kéo theo xung đột ghi.\n\nMột mẹo phổ biến: cho mỗi người dùng một **region nhà** và giữ lượt ghi của họ ở đó, nên xung đột không thể xảy ra.",
          key: "Đa region chủ yếu là bài toán dữ liệu. Quyết định mỗi phần dữ liệu được ghi ở đâu, và chuyện gì xảy ra khi các region không liên lạc được.",
          lab: {
            title: "Cấu hình đa region",
            controls: {
              m: [
                "Chế độ",
                {
                  ap: "Active-passive (region châu Á là standby)",
                  rr: "Active-active đọc, ghi về Mỹ",
                  aa: "Active-active cả đọc lẫn ghi",
                },
              ],
              kill: "us-east sập",
            },
          },
        },
        {
          title: "Quy định lưu trữ dữ liệu",
          text: "Các luật như GDPR và một số quy định quốc gia yêu cầu một số dữ liệu cá nhân phải ở trong một nước hoặc một vùng. Khi đó bạn **chia theo địa lý**: mỗi region sở hữu dữ liệu người dùng của mình, và chỉ dữ liệu đã ẩn danh hoặc tổng hợp được chia sẻ.\n\nViệc này còn giới hạn phạm vi ảnh hưởng: sự cố ở một region chỉ ảnh hưởng người dùng của region đó.",
        },
      ],
      metrics: {
        mode: "Cấu hình",
        lat: "Latency (người dùng châu Á)",
        outage: "Nếu một region sập",
        data: "Dữ liệu",
      },
    },
    "disaster-recovery": {
      title: "Khôi phục thảm họa: RPO và RTO",
      summary: "Được phép mất bao nhiêu dữ liệu và ngừng bao lâu? Bốn chiến lược DR, từ rẻ đến tức thì.",
      learn: ["RPO và RTO", "Backup & restore, pilot light, warm standby, active-active", "Diễn tập khôi phục", "Backup và replication"],
      steps: [
        {
          title: "Hai con số",
          text: "**RPO** là lượng dữ liệu gần đây bạn chấp nhận mất (tuổi của bản sao tốt gần nhất). **RTO** là thời gian khôi phục được phép. Hệ thống thanh toán có thể cần RPO ≈ 0 và RTO vài phút; một wiki nội bộ chịu được mỗi thứ một ngày.\n\nCon số càng nhỏ càng tốn tiền. Doanh nghiệp đặt ra chúng; kỹ thuật chọn chiến lược đáp ứng được.",
          notes: [
            {
              title: "Xác định trước khi có thảm họa",
              text: "RPO  recovery point objective\n     được mất bao nhiêu dữ liệu\nRTO  recovery time objective\n     được ngừng bao lâu",
            },
          ],
        },
        {
          title: "Lab: bốn chiến lược",
          text: "**Backup & restore**: rẻ nhất, chậm nhất. **Pilot light**: dữ liệu được nhân bản, server tắt cho tới khi cần. **Warm standby**: một bản thu nhỏ của mọi thứ đang chạy, được phóng to khi failover. **Active-active**: cả hai region cùng phục vụ traffic mọi lúc.\n\nPhá hủy region chính với từng chiến lược và so RPO, RTO và chi phí.",
          key: "Một kế hoạch khôi phục chưa diễn tập là một hy vọng, không phải kế hoạch. Hãy diễn tập khôi phục và game day thường xuyên.",
          lab: {
            title: "Chiến lược DR",
            controls: {
              s: [
                "Chiến lược",
                {
                  backup: "Backup & restore",
                  pilot: "Pilot light",
                  warm: "Warm standby",
                  aa: "Active-active",
                },
              ],
              x: "Region chính bị phá hủy",
            },
          },
        },
        {
          title: "Backup không phải replication",
          text: "Replication sao chép **mọi thứ**, kể cả sai lầm: một lệnh `DROP TABLE` vô tình hay ransomware mã hóa dữ liệu tới replica chỉ trong vài mili-giây. Chỉ **backup theo thời điểm**, lưu riêng và bất biến (lý tưởng ở tài khoản và region khác), mới bảo vệ được khỏi chuyện đó.\n\nTheo quy tắc 3-2-1: ba bản sao, hai loại phương tiện, một bản ở nơi khác. Và diễn tập khôi phục.",
        },
      ],
      metrics: {
        s: "Chiến lược",
        rpo: "RPO (dữ liệu mất)",
        rto: "RTO (thời gian ngừng)",
        cost: "Chi phí",
      },
    },
  },
  quiz: [
    {
      q: "Khó khăn chính của active-active ghi giữa các region?",
      o: ["Chi phí DNS", "Lượt ghi xung đột trên cùng dữ liệu ở hai region", "Chứng chỉ TLS", "Quá ít server"],
      e: "Cả hai region đều nhận ghi, nên cập nhật đồng thời phải được gộp hoặc tránh (region nhà, CRDT).",
    },
    {
      q: "RPO đo…",
      o: ["Thời gian khôi phục", "Lượng dữ liệu gần đây có thể bị mất", "Số request mỗi thao tác", "Số replica"],
      e: "Recovery Point Objective: bản sao tốt gần nhất cách đây bao xa.",
    },
    {
      q: "Một kỹ sư vô tình xóa một bảng. Thứ gì cứu bạn?",
      o: ["Replication đồng bộ", "Một read replica", "Một backup theo thời điểm", "Một CDN"],
      e: "Replication sao chép cả lệnh xóa; backup giữ các phiên bản trước đó.",
    },
    {
      q: "Chiến lược DR rẻ nhất nhưng khôi phục lâu nhất?",
      o: ["Active-active", "Warm standby", "Pilot light", "Backup & restore"],
      e: "Bạn dựng lại mọi thứ từ backup, có thể mất vài giờ hoặc vài ngày.",
    },
  ],
};
