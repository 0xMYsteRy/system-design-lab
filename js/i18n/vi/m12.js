// Vietnamese text for m12. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Giao tiếp giữa các thành phần",
  blurb: "Kiểu API, message queue, pub/sub và đảm bảo giao nhận, và các giao thức real-time.",
  lessons: {
    "api-styles": {
      title: "REST, gRPC và GraphQL",
      summary: "Ba cách để client và service nói chuyện, cùng những thói quen thiết kế API quan trọng khi lớn.",
      learn: ["Resource và verb trong REST", "GraphQL: hỏi đúng thứ mình cần", "gRPC giữa các service", "Phân trang, versioning và idempotency key"],
      steps: [
        {
          title: "Lab: một màn hình, ba kiểu",
          text: "Màn hình hồ sơ cần tên, ảnh đại diện và ba bài đăng gần nhất. Với **REST** có thể là ba lời gọi trả về object đầy đủ. **GraphQL** lấy đúng các trường đó trong một round trip. **gRPC** gửi message nhị phân gọn nhẹ, lý tưởng giữa các service.\n\nPhần lớn công ty dùng REST cho API công khai, gRPC trong nội bộ, và đôi khi GraphQL cho frontend phức tạp.",
          lab: {
            title: "Kiểu API",
            controls: {
              s: [
                "Kiểu",
                {
                  rest: "REST + JSON",
                  graphql: "GraphQL",
                  grpc: "gRPC (Protobuf)",
                },
              ],
            },
          },
        },
        {
          title: "Thói quen thiết kế API",
          text: "**Phân trang bằng cursor** luôn nhanh và đúng khi dữ liệu thay đổi (phân trang bằng offset chậm dần và bỏ sót dòng). **Versioning** cho phép đổi hợp đồng API mà không làm hỏng các app di động cũ không bao giờ cập nhật.\n\n**Idempotency key**: client gửi một key duy nhất kèm lệnh \"tạo thanh toán\"; nếu nó retry sau timeout, server nhận ra key và không trừ tiền hai lần.",
          key: "Request nào có thể bị retry thì phải an toàn khi lặp lại. Hãy thiết kế lượt ghi idempotent.",
          notes: [
            {
              title: "Thói quen giúp mở rộng",
              text: "phân trang cursor: ?after=eyJpZCI6OTl9\nversioning: /v2/orders hoặc header\nidempotency key cho POST /payments\nlỗi nhất quán: {code, message}\nrate limit + phản hồi 429",
            },
          ],
        },
      ],
      metrics: {
        style: "Kiểu",
        calls: "Số lời gọi cho màn hình hồ sơ",
        kb: "Dung lượng truyền",
      },
    },
    "message-queues": {
      title: "Message queue",
      summary: "Đưa việc chậm vào hàng đợi, để worker xử lý dần, và hấp thụ đột biến mà không rớt request.",
      learn: ["Producer, queue và consumer", "Tách rời và san tải", "Tồn đọng khi consumer không theo kịp", "Mở rộng consumer"],
      steps: [
        {
          title: "Làm việc chậm ngay trong request",
          text: "Sau khi thanh toán, API gửi email biên nhận, thu nhỏ ảnh và báo cho kho hàng, tất cả trước khi trả lời. Người dùng chờ hết những việc đó, và nếu nhà cung cấp email sập thì thanh toán thất bại.",
        },
        {
          title: "Đưa vào queue",
          text: "API thả một message (\"gửi biên nhận cho đơn 812\") vào **queue** và trả lời ngay. **Worker** kéo message ra và làm việc theo nhịp của mình.\n\nProducer và consumer được **tách rời**: bên nào cũng có thể chậm, khởi động lại hay mở rộng độc lập, và nhà cung cấp sập chỉ làm message phải chờ.",
        },
        {
          title: "Lab: theo kịp tải",
          text: "Đẩy lượng job đến cao hơn khả năng của worker và tồn đọng tăng không giới hạn. Thêm worker cho tới khi nó cạn dần.\n\nQueue không tạo ra năng lực; nó **làm phẳng** các đợt dồn dập để bạn tính theo mức trung bình thay vì đỉnh. Theo dõi **độ sâu queue** và tuổi của message cũ nhất, và scale worker theo chúng.",
          key: "Queue biến \"hệ thống quá tải\" thành \"việc bị trễ một chút\". Hãy chắc rằng consumer có thể bắt kịp.",
          lab: {
            title: "Throughput",
            controls: {
              in: "Job đến",
              w: "Số worker",
              rate: "Mỗi worker xử lý",
            },
          },
        },
      ],
      metrics: {
        in: "Job đến / s",
        out: "Job xong / s",
        backlog: "Tồn đọng sau 10 phút",
        wait: "Thời gian chờ",
      },
    },
    "pubsub-delivery": {
      title: "Pub/sub, đảm bảo giao nhận và DLQ",
      summary: "Một sự kiện tới nhiều subscriber, \"at-least-once\" thực sự nghĩa là gì, và message độc đi đâu.",
      learn: ["Point-to-point và publish-subscribe", "At-most / at-least / exactly-once", "Consumer idempotent", "Dead letter queue; Kafka, RabbitMQ và SQS"],
      steps: [
        {
          title: "Queue và topic",
          text: "Trong **queue** (point-to-point), mỗi message tới **một** consumer: hợp để chia việc. Trong **publish-subscribe**, mỗi message tới **mọi** nhóm subscriber: hợp để phát sự kiện.\n\nỞ đây một sự kiện OrderPlaced tới email, kho hàng và analytics, mỗi bên xử lý theo tốc độ riêng. Còn có **request-reply** qua queue, cho RPC bất đồng bộ.",
        },
        {
          title: "Lab: làm sập một consumer",
          text: "Làm sập consumer với từng loại đảm bảo. At-most-once làm mất message. At-least-once giao lại, nên tồn kho bị trừ hai lần trừ khi consumer **idempotent** (ví dụ ghi lại ID các message đã xử lý).\n\n\"Exactly-once\" trên thực tế nghĩa là giao at-least-once cộng xử lý idempotent hoặc có transaction.",
          key: "Hãy giả định mọi message có thể tới hai lần và sai thứ tự. Thiết kế consumer sao cho điều đó vô hại.",
          lab: {
            title: "Giao nhận",
            controls: {
              g: [
                "Đảm bảo",
                {
                  most: "At-most-once",
                  least: "At-least-once",
                  exact: "Exactly-once (trên thực tế)",
                },
              ],
              crash: "Kho hàng sập giữa lúc xử lý",
            },
          },
        },
        {
          title: "Message độc và DLQ",
          text: "Một message sai định dạng làm consumer sập, được giao lại, lại sập… chặn mọi thứ phía sau. Sau N lần thất bại, chuyển nó sang **dead letter queue** cho người xem xét, và để phần còn lại chảy tiếp.\n\nĐặt cả **TTL** cho message, theo dõi độ trễ, và **chia partition** cho topic (ví dụ theo mã đơn) để mở rộng consumer mà vẫn giữ thứ tự theo từng key.",
        },
        {
          title: "Kafka, RabbitMQ, SQS",
          text: "**Kafka** giữ message trong một log bền, phát lại được: consumer tự theo dõi vị trí của mình, nên bạn có thể đọc lại lịch sử. **RabbitMQ** là broker truyền thống với định tuyến phong phú. **SQS/SNS** là queue và topic được quản lý, không cần vận hành.\n\nChọn theo nhu cầu: phát lại và streaming → Kafka; định tuyến → RabbitMQ; đơn giản trên AWS → SQS/SNS.",
          notes: [
            {
              title: "Chọn cái nào?",
              text: "Kafka     log bền, phát lại, throughput khổng lồ,\n          có thứ tự theo partition\nRabbitMQ  định tuyến linh hoạt, queue cổ điển\nSQS/SNS   quản lý hoàn toàn, đơn giản, tự scale\nPub/Sub, Service Bus: bản tương đương trên cloud",
            },
          ],
        },
      ],
      metrics: {
        g: "Đảm bảo",
        dup: "Trùng lặp",
        lost: "Mất khi sập",
      },
    },
    "realtime-updates": {
      title: "Real-time: polling, SSE và WebSocket",
      summary: "Push và pull, và bốn cách đưa tin lên màn hình ngay khi nó xảy ra.",
      learn: ["Mô hình push và pull", "Short polling và long polling", "Server-Sent Events", "WebSocket và chi phí khi mở rộng"],
      steps: [
        {
          title: "Pull và push",
          text: "Trong mô hình **pull**, client hỏi xin cập nhật. Trong mô hình **push**, server gửi ngay khi có. HTTP được thiết kế cho pull, nên tính năng real-time cần mẹo hoặc một giao thức khác.",
        },
        {
          title: "Lab: bốn kỹ thuật",
          text: "So sánh số request mỗi phút và độ trễ cập nhật. Short polling dội vào server những câu trả lời phần lớn là rỗng. Long polling, SSE và WebSocket giao tin trong vài mili-giây nhưng giữ mở một kết nối cho mỗi người dùng.\n\nVới 1 triệu người dùng online là 1 triệu kết nối mở: bạn cần server được tinh chỉnh cho nhiều kết nối rảnh, và một cách để biết server nào đang giữ người dùng nào (xem case study chat).",
          key: "Dùng SSE cho luồng một chiều (thông báo, tỉ số trực tiếp), WebSocket cho tương tác hai chiều (chat, game), polling chỉ khi cập nhật hiếm.",
          lab: {
            title: "Kỹ thuật",
            controls: {
              t: [
                "Client nhận message bằng cách nào",
                {
                  poll: "Short polling",
                  long: "Long polling",
                  sse: "Server-Sent Events",
                  ws: "WebSocket",
                },
              ],
              users: "Người dùng online",
            },
          },
        },
      ],
      metrics: {
        tech: "Kỹ thuật",
        req: "Request / người / phút",
        lat: "Độ trễ cập nhật",
        conn: "Kết nối tới server",
      },
    },
  },
  quiz: [
    {
      q: "Một màn hình di động cần các trường từ ba service trong một round trip, không thừa dữ liệu. Hợp nhất?",
      o: ["REST", "GraphQL", "Short polling", "FTP"],
      e: "GraphQL cho client xin đúng các trường cần trong một request.",
    },
    {
      q: "Job đến 300/s; 4 worker mỗi cái xử lý 50/s. Chuyện gì xảy ra?",
      o: ["Tồn đọng đứng yên", "Tồn đọng tăng thêm 100 job mỗi giây", "Job bị bỏ", "Worker tự chạy nhanh hơn"],
      e: "Năng lực 200/s so với 300/s đến: dư 100/s không xử lý kịp, mãi mãi.",
    },
    {
      q: "Với giao at-least-once, consumer phải như thế nào?",
      o: ["Nhanh", "Idempotent", "Stateless", "Viết bằng Go"],
      e: "Message có thể được giao hai lần; xử lý hai lần phải cho kết quả như một lần.",
    },
    {
      q: "Message cứ làm sập consumer nên đi đâu?",
      o: ["Lặng lẽ xóa đi", "Retry mãi mãi", "Dead letter queue sau N lần thử", "Cache"],
      e: "DLQ gỡ tắc cho queue và giữ message lại để xem xét.",
    },
    {
      q: "Tỉ số thể thao trực tiếp đẩy một chiều tới hàng triệu trình duyệt. Lựa chọn tốt đơn giản nhất?",
      o: ["WebSocket", "Server-Sent Events", "Short polling mỗi 100 ms", "gRPC"],
      e: "SSE là streaming một chiều đơn giản qua HTTP, có sẵn tự kết nối lại.",
    },
  ],
};
