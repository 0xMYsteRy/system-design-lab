// Vietnamese text for m03. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Thiết kế hệ thống front-end",
  blurb: "Chiến lược render, hiệu năng web, hỗ trợ offline, CORS, và xây cho mọi người dùng.",
  lessons: {
    "rendering-strategies": {
      title: "Render: CSR, SSR và SSG",
      summary: "HTML được dựng ở đâu sẽ quyết định tốc độ, chi phí server, độ mới và SEO.",
      learn: ["Render phía client", "Render phía server", "Static generation và ISR", "Chọn theo từng trang"],
      steps: [
        {
          title: "Render phía client (CSR)",
          text: "Server gửi một trang HTML gần như trống cùng một gói JavaScript. Trình duyệt tải JS, chạy nó, rồi gọi API và tự dựng trang.\n\nCách này dễ host (chỉ là file trên CDN) và rất hợp với các màn hình kiểu ứng dụng sau khi đăng nhập, nhưng màn hình đầu tiên chậm và công cụ tìm kiếm có thể chỉ thấy một trang trống.",
        },
        {
          title: "Render phía server (SSR)",
          text: "Server dựng HTML đầy đủ cho mỗi request. Người dùng thấy nội dung ngay khi HTML tới; sau đó JavaScript \"hydrate\" để trang tương tác được.\n\nHiển thị đầu nhanh và SEO tốt, nhưng giờ bạn phải chạy server làm việc ở **mọi** lượt xem trang.",
        },
        {
          title: "Static generation (SSG)",
          text: "Dựng mỗi trang **một lần** lúc deploy và đặt HTML lên CDN. Lượt xem gần như không tốn gì và nhanh nhất có thể.\n\nĐiểm vướng: nội dung chỉ mới bằng lần build gần nhất. **Incremental static regeneration (ISR)** dựng lại từng trang ở nền sau mỗi vài phút.",
        },
        {
          title: "Lab: chọn theo từng trang",
          text: "Chuyển qua lại giữa bốn chiến lược và tăng round-trip time cho người dùng ở xa. CSR thiệt nhất vì cần vài round trip trước khi có gì hiện ra.\n\nCác framework hiện đại cho bạn chọn **theo từng trang**: trang marketing tĩnh, trang sản phẩm SSR, dashboard CSR.",
          key: "Làm việc càng sớm và càng ít lần càng tốt: lúc build nếu được, trên server nếu buộc phải vậy, trong trình duyệt cho những gì thực sự cá nhân và tương tác.",
          lab: {
            title: "Chọn một chiến lược",
            controls: {
              mode: [
                "Chiến lược render",
                {
                  csr: "CSR – trình duyệt dựng trang",
                  ssr: "SSR – server dựng mỗi lượt xem",
                  ssg: "SSG – dựng lúc deploy",
                  isr: "ISR – tĩnh, làm mới mỗi 60 s",
                },
              ],
              rtt: "Round-trip time của người dùng",
            },
          },
        },
      ],
      metrics: {
        fcp: "Nội dung đầu tiên",
        load: "Server xử lý / lượt xem",
        fresh: "Độ mới",
        seo: "SEO",
      },
    },
    "web-performance": {
      title: "Hiệu năng web: ít hơn, nhỏ hơn, muộn hơn",
      summary: "Lazy loading, code splitting, nén và cache: bộ công cụ cho trang tải nhanh.",
      learn: ["Giảm số request mạng", "Code splitting và lazy loading", "Nén và HTTP/2", "Core Web Vitals (LCP, INP, CLS)"],
      steps: [
        {
          title: "Trang chậm",
          text: "Một trang chậm điển hình tải một gói JavaScript khổng lồ, ba mươi ảnh kích thước gốc và vài file CSS, font, tất cả trước khi hiện nội dung chính.\n\nTrên điện thoại mạng chậm, mỗi byte và mỗi request đều gây hại. Các cách sửa gom về ba ý: **ít hơn, nhỏ hơn, muộn hơn**.",
        },
        {
          title: "Lab: áp dụng các cách sửa",
          text: "Bật từng tối ưu và xem số byte cùng LCP (lúc phần nội dung lớn nhất xuất hiện).\n\n**Ít hơn**: gộp file, dùng HTTP/2. **Nhỏ hơn**: nén, thu nhỏ ảnh, chia code. **Muộn hơn**: lazy-load phần bên dưới màn hình đầu.",
          key: "Request nhanh nhất là request không bao giờ gửi. Nhanh thứ nhì là một request nhỏ tới cache gần đó.",
          lab: {
            title: "Tối ưu trang",
            controls: {
              split: "Code splitting (tải JS theo trang)",
              lazy: "Lazy-load ảnh bên dưới màn hình đầu",
              webp: "Thu nhỏ + định dạng mới (WebP/AVIF)",
              gzip: "Nén văn bản (Brotli/gzip)",
              h2: "HTTP/2 + gộp file nhỏ",
            },
          },
        },
        {
          title: "Core Web Vitals",
          text: "Google đo ba thứ từ người dùng thật: nội dung chính hiện nhanh cỡ nào (**LCP**), trang phản hồi thao tác nhanh cỡ nào (**INP**), và trang nhảy lung tung bao nhiêu khi đang tải (**CLS**).\n\nHãy đo trên thiết bị thật, đừng chỉ đo trên laptop nhanh của bạn. Các tác vụ JavaScript dài làm hại INP; ảnh không đặt kích thước làm hại CLS.",
          notes: [
            {
              title: "Core Web Vitals (mức tốt)",
              text: "LCP  nội dung lớn nhất hiện ra   < 2.5 s\nINP  phản hồi một lần chạm      < 200 ms\nCLS  bố cục nhảy lung tung      < 0.1",
            },
          ],
        },
      ],
      metrics: {
        req: "Số request",
        kb: "Dung lượng tải về",
        lcp: "Nội dung lớn nhất (LCP)",
      },
    },
    "offline-workers": {
      title: "Hỗ trợ offline và Web Worker",
      summary: "Service worker giữ ứng dụng chạy khi mất mạng; web worker giữ trang luôn mượt.",
      learn: ["Service worker chặn được những gì", "Cache-first và network-first", "Progressive enhancement", "Chuyển việc nặng sang web worker"],
      steps: [
        {
          title: "Một proxy nằm trong trình duyệt",
          text: "**Service worker** là một script đứng giữa trang và mạng. Mọi request từ trang đều đi qua nó, và nó có thể trả lời từ **cache** riêng.\n\nNó chạy tách khỏi trang và vẫn hoạt động sau khi đóng tab (cho push notification và đồng bộ nền).",
        },
        {
          title: "Lab: tắt mạng",
          text: "Chọn **không có service worker** và tắt mạng: người dùng nhận trang lỗi. Giờ thử **network first** và **cache first**.\n\nCache-first tải phần khung ứng dụng ngay lập tức mỗi lần và làm mới ở nền. Đây là cách nhiều web app có cảm giác nhanh như ứng dụng native.",
          key: "**Progressive enhancement**: trang chạy ở mức cơ bản ở mọi nơi, và tốt hơn khi trình duyệt hỗ trợ nhiều hơn.",
          lab: {
            title: "Điều kiện mạng",
            controls: {
              off: "Tắt mạng",
              strat: [
                "Chiến lược cache",
                {
                  none: "Không có service worker",
                  net: "Network first, cache dự phòng",
                  cache: "Cache first (khung ứng dụng)",
                },
              ],
            },
          },
        },
        {
          title: "Web worker: giữ UI mượt",
          text: "JavaScript trên trang chạy trên một luồng chính, luồng này cũng lo xử lý click và vẽ giao diện. Một việc nặng (đọc file lớn, lọc ảnh, đánh index tìm kiếm) làm trang đơ.\n\n**Web worker** chạy code trên một luồng nền. Trang gửi nó một message, tiếp tục làm việc, và nhận kết quả sau.",
        },
      ],
      metrics: {
        net: "Mạng",
        res: "Kết quả trang",
        ui: "Luồng UI",
      },
    },
    cors: {
      title: "CORS và Same-Origin Policy",
      summary: "Vì sao frontend ở domain này không gọi thẳng API ở domain khác được, và server cho phép bằng cách nào.",
      learn: ["Same-origin policy", "Origin là gì", "Request preflight OPTIONS", "Cấu hình CORS an toàn"],
      steps: [
        {
          title: "Same-origin policy",
          text: "Trình duyệt chỉ cho một trang đọc phản hồi từ **chính origin của nó** (cùng scheme, host và port). Điều này ngăn mọi website bạn ghé vào đọc API ngân hàng của bạn bằng cookie của bạn.\n\nFrontend của chính bạn ở **app.shop.com** gọi **api.shop.com** cũng là cross-origin, nên mặc định trình duyệt chặn việc đọc phản hồi.",
          notes: [
            {
              title: "origin = scheme + host + port",
              text: "https://app.shop.com\nhttps://api.shop.com   ← khác host",
            },
          ],
        },
        {
          title: "Preflight: xin phép trước",
          text: "Với request không đơn giản (body JSON, header tùy chỉnh, PUT/DELETE), trình duyệt gửi trước một **OPTIONS preflight** để hỏi: \"app.shop.com có được gửi request này không?\"\n\nServer trả lời bằng các header **Access-Control-Allow-***. CORS do trình duyệt thực thi, dựa trên luật mà server công bố.",
          notes: [
            {
              title: "Server trả lời",
              text: "Access-Control-Allow-Origin: https://app.shop.com\nAccess-Control-Allow-Methods: GET, POST\nAccess-Control-Allow-Headers: Content-Type",
            },
          ],
        },
        {
          title: "Lab: cấu hình API",
          text: "Thử từng thiết lập. Với một origin chính xác, ứng dụng của bạn chạy còn site khác bị chặn. Wildcard kèm cookie bị trình duyệt từ chối.\n\nCORS **không phải** tính năng bảo mật phía server: những công cụ như curl bỏ qua nó. API của bạn vẫn cần xác thực.",
          key: "Cho phép một danh sách ngắn các origin chính xác. Đừng bao giờ phản chiếu lại bất kỳ header Origin nào gửi tới.",
          lab: {
            title: "Thiết lập CORS trên server",
            controls: {
              cfg: [
                "Access-Control-Allow-Origin",
                {
                  none: "(không gửi)",
                  app: "https://app.shop.com",
                  star: "* (bất kỳ ai)",
                },
              ],
              cred: "Request có gửi cookie (credentials)",
            },
          },
        },
      ],
      metrics: {
        origin: "Các origin",
        result: "Quyết định của trình duyệt",
      },
    },
    "a11y-i18n-responsive": {
      title: "Accessibility, i18n và Responsive",
      summary: "Một trang, nhiều kiểu người dùng: trình đọc màn hình, ngôn ngữ khác, màn hình nhỏ và trình duyệt cũ.",
      learn: ["HTML ngữ nghĩa và ARIA", "Quốc tế hóa và bản địa hóa", "Bố cục responsive", "Tương thích trình duyệt"],
      steps: [
        {
          title: "Accessibility (khả năng tiếp cận)",
          text: "Khoảng một phần sáu số người có khuyết tật. **HTML ngữ nghĩa** (button thật, heading, label, alt text) giúp trình đọc màn hình và bàn phím hoạt động mà không tốn công. ARIA lấp chỗ trống cho các widget tùy chỉnh.\n\nAccessibility cũng là việc của design system: độ tương phản màu, trạng thái focus và tùy chọn chuyển động nên nằm trong component dùng chung.",
        },
        {
          title: "Quốc tế hóa (i18n)",
          text: "**i18n** nghĩa là xây sao cho chữ, ngày tháng, số và tiền tệ đổi được mà không sửa code: không cứng chuỗi trong code, bố cục co giãn cho từ dài hơn, hỗ trợ viết từ phải sang trái.\n\n**l10n** là chính việc dịch. \"1,234.5\" trong tiếng Anh là \"1.234,5\" trong tiếng Việt.",
          notes: [
            {
              text: "i18n: xây để chữ/định dạng đổi được\nl10n: dịch thật cho vi-VN",
            },
          ],
        },
        {
          title: "Responsive và tương thích",
          text: "**Responsive design** dùng lưới co giãn và media query để một trang vừa với điện thoại 360 px lẫn màn hình 4K. Thiết kế từ mobile trước.\n\n**Tương thích trình duyệt**: quyết định hỗ trợ trình duyệt nào, dùng feature detection, và chỉ thêm polyfill ở chỗ cần.",
          key: "Thiết kế hệ thống front-end không chỉ là hiệu năng. Đó là làm một codebase chạy cho mọi người dùng và mọi thiết bị.",
        },
      ],
      metrics: {
        reach: "Số người dùng được",
      },
    },
  },
  quiz: [
    {
      q: "Một trang tài liệu đổi mỗi tuần một lần và phải tải nhanh khắp thế giới. Chiến lược render tốt nhất?",
      o: ["Render phía client", "Render phía server ở mọi request", "Static generation phục vụ từ CDN", "Render trong web worker"],
      e: "Dựng một lần lúc deploy, phục vụ từ edge. Không phải tính gì cho mỗi lượt xem.",
    },
    {
      q: "Service worker cho phép bạn làm gì?",
      o: ["Chạy SQL trong trình duyệt", "Chặn request mạng và trả lời từ cache, kể cả khi offline", "Tăng tốc CPU", "Vượt qua CORS"],
      e: "Nó là một proxy lập trình được trong trình duyệt, dùng cho hỗ trợ offline, chiến lược cache và push.",
    },
    {
      q: "Frontend ở app.shop.com không đọc được phản hồi từ api.shop.com. Vì sao?",
      o: ["DNS hỏng", "Hai bên khác origin và API không gửi header CORS", "Bắt buộc phải HTTPS", "API đang sập"],
      e: "Host khác nhau là origin khác nhau. API phải cho phép origin của frontend qua Access-Control-Allow-Origin.",
    },
    {
      q: "Thay đổi nào chủ yếu cải thiện vế \"muộn hơn\" trong ít hơn/nhỏ hơn/muộn hơn?",
      o: ["Nén Brotli", "Lazy-load ảnh bên dưới màn hình đầu", "HTTP/2", "Đổi ảnh sang WebP"],
      e: "Lazy loading hoãn việc đến khi cần, nên màn hình đầu tải sớm hơn.",
    },
    {
      q: "Một lần parse JSON nặng làm trang đơ 2 giây. Cách sửa tốt nhất?",
      o: ["Chuyển sang web worker", "Thêm CDN", "Dùng SSR", "Tăng TTL của cache"],
      e: "Web worker chạy trên luồng nền, nên luồng UI vẫn rảnh để phản hồi thao tác.",
    },
  ],
};
