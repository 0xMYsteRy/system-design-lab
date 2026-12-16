// Vietnamese text for m20. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Đa region và khôi phục thảm họa",
  blurb: "Region active-passive và active-active, quy định lưu trữ dữ liệu, RPO/RTO và các chiến lược DR.",
  lessons: {
    "multi-region": {
      title: "Chạy nhiều region",
      summary: "Phục vụ người dùng từ nhiều region để giảm latency và sống sót, và đối mặt với bài toán dữ liệu đi kèm.",
      learn: ["Vì sao cần nhiều region", "Định tuyến GeoDNS / anycast", "Region active-passive và active-active", "Nhân bản dữ liệu giữa các region và quy định lưu trữ"],
    },
    "disaster-recovery": {
      title: "Khôi phục thảm họa: RPO và RTO",
      summary: "Được phép mất bao nhiêu dữ liệu và ngừng bao lâu? Bốn chiến lược DR, từ rẻ đến tức thì.",
      learn: ["RPO và RTO", "Backup & restore, pilot light, warm standby, active-active", "Diễn tập khôi phục", "Backup và replication"],
    },
  },
};
