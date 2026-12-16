// Vietnamese text for m15. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Độ tin cậy (Reliability)",
  blurb: "Săn single point of failure, rate limit bằng token bucket, và chặn bão retry.",
  lessons: {
    "redundancy-failover": {
      title: "Dự phòng và failover",
      summary: "Săn các single point of failure rồi loại bỏ từng cái, lên tới cả một datacenter.",
      learn: ["Tìm single point of failure", "Failover active-passive và active-active", "Failover và promote database", "Availability zone"],
      steps: [
        {
          title: "Lab: làm hỏng mọi thứ",
          text: "Bắt đầu với thiết kế đơn giản và tắt từng thành phần. Hỏng chỗ nào thì cả site sập? Đó là các **single point of failure** của bạn.\n\nRồi bật thiết kế dự phòng: hai app server ở hai **availability zone**, một database standby. Lại tắt từng thứ, kể cả toàn bộ Zone A.",
          key: "Dự phòng ở mọi tầng, trải qua nhiều miền lỗi (máy → rack → zone → region).",
          lab: {
            title: "Sự cố và cách sửa",
            controls: {
              red: "Thiết kế dự phòng (2 zone, DB standby)",
              kApp: "Tắt App A",
              kCache: "Tắt cache",
              kDb: "Tắt DB primary",
              kZone: "Mất toàn bộ Zone A",
            },
          },
        },
        {
          title: "Failover hoạt động thế nào",
          text: "**Failover** = phát hiện sự cố (mất heartbeat), quyết định (chắc chắn primary cũ đã thật sự chết, để tránh có hai primary: \"split brain\"), rồi chuyển đổi (promote standby, cập nhật DNS hoặc endpoint kết nối).\n\n**Active-passive** giữ một bản dự phòng ấm. **Active-active** chạy cả hai và chia tải, nên không có bước promote, nhưng dữ liệu phải đồng bộ hai chiều. Hãy diễn tập failover thường xuyên, nếu không nó sẽ không chạy khi bạn cần.",
        },
      ],
      metrics: {
        site: "Trạng thái site",
        spof: "SPOF còn lại",
      },
    },
    "rate-limiting": {
      title: "Rate limiting",
      summary: "Bảo vệ service khỏi lũ request, client lạm dụng và script mất kiểm soát bằng token bucket.",
      learn: ["Vì sao cần rate limit", "Token bucket và leaky bucket", "Fixed window và sliding window", "Giới hạn phân tán với Redis; phản hồi 429"],
      steps: [
        {
          title: "Vì sao phải giới hạn?",
          text: "Một script lỗi gửi 400 request mỗi giây, và request của mọi người khác chậm đi hoặc lỗi. Không có giới hạn, một client duy nhất có thể kéo sập dịch vụ dùng chung, vô tình hay cố ý.\n\n**Rate limiter** giới hạn số request mỗi client (người dùng, API key, IP) được gửi trong mỗi khoảng thời gian.",
        },
        {
          title: "Lab: token bucket",
          text: "Mỗi client có một **bucket** token. Mỗi request tiêu một token; token được nạp lại đều đặn tới kích thước bucket. Được phép bùng nổ tới kích thước bucket, nhưng tốc độ dài hạn bị khống chế.\n\nTăng tốc độ của script và xem lượt từ chối hấp thụ nó, trong khi người dùng bình thường không bị ảnh hưởng.",
          key: "Token bucket: cho phép bùng nổ ngắn, khống chế tốc độ trung bình. Hầu hết API gateway dùng nó.",
          lab: {
            title: "Thiết lập bucket",
            controls: {
              cap: "Kích thước bucket (burst)",
              refill: "Tốc độ nạp lại",
              botRate: "Script gửi",
            },
          },
        },
        {
          title: "Thuật toán và giới hạn phân tán",
          text: "Với nhiều API server, server nào cũng cần cùng một góc nhìn về lượng dùng của client. Giữ bộ đếm trong một kho dùng chung như **Redis** (INCR nguyên tử có hết hạn, hoặc một Lua script cho token bucket), hoặc chia cho mỗi server một phần giới hạn cục bộ.\n\nGiới hạn ở nhiều tầng: edge (theo IP), gateway (theo API key), và các endpoint tốn kém (theo người dùng). Luôn trả 429 rõ ràng để client tử tế biết lùi lại.",
          notes: [
            {
              title: "Thuật toán",
              text: "token bucket    cho bùng nổ, khống chế trung bình\nleaky bucket    đầu ra đều đặn\nfixed window    đơn giản; gấp 2 ở biên cửa sổ\nsliding window  chính xác, tốn hơn chút",
            },
          ],
        },
      ],
      metrics: {
        in: "Đến",
        ok: "Được cho qua",
        rej: "Bị từ chối (429)",
        srv: "Tải server",
      },
    },
    "timeouts-retries": {
      title: "Timeout, retry và circuit breaker",
      summary: "Retry làm những trục trặc nhỏ biến mất, cho đến khi nó biến một phút chậm thành sự cố kéo dài cả giờ. Cách retry an toàn.",
      learn: ["Vì sao mọi lời gọi cần timeout", "Bão retry và khuếch đại tải", "Exponential backoff có jitter", "Circuit breaker, bulkhead và suy giảm có kiểm soát"],
      steps: [
        {
          title: "Không timeout = kẹt mãi mãi",
          text: "Payments chậm đi. Order service chờ nó mà không có timeout, nên các thread chồng chất chờ đợi cho tới khi nó không phục vụ được gì, kể cả request không liên quan tới thanh toán. Một dependency chậm lan sự cố ngược lên trên.\n\n**Mọi lời gọi qua mạng cần timeout**, đặt theo p99 bình thường của dependency.",
        },
        {
          title: "Lab: bão retry",
          text: "Payments đang chật vật: 60% lời gọi thất bại. Với 3 lần retry ngay lập tức, mỗi request thành ~2,2 lời gọi, nên tải tăng hơn gấp đôi đúng lúc service yếu nhất. Nó không bao giờ hồi phục. Đó là một **bão retry**.\n\nThêm **backoff có jitter** (chờ 100 ms, 200, 400… cộng chút ngẫu nhiên), một **ngân sách retry**, và một **circuit breaker** ngừng gọi service đang lỗi một lúc và thất bại nhanh.",
          key: "Chỉ retry lời gọi idempotent, có backoff, jitter và ngân sách. Để circuit breaker cho service ốm có chỗ thở mà hồi phục.",
          lab: {
            title: "Hành vi của client",
            controls: {
              r: "Số lần retry mỗi lời gọi lỗi",
              backoff: "Exponential backoff + jitter",
              cb: "Circuit breaker",
              budget: "Ngân sách retry (tối đa thêm 10%)",
            },
          },
        },
        {
          title: "Bulkhead và suy giảm có kiểm soát",
          text: "**Bulkhead**: cho mỗi dependency một connection pool hoặc giới hạn thread riêng, để một payments service chậm chỉ làm cạn pool của chính nó, không phải cả order service.\n\n**Suy giảm có kiểm soát**: khi có thứ sập, làm ít đi thay vì thất bại: hiện gợi ý đã cache, đưa thanh toán vào hàng đợi làm sau, ẩn widget đánh giá. Hãy quyết định các phương án dự phòng này trước khi có sự cố.",
        },
      ],
      metrics: {
        amp: "Tải lên Payments",
        state: "Trạng thái Payments",
        user: "Thanh toán",
      },
    },
  },
  quiz: [
    {
      q: "Hai app server trong cùng một rack dùng chung một nguồn điện. Đâu vẫn là SPOF?",
      o: ["Không có gì", "Rack / nguồn điện", "Thuật toán load balancer", "DNS TTL"],
      e: "Dự phòng phải trải qua các miền lỗi: rack, zone, region.",
    },
    {
      q: "Token bucket kích thước 20, nạp lại 10/s cho phép…",
      o: ["Đúng 10 req/s, không bùng nổ", "Bùng nổ tới 20, rồi trung bình 10/s", "20 req/s mãi mãi", "Bùng nổ không giới hạn"],
      e: "Kích thước bucket quyết định mức bùng nổ; tốc độ nạp quyết định tốc độ dài hạn.",
    },
    {
      q: "Vì sao thêm jitter vào backoff khi retry?",
      o: ["Cho log đẹp hơn", "Để nhiều client không retry đúng cùng một thời điểm", "Để mã hóa request", "Để giảm timeout"],
      e: "Không có jitter, các client đồng bộ với nhau và đánh vào service thành từng đợt.",
    },
    {
      q: "Circuit breaker ở trạng thái mở làm gì?",
      o: ["Retry nhanh hơn", "Cho lời gọi thất bại ngay trong một lúc, rồi gửi request thử", "Tăng gấp đôi năng lực", "Cache mọi phản hồi"],
      e: "Nó bảo vệ cả bên gọi lẫn bên bị gọi và cho dependency hồi phục.",
    },
    {
      q: "Lời gọi nào an toàn để tự động retry?",
      o: ["Tất cả", "Lời gọi idempotent (hoặc có idempotency key)", "Chỉ POST", "Không lời gọi nào"],
      e: "Retry một lời gọi không idempotent có thể trừ tiền hoặc tạo dữ liệu hai lần.",
    },
  ],
};
