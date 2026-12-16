// Vietnamese text for m01. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Cách tiếp cận một bài thiết kế",
  blurb: "Một request thực sự đi qua những đâu, latency và percentile, và phương pháp cho mọi câu hỏi thiết kế.",
  lessons: {
    "request-travels": {
      title: "Một request đi qua những đâu",
      summary: "Từ lúc gõ URL đến khi thấy trang: từng chặng, và mili-giây bị tốn ở đâu.",
      learn: ["DNS, TCP, TLS và HTTP mỗi thứ làm gì", "Vì sao số vòng round trip quyết định latency", "Cache DNS và tái dùng kết nối giúp tiết kiệm thời gian thế nào"],
      steps: [
        {
          title: "Bạn nhấn Enter",
          text: "Bạn gõ **shop.example.com** và nhấn Enter. Trước khi byte đầu tiên của trang tới nơi, trình duyệt phải tìm server, mở kết nối, bảo mật kết nối, xin trang và chờ server làm việc.\n\nMỗi việc đó là một chuyến đi riêng qua mạng. Hãy xem từng chuyến một.",
          key: "Phần lớn thời gian của một request web là **chờ mạng**, không phải tính toán.",
          notes: [
            {
              title: "Câu hỏi",
              text: "Trình duyệt chỉ biết tên:\n  shop.example.com\nMáy tính định tuyến bằng địa chỉ IP.\nViệc đầu tiên: tìm địa chỉ.",
            },
          ],
        },
        {
          title: "DNS: từ tên ra địa chỉ",
          text: "Trình duyệt hỏi **DNS resolver**: \"địa chỉ IP của shop.example.com là gì?\" Resolver có thể hỏi tiếp các DNS server khác (root, .com, DNS của chính domain) rồi cache câu trả lời trong thời gian **TTL**.\n\nLần tra cứu đầu có thể mất vài chục mili-giây. Khi câu trả lời đã được cache trên máy bạn, gần như không tốn thời gian.",
          key: "DNS là một cuốn danh bạ khổng lồ, phân tán và có cache. TTL quyết định một câu trả lời cũ được sống bao lâu.",
          notes: [
            {
              title: "Câu trả lời DNS",
              text: "shop.example.com\n  → 93.184.216.34  (TTL 300s)",
            },
          ],
        },
        {
          title: "TCP: mở kết nối",
          text: "Có địa chỉ rồi, trình duyệt mở một **kết nối TCP**: bắt tay ba bước (SYN, SYN-ACK, ACK). Việc này tốn trọn một **round trip** (RTT) trước khi gửi được dữ liệu.\n\nNếu server ở xa, chẳng hạn RTT 150 ms khi đi xuyên đại dương, riêng bước này đã mất 150 ms.",
          notes: [
            {
              text: "SYN → SYN-ACK → ACK   (1 round trip)",
            },
          ],
        },
        {
          title: "TLS: giữ bí mật",
          text: "Với HTTPS, hai bên chạy tiếp **bắt tay TLS**: thống nhất khóa và kiểm tra chứng chỉ của server. TLS 1.3 cần thêm một round trip (TLS cũ cần hai).\n\nGiờ kết nối đã được mã hóa và trình duyệt mới gửi được request.",
          key: "Trước byte HTTP đầu tiên, một kết nối HTTPS mới đã tốn **khoảng 2 round trip**.",
          notes: [
            {
              text: "TLS 1.3: thống nhất khóa sau thêm 1 round trip",
            },
          ],
        },
        {
          title: "HTTP: hỏi và chờ",
          text: "Trình duyệt gửi **GET /**. Web server chạy code, truy vấn **database**, dựng HTML rồi gửi về. Thêm một round trip nữa cộng với thời gian server tự xử lý.\n\nSau đó trình duyệt đọc HTML, phát hiện thêm file (CSS, JS, ảnh) và lặp lại phần lớn quá trình cho từng file, thường trên cùng một kết nối.",
        },
        {
          title: "Lab: thời gian đi đâu hết?",
          text: "Kéo **round-trip time** lên 150 ms (người dùng ở châu lục khác) và xem tổng thời gian. Rồi bật **DNS đã cache** và **tái dùng kết nối**.\n\nĐể ý xem bao nhiêu lần chính mạng, chứ không phải server, là phần lớn nhất.",
          key: "Muốn nhanh cho người dùng ở xa: **ít round trip hơn** (keep-alive, HTTP/2 và 3) và **round trip ngắn hơn** (một CDN gần họ).",
          lab: {
            title: "Thay đổi mạng",
            controls: {
              rtt: "Round-trip time (khoảng cách)",
              srv: "Server xử lý",
              dnsCached: "Câu trả lời DNS đã được cache",
              reuse: "Tái dùng kết nối đang mở (keep-alive)",
            },
          },
        },
      ],
      metrics: {
        dns: "Tra cứu DNS",
        conn: "Thiết lập TCP + TLS",
        srv: "Server xử lý",
        total: "Tổng thời gian",
      },
    },
    "latency-throughput": {
      title: "Latency, Throughput và Percentile",
      summary: "Một request nhanh đến đâu so với xử lý được bao nhiêu request, và vì sao server bận lại chậm đột ngột.",
      learn: ["Latency và throughput", "Vì sao p99 quan trọng hơn trung bình", "Mức sử dụng làm hàng đợi bùng nổ thế nào", "Định luật Little"],
      steps: [
        {
          title: "Hai loại tốc độ khác nhau",
          text: "**Latency** là một request mất bao lâu. **Throughput** là hệ thống hoàn thành bao nhiêu request mỗi giây.\n\nHình ảnh đường cao tốc rất hợp: latency là thời gian một chiếc xe đi hết đường, throughput là số xe mỗi giờ. Thêm làn làm tăng throughput mà không chiếc xe nào chạy nhanh hơn.",
          notes: [
            {
              text: "Latency    = thời gian cho MỘT request\nThroughput = số request xong mỗi giây",
            },
          ],
        },
        {
          title: "Số trung bình che giấu nỗi đau",
          text: "Sắp xếp thời gian của mọi request rồi đọc theo vị trí: **p50** là điểm giữa, **p99** là mốc mà 99% request nhanh hơn.\n\nSố trung bình có thể trông ổn trong khi cứ 100 người lại có 1 người chờ vài giây. Một trang gọi 50 lần xuống backend sẽ dính p99 chậm ở **hầu hết** lần tải trang.",
          key: "Đặt mục tiêu theo percentile: \"p99 dưới 200 ms\", không phải \"trung bình dưới 50 ms\".",
          notes: [
            {
              title: "1.000 request xếp theo thời gian",
              text: "p50 (trung vị)  20 ms   một nửa nhanh hơn\np90              30 ms\np99             150 ms   1/100 chậm hơn\ntrung bình       26 ms   trông vẫn ổn!",
            },
          ],
        },
        {
          title: "Hàng đợi: sự chờ đợi đến từ đâu",
          text: "Một server chỉ làm được chừng ấy việc cùng lúc. Khi request đến nhanh hơn tốc độ xử lý, chúng phải chờ trong **hàng đợi**. Thời gian xếp hàng cộng thẳng vào latency.\n\nCon số then chốt là **mức sử dụng** (utilization): server bận bao nhiêu phần trăm thời gian. Ở 50% hiếm ai phải chờ. Ở 95% gần như ai cũng phải chờ.",
        },
        {
          title: "Lab: đẩy tải lên",
          text: "Kéo tải từ 25 lên 45 request mỗi giây trên một server. Mức sử dụng đi từ 50% lên 90%, nhưng p99 tăng gần **năm lần**.\n\nRồi thêm server thứ hai và xem latency giảm lại, dù tải vẫn vậy.",
          key: "Hãy để server chạy ở **50–70% mức sử dụng**. 20% công suất cuối cùng phải trả bằng rất nhiều latency.",
          lab: {
            title: "Đặt tải lên server 20 ms",
            controls: {
              rate: "Request đến",
              servers: "Số server",
            },
          },
        },
        {
          title: "Định luật Little",
          text: "Một công thức đơn giản nối tất cả lại: số request **đang xử lý** bằng tốc độ request đến nhân thời gian mỗi request.\n\nVới 2.000 request mỗi giây và 100 ms mỗi cái, lúc nào cũng có 200 request đang chạy. Con số đó cho biết bạn cần bao nhiêu thread, kết nối hay worker.",
          key: "Nếu latency tăng gấp đôi, số request đang xử lý cũng gấp đôi. Dependency chậm lặng lẽ ăn hết connection pool của bạn.",
          notes: [
            {
              title: "Định luật Little",
              text: "đang xử lý = tốc độ đến × thời gian trong hệ thống\n   L      =     λ      ×       W\n2.000 req/s × 0,1 s = 200 request đang xử lý",
            },
          ],
        },
      ],
      metrics: {
        tput: "Throughput",
        util: "Mức sử dụng",
        p50: "Latency p50",
        p99: "Latency p99",
      },
    },
    "design-method": {
      title: "Phương pháp thiết kế và các nguyên tắc cốt lõi",
      summary: "Một lộ trình lặp lại được, từ đề bài mơ hồ đến bản thiết kế, và ba nguyên tắc để soát lại mọi sơ đồ.",
      learn: ["Phương pháp thiết kế 5 bước", "Yêu cầu chức năng và phi chức năng", "Không có single point of failure", "Không có nút thắt cổ chai", "Mỗi phần một trách nhiệm"],
      steps: [
        {
          title: "1. Yêu cầu",
          text: "Bắt đầu bằng việc đặt câu hỏi. **Yêu cầu chức năng** là các tính năng. **Yêu cầu phi chức năng** là chất lượng: quy mô, latency, availability, độ bền dữ liệu, chi phí.\n\nGhi cả những gì **nằm ngoài phạm vi**. Một bản thiết kế cho \"mọi thứ\" là bản thiết kế cho không gì cả.",
          key: "Yêu cầu phi chức năng quyết định kiến trúc. \"10 người dùng\" và \"10 triệu người dùng\" là hai thiết kế khác nhau dù cùng tính năng.",
          notes: [
            {
              title: "Chức năng: nó làm gì",
              text: "- upload ảnh\n- xem ảnh của bạn bè\n- thích một bức ảnh",
            },
            {
              title: "Phi chức năng: làm tốt cỡ nào",
              text: "- 10 triệu người dùng/ngày\n- feed tải < 300 ms\n- availability 99,9%\n- ảnh không bao giờ mất",
            },
            {
              title: "Ngoài phạm vi (nói rõ!)",
              text: "video, quảng cáo, tìm kiếm",
            },
          ],
        },
        {
          title: "2. Ước lượng",
          text: "Đổi yêu cầu thành con số thô: request mỗi giây, dung lượng mỗi ngày, băng thông. Bạn chỉ cần đúng **bậc độ lớn**.\n\nNhững con số này cho biết điều gì quan trọng. Ở đây 40 TB mỗi ngày cho thấy lưu trữ là chuyện lớn, và 100 lượt đọc mỗi lượt ghi cho thấy đọc phải thật rẻ.",
          notes: [
            {
              title: "Tính nhanh",
              text: "10M người × 2 upload/ngày = 20M/ngày\n20M / 86.400 s ≈ 230 upload/s (đỉnh ~700)\n20M × 2 MB = 40 TB ảnh mới mỗi ngày\nđọc ≈ 100× ghi → ~25K lượt đọc/s",
            },
          ],
        },
        {
          title: "3. API",
          text: "Định nghĩa cách client nói chuyện với hệ thống. Vài endpoint, đầu vào và đầu ra của chúng. Việc này buộc bạn gọi tên các hành động và dữ liệu cốt lõi.\n\nĐể ý feed dùng **cursor**, không dùng số trang. Những quyết định API nhỏ như vậy rất quan trọng khi hệ thống lớn lên.",
          notes: [
            {
              title: "API",
              text: "POST /photos            → { photoId }\nGET  /feed?cursor=...   → [photos]\nPOST /photos/{id}/like\n\nxác thực: bearer token ở mọi lời gọi",
            },
          ],
        },
        {
          title: "4. Mô hình dữ liệu",
          text: "Quyết định lưu gì và chúng liên quan ra sao. Nghĩ theo **kiểu truy cập**: \"ảnh theo chủ sở hữu, mới nhất trước\" nghĩa là cần index trên (owner_id, created_at).\n\nFile lớn như ảnh không nên nằm trong database. Hãy lưu một **URL** trỏ tới object storage.",
          notes: [
            {
              title: "Các bảng",
              text: "users   (id, name, ...)\nphotos  (id, owner_id, url, created_at)\nfollows (follower_id, followee_id)\nlikes   (photo_id, user_id)",
            },
          ],
        },
        {
          title: "5. Thiết kế tổng thể",
          text: "Vẽ các khối: client, load balancer, app server, database. Dắt một request đi hết từ đầu đến cuối.\n\nĐây là bản nháp đầu tiên. Giờ ta soát nó với ba nguyên tắc mà mọi hệ thống mở rộng được đều tuân theo.",
        },
        {
          title: "Nguyên tắc: không có single point of failure",
          text: "Nếu app server duy nhất chết, ai cũng gặp lỗi. Bất kỳ phần nào mà hỏng là kéo sập cả hệ thống được gọi là **single point of failure (SPOF)**.\n\nCách sửa là **dự phòng**: chạy ít nhất hai bản của mọi thứ quan trọng, để một cái hỏng thì cái kia vẫn phục vụ.",
        },
        {
          title: "Thêm dự phòng",
          text: "Với hai app server sau load balancer, một cái có sập thì traffic chuyển sang cái kia. Health check ngừng gửi traffic tới server đã chết.\n\nNhưng nhìn database: mọi request vẫn đổ vào đúng một database.",
        },
        {
          title: "Nguyên tắc: không có nút thắt cổ chai",
          text: "Khi traffic tăng, thêm app server không còn giúp ích vì tất cả cùng chờ một database. Phần dùng chung chậm nhất đặt trần cho cả hệ thống: đó là **nút thắt cổ chai** (bottleneck).\n\nTìm nút thắt, rồi tăng năng lực đúng chỗ đó: cache, read replica, sharding. Ta sẽ học từng thứ ở các module sau.",
        },
        {
          title: "Nguyên tắc: mỗi phần một trách nhiệm",
          text: "Mỗi thành phần nên làm **tốt một việc**. Upload hiếm và nặng, đọc liên tục và nhẹ, nên tách ra: một upload service ghi vào object storage, một read service dùng read replica.\n\nGiờ mỗi phần có thể mở rộng, hỏng và thay đổi độc lập.",
          key: "Yêu cầu → ước lượng → API → mô hình dữ liệu → thiết kế tổng thể → tìm SPOF và nút thắt → mở rộng. Lặp lại.",
        },
      ],
      metrics: {
        stage: "Giai đoạn",
        risk: "Rủi ro lớn nhất",
      },
    },
  },
  quiz: [
    {
      q: "Một kết nối HTTPS mới tới server cách 100 ms (RTT) cần khoảng bao lâu trước khi phản hồi HTTP đầu tiên bắt đầu về?",
      o: ["Khoảng 100 ms", "Khoảng 300 ms", "Khoảng 10 ms", "Khoảng 1 giây"],
      e: "Bắt tay TCP (1 RTT) + TLS 1.3 (1 RTT) + chính request HTTP (1 RTT) ≈ 3 round trip ≈ 300 ms, chưa tính thời gian server xử lý.",
    },
    {
      q: "Latency trung bình là 40 ms nhưng người dùng than ứng dụng chậm. Nên xem gì trước?",
      o: ["Trung vị", "Latency p99", "Nhiệt độ CPU", "Số lượng server"],
      e: "Số trung bình che mất phần đuôi chậm. p99 cho biết 1 trong 100 request gặp gì, và những trang gọi nhiều lần sẽ dính phần đuôi đó ở gần như mọi lần tải.",
    },
    {
      q: "Một server chạy ở mức sử dụng 95%. Latency thay đổi thế nào so với lúc 50%?",
      o: ["Gần như không đổi", "Cao hơn chút, khoảng 10%", "Cao hơn nhiều lần, vì hàng đợi dồn lên", "Thấp hơn, vì cache đã ấm"],
      e: "Thời gian chờ trong hàng đợi tăng theo 1/(1 − mức sử dụng). Đi từ 50% lên 95% làm thời gian chờ trung bình dài gấp khoảng 10 lần.",
    },
    {
      q: "Đâu là yêu cầu phi chức năng?",
      o: ["Người dùng có thể thích ảnh", "Feed tải dưới 300 ms", "Người dùng theo dõi lẫn nhau", "Ảnh có chú thích"],
      e: "Yêu cầu phi chức năng mô tả chất lượng: latency, availability, quy mô, độ bền. Chúng định hình kiến trúc nhiều nhất.",
    },
    {
      q: "Theo định luật Little, 1.000 req/s với 200 ms mỗi request nghĩa là có bao nhiêu request đang xử lý?",
      o: ["5", "200", "1.000", "200.000"],
      e: "L = λ × W = 1.000 × 0,2 s = 200 request đang xử lý tại mọi thời điểm.",
    },
  ],
};
