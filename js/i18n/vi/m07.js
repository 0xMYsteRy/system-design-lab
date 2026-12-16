// Vietnamese text for m07. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Caching",
  blurb: "Tỉ lệ hit, chính sách ghi, mô phỏng eviction, invalidation, stampede và ước lượng kích thước.",
  lessons: {
    "why-cache": {
      title: "Vì sao cần cache? Tỉ lệ hit và quy tắc 80/20",
      summary: "Giữ dữ liệu nóng trong memory gần code. Tỉ lệ hit tốt giúp trang nhanh và database nhàn.",
      learn: ["Cache là gì", "Quy tắc truy cập 80/20", "Các tầng cache, từ client đến database", "Tỉ lệ hit quyết định latency và tải DB thế nào"],
      steps: [
        {
          title: "Lượt đọc nào cũng đánh vào database",
          text: "Trang sản phẩm được đọc hàng nghìn lần mỗi giây, và mỗi lần đọc chạy cùng một truy vấn database cho dữ liệu hiếm khi đổi.\n\nDatabase làm đi làm lại cùng một việc, mà nó lại là phần khó mở rộng nhất của hệ thống.",
        },
        {
          title: "Thêm một cache",
          text: "**Cache** giữ kết quả gần đây trong memory. App kiểm tra cache trước: **hit** trả về trong chưa tới một mili-giây; **miss** đi xuống database rồi lưu kết quả cho lần sau.\n\nCache hiệu quả vì truy cập không đều: khoảng **80% lượt đọc chạm vào 20% dữ liệu**. Cache 20% nóng đó là phần lớn lượt đọc không bao giờ chạm tới database.",
          key: "Cache đổi một chút memory và một chút dữ liệu cũ lấy rất nhiều tốc độ và một database nhẹ gánh hơn hẳn.",
        },
        {
          title: "Lab: sức mạnh của tỉ lệ hit",
          text: "Kéo tỉ lệ hit từ 0% lên 99%. Để ý vài phần trăm cuối quan trọng nhất: từ 90% lên 99%, traffic tới database giảm mười lần.\n\nĐó là lý do các nhóm ám ảnh với tỉ lệ hit và theo dõi nó liên tục.",
          lab: {
            title: "Tỉ lệ hit",
            controls: {
              h: "Tỉ lệ cache hit",
            },
          },
        },
        {
          title: "Cache ở khắp nơi",
          text: "Cache xuất hiện ở mọi tầng: trình duyệt, CDN, memory của chính app, một cụm cache dùng chung, và buffer pool của database.\n\nMỗi tầng bắt những gì tầng trên bỏ lỡ. Hit xảy ra càng gần người dùng thì càng rẻ và nhanh.",
          notes: [
            {
              title: "Các tầng cache (nhanh → chậm)",
              text: "cache trình duyệt  trên thiết bị, 0 ms\nCDN edge           gần người dùng, ~10 ms\nmemory của app     trong tiến trình\ncache phân tán     Redis / Memcached, ~0.5 ms\nbuffer database    DB giữ trang nóng trong RAM\ndisk               nguồn dữ liệu gốc",
            },
          ],
        },
      ],
      metrics: {
        hit: "Tỉ lệ hit",
        lat: "Latency đọc trung bình",
        db: "Tải DB",
      },
    },
    "write-policies": {
      title: "Chính sách ghi: through, around, back",
      summary: "Khi dữ liệu thay đổi, ghi vào cache hay database trước sẽ quyết định tốc độ, độ mới và độ an toàn.",
      learn: ["Write-through", "Write-around", "Write-back (write-behind)", "Chọn theo khối lượng công việc"],
      steps: [
        {
          title: "Write-through",
          text: "Mọi lượt ghi đi vào cache **và** database trước khi app nhận \"OK\". Cache luôn cập nhật, nên lần đọc kế là hit.\n\nCái giá là ghi chậm hơn (hai hệ thống) và cache cả dữ liệu có thể không bao giờ được đọc lại.",
        },
        {
          title: "Write-around",
          text: "Lượt ghi đi thẳng vào database. Mục trong cache bị xóa (hoặc cứ để tự hết hạn). Lần đọc kế miss và nạp giá trị mới.\n\nHợp khi dữ liệu vừa ghi hiếm khi được đọc lại sớm, như log hay import hàng loạt, vì cache không bị lấp đầy bởi dữ liệu nguội.",
        },
        {
          title: "Write-back",
          text: "Lượt ghi chỉ vào cache và trả về ngay. Cache đẩy thay đổi xuống database sau, theo từng lô.\n\nRất nhanh và tuyệt cho các bộ đếm ghi nhiều (lượt xem, lượt thích), nhưng nếu node cache chết trước khi kịp đẩy, những lượt ghi đó **mất**.",
          key: "Write-back đổi độ bền lấy tốc độ. Chỉ dùng cho dữ liệu bạn chấp nhận mất hoặc dựng lại được.",
        },
        {
          title: "Lab: chọn theo khối lượng công việc",
          text: "Đổi chính sách, rồi làm sập node cache. Write-through và write-around không mất gì vì database đã có mọi lượt ghi. Write-back mất những gì chưa kịp đẩy xuống.",
          lab: {
            title: "Chọn một chính sách",
            controls: {
              p: [
                "Chính sách ghi",
                {
                  through: "Write-through",
                  around: "Write-around",
                  back: "Write-back",
                },
              ],
              crash: "Node cache sập",
            },
          },
        },
      ],
      metrics: {
        pol: "Chính sách",
        lat: "Latency ghi",
        loss: "Rủi ro mất dữ liệu",
        fresh: "Lần đọc kế",
      },
    },
    "cache-eviction": {
      title: "Chính sách eviction: LRU, LFU và các loại khác",
      summary: "Cache đầy và một key mới tới. Key cũ nào bị loại? Xem sáu chính sách trên cùng một luồng truy cập.",
      learn: ["Vì sao cache phải loại bớt", "LRU, LFU, FIFO", "MRU, LIFO và ngẫu nhiên", "Chọn chính sách theo kiểu truy cập"],
      steps: [
        {
          title: "Cache đã đầy",
          text: "Memory có hạn. Khi cache đầy mà một key mới **E** cần lưu, phải có thứ bị loại. Luật chọn nạn nhân gọi là **chính sách eviction**.\n\nMột chính sách tốt giữ lại những key sắp được cần tới. Không ai biết trước tương lai, nên mỗi chính sách dùng một manh mối khác nhau từ quá khứ.",
        },
        {
          title: "Các chính sách phổ biến",
          text: "**LRU** là mặc định ở gần như mọi nơi (Redis, Memcached, CPU cache): dữ liệu vừa dùng thường sẽ được dùng lại. **LFU** bảo vệ những key phổ biến lâu dài, dù giây vừa rồi không được chạm tới.\n\n**FIFO** đơn giản nhưng bỏ qua chuyện sử dụng. **MRU** có ích cho các lượt quét, nơi mục vừa dùng sẽ không cần lại. **Random** rẻ và tốt bất ngờ.",
          notes: [
            {
              title: "Ai bị loại?",
              text: "LRU   cái lâu nhất không được dùng\nLFU   cái ít được dùng nhất\nFIFO  cái đến sớm nhất\nMRU   cái vừa được dùng gần nhất\nLIFO  cái đến muộn nhất\nRandom  bất kỳ cái nào",
            },
          ],
        },
        {
          title: "Lab: đi qua từng request",
          text: "Kéo **số request đã xử lý** từ 1 đến 16 và xem các ô. Xanh lá là hit, vàng cam là key mới; chip bên dưới cho biết ai bị loại.\n\nRồi đổi chính sách và so tỉ lệ hit cuối cùng trên cùng một luồng. A, B là key phổ biến; C, D, E đến rồi đi.",
          key: "Bắt đầu với LRU. Cân nhắc LFU khi một tập key ổn định phổ biến suốt ngày, và thêm TTL để dữ liệu cũ vẫn rời đi dù đang phổ biến.",
          lab: {
            title: "Luồng truy cập: A B C D A B E A B C D E A B F A",
            controls: {
              p: [
                "Chính sách",
                {
                  lru: "LRU – ít được dùng gần đây nhất",
                  lfu: "LFU – ít được dùng thường xuyên nhất",
                  fifo: "FIFO – vào trước, ra trước",
                  mru: "MRU – vừa được dùng gần nhất",
                  rand: "Thay thế ngẫu nhiên",
                  lifo: "LIFO – vào sau, ra trước",
                },
              ],
              t: "Số request đã xử lý",
            },
          },
        },
      ],
      metrics: {
        now: "Request",
        res: "Kết quả",
        hits: "Hit / miss",
        rate: "Tỉ lệ hit",
      },
    },
    "cache-patterns": {
      title: "Pattern cache và invalidation",
      summary: "Ai nạp dữ liệu vào cache, và dữ liệu cũ bị xóa thế nào: TTL, sự kiện và tag.",
      learn: ["Cache-aside, read-through, refresh-ahead", "Hết hạn theo TTL", "Invalidation theo sự kiện", "Cache tag và key nhất quán"],
      steps: [
        {
          title: "Lab: ba cách nạp dữ liệu",
          text: "**Cache-aside** là ngựa thồ: app đọc cache, khi miss thì đọc database và ghi kết quả vào cache. **Read-through** chuyển logic đó vào tầng cache. **Refresh-ahead** nạp lại các key nóng trước khi chúng hết hạn.\n\nChuyển qua lại và xem ai nói chuyện với database.",
          lab: {
            title: "Pattern nạp dữ liệu",
            controls: {
              p: [
                "Pattern",
                {
                  aside: "Cache-aside (nạp lười)",
                  through: "Read-through",
                  ahead: "Refresh-ahead",
                },
              ],
            },
          },
        },
        {
          title: "Invalidation: phần khó",
          text: "Giá thay đổi trong database, nhưng cache vẫn giữ giá trị cũ. Người dùng thấy 100 trong khi giá thật là 90.\n\n\"Trong khoa học máy tính chỉ có hai việc khó: invalidation cache và đặt tên.\" Có ba công cụ chính.",
        },
        {
          title: "TTL, sự kiện và tag",
          text: "**TTL**: mỗi key hết hạn sau một khoảng thời gian, giới hạn mức độ cũ của nó. Luôn đặt TTL. **Theo sự kiện**: khi dữ liệu đổi, xóa key trong cache (từ app, hoặc từ một luồng change data capture). **Tag**: gắn nhãn cho key để purge cả nhóm một lúc.\n\nƯu tiên **xóa** key hơn là cập nhật nó, để tránh race condition giữa hai bên cùng ghi.",
          key: "Dùng tên key nhất quán, có phiên bản (ví dụ `v2:product:42`). Key không nhất quán là nguyên nhân kinh điển của \"cache không chạy\".",
          notes: [
            {
              title: "Công cụ invalidation",
              text: "TTL      hết hạn sau N giây (đơn giản)\nsự kiện  xóa key khi dữ liệu đổi\ntag      purge mọi key gắn tag \"product:42\"",
            },
          ],
        },
      ],
      metrics: {
        pat: "Pattern",
        who: "Ai nạp khi miss",
        stale: "Thời gian có thể cũ",
      },
    },
    "cache-stampede": {
      title: "Stampede, hot key và kích thước cache",
      summary: "Khi một key phổ biến hết hạn, hàng nghìn request cùng lao vào database. Cách ngăn chặn, và cache nên lớn bao nhiêu.",
      learn: ["Vấn đề thundering herd", "Gộp request và lock", "Stale-while-revalidate và TTL có jitter", "Ước lượng kích thước cache"],
      steps: [
        {
          title: "Một key nóng hết hạn",
          text: "Key của trang chủ hết hạn. Trong 200 ms tiếp theo, hàng nghìn request cùng miss một lúc, và cái nào cũng chạy cùng một truy vấn đắt đỏ.\n\nDatabase bị đè bẹp bởi những việc giống hệt nhau: một **cache stampede** (thundering herd).",
        },
        {
          title: "Lab: chặn stampede",
          text: "Bật từng biện pháp phòng thủ. **Gộp request** (lock hoặc \"single flight\") cho một request dựng lại giá trị trong khi các request khác chờ. **Stale-while-revalidate** vẫn phục vụ giá trị cũ trong lúc một lần làm mới chạy ở nền. **Jitter** rải thời điểm hết hạn để nhiều key không cùng hết hạn một lúc.\n\nHãy xử lý cả **sự cố** cache một cách êm: nếu cache sập, quay về database cẩn thận, có giới hạn, thay vì đổ mọi thứ xuống database.",
          lab: {
            title: "Biện pháp phòng thủ",
            controls: {
              lock: "Gộp request (một lần dựng lại, số còn lại chờ)",
              swr: "Phục vụ bản cũ trong lúc làm mới",
              jit: "Thêm jitter vào TTL (key hết hạn ngẫu nhiên)",
            },
          },
        },
        {
          title: "Hot key",
          text: "Kể cả với tỉ lệ hit hoàn hảo, một key có thể quá phổ biến với một node cache duy nhất (trang cá nhân người nổi tiếng, món hàng flash sale).\n\nCách sửa: giữ một **cache nhỏ trong tiến trình** cho các key nóng nhất, hoặc **nhân bản** key ra nhiều node (key#1…key#8) và đọc ngẫu nhiên một bản.",
        },
        {
          title: "Lab: cache nên lớn cỡ nào?",
          text: "Ước lượng cache theo **tập nóng**, không phải toàn bộ dữ liệu. Theo quy tắc 80/20, cache 20% nóng nhất bắt được phần lớn lượt đọc. Cộng thêm phần phụ cho key, con trỏ và phân mảnh.\n\nRồi theo dõi tỉ lệ hit trên production và tăng cache cho tới khi thêm memory không cải thiện nữa.",
          key: "Cache thứ đang nóng, cho mọi thứ một TTL, bảo vệ database khỏi bầy đàn, và theo dõi tỉ lệ hit, memory và eviction.",
          lab: {
            title: "Ước lượng cache",
            controls: {
              items: "Số mục được đọc mỗi ngày",
              size: "Kích thước mục trung bình",
              hot: "Tỉ lệ \"nóng\"",
            },
          },
        },
      ],
      metrics: {
        dbq: "Truy vấn DB cho một key",
        db: "Database",
      },
    },
  },
  quiz: [
    {
      q: "Tỉ lệ hit tăng từ 90% lên 99%. Tải đọc lên database…",
      o: ["Giảm khoảng 9%", "Giảm khoảng 10 lần", "Giữ nguyên", "Tăng gấp đôi"],
      e: "Miss đi từ 10/100 xuống 1/100: ít hơn mười lần lượt đọc database.",
    },
    {
      q: "Chính sách ghi nào có thể mất dữ liệu nếu node cache sập?",
      o: ["Write-through", "Write-around", "Write-back", "Cache-aside"],
      e: "Write-back xác nhận lượt ghi trước khi nó tới database.",
    },
    {
      q: "Chính sách eviction mặc định phổ biến nhất là…",
      o: ["FIFO", "LRU", "MRU", "LIFO"],
      e: "Dữ liệu vừa dùng có khả năng được dùng lại, nên LRU hợp với hầu hết khối lượng công việc.",
    },
    {
      q: "Một key phổ biến hết hạn và 5.000 request đánh vào DB cùng lúc. Cách sửa tốt nhất?",
      o: ["TTL ngắn hơn", "Gộp request hoặc stale-while-revalidate", "Cache to hơn", "Chuyển sang LFU"],
      e: "Để một request dựng lại giá trị trong khi số còn lại chờ hoặc nhận bản cũ.",
    },
    {
      q: "Khi dữ liệu thay đổi, thao tác cache an toàn hơn thường là…",
      o: ["Cập nhật cache bằng giá trị mới", "Xóa key trong cache", "Khởi động lại cache", "Không làm gì; TTL sẽ lo"],
      e: "Xóa tránh được race khi hai bên ghi cập nhật cache sai thứ tự; lần đọc kế sẽ nạp dữ liệu mới.",
    },
  ],
};
