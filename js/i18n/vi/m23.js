// Vietnamese text for m23. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Thêm case study",
  blurb: "Thêm sáu thiết kế kinh điển: rate limiter, thông báo, autocomplete, web crawler, key-value store và thanh toán.",
  lessons: {
    "design-rate-limiter": {
      title: "Thiết kế rate limiter",
      summary: "Một bộ giới hạn dùng chung cho API công khai: thuật toán nào, bộ đếm đặt ở đâu, và chuyện gì xảy ra khi Redis sập.",
      learn: ["Limiter đặt ở đâu", "Fixed window, sliding window và token bucket", "Đếm trên 50 node gateway", "429, Retry-After và fail open"],
      steps: [
        {
          title: "Yêu cầu",
          text: "Rate limiter bảo vệ dịch vụ dùng chung khỏi lũ request, client lạm dụng và script mất kiểm soát, đồng thời áp đúng hạn mức mà mỗi khách hàng đã trả tiền.\n\nPhần khó không phải ý tưởng mà là chi tiết: **thuật toán nào**, **bộ đếm nằm ở đâu** khi có hàng chục gateway, và **làm gì khi chính limiter hỏng**.",
          notes: [
            {
              title: "Chức năng",
              text: "- giới hạn theo API key, người dùng hoặc IP\n- giới hạn khác nhau theo gói và endpoint\n- từ chối bằng 429 + Retry-After\n- báo hạn mức còn lại trong header",
            },
            {
              title: "Phi chức năng",
              text: "- 1M request/s trên 50 gateway\n- thêm < 1 ms cho mỗi request\n- limiter hỏng không được kéo\n  sập API\n- chính xác trong vài phần trăm",
            },
          ],
        },
        {
          title: "Đặt ở đâu",
          text: "Giới hạn phía client rất dễ vượt qua, nên kiểm tra thật chạy ở server. Chỗ thường gặp là **middleware trong API gateway**: request nào cũng đi qua nó, và request bị từ chối không bao giờ chạm tới backend.\n\nRequest bị từ chối nhận **429 Too Many Requests** kèm header `Retry-After` và `X-RateLimit-Remaining`, để client tử tế chậm lại thay vì dội tiếp.",
          key: "Từ chối càng sớm càng tốt: một request bị chặn ở gateway gần như không tốn gì.",
        },
        {
          title: "Lab: chọn thuật toán",
          text: "Thuật toán nào cũng trả lời cùng một câu hỏi, \"key này đã dùng hết hạn mức chưa?\", với đánh đổi khác nhau giữa **độ chính xác**, **memory** và **hành vi khi bùng nổ**.\n\nĐổi thuật toán và xem mức bùng nổ tệ nhất cùng memory cho hàng triệu key.",
          key: "Fixed window gấp đôi ở biên cửa sổ, log tốn memory, còn sliding counter hoặc token bucket thường là điểm cân bằng tốt.",
          lab: {
            title: "Thuật toán",
            controls: {
              alg: [
                "Thuật toán",
                {
                  fixed: "Bộ đếm fixed window",
                  log: "Sliding window log",
                  slide: "Bộ đếm sliding window",
                  bucket: "Token bucket (burst = giới hạn / 4)",
                },
              ],
              limit: "Giới hạn mỗi phút",
              keys: "Số API key đang hoạt động",
            },
          },
        },
        {
          title: "Lab: đếm trên nhiều gateway",
          text: "Với 50 gateway, request của một client rơi vào nhiều node. Đếm **cục bộ** thì nhanh nhưng để client nhân hạn mức lên. Một **Redis trung tâm** thì chính xác nhưng thêm một chặng mạng cho mọi request.\n\nThỏa hiệp phổ biến: đếm cục bộ và **đồng bộ** về kho dùng chung mỗi vài giây, chấp nhận một mức vượt nhỏ, có giới hạn.",
          lab: {
            title: "Bộ đếm nằm ở đâu",
            controls: {
              mode: [
                "Bộ đếm",
                {
                  local: "Memory cục bộ trên mỗi gateway",
                  central: "Redis trung tâm ở mọi request",
                  hybrid: "Cục bộ + đồng bộ về Redis",
                },
              ],
              n: "Số node gateway",
              sync: "Chu kỳ đồng bộ (kiểu lai)",
            },
          },
        },
        {
          title: "Sự cố và luật",
          text: "Limiter không bao giờ được là lý do API sập. Nếu không liên lạc được Redis, hầu hết hệ thống **fail open**: cho traffic đi qua, quay về bộ đếm cục bộ, và gọi người trực. Endpoint đăng nhập và thanh toán có thể **fail closed** vì bị dò mật khẩu còn tốn kém hơn một lần ngừng ngắn.\n\nLuật (giới hạn theo gói, theo endpoint) nằm trong kho cấu hình và được **cache trong từng gateway**, nên việc tra luật không bao giờ thêm latency.",
          key: "Quyết định trước chuyện gì xảy ra khi limiter hỏng. Thường là: fail open, cảnh báo, và lùi về giới hạn cục bộ.",
          notes: [
            {
              text: "Redis sập → fail OPEN với hầu hết API\n(vẫn phục vụ, cảnh báo thật to)\nfail CLOSED chỉ khi bị lạm dụng tệ hơn\nsự cố ngừng (đăng nhập, thanh toán)",
            },
          ],
        },
      ],
      metrics: {
        burst: "Bùng nổ tệ nhất trong 60 s",
        mem: "Memory bộ đếm",
        lat: "Latency tăng thêm",
      },
    },
    "design-notification-system": {
      title: "Thiết kế hệ thống thông báo",
      summary: "Push, email và SMS cho hàng triệu người dùng: queue cho từng kênh, retry không gây spam, và tôn trọng lựa chọn từ chối.",
      learn: ["Một API, nhiều kênh", "Mỗi kênh một queue", "Retry, backoff và gửi trùng", "Tùy chọn, độ ưu tiên và giờ yên tĩnh"],
      steps: [
        {
          title: "Yêu cầu",
          text: "Nhiều nhóm sản phẩm muốn \"gửi cho người dùng cái gì đó\". Hệ thống thông báo cho họ **một API** và lo hết kênh gửi, mẫu nội dung, tùy chọn người dùng, retry và những tật xấu của nhà cung cấp.\n\nNhà cung cấp bên thứ ba (push của Apple/Google, email và SMS gateway) chậm, bị giới hạn tốc độ và thỉnh thoảng sập. Thiết kế chủ yếu là để hấp thụ chuyện đó.",
          notes: [
            {
              title: "Đề bài",
              text: "- push, email và SMS\n- 10M thông báo mỗi ngày, có lúc gấp 10\n- mã OTP trong vài giây,\n  marketing thì chờ được\n- không bao giờ gửi trùng, không bỏ qua\n  lựa chọn từ chối nhận",
            },
            {
              title: "Con số",
              text: "10M / 86.400 s ≈ 115 /s trung bình\nđỉnh ≈ 1.200 /s\nSMS tốn tiền cho từng tin\nnhà cung cấp bóp băng thông và lỗi",
            },
          ],
        },
        {
          title: "Thiết kế tổng thể",
          text: "API kiểm tra request, xem **tùy chọn** của người dùng (đã từ chối nhận? đang giờ yên tĩnh?), dựng nội dung từ mẫu rồi thả một message vào **queue của kênh đó**. Worker kéo từ queue và gọi nhà cung cấp.\n\nQueue riêng nghĩa là một SMS gateway chậm không giữ chân push notification, và mỗi kênh mở rộng worker độc lập.",
          key: "Queue nằm giữa \"quyết định gửi thông báo\" và \"nói chuyện với nhà cung cấp\" biến sự chậm chạp của nhà cung cấp thành tồn đọng, không phải sự cố.",
        },
        {
          title: "Lab: retry mà không spam",
          text: "Nhà cung cấp có lỗi. Retry sửa được phần lớn lỗi, nhưng retry **thế nào** mới quan trọng: retry ngay lập tức dội thêm vào nhà cung cấp đang chật vật, và retry một request đã timeout *sau khi* nó thành công sẽ gửi cho người dùng cùng một tin hai lần.\n\nĐẩy tỉ lệ lỗi lên và so các chính sách retry, rồi bật idempotency key.",
          key: "Retry với exponential backoff và jitter, và gắn một idempotency key để một lần retry không bao giờ thành tin nhắn thứ hai.",
          lab: {
            title: "Nhà cung cấp email gặp sự cố",
            controls: {
              fail: "Tỉ lệ lỗi của nhà cung cấp",
              retry: [
                "Chính sách retry",
                {
                  none: "Không retry",
                  fast: "3 lần retry ngay lập tức",
                  backoff: "5 lần retry, exponential backoff + jitter",
                },
              ],
              dedupe: "Idempotency key cho mỗi thông báo",
            },
          },
        },
        {
          title: "Ưu tiên và tôn trọng",
          text: "**Ưu tiên**: mã đăng nhập phải tới trong vài giây kể cả khi một đợt marketing hàng triệu tin đang xếp hàng. Cho tin khẩn queue và worker riêng.\n\n**Tôn trọng người dùng**: kiểm tra lựa chọn từ chối nhận lúc gửi, không chỉ lúc tạo job; giữ lại tin không khẩn trong giờ yên tĩnh; giới hạn số tin mỗi người nhận mỗi ngày. Giữ một **nhật ký thông báo** để bộ phận hỗ trợ trả lời được câu \"mình có gửi chưa?\".",
          notes: [
            {
              text: "giới hạn mỗi người: tối đa 3 push\nmarketing mỗi ngày\ngiờ yên tĩnh theo múi giờ người dùng\nghi log mọi lần gửi cho bộ phận hỗ trợ",
            },
          ],
        },
      ],
      metrics: {
        ok: "Đã giao",
        dup: "Gửi trùng / ngày",
        load: "Tải lên nhà cung cấp",
      },
    },
    "design-search-autocomplete": {
      title: "Thiết kế autocomplete cho ô tìm kiếm",
      summary: "Gợi ý 5 kết quả hàng đầu ngay khi người dùng gõ, dưới 100 ms, cho từng phím gõ của hàng triệu người.",
      learn: ["Vì sao phím gõ nhân traffic lên", "Cây tiền tố lưu sẵn top-k ở mỗi node", "Dựng index offline", "Cache ở edge và shard theo tiền tố"],
      steps: [
        {
          title: "Yêu cầu",
          text: "Autocomplete trông nhỏ, nhưng mỗi **phím gõ** là một request. Một truy vấn 10 ký tự gõ từng chữ là tới 10 lần tra, và người dùng nhận ra bất cứ thứ gì chậm hơn khoảng 100 ms.\n\nMẹo thiết kế là làm phần việc tốn kém (đếm và xếp hạng) **offline**, để mỗi lần tra chỉ là một lượt đọc rẻ.",
          notes: [
            {
              title: "Đề bài",
              text: "- 5 gợi ý hàng đầu cho tiền tố đã gõ\n- xếp theo độ phổ biến\n- 10M người dùng/ngày, mỗi người 10 lượt tìm\n- p99 dưới 100 ms (cảm giác tức thì)\n- xu hướng mới xuất hiện trong vài giờ",
            },
          ],
        },
        {
          title: "Lab: phím gõ nhân traffic lên",
          text: "Nhân người dùng với số lượt tìm với số phím gõ và con số lớn rất nhanh. Hai mẹo rẻ giúp giảm: **debounce** ở client (chỉ hỏi sau một khoảng dừng ngắn) và **cache** các tiền tố phổ biến trong trình duyệt và ở CDN, vì tiền tố ngắn thì ai cũng dùng chung.",
          key: "Với traffic theo phím gõ, request rẻ nhất là request client không bao giờ gửi.",
          lab: {
            title: "Traffic",
            controls: {
              dau: "Người dùng mỗi ngày",
              deb: [
                "Debounce ở client",
                {
                  d0: "Không: request ở mọi phím gõ",
                  d100: "Sau 100 ms ngừng gõ",
                  d250: "Sau 250 ms ngừng gõ",
                },
              ],
              hit: "Tỉ lệ cache hit (edge + trình duyệt)",
            },
          },
        },
        {
          title: "Index tiền tố",
          text: "Lưu truy vấn trong một **trie** (cây tiền tố): mỗi node là một tiền tố, node con thêm một ký tự. Tìm gợi ý bằng cách đi hết cây con dưới \"be\" sẽ phải quét hàng nghìn truy vấn.\n\nThay vào đó, **lưu sẵn top 5 ở mọi node** khi dựng index. Một lần tra khi đó là: đi tới node của tiền tố (mỗi ký tự một bước) và trả về danh sách của nó. Không xếp hạng lúc có request.",
          key: "Tính sẵn câu trả lời cho mọi tiền tố. Lần tra trở thành một quãng đi ngắn và một lượt đọc.",
          notes: [
            {
              title: "Node \"be\" trong trie",
              text: "con: a c d e g h l n s t…\ntop5: best buy, beyonce, bed bath,\n      best movies, bears",
            },
          ],
        },
        {
          title: "Dựng index và giữ nó tươi mới",
          text: "Các lượt tìm đã hoàn tất đi vào log. Một **aggregator** đếm truy vấn (cho ngày gần đây trọng số cao hơn), bộ dựng tạo một snapshot trie mới, và server **chuyển** sang nó một cách nguyên tử. Dựng mỗi giờ hay mỗi ngày là đủ cho hầu hết sản phẩm; một đường **streaming** nhỏ có thể thêm truy vấn đang thịnh hành trong vài phút.\n\nỞ quy mô lớn, **shard theo tiền tố**, nhưng theo traffic chứ không theo bảng chữ cái: \"s\" được tra nhiều hơn \"x\" rất nhiều, nên tiền tố nóng có shard riêng. Lọc gợi ý phản cảm hoặc không an toàn lúc dựng index, không phải lúc có request.",
        },
      ],
      metrics: {
        rps: "Request gợi ý / s (đỉnh)",
        origin: "Tới server / s",
        p99: "p99",
      },
    },
    "design-web-crawler": {
      title: "Thiết kế web crawler",
      summary: "Tải một tỉ trang mỗi tháng mà không dội vào site nào, không crawl lại cùng URL, và không sa vào bẫy vô tận.",
      learn: ["URL frontier", "Lịch sự: queue theo host và giãn cách", "Bloom filter cho câu hỏi \"đã gặp chưa?\"", "Bẫy, robots.txt và độ ưu tiên crawl lại"],
      steps: [
        {
          title: "Yêu cầu và con số",
          text: "Crawler là một vòng lặp: lấy một URL, tải về, lưu trang, trích link, thêm link mới vào danh sách. Vòng lặp thì đơn giản; làm nó **một tỉ lần mỗi tháng** mà không bất lịch sự, lãng phí hay mắc kẹt mới là bài thiết kế.",
          notes: [
            {
              title: "Đề bài",
              text: "- crawl 1 tỉ trang mỗi tháng cho tìm kiếm\n- lịch sự: không bao giờ làm quá tải một site\n- tuân thủ robots.txt\n- bỏ qua trang đã gặp\n- crawl lại trang quan trọng thường xuyên",
            },
            {
              title: "Tính nhanh",
              text: "1 tỉ / 2,6M s ≈ 400 trang/s\n× 500 KB ≈ 200 MB/s ≈ 1,6 Gbps\n× 1 tháng ≈ 500 TB thô\n(nén lại, có lẽ 100 TB)",
            },
          ],
        },
        {
          title: "Vòng lặp crawl",
          text: "**Frontier** giữ các URL đang chờ tải. **Fetcher** tải trang (có DNS cache cục bộ, vì tra DNS chậm bất ngờ). **Parser** lưu trang và trích link. Mỗi link được kiểm tra qua **bộ lọc đã gặp** để chỉ URL mới quay lại frontier.",
        },
        {
          title: "Lab: tốc độ và lịch sự",
          text: "Throughput bị chặn hai lần: bởi số lượt tải chạy cùng lúc, và bởi **sự lịch sự**, vì mỗi host chỉ được ghé mỗi vài giây. Nếu frontier toàn URL của vài site lớn, fetcher thêm vào chỉ ngồi chờ.\n\nTìm thiết lập đạt 400 trang mỗi giây, và xem giới hạn nào cắn.",
          key: "Một crawler lịch sự bị giới hạn bởi độ đa dạng host, không phải số máy. Frontier phải xen kẽ nhiều host.",
          lab: {
            title: "Throughput crawl",
            controls: {
              fetchers: "Số lượt tải đồng thời",
              lat: "Thời gian tải trung bình",
              hosts: "Số host khác nhau trong frontier",
              delay: "Giãn cách giữa hai lần ghé một host",
            },
          },
        },
        {
          title: "Lab: \"đã gặp URL này chưa?\"",
          text: "Trang nào cũng có hàng chục link, phần lớn đã biết. Kiểm tra hàng tỉ URL trong một tập chính xác cần hàng trăm gigabyte. **Bloom filter** trả lời \"có lẽ đã gặp\" hoặc \"chắc chắn mới\" với khoảng 10 bit mỗi URL, đổi lại thỉnh thoảng bỏ qua một trang thật ra là mới.\n\nThử các kích thước và tỉ lệ dương tính giả khác nhau.",
          key: "Khi chấp nhận được một tỉ lệ sai nhỏ, cấu trúc xác suất thu nhỏ memory 10–50 lần.",
          lab: {
            title: "Bloom filter",
            controls: {
              urls: "Số URL đã gặp",
              fp: [
                "Tỉ lệ dương tính giả",
                {
                  p10: "10%",
                  p1: "1%",
                  p01: "0,1%",
                },
              ],
            },
          },
        },
        {
          title: "Bẫy và độ ưu tiên",
          text: "**Robots.txt**: tải và cache nó cho từng host trước khi crawl; tuân theo luật disallow và crawl-delay. **Bẫy nhện** (lịch vô tận, session id trong URL) sinh ra URL mới vô hạn; giới hạn độ sâu, độ dài URL và số trang mỗi host. **Lọc trùng nội dung**: nhiều URL trả về cùng một trang; hash hoặc simhash nội dung và bỏ qua bản gần trùng.\n\n**Độ ưu tiên**: frontier thật ra có hai tầng: queue ưu tiên (trang quan trọng hoặc hay đổi lên trước) đổ vào queue theo host (lịch sự). Crawl lại site tin tức mỗi giờ, trang tĩnh mỗi tháng.",
          notes: [
            {
              text: "bẫy: /calendar?month=2099-01 → tháng sau\nchặn: độ sâu tối đa, độ dài URL tối đa,\nsố trang tối đa mỗi host mỗi lượt crawl",
            },
          ],
        },
      ],
      metrics: {
        pps: "Trang / s",
        month: "Trang / tháng",
        mem: "Memory bộ lọc \"đã gặp\"",
      },
    },
    "design-key-value-store": {
      title: "Thiết kế key-value store phân tán",
      summary: "Kho kiểu Dynamo: consistent hashing, bản sao, quorum điều chỉnh được, và tự sửa chữa sau sự cố.",
      learn: ["Chia phân vùng bằng consistent hashing", "Nhân bản lên N node", "Quorum: R + W > N", "Hinted handoff, read repair và Merkle tree"],
      steps: [
        {
          title: "Yêu cầu",
          text: "Đây là thiết kế đằng sau Dynamo của Amazon, Cassandra và Riak. Không máy nào một mình chứa nổi dữ liệu hay tự sống sót, nên dữ liệu được **chia phân vùng** ra các node và **nhân bản** sang vài node.\n\nLựa chọn thú vị là cần bao nhiêu replica trả lời thì một lượt đọc hay ghi mới được tính là xong.",
          notes: [
            {
              title: "Đề bài",
              text: "- put(key, value), get(key)\n- 100 TB, tiếp tục tăng\n- luôn ghi được, kể cả khi có sự cố\n- p99 dưới 10 ms\n- mức nhất quán chỉnh được theo nhu cầu",
            },
          ],
        },
        {
          title: "Phân vùng và nhân bản",
          text: "Key được đặt lên một **vòng hash** có virtual node (xem bài Consistent Hashing), nên thêm một node chỉ dời một lát key nhỏ. Mỗi key được lưu trên **N node kế tiếp** theo chiều kim đồng hồ từ vị trí của nó, thường N = 3.\n\nNode nào cũng có thể làm **coordinator** cho một request: nó hash key, tìm N replica và nói chuyện song song với chúng.",
        },
        {
          title: "Lab: quorum",
          text: "Với **N** replica, lượt ghi chờ **W** xác nhận và lượt đọc chờ **R** câu trả lời. Nếu **R + W > N**, tập đọc và tập ghi luôn giao nhau, nên lượt đọc thấy lượt ghi mới nhất. Quorum nhỏ hơn thì nhanh hơn và chịu được nhiều sự cố hơn, nhưng có thể đọc phải dữ liệu cũ.\n\nThử N=3, W=2, R=2, rồi tắt vài node. Sau đó thử W=1, R=1.",
          key: "R + W > N cho lượt đọc nhất quán mạnh. Quorum thấp hơn mua latency và availability bằng dữ liệu có thể cũ.",
          lab: {
            title: "Thiết lập nhân bản",
            controls: {
              n: "Số replica (N)",
              w: "Quorum ghi (W)",
              r: "Quorum đọc (R)",
              down: "Số node replica bị sập",
            },
          },
        },
        {
          title: "Tự lành sau sự cố",
          text: "**Hinted handoff**: nếu một replica sập, node khác nhận lượt ghi kèm ghi chú (\"cái này thuộc về B\") và chuyển lại khi B quay về. **Read repair**: khi một lượt đọc thấy các replica không khớp, coordinator ghi giá trị mới nhất đè lên các bản cũ. **Anti-entropy**: các replica so sánh **Merkle tree** (hash của các dải key) và chỉ đồng bộ những dải khác nhau.\n\nLượt ghi đồng thời lên cùng một key được giải quyết bằng timestamp **last-write-wins** (đơn giản, có thể mất dữ liệu) hoặc **vector clock** (phát hiện xung đột, để app tự gộp). Thông tin thành viên lan truyền bằng **gossip**, và mỗi node lưu dữ liệu trong **LSM tree** để ghi nhanh.",
          key: "Một kho luôn ghi được chấp nhận bất đồng tạm thời và trả lại bằng việc sửa chữa chạy nền.",
        },
      ],
      metrics: {
        w: "Lượt ghi",
        r: "Lượt đọc",
        cons: "Nhất quán",
        lat: "p99",
      },
    },
    "design-payment-system": {
      title: "Thiết kế hệ thống thanh toán",
      summary: "Trừ tiền thẻ đúng một lần, giữ sổ cái luôn cân, và đối soát với thế giới bên ngoài.",
      learn: ["Vì sao ở đây đúng quan trọng hơn nhanh", "Idempotency key chấm dứt trừ tiền hai lần", "Sổ cái ghi kép", "Webhook, trạng thái và đối soát"],
      steps: [
        {
          title: "Yêu cầu",
          text: "Thanh toán có lượng traffic nhỏ nhưng cái giá của sai sót rất cao. Thanh toán chậm thì khó chịu; trừ tiền hai lần hay mất một khoản thanh toán là một ticket hỗ trợ, một lần hoàn tiền và mất lòng tin.\n\nTa không lưu số thẻ: một **cổng xử lý thanh toán** (PSP) thu thông tin thẻ và nói chuyện với các mạng thẻ. Việc của ta là điều phối, trạng thái và hạch toán tiền.",
          notes: [
            {
              title: "Đề bài",
              text: "- nhận thanh toán thẻ lúc checkout\n- 1M thanh toán mỗi ngày, có lúc gấp 50\n- không bao giờ trừ hai lần, không làm mất khoản nào\n- nhật ký kiểm toán đầy đủ\n- dữ liệu thẻ do bên xử lý giữ",
            },
            {
              title: "Ưu tiên",
              text: "đúng đắn       > latency\nkiểm toán được > đơn giản\n12 thanh toán/s thì dễ;\nlàm đúng từng khoản mới khó",
            },
          ],
        },
        {
          title: "Đường suôn sẻ",
          text: "Checkout tạo một bản ghi **payment** ở trạng thái `created`, yêu cầu bên xử lý trừ tiền, chuyển sang `succeeded` hoặc `failed`, và ghi dòng tiền vào **sổ cái**. Bên xử lý còn gửi một **webhook** khi kết quả là cuối cùng, vì thanh toán thẻ có thể được quyết toán sau.\n\nĐơn giản, cho tới khi mạng timeout giữa chừng.",
        },
        {
          title: "Lab: timeout và retry",
          text: "Một lần timeout không cho bạn biết gì: khoản trừ tiền có thể đã xảy ra hoặc chưa. Không retry thì thanh toán lơ lửng; retry mù quáng thì có thể trừ hai lần.\n\nTăng tỉ lệ timeout và thêm retry, rồi bật idempotency key.",
          key: "Mọi lời gọi làm di chuyển tiền đều mang theo idempotency key, nên retry an toàn ngay từ thiết kế.",
          lab: {
            title: "Retry",
            controls: {
              to: "Tỉ lệ lời gọi bị timeout",
              retries: "Số lần tự động retry",
              idem: "Gửi idempotency key",
            },
          },
        },
        {
          title: "Sổ cái và đối soát",
          text: "**Sổ cái** chỉ ghi nối và theo kiểu **ghi kép**: mỗi dòng tiền ghi nợ một tài khoản và ghi có một tài khoản khác, nên tổng luôn bằng không và sai sót lộ ra thành chênh lệch. Không bao giờ sửa hay xóa bút toán; điều chỉnh bằng bút toán mới.\n\n**Webhook** có thể tới hai lần hoặc sai thứ tự, nên handler phải idempotent và điều khiển một **máy trạng thái** chặt chẽ. Mỗi ngày, **đối soát** so sổ cái với file quyết toán của bên xử lý và đánh dấu mọi chỗ không khớp cho người kiểm tra.",
          key: "Giả định mọi lời gọi ra bên ngoài có thể lặp lại, đảo thứ tự hoặc biến mất. Idempotency, sổ cái bất biến và đối soát hằng ngày bắt được cả ba.",
          notes: [
            {
              title: "Ghi kép",
              text: "nợ  customer_receivable  $40\ncó  merchant_payable     $40\nmỗi bút toán cân bằng về không",
            },
          ],
        },
      ],
      metrics: {
        dup: "Trừ tiền hai lần / ngày",
        unk: "Thanh toán không rõ trạng thái",
        risk: "Tiền có rủi ro / ngày",
      },
    },
  },
  quiz: [
    {
      q: "Vì sao rate limiter fixed window để một số client vượt giới hạn?",
      o: ["Redis chậm", "Client có thể dùng hết hạn mức ở cuối một cửa sổ và lại dùng hết ở đầu cửa sổ kế tiếp", "Client có thể đổi API key", "Cửa sổ quá dài"],
      e: "Hai cửa sổ liền nhau cho phép tới gấp 2 giới hạn trong khoảng ngắn. Sliding window và token bucket khắc phục điều này.",
    },
    {
      q: "Redis dùng chung sau rate limiter bị sập. Hầu hết API công khai làm gì?",
      o: ["Từ chối mọi traffic bằng 429", "Fail open: vẫn phục vụ, lùi về giới hạn cục bộ và cảnh báo", "Khởi động lại mọi gateway", "Chuyển sang giới hạn phía client"],
      e: "Limiter không nên gây ra sự cố. Endpoint nhạy cảm như đăng nhập có thể fail closed thay vào đó.",
    },
    {
      q: "Một worker thông báo bị timeout khi gọi nhà cung cấp email và retry. Làm sao tránh gửi email hai lần?",
      o: ["Không bao giờ retry", "Gắn idempotency key cho mỗi thông báo và bỏ qua các id đã gửi", "Dùng queue lớn hơn", "Gửi bằng SMS thay thế"],
      e: "Timeout là mơ hồ; idempotency biến lần retry thành không làm gì khi lần đầu đã thành công.",
    },
    {
      q: "Autocomplete trả lời một lần tra tiền tố trong vài mili-giây bằng cách nào?",
      o: ["Quét mọi truy vấn bắt đầu bằng tiền tố đó", "Mỗi node trie lưu sẵn top-k gợi ý đã tính trước", "Hỏi một mô hình machine learning ở mỗi phím gõ", "Truy vấn database log"],
      e: "Việc xếp hạng làm offline khi dựng index; lần tra chỉ đi tới node và đọc danh sách của nó.",
    },
    {
      q: "Crawler có 5.000 fetcher nhưng crawl chậm, và frontier chỉ chứa URL từ vài site. Vì sao?",
      o: ["DNS sập", "Sự lịch sự giới hạn tần suất ghé mỗi host, nên độ đa dạng host là nút thắt", "Bloom filter quá nhỏ", "Trang quá lớn"],
      e: "Throughput bị chặn bởi số host ÷ giãn cách mỗi host. Cách sửa là thêm host vào frontier, không phải thêm fetcher.",
    },
    {
      q: "Với N = 3 replica, thiết lập nào đảm bảo lượt đọc thấy lượt ghi đã xác nhận mới nhất?",
      o: ["W = 1, R = 1", "W = 2, R = 2", "W = 1, R = 2", "W = 3, R = 0"],
      e: "R + W > N nghĩa là mọi quorum đọc đều giao với mọi quorum ghi: 2 + 2 > 3.",
    },
    {
      q: "Một request trừ tiền tới bên xử lý thanh toán bị timeout. Bước tiếp theo an toàn là gì?",
      o: ["Đánh dấu thất bại và bảo khách trả lại", "Retry với cùng idempotency key, hoặc hỏi bên xử lý về kết quả", "Retry với request id mới", "Hoàn tiền ngay"],
      e: "Khoản trừ tiền có thể đã thành công. Cùng key giúp lần retry trả về kết quả ban đầu thay vì trừ thêm lần nữa.",
    },
  ],
};
