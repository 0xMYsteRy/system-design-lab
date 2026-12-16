// Vietnamese text for m13. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Bảo mật",
  blurb: "Xác thực, phân quyền và IDOR, mã hóa và secret, và các kiểu tấn công kinh điển.",
  lessons: {
    authentication: {
      title: "Xác thực: session, JWT và OAuth",
      summary: "Chứng minh người dùng là ai: lưu mật khẩu đúng cách, session hay token, và giao việc đăng nhập cho identity provider.",
      learn: ["Lưu mật khẩu an toàn", "Session cookie và JWT", "OAuth 2.0 và OpenID Connect", "MFA"],
    },
    authorization: {
      title: "Phân quyền: RBAC, ABAC và \"hóa đơn 1043\"",
      summary: "Kiểm tra người đã đăng nhập được làm gì, và lỗi kiểm soát truy cập phổ biến nhất trên web.",
      learn: ["Phân quyền theo vai trò", "Phân quyền theo thuộc tính", "IDOR: tham chiếu trực tiếp đối tượng không an toàn", "Đặc quyền tối thiểu"],
    },
    "encryption-secrets": {
      title: "Mã hóa, hashing, TLS và secret",
      summary: "Mã hóa đối xứng và bất đối xứng, hashing, chứng chỉ TLS được tin tưởng ra sao, và secret nên nằm ở đâu.",
      learn: ["Mã hóa đối xứng và bất đối xứng", "Hashing và tính toàn vẹn", "Chứng chỉ TLS và CA", "Mã hóa khi lưu, KMS và secret manager"],
    },
    "common-attacks": {
      title: "Tấn công phổ biến: XSS, SQLi, CSRF, DDoS",
      summary: "Các kiểu tấn công web kinh điển, chúng lợi dụng gì, và cách phòng thủ chặn từng loại.",
      learn: ["XSS", "SQL injection", "CSRF", "DoS và DDoS; phòng thủ nhiều lớp"],
    },
  },
};
