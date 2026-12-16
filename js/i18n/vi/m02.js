// Vietnamese text for m02. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Ước lượng nhanh (back-of-the-envelope)",
  blurb: "Những con số cần nhớ, tính traffic và server, dung lượng và băng thông, và các \"số 9\" availability.",
  lessons: {
    "numbers-to-know": {
      title: "Những con số kỹ sư nào cũng nên biết",
      summary: "Vài con số về latency, kích thước và thời gian giúp mọi phép ước lượng trở nên khả thi.",
      learn: [
        "Bậc thang latency từ CPU cache đến xuyên đại dương",
        "Kích thước dữ liệu và lũy thừa của 2",
        "Số giây trong một ngày và một tháng",
        "Vì sao memory nhanh hơn disk, disk nhanh hơn network",
      ],
      steps: [
        {
          title: "Vì sao phải nhớ con số?",
          text: "Mọi phép ước lượng dựa trên vài sự thật vật lý: đọc memory mất bao lâu, đọc disk mất bao lâu, gửi một gói tin vòng quanh thế giới mất bao lâu.\n\nBạn không cần giá trị chính xác. Bạn cần **bậc độ lớn**, vì khoảng cách giữa chúng cực lớn: mỗi hàng ở đây chậm hơn hàng trước khoảng 100 đến 1.000 lần.",
          key: "Memory tính bằng nano-giây, SSD bằng micro-giây, network và disk bằng mili-giây.",
        },
        {
          title: "Memory rất nhanh",
          text: "CPU cache trả lời trong khoảng **1 nano-giây**, RAM khoảng **100 ns**. Đọc tuần tự 1 MB từ memory mất chừng 10 micro-giây.\n\nĐó là lý do các cache như Redis, giữ dữ liệu trong RAM, trả lời nhanh hơn một mili-giây rất nhiều.",
        },
        {
          title: "Disk và network thì chậm",
          text: "Một lần đọc ngẫu nhiên trên SSD khoảng **100 µs**. Một round trip trong cùng datacenter khoảng **0,5 ms**. Một lần seek của ổ cứng quay đời cũ là **10 ms**. Một round trip từ Việt Nam sang Mỹ khoảng **150 ms**, bị giới hạn bởi tốc độ ánh sáng.\n\nMỗi lần tải trang mà đi vài round trip xuyên đại dương là lỗi thiết kế, không phải chuyện tinh chỉnh.",
          key: "Bạn mua được CPU nhanh hơn. Bạn không mua được tốc độ ánh sáng nhanh hơn. Hãy đưa dữ liệu lại gần.",
        },
        {
          title: "Kích thước và lũy thừa của 2",
          text: "Làm tròn mạnh tay: một ngày có 86.400 giây, cứ coi là **100.000**. Vậy một triệu request mỗi ngày là khoảng **10 request mỗi giây**.\n\nHãy biết kích thước của các đối tượng phổ biến. Hai bảng này cùng bậc thang latency đủ cho hầu hết bài ước lượng khi phỏng vấn.",
          key: "**1 triệu request/ngày ≈ 12 req/s.** Hãy nhớ con số này; bạn sẽ dùng nó liên tục.",
          notes: [
            {
              title: "Kích thước",
              text: "2^10 ≈ 1 nghìn    KB\n2^20 ≈ 1 triệu    MB\n2^30 ≈ 1 tỉ       GB\n2^40 ≈ 1 nghìn tỉ TB\n2^50              PB",
            },
            {
              title: "Đối tượng điển hình",
              text: "ký tự (UTF-8 ASCII)   1 B\nUUID / ID            16 B\nđoạn chữ cỡ tweet  ~300 B\nHTML một trang web ~100 KB\nảnh (đã nén)          2 MB\n1 phút video HD     ~50 MB",
            },
            {
              title: "Thời gian",
              text: "1 ngày   = 86.400 s\n         ≈ 10^5 s\n1 tháng ≈ 2,5 triệu s\n1 năm   ≈ 30 triệu s",
            },
          ],
        },
        {
          title: "Lab: cảm nhận quy mô",
          text: "Phóng tất cả lên sao cho một lần đọc L1 cache mất một giây, khi đó các khác biệt trở nên trực quan. Chọn lần lượt từng thao tác.\n\nHãy nhớ hình ảnh này mỗi khi có ai đề xuất \"cứ gọi service kia\" bên trong một vòng lặp.",
          lab: {
            title: "Chọn một thao tác",
            controls: {
              op: [
                "Thao tác",
                {
                  l1: "Đọc L1 cache",
                  ram: "Đọc RAM",
                  ssd: "Đọc ngẫu nhiên SSD",
                  dc: "Network, cùng datacenter",
                  hdd: "Seek ổ cứng (HDD)",
                  ocean: "Round trip xuyên đại dương",
                },
              ],
            },
          },
        },
      ],
      metrics: {
        op: "Thao tác",
        real: "Thời gian thật",
        human: "Nếu L1 = 1 giây",
      },
    },
    "napkin-traffic": {
      title: "Tính nhanh: traffic và số server",
      summary: "Biến \"10 triệu người dùng\" thành số request mỗi giây và số server, theo bốn bước.",
      learn: ["Quy trình ước lượng 4 bước", "Từ người dùng mỗi ngày đến QPS trung bình và đỉnh", "Số server cần, có tính dư địa", "Tự kiểm tra lại kết quả"],
      steps: [
        {
          title: "Bước 1: làm rõ",
          text: "Ước lượng là một quy trình: **làm rõ, giả định, tính toán, kiểm tra**. Trước tiên hãy hỏi các con số. Nếu người phỏng vấn không nói, hãy tự đề xuất.\n\nTa ước lượng cho một ứng dụng mạng xã hội: **10 triệu người dùng hoạt động mỗi ngày (DAU)**.",
          key: "Nói to mọi giả định. Một giả định sai mà ai cũng thấy thì dễ sửa; giả định bị giấu đi sẽ làm hỏng cả câu trả lời.",
          notes: [
            {
              title: "Hỏi trước khi tính",
              text: "Bao nhiêu người dùng hoạt động mỗi ngày?\nMỗi người gửi bao nhiêu request?\nĐọc nhiều hay ghi nhiều?\nĐỉnh tải lúc nào, lớn cỡ nào?",
            },
          ],
        },
        {
          title: "Bước 2: giả định",
          text: "Đưa ra giả định đơn giản, tròn số. Mỗi người mở ứng dụng vài lần và gửi khoảng **20 request mỗi ngày**. Traffic đạt đỉnh buổi tối, khoảng **3 lần mức trung bình**.\n\nMột app server điển hình chạy API đơn giản xử lý được cỡ **1.000 request mỗi giây**.",
          notes: [
            {
              title: "Giả định",
              text: "DAU                   10 triệu\nrequest mỗi người     20 / ngày\ntraffic đỉnh          3× trung bình\nmột server xử lý      1.000 req/s",
            },
          ],
        },
        {
          title: "Bước 3: tính QPS",
          text: "Số request mỗi ngày chia số giây mỗi ngày. Dùng **10^5** cho số giây: 200M ÷ 100K = **2.000 request mỗi giây** trung bình (đáp án chính xác là 2.315; đủ gần).\n\nĐỉnh mới là thứ bạn phải chịu được, nên nhân lên: khoảng **6.000–7.000 req/s**.",
          notes: [
            {
              title: "Tính toán",
              text: "10M × 20 = 200M request/ngày\n200M ÷ 100.000 s ≈ 2.000 req/s trung bình\n× 3 lúc đỉnh     ≈ 6.000 req/s đỉnh",
            },
          ],
        },
        {
          title: "Bước 3: số server",
          text: "Chia QPS đỉnh cho khả năng của một server, rồi cộng thêm **dư địa**. Server chạy 100% thì chậm (nhớ chuyện hàng đợi), nên nhắm khoảng 70%.\n\nThêm chút nữa để có thể mất một server hoặc cả một zone ngay lúc đỉnh.",
          notes: [
            {
              title: "Số server",
              text: "7.000 ÷ 1.000 = 7 khi bận 100%\nchạy ở ~70% → 10 server\n+ dự phòng khi hỏng → ~12",
            },
          ],
        },
        {
          title: "Lab: ước lượng ứng dụng của bạn",
          text: "Thử một startup nhỏ (100 nghìn người dùng) và một gã khổng lồ (500 triệu người dùng). Để ý ứng dụng nhỏ chỉ cần **hai server** (hai là chỉ để dự phòng), còn gã khổng lồ cần hàng trăm.\n\nĐổi cả công suất mỗi server: một endpoint nặng chỉ xử lý được 200 req/s sẽ làm kết quả thay đổi nhiều.",
          lab: {
            title: "Máy tính traffic",
            controls: {
              dau: "Người dùng hoạt động mỗi ngày",
              rpu: "Request mỗi người mỗi ngày",
              peak: "Đỉnh ÷ trung bình",
              cap: "Một server xử lý",
            },
          },
        },
        {
          title: "Bước 4: kiểm tra",
          text: "Soát lại kết quả. 12 server cho 10 triệu người dùng nghe có hợp lý không? Có. Nếu bạn ra 12.000 server, có lẽ bạn đã trượt một hệ số 1.000 ở đâu đó.\n\nSo với các hệ thống đã biết và các quy tắc kinh nghiệm, và nói rõ kết quả nhạy nhất với giả định nào.",
          key: "Làm tròn, trình bày cách tính, nói rõ giả định, kiểm tra lại. Quy trình quan trọng hơn từng chữ số.",
          notes: [
            {
              title: "Quy tắc kinh nghiệm",
              text: "đọc : ghi thường 10:1 đến 100:1\nđỉnh ≈ 2–3× trung bình (app giật nhiều hơn)\n80% traffic rơi vào 20% dữ liệu\nmột máy: ~1K-10K req/s đơn giản",
            },
          ],
        },
      ],
      metrics: {
        avg: "QPS trung bình",
        peak: "QPS đỉnh",
        servers: "Số server cần",
      },
    },
    "napkin-storage": {
      title: "Ước lượng dung lượng và băng thông",
      summary: "Hệ thống cần bao nhiêu disk và network mỗi ngày, mỗi năm, và sau khi nhân bản.",
      learn: ["Ước lượng dung lượng văn bản và media", "Hệ số lưu giữ và nhân bản", "Băng thông ingress và egress", "Vì sao media chiếm gần hết"],
      steps: [
        {
          title: "Văn bản thì nhỏ",
          text: "Bắt đầu từ hình dạng một bản ghi và cộng các trường lại. Một bài đăng ngắn cùng ID và thời gian khoảng **nửa kilobyte**.\n\n20 triệu bài mỗi ngày chỉ là **10 GB mỗi ngày**. Văn bản hiếm khi là thứ đẩy chi phí lưu trữ lên.",
          notes: [
            {
              title: "Một bài đăng",
              text: "id 8B + user 8B + time 8B + text ~300B\n≈ 0,5 KB kể cả phần phụ\n10M người × 2 bài = 20M bài/ngày\n20M × 0,5 KB = 10 GB/ngày",
            },
          ],
        },
        {
          title: "Media thì khổng lồ",
          text: "Nếu cứ năm bài có một bài kèm ảnh 2 MB, đó là **8 TB mỗi ngày**: gấp 800 lần toàn bộ văn bản.\n\nĐây là lý do ảnh và video được đưa vào **object storage** giá rẻ, còn database chỉ giữ metadata và một URL.",
          key: "Tìm số hạng lớn nhất và ước lượng nó thật cẩn thận. Số hạng nhỏ có thể làm tròn bỏ đi.",
          notes: [
            {
              title: "Ảnh",
              text: "20% bài có ảnh 2 MB\n20M × 0,2 × 2 MB = 8 TB/ngày\ngấp 800 lần văn bản!",
            },
          ],
        },
        {
          title: "Thời gian lưu và nhân bản",
          text: "Nhân với thời gian giữ dữ liệu (**retention**) và số bản sao (**replication**, thường là 3 để bền vững).\n\n8 TB mỗi ngày nghe khiêm tốn, nhưng sau năm năm với ba bản sao thành **45 petabyte** dung lượng thô.",
          notes: [
            {
              title: "Theo thời gian",
              text: "8 TB/ngày × 365 = ~3 PB mỗi năm\ngiữ 5 năm         = 15 PB\n× 3 bản sao       = 45 PB thô",
            },
          ],
        },
        {
          title: "Băng thông: vào và ra",
          text: "**Ingress** (upload) là lượng dữ liệu mỗi ngày trải đều trong ngày. **Egress** (download) thường lớn hơn nhiều, vì mỗi nội dung được xem nhiều lần.\n\nEgress thường là khoản lớn nhất trên hóa đơn cloud. Đó là lý do lớn để phục vụ media qua CDN.",
          notes: [
            {
              title: "Băng thông",
              text: "ingress: 8 TB / 86.400 s ≈ 93 MB/s\negress: mỗi ảnh được xem ~30 lần\n        ≈ 2,8 GB/s ≈ 22 Gbps",
            },
          ],
        },
        {
          title: "Lab: máy tính dung lượng",
          text: "Thử một ứng dụng nhắn tin (không media, nhiều bài nhỏ) rồi một ứng dụng video (10% media cỡ 50 MB). Xem con số nào bùng nổ.\n\nCác bài tập trong sách dùng đúng dạng này: URL shortener, ứng dụng nhắn tin, dịch vụ upload video.",
          lab: {
            title: "Ước lượng dung lượng",
            controls: {
              dau: "Người dùng hoạt động mỗi ngày",
              posts: "Bài mỗi người mỗi ngày",
              media: "Tỉ lệ bài có media",
              size: "Kích thước media trung bình",
              years: "Giữ dữ liệu trong",
              rep: "Số bản sao (replication)",
              views: "Lượt xem mỗi nội dung",
            },
          },
        },
      ],
      metrics: {
        day: "Dữ liệu mới / ngày",
        total: "Tổng lưu trữ",
        in: "Băng thông upload",
        out: "Băng thông download",
      },
    },
    "availability-math": {
      title: "Availability: các \"số 9\"",
      summary: "99,9% thực sự cho phép bao nhiêu, vì sao chuỗi dịch vụ kém tin cậy hơn, và dự phòng giải quyết ra sao.",
      learn: ["Đổi số 9 thành thời gian ngừng", "Thành phần nối tiếp thì nhân với nhau", "Thành phần dự phòng song song", "Error budget"],
      steps: [
        {
          title: "Đếm số 9",
          text: "**Availability** là tỉ lệ thời gian hệ thống hoạt động. Người ta mô tả nó bằng \"số 9\". Mỗi số 9 thêm vào cắt thời gian ngừng cho phép đi 10 lần, và thường tốn kém hơn nhiều để đạt được.\n\n99,9% nghe hoàn hảo nhưng cho phép gần **9 giờ** sự cố mỗi năm.",
          notes: [
            {
              title: "Availability → thời gian ngừng mỗi năm",
              text: "99%       \"hai số 9\"     3,65 ngày\n99,9%     \"ba số 9\"      8,8 giờ\n99,99%    \"bốn số 9\"     53 phút\n99,999%   \"năm số 9\"     5,3 phút",
            },
          ],
        },
        {
          title: "Nối tiếp: mắt xích nào cũng phải chạy",
          text: "Khi một request cần **mọi** thành phần, các availability **nhân với nhau**. Ba phần mỗi cái cỡ 99,9% gộp lại thành một con số tệ hơn bất kỳ cái nào.\n\nMột chuỗi gọi microservice sâu 10 service, mỗi cái 99,9%, chỉ còn **99%** availability.",
          key: "Nối tiếp làm mọi thứ tệ đi: A_tổng = A1 × A2 × A3 …",
          notes: [
            {
              text: "0.9999 × 0.999 × 0.9995 = 0.9984 → 99,84%",
            },
          ],
        },
        {
          title: "Song song: chỉ cần một bản dự phòng",
          text: "Khi **bất kỳ một** trong nhiều bản sao là đủ, hệ thống chỉ hỏng nếu tất cả cùng hỏng một lúc. Các xác suất không khả dụng nhân với nhau nên trở nên rất nhỏ.\n\nBa app server mỗi cái 99,9% cho tầng app khoảng chín số 9 (nếu chúng hỏng độc lập với nhau).",
          key: "Song song làm mọi thứ tốt lên: A = 1 − (1 − A)ⁿ",
          notes: [
            {
              text: "P(cả 3 app cùng sập) = 0.001³ = 10⁻⁹\n→ tầng app ≈ 99,9999999%",
            },
          ],
        },
        {
          title: "Lab: xây cho bốn số 9",
          text: "Bắt đầu với một app server và một database. Thêm app server, rồi thêm database standby. Bạn có đạt **99,99%** không?\n\nGiờ thêm các service được gọi nối tiếp. Xem một chuỗi gọi dài ngốn hết độ tin cậy bạn vừa mua nhanh thế nào.",
          lab: {
            title: "Máy tính availability",
            controls: {
              apps: "App server (song song)",
              app: "Mỗi app server",
              dbs: "Database có standby (failover)",
              chain: "Thêm service gọi nối tiếp",
            },
          },
        },
        {
          title: "Error budget",
          text: "Thời gian ngừng cho phép là một **ngân sách** bạn được tiêu. Các nhóm dùng nó để cân bằng tốc độ và an toàn: còn ngân sách thì cứ ra tính năng; hết ngân sách thì tập trung vào độ tin cậy.\n\nViệc này biến câu hỏi \"nên tin cậy đến mức nào?\" thành một con số ai cũng thấy.",
          key: "100% là mục tiêu sai. Chọn một con số người dùng thực sự cảm nhận được, phần còn lại dành cho việc tiến nhanh.",
          notes: [
            {
              title: "Error budget cho 99,9% mỗi tháng",
              text: "30 ngày × 24 h × 60 phút = 43.200 phút\nngân sách = 0,1% = 43 phút lỗi\n\nđã tốn 30 phút cho một sự cố?\n→ tháng này chậm lại các bản phát hành rủi ro",
            },
          ],
        },
      ],
      metrics: {
        avail: "Availability của hệ thống",
        down: "Thời gian ngừng cho phép",
      },
    },
  },
  quiz: [
    {
      q: "100 triệu request mỗi ngày là khoảng bao nhiêu request mỗi giây?",
      o: ["Khoảng 100", "Khoảng 1.000", "Khoảng 10.000", "Khoảng 100.000"],
      e: "100M ÷ ~100.000 giây mỗi ngày ≈ 1.000 req/s (chính xác là 1.157).",
    },
    {
      q: "Thao tác nào chậm nhất?",
      o: ["Đọc 1 MB từ RAM", "Một lần đọc ngẫu nhiên SSD", "Một round trip trong cùng datacenter", "Một round trip từ châu Á sang Mỹ"],
      e: "Một round trip xuyên đại dương khoảng 150 ms, bị giới hạn bởi tốc độ ánh sáng. Các thao tác còn lại ở mức micro-giây đến dưới mili-giây.",
    },
    {
      q: "Một ứng dụng ảnh lưu 8 TB ảnh mới mỗi ngày, giữ 5 năm, với 3 bản sao. Dung lượng thô khoảng…",
      o: ["120 TB", "4,5 PB", "45 PB", "450 PB"],
      e: "8 TB × 365 × 5 ≈ 14,6 PB, × 3 bản sao ≈ 44 PB.",
    },
    {
      q: "Ba service mỗi cái availability 99,9% được gọi nối tiếp nhau. Cả chuỗi khoảng…",
      o: ["99,97%", "99,9%", "99,7%", "97%"],
      e: "Nối tiếp thì nhân: 0,999³ ≈ 0,997 = 99,7%.",
    },
    {
      q: "Vì sao phải cộng dư địa (nhắm tải ~70%) khi tính số server?",
      o: ["Server rẻ hơn ở mức 70%", "Latency bùng nổ gần mức sử dụng 100%, và bạn cần năng lực dự phòng khi một server hỏng", "Nhà cung cấp cloud bắt buộc", "Để cache hoạt động"],
      e: "Hàng đợi tăng vọt khi gần đầy tải, và bạn phải chịu được việc mất một máy hoặc một zone ngay lúc đỉnh.",
    },
  ],
};
