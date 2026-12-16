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
      steps: [
        {
          title: "Mật khẩu: đừng bao giờ lưu",
          text: "**Xác thực** trả lời câu \"bạn là ai?\". Nếu bạn xử lý mật khẩu, chỉ lưu **hash chậm có salt** (bcrypt, scrypt hoặc Argon2), không bao giờ lưu chính mật khẩu và không bao giờ dùng hash nhanh như SHA-256.\n\nThêm rate limit cho đăng nhập, kiểm tra mật khẩu đã bị lộ và **xác thực nhiều yếu tố**. Tốt hơn nữa, để một identity provider chuyên dụng lo việc này.",
          notes: [
            {
              title: "Lưu thứ này, không lưu mật khẩu",
              text: "$2b$12$Qx…  (bcrypt / argon2id)\ncố tình chậm + salt riêng\n+ MFA cho mọi thứ quan trọng",
            },
          ],
        },
        {
          title: "Lab: session, JWT hay OAuth",
          text: "Sau khi đăng nhập, mọi request phải mang theo bằng chứng. **Session cookie** giữ một ID ngẫu nhiên mà server tra cứu. **JWT** giữ các claim có chữ ký mà server nào cũng tự kiểm tra được. **OAuth 2.0 / OpenID Connect** giao việc đăng nhập cho một nhà cung cấp như Google.\n\nCookie nên có **HttpOnly, Secure, SameSite**. Tránh để JWT trong localStorage nếu có thể: XSS có thể đánh cắp chúng.",
          key: "Xác thực = bạn là ai. Phân quyền (bài sau) = bạn được làm gì. Đừng nhầm hai thứ.",
          lab: {
            title: "Sau khi đăng nhập, người dùng chứng minh danh tính bằng…",
            controls: {
              k: [
                "Phương thức",
                {
                  session: "Session trên server",
                  jwt: "Access token JWT",
                  oauth: "Đăng nhập OAuth 2.0 / OIDC",
                },
              ],
            },
          },
        },
      ],
      metrics: {
        kind: "Phương thức",
        revoke: "Thu hồi quyền",
        lookup: "Chi phí mỗi request",
      },
    },
    authorization: {
      title: "Phân quyền: RBAC, ABAC và \"hóa đơn 1043\"",
      summary: "Kiểm tra người đã đăng nhập được làm gì, và lỗi kiểm soát truy cập phổ biến nhất trên web.",
      learn: ["Phân quyền theo vai trò", "Phân quyền theo thuộc tính", "IDOR: tham chiếu trực tiếp đối tượng không an toàn", "Đặc quyền tối thiểu"],
      steps: [
        {
          title: "Lab: đổi một con số",
          text: "Mallory đăng nhập vào tài khoản công ty của chính cô. Cô đổi URL từ /invoices/2210 sang /invoices/1043 và đọc được hóa đơn của Acme, vì API chỉ kiểm tra cô đã đăng nhập.\n\nBật kiểm tra quyền sở hữu. Mọi request chạm vào một đối tượng phải kiểm tra người gọi có được truy cập **đúng** đối tượng đó không.",
          key: "Đã đăng nhập không có nghĩa là có quyền. Kiểm tra phân quyền trên từng đối tượng, ở server, mọi lúc.",
          lab: {
            title: "API",
            controls: {
              check: "API kiểm tra hóa đơn thuộc công ty của người gọi",
            },
          },
        },
        {
          title: "RBAC và ABAC",
          text: "**RBAC** (theo vai trò) gán vai trò cho người dùng, và vai trò có quyền: đơn giản và dễ kiểm toán. **ABAC** (theo thuộc tính) đánh giá luật trên thuộc tính của người dùng, tài nguyên và ngữ cảnh: linh hoạt cho ứng dụng nhiều tenant.\n\nTập trung chính sách một chỗ (OPA, Cedar, một thư viện dùng chung) thay vì rải các câu `if`. Áp **đặc quyền tối thiểu** cho cả con người, service lẫn API key.",
          notes: [
            {
              title: "Hai mô hình",
              text: "RBAC: vai trò \"kế toán\" → đọc hóa đơn\nABAC: cho phép nếu user.org == invoice.org\n      VÀ đang trong giờ hành chính",
            },
          ],
        },
      ],
      metrics: {
        req: "Request",
        res: "Kết quả",
      },
    },
    "encryption-secrets": {
      title: "Mã hóa, hashing, TLS và secret",
      summary: "Mã hóa đối xứng và bất đối xứng, hashing, chứng chỉ TLS được tin tưởng ra sao, và secret nên nằm ở đâu.",
      learn: ["Mã hóa đối xứng và bất đối xứng", "Hashing và tính toàn vẹn", "Chứng chỉ TLS và CA", "Mã hóa khi lưu, KMS và secret manager"],
      steps: [
        {
          title: "Đối xứng, bất đối xứng, hashing",
          text: "Mã hóa **đối xứng** dùng một khóa bí mật: nhanh, dùng cho gần như mọi dữ liệu. Mã hóa **bất đối xứng** dùng một cặp khóa: ai cũng mã hóa được bằng public key, chỉ private key giải mã được, và chữ ký chứng minh ai là người gửi.\n\n**Hashing** là một chiều: nó chứng minh dữ liệu chưa bị sửa (toàn vẹn), và với hash chậm có salt thì bảo vệ được mật khẩu.",
          notes: [
            {
              title: "Đối xứng (AES)",
              text: "một khóa chung để khóa + mở\nnhanh; cho dữ liệu khối lượng lớn\nvấn đề: chia sẻ khóa thế nào?",
            },
            {
              title: "Bất đối xứng (RSA, ECC)",
              text: "public key mã hóa / xác minh\nprivate key giải mã / ký\nchậm; cho trao đổi khóa + chữ ký",
            },
            {
              title: "Hashing (SHA-256)",
              text: "dấu vân tay một chiều\ncùng đầu vào → cùng hash\nkiểm tra toàn vẹn; không phải mã hóa",
            },
          ],
        },
        {
          title: "TLS và chứng chỉ",
          text: "HTTPS kết hợp cả hai: trong lúc bắt tay, server đưa ra **chứng chỉ** (public key của nó, được ký bởi một **certificate authority** mà trình duyệt bạn đã tin sẵn). Mã hóa bất đối xứng dùng để thống nhất khóa phiên; sau đó mã hóa đối xứng nhanh bảo vệ traffic.\n\nChữ ký của CA là thứ ngăn kẻ tấn công giả làm shop.com. Hãy tự động gia hạn chứng chỉ; chứng chỉ hết hạn là một kiểu sự cố kinh điển.",
        },
        {
          title: "Khi lưu trữ, KMS và secret",
          text: "Mã hóa disk, database và backup **khi lưu trữ**. **KMS** giữ master key trong phần cứng và không bao giờ để lộ; nó bọc các data key là thứ thực sự mã hóa dữ liệu (envelope encryption).\n\nMật khẩu và API key thuộc về **secret manager** (Vault, AWS Secrets Manager), được lấy lúc chạy bằng thông tin đăng nhập ngắn hạn, không bao giờ nằm trong code, Git hay image container.",
          key: "Mã hóa khi truyền (TLS) và khi lưu (KMS). Giữ secret ngoài code, xoay vòng chúng, và kiểm toán ai đọc chúng.",
        },
      ],
      metrics: {
        topic: "Chủ đề",
        use: "Dùng cho",
      },
    },
    "common-attacks": {
      title: "Tấn công phổ biến: XSS, SQLi, CSRF, DDoS",
      summary: "Các kiểu tấn công web kinh điển, chúng lợi dụng gì, và cách phòng thủ chặn từng loại.",
      learn: ["XSS", "SQL injection", "CSRF", "DoS và DDoS; phòng thủ nhiều lớp"],
      steps: [
        {
          title: "Lab: tấn công và phòng thủ",
          text: "Chọn từng kiểu tấn công khi tắt phòng thủ, rồi bật lên. **SQL injection** lợi dụng truy vấn ghép chuỗi. **XSS** chèn script vào trang mà người khác xem. **CSRF** lừa một trình duyệt đã đăng nhập gửi request. **DDoS** đơn giản là đè bẹp bạn.",
          lab: {
            title: "Kịch bản",
            controls: {
              a: [
                "Kiểu tấn công",
                {
                  xss: "Cross-site scripting (XSS)",
                  sqli: "SQL injection",
                  csrf: "Cross-site request forgery (CSRF)",
                  ddos: "DDoS",
                },
              ],
              d: "Bật phòng thủ",
            },
          },
        },
        {
          title: "Phòng thủ nhiều lớp",
          text: "Không một biện pháp nào là đủ. Hãy xếp chồng chúng: lọc ở edge, xác thực, phân quyền trên từng đối tượng, kiểm tra đầu vào, truy vấn tham số hóa, escape đầu ra, mã hóa, đặc quyền tối thiểu cho mọi service, **log kiểm toán**, và cập nhật bảo mật thường xuyên.\n\nNếu một lớp thất bại, lớp tiếp theo vẫn đứng vững.",
          key: "Giả định lớp nào cũng có thể bị xuyên thủng và đảm bảo lớp kế tiếp hạn chế thiệt hại.",
          notes: [
            {
              title: "Thói quen bảo mật",
              text: "đặc quyền tối thiểu · kiểm tra đầu vào · mã hóa dữ liệu\nlog kiểm toán · vá dependency · secret ngoài code",
            },
          ],
        },
      ],
      metrics: {
        att: "Tấn công",
        res: "Kết quả",
      },
    },
  },
  quiz: [
    {
      q: "Mật khẩu nên được lưu thế nào?",
      o: ["Mã hóa bằng AES", "Hash bằng SHA-256", "Hash bằng thuật toán chậm có salt như bcrypt hoặc Argon2", "Văn bản thường sau firewall"],
      e: "Hash chậm có salt khiến hash bị đánh cắp rất tốn kém để bẻ.",
    },
    {
      q: "Người dùng đổi /orders/501 thành /orders/502 và thấy đơn hàng của người khác. Đây là…",
      o: ["XSS", "CSRF", "IDOR / lỗi phân quyền ở mức đối tượng", "DDoS"],
      e: "API không kiểm tra đối tượng có thuộc về người gọi hay không.",
    },
    {
      q: "Nhược điểm chính của JWT sống lâu?",
      o: ["Kiểm tra chậm", "Khó thu hồi trước khi hết hạn", "Cần tra cứu database", "Không chứa được user ID"],
      e: "Token stateless vẫn hợp lệ tới khi hết hạn; hãy để chúng sống ngắn và dùng refresh token.",
    },
    {
      q: "Cách phòng thủ SQL injection là…",
      o: ["Một CDN", "Truy vấn tham số hóa", "Mật khẩu dài hơn", "HTTPS"],
      e: "Tham số giữ dữ liệu tách biệt khỏi code SQL.",
    },
    {
      q: "Mật khẩu database nên nằm ở đâu?",
      o: ["Trong repo Git", "Trong secret manager, lấy lúc chạy", "Trong Docker image", "Trong comment của code"],
      e: "Secret manager kiểm soát truy cập, xoay vòng và kiểm toán.",
    },
  ],
};
