// Vietnamese text for m19. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Phát hành an toàn",
  blurb: "Kim tự tháp test và chaos, CI/CD, và các chiến lược deploy đua với một bug ẩn.",
  lessons: {
    "testing-strategy": {
      title: "Chiến lược test: từ kim tự tháp đến chaos",
      summary: "Loại test nào bắt loại bug nào, mỗi loại viết bao nhiêu, và test hành vi phân tán.",
      learn: ["Kim tự tháp test", "Integration test và contract test", "End-to-end test và độ chập chờn", "Load test và chaos engineering"],
      steps: [
        {
          title: "Kim tự tháp",
          text: "Thật nhiều **unit test** nhanh, rẻ ở đáy; ít hơn các test **integration** và **contract**; một số ít test **end-to-end** chậm ở đỉnh. Trên đó là các test chạy trên hệ thống thật hoặc giống production: **load** và **chaos**.\n\nLật ngược kim tự tháp (phần lớn là E2E) cho ra pipeline chậm, chập chờn mà chẳng ai tin.",
        },
        {
          title: "Lab: mỗi loại bắt được gì?",
          text: "Xem từng tầng. Trong thế giới microservice, **contract test** đặc biệt đáng giá: mỗi consumer ghi lại thứ nó mong đợi từ một API, và pipeline của provider thất bại nếu một thay đổi sẽ làm hỏng nó, mà không cần dựng cả hệ thống.\n\n**Chaos engineering** cố tình tắt instance hoặc thêm latency một cách có kiểm soát để chứng minh các tính năng chịu lỗi của bạn thật sự chạy.",
          key: "Test ở nơi bug rẻ nhất để tìm. Đẩy việc kiểm tra xuống thấp trong kim tự tháp; giữ E2E cho vài hành trình không bao giờ được hỏng.",
          lab: {
            title: "Loại test",
            controls: {
              t: [
                "Test",
                {
                  unit: "Unit test",
                  integ: "Integration test",
                  contract: "Contract test",
                  e2e: "End-to-end test",
                  load: "Load test",
                  chaos: "Thí nghiệm chaos",
                },
              ],
            },
          },
        },
      ],
      metrics: {
        kind: "Loại test",
        n: "Số lượng",
        speed: "Tốc độ",
      },
    },
    "cicd-deploys": {
      title: "CI/CD và deploy an toàn",
      summary: "Một bản phát hành có bug ẩn: rolling, blue-green, canary và feature flag hạn chế thiệt hại ra sao.",
      learn: ["Pipeline CI/CD", "Deploy rolling và blue-green", "Canary với tự động rollback", "Feature flag và migration database an toàn"],
      steps: [
        {
          title: "Pipeline",
          text: "**Continuous integration**: mỗi lần push đều build, chạy test và quét bảo mật, rồi tạo ra một artifact bất biến (một container image). **Continuous delivery**: artifact đó được đẩy qua các môi trường, lý tưởng là lên production nhiều lần mỗi ngày.\n\nPhát hành nhỏ và thường xuyên an toàn hơn phát hành lớn và hiếm: ít thay đổi một lúc, dễ tìm ra cái gì hỏng.",
        },
        {
          title: "Lab: phát hành v42",
          text: "v42 qua hết mọi test, nhưng sập với một kiểu traffic thật mà test chưa từng thấy. Chọn cách phát hành và xem nó làm hại bao nhiêu người dùng.\n\n**Canary + tự động rollback** và **feature flag** biến một sự cố tiềm tàng thành một gợn nhỏ mà phần lớn người dùng không hề nhận ra.",
          key: "Hãy giả định sẽ có bug lọt lên production. Giới hạn phạm vi ảnh hưởng (canary, flag) và làm rollback nhanh, tự động.",
          lab: {
            title: "Chiến lược deploy",
            controls: {
              s: [
                "Chiến lược",
                {
                  bigbang: "Tất cả cùng lúc",
                  rolling: "Rolling update",
                  bluegreen: "Blue-green",
                  canary: "Canary 5% + tự động rollback",
                  flag: "Feature flag (phát hành ẩn)",
                },
              ],
            },
          },
        },
        {
          title: "Migration database",
          text: "Trong lúc deploy, code cũ và code mới cùng chạy trên cùng một database. Nên thay đổi schema phải **tương thích ngược**: không bao giờ đổi tên hay xóa một cột trong một bước.\n\nDùng **expand → migrate → contract**: thêm thứ mới, chuyển dần code và dữ liệu sang, xóa thứ cũ ở một lần phát hành sau.",
          notes: [
            {
              title: "Expand → migrate → contract",
              text: "1 thêm cột mới (cho phép null)\n2 deploy code ghi cả hai\n3 backfill các dòng cũ\n4 deploy code đọc cột mới\n5 xóa cột cũ ở bản sau",
            },
          ],
        },
      ],
      metrics: {
        strat: "Chiến lược",
        hit: "Người dùng dính bug",
        roll: "Rollback",
      },
    },
  },
  quiz: [
    {
      q: "Test nào bắt được \"service Orders đổi tên một trường và làm hỏng Billing\" mà không cần chạy cả hệ thống?",
      o: ["Unit test", "Contract test", "Load test", "Thí nghiệm chaos"],
      e: "Contract do consumer định nghĩa sẽ làm hỏng build của provider khi nó phá vỡ kỳ vọng của consumer.",
    },
    {
      q: "Chiến lược nào mặc định để ít người dùng dính bản phát hành lỗi nhất?",
      o: ["Tất cả cùng lúc", "Blue-green", "Canary với tự động rollback", "Rolling update"],
      e: "Chỉ một lát nhỏ nhận bản mới cho tới khi metric chứng minh nó khỏe.",
    },
    {
      q: "Cách an toàn nhất để đổi tên một cột database khi deploy liên tục?",
      o: ["ALTER TABLE RENAME trong một lần phát hành", "Expand → migrate → contract qua nhiều lần phát hành", "Tắt site", "Dùng database mới"],
      e: "Code cũ và mới chồng lấn trong lúc deploy, nên mỗi bước phải giữ tương thích.",
    },
    {
      q: "Feature flag cho phép bạn làm gì?",
      o: ["Bỏ qua test", "Bật/tắt tính năng cho người dùng được chọn mà không cần deploy", "Tăng tốc CI", "Mã hóa dữ liệu"],
      e: "Phát hành ẩn, bật dần, và tắt ngay lập tức nếu có trục trặc.",
    },
  ],
};
