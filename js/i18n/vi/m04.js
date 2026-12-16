// Vietnamese text for m04. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Mở rộng quy mô (Scaling)",
  blurb: "Scale up và scale out, server stateless, auto-scaling, và cách từng tầng lớn lên.",
  lessons: {
    "vertical-horizontal": {
      title: "Scale dọc và scale ngang",
      summary: "Mua máy to hơn hay thêm máy: giới hạn, chi phí và cách mỗi kiểu hỏng.",
      learn: ["Scale up (dọc)", "Scale out (ngang)", "Vì sao scale out cần load balancer", "Khi nào chọn kiểu nào"],
      steps: [
        {
          title: "Một server đã đầy",
          text: "Ứng dụng chạy trên một server và traffic đã tăng tới mức CPU 97%. Trang chậm. Bạn có hai lựa chọn.\n\n**Scale up**: thay bằng một máy to hơn. **Scale out**: thêm máy và chia việc.",
        },
        {
          title: "Scale up (dọc)",
          text: "Nhiều CPU, RAM hơn và disk nhanh hơn trong một máy. **Không phải sửa code**, không dính vấn đề của hệ phân tán. Nhờ vậy nó thường là bước đầu đúng đắn hơn bạn nghĩ, nhất là với database.\n\nNhưng máy càng to càng đắt không tương xứng, nâng cấp cần ngừng hệ thống, có trần cứng, và vẫn là **một điểm hỏng duy nhất**.",
        },
        {
          title: "Scale out (ngang)",
          text: "Chạy nhiều server bình thường sau một **load balancer**. Cần thêm năng lực? Thêm một máy. Một máy chết? Số còn lại vẫn phục vụ.\n\nCái giá là độ phức tạp: server không được giữ state quan trọng tại chỗ, và giờ bạn phải vận hành một hệ phân tán.",
          key: "Scale up cho tới khi thấy đau, rồi scale out. App server stateless là thứ dễ scale out nhất trên đời.",
        },
        {
          title: "Lab: so sánh hai cách",
          text: "Tăng năng lực theo cả hai cách và so chi phí cho mỗi 1.000 request mỗi giây. Rồi giả lập một máy hỏng ở từng chế độ.\n\nScale up thắng rõ khi còn nhỏ; scale out thắng về chi phí, trần và khả năng chịu lỗi khi bạn lớn lên.",
          lab: {
            title: "Tăng năng lực",
            controls: {
              mode: [
                "Chiến lược",
                {
                  up: "Scale up: một máy to hơn",
                  out: "Scale out: thêm máy 4 vCPU",
                },
              ],
              n: "Kích thước / số lượng",
              fail: "Một máy hỏng",
            },
          },
        },
      ],
      metrics: {
        cap: "Năng lực",
        cost: "Chi phí / tháng",
        spof: "Một chỗ hỏng =",
        limit: "Trần",
      },
    },
    "stateless-services": {
      title: "Service stateless và session",
      summary: "Vì sao app server nên quên mọi thứ giữa các request, và session nên để ở đâu.",
      learn: ["\"State\" nghĩa là gì với một server", "Sticky session và các vấn đề của nó", "Chuyển session sang kho dùng chung", "Token như một lựa chọn khác"],
      steps: [
        {
          title: "Session giữ trong memory",
          text: "Alice đăng nhập và server A lưu session của cô trong memory của chính nó. Request tiếp theo của cô tới server B, nơi chưa từng biết cô. Cô bị như đã đăng xuất.\n\nServer đang giữ **state** mà chỉ mình nó biết. Điều đó phá vỡ ý tưởng server nào cũng xử lý được request nào.",
        },
        {
          title: "Băng cá nhân: sticky session",
          text: "Load balancer có thể ghim mỗi người dùng vào cùng một server, dựa trên cookie hoặc IP. Đó là **sticky session**.\n\nNó chạy được, nhưng tải trở nên lệch (vài người dùng nặng dồn vào một máy), và khi thu nhỏ hay deploy thì phải đá người dùng ra.",
        },
        {
          title: "Server A chết",
          text: "A sập, hoặc autoscaling gỡ nó đi, hoặc một lần deploy khởi động lại nó. Mọi session trong memory của nó biến mất. Toàn bộ người dùng của nó bị đăng xuất và mất giỏ hàng.\n\nCách sửa thật là làm app server **stateless**: không giữ gì quan trọng trong memory của server giữa các request.",
        },
        {
          title: "Kho session dùng chung",
          text: "Chuyển session sang một kho dùng chung và nhanh như **Redis**. Mọi server tra session theo ID trong cookie. Server nào cũng phục vụ được request nào, và server có thể đến rồi đi.\n\nMột lựa chọn khác là **token** có chữ ký (như JWT) do client mang theo, nên không cần tra cứu gì cả.",
          key: "Server stateless + state nằm trong kho dùng chung (DB, cache, object storage) là pattern khiến scale ngang và autoscaling khả thi.",
        },
      ],
      metrics: {
        login: "Người dùng còn đăng nhập?",
        scale: "Thêm/bớt server được?",
      },
    },
    "auto-scaling": {
      title: "Auto-scaling",
      summary: "Cho số server chạy theo traffic trong ngày, và những thiết lập giúp việc đó an toàn.",
      learn: ["Scale theo một chỉ số (CPU, request)", "Kích thước fleet tối thiểu và tối đa", "Độ trễ khi scale out và thời gian khởi động", "Tiết kiệm so với fleet cố định"],
      steps: [
        {
          title: "Traffic có hình dạng theo ngày",
          text: "Hầu hết ứng dụng vắng vẻ ban đêm và bận rộn buổi tối, thường chênh nhau 5–10 lần. Một fleet cố định tính cho lúc đỉnh sẽ ngồi không phần lớn thời gian lúc 4 giờ sáng, và bạn trả tiền cho từng server ngồi không.\n\n**Auto-scaling** thêm server khi tải tăng và gỡ bớt khi tải giảm.",
        },
        {
          title: "Lab: chạy qua một ngày",
          text: "Kéo giờ từ 04:00 đến 20:00 và xem server xuất hiện. Rồi tắt auto-scaling để thấy fleet cố định ngồi không.\n\nGiữ **tối thiểu hai** để một lần hỏng không bao giờ khiến bạn còn số không.",
          lab: {
            title: "Giờ trong ngày",
            controls: {
              h: "Thời điểm",
              auto: "Bật auto-scaling (mục tiêu 60% CPU)",
              min: "Số server tối thiểu",
            },
          },
        },
        {
          title: "Scale không tức thì",
          text: "Server mới mất vài phút để khởi động, qua health check và làm ấm. Một đợt tăng đột ngột có thể đè bẹp bạn trước khi trợ giúp tới.\n\nCách giảm nhẹ: giữ **dư địa** (nhắm 50–60%, không phải 90%), scale theo **chỉ số đi trước** như tốc độ request, scale trước cho sự kiện đã biết, và làm khởi động nhanh (container, image dựng sẵn).",
          key: "Auto-scaling lo đường cong theo ngày. Dư địa và rate limiting lo đợt tăng đột ngột.",
          notes: [
            {
              title: "Diễn biến một đợt tăng đột ngột",
              text: "0:00  traffic tăng gấp đôi\n1:00  cảnh báo CPU bật (trung bình 1 phút)\n1:30  yêu cầu VM mới\n3:30  app khởi động xong + cache ấm\n→ 3 phút quá tải",
            },
          ],
        },
      ],
      metrics: {
        tr: "Traffic",
        n: "Số server đang chạy",
        util: "CPU trung bình",
        cost: "Chi phí so với fleet cố định",
      },
    },
    "scaling-components": {
      title: "Mở rộng từng tầng",
      summary: "Web server, app server, cache và database mỗi thứ scale một kiểu. Checklist cho cả bốn.",
      learn: ["Mở rộng tầng web/app", "Mở rộng tầng cache", "Mở rộng tầng database", "Checklist mở rộng"],
      steps: [
        {
          title: "Web server và app server",
          text: "App server stateless scale out rất dễ: thêm máy sau load balancer, auto-scale theo CPU hoặc tốc độ request. File tĩnh đưa lên CDN để không bao giờ chạm tới server của bạn.\n\nTầng này hiếm khi là phần khó, miễn là nó stateless.",
        },
        {
          title: "Tầng cache",
          text: "Cache hấp thụ phần lớn lượt đọc để database không phải gánh. Mở rộng nó bằng cách rải key ra nhiều node cache với **consistent hashing**, và nhân bản các key nóng.\n\nCache miss vẫn đánh vào database, nên một cache nguội hoặc hỏng có thể gây stampede (xem module caching).",
        },
        {
          title: "Tầng database",
          text: "Database giữ state nên khó mở rộng nhất. Thứ tự thường gặp: scale **up**, thêm **read replica** cho lượt đọc, rồi **shard** để chia lượt ghi ra nhiều máy.\n\nMỗi bước thêm độ phức tạp, nên chỉ làm khi con số đòi hỏi.",
        },
        {
          title: "Checklist mở rộng",
          text: "Chỉ mở rộng tầng đang thực sự là nút thắt. Đo trước: thêm app server chẳng ích gì nếu database đã bão hòa.\n\nTheo dõi cả chi phí mỗi request. Tắt những gì không còn cần cũng là một phần của mở rộng tốt.",
          key: "Đẩy việc ra rìa (CDN, cache), giữ phần giữa stateless, và đối xử với database cẩn thận nhất.",
          notes: [
            {
              title: "Trước khi mở rộng",
              text: "☐ app server đã stateless?\n☐ file tĩnh đã lên CDN?\n☐ có cache trước các lượt đọc nóng?\n☐ việc chậm đã chuyển sang queue?\n☐ DB: index, rồi replica, rồi shard\n☐ auto-scaling + tối thiểu 2 mỗi zone\n☐ có theo dõi chi phí mỗi request",
            },
          ],
        },
      ],
      metrics: {
        layer: "Tầng",
        how: "Cách mở rộng",
      },
    },
  },
  quiz: [
    {
      q: "Nhược điểm chính khi chỉ scale dọc là gì?",
      o: ["Phải sửa code", "Có trần cứng và vẫn là single point of failure", "Cần load balancer", "Không thể dùng cache"],
      e: "Một máy to có kích thước tối đa, đắt hơn trên mỗi đơn vị, và nếu nó chết thì mọi thứ chết theo.",
    },
    {
      q: "Vì sao sticky session làm auto-scaling khổ sở?",
      o: ["Chúng làm DNS chậm", "Gỡ một server sẽ đăng xuất những người dùng bị ghim vào nó và tải trở nên lệch", "Chúng cần nhiều băng thông hơn", "Chúng tắt HTTPS"],
      e: "State gắn với một server nghĩa là server đó không gỡ đi tự do được.",
    },
    {
      q: "Chỗ tốt nhất để giữ session người dùng trong một ứng dụng scale ngang?",
      o: ["Memory của từng server", "Một kho dùng chung như Redis, hoặc một token có chữ ký", "Một file cục bộ", "Log của load balancer"],
      e: "State dùng chung hoặc do client mang theo cho phép server nào cũng xử lý được request nào.",
    },
    {
      q: "Traffic có thể tăng gấp ba trong một phút. Thứ gì bảo vệ bạn trong lúc server mới khởi động?",
      o: ["Không gì cả, auto-scaling là tức thì", "Dư địa trên các server hiện có và rate limiting", "DNS TTL lớn hơn", "Thêm read replica"],
      e: "Instance mất vài phút mới lên được. Năng lực dư và cắt bớt tải có kiểm soát lấp khoảng trống đó.",
    },
    {
      q: "Thứ tự thường gặp khi mở rộng một database quan hệ?",
      o: ["Shard trước", "Scale up, thêm read replica, rồi shard", "Thêm app server", "Chuyển sang NoSQL trước"],
      e: "Mỗi bước thêm độ phức tạp; chọn bước đơn giản nhất giải quyết được vấn đề đã đo.",
    },
  ],
};
