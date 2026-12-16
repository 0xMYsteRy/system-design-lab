// Vietnamese text for m08. Keys match the English module; missing keys fall back to English.
export default {
  title: "Consistent Hashing",
  blurb: "Vì sao hash theo modulo gãy, vòng hash, và virtual node, tất cả trên một vòng chạy thật.",
  lessons: {
    "modulo-hashing": {
      title: "Vấn đề của hash(key) % N",
      summary: "Chia key cho các server bằng modulo vẫn chạy, cho đến khi bạn thêm hoặc bớt một server.",
      learn: ["Phân phối dựa trên hash", "Vì sao % N làm gần như mọi key đổi chỗ", "Một lần đổi chỗ tốn gì cho cache hoặc database"],
    },
    "hash-ring": {
      title: "Vòng hash và virtual node",
      summary: "Đặt server và key lên một vòng tròn. Thêm một server giờ chỉ dời đúng phần key của nó.",
      learn: ["Vòng hash", "Gán key theo chiều kim đồng hồ", "Virtual node để cân bằng", "Nơi dùng: DynamoDB, Cassandra, client Memcached"],
    },
  },
};
