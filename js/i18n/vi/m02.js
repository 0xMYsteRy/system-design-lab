// Vietnamese text for m02. Keys match the English module; missing keys fall back to English.
export default {
  title: "Ước lượng nhanh (back-of-the-envelope)",
  blurb: "Những con số cần nhớ, tính traffic và server, dung lượng và băng thông, và các \"số 9\" availability.",
  lessons: {
    "numbers-to-know": {
      title: "Những con số kỹ sư nào cũng nên biết",
      summary: "Vài con số về latency, kích thước và thời gian giúp mọi phép ước lượng trở nên khả thi.",
      learn: ["Bậc thang latency từ CPU cache đến xuyên đại dương", "Kích thước dữ liệu và lũy thừa của 2", "Số giây trong một ngày và một tháng", "Vì sao memory nhanh hơn disk, disk nhanh hơn network"],
    },
    "napkin-traffic": {
      title: "Tính nhanh: traffic và số server",
      summary: "Biến \"10 triệu người dùng\" thành số request mỗi giây và số server, theo bốn bước.",
      learn: ["Quy trình ước lượng 4 bước", "Từ người dùng mỗi ngày đến QPS trung bình và đỉnh", "Số server cần, có tính dư địa", "Tự kiểm tra lại kết quả"],
    },
    "napkin-storage": {
      title: "Ước lượng dung lượng và băng thông",
      summary: "Hệ thống cần bao nhiêu disk và network mỗi ngày, mỗi năm, và sau khi nhân bản.",
      learn: ["Ước lượng dung lượng văn bản và media", "Hệ số lưu giữ và nhân bản", "Băng thông ingress và egress", "Vì sao media chiếm gần hết"],
    },
    "availability-math": {
      title: "Availability: các \"số 9\"",
      summary: "99,9% thực sự cho phép bao nhiêu, vì sao chuỗi dịch vụ kém tin cậy hơn, và dự phòng giải quyết ra sao.",
      learn: ["Đổi số 9 thành thời gian ngừng", "Thành phần nối tiếp thì nhân với nhau", "Thành phần dự phòng song song", "Error budget"],
    },
  },
};
