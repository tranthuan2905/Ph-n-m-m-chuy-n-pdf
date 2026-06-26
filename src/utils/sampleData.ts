import { ConversionResult } from "../types";

export const sampleConversionResult: ConversionResult = {
  document: {
    title: "BÁO CÁO KẾT QUẢ KINH DOANH NĂM 2025 & KẾ HOẠCH 2026",
    sections: [
      {
        id: "doc-h1-1",
        type: "heading1",
        text: "I. TỔNG QUAN KẾT QUẢ HOẠT ĐỘNG KINH DOANH NĂM 2025"
      },
      {
        id: "doc-p-1",
        type: "paragraph",
        text: "Năm 2025 chứng kiến sự phục hồi vượt bậc của nền kinh tế Việt Nam sau giai đoạn tái cấu trúc toàn diện. Công ty Cổ phần Công nghệ & Dịch vụ Số phong vũ đã đạt được kết quả tài chính đáng ghi nhận nhờ chiến lược tập trung vào khách hàng và tối ưu hóa hệ thống vận hành. Doanh thu toàn công ty tăng trưởng vượt bậc, đánh dấu một cột mốc lịch sử mới kể từ ngày thành lập."
      },
      {
        id: "doc-h2-1",
        type: "heading2",
        text: "1. Các cột mốc tài chính chính đạt được trong năm"
      },
      {
        id: "doc-b-1",
        type: "bullet_list",
        listItems: [
          "Tổng doanh thu thuần đạt 45.8 tỷ VND, tăng trưởng 28.5% so với cùng kỳ năm 2024.",
          "Lợi nhuận gộp đạt 18.2 tỷ VND, duy trì biên lợi nhuận gộp ở mức ổn định 39.7%.",
          "Mở rộng mạng lưới khách hàng doanh nghiệp lên 120 đối tác lớn trên toàn quốc.",
          "Hoàn thành vòng gọi vốn Series A trị giá 2.5 triệu USD từ quỹ đầu tư mạo hiểm Ascent."
        ]
      },
      {
        id: "doc-h2-2",
        type: "heading2",
        text: "2. Chi tiết số liệu kinh doanh qua các quý"
      },
      {
        id: "doc-t-1",
        type: "table",
        tableData: [
          ["Chỉ tiêu (Tỷ VND)", "Quý 1", "Quý 2", "Quý 3", "Quý 4", "Cả năm"],
          ["Doanh thu bán hàng", "9.2", "11.5", "10.8", "14.3", "45.8"],
          ["Chi phí vận hành", "3.1", "3.6", "3.4", "4.1", "14.2"],
          ["Chi phí Marketing", "1.2", "1.8", "1.5", "2.1", "6.6"],
          ["Lợi nhuận trước thuế", "4.9", "6.1", "5.9", "8.1", "25.0"]
        ]
      },
      {
        id: "doc-h1-2",
        type: "heading1",
        text: "II. ĐỊNH HƯỚNG CHIẾN LƯỢC KẾ HOẠCH NĂM 2026"
      },
      {
        id: "doc-p-2",
        type: "paragraph",
        text: "Trong năm 2026, ban lãnh đạo công ty định hướng tiếp tục thúc đẩy chuyển đổi số sâu rộng và ứng dụng các giải pháp Trí tuệ Nhân tạo (Generative AI) vào tối ưu hóa quy trình dịch vụ khách hàng."
      },
      {
        id: "doc-n-1",
        type: "numbered_list",
        listItems: [
          "Tập trung đầu tư hạ tầng điện toán đám mây và bảo mật dữ liệu khách hàng.",
          "Phát triển module phần mềm chuyển đổi và phân tích tài liệu tự động bằng AI.",
          "Tăng tốc độ thâm nhập thị trường khu vực Đông Nam Á, mục tiêu mở rộng sang Singapore và Indonesia.",
          "Tăng tỷ lệ giữ chân khách hàng (Retention Rate) đạt tối thiểu 85%."
        ]
      }
    ]
  },
  spreadsheet: {
    sheets: [
      {
        id: "sheet-1",
        name: "Kết Quả Doanh Thu",
        rows: [
          ["BÁO CÁO CHI TIẾT TÀI CHÍNH NĂM 2025", "", "", "", "", ""],
          ["Đơn vị tính: Triệu VND", "", "", "", "", ""],
          ["STT", "Hạng mục kinh doanh", "Kế hoạch", "Thực tế đạt được", "Tỷ lệ hoàn thành", "Ghi chú"],
          ["1", "Doanh thu Phần mềm SaaS", "18,000", "22,500", "125.0%", "Vượt kế hoạch nhờ thị trường SME"],
          ["2", "Dịch vụ Tư vấn Chuyển đổi số", "12,000", "11,800", "98.3%", "Đạt mục tiêu đề ra"],
          ["3", "Dự án Tích hợp Hệ thống", "8,000", "6,500", "81.3%", "Bị hoãn 2 dự án lớn sang năm 2026"],
          ["4", "Hỗ trợ Kỹ thuật & Bảo trì", "5,000", "5,000", "100.0%", "Đạt 100% mục tiêu dịch vụ"],
          ["", "CỘNG DOANH THU", "43,000", "45,800", "106.5%", "Doanh thu năm kỷ lục"]
        ]
      },
      {
        id: "sheet-2",
        name: "Phân bổ Chi Phí",
        rows: [
          ["DANH MỤC CHI PHÍ VẬN HÀNH 2025", "", "", ""],
          ["STT", "Nhóm chi phí", "Số tiền (VND)", "Tỷ trọng (%)"],
          ["1", "Chi phí Nhân sự & Lương thưởng", "8,200,000,000", "57.7%"],
          ["2", "Hạ tầng Cloud & Công nghệ", "2,400,000,000", "16.9%"],
          ["3", "Chi phí Marketing & Bán hàng", "2,100,000,000", "14.8%"],
          ["4", "Thuê văn phòng & Hành chính", "1,100,000,000", "7.7%"],
          ["5", "Chi phí khác", "400,000,000", "2.8%"],
          ["", "TỔNG CỘNG CHI PHÍ", "14,200,000,000", "100.0%"]
        ]
      }
    ]
  },
  presentation: {
    slides: [
      {
        id: "slide-1",
        title: "BÁO CÁO KẾT QUẢ KINH DOANH & ĐỊNH HƯỚNG 2026",
        bullets: [
          "Báo cáo tổng kết hiệu quả kinh tế năm 2025",
          "Kế hoạch hành động và định hướng chiến lược 2026",
          "Người trình bày: Ban Điều Hành Công Ty",
          "Ngày thuyết trình: Tháng 1 năm 2026"
        ],
        bgColor: "#eff6ff",
        notes: "Chào mừng các thành viên Hội đồng Quản trị và các nhà đầu tư đến với buổi họp báo cáo cuối năm.",
        layout: "title_slide"
      },
      {
        id: "slide-2",
        title: "TỔNG QUAN TÀI CHÍNH NĂM 2025",
        bullets: [
          "Doanh thu thuần: 45.8 tỷ VND - Tăng trưởng vượt bậc +28.5% so với năm 2024.",
          "Lợi nhuận gộp: 18.2 tỷ VND - Biên lợi nhuận gộp tiếp tục duy trì vững chắc ở mức 39.7%.",
          "Động lực chính: Doanh thu mảng Phần mềm SaaS tăng mạnh vượt 125% kế hoạch."
        ],
        bgColor: "#f8fafc",
        notes: "Mảng kinh doanh SaaS đang là động lực cốt lõi giúp biên lợi nhuận của công ty cải thiện đáng kể so với mảng dịch vụ truyền thống.",
        layout: "content_slide"
      },
      {
        id: "slide-3",
        title: "MÔ HÌNH SO SÁNH: KẾ HOẠCH VS THỰC TẾ",
        bullets: [
          "Mảng Phần mềm: Đạt 22.5 tỷ VND so với kế hoạch 18.0 tỷ VND (Vượt 25.0%).",
          "Mảng Tư vấn: Đạt 11.8 tỷ VND so với kế hoạch 12.0 tỷ VND (Đạt 98.3%)."
        ],
        secondaryContent: [
          "Mảng Tích hợp: Đạt 6.5 tỷ VND so với kế hoạch 8.0 tỷ VND (Do chậm trễ nghiệm thu).",
          "Hỗ trợ kỹ thuật: Đạt đúng cam kết 5.0 tỷ VND (Đạt 100.0%)."
        ],
        bgColor: "#fffbeb",
        notes: "Nhìn chung tổng thể, chúng ta vẫn vượt mức kế hoạch tổng đề ra nhờ sự đột phá của mảng phần mềm SaaS.",
        layout: "two_column"
      },
      {
        id: "slide-4",
        title: "TẦM NHÌN CHIẾN LƯỢC 2026",
        bullets: [
          "Định hướng: Trở thành Đơn vị hàng đầu về giải pháp Chuyển đổi số tích hợp Trí tuệ Nhân tạo thế hệ mới.",
          "Mở rộng khu vực: Thiết lập sự hiện diện thương mại trực tiếp tại Singapore trong Quý 3/2026.",
          "Nghiên cứu & Phát triển: Phát triển dòng sản phẩm cốt lõi 'Document AI Assistant'."
        ],
        bgColor: "#f0fdf4",
        notes: "Chúng ta sẽ chuyển dịch một phần nguồn lực nghiên cứu phát triển sang sản phẩm tích hợp Generative AI để nắm bắt xu hướng thế giới.",
        layout: "accent_slide"
      }
    ]
  }
};
