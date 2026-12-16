// Vietnamese text for m03. Keys match the English module; missing keys fall back to English.
export default {
  title: "Thiết kế hệ thống front-end",
  blurb: "Chiến lược render, hiệu năng web, hỗ trợ offline, CORS, và xây cho mọi người dùng.",
  lessons: {
    "rendering-strategies": {
      title: "Render: CSR, SSR và SSG",
      summary: "HTML được dựng ở đâu sẽ quyết định tốc độ, chi phí server, độ mới và SEO.",
      learn: ["Render phía client", "Render phía server", "Static generation và ISR", "Chọn theo từng trang"],
    },
    "web-performance": {
      title: "Hiệu năng web: ít hơn, nhỏ hơn, muộn hơn",
      summary: "Lazy loading, code splitting, nén và cache: bộ công cụ cho trang tải nhanh.",
      learn: ["Giảm số request mạng", "Code splitting và lazy loading", "Nén và HTTP/2", "Core Web Vitals (LCP, INP, CLS)"],
    },
    "offline-workers": {
      title: "Hỗ trợ offline và Web Worker",
      summary: "Service worker giữ ứng dụng chạy khi mất mạng; web worker giữ trang luôn mượt.",
      learn: ["Service worker chặn được những gì", "Cache-first và network-first", "Progressive enhancement", "Chuyển việc nặng sang web worker"],
    },
    "cors": {
      title: "CORS và Same-Origin Policy",
      summary: "Vì sao frontend ở domain này không gọi thẳng API ở domain khác được, và server cho phép bằng cách nào.",
      learn: ["Same-origin policy", "Origin là gì", "Request preflight OPTIONS", "Cấu hình CORS an toàn"],
    },
    "a11y-i18n-responsive": {
      title: "Accessibility, i18n và Responsive",
      summary: "Một trang, nhiều kiểu người dùng: trình đọc màn hình, ngôn ngữ khác, màn hình nhỏ và trình duyệt cũ.",
      learn: ["HTML ngữ nghĩa và ARIA", "Quốc tế hóa và bản địa hóa", "Bố cục responsive", "Tương thích trình duyệt"],
    },
  },
};
