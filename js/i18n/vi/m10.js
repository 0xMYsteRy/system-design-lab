// Vietnamese text for m10. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Cơ sở dữ liệu (Database)",
  blurb: "Chọn database, index, storage engine, ACID, replication, sharding, CAP và ID.",
  lessons: {
    "sql-vs-nosql": {
      title: "SQL và NoSQL: chọn database",
      summary: "Database quan hệ và các họ NoSQL, và cách kiểu truy cập quyết định nên chọn bên nào.",
      learn: ["Database quan hệ cho bạn những gì", "Key-value, document, wide-column, graph", "Kho search, time-series và vector", "Chọn theo kiểu truy cập"],
      steps: [
        {
          title: "Database quan hệ",
          text: "**Database quan hệ** lưu dữ liệu trong các bảng có schema, nối chúng bằng key, và cho phép truy vấn bất cứ thứ gì bằng SQL và join. Transaction giữ dữ liệu đúng đắn.\n\nPostgreSQL hoặc MySQL là lựa chọn mặc định đúng cho hầu hết sản phẩm. Chúng mở rộng được xa hơn nhiều so với người ta nghĩ.",
          notes: [
            {
              title: "SQL cho bạn những gì",
              text: "bảng với schema cố định\njoin giữa các bảng\ntransaction ACID\ntruy vấn và index phong phú\nhơn 40 năm công cụ hỗ trợ",
            },
          ],
        },
        {
          title: "Các họ NoSQL",
          text: "Database **NoSQL** bỏ bớt vài tính năng quan hệ (join, schema cố định, đôi khi cả transaction) để đổi lấy scale ngang dễ hơn, dữ liệu linh hoạt, hoặc tốc độ cho một kiểu truy cập.\n\n**Key-value**: tra theo key. **Document**: object JSON. **Wide-column**: ghi khối lượng khổng lồ, chia vùng theo key. **Graph**: quan hệ. Thêm các loại chuyên biệt cho **search**, **time-series** và **vector**.",
        },
        {
          title: "Lab: chọn theo khối lượng công việc",
          text: "Chọn từng loại công việc và xem họ nào hợp. Hệ thống thật thường dùng nhiều loại: Postgres cho đơn hàng, Redis cho session, Elasticsearch cho tìm kiếm, tất cả nhận dữ liệu từ cùng các sự kiện.\n\nCách này gọi là **polyglot persistence**. Mỗi database thêm vào là thêm một hệ thống phải vận hành, nên chỉ thêm khi có nhu cầu thật.",
          key: "Xuất phát từ kiểu truy cập (bạn đọc và ghi thế nào), không phải từ thứ đang thịnh hành.",
          lab: {
            title: "Khối lượng công việc",
            controls: {
              w: [
                "Bạn cần lưu gì?",
                {
                  orders: "Đơn hàng và thanh toán phải chính xác",
                  session: "Session / giỏ hàng theo user ID",
                  catalog: "Danh mục sản phẩm với thuộc tính đa dạng",
                  iot: "Hàng triệu lượt ghi từ cảm biến mỗi giây",
                  social: "Gợi ý \"những người bạn có thể biết\"",
                  text: "Tìm sản phẩm theo chữ, chấp nhận gõ sai",
                  metrics: "Metric CPU của từng server mỗi 10 s",
                  ai: "Tìm ảnh giống với ảnh này",
                },
              ],
            },
          },
        },
      ],
      metrics: {
        pick: "Hợp nhất",
        ex: "Ví dụ",
      },
    },
    indexes: {
      title: "Index: tìm dòng thật nhanh",
      summary: "Vì sao cùng một dữ liệu mà truy vấn mất 5 giây hoặc 1 mili-giây, và index phải trả giá gì.",
      learn: ["Quét toàn bảng", "Index B-tree", "Composite index và thứ tự cột", "Chi phí ghi của index"],
      steps: [
        {
          title: "Quét toàn bảng",
          text: "Tìm người dùng có email **tom@example.com**. Không có gì hỗ trợ, database phải đọc từng dòng để kiểm tra: một lần **quét toàn bảng**. Với 10 triệu dòng là mất vài giây, và càng tệ khi bảng lớn lên.\n\nGiống như tìm một từ trong cuốn sách không có mục lục bằng cách đọc từng trang.",
        },
        {
          title: "Index B-tree",
          text: "**Index** là một cấu trúc riêng đã sắp xếp, thường là **B-tree**, ánh xạ giá trị cột tới vị trí dòng. Database đi từ gốc xuống vài tầng để tới đúng lá.\n\nMỗi tầng thu hẹp phạm vi tìm hàng trăm lần, nên kể cả một tỉ dòng cũng chỉ cần khoảng 4 lần đọc trang.",
        },
        {
          title: "Lab: quét hay dùng index",
          text: "Tăng bảng từ một nghìn lên mười tỉ dòng, có và không có index. Quét toàn bảng tăng theo đường thẳng; index gần như không hề hấn.",
          lab: {
            title: "Kích thước bảng",
            controls: {
              n: "Số dòng",
              idx: "Index trên email",
            },
          },
        },
        {
          title: "Composite index và chi phí ghi",
          text: "Một index trên **(user_id, created_at)** phục vụ hoàn hảo câu \"bài của người này, mới nhất trước\". Thứ tự cột quan trọng: nó giúp các truy vấn dùng các cột **ngoài cùng bên trái**.\n\nIndex không miễn phí: mỗi lần insert hay update đều phải cập nhật từng index, và chúng chiếm disk. Hãy đánh index cho truy vấn bạn thực sự chạy, và kiểm tra bằng **EXPLAIN**.",
          key: "Phần lớn vấn đề \"database chậm\" là thiếu index. Sửa chuyện đó trước khi tính tới cache hay sharding.",
          notes: [
            {
              title: "Composite index",
              text: "INDEX (user_id, created_at)\n✓ WHERE user_id = 7 ORDER BY created_at\n✓ WHERE user_id = 7\n✗ WHERE created_at > today   (cột trái trước!)",
            },
          ],
        },
      ],
      metrics: {
        rows: "Số dòng trong bảng",
        read: "Dòng/trang phải đọc",
        time: "Thời gian truy vấn",
      },
    },
    "storage-engines": {
      title: "Storage engine: B-tree và LSM-tree",
      summary: "Cập nhật trang tại chỗ, hay ghi nối rồi gộp sau? Lựa chọn đằng sau Postgres và Cassandra.",
      learn: ["Engine B-tree ghi thế nào", "LSM-tree ghi thế nào (memtable, SSTable)", "Compaction", "Read amplification và write amplification"],
      steps: [
        {
          title: "B-tree: cập nhật tại chỗ",
          text: "Hầu hết database quan hệ dùng **B-tree**: dữ liệu nằm trong các trang kích thước cố định, và một lần cập nhật ghi lại đúng trang chứa dòng đó. Một **write-ahead log** ghi lại mỗi thay đổi trước để khôi phục được khi sập.\n\nĐọc nhanh và ổn định. Ghi gây I/O ngẫu nhiên trên disk, giới hạn tốc độ ghi cực cao.",
        },
        {
          title: "LSM-tree: ghi nối, rồi gộp",
          text: "**Log-structured merge tree** gom lượt ghi vào một **memtable** đã sắp xếp trong memory, rồi đẩy nó xuống disk thành một file sắp xếp bất biến (**SSTable**). **Compaction** chạy nền gộp các file và bỏ phiên bản cũ.\n\nMọi lượt ghi disk đều tuần tự, nên throughput ghi rất lớn. Lượt đọc có thể phải xem memtable và vài SSTable (Bloom filter giúp bỏ qua phần lớn).",
          key: "B-tree ưu tiên đọc và cập nhật tại chỗ. LSM-tree ưu tiên ghi nặng. Chọn engine theo tỉ lệ đọc/ghi của bạn.",
        },
      ],
      metrics: {
        eng: "Engine",
        w: "Ghi",
        r: "Đọc",
      },
    },
    "acid-transactions": {
      title: "Transaction ACID và isolation",
      summary: "Atomicity, consistency, isolation, durability, và các bất thường mỗi mức isolation cho phép.",
      learn: ["Mỗi chữ trong ACID đảm bảo gì", "Chuyển tiền nguyên tử", "Các mức isolation và bất thường", "Hai người mua, một chỗ ngồi"],
      steps: [
        {
          title: "Atomicity: tất cả hoặc không gì cả",
          text: "Chuyển tiền gồm hai lượt ghi: trừ của Alice, cộng cho Bob. Nếu server sập giữa chừng, 100 đô biến mất.\n\n**Atomicity** nghĩa là transaction xảy ra trọn vẹn hoặc không xảy ra. Khi lỗi, database rollback lượt ghi đầu tiên.",
        },
        {
          title: "Consistency và durability",
          text: "**Consistency** nghĩa là một transaction đưa dữ liệu từ trạng thái hợp lệ này sang trạng thái hợp lệ khác: các luật như \"số dư ≥ 0\" và khóa ngoại luôn được giữ.\n\n**Durability** nghĩa là một khi database nói COMMIT, dữ liệu sống sót qua sự cố sập, vì nó đã được ghi vào log trên disk (và thường cả sang replica).",
        },
        {
          title: "Isolation: hai người mua, một chỗ ngồi",
          text: "Hai người mở cùng một chỗ ngồi đúng cùng lúc. Cả hai đọc thấy \"trống\", cả hai ghi \"đã bán cho tôi\". Người này ghi đè người kia: một **lost update**, và hai người cùng xuất hiện cho một ghế.\n\n**Isolation** kiểm soát các transaction đồng thời thấy nhau đến mức nào. Isolation mạnh hơn ngăn được nhiều bất thường hơn nhưng tốn throughput.",
        },
        {
          title: "Lab: các mức isolation",
          text: "Hầu hết database mặc định ở **read committed**, mức này vẫn cho phép lost update. Thử các mức mạnh hơn, hoặc giữ read committed và khóa dòng bằng **SELECT … FOR UPDATE**.\n\nMột cách sửa phổ biến khác: ghi có điều kiện, `UPDATE seats SET owner = ? WHERE id = ? AND owner IS NULL`, rồi kiểm tra đúng một dòng đã đổi.",
          key: "Hãy biết mức isolation mặc định của database bạn dùng. Rất nhiều bug thật là bug đồng thời chỉ lộ ra khi có tải.",
          lab: {
            title: "Mức isolation",
            controls: {
              lvl: [
                "Mức",
                {
                  ru: "Read uncommitted",
                  rc: "Read committed",
                  rr: "Repeatable read / snapshot",
                  ser: "Serializable",
                },
              ],
              lock: "Dùng SELECT … FOR UPDATE (khóa dòng)",
            },
          },
        },
      ],
      metrics: {
        a: "Số dư Alice",
        b: "Số dư Bob",
        res: "Kết quả",
      },
    },
    replication: {
      title: "Replication: leader, follower và độ trễ",
      summary: "Bản sao dữ liệu trên nhiều máy để đọc và để an toàn, và những bất ngờ do replication lag gây ra.",
      learn: ["Replication một leader", "Replication lag và read-your-writes", "Replica đồng bộ và bất đồng bộ", "Nhiều leader và không leader (quorum)"],
      steps: [
        {
          title: "Một leader, nhiều follower",
          text: "Mọi lượt ghi đi tới **leader**, leader đẩy log thay đổi của nó sang các **follower** (replica). Lượt đọc có thể đi tới follower bất kỳ, nên năng lực đọc tăng theo mỗi replica, và một follower có thể được đưa lên làm leader nếu leader chết.\n\nĐây là cấu hình mặc định của Postgres, MySQL và MongoDB.",
        },
        {
          title: "Lab: \"Tôi lưu rồi mà nó mất\"",
          text: "Tom đổi tên và tải lại trang sau 300 ms. Lần tải lại đọc từ một follower đang chậm 1,5 s, nên anh thấy tên cũ. Không có gì hỏng cả; replica chỉ chưa bắt kịp.\n\nBật **read-your-writes** (định tuyến lượt đọc của chính người dùng tới leader trong một lúc) hoặc replication **đồng bộ** và so sánh.",
          key: "Replica bất đồng bộ là **eventually consistent**. Thiết kế với độ trễ trong đầu: read-your-writes, monotonic read, hoặc đọc dữ liệu quan trọng từ leader.",
          lab: {
            title: "Thiết lập replication",
            controls: {
              lag: "Replication lag",
              ryw: "Read-your-writes: đọc hồ sơ của mình từ leader trong 10 s",
              sync: "Replication đồng bộ tới follower 1",
            },
          },
        },
        {
          title: "Nhiều leader",
          text: "Khi người dùng ở nhiều châu lục, mỗi region có thể có leader riêng nhận ghi tại chỗ và đồng bộ với các leader khác. Ghi nhanh ở mọi nơi và một region có thể làm việc khi mất kết nối.\n\nPhần khó: hai leader có thể cùng đổi một dòng một lúc. Bạn cần **giải quyết xung đột** (last-write-wins, luật gộp, hoặc CRDT).",
        },
        {
          title: "Không leader và quorum",
          text: "Trong hệ thống **không leader** (Cassandra, DynamoDB), client ghi vào vài replica và đọc từ vài replica. Với N bản sao, chờ **W** xác nhận ghi và đọc **R** replica.\n\nNếu **R + W > N**, mọi lượt đọc trùng ít nhất một node với lượt ghi mới nhất. Thử W=2, R=2, rồi tắt một node. Rồi thử W=1, R=1: nhanh, nhưng có thể đọc phải dữ liệu cũ.",
          lab: {
            title: "Quorum (N = 3)",
            controls: {
              w: "W: số xác nhận ghi cần có",
              r: "R: số replica được đọc",
              down: "Node 3 bị sập",
            },
          },
        },
      ],
      metrics: {
        lag: "Replication lag",
        see: "Người dùng thấy thay đổi của mình?",
        model: "Cấu trúc",
      },
    },
    sharding: {
      title: "Sharding: chia nhỏ database",
      summary: "Khi một máy không chịu nổi lượng ghi, chia các dòng ra nhiều máy. Shard key quyết định tất cả.",
      learn: ["Vì sao shard (và vì sao chưa nên)", "Shard theo hash, range, vùng địa lý và directory", "Chọn shard key và tránh hotspot", "Truy vấn xuyên shard và reshard"],
      steps: [
        {
          title: "Một database chạm trần",
          text: "Replica giúp phần đọc, nhưng mọi lượt ghi vẫn đi tới một leader. Khi lượt ghi hoặc dung lượng dữ liệu vượt quá máy to nhất bạn mua được, bạn phải chia dữ liệu.\n\n**Sharding** (phân vùng ngang) đặt các dòng khác nhau vào các database khác nhau. Mỗi shard giữ một lát và chỉ nhận phần lượt ghi của nó.",
        },
        {
          title: "Lab: chọn shard key",
          text: "Thử từng shard key và xem tải. **Hash** rải đều. **Range theo ngày** dồn mọi lượt ghi mới vào một shard. **Quốc gia** làm shard của nước lớn nhất tan chảy. Kể cả hash tốt cũng khổ khi dữ liệu của một người nổi tiếng quá lớn.\n\nMột shard key tốt có **cardinality cao**, rải tải đều, và giữ những dữ liệu thường truy vấn cùng nhau trên cùng một shard.",
          key: "Shard key là quyết định khó thay đổi nhất về sau. Hãy chọn nó dựa trên các truy vấn quan trọng nhất.",
          lab: {
            title: "Shard key",
            controls: {
              k: [
                "Phân vùng theo",
                {
                  hash: "hash(user_id)",
                  range: "created_at (theo tháng)",
                  country: "quốc gia",
                  celeb: "hash(user_id) + người nổi tiếng",
                  dir: "directory (bảng tra cứu)",
                },
              ],
            },
          },
        },
        {
          title: "Cái giá của sharding",
          text: "Truy vấn không chứa shard key phải hỏi **mọi** shard rồi gộp kết quả. Join và transaction xuyên shard trở nên khó hoặc bất khả thi. **Reshard** (từ 4 lên 8 shard) nghĩa là dời dữ liệu khi hệ thống đang chạy; consistent hashing hoặc nhiều shard ảo nhỏ giúp việc này dễ hơn.\n\nVậy nên: dùng hết index, cache, replica và scale dọc trước đã. Nhiều nhóm dùng hệ thống được quản lý (Vitess, Citus, DynamoDB, Spanner) lo sharding thay họ.",
        },
      ],
      metrics: {
        key: "Shard key",
        max: "Shard bận nhất",
        verdict: "Đánh giá",
      },
    },
    "cap-consistency": {
      title: "CAP, PACELC và các mô hình nhất quán",
      summary: "Khi mạng bị chia cắt bạn phải chọn: từ chối request, hay trả lời bằng dữ liệu có thể đã cũ.",
      learn: ["Consistency, availability, partition tolerance", "CP và AP khi bị chia cắt", "PACELC: đánh đổi latency khi không bị chia cắt", "Nhất quán mạnh, eventual và causal"],
      steps: [
        {
          title: "Ba đảm bảo",
          text: "**Consistency**: mọi lượt đọc trả về lượt ghi gần nhất. **Availability**: mọi request tới một node đang chạy đều nhận được phản hồi. **Partition tolerance**: hệ thống vẫn chạy khi message giữa các node bị mất.\n\nMạng thì có hỏng, nên chia cắt sẽ xảy ra. Câu hỏi thật là bạn làm gì **trong lúc** bị chia cắt.",
          notes: [
            {
              title: "CAP",
              text: "C  mọi lượt đọc thấy lượt ghi mới nhất\nA  mọi request đều được trả lời\nP  vẫn chạy khi mạng giữa\n   các node bị đứt",
            },
          ],
        },
        {
          title: "Lab: mạng bị chia đôi",
          text: "Cắt đường nối và chọn **CP**: phía không liên lạc được với đa số từ chối request, nên dữ liệu vẫn đúng nhưng một số người dùng gặp lỗi. Chọn **AP**: cả hai phía vẫn trả lời, nhưng chúng lệch nhau (món hàng cuối cùng bị bán hai lần) và phải được hòa giải sau.\n\nKhông bên nào sai. Doanh nghiệp quyết định kiểu hỏng nào tệ hơn.",
          key: "CAP thực ra nói: khi mạng bị chia cắt, hãy chọn giữa **consistency** và **availability**.",
          lab: {
            title: "Trong lúc bị chia cắt",
            controls: {
              p: "Cắt đường nối giữa các region",
              mode: [
                "Hệ thống chọn",
                {
                  cp: "CP – giữ nhất quán, từ chối một số request",
                  ap: "AP – giữ khả dụng, chấp nhận lệch nhau",
                },
              ],
            },
          },
        },
        {
          title: "PACELC và các mô hình nhất quán",
          text: "**PACELC** bổ sung đánh đổi thường ngày: kể cả khi không bị chia cắt, chờ replica xác nhận làm lượt ghi chậm hơn. Nên hệ thống luôn phải chọn giữa **latency** và **consistency**.\n\nNhất quán không chỉ là bật/tắt. Giữa \"linearizable\" và \"eventual\" có những mô hình hữu ích như **causal** và **read-your-writes**, cho người dùng hành vi hợp lý với chi phí thấp hơn.",
          notes: [
            {
              title: "PACELC",
              text: "nếu bị chia cắt (Partition): chọn A hoặc C\ncòn lại (Else, lúc bình thường): chọn\n   Latency hoặc Consistency\n(replication đồng bộ = chậm hơn nhưng nhất quán)",
            },
            {
              title: "Mô hình nhất quán (mạnh → yếu)",
              text: "linearizable      như chỉ có một bản\nsequential        mọi người thấy cùng thứ tự\ncausal            nguyên nhân trước kết quả\nread-your-writes  thấy thay đổi của chính mình\neventual          rồi sẽ hội tụ… dần dần",
            },
          ],
        },
      ],
      metrics: {
        mode: "Lựa chọn",
        c: "Nhất quán?",
        a: "Khả dụng?",
      },
    },
    "unique-ids": {
      title: "ID duy nhất ở quy mô lớn",
      summary: "Auto-increment gãy khi có nhiều nơi ghi. UUID, ticket server và Snowflake ID.",
      learn: ["Vì sao auto-increment hỏng khi shard", "UUID (v4 và v7)", "Snowflake: thời gian + máy + số thứ tự", "ID sắp xếp được và các đánh đổi"],
      steps: [
        {
          title: "Auto-increment gãy",
          text: "Một database duy nhất phát 1, 2, 3… rất dễ. Với hai shard, cả hai cùng sinh 1001, và ID trùng nhau. Một bộ đếm trung tâm sửa được nhưng thành nút thắt cổ chai và single point of failure.\n\nID tuần tự còn làm lộ dữ liệu kinh doanh (\"đơn hàng #1043\" cho đối thủ biết sản lượng của bạn) và cho kẻ tấn công đoán URL.",
        },
        {
          title: "Lab: sinh ID",
          text: "Sinh ID bằng từng cách. **UUID v4** ngẫu nhiên: không cần phối hợp, nhưng 16 byte và kém cho tính cục bộ của index. **UUID v7** đặt timestamp lên đầu nên ID sắp theo thời gian. **Snowflake** (của Twitter) gói thời gian, mã máy và một bộ đếm vào 64 bit.\n\nMỗi máy tự sinh ID tại chỗ, không cần gọi mạng, và chúng vẫn sắp xếp gần đúng theo thời gian tạo.",
          key: "Với hầu hết hệ thống mới: UUID v7 hoặc ID kiểu Snowflake. Cả hai đều duy nhất mà không cần phối hợp và sắp theo thời gian.",
          lab: {
            title: "Cách sinh ID",
            controls: {
              s: [
                "Cách sinh",
                {
                  uuid4: "UUID v4 (ngẫu nhiên)",
                  uuid7: "UUID v7 (thời gian + ngẫu nhiên)",
                  snow: "Snowflake (64-bit)",
                  ticket: "Ticket server (bộ đếm trung tâm)",
                },
              ],
              go: "Sinh thêm một ID",
            },
          },
        },
      ],
      metrics: {
        scheme: "Cách sinh",
        size: "Kích thước",
        sort: "Sắp theo thời gian?",
        coord: "Cần phối hợp",
      },
    },
  },
  quiz: [
    {
      q: "Một truy vấn trên bảng 50 triệu dòng mất 6 giây. Cách sửa đầu tiên có khả năng nhất?",
      o: ["Shard bảng", "Thêm index khớp với mệnh đề WHERE", "Chuyển sang NoSQL", "Thêm read replica"],
      e: "Thiếu index là nguyên nhân phổ biến nhất; một B-tree biến lần quét toàn bảng thành vài lần đọc trang.",
    },
    {
      q: "Người dùng cập nhật hồ sơ và ngay lập tức thấy giá trị cũ. Nguyên nhân có khả năng?",
      o: ["Hỏng disk", "Đọc từ replica bất đồng bộ chưa bắt kịp", "Thiếu index", "CORS"],
      e: "Replication lag. Sửa bằng định tuyến read-your-writes hoặc đọc từ leader.",
    },
    {
      q: "Với N = 3 replica, thiết lập nào đảm bảo lượt đọc thấy lượt ghi mới nhất?",
      o: ["W=1, R=1", "W=2, R=1", "W=2, R=2", "W=1, R=2"],
      e: "R + W > N (2 + 2 > 3) đảm bảo tập đọc và tập ghi trùng nhau.",
    },
    {
      q: "Shard một bảng log theo ngày thường gây ra…",
      o: ["Tải đều", "Mọi lượt ghi mới dồn vào shard mới nhất", "Join nhanh hơn", "Không cần index"],
      e: "Key dạng range theo thời gian tạo ra điểm nóng ghi ở khoảng mới nhất.",
    },
    {
      q: "Trong lúc mạng bị chia cắt, một hệ thống tồn kho từ chối ghi ở phía thiểu số đã chọn…",
      o: ["AP", "CP", "Không bên nào", "Cả hai"],
      e: "Nó giữ dữ liệu nhất quán và hy sinh availability ở một phía.",
    },
    {
      q: "Hai người mua đều đặt được chỗ ngồi cuối cùng. Cách nào sửa được?",
      o: ["Cache to hơn", "SELECT … FOR UPDATE hoặc UPDATE … WHERE owner IS NULL có điều kiện", "Replication bất đồng bộ", "ID UUID v4"],
      e: "Khóa dòng hoặc biến lượt ghi thành có điều kiện ngăn được lost update.",
    },
    {
      q: "Vì sao database LSM-tree giỏi chịu ghi nặng?",
      o: ["Chúng không bao giờ dùng disk", "Chúng gom lượt ghi trong memory và ghi file đã sắp xếp một cách tuần tự", "Chúng bỏ qua durability", "Chúng lưu mọi thứ trong một file"],
      e: "Ghi tuần tự cộng compaction chạy nền cho throughput ghi rất cao.",
    },
  ],
};
