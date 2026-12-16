// Vietnamese text for the cheatsheet, in the same order as js/cheatsheet.js.
export default [
  {
    title: 'Các con số latency',
    head: ['Thao tác', 'Thời gian', 'Ghi chú'],
    rows: [
      ['Đọc L1 cache', '1 ns', ''], ['Đọc RAM', '100 ns', 'gấp 100 lần L1'], ['Đọc 1 MB từ memory', '~10 µs', ''],
      ['Đọc ngẫu nhiên SSD', '100 µs', ''], ['Round trip trong cùng datacenter', '0,5 ms', ''], ['Đọc 1 MB từ SSD', '~1 ms', ''],
      ['Seek ổ HDD', '10 ms', 'tránh I/O ngẫu nhiên trên HDD'], ['Round trip châu Á ↔ Mỹ', '~150–230 ms', 'tốc độ ánh sáng'],
    ],
  },
  {
    title: 'Kích thước và thời gian',
    head: ['Đại lượng', 'Giá trị'],
    rows: [
      ['2^10 / 2^20 / 2^30 / 2^40', '≈ nghìn / triệu / tỉ / nghìn tỉ (KB, MB, GB, TB)'],
      ['Số giây mỗi ngày', '86.400 ≈ 10^5'], ['Số giây mỗi tháng', '≈ 2,5 triệu'], ['Số giây mỗi năm', '≈ 30 triệu'],
      ['1 triệu request/ngày', '≈ 12 req/s'], ['100 triệu request/ngày', '≈ 1.200 req/s'],
      ['UUID', '16 B'], ['Bài đăng văn bản ngắn', '~0,5 KB kèm metadata'], ['Ảnh', '~2 MB'], ['1 phút video HD', '~50 MB'],
    ],
  },
  {
    title: 'Availability',
    head: ['Availability', 'Ngừng / năm', 'Ngừng / tháng'],
    rows: [['99%', '3,65 ngày', '7,3 giờ'], ['99,9%', '8,8 giờ', '43 phút'], ['99,95%', '4,4 giờ', '22 phút'], ['99,99%', '53 phút', '4,3 phút'], ['99,999%', '5,3 phút', '26 giây']],
    note: 'Nối tiếp: nhân các availability. Song song: 1 − (1 − A)^n.',
  },
  {
    title: 'Quy trình ước lượng',
    list: ['**Làm rõ**: số người dùng, số thao tác mỗi người, tỉ lệ đọc/ghi, hệ số đỉnh', '**Giả định**: số tròn, nói to ra', '**Tính toán**: QPS → số server (ở mức tải ~70%), dung lượng mỗi ngày × thời gian lưu × số bản sao, băng thông vào và ra', '**Kiểm tra**: so với các hệ thống đã biết; chỉ ra giả định ảnh hưởng nhất'],
  },
  {
    title: 'Chọn cái nào?',
    head: ['Lựa chọn', 'Chọn A khi…', 'Chọn B khi…'],
    rows: [
      ['SQL hay NoSQL', 'có quan hệ, transaction, truy vấn tùy ý (mặc định)', 'một kiểu truy cập ở quy mô khổng lồ, schema linh hoạt'],
      ['Scale up hay out', 'giai đoạn đầu, đơn giản, database', 'tầng stateless, quy mô lớn, cần chịu lỗi'],
      ['Load balancer L4 hay L7', 'cần tốc độ thô, giao thức không phải HTTP', 'định tuyến theo path/header, TLS termination'],
      ['Queue hay pub/sub', 'chia việc cho các worker', 'phát một sự kiện tới nhiều consumer'],
      ['Feed push hay pull', 'tài khoản thường (fan-out khi ghi)', 'người nổi tiếng (fan-out khi đọc)'],
      ['Polling, SSE hay WebSocket', 'cập nhật hiếm', 'luồng một chiều / tương tác hai chiều'],
      ['CP hay AP', 'tiền, tồn kho, lock', 'feed, giỏ hàng, lượt thích'],
      ['Batch hay stream', 'độ mới vài giờ là chấp nhận được', 'cần câu trả lời trong vài giây'],
      ['REST, gRPC hay GraphQL', 'API công khai', 'service nội bộ / frontend linh hoạt'],
    ],
  },
  {
    title: 'Các kiểu hỏng',
    head: ['Triệu chứng', 'Nguyên nhân có khả năng', 'Cách sửa'],
    rows: [
      ['DB lên 100% sau khi một key cache hết hạn', 'Cache stampede', 'Gộp request, stale-while-revalidate, TTL có jitter'],
      ['Service không hồi phục sau một trục trặc nhỏ', 'Bão retry', 'Backoff + jitter, ngân sách retry, circuit breaker'],
      ['Người dùng thấy dữ liệu cũ sau khi lưu', 'Replication lag', 'Định tuyến read-your-writes'],
      ['Một shard nóng, các shard khác rảnh', 'Shard key tệ / hot key', 'Key tốt hơn, tách hot key, cache cục bộ'],
      ['Worker sập liên tục, tồn đọng tăng', 'Message độc', 'Dead letter queue sau N lần thử'],
      ['Hai leader sau khi mạng bị chia cắt', 'Split brain', 'Quorum đa số, fencing token'],
      ['Một món bị bán hai lần', 'Lost update / race', 'Khóa dòng, ghi có điều kiện, giữ chỗ nguyên tử'],
      ['p99 rất tệ, trung bình vẫn ổn', 'Fan-out khuếch đại phần đuôi', 'Hedged request, ít chặng hơn'],
    ],
  },
  {
    title: 'Phỏng vấn thiết kế: các bước và thời gian (45 phút)',
    head: ['Bước', 'Thời gian', 'Đầu ra'],
    rows: [
      ['Yêu cầu', '5 phút', 'Chức năng + phi chức năng, ngoài phạm vi'],
      ['Ước lượng', '5 phút', 'QPS, dung lượng, băng thông'],
      ['API + mô hình dữ liệu', '5–8 phút', 'Endpoint, bảng, kiểu truy cập'],
      ['Thiết kế tổng thể', '10 phút', 'Các khối và một request đi từ đầu đến cuối'],
      ['Đào sâu', '10–15 phút', 'Nút thắt, SPOF, phần khó nhất của bài'],
      ['Tổng kết', '2–3 phút', 'Đánh đổi, bước tiếp theo, giám sát'],
    ],
  },
];
