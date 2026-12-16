// Vietnamese text for m11. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Server và các pattern kiến trúc",
  blurb: "Web server và app server, từ monolith đến microservice, gateway, discovery và các phong cách hiện đại.",
  lessons: {
    "web-vs-app-server": {
      title: "Web server và application server",
      summary: "NGINX đứng trước lo file tĩnh, TLS và proxy; ứng dụng của bạn đứng sau chạy logic nghiệp vụ.",
      learn: ["Web server làm gì", "Application server làm gì", "Reverse proxy", "Stack hiện đại"],
      steps: [
        {
          title: "Web server",
          text: "**Web server** (NGINX, Apache, Caddy) nói HTTP cực kỳ hiệu quả. Nó phục vụ file tĩnh, terminate TLS, nén phản hồi, áp giới hạn và giữ hàng chục nghìn kết nối rảnh với chi phí rẻ.\n\nNó không biết luật nghiệp vụ của bạn.",
        },
        {
          title: "Application server",
          text: "**Application server** chạy code của bạn: Express, Django, Spring Boot, Rails. Nó lo định tuyến, xác thực, logic nghiệp vụ và truy cập database, rồi trả về JSON hoặc HTML.\n\nNGINX đóng vai **reverse proxy**: nó chuyển request động sang app và tự phục vụ file tĩnh.",
          key: "Web server = đường ống HTTP và file tĩnh. App server = logic của bạn. Đặt cái đầu trước cái sau.",
          notes: [
            {
              title: "nginx.conf",
              text: "location /static/ { root /var/www; }\nlocation /api/ {\n  proxy_pass http://app:3000;\n}",
            },
          ],
        },
        {
          title: "Phiên bản hiện đại",
          text: "Ngày nay vai trò \"web server\" thường chia cho CDN (file tĩnh), load balancer cloud hoặc Kubernetes ingress (TLS, định tuyến), và một sidecar proxy. App server chạy dưới dạng container thêm bớt thoải mái.\n\nÝ tưởng vẫn vậy: một tầng HTTP mỏng, nhanh ở phía trước, logic app stateless ở phía sau.",
        },
      ],
      metrics: {
        who: "Ai xử lý",
        what: "Loại request",
      },
    },
    "architecture-patterns": {
      title: "Monolith, phân tầng, SOA, microservice",
      summary: "Bốn cách tổ chức một ứng dụng, và con đường tiến hóa mà đa số sản phẩm thành công đi qua.",
      learn: ["Kiến trúc monolith", "Kiến trúc phân tầng", "Kiến trúc hướng dịch vụ (SOA)", "Microservice và cái giá của nó"],
      steps: [
        {
          title: "Monolith",
          text: "Một codebase, một lần deploy, một database. Xây nhanh, dễ debug và test. Hãy bắt đầu ở đây.\n\nĐa số sản phẩm thành công bắt đầu bằng monolith (Shopify và Stack Overflow vẫn chạy những monolith lớn). Giới hạn của nó lộ ra khi nhiều nhóm giẫm chân lên nhau.",
        },
        {
          title: "Phân tầng",
          text: "Giao diện → nghiệp vụ → truy cập dữ liệu. Mỗi tầng chỉ gọi tầng ngay dưới. Giữ cho monolith ngăn nắp.",
        },
        {
          title: "Hướng dịch vụ (SOA)",
          text: "Các service lớn nói chuyện qua một enterprise service bus, thường dùng chung database. Tiền thân của microservice.",
        },
        {
          title: "Microservice",
          text: "Nhiều service nhỏ, mỗi cái sở hữu dữ liệu riêng và deploy độc lập. Mở rộng được đội ngũ; tốn kém nhiều về vận hành, quan sát và lỗi mạng.\n\nMỗi service có database riêng, nên không nhóm nào khác làm hỏng nó bằng cách sửa một bảng dùng chung. Cái giá: transaction phân tán, lỗi mạng, API có phiên bản, và nhiều hạ tầng hơn hẳn.",
        },
        {
          title: "Lab: so sánh cạnh nhau",
          text: "Chuyển qua lại giữa bốn kiểu và so sánh deploy, mở rộng đội ngũ và kiểu hỏng.\n\n**Con đường tiến hóa** thường gặp: một monolith có cấu trúc tốt (chia module, phân tầng) → tách vài service ở chỗ việc mở rộng hoặc quyền sở hữu của nhóm đòi hỏi → thêm service chỉ khi tổ chức lớn lên.",
          key: "Microservice giải quyết một vấn đề tổ chức (nhiều nhóm) bằng một cái giá kỹ thuật. Đừng bắt đầu ở đó khi chỉ có năm kỹ sư.",
          lab: {
            title: "Kiến trúc",
            controls: {
              a: [
                "Pattern",
                {
                  mono: "Monolith",
                  layer: "Phân tầng",
                  soa: "Hướng dịch vụ (SOA)",
                  micro: "Microservice",
                },
              ],
            },
          },
        },
      ],
      metrics: {
        arch: "Kiến trúc",
        deploy: "Deploy",
        team: "Mở rộng đội ngũ",
        fail: "Kiểu hỏng",
      },
    },
    "gateway-discovery": {
      title: "API gateway, service discovery và mesh",
      summary: "Client tiếp cận hàng chục service thế nào, các service tìm thấy nhau ra sao, và những việc dùng chung đặt ở đâu.",
      learn: ["API gateway làm gì", "Discovery phía client và phía server", "Service registry và health", "Sidecar và service mesh"],
      steps: [
        {
          title: "API gateway",
          text: "Client không nên phải biết tới 40 service nội bộ. **API gateway** là cửa ngõ duy nhất: nó xác thực request, áp rate limit, định tuyến tới đúng service, và có thể gộp nhiều lời gọi thành một phản hồi cho ứng dụng di động.\n\nGiữ logic nghiệp vụ **ngoài** gateway, nếu không nó thành một monolith mới mà nhóm nào cũng phải sửa.",
        },
        {
          title: "\"Orders\" đang ở đâu lúc này?",
          text: "Service chạy thành nhiều instance có địa chỉ IP đổi liên tục: autoscaling, deploy, sập. Gõ cứng địa chỉ là bất khả thi.\n\n**Service discovery** trả lời câu \"các instance khỏe của orders đang ở đâu ngay lúc này?\"",
        },
        {
          title: "Service registry",
          text: "Các instance tự **đăng ký** và gửi heartbeat; instance chết bị loại ra. Bên gọi hoặc hỏi registry rồi tự chọn một instance (**discovery phía client**), hoặc gọi một tên ổn định mà load balancer phân giải (**discovery phía server**, như Kubernetes Service và DNS).",
        },
        {
          title: "Sidecar và service mesh",
          text: "Trong **service mesh** (Istio, Linkerd), mỗi service có một proxy nhỏ đứng cạnh (**sidecar**). Mọi traffic đi qua các proxy này, chúng thêm mutual TLS, retry, timeout, circuit breaking và metric mà không phải sửa code ứng dụng.\n\nRất mạnh cho fleet lớn, nhưng là thêm hạ tầng phải vận hành và debug.",
          key: "Gateway cho traffic bắc-nam (client → service). Discovery và mesh cho traffic đông-tây (service → service).",
        },
      ],
      metrics: {
        piece: "Thành phần",
        job: "Nhiệm vụ",
      },
    },
    "modern-patterns": {
      title: "Event-driven, serverless và BFF",
      summary: "Ba phong cách hiện đại: service phản ứng theo sự kiện, function tự co về 0, và backend riêng cho từng frontend.",
      learn: ["Kiến trúc event-driven", "Serverless function", "Backend-for-frontend (BFF)", "Modular monolith"],
      steps: [
        {
          title: "Event-driven",
          text: "Thay vì order service gọi thẳng email, kho hàng và analytics, nó phát một sự kiện: **OrderPlaced**. Mỗi service quan tâm tự đăng ký và phản ứng theo cách của mình.\n\nCó thể thêm consumer mới mà không động tới producer. Đánh đổi: luồng xử lý khó theo dõi hơn, và bạn phải xử lý trùng lặp và thứ tự.",
        },
        {
          title: "Serverless",
          text: "Với **serverless** (AWS Lambda, Cloud Functions, Cloudflare Workers), bạn deploy function, nền tảng chạy bao nhiêu bản cũng được tùy nhu cầu, co về không khi rảnh. Bạn trả tiền theo mỗi lần gọi.\n\nTuyệt cho code kết nối, webhook và khối lượng công việc giật cục. Cẩn thận với cold start, giới hạn thời gian chạy, và chi phí khi tải cao liên tục.",
        },
        {
          title: "Backend for frontend",
          text: "**BFF** là một backend mỏng cho mỗi loại client. BFF di động trả payload gọn, tối ưu cho mạng chậm; BFF web trả dữ liệu đầy đủ hơn. Mỗi nhóm frontend sở hữu BFF của mình.\n\nVà nhớ tới **modular monolith**: một khối deploy, nhưng ranh giới module bên trong rất chặt. Nó cho phần lớn cấu trúc của microservice mà không có chuyện mạng.",
          key: "Chọn phong cách đơn giản nhất phù hợp. Kết hợp chúng là chuyện bình thường: một modular monolith phát sự kiện, cộng vài function cho phần kết nối.",
        },
      ],
      metrics: {
        style: "Phong cách",
        good: "Hợp cho",
      },
    },
  },
  quiz: [
    {
      q: "Việc nào thuộc về web server như NGINX thay vì app server?",
      o: ["Tính tổng tiền đơn hàng", "Phục vụ file tĩnh và terminate TLS", "Ghi vào database", "Kiểm tra quyền nghiệp vụ"],
      e: "NGINX lo đường ống HTTP; logic nghiệp vụ nằm trong app server.",
    },
    {
      q: "Một startup 6 người đang chọn kiến trúc. Mặc định tốt nhất?",
      o: ["30 microservice", "Một monolith có cấu trúc tốt", "SOA với ESB", "Chỉ dùng serverless"],
      e: "Modular monolith xây và sửa nhanh nhất; tách service sau khi cần.",
    },
    {
      q: "Service discovery giải quyết vấn đề gì?",
      o: ["Mã hóa traffic", "Tìm các instance khỏe hiện tại của một service", "Cache phản hồi", "Chọn database"],
      e: "Instance thay đổi liên tục; một registry hoặc DNS theo dõi chúng đang ở đâu.",
    },
    {
      q: "Trong microservice, vì sao mỗi service sở hữu database riêng?",
      o: ["Database miễn phí", "Để các nhóm đổi schema và deploy độc lập", "Để khỏi backup", "Để join nhanh hơn"],
      e: "Database dùng chung trói các service lại với nhau; sở hữu dữ liệu giữ chúng độc lập.",
    },
  ],
};
