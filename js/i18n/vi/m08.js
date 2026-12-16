// Vietnamese text for m08. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Consistent Hashing",
  blurb: "Vì sao hash theo modulo gãy, vòng hash, và virtual node, tất cả trên một vòng chạy thật.",
  lessons: {
    "modulo-hashing": {
      title: "Vấn đề của hash(key) % N",
      summary: "Chia key cho các server bằng modulo vẫn chạy, cho đến khi bạn thêm hoặc bớt một server.",
      learn: ["Phân phối dựa trên hash", "Vì sao % N làm gần như mọi key đổi chỗ", "Một lần đổi chỗ tốn gì cho cache hoặc database"],
      steps: [
        {
          title: "Hash đơn giản",
          text: "Để rải key ra N server cache, hash key thành một số rồi lấy phần dư: **server = hash(key) % N**. App server nào cũng tính ra cùng đáp án, nên không cần bảng tra cứu.\n\nKey được rải đều và mỗi key luôn rơi vào cùng một server, miễn là N không bao giờ đổi.",
          notes: [
            {
              text: "2,917,342 % 3 = 1  → Cache 1",
            },
          ],
        },
        {
          title: "Lab: thêm một server",
          text: "Đi từ 3 lên 4 server. Với % N, khoảng **75%** key đột nhiên trỏ sang server khác. Với cache, nghĩa là 75% miss cùng lúc và một cơn lũ truy vấn database.\n\nGỡ một server hỏng cũng tệ y như vậy. Ta cần một cách mà thêm server chỉ dời đúng phần key công bằng của nó.",
          key: "Với hash modulo, đổi N làm khoảng (N−1)/N số key đổi chỗ.",
          lab: {
            title: "Đổi kích thước cụm",
            controls: {
              from: "Số server ban đầu",
              add: "Thêm một server nữa",
            },
          },
        },
      ],
      metrics: {
        n: "Số server",
        moved: "Key bị đổi chỗ",
        hit: "Tỉ lệ hit sau thay đổi",
      },
    },
    "hash-ring": {
      title: "Vòng hash và virtual node",
      summary: "Đặt server và key lên một vòng tròn. Thêm một server giờ chỉ dời đúng phần key của nó.",
      learn: ["Vòng hash", "Gán key theo chiều kim đồng hồ", "Virtual node để cân bằng", "Nơi dùng: DynamoDB, Cassandra, client Memcached"],
      steps: [
        {
          title: "Server trên một vòng tròn",
          text: "Hãy tưởng tượng không gian hash (0 đến 2³²) được uốn thành một **vòng**. Hash tên mỗi server để đặt nó lên vòng (các chấm màu).\n\nHash mỗi key lên cùng vòng đó (các chấm tối nhỏ). Một key thuộc về **server đầu tiên theo chiều kim đồng hồ** tính từ nó.",
        },
        {
          title: "Thêm server chỉ dời ít key",
          text: "Khi một server mới tham gia, nó chỉ nhận các key nằm giữa nó và server liền trước theo chiều ngược kim đồng hồ. Mọi key khác giữ nguyên chỗ.\n\nTrung bình chỉ **1/N** số key bị dời: mức tối thiểu có thể. Gỡ một server chỉ giao key của nó cho server kế tiếp theo chiều kim đồng hồ.",
          key: "Consistent hashing: thêm hoặc bớt một server chỉ dời khoảng 1/N số key, không phải gần như tất cả.",
        },
        {
          title: "Lab: virtual node",
          text: "Với **một** vị trí mỗi server, khoảng cách giữa các chấm không đều, nên một server có thể giữ nhiều key hơn hẳn server khác. Tăng **virtual node** lên 8–12: mỗi server xuất hiện nhiều lần quanh vòng, và tải trở nên đều.\n\nGiờ thêm một server và so số key bị dời với bài modulo. Làm hỏng server B: key của nó rải đều cho mọi server khác thay vì đổ hết lên một hàng xóm.",
          key: "Virtual node làm tải mượt hơn và rải đều key của server hỏng. Hệ thống thật dùng 100–256 virtual node mỗi server.",
          lab: {
            title: "Thiết lập vòng",
            controls: {
              n: "Số server",
              vn: "Virtual node mỗi server",
              add: "Đo: thêm một server nữa",
              kill: "Server B hỏng",
            },
          },
        },
        {
          title: "Thực tế và giới hạn",
          text: "Consistent hashing là cách DynamoDB và Cassandra đặt dữ liệu, cách client Memcached chọn node, và cách một số load balancer giữ gắn kết cache. **Replication** đến rất tự nhiên: lưu mỗi key trên 2–3 server khác nhau kế tiếp theo chiều kim đồng hồ.\n\nGiới hạn: phân bố không bao giờ đều tuyệt đối, **hot key** vẫn làm quá tải node nào đang giữ nó, và server có trọng số cần nhiều virtual node hơn. Theo dõi phân bố key và thay đổi vòng từ từ.",
          notes: [
            {
              title: "Được dùng bởi",
              text: "Amazon Dynamo / DynamoDB\nApache Cassandra, Riak\nthư viện client Memcached\nload balancer, CDN",
            },
          ],
        },
      ],
      metrics: {
        n: "Số server",
        vn: "Virtual node mỗi server",
        max: "Server bận nhất",
        moved: "Key bị dời",
      },
    },
  },
  quiz: [
    {
      q: "Với hash(key) % N, đi từ 4 lên 5 server làm khoảng bao nhiêu phần key đổi chỗ?",
      o: ["20%", "50%", "80%", "0%"],
      e: "Khoảng (N−1)/N số key rơi vào server khác: ~80% khi N thành 5.",
    },
    {
      q: "Trên vòng hash, server nào sở hữu một key?",
      o: ["Server gần nhất theo chiều ngược kim đồng hồ", "Server đầu tiên theo chiều kim đồng hồ", "Một server ngẫu nhiên", "Server có ít key nhất"],
      e: "Đi theo chiều kim đồng hồ từ vị trí của key; server đầu tiên gặp được là chủ của nó.",
    },
    {
      q: "Virtual node cải thiện điều gì?",
      o: ["Mã hóa", "Cân bằng tải giữa các server và rải key của server hỏng", "Latency ghi", "Tra cứu DNS"],
      e: "Nhiều vị trí cho mỗi server làm mượt khoảng trống và chia đều phần tải phải tiếp nhận.",
    },
    {
      q: "Consistent hashing KHÔNG giải quyết vấn đề nào?",
      o: ["Đổi chỗ hàng loạt khi server thay đổi", "Một key duy nhất cực nóng", "Đặt bản sao", "Quyết định node nào giữ key"],
      e: "Một key cực phổ biến vẫn rơi vào một node; cần nhân bản key hoặc cache cục bộ.",
    },
  ],
};
