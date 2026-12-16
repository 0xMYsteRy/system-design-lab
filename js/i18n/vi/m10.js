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
    },
    indexes: {
      title: "Index: tìm dòng thật nhanh",
      summary: "Vì sao cùng một dữ liệu mà truy vấn mất 5 giây hoặc 1 mili-giây, và index phải trả giá gì.",
      learn: ["Quét toàn bảng", "Index B-tree", "Composite index và thứ tự cột", "Chi phí ghi của index"],
    },
    "storage-engines": {
      title: "Storage engine: B-tree và LSM-tree",
      summary: "Cập nhật trang tại chỗ, hay ghi nối rồi gộp sau? Lựa chọn đằng sau Postgres và Cassandra.",
      learn: ["Engine B-tree ghi thế nào", "LSM-tree ghi thế nào (memtable, SSTable)", "Compaction", "Read amplification và write amplification"],
    },
    "acid-transactions": {
      title: "Transaction ACID và isolation",
      summary: "Atomicity, consistency, isolation, durability, và các bất thường mỗi mức isolation cho phép.",
      learn: ["Mỗi chữ trong ACID đảm bảo gì", "Chuyển tiền nguyên tử", "Các mức isolation và bất thường", "Hai người mua, một chỗ ngồi"],
    },
    replication: {
      title: "Replication: leader, follower và độ trễ",
      summary: "Bản sao dữ liệu trên nhiều máy để đọc và để an toàn, và những bất ngờ do replication lag gây ra.",
      learn: ["Replication một leader", "Replication lag và read-your-writes", "Replica đồng bộ và bất đồng bộ", "Nhiều leader và không leader (quorum)"],
    },
    sharding: {
      title: "Sharding: chia nhỏ database",
      summary: "Khi một máy không chịu nổi lượng ghi, chia các dòng ra nhiều máy. Shard key quyết định tất cả.",
      learn: ["Vì sao shard (và vì sao chưa nên)", "Shard theo hash, range, vùng địa lý và directory", "Chọn shard key và tránh hotspot", "Truy vấn xuyên shard và reshard"],
    },
    "cap-consistency": {
      title: "CAP, PACELC và các mô hình nhất quán",
      summary: "Khi mạng bị chia cắt bạn phải chọn: từ chối request, hay trả lời bằng dữ liệu có thể đã cũ.",
      learn: ["Consistency, availability, partition tolerance", "CP và AP khi bị chia cắt", "PACELC: đánh đổi latency khi không bị chia cắt", "Nhất quán mạnh, eventual và causal"],
    },
    "unique-ids": {
      title: "ID duy nhất ở quy mô lớn",
      summary: "Auto-increment gãy khi có nhiều nơi ghi. UUID, ticket server và Snowflake ID.",
      learn: ["Vì sao auto-increment hỏng khi shard", "UUID (v4 và v7)", "Snowflake: thời gian + máy + số thứ tự", "ID sắp xếp được và các đánh đổi"],
    },
  },
};
