// Vietnamese text for m06. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Mạng phân phối nội dung (CDN)",
  blurb: "Cache ở edge khắp thế giới, tỉ lệ hit, cache header và phát hành phiên bản mới an toàn.",
  lessons: {
    "cdn-how": {
      title: "CDN hoạt động thế nào",
      summary: "Bản sao nội dung đặt trên server gần mỗi người dùng: trang nhanh hơn và origin nhàn hơn nhiều.",
      learn: ["Edge server (PoP) và origin", "Cache hit và miss ở edge", "Vì sao CDN giảm latency và chi phí", "Thứ gì nên đưa lên CDN"],
      steps: [
        {
          title: "Ai cũng đi tới origin",
          text: "Server của bạn ở Mỹ. Một người dùng ở Hà Nội cách khoảng **230 ms** mỗi round trip, và một trang cần hàng chục file. Mọi người dùng trên thế giới cũng đánh vào đúng một origin cho từng bức ảnh.\n\nNgười dùng ở xa thấy site chậm, và origin phải trả cho toàn bộ băng thông.",
        },
        {
          title: "Edge gần người dùng",
          text: "**CDN** chạy hàng trăm **edge server** (điểm hiện diện, PoP) khắp thế giới. DNS đưa mỗi người dùng tới edge gần nhất. Nếu edge có sẵn file, nó trả lời ngay: đó là **cache hit**.\n\nKhi **miss**, edge lấy file từ origin một lần, lưu lại, rồi từ đó phục vụ mọi người ở gần.",
          key: "CDN là một cache sống gần người dùng. Nó cắt giảm latency và gánh phần lớn tải và băng thông thay cho origin.",
        },
        {
          title: "Lab: tinh chỉnh CDN",
          text: "Đo từ Hà Nội khi bật và tắt CDN. Rồi hạ tỉ lệ hit: ở 50% CDN vẫn có ích, nhưng origin lại phải gánh một nửa traffic.\n\nĐo từ Ohio, cạnh origin: CDN gần như không đổi latency ở đó, nhưng vẫn giảm tải cho origin.",
          lab: {
            title: "Thiết lập CDN",
            controls: {
              on: "Bật CDN",
              hit: "Tỉ lệ hit ở edge",
              reg: [
                "Đo từ",
                {
                  asia: "Hà Nội",
                  eu: "Berlin",
                  us: "Ohio",
                },
              ],
            },
          },
        },
        {
          title: "Nên đưa gì lên CDN",
          text: "Bất cứ thứ gì **giống nhau với nhiều người dùng** và ít thay đổi đều rất hợp với CDN: tài nguyên tĩnh, video, file tải về.\n\nCDN hiện đại còn có thể cache phản hồi API trong thời gian ngắn, chạy code ở edge, terminate TLS gần người dùng, và hấp thụ tấn công DDoS trước khi chúng tới bạn.",
          notes: [
            {
              title: "Rất hợp",
              text: "ảnh, CSS, JS, font\nsegment video (streaming)\nfile cài phần mềm, bản vá game\ntoàn bộ site tĩnh",
            },
            {
              title: "Cẩn thận",
              text: "HTML cá nhân hóa, lời gọi API\n(chỉ với TTL ngắn / logic ở edge)",
            },
          ],
        },
      ],
      metrics: {
        lat: "Thời gian tải (người dùng châu Á)",
        origin: "Request tới origin",
        hit: "Tỉ lệ hit ở edge",
      },
    },
    "cdn-caching-rules": {
      title: "Cache header, đánh phiên bản và invalidation",
      summary: "Báo cho CDN và trình duyệt giữ nội dung bao lâu, và phát hành bản mới mà không dính file cũ.",
      learn: ["Cache-Control và max-age", "Tên file có đánh phiên bản (fingerprint)", "Invalidation và purge", "CDN push và pull"],
      steps: [
        {
          title: "Origin quyết định bằng header",
          text: "Origin báo cho các cache phải làm gì qua header **Cache-Control**. **max-age=3600** nghĩa là \"ai cũng được giữ bản này một giờ\". **no-store** nghĩa là \"không bao giờ cache\".\n\nmax-age càng dài thì tỉ lệ hit càng cao, và một file đã đổi càng có thể bị cũ lâu hơn.",
          notes: [
            {
              text: "Cache-Control: public, max-age=3600",
            },
          ],
        },
        {
          title: "Lab: phát hành phiên bản 2",
          text: "Chọn **max-age=1 ngày, cùng tên file**, rồi deploy v2. Người dùng vẫn ở code cũ. Purge CDN có giúp, nhưng trình duyệt vẫn giữ bản cache riêng.\n\nGiờ chọn **tên có phiên bản** và deploy. Bản build mới có tên file mới, nên chẳng có gì cũ để phải vật lộn.",
          key: "**Gắn dấu vân tay vào tên file tĩnh và cache chúng một năm.** Giữ HTML sống ngắn để nó trỏ tới tên file mới nhất.",
          lab: {
            title: "Chính sách cache",
            controls: {
              pol: [
                "Chính sách cho app.js",
                {
                  nostore: "no-store (không bao giờ cache)",
                  short: "max-age=60, cùng tên file",
                  long: "max-age=1 ngày, cùng tên file",
                  ver: "max-age=1 năm + tên có phiên bản app.3f9a.js",
                },
              ],
              dep: "🚀 Deploy v2",
              purge: "🧹 Purge cache CDN",
            },
          },
        },
        {
          title: "Invalidation, push hay pull, bảo mật",
          text: "**Invalidation** (purge) bảo các edge bỏ một file; dùng cho trường hợp khẩn cấp, không phải mỗi lần deploy. **Cache tag** cho phép purge cả nhóm đối tượng một lúc.\n\nHầu hết CDN là **pull**: chúng lấy file khi có yêu cầu. CDN **push** hợp với file lớn bạn upload một lần. Bật HTTPS ở edge, hạn chế ai được truy cập thẳng origin, và theo dõi tỉ lệ hit cùng tỉ lệ lỗi.",
          notes: [
            {
              title: "CDN pull",
              text: "edge lấy từ origin khi miss\ndễ, là mặc định",
            },
            {
              title: "CDN push",
              text: "bạn tự upload file lên CDN\ncho file lớn, ít đổi (video, bộ cài)",
            },
          ],
        },
      ],
      metrics: {
        hit: "Tỉ lệ hit ở edge",
        stale: "Người dùng còn bản cũ",
        origin: "Tải lên origin",
      },
    },
  },
  quiz: [
    {
      q: "Chuyện gì xảy ra khi cache CDN bị miss?",
      o: ["Người dùng nhận lỗi", "Edge lấy file từ origin, lưu lại, rồi phục vụ", "Trình duyệt thử lại sau", "DNS thay đổi"],
      e: "Miss đi tới origin một lần; người dùng ở gần sau đó sẽ được hit.",
    },
    {
      q: "Cách tốt nhất để cache các gói JavaScript?",
      o: ["no-store", "max-age=60 với cùng tên", "max-age dài với mã hash nội dung trong tên file", "Purge sau mỗi request"],
      e: "Bản build mới có tên file mới, nên bạn cache mãi mãi mà không lo bị cũ.",
    },
    {
      q: "Với site đặt ở Mỹ, người dùng nào được CDN giảm latency ít nhất?",
      o: ["Người dùng ở Hà Nội", "Người dùng ở Berlin", "Người dùng ngay cạnh origin ở Mỹ", "Ai cũng được như nhau"],
      e: "CDN rút ngắn khoảng cách; người dùng vốn đã gần origin tiết kiệm được ít latency (nhưng tải lên origin vẫn giảm).",
    },
    {
      q: "Thứ nào không hợp để cache lâu trên CDN?",
      o: ["Ảnh sản phẩm", "Font", "Trang tài khoản cá nhân hóa", "Segment video"],
      e: "Nội dung cá nhân hóa khác nhau theo từng người; cache rộng rãi có nguy cơ cho người này xem dữ liệu của người kia.",
    },
  ],
};
