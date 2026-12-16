// Vietnamese text for m17. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Đào sâu hệ thống phân tán",
  blurb: "Bầu leader bằng Raft, saga và outbox pattern, đồng hồ và CRDT.",
  lessons: {
    "consensus-raft": {
      title: "Đồng thuận và bầu leader (Raft)",
      summary: "Một nhóm máy thống nhất một leader và một log thế nào, kể cả khi vài máy sập.",
      learn: ["Vì sao hệ phân tán cần đồng thuận", "Bầu leader và term trong Raft", "Quorum đa số", "Split brain và fencing"],
      steps: [
        {
          title: "Vì sao phải đồng thuận?",
          text: "Nhiều hệ thống cần một máy nắm quyền: primary của database, bên giữ lock, controller của Kafka. Nếu hai máy cùng nghĩ mình là leader (\"**split brain**\"), dữ liệu bị hỏng.\n\nCác thuật toán **đồng thuận** (Raft, Paxos) cho một nhóm máy thống nhất về leader và thứ tự thay đổi, miễn là **đa số** máy còn sống và liên lạc được với nhau.",
        },
        {
          title: "Một leader và heartbeat",
          text: "Trong Raft, một node là **leader** trong một **term** được đánh số. Nó gửi heartbeat đều đặn. Client gửi lượt ghi tới leader, leader nối chúng vào log của mình và nhân bản đi; một mục được **commit** khi đa số đã lưu nó.\n\nFollower nào không còn nghe heartbeat sẽ cho rằng leader đã chết.",
        },
        {
          title: "Lab: làm sập node",
          text: "Làm sập leader: sau một timeout ngẫu nhiên, một follower thành **candidate**, tăng term và xin phiếu. Có đa số, nó thành leader mới. Leader cũ quay lại thấy term cao hơn thì tự rút lui.\n\nGiờ làm sập thêm node. Với 5 node, cụm chịu được 2 node hỏng. Mất node thứ ba thì nó từ chối ghi thay vì liều để có hai leader.",
          key: "Hai đa số luôn giao nhau, nên hai leader không bao giờ cùng thắng một term. Đó là toàn bộ bí quyết.",
          lab: {
            title: "Cụm",
            controls: {
              size: [
                "Kích thước cụm",
                {
                  "3": "3 node",
                  "5": "5 node",
                },
              ],
              kl: "Làm sập leader (Node 1)",
              extra: "Làm sập thêm node",
            },
          },
        },
        {
          title: "Bạn gặp đồng thuận ở đâu",
          text: "Bạn hiếm khi tự hiện thực Raft. Bạn dùng các hệ thống xây trên nó: **etcd**, **ZooKeeper**, **Consul**, và các database như CockroachDB, Spanner. Dùng chúng để bầu leader, lưu cấu hình và làm lock.\n\nKhi leader giữ lock, hãy dùng thêm **fencing token** (số tăng dần được storage kiểm tra) để một leader cũ bị treo không thể ghi sau khi đã mất quyền.",
          notes: [
            {
              title: "Xây trên đồng thuận",
              text: "etcd (Kubernetes), ZooKeeper, Consul\nKafka KRaft, CockroachDB, Spanner\nbầu leader và lock phân tán",
            },
          ],
        },
      ],
      metrics: {
        leader: "Leader",
        term: "Term",
        quorum: "Đa số",
        writes: "Lượt ghi",
      },
    },
    "distributed-transactions": {
      title: "Transaction phân tán: 2PC, saga và outbox",
      summary: "Đặt vé máy bay, khách sạn và xe qua ba service và ba database, rồi hoàn tác khi bước ba thất bại.",
      learn: ["Vì sao một transaction ACID không trải qua nhiều service được", "Two-phase commit và vấn đề bị treo", "Saga với hành động bù trừ", "Transactional outbox pattern"],
      steps: [
        {
          title: "Vấn đề",
          text: "Mỗi service sở hữu database riêng, nên không có transaction database nào phủ cả ba. Đặt vé máy bay và khách sạn thành công, thuê xe thất bại, và khách bị tính tiền cho nửa chuyến đi.\n\nHai họ giải pháp: **two-phase commit** (cố làm cho nó nguyên tử) hoặc **saga** (chấp nhận từng bước, hoàn tác khi thất bại).",
        },
        {
          title: "Two-phase commit",
          text: "**2PC**: một coordinator yêu cầu mọi bên **chuẩn bị** (khóa tài nguyên và hứa sẽ commit). Nếu tất cả đồng ý, nó bảo họ **commit**; nếu không, mọi bên hủy.\n\nNó nguyên tử, nhưng nếu coordinator sập sau bước \"chuẩn bị\", các bên ngồi ôm lock, **bị treo**, cho tới khi nó quay lại. Nó chậm và mong manh khi đi xuyên service và mạng, nên chủ yếu dùng bên trong database.",
        },
        {
          title: "Lab: chạy một saga",
          text: "**Saga** là một chuỗi transaction cục bộ, mỗi cái có một **hành động bù trừ** hoàn tác nó về mặt ý nghĩa. Đặt vé máy bay → đặt khách sạn → thuê xe. Nếu thuê xe thất bại, hủy khách sạn, rồi hủy vé máy bay.\n\nSaga có thể **điều phối tập trung** (một coordinator trung tâm, như ở đây) hoặc **tự phối hợp** (mỗi service phản ứng theo sự kiện). Dữ liệu bị không nhất quán trong thoáng chốc, nên hãy thiết kế cho điều đó.",
          key: "Saga đổi tính nguyên tử lấy availability: bước nào cũng cần cách hoàn tác, và bước nào cũng phải idempotent vì retry chắc chắn sẽ xảy ra.",
          lab: {
            title: "Saga",
            controls: {
              fail: [
                "Bước nào thất bại?",
                {
                  none: "Không có gì thất bại",
                  car: "Thuê xe thất bại",
                  hotel: "Khách sạn thất bại",
                },
              ],
            },
          },
        },
        {
          title: "Transactional outbox",
          text: "Một service phải cập nhật database **và** phát một sự kiện (\"HotelBooked\"). Nếu làm hai việc tách rời, một lần sập ở giữa sẽ làm mất sự kiện hoặc gửi sự kiện cho một lượt ghi đã bị rollback.\n\n**Outbox pattern**: ghi sự kiện vào bảng outbox trong **cùng** transaction cục bộ với dữ liệu. Một bộ chuyển tiếp (hoặc CDC) đọc outbox và phát lên bus, retry cho tới khi thành công.",
        },
      ],
      metrics: {
        flight: "Chuyến bay",
        hotel: "Khách sạn",
        car: "Xe",
        res: "Chuyến đi",
      },
    },
    "time-ordering": {
      title: "Thời gian, thứ tự và CRDT",
      summary: "Đồng hồ các máy lệch nhau nên \"last write wins\" có thể làm mất dữ liệu. Logical clock và CRDT cứu nguy.",
      learn: ["Lệch đồng hồ", "Last-write-wins và mất cập nhật", "Lamport clock và vector clock", "CRDT để gộp không xung đột"],
      steps: [
        {
          title: "Lab: last write wins?",
          text: "Server B ghi trước (thời gian thật 0), server A ghi sau 100 ms. Với **last-write-wins**, replica giữ timestamp lớn hơn. Nếu đồng hồ của B chạy nhanh hơn 100 ms, lượt ghi **cũ hơn** thắng và lượt ghi mới hơn lặng lẽ biến mất.\n\nNTP giữ đồng hồ lệch trong vòng vài mili-giây, không phải khớp tuyệt đối. Lệch hàng trăm mili-giây vẫn xảy ra.",
          lab: {
            title: "Hai lượt ghi cách nhau 100 ms",
            controls: {
              skew: "Đồng hồ server B chạy nhanh hơn",
            },
          },
        },
        {
          title: "Logical clock",
          text: "**Lamport clock** thay thời gian thật bằng một bộ đếm tôn trọng nhân quả: nếu message của A gây ra sự kiện của B, số của B lớn hơn. **Vector clock** giữ một bộ đếm cho mỗi node, nên bạn phân biệt được \"B xảy ra sau A\" với \"hai việc xảy ra đồng thời, không bên nào biết bên kia\".\n\nLượt ghi đồng thời là xung đột thật: bạn phải gộp chúng, hoặc hỏi người dùng.",
          notes: [
            {
              title: "Logical clock",
              text: "Lamport: bộ đếm, +1 mỗi sự kiện,\n  max(của mình, nhận được) + 1\n→ thứ tự nhất quán\nVector: mỗi node một bộ đếm\n→ phát hiện lượt ghi đồng thời",
            },
          ],
        },
        {
          title: "CRDT: gộp mà không xung đột",
          text: "**CRDT** (conflict-free replicated data type) là các cấu trúc dữ liệu được thiết kế để cập nhật đồng thời luôn gộp về cùng một kết quả theo bất kỳ thứ tự nào: bộ đếm, tập hợp, map, cả văn bản.\n\nMột giỏ hàng dạng tập hợp add-wins giữ cả \"sữa\" lẫn \"trứng\". CRDT là nền cho các trình soạn thảo cộng tác, ứng dụng offline-first và database active-active đa region.",
          key: "Đừng sắp thứ tự sự kiện giữa các máy bằng thời gian thật. Dùng logical clock, một leader duy nhất, hoặc kiểu dữ liệu tự gộp được.",
        },
      ],
      metrics: {
        skew: "Lệch đồng hồ",
        winner: "LWW giữ lại",
        ok: "Đúng?",
      },
    },
  },
  quiz: [
    {
      q: "Một cụm Raft 5 node vẫn nhận ghi được khi sập tối đa bao nhiêu node?",
      o: ["1", "2", "3", "4"],
      e: "Nó cần đa số (3 trên 5), nên chịu được 2 node hỏng.",
    },
    {
      q: "Vì sao cụm thường có 3 hoặc 5 node, không phải 4?",
      o: ["4 là số xui", "4 cần 3 cho đa số, chỉ chịu được 1 node hỏng, giống như 3 node", "Raft cấm số chẵn", "Giấy phép"],
      e: "Kích thước chẵn tốn thêm tiền mà không tăng khả năng chịu lỗi.",
    },
    {
      q: "Trong một saga, thuê xe thất bại sau khi vé máy bay và khách sạn đã thành công. Chuyện gì xảy ra?",
      o: ["Mọi thứ vẫn giữ nguyên", "Hành động bù trừ hủy khách sạn và vé máy bay", "Database tự rollback", "Saga retry mãi mãi"],
      e: "Mỗi bước đã xong được hoàn tác bằng hành động bù trừ của nó, theo thứ tự ngược lại.",
    },
    {
      q: "Transactional outbox giải quyết vấn đề gì?",
      o: ["Truy vấn chậm", "Cập nhật DB và phát sự kiện một cách nguyên tử", "Lệch đồng hồ", "Bầu leader"],
      e: "Sự kiện được ghi trong cùng transaction với dữ liệu, rồi được chuyển tiếp một cách tin cậy.",
    },
    {
      q: "Vì sao last-write-wins dùng timestamp thời gian thật lại rủi ro?",
      o: ["Timestamp quá lớn", "Lệch đồng hồ có thể khiến lượt ghi cũ trông mới hơn, lặng lẽ làm mất dữ liệu", "Nó cần đồng thuận", "Nó chỉ chạy với SQL"],
      e: "Đồng hồ các máy không khớp nhau; sắp thứ tự theo chúng có thể bỏ mất lượt ghi thực sự mới nhất.",
    },
  ],
};
