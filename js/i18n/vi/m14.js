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
      steps: [
        {
          title: "S: single responsibility",
          text: "\"Một class chỉ nên có một lý do để thay đổi.\" **OrderManager** này vừa kiểm tra, tính giá, trừ tiền, gửi email lại vừa dựng PDF. Sửa mẫu email có nguy cơ làm hỏng thanh toán, và năm nhóm cùng sửa một file.\n\nÝ tưởng này đúng ở mọi cấp: một hàm, một class, một module, cả một service.",
        },
        {
          title: "Tách theo trách nhiệm",
          text: "Giờ mỗi phần có **cohesion cao** (mọi thứ bên trong thuộc về nhau) và **coupling thấp** (các phần biết rất ít về nhau). Checkout chỉ điều phối chúng.\n\nĐây chính là lập luận đằng sau việc chia hệ thống thành các service: một trách nhiệm, một chủ sở hữu, một lý do để thay đổi.",
        },
        {
          title: "O: mở để mở rộng",
          text: "\"Mở để mở rộng, đóng để sửa đổi.\" Checkout phụ thuộc vào interface **PaymentMethod**, không phụ thuộc class cụ thể. Mỗi phương thức hiện thực `pay(amount)` theo cách riêng (đa hình lúc chạy).\n\nĐây là **strategy pattern**. Ở quy mô hệ thống, nó thành **kiến trúc plugin**.",
        },
        {
          title: "Lab: thêm một phương thức thanh toán",
          text: "Thêm BankTransfer với từng thiết kế. Với câu lệnh switch, bạn sửa Checkout và mọi chỗ có switch theo loại thanh toán. Với interface, bạn thêm một class và đăng ký nó.",
          lab: {
            title: "Thiết kế",
            controls: {
              d: [
                "Checkout được viết bằng…",
                {
                  switch: "Một câu lệnh switch(paymentType) khổng lồ",
                  strategy: "Một interface PaymentMethod (strategy)",
                },
              ],
              add: "Thêm BankTransfer",
            },
          },
        },
        {
          title: "L, I, D",
          text: "**Liskov substitution**: bất kỳ bản hiện thực nào cũng thay được bản khác mà không làm hỏng bên gọi. **Interface segregation**: ưu tiên nhiều interface nhỏ hơn một interface phình to. **Dependency inversion**: code cấp cao phụ thuộc vào trừu tượng, còn phần cụ thể được tiêm vào, nhờ đó test cũng dễ.\n\nTrong thiết kế hệ thống, chúng trở thành hợp đồng API ổn định, các API nhỏ tập trung, và service phụ thuộc vào interface (queue, API) thay vì vào ruột của nhau.",
          key: "SOLID chỉ nói về một điều: làm cho lần thay đổi tiếp theo rẻ và an toàn.",
          notes: [
            {
              title: "Phần còn lại của SOLID",
              text: "L  mọi PaymentMethod phải hành xử\n   như nhau (không bất ngờ)\nI  interface nhỏ: Refundable\n   tách khỏi PaymentMethod\nD  Checkout phụ thuộc interface;\n   class cụ thể được tiêm vào",
            },
          ],
        },
      ],
      metrics: {
        p: "Nguyên tắc",
        touch: "Số file phải sửa cho một tính năng mới",
      },
    },
    "design-patterns": {
      title: "Design pattern cho hệ thống",
      summary: "Strategy, observer, factory, adapter và decorator: những pattern nhỏ phản chiếu ý tưởng kiến trúc lớn.",
      learn: ["Strategy", "Observer", "Factory", "Adapter và decorator"],
      steps: [
        {
          title: "Lab: phòng trưng bày pattern",
          text: "Xem năm pattern xuất hiện trong gần như mọi codebase. Để ý mỗi cái phản chiếu một ý tưởng kiến trúc: **strategy** ↔ thuật toán cắm-rút, **observer** ↔ pub/sub, **adapter** ↔ lớp chống hư hỏng bọc quanh nhà cung cấp, **decorator** ↔ middleware và sidecar.",
          key: "Pattern là từ vựng chung. Dùng chúng khi chúng loại bỏ lặp lại hoặc coupling, không phải để trang trí code.",
          lab: {
            title: "Pattern",
            controls: {
              p: [
                "Pattern",
                {
                  strategy: "Strategy",
                  observer: "Observer / pub-sub",
                  factory: "Factory",
                  adapter: "Adapter",
                  decorator: "Decorator",
                },
              ],
            },
          },
        },
      ],
      metrics: {
        pat: "Pattern",
      },
    },
    "lld-parking-lot": {
      title: "Bài LLD: bãi đỗ xe",
      summary: "Một câu phỏng vấn low-level design kinh điển: từ yêu cầu đến class, quan hệ và điểm mở rộng.",
      learn: ["Biến yêu cầu thành class", "Quan hệ has-a và is-a", "Strategy cắm vào đâu", "Xử lý đồng thời khi gán chỗ đỗ"],
      steps: [
        {
          title: "Yêu cầu",
          text: "Phỏng vấn LLD kiểm tra khả năng mô hình hóa đối tượng. Bắt đầu y như thiết kế hệ thống: làm rõ yêu cầu và phạm vi. Danh từ trở thành class ứng viên; động từ trở thành method.",
          notes: [
            {
              title: "Làm rõ trước",
              text: "- nhiều tầng, chỗ đỗ 3 kích cỡ\n- xe máy / ô tô / xe tải\n- lấy vé khi vào, trả tiền khi ra\n- phí theo giờ; có thể đổi theo khung giờ\n- hiện số chỗ trống mỗi tầng",
            },
          ],
        },
        {
          title: "Các class cốt lõi",
          text: "**ParkingLot** có nhiều **Level**; một Level có nhiều **Spot**. Một **Ticket** nối một Vehicle với một Spot kèm giờ vào. **Vehicle** là kiểu cơ sở với các kiểu con (is-a), còn chuỗi lot/level/spot là quan hệ hợp thành (has-a).\n\nGiữ mỗi class tập trung: Spot biết kích cỡ của nó và còn trống hay không, không biết gì về tiền.",
        },
        {
          title: "Điểm mở rộng",
          text: "Cái gì sẽ thay đổi? Cách tính giá (giá cuối tuần, vé tháng) và cách chọn chỗ (gần lối ra nhất, lấp đầy một tầng trước). Biến cả hai thành **strategy** sau interface: open/closed trong thực tế.\n\nCuối cùng, chuyện đồng thời: hai xe không được nhận cùng một chỗ. Gán chỗ một cách nguyên tử (một lock mỗi tầng, hoặc compare-and-set trên trạng thái chỗ đỗ).",
          key: "LLD = yêu cầu → class → quan hệ → điểm mở rộng → đồng thời. Cùng kỷ luật như HLD, chỉ là zoom vào sâu một mức.",
        },
      ],
      metrics: {
        stage: "Giai đoạn",
      },
    },
  },
  quiz: [
    {
      q: "Một class lo kiểm tra, tính giá, thanh toán và email. Nó vi phạm nguyên tắc nào?",
      o: ["Liskov substitution", "Single responsibility", "Dependency inversion", "Không vi phạm gì"],
      e: "Nó có nhiều lý do để thay đổi; hãy tách theo trách nhiệm.",
    },
    {
      q: "Thêm một loại thanh toán phải sửa một switch lớn trong Checkout. Nguyên tắc nào giúp được?",
      o: ["Open/closed qua một interface strategy", "Interface segregation", "DRY", "YAGNI"],
      e: "Với interface, hành vi mới là một class mới; code hiện có vẫn đóng với việc sửa đổi.",
    },
    {
      q: "Bọc SDK của Stripe trong interface PaymentGateway của riêng bạn là…",
      o: ["Observer pattern", "Adapter pattern", "Singleton pattern", "Factory pattern"],
      e: "Adapter dịch API của bên thứ ba sang interface của bạn.",
    },
    {
      q: "Trong thiết kế bãi đỗ xe, điều gì ngăn hai xe nhận cùng một chỗ?",
      o: ["Thêm tầng", "Gán chỗ nguyên tử (lock hoặc compare-and-set)", "Một strategy FeePolicy", "Kế thừa"],
      e: "Việc gán chỗ đồng thời phải là nguyên tử.",
    },
  ],
};
