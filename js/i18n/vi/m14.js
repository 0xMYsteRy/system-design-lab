// Vietnamese text for m14. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Nguyên tắc thiết kế và LLD",
  blurb: "SOLID với lab open/closed chạy thật, design pattern, và một bài low-level design từ đầu đến cuối.",
  lessons: {
    solid: {
      title: "SOLID trong thiết kế hệ thống",
      summary: "Năm nguyên tắc giúp class, module và cả service dễ thay đổi.",
      learn: ["Single responsibility: cohesion và coupling", "Open/closed: mở rộng mà không sửa", "Liskov substitution", "Interface segregation và dependency inversion"],
    },
    "design-patterns": {
      title: "Design pattern cho hệ thống",
      summary: "Strategy, observer, factory, adapter và decorator: những pattern nhỏ phản chiếu ý tưởng kiến trúc lớn.",
      learn: ["Strategy", "Observer", "Factory", "Adapter và decorator"],
    },
    "lld-parking-lot": {
      title: "Bài LLD: bãi đỗ xe",
      summary: "Một câu phỏng vấn low-level design kinh điển: từ yêu cầu đến class, quan hệ và điểm mở rộng.",
      learn: ["Biến yêu cầu thành class", "Quan hệ has-a và is-a", "Strategy cắm vào đâu", "Xử lý đồng thời khi gán chỗ đỗ"],
    },
  },
};
