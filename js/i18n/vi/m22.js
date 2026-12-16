// Vietnamese text for m22. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Case study",
  blurb: "Sáu bản thiết kế đầy đủ từ yêu cầu đến mở rộng: từ URL shortener đến gọi xe.",
  lessons: {
    "design-url-shortener": {
      title: "Thiết kế URL shortener",
      summary: "Rút gọn link dài và chuyển hướng hàng tỉ lượt click thật nhanh. Bài khởi động kinh điển.",
      learn: ["Ước lượng hệ thống đọc nhiều", "Sinh key ngắn duy nhất", "Cache redirect", "301 hay 302 và thống kê click"],
      steps: [
        {
          title: "Yêu cầu",
          text: "Làm rõ phạm vi. Cốt lõi là hai thao tác: tạo link ngắn, và chuyển hướng. Mọi thứ khác (alias tùy chỉnh, thống kê, hết hạn) là có thì tốt, ta nhắc tới rồi gác lại.\n\nHệ thống cực kỳ **đọc nhiều**: một link được tạo một lần và được click rất nhiều lần.",
          notes: [
            {
              title: "Chức năng",
              text: "- shorten(longUrl) → sho.rt/aZ3k9\n- mở link ngắn → chuyển hướng\n- tùy chọn alias riêng, hết hạn\n- đếm lượt click",
            },
            {
              title: "Phi chức năng",
              text: "- 100 triệu link mới / tháng\n- đọc ≫ ghi (100:1)\n- p99 redirect < 50 ms\n- link không bao giờ hỏng; key khó đoán",
            },
          ],
        },
        {
          title: "Ước lượng",
          text: "40 lượt ghi mỗi giây là rất nhỏ. 4.000 lượt đọc mỗi giây là vừa phải nhưng nhạy cảm với latency. 3 TB trong năm năm vừa một database server, nhưng ta sẽ tính trước chuyện shard theo key.\n\nKết luận: thiết kế xoay quanh **đọc nhanh** và **sinh key duy nhất**.",
          notes: [
            {
              title: "Tính nhanh",
              text: "ghi: 100M / 2,5M s ≈ 40 /s\nđọc: ×100 ≈ 4.000 /s (đỉnh ~12K)\nmỗi dòng ≈ 500 B → 100M × 12 × 5 năm × 500 B\n      ≈ 3 TB trong 5 năm\n20% lượt đọc nóng mỗi ngày → vài GB cache",
            },
          ],
        },
        {
          title: "Lab: key nên dài bao nhiêu?",
          text: "Base62 với 7 ký tự cho 3,5 nghìn tỉ key: dùng hàng thế kỷ với 100 triệu link mỗi tháng. 6 ký tự (56 tỉ) dùng được khoảng 46 năm.\n\nLàm sao cho key duy nhất mà không thành nút thắt: cho mỗi app server một **khoảng** giá trị bộ đếm từ coordinator (ví dụ mỗi lần 1.000.000), mã hóa base62, và tùy chọn xáo bit để key không tuần tự.",
          lab: {
            title: "Không gian key (base62: a–z A–Z 0–9)",
            controls: {
              len: "Độ dài key",
              rate: "Link mới mỗi tháng",
            },
          },
        },
        {
          title: "Thiết kế tổng thể",
          text: "**Tạo**: API nhận URL dài, lấy key kế tiếp trong khoảng của nó, ghi key → URL vào database. **Chuyển hướng**: tra key trong Redis; khi miss thì đọc database và lấp cache; trả về một HTTP redirect.\n\nVới tỉ lệ cache hit trên 90%, database gần như không cảm nhận được traffic đọc.",
        },
        {
          title: "Redirect và thống kê",
          text: "**301 (vĩnh viễn)** cho trình duyệt cache redirect: ít tải hơn, nhưng bạn không còn thấy lượt click. **302 (tạm thời)** đưa mọi lượt click qua bạn, nên bạn đếm được. Chọn theo việc thống kê có quan trọng hay không.\n\nGhi nhận click **bất đồng bộ**: đẩy một sự kiện vào queue và để consumer thống kê tổng hợp, nhờ vậy redirect vẫn nhanh.",
          key: "Đọc nhiều + nhạy latency = thiết kế ưu tiên cache. Đưa lượt ghi sang đường phụ (queue) để đường nóng luôn gọn nhẹ.",
          notes: [
            {
              text: "301 vĩnh viễn: trình duyệt cache lại,\n    ít lượt tới, không thống kê được\n302 tạm thời: mọi lượt click tới chỗ ta",
            },
          ],
        },
      ],
      metrics: {
        qps: "Redirect / s",
        store: "Dung lượng (5 năm)",
        p99: "p99 redirect",
      },
    },
    "design-news-feed": {
      title: "Thiết kế news feed",
      summary: "Bài mới của mọi người bạn theo dõi trong dưới 200 ms, và câu hỏi nên làm việc vào lúc nào.",
      learn: ["Fan-out khi ghi và fan-out khi đọc", "Vì sao người nổi tiếng làm push thuần thất bại", "Cách lai", "Lưu feed và phân trang bằng cursor"],
      steps: [
        {
          title: "Yêu cầu và con số",
          text: "Lượt đọc feed: 300M × 10 / 86.400 ≈ **35.000 mỗi giây**. Bài đăng: 300M × 2 / 86.400 ≈ **7.000 mỗi giây**. Đọc chiếm áp đảo, và phải nhanh.\n\nSự tự do ta có: **eventual consistency**. Chẳng ai bị hại nếu một bài xuất hiện muộn năm giây.",
          notes: [
            {
              title: "Đề bài",
              text: "- feed trang chủ: bài gần đây của người tôi theo dõi\n- 300M DAU, mỗi người mở feed ~10 lần/ngày\n- mỗi người 2 bài mỗi ngày\n- trung bình theo dõi 200 người; vài tài khoản 50M người theo dõi\n- bài mới có thể mất vài giây mới hiện",
            },
          ],
        },
        {
          title: "Fan-out khi đọc (pull)",
          text: "Khi người dùng mở feed, tra xem họ theo dõi những ai, lấy bài gần đây của từng người, gộp và sắp xếp. Viết một bài thì rất đơn giản.\n\nNhưng mỗi lần mở feed tốn ~200 lượt tra và một lần gộp, 35.000 lần mỗi giây. Chậm và tốn kém đúng vào lúc người dùng đang chờ.",
        },
        {
          title: "Fan-out khi ghi (push)",
          text: "Khi ai đó đăng bài, worker đẩy ID bài vào danh sách feed tính sẵn của từng người theo dõi trong cache. Mở feed khi đó chỉ là một lượt đọc nhanh.\n\nViệc chuyển từ lúc đọc (khi người dùng chờ) sang lúc ghi (chạy nền). Nhưng nếu tác giả có 50 triệu người theo dõi thì sao?",
        },
        {
          title: "Lab: vấn đề người nổi tiếng",
          text: "Với push, một người nổi tiếng có 50 triệu người theo dõi biến một bài đăng thành 50 triệu lượt ghi cache. Kéo số người theo dõi lên và xem. Pull xử lý người nổi tiếng ổn nhưng làm mọi lượt đọc chậm.\n\nCách **lai** mà hầu hết mạng xã hội lớn dùng: push cho người dùng bình thường, pull cho số ít tài khoản có lượng theo dõi khổng lồ, gộp lại lúc đọc.",
          key: "Làm việc vào lúc rẻ nhất: lúc ghi cho phần lớn bài đăng, lúc đọc cho số ít trường hợp fan-out khổng lồ.",
          lab: {
            title: "Chiến lược",
            controls: {
              s: [
                "Cách tiếp cận",
                {
                  pull: "Pull (fan-out khi đọc)",
                  push: "Push (fan-out khi ghi)",
                  hybrid: "Lai: push người thường, pull người nổi tiếng",
                },
              ],
              f: "Số người theo dõi tác giả",
            },
          },
        },
        {
          title: "Lưu trữ và phân trang",
          text: "Danh sách feed chỉ lưu **ID bài** (vài trăm mỗi người, có giới hạn), không lưu cả bài. Feed service \"thổi\" ID thành bài đầy đủ từ một cache bài đăng. Feed của người dùng không hoạt động không cần tính sẵn; dựng lại khi họ quay lại.\n\nPhân trang bằng **cursor** (\"bài cũ hơn ID X\"), không bao giờ dùng số trang, vì bài mới liên tục làm dịch vị trí.",
        },
      ],
      metrics: {
        load: "Thời gian tải feed",
        writes: "Lượt ghi feed mỗi bài",
        reads: "Lượt tra mỗi lần mở feed",
      },
    },
    "design-chat": {
      title: "Thiết kế hệ thống chat",
      summary: "Hàng triệu kết nối mở, tin nhắn đến trong vài mili-giây, không mất gì khi ai đó offline.",
      learn: ["Gateway WebSocket và định tuyến kết nối", "Chuyển tin giữa các gateway", "Lưu tin nhắn theo cuộc hội thoại", "Giao tin khi offline và trạng thái online"],
      steps: [
        {
          title: "Yêu cầu",
          text: "Chat cần server **đẩy** tin nhắn ngay khoảnh khắc nó được gửi, nên client giữ một kết nối **WebSocket** lâu dài. Với 20 triệu người online, đó là 20 triệu kết nối mở phải quản lý.",
          notes: [
            {
              title: "Đề bài",
              text: "- chat 1:1 và nhóm (≤ 500 thành viên)\n- 50 triệu người dùng/ngày, 20 triệu online lúc đỉnh\n- tin nhắn đến đúng thứ tự, không bao giờ mất\n- người offline nhận sau + một push\n- trạng thái online / lần cuối truy cập",
            },
          ],
        },
        {
          title: "Lab: ước lượng tầng gateway",
          text: "Gateway là server chuyên giữ kết nối WebSocket. Mỗi kết nối phần lớn thời gian rảnh, nên một máy được tinh chỉnh tốt giữ được vài trăm nghìn kết nối.\n\nPhần khó không nằm ở một kết nối. Mà là Alice và Bob nhiều khả năng đang nối vào hai gateway **khác nhau**.",
          lab: {
            title: "Kết nối",
            controls: {
              on: "Người dùng online lúc đỉnh",
              per: "Số kết nối mỗi gateway",
            },
          },
        },
        {
          title: "Giao tin giữa các gateway",
          text: "Khi Bob kết nối, gateway 2 ghi \"Bob → gateway 2\" vào **session registry** (Redis). Tin nhắn của Alice tới chat service, service **lưu nó trước**, tra gateway của Bob, rồi phát lên topic của gateway đó. Gateway 2 đẩy tin xuống socket của Bob.\n\nLưu trước rồi mới giao nghĩa là một lần sập không bao giờ làm mất tin nhắn đã được xác nhận.",
        },
        {
          title: "Lưu trữ, thứ tự, offline",
          text: "Lưu tin nhắn trong một database wide-column (Cassandra, ScyllaDB) chia vùng theo **conversation_id** và sắp theo **message_id** có thứ tự thời gian: lịch sử một cuộc chat là một lượt đọc dải nhanh, và thứ tự đến từ chính ID.\n\nNếu Bob offline, gửi push notification. Khi anh kết nối lại, client hỏi \"tin nhắn sau ID X\" cho từng cuộc hội thoại, nên không bỏ sót gì. **Trạng thái online** lấy từ heartbeat trên socket, với TTL ngắn trong registry.",
          key: "Lưu trước, giao sau. Định tuyến bằng registry người dùng→gateway. Khôi phục bằng cách đồng bộ từ ID tin nhắn đã thấy gần nhất.",
          notes: [
            {
              text: "PK (conversation_id),\nsắp theo message_id (Snowflake)",
            },
          ],
        },
      ],
      metrics: {
        conns: "Kết nối đang mở",
        gw: "Số gateway server",
        lat: "Độ trễ giao tin",
      },
    },
    "design-video-streaming": {
      title: "Thiết kế dịch vụ streaming video",
      summary: "Upload kiểu YouTube, transcode thành thang bitrate, và streaming thích ứng từ CDN tới mọi kiểu mạng.",
      learn: ["Pipeline upload và transcode", "Segment và thang bitrate", "Adaptive bitrate streaming (HLS/DASH)", "Vì sao CDN là phần lớn hệ thống"],
      steps: [
        {
          title: "Yêu cầu và con số",
          text: "Lượt xem lấn át mọi thứ khác: cỡ **hàng trăm terabit mỗi giây** video rời khỏi hệ thống. Upload thì lớn nhưng tương đối hiếm.\n\nNên thiết kế gồm hai phần: một **pipeline xử lý** cho upload, và một **mạng phân phối** cho lượt xem.",
          notes: [
            {
              title: "Đề bài",
              text: "- upload video; xem trên mọi thiết bị/mạng\n- 500 giờ video được tải lên mỗi phút\n- 1 tỉ giờ xem mỗi ngày\n- bắt đầu phát < 2 s, ít giật nhất",
            },
            {
              title: "Egress",
              text: "1 tỉ h/ngày × ~2,5 GB/h ≈ 2,5 EB/ngày\n≈ 230 Tbps trung bình",
            },
          ],
        },
        {
          title: "Upload và transcode",
          text: "Nhà sáng tạo upload thẳng vào object storage (presigned, tiếp tục được khi đứt). Một sự kiện xếp hàng một job **transcode**. Worker cắt video thành các **segment** ngắn (2–6 s) và mã hóa mỗi segment ở nhiều độ phân giải và bitrate: đó là **thang bitrate**.\n\nVì các segment độc lập, một video dài được transcode song song trên nhiều worker.",
        },
        {
          title: "Lab: adaptive bitrate",
          text: "Trình phát tải một manifest liệt kê mọi mức chất lượng, rồi lấy từng segment một. Với **adaptive bitrate**, nó tự đo tốc độ tải và chọn chất lượng tốt nhất vừa với mạng cho mỗi segment kế tiếp.\n\nKéo băng thông xuống 1 Mbps khi bật ABR, rồi tắt đi. Chất lượng hạ xuống nhẹ nhàng thay vì video bị đứng hình.",
          key: "Nhiều segment nhỏ × nhiều mức chất lượng × một CDN = phát mượt trên mọi kiểu mạng.",
          lab: {
            title: "Mạng của người xem",
            controls: {
              bw: "Băng thông khả dụng",
              abr: "Adaptive bitrate (HLS/DASH)",
            },
          },
        },
        {
          title: "CDN chính là hệ thống",
          text: "Gần như mọi byte nên đến từ **CDN edge**, nhiều edge đặt ngay trong mạng của nhà mạng (như Netflix và YouTube làm). Video phổ biến được đẩy sẵn tới edge; phần đuôi dài được lấy khi cần từ cache khu vực.\n\nPhần còn lại (metadata, gợi ý, bình luận, lượt xem) là một ứng dụng web bình thường. Lượt xem được tổng hợp bất đồng bộ, không bao giờ cập nhật bằng khóa dòng cho mỗi lượt xem.",
        },
      ],
      metrics: {
        q: "Chất lượng đang phát",
        buf: "Giật lag (rebuffer)",
        egress: "Egress (toàn cầu)",
      },
    },
    "design-ticket-booking": {
      title: "Thiết kế hệ thống đặt vé",
      summary: "Một buổi hòa nhạc mở bán: 2 triệu người, 50.000 chỗ, và không chỗ nào được bán hai lần.",
      learn: ["Giữ chỗ có thời hạn", "Chiến lược khóa khi tranh chấp cao", "Phòng chờ ảo", "Thanh toán idempotent"],
      steps: [
        {
          title: "Flash sale",
          text: "Đúng 10:00, hai triệu người cố mua 50.000 chỗ. Traffic gấp 1.000 lần bình thường trong vài phút, ai cũng muốn những hàng ghế đầu như nhau, và tính đúng đắn là bắt buộc: **không chỗ nào bị bán hai lần**.\n\nĐây là bài toán **tranh chấp** nhiều hơn là bài toán quy mô.",
        },
        {
          title: "Lab: khóa khi tranh chấp cao",
          text: "Năm mươi người mua cùng bấm vào ghế 14C đúng một lúc. So sánh các chiến lược: không khóa thì bán trùng; khóa bi quan thì đúng nhưng xếp hàng; kiểm soát đồng thời lạc quan thì đúng nhưng phần lớn lần thử phải retry.\n\nMột **lượt giữ chỗ nguyên tử** trong Redis (set-if-not-exists kèm hết hạn 10 phút) quyết định ngay lập tức, và những lượt giữ chỗ chưa thanh toán tự giải phóng.",
          key: "Chuyển quyết định bị tranh chấp sang thao tác nguyên tử nhanh nhất bạn có, và cho mọi lượt đặt chỗ một thời hạn.",
          lab: {
            title: "Kiểm soát đồng thời",
            controls: {
              s: [
                "Chiến lược",
                {
                  none: "Đọc rồi ghi (không khóa)",
                  pess: "Bi quan: SELECT … FOR UPDATE",
                  opt: "Lạc quan: kiểm tra version, retry",
                  hold: "Giữ chỗ nguyên tử trong Redis (SET NX, TTL)",
                },
              ],
              n: "Số người cùng bấm một ghế",
            },
          },
        },
        {
          title: "Phòng chờ và thanh toán",
          text: "Một **phòng chờ ảo** ở edge cho người dùng vào theo tốc độ hệ thống chịu được, với vị trí xếp hàng công bằng, thay vì để hai triệu request cùng lúc đánh vào backend. Trang tĩnh (ảnh sơ đồ ghế, thông tin sự kiện) lấy từ CDN.\n\nThanh toán dùng một **idempotency key** cho mỗi lượt giữ chỗ, nên bấm \"Thanh toán\" lại cũng không bao giờ trừ tiền hai lần. Khi thanh toán được xác nhận, ghi lượt bán vào database; nếu lượt giữ chỗ hết hạn trước, giải phóng ghế.",
        },
      ],
      metrics: {
        double: "Chỗ bị bán hai lần",
        tput: "Lượt đặt / s",
        db: "Database",
      },
    },
    "design-ride-hailing": {
      title: "Thiết kế ứng dụng gọi xe",
      summary: "Theo dõi một triệu tài xế đang di chuyển, tìm người gần nhất trong vài mili-giây, và ghép khách công bằng.",
      learn: ["Xử lý cập nhật vị trí liên tục", "Index không gian bằng ô geohash", "Ghép cặp và điều phối", "Trạng thái chuyến đi và giá surge"],
      steps: [
        {
          title: "Yêu cầu",
          text: "Hai phần khó: một luồng **cập nhật vị trí** khổng lồ chỉ có ích trong vài giây, và các truy vấn **\"ai đang ở gần điểm này?\"** phải nhanh.\n\nDatabase thông thường không giỏi việc nào trong hai việc đó nếu để mặc định.",
          notes: [
            {
              title: "Đề bài",
              text: "- khách thấy xe gần đó, đặt chuyến\n- ghép với tài xế gần trong vài giây\n- 1 triệu tài xế gửi GPS mỗi 4 s\n- theo dõi trực tiếp trong chuyến\n- giá surge theo khu vực",
            },
          ],
        },
        {
          title: "Lab: ô không gian",
          text: "Một triệu tài xế cập nhật mỗi 4 giây là **250.000 lượt ghi mỗi giây**, mỗi lượt ghi đè lượt trước. Giữ vị trí mới nhất trong memory (Redis geo, hoặc một service in-memory được shard), không phải trong một dòng database trên disk.\n\nĐể tìm tài xế gần, chia bản đồ thành các **ô** (geohash, S2 hoặc H3). Chọn từng loại index và so số tài xế phải quét mỗi request.",
          key: "Dữ liệu ngắn hạn, tần suất cao sống trong memory. Truy vấn không gian cần index không gian: các ô, không phải quét toàn bộ.",
          lab: {
            title: "Geo index",
            controls: {
              drivers: "Tài xế đang hoạt động",
              every: "Chu kỳ cập nhật GPS",
              cell: [
                "Index",
                {
                  none: "Không index: quét mọi tài xế",
                  g4: "Geohash độ chính xác 4 (ô ~39 km)",
                  g5: "Geohash độ chính xác 5 (ô ~5 km)",
                  g6: "Geohash độ chính xác 6 (ô ~1,2 km)",
                },
              ],
            },
          },
        },
        {
          title: "Ghép cặp và chuyến đi",
          text: "Ghép cặp lấy các tài xế rảnh ở gần, xếp hạng theo **ETA** (theo mạng đường, không phải khoảng cách đường chim bay), và mời từng người một với thời hạn ngắn. Một tài xế phải bị khóa vào một lời mời mỗi lúc để tránh điều phối trùng.\n\nBản thân chuyến đi là một **máy trạng thái** (đã đặt → đã nhận → đang tới → đang chạy → hoàn thành) được lưu bền vững. Luồng vị trí còn nuôi ETA, kiểm tra gian lận và **giá surge**, tính theo từng ô từ cung và cầu.",
        },
      ],
      metrics: {
        upd: "Lượt ghi vị trí / s",
        scan: "Số tài xế quét mỗi request",
        match: "Thời gian ghép cặp",
      },
    },
  },
  quiz: [
    {
      q: "Với URL shortener, vì sao dùng 302 thay vì 301?",
      o: ["302 nhanh hơn", "302 đưa mọi lượt click qua bạn, nên bạn đếm được click", "301 đã lỗi thời", "302 cache tốt hơn"],
      e: "301 cho trình duyệt cache redirect vĩnh viễn, che mất các lượt click về sau.",
    },
    {
      q: "Vì sao các mạng xã hội lớn dùng feed kiểu lai?",
      o: ["Pull là bất khả thi", "Push gãy với tài khoản có hàng triệu người theo dõi; pull thì chậm cho mọi người khác", "Chỉ để tiết kiệm dung lượng", "Vì bảo mật"],
      e: "Push cho người thường lúc ghi, pull cho người nổi tiếng lúc đọc.",
    },
    {
      q: "Trong hệ thống chat, tin nhắn tới người dùng ở gateway khác bằng cách nào?",
      o: ["Phát cho mọi gateway", "Tra gateway của người dùng trong session registry rồi phát tới gateway đó", "Client poll mỗi giây", "Qua CDN"],
      e: "Registry ánh xạ người dùng → gateway; pub/sub giao tới đúng gateway.",
    },
    {
      q: "Điều gì giúp phát video mượt trên mạng điện thoại chậm?",
      o: ["Một file MP4 khổng lồ", "Adaptive bitrate streaming với segment nhỏ ở nhiều mức chất lượng", "Database lớn hơn", "WebSocket"],
      e: "Trình phát đổi chất lượng theo từng segment dựa trên băng thông đo được.",
    },
    {
      q: "Cách tốt nhất để hai người hâm mộ không mua trùng một ghế trong flash sale?",
      o: ["Cầu mong nó hiếm", "Giữ chỗ nguyên tử có hết hạn (ví dụ Redis SET NX EX)", "Thêm app server", "Eventual consistency"],
      e: "Một thao tác nguyên tử chọn ngay người thắng; hết hạn giải phóng các lượt giữ chưa thanh toán.",
    },
    {
      q: "250 nghìn lượt cập nhật vị trí tài xế mỗi giây nên đi đâu?",
      o: ["Mỗi tài xế một lượt update dòng trong Postgres", "Một geo index in-memory được shard theo ô", "CDN", "Email"],
      e: "Dữ liệu ngắn hạn, tần suất cao thuộc về memory với index không gian.",
    },
  ],
};
