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
    },
    "distributed-transactions": {
      title: "Transaction phân tán: 2PC, saga và outbox",
      summary: "Đặt vé máy bay, khách sạn và xe qua ba service và ba database, rồi hoàn tác khi bước ba thất bại.",
      learn: ["Vì sao một transaction ACID không trải qua nhiều service được", "Two-phase commit và vấn đề bị treo", "Saga với hành động bù trừ", "Transactional outbox pattern"],
    },
    "time-ordering": {
      title: "Thời gian, thứ tự và CRDT",
      summary: "Đồng hồ các máy lệch nhau nên \"last write wins\" có thể làm mất dữ liệu. Logical clock và CRDT cứu nguy.",
      learn: ["Lệch đồng hồ", "Last-write-wins và mất cập nhật", "Lamport clock và vector clock", "CRDT để gộp không xung đột"],
    },
  },
};
