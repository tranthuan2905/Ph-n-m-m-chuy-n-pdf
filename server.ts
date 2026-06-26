import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Lazy initialize Gemini client safely
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY is not defined. Please set your Gemini API Key in AI Studio Secrets panel.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set payload limits high for handling large PDF files
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API endpoint to verify environment
  app.get("/api/config", (req, res) => {
    const hasKey = !!process.env.GEMINI_API_KEY;
    res.json({ hasApiKey: hasKey });
  });

  // API to convert PDF to Word, Excel, PPT structures using Gemini 3.5 Flash
  app.post("/api/convert-pdf", async (req, res) => {
    try {
      const { fileBase64, fileName, targetFormat } = req.body;

      if (!fileBase64) {
        return res.status(400).json({ error: "Yêu cầu dữ liệu file PDF dưới dạng Base64." });
      }

      // Initialize Gemini safely
      let ai;
      try {
        ai = getGeminiClient();
      } catch (err: any) {
        return res.status(500).json({ 
          error: "Chưa cấu hình API Key. Vui lòng mở Settings > Secrets trong AI Studio và cấu hình GEMINI_API_KEY." 
        });
      }

      // Prepare the media part for Gemini API
      const pdfPart = {
        inlineData: {
          data: fileBase64,
          mimeType: "application/pdf",
        },
      };

      const promptText = `
Hãy đóng vai trò là chuyên gia phân tích và chuyển đổi tài liệu. Bạn cần phân tích chi tiết tệp tin PDF đính kèm và trích xuất dữ liệu của nó thành ba cấu trúc dữ liệu khác nhau để người dùng có thể chỉnh sửa và tải về dưới dạng các định dạng văn phòng: Word (docx), Excel (xlsx), và PowerPoint (pptx).

Chi tiết yêu cầu cho từng định dạng cấu trúc:

1. 'document' (Dành cho Word):
- Trích xuất toàn bộ văn bản trong PDF một cách mạch lạc, chia thành các phần (sections).
- Mỗi phần cần có thuộc tính 'type' chỉ định kiểu dữ liệu: 'heading1' (Tiêu đề chính), 'heading2' (Tiêu đề phụ), 'paragraph' (Đoạn văn bình thường), 'bullet_list' (Danh sách dấu chấm tròn), 'numbered_list' (Danh sách số thứ tự), hoặc 'table' (Bảng biểu).
- Đối với danh sách, cung cấp mảng các chuỗi 'listItems'.
- Đối với bảng biểu, cung cấp mảng hai chiều 'tableData' đại diện cho các dòng và cột.

2. 'spreadsheet' (Dành cho Excel):
- Tìm kiếm tất cả các bảng số liệu, bảng thống kê hoặc dữ liệu dạng cột trong PDF.
- Tạo cấu trúc bảng tính gồm danh sách các 'sheets'. Mỗi sheet cần có tên và mảng hai chiều 'rows' chứa dữ liệu các ô (có thể là chuỗi hoặc số).
- Nếu PDF không chứa bảng biểu rõ ràng, hãy tạo ít nhất một bảng tổng hợp báo cáo tóm tắt thông tin của tài liệu PDF đó với các cột như: Nội dung, Thông tin chi tiết, Ghi chú.

3. 'presentation' (Dành cho PowerPoint):
- Tóm tắt và phân chia tài liệu thành một bộ slide thuyết trình chuyên nghiệp.
- Mỗi slide cần có 'title', 'layout' ('title_slide', 'content_slide', 'two_column', hoặc 'accent_slide'), danh sách ý chính 'bullets' (mảng các chuỗi), mã màu nền 'bgColor' (ví dụ: '#f8fafc', '#f1f5f9', '#eff6ff', '#f0fdf4', '#fffbeb' tùy thuộc vào nội dung), và lời thoại người thuyết trình 'notes' (nếu có).
- Với slide 'two_column', cung cấp thêm 'secondaryContent' cho cột thứ hai.

Hãy trả về phản hồi dưới dạng JSON hợp lệ tuân thủ chính xác Schema sau.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [pdfPart, { text: promptText }],
        config: {
          systemInstruction: "Bạn là một robot chuyển đổi tài liệu thông minh. Bạn chỉ trả về dữ liệu JSON có cấu trúc chính xác theo schema yêu cầu. Không thêm bất kỳ văn bản giải thích hoặc thẻ markdown ```json bên ngoài.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              document: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Tiêu đề của tài liệu" },
                  sections: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        type: {
                          type: Type.STRING,
                          enum: ["heading1", "heading2", "paragraph", "bullet_list", "numbered_list", "table"],
                        },
                        text: { type: Type.STRING, description: "Nội dung văn bản nếu là heading hoặc paragraph" },
                        listItems: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                          description: "Mảng các dòng trong danh sách",
                        },
                        tableData: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          description: "Bảng dữ liệu hai chiều (các hàng và các ô)",
                        },
                      },
                      required: ["type"],
                    },
                  },
                },
                required: ["title", "sections"],
              },
              spreadsheet: {
                type: Type.OBJECT,
                properties: {
                  sheets: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING, description: "Tên trang tính Excel" },
                        rows: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          description: "Dữ liệu dạng hàng và cột của trang tính",
                        },
                      },
                      required: ["name", "rows"],
                    },
                  },
                },
                required: ["sheets"],
              },
              presentation: {
                type: Type.OBJECT,
                properties: {
                  slides: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING, description: "Tiêu đề Slide" },
                        bullets: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                          description: "Mảng các ý chính trên slide",
                        },
                        bgColor: { type: Type.STRING, description: "Mã màu Hex nền slide gợi ý dạng sáng thanh lịch" },
                        notes: { type: Type.STRING, description: "Ghi chú thuyết trình bên dưới slide" },
                        layout: {
                          type: Type.STRING,
                          enum: ["title_slide", "content_slide", "two_column", "accent_slide"],
                        },
                        secondaryContent: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                          description: "Nội dung cột phụ dành cho layout two_column",
                        },
                      },
                      required: ["title", "bullets", "layout"],
                    },
                  },
                },
                required: ["slides"],
              },
            },
            required: ["document", "spreadsheet", "presentation"],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Không nhận được dữ liệu phản hồi từ Gemini API.");
      }

      // Parse JSON
      const resultData = JSON.parse(responseText.trim());
      return res.json({
        success: true,
        fileName,
        data: resultData
      });

    } catch (error: any) {
      console.error("Lỗi chuyển đổi PDF:", error);
      return res.status(500).json({
        error: "Quá trình phân tích tài liệu bằng AI thất bại.",
        details: error.message || error,
      });
    }
  });

  // Serve static assets or use Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
