// Vietnamese text for m05. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Cân bằng tải (Load Balancing)",
  blurb: "Health check, load balancer dự phòng, sáu thuật toán đua với nhau, L4 và L7.",
  lessons: {
    "lb-basics": {
      title: "Cơ bản về load balancer",
      summary: "Chia traffic, né server hỏng nhờ health check, và tránh để chính load balancer thành single point of failure.",
      learn: ["Load balancer làm gì", "Health check", "Active-passive và active-active", "Load balancer phần cứng và phần mềm"],
      steps: [
        {
          title: "Cảnh sát giao thông",
          text: "**Load balancer** đứng trước một nhóm server và giao mỗi request đến cho một server trong đó. Client chỉ biết một địa chỉ; các server phía sau có thể thay đổi thoải mái.\n\nNó chia tải đều, cho phép thêm năng lực, và che giấu sự cố, miễn là nó biết server nào đang khỏe.",
        },
        {
          title: "Health check",
          text: "Server 2 sập. Cho đến khi load balancer phát hiện, cứ ba request lại có một cái lỗi.\n\nLoad balancer hỏi thăm từng server bằng **health check** (ví dụ GET /health mỗi 5 giây). Sau vài lần thất bại liên tiếp, nó đánh dấu server không khỏe và ngừng gửi traffic tới.",
          notes: [
            {
              text: "GET /health\nmỗi 5 s",
            },
          ],
        },
        {
          title: "Đi vòng qua chỗ hỏng",
          text: "Giờ toàn bộ traffic đi tới hai server khỏe, và load balancer vẫn tiếp tục thăm dò server 2 để đưa nó trở lại khi hồi phục.\n\nMột health check tốt kiểm tra đúng thứ quan trọng (app có kết nối được database không?) nhưng vẫn rẻ, để chính nó không làm quá tải thứ gì.",
          key: "Health check biến một server chết từ sự cố toàn hệ thống thành việc hụt đi chút năng lực.",
        },
        {
          title: "Ai cân bằng cho load balancer?",
          text: "Giờ chính load balancer hỏng. Ba server khỏe mạnh, vậy mà request nào cũng lỗi.\n\nLoad balancer là single point of failure trừ khi bản thân nó cũng được dự phòng.",
        },
        {
          title: "Cặp active-passive",
          text: "Chạy hai load balancer dùng chung một **IP ảo**. Bản standby gửi heartbeat tới bản active; khi heartbeat ngừng, nó chiếm IP trong vài giây.\n\n**Active-active** đi xa hơn: cả hai cùng gánh traffic mọi lúc (thường nhờ DNS trả về cả hai), nên không có năng lực nào ngồi không.",
        },
        {
          title: "Phần cứng, phần mềm, cloud",
          text: "Load balancer **phần cứng** (F5, Citrix) là thiết bị nhanh, đắt và năng lực cố định. Load balancer **phần mềm** (NGINX, HAProxy, Envoy) chạy trên server thường và scale out được. Load balancer **cloud** (AWS ALB/NLB, Google Cloud LB) được quản lý và dự phòng sẵn cho bạn.\n\nCác site lớn còn cân bằng ở tầng DNS, trả về các địa chỉ load balancer khác nhau cho từng nhóm người dùng.",
        },
      ],
      metrics: {
        healthy: "Server khỏe",
        err: "Tỉ lệ lỗi",
        spof: "Điểm yếu nhất",
      },
    },
    "lb-algorithms": {
      title: "Các thuật toán cân bằng tải",
      summary: "Round robin, weighted, least connections, least response time, IP hash và random, chạy đua trên cùng một luồng traffic.",
      learn: [
        "Mỗi thuật toán chọn server thế nào",
        "Vì sao round robin chật vật khi server không đều",
        "Least connections và least response time",
        "Khi nào IP hash có ích, khi nào gây hại",
      ],
      steps: [
        {
          title: "Round robin",
          text: "**Round robin** chia request lần lượt: 1, 2, 3, 4, 1, 2, 3, 4… Nó đơn giản và công bằng nếu mọi server và mọi request đều như nhau.\n\nNhưng server 3 ở đây to gấp đôi, nên nó ngồi không một nửa. Và nếu một request lâu gấp 10 lần những cái khác, round robin cũng chẳng quan tâm.",
        },
        {
          title: "Thuật toán có trọng số và động",
          text: "**Weighted round robin** cho server to nhiều lượt hơn. **Least connections** gửi mỗi request tới server đang xử lý ít request nhất, nên thích ứng được với request chậm. **Least response time** còn xét mỗi server dạo gần đây nhanh cỡ nào.\n\n**IP hash** luôn gửi một client tới cùng một server (có ích cho cache hoặc sticky session). **Random** đơn giản và, khi có nhiều server, gần tốt bằng round robin.",
          notes: [
            {
              title: "Thực đơn",
              text: "weighted RR   máy to được nhiều lượt hơn\nleast conn    ít request đang mở nhất\nleast resp.   số kết nối × latency gần đây\nIP hash       cùng client → cùng server\nrandom        chọn bừa (bất ngờ là ổn)",
            },
          ],
        },
        {
          title: "Lab: cho các thuật toán đua",
          text: "Lần chạy nào cũng dùng cùng 600 request. So sánh latency p99 giữa các thuật toán. Rồi làm server 2 chậm đi và chạy lại.\n\nRound robin và random cứ tiếp tục đổ việc cho server chậm. Least connections và least response time nhận ra việc đang dồn ứ ở đó và lùi lại.",
          key: "Khi server hoặc request không đồng đều, hãy chọn thuật toán **nhìn vào server** (least connections / least response time) thay vì thuật toán chỉ chia lượt.",
          lab: {
            title: "Cùng 600 request, khác thuật toán",
            controls: {
              algo: [
                "Thuật toán",
                {
                  rr: "Round robin",
                  wrr: "Weighted round robin",
                  lc: "Least connections",
                  lrt: "Least response time",
                  ip: "IP hash",
                  rand: "Random",
                },
              ],
              slow: "Server 2 chậm đi 4 lần (hàng xóm ồn ào)",
            },
          },
        },
        {
          title: "IP hash và client nóng",
          text: "Với IP hash, vài client cực bận (một văn phòng lớn sau một địa chỉ NAT, hay một đối tác gọi API của bạn) luôn rơi vào cùng một server. Server đó chạy nóng trong khi các server khác ngồi không.\n\nChỉ dùng hash khi bạn cần **gắn kết** (ví dụ để trúng cache ấm trên từng server), và khi có thể thì hash theo thứ gì đó phân bố đều hơn IP.",
          lab: {
            controls: {
              algo: [
                "Thuật toán",
                {
                  ip: "IP hash",
                  lc: "Least connections",
                },
              ],
              slow: "Server 2 chậm",
            },
          },
        },
      ],
      metrics: {
        algo: "Thuật toán",
        p50: "Latency p50",
        p99: "Latency p99",
        spread: "Phần của server bận nhất",
      },
    },
    "l4-vs-l7": {
      title: "Layer 4 và Layer 7, TLS và draining",
      summary: "Cân bằng theo kết nối hay theo request HTTP, terminate TLS, và rút server ra mà không làm rớt người dùng.",
      learn: ["Cân bằng L4 (TCP) và L7 (HTTP)", "Định tuyến theo path và header", "TLS termination", "Connection draining"],
      steps: [
        {
          title: "Lab: L4 hay L7?",
          text: "Load balancer **Layer 4** làm việc với kết nối TCP: nó chỉ thấy địa chỉ IP và port. Load balancer **Layer 7** hiểu HTTP: nó có thể định tuyến **/api** tới API server và **/img** tới dịch vụ ảnh.\n\nChuyển chế độ. Rồi bật **TLS termination**, thứ mà L7 cần để đọc được request đã mã hóa.",
          key: "L4: nhanh và đơn giản hơn. L7: định tuyến thông minh hơn. Nhiều hệ thống đặt một load balancer L4 trước các proxy L7.",
          lab: {
            title: "Loại load balancer",
            controls: {
              mode: [
                "Chế độ",
                {
                  l4: "Layer 4 (TCP / UDP)",
                  l7: "Layer 7 (HTTP)",
                },
              ],
              tls: "Terminate TLS tại load balancer",
            },
          },
        },
        {
          title: "TLS termination",
          text: "Giải mã TLS tại load balancer nghĩa là chứng chỉ nằm ở một chỗ và app server khỏi phải làm việc mã hóa. Traffic phía sau load balancer khi đó là HTTP thường, hoặc được mã hóa lại nếu quy định bảo mật yêu cầu mã hóa mọi nơi (phổ biến trong mạng zero-trust).\n\nLoad balancer trở thành thành phần nhạy cảm: nó giữ private key.",
        },
        {
          title: "Connection draining",
          text: "Để deploy hoặc thu nhỏ, bạn gỡ một server khỏi nhóm. Nếu tắt nó ngay lập tức, các request đang xử lý sẽ lỗi.\n\n**Connection draining** ngừng gửi request **mới** tới nó nhưng để các request hiện tại chạy xong (có timeout, ví dụ 30 s), rồi mới tắt. Người dùng không hề nhận ra có deploy.",
          key: "Hãy log và giám sát tại load balancer: nó thấy mọi request, nên là nơi tốt nhất để đo latency và lỗi.",
        },
      ],
      metrics: {
        mode: "Chế độ",
        sees: "Load balancer thấy được",
        dropped: "Request bị rớt",
      },
    },
  },
  quiz: [
    {
      q: "Load balancer tránh gửi traffic tới server đã sập bằng cách nào?",
      o: ["DNS TTL", "Health check định kỳ", "Sticky session", "TLS termination"],
      e: "Nó thăm dò từng server và loại những server thất bại vài lần liên tiếp.",
    },
    {
      q: "Một server chậm hơn hẳn các server còn lại. Thuật toán nào thích ứng tốt nhất?",
      o: ["Round robin", "Random", "Least connections / least response time", "IP hash"],
      e: "Chúng xét số request đang chờ hoặc latency, nên server chậm tự động nhận ít traffic hơn.",
    },
    {
      q: "Định tuyến /api/* và /img/* tới các nhóm server khác nhau cần…",
      o: ["Load balancer Layer 4", "Load balancer Layer 7", "DNS round robin", "RAID 10"],
      e: "Chỉ load balancer L7 hiểu được path và header HTTP.",
    },
    {
      q: "Connection draining làm gì?",
      o: ["Đóng mọi kết nối cùng lúc", "Ngừng request mới tới một server trong khi để các request đang chạy hoàn tất", "Nén phản hồi", "Chuyển session sang Redis"],
      e: "Nó khiến việc gỡ server để deploy hay thu nhỏ trở nên vô hình với người dùng.",
    },
    {
      q: "Làm sao để load balancer không là single point of failure?",
      o: ["Dùng load balancer to hơn", "Chạy một cặp dự phòng (active-passive với IP ảo, hoặc active-active)", "Thêm app server", "Dùng IP hash"],
      e: "Bản standby chiếm IP ảo khi heartbeat ngừng, hoặc cả hai cùng chạy active sau DNS.",
    },
  ],
};
