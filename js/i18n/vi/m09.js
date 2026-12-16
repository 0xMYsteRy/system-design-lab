// Vietnamese text for m09. Keys match the English module; missing keys fall back to English.
export default {
  title: "Lưu trữ (Storage)",
  blurb: "Block, file và object storage, lab RAID hỏng ổ, và pipeline upload media.",
  lessons: {
    "storage-types": {
      title: "Block, file và object storage",
      summary: "Ba cách lưu byte, và vì sao gần như mọi file người dùng tải lên đều nằm ở object storage.",
      learn: ["Block storage (ổ đĩa/volume)", "File storage (file system dùng chung)", "Object storage (bucket kiểu S3)", "File system phân tán"],
    },
    "raid": {
      title: "Các cấp độ RAID",
      summary: "Ghép nhiều ổ để nhanh hơn, an toàn hơn, hoặc cả hai. Tự làm hỏng ổ và xem cấp nào sống sót.",
      learn: ["Striping, mirroring và parity", "RAID 0, 1, 5, 6, 10", "Dung lượng và khả năng chịu lỗi", "Thời gian rebuild, hot spare, và vì sao RAID không phải backup"],
    },
    "media-uploads": {
      title: "Upload và phục vụ media",
      summary: "Presigned URL, xử lý nền và CDN: pipeline chuẩn cho ảnh và video của người dùng.",
      learn: ["Vì sao không upload qua app server", "Presigned URL", "Xử lý bất đồng bộ (thumbnail, transcode)", "Phục vụ qua CDN"],
    },
  },
};
