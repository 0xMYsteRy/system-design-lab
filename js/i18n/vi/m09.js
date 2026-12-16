// Vietnamese text for m09. Keys match the English module; anything missing falls back to English.
// Generated from i18n source files; edit the source, not this file.
export default {
  title: "Lưu trữ (Storage)",
  blurb: "Block, file và object storage, lab RAID hỏng ổ, và pipeline upload media.",
  lessons: {
    "storage-types": {
      title: "Block, file và object storage",
      summary: "Ba cách lưu byte, và vì sao gần như mọi file người dùng tải lên đều nằm ở object storage.",
      learn: ["Block storage (ổ đĩa/volume)", "File storage (file system dùng chung)", "Object storage (bucket kiểu S3)", "File system phân tán"],
      steps: [
        {
          title: "Block storage",
          text: "**Block storage** trông như một ổ cứng thô gắn vào một máy. Hệ điều hành dựng file system lên trên. Nó nhanh và latency thấp, nên database chạy trên nó.\n\nThường mỗi lúc chỉ một server mount nó, và bạn trả tiền theo dung lượng đã cấp, dùng hay không cũng vậy.",
        },
        {
          title: "File storage",
          text: "**File storage** là một file system dùng chung qua mạng: thư mục và đường dẫn mà nhiều server mount cùng lúc (NFS, SMB, AWS EFS).\n\nTiện cho ứng dụng cần một file system bình thường, nhưng chậm và đắt khi quy mô cực lớn.",
        },
        {
          title: "Object storage",
          text: "**Object storage** giữ nguyên cả file (\"object\") dưới một key trong bucket, truy cập qua HTTP. Nó mở rộng gần như vô hạn, giữ nhiều bản sao ở nhiều datacenter, và rẻ tính theo gigabyte.\n\nBạn không sửa được một phần object tại chỗ, và latency cao hơn disk cục bộ. Với file người dùng tải lên, backup, log và media, đây là lựa chọn mặc định.",
          key: "Database cho dữ liệu có cấu trúc, object storage cho blob, block storage nằm dưới database.",
          notes: [
            {
              title: "Object store",
              text: "không gian phẳng: bucket + key\nPUT / GET / DELETE qua HTTP\nđộ bền 11 số 9, dung lượng ~vô hạn\nrẻ; latency ~10-100 ms",
            },
          ],
        },
        {
          title: "File system phân tán",
          text: "Các hệ thống như **HDFS** và **GFS/Colossus** của Google cắt file khổng lồ thành các chunk (ví dụ 128 MB) rải trên nhiều máy, với một metadata server theo dõi chunk nào nằm ở đâu.\n\nChúng là nền cho xử lý big data. Object store được xây trên cùng các ý tưởng: chia chunk, nhân bản và một tầng metadata.",
        },
      ],
      metrics: {
        kind: "Loại lưu trữ",
        access: "Truy cập như",
        best: "Hợp nhất cho",
      },
    },
    raid: {
      title: "Các cấp độ RAID",
      summary: "Ghép nhiều ổ để nhanh hơn, an toàn hơn, hoặc cả hai. Tự làm hỏng ổ và xem cấp nào sống sót.",
      learn: ["Striping, mirroring và parity", "RAID 0, 1, 5, 6, 10", "Dung lượng và khả năng chịu lỗi", "Thời gian rebuild, hot spare, và vì sao RAID không phải backup"],
      steps: [
        {
          title: "Vì sao ghép nhiều ổ?",
          text: "Một ổ đĩa rồi sẽ hỏng, và tốc độ của nó có hạn. **RAID** (Redundant Array of Independent Disks) ghép nhiều ổ để chúng hoạt động như một, dùng ba mẹo:\n\n- **Striping**: chia dữ liệu ra nhiều ổ để chúng làm song song (tốc độ)\n- **Mirroring**: ghi các bản sao giống hệt (an toàn)\n- **Parity**: lưu một mã kiểm tra có thể dựng lại bất kỳ một ổ bị mất (an toàn, rẻ hơn mirroring)",
        },
        {
          title: "Lab: làm hỏng vài ổ",
          text: "Chọn một cấp và làm hỏng từng ổ. **RAID 0** nhanh nhất và dùng hết dung lượng, nhưng hỏng một ổ là mất tất cả. **RAID 1** sao gương: rất an toàn, ít dung lượng. **RAID 5** sống sót một ổ hỏng nhờ parity, **RAID 6** sống sót hai ổ.\n\n**RAID 10** sao gương từng cặp rồi stripe qua các cặp: nhanh và an toàn, lựa chọn phổ biến cho database. Thử làm hỏng ổ 1 và 2 (cùng cặp) so với ổ 1 và 3.",
          key: "RAID 0: chỉ có tốc độ. RAID 1/10: an toàn nhờ bản sao. RAID 5/6: an toàn nhờ parity, rẻ hơn nhưng ghi chậm hơn và rebuild lâu.",
          lab: {
            title: "Mảng đĩa",
            controls: {
              lv: [
                "Cấp RAID",
                {
                  "0": "RAID 0",
                  "1": "RAID 1",
                  "5": "RAID 5",
                  "6": "RAID 6",
                  "10": "RAID 10",
                },
              ],
              f1: "Ổ 1 hỏng",
              f2: "Ổ 2 hỏng",
              f3: "Ổ 3 hỏng",
            },
          },
        },
        {
          title: "Rebuild, hot spare và backup",
          text: "Sau khi hỏng, mảng chạy ở trạng thái **suy giảm** và phải rebuild sang ổ thay thế. Ổ lớn mất nhiều giờ, và tải tăng thêm có thể làm ổ thứ hai hỏng theo. Một **hot spare** tự động bắt đầu rebuild.\n\nDùng ổ doanh nghiệp, theo dõi sức khỏe ổ (SMART), và tính trước thời gian rebuild. Và nhớ: RAID bảo vệ khỏi hỏng ổ, **không** bảo vệ khỏi xóa nhầm, hỏng dữ liệu hay ransomware. Bạn vẫn cần backup.",
          notes: [
            {
              text: "Rebuild một ổ 16 TB có thể mất cả ngày hoặc hơn, và làm các ổ khác căng thẳng.",
            },
          ],
        },
        {
          title: "Vượt ra ngoài RAID: replica và erasure coding",
          text: "RAID phần cứng hay phần mềm bảo vệ một máy. Hệ thống lớn thay vào đó bảo vệ dữ liệu **xuyên nhiều máy và datacenter**: lưu 3 bản sao đầy đủ, hoặc dùng **erasure coding** (như RAID 6 tổng quát hóa: chia thành 10 chunk dữ liệu + 4 chunk parity trên 14 server khác nhau).\n\nErasure coding cho độ bền cao với phần phụ khoảng 1,4 lần thay vì 3 lần, đó là cách object store giữ được giá rẻ.",
        },
      ],
      metrics: {
        lvl: "Cấp",
        cap: "Dung lượng dùng được",
        tol: "Số ổ hỏng chịu được",
        state: "Trạng thái mảng",
      },
    },
    "media-uploads": {
      title: "Upload và phục vụ media",
      summary: "Presigned URL, xử lý nền và CDN: pipeline chuẩn cho ảnh và video của người dùng.",
      learn: ["Vì sao không upload qua app server", "Presigned URL", "Xử lý bất đồng bộ (thumbnail, transcode)", "Phục vụ qua CDN"],
      steps: [
        {
          title: "Upload qua API",
          text: "Điện thoại gửi video 50 MB tới API server, rồi server chuyển tiếp nó sang object storage. App server tốn băng thông và memory để khuân byte, và upload chậm từ di động giữ kết nối hàng phút.",
        },
        {
          title: "Presigned URL",
          text: "API kiểm tra người dùng có quyền, rồi trả về một **presigned URL**: một đường link sống ngắn cho phép điện thoại PUT đúng một object vào thẳng bucket.\n\nPhần byte nặng không bao giờ chạm vào server của bạn. File lớn có thể dùng multipart upload để kết nối rớt thì tiếp tục thay vì làm lại từ đầu.",
        },
        {
          title: "Xử lý ở nền",
          text: "Khi upload xong, bucket phát một sự kiện vào **queue**. Worker nhận nó để làm thumbnail, transcode video thành nhiều độ phân giải, quét mã độc, và đánh dấu bài đăng đã sẵn sàng.\n\nNgười dùng nhận ngay phản hồi \"đang upload… đang xử lý\" thay vì chờ transcode.",
        },
        {
          title: "Phục vụ từ edge",
          text: "Lượt xem được phục vụ bởi một **CDN** đặt trước bucket, với thời gian cache dài (file không bao giờ đổi; phiên bản mới có key mới). API chỉ trả về metadata và URL.\n\nPipeline này (presign → upload trực tiếp → sự kiện → worker → CDN) là xương sống của mọi ứng dụng ảnh và video.",
          key: "Giữ byte nặng tránh xa app server: upload trực tiếp vào, CDN phục vụ ra, worker ở giữa.",
        },
      ],
      metrics: {
        app: "Băng thông app server",
        time: "Đường upload",
      },
    },
  },
  quiz: [
    {
      q: "Ảnh người dùng tải lên thường nên lưu ở đâu?",
      o: ["Trong database dưới dạng BLOB", "Trên disk cục bộ của app server", "Trong object storage, còn URL nằm trong database", "Trong cache"],
      e: "Object storage rẻ, bền và mở rộng tốt cho blob; DB giữ metadata.",
    },
    {
      q: "Cấp RAID nào sống sót khi hỏng bất kỳ hai ổ?",
      o: ["RAID 0", "RAID 5", "RAID 6", "RAID 10"],
      e: "RAID 6 giữ hai khối parity độc lập.",
    },
    {
      q: "Vì sao RAID không phải là backup?",
      o: ["Nó quá chậm", "Nó chép ngay việc xóa và hỏng dữ liệu sang mọi ổ", "Nó chỉ chạy trên SSD", "Nó cần hot spare"],
      e: "RAID bảo vệ khỏi hỏng phần cứng, không bảo vệ khỏi ghi sai, xóa nhầm hay ransomware.",
    },
    {
      q: "Presigned URL dùng để làm gì?",
      o: ["Cache HTML", "Cho client upload hoặc download đúng một object trực tiếp từ storage, trong thời gian giới hạn", "Mã hóa database", "Failover DNS"],
      e: "API cấp phép một lần; byte sau đó đi thẳng giữa client và bucket.",
    },
  ],
};
