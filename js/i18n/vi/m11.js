// Vietnamese text for m11. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Server và các pattern kiến trúc",
  blurb: "Web server và app server, từ monolith đến microservice, gateway, discovery và các phong cách hiện đại.",
  lessons: {
    "web-vs-app-server": {
      title: "Web server và application server",
      summary: "NGINX đứng trước lo file tĩnh, TLS và proxy; ứng dụng của bạn đứng sau chạy logic nghiệp vụ.",
      learn: ["Web server làm gì", "Application server làm gì", "Reverse proxy", "Stack hiện đại"],
    },
    "architecture-patterns": {
      title: "Monolith, phân tầng, SOA, microservice",
      summary: "Bốn cách tổ chức một ứng dụng, và con đường tiến hóa mà đa số sản phẩm thành công đi qua.",
      learn: ["Kiến trúc monolith", "Kiến trúc phân tầng", "Kiến trúc hướng dịch vụ (SOA)", "Microservice và cái giá của nó"],
    },
    "gateway-discovery": {
      title: "API gateway, service discovery và mesh",
      summary: "Client tiếp cận hàng chục service thế nào, các service tìm thấy nhau ra sao, và những việc dùng chung đặt ở đâu.",
      learn: ["API gateway làm gì", "Discovery phía client và phía server", "Service registry và health", "Sidecar và service mesh"],
    },
    "modern-patterns": {
      title: "Event-driven, serverless và BFF",
      summary: "Ba phong cách hiện đại: service phản ứng theo sự kiện, function tự co về 0, và backend riêng cho từng frontend.",
      learn: ["Kiến trúc event-driven", "Serverless function", "Backend-for-frontend (BFF)", "Modular monolith"],
    },
  },
};
