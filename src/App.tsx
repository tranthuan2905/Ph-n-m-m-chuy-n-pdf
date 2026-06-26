import React, { useState, useEffect } from "react";
import { WordDocument, ExcelWorkbook, PptPresentation, ConversionResult } from "./types";
import { WordEditor } from "./components/WordEditor";
import { ExcelEditor } from "./components/ExcelEditor";
import { PptEditor } from "./components/PptEditor";
import { sampleConversionResult } from "./utils/sampleData";
import { exportToWord, exportToExcel, exportToPowerPoint } from "./utils/exportUtils";
import {
  FileUp,
  FileDown,
  FileText,
  FileSpreadsheet,
  Presentation,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  RotateCcw,
  Info
} from "lucide-react";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);

  // Conversion data structure
  const [conversionResult, setConversionResult] = useState<ConversionResult | null>(null);
  const [activeTab, setActiveTab] = useState<"word" | "excel" | "ppt">("word");

  // Check backend server config on load
  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => {
        setHasApiKey(data.hasApiKey);
      })
      .catch((err) => {
        console.error("Lỗi kiểm tra cấu hình máy chủ:", err);
        setHasApiKey(false);
      });
  }, []);

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
        setError(null);
      } else {
        setError("Chỉ chấp nhận các tệp tin định dạng PDF.");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === "application/pdf") {
        setFile(selectedFile);
        setError(null);
      } else {
        setError("Chỉ chấp nhận các tệp tin định dạng PDF.");
      }
    }
  };

  // Convert File helper
  const convertFile = async () => {
    if (!file) return;

    setIsConverting(true);
    setError(null);

    try {
      // Convert file to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          // Extract base64 part
          const base64String = result.split(",")[1];
          resolve(base64String);
        };
        reader.onerror = (error) => reject(error);
      });

      reader.readAsDataURL(file);
      const base64Data = await base64Promise;

      const response = await fetch("/api/convert-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileBase64: base64Data,
          fileName: file.name,
        }),
      });

      const jsonResponse = await response.json();

      if (!response.ok) {
        throw new Error(jsonResponse.error || "Gặp lỗi không xác định khi liên lạc với AI.");
      }

      if (jsonResponse.success && jsonResponse.data) {
        // Hydrate data to match structures with generated IDs if missing
        const rawData = jsonResponse.data;
        
        // Ensure items have IDs
        const docResult: WordDocument = {
          title: rawData.document?.title || "Tài Liệu Chuyển Đổi",
          sections: (rawData.document?.sections || []).map((sec: any, idx: number) => ({
            id: sec.id || `doc-sec-${idx}-${Date.now()}`,
            type: sec.type,
            text: sec.text,
            listItems: sec.listItems,
            tableData: sec.tableData,
          })),
        };

        const excelResult: ExcelWorkbook = {
          sheets: (rawData.spreadsheet?.sheets || []).map((sheet: any, idx: number) => ({
            id: sheet.id || `sheet-${idx}-${Date.now()}`,
            name: sheet.name || `Trang tính ${idx + 1}`,
            rows: sheet.rows || [[]],
          })),
        };

        const pptResult: PptPresentation = {
          slides: (rawData.presentation?.slides || []).map((slide: any, idx: number) => ({
            id: slide.id || `slide-${idx}-${Date.now()}`,
            title: slide.title || `SLIDE ${idx + 1}`,
            bullets: slide.bullets || [],
            bgColor: slide.bgColor || "#f8fafc",
            notes: slide.notes || "",
            layout: slide.layout || "content_slide",
            secondaryContent: slide.secondaryContent,
          })),
        };

        setConversionResult({
          document: docResult,
          spreadsheet: excelResult,
          presentation: pptResult,
        });

        // Default tab based on format
        setActiveTab("word");
      } else {
        throw new Error("Không nhận được dữ liệu cấu trúc hợp lệ.");
      }
    } catch (err: any) {
      console.error("Lỗi chuyển đổi:", err);
      setError(err.message || "Quá trình chuyển đổi PDF bằng AI thất bại.");
    } finally {
      setIsConverting(false);
    }
  };

  // Load sample template directly
  const loadSampleData = () => {
    setConversionResult(JSON.parse(JSON.stringify(sampleConversionResult)));
    setFile(new File([""], "bao_cao_tai_chinh_mau.pdf", { type: "application/pdf" }));
    setError(null);
    setActiveTab("word");
  };

  // Reset workspace
  const handleReset = () => {
    if (window.confirm("Bạn có chắc chắn muốn thoát khỏi phiên chỉnh sửa hiện tại?")) {
      setFile(null);
      setConversionResult(null);
      setError(null);
    }
  };

  // Triggers Word compile
  const handleDownloadWord = () => {
    if (!conversionResult) return;
    exportToWord(conversionResult.document);
  };

  // Triggers Excel compile
  const handleDownloadExcel = () => {
    if (!conversionResult) return;
    exportToExcel(conversionResult.spreadsheet);
  };

  // Triggers PPT compile
  const handleDownloadPPT = () => {
    if (!conversionResult) return;
    exportToPowerPoint(conversionResult.presentation);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans text-slate-800 antialiased" id="main-app-container">
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-100 shadow-sm" id="main-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white p-2.5 rounded-xl shadow-md shadow-indigo-100">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-slate-800 block leading-tight">
                AI PDF to Office Suite
              </span>
              <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block">
                Chuyển đổi & Chỉnh sửa Đa Định dạng
              </span>
            </div>
          </div>

          {/* Settings check warning for API Key */}
          {hasApiKey === false && !conversionResult && (
            <div className="hidden md:flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1.5 rounded-lg text-xs font-semibold">
              <AlertCircle className="h-4 w-4" />
              <span>Chưa cấu hình API Key. Có thể sử dụng Bản Dữ Liệu Mẫu để thử nghiệm!</span>
            </div>
          )}

          {conversionResult && (
            <button
              id="btn-navbar-reset"
              onClick={handleReset}
              className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-red-600 bg-slate-100 hover:bg-red-50 rounded-lg transition flex items-center gap-1.5 border border-transparent hover:border-red-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Khởi động lại
            </button>
          )}
        </div>
      </header>

      {/* MAIN CONTAINER CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col" id="main-content-layout">
        {!conversionResult ? (
          /* INITIAL STEP: FILE UPLOAD ZONE */
          <div className="max-w-2xl mx-auto w-full my-auto space-y-8 py-10" id="upload-stage">
            <div className="text-center space-y-3">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-none">
                Chuyển PDF sang Word, Excel, PPT
              </h1>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Tải lên tài liệu PDF của bạn. AI sẽ phân tích và kiến tạo cấu trúc dữ liệu hoàn hảo để biên tập trực tuyến và xuất bản sang định dạng Microsoft Office.
              </p>
            </div>

            {/* ERROR DISPLAY */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-start gap-2.5 text-sm animate-fade-in" id="error-box">
                <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <span className="font-bold">Gặp lỗi trong quá trình xử lý:</span>
                  <p className="text-xs text-red-600/90 leading-relaxed">{error}</p>
                </div>
              </div>
            )}

            {/* DRAG AND DROP UPLOAD PANEL */}
            <div
              id="pdf-drop-zone"
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all flex flex-col items-center justify-center relative min-h-[280px] ${
                isDragActive
                  ? "border-indigo-500 bg-indigo-50/40 ring-4 ring-indigo-100"
                  : "border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/10"
              }`}
            >
              {isConverting ? (
                /* LOADING CONVERTING VIEW */
                <div className="space-y-5 animate-pulse" id="conversion-loading-indicator">
                  <div className="relative">
                    <Loader2 className="h-14 w-14 text-indigo-600 animate-spin mx-auto" />
                    <Sparkles className="h-6 w-6 text-indigo-400 absolute top-0 right-1/2 translate-x-7 animate-bounce" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-lg text-slate-800">Trí tuệ nhân tạo đang phân tích tài liệu...</h3>
                    <p className="text-xs text-slate-400 max-w-xs mx-auto leading-normal">
                      Đang trích xuất nội dung văn bản Word, xây dựng các bảng dữ liệu Excel và chuẩn bị bố cục trình chiếu PowerPoint...
                    </p>
                  </div>
                </div>
              ) : (
                /* READY TO UPLOAD VIEW */
                <div className="space-y-6" id="ready-to-upload-view">
                  <div className="bg-indigo-50 text-indigo-600 p-4 rounded-full inline-block shadow-inner">
                    <FileUp className="h-8 w-8" />
                  </div>

                  <div className="space-y-1">
                    <p className="font-bold text-slate-700 text-base">
                      Kéo thả tệp tin PDF vào đây hoặc{" "}
                      <label className="text-indigo-600 hover:text-indigo-800 underline cursor-pointer font-extrabold">
                        chọn từ máy tính
                        <input
                          id="file-input-selector"
                          type="file"
                          accept=".pdf"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    </p>
                    <p className="text-xs text-slate-400">Hỗ trợ các văn bản, báo cáo tài chính, slide PDF lên tới 20MB</p>
                  </div>

                  {file && (
                    <div className="inline-flex items-center gap-2 bg-slate-100/80 px-4 py-2 rounded-xl border border-slate-200 max-w-md animate-fade-in" id="file-ready-badge">
                      <FileText className="h-4 w-4 text-indigo-500" />
                      <div className="text-left">
                        <span className="font-semibold text-xs text-slate-700 block truncate max-w-xs">{file.name}</span>
                        <span className="text-[10px] text-slate-400 block">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    {file ? (
                      <button
                        id="btn-trigger-convert"
                        onClick={convertFile}
                        className="w-full sm:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 transition flex items-center justify-center gap-2"
                      >
                        <Sparkles className="h-4 w-4" /> Bắt đầu phân tích bằng AI
                      </button>
                    ) : (
                      <button
                        id="btn-use-sample"
                        onClick={loadSampleData}
                        className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-2"
                      >
                        <BookOpen className="h-4 w-4 text-indigo-500" /> Sử dụng dữ liệu mẫu
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* APP CAPABILITIES CARD */}
            <div className="bg-indigo-50/40 rounded-2xl p-5 border border-indigo-100/50 grid grid-cols-1 md:grid-cols-3 gap-4" id="features-highlights">
              <div className="flex gap-3">
                <div className="text-indigo-600 font-bold shrink-0 text-base">01</div>
                <div>
                  <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wide">Trích xuất văn bản</h4>
                  <p className="text-[11px] text-slate-500 leading-normal mt-0.5">Xây dựng Word DOCX hoàn chỉnh với các đề mục, danh sách và bảng biểu.</p>
                </div>
              </div>
              <div className="flex gap-3 border-t md:border-t-0 md:border-l border-slate-200/60 pt-4 md:pt-0 md:pl-4">
                <div className="text-emerald-600 font-bold shrink-0 text-base">02</div>
                <div>
                  <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wide">Số liệu bảng biểu</h4>
                  <p className="text-[11px] text-slate-500 leading-normal mt-0.5">Phân tích lưới dữ liệu và xuất sang Excel XLSX nhiều trang tính.</p>
                </div>
              </div>
              <div className="flex gap-3 border-t md:border-t-0 md:border-l border-slate-200/60 pt-4 md:pt-0 md:pl-4">
                <div className="text-amber-600 font-bold shrink-0 text-base">03</div>
                <div>
                  <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wide">Slide Thuyết trình</h4>
                  <p className="text-[11px] text-slate-500 leading-normal mt-0.5">Tóm tắt ý chính và đề xuất bố cục PowerPoint PPTX chuyên nghiệp.</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* WORKSPACE STEP: INTERACTIVE EDITOR SUITE */
          <div className="space-y-6 flex-1 flex flex-col" id="workspace-stage">
            {/* FILE INFO & EXPORT ACTIONS HEADER */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4" id="workspace-action-bar">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                  <FileText className="h-6 w-6 animate-pulse" />
                </div>
                <div>
                  <h2 className="font-extrabold text-base text-slate-800 truncate max-w-sm sm:max-w-md">
                    {file?.name || "Tài Liệu Đang Chỉnh Sửa"}
                  </h2>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full mt-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> AI Phân tích thành công
                  </span>
                </div>
              </div>

              {/* DOWNLOAD BUTTONS */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  id="btn-download-word"
                  onClick={handleDownloadWord}
                  className="flex-1 sm:flex-initial px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-100 transition flex items-center justify-center gap-1.5"
                >
                  <FileDown className="h-4 w-4" /> Xuất Word (.docx)
                </button>
                <button
                  id="btn-download-excel"
                  onClick={handleDownloadExcel}
                  className="flex-1 sm:flex-initial px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-100 transition flex items-center justify-center gap-1.5"
                >
                  <FileSpreadsheet className="h-4 w-4" /> Xuất Excel (.xlsx)
                </button>
                <button
                  id="btn-download-ppt"
                  onClick={handleDownloadPPT}
                  className="flex-1 sm:flex-initial px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-md shadow-amber-100 transition flex items-center justify-center gap-1.5"
                >
                  <Presentation className="h-4 w-4" /> Xuất PowerPoint (.pptx)
                </button>
              </div>
            </div>

            {/* TAB EDITOR SELECTION & MAIN EDITOR PANELS */}
            <div className="flex-1 flex flex-col" id="workspace-tabs-container">
              {/* Tab Selector buttons */}
              <div className="flex border-b border-slate-200 gap-1.5 mb-6" id="editor-tabs-selector">
                <button
                  id="tab-btn-word"
                  onClick={() => setActiveTab("word")}
                  className={`px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
                    activeTab === "word"
                      ? "border-blue-600 text-blue-700 font-extrabold"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                  }`}
                >
                  <FileText className="h-4 w-4 text-blue-600" />
                  Biên tập Word (Docx)
                </button>
                <button
                  id="tab-btn-excel"
                  onClick={() => setActiveTab("excel")}
                  className={`px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
                    activeTab === "excel"
                      ? "border-emerald-600 text-emerald-700 font-extrabold"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                  }`}
                >
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                  Trang tính Excel (Xlsx)
                </button>
                <button
                  id="tab-btn-ppt"
                  onClick={() => setActiveTab("ppt")}
                  className={`px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
                    activeTab === "ppt"
                      ? "border-amber-600 text-amber-700 font-extrabold"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                  }`}
                >
                  <Presentation className="h-4 w-4 text-amber-600" />
                  Slide Thuyết trình (Pptx)
                </button>
              </div>

              {/* EDITOR COMPONENTS WITH STATE BINDINGS */}
              <div className="flex-1" id="active-editor-view">
                {activeTab === "word" && (
                  <WordEditor
                    data={conversionResult.document}
                    onChange={(updatedDoc) => setConversionResult({ ...conversionResult, document: updatedDoc })}
                  />
                )}
                {activeTab === "excel" && (
                  <ExcelEditor
                    data={conversionResult.spreadsheet}
                    onChange={(updatedSpreadsheet) =>
                      setConversionResult({ ...conversionResult, spreadsheet: updatedSpreadsheet })
                    }
                  />
                )}
                {activeTab === "ppt" && (
                  <PptEditor
                    data={conversionResult.presentation}
                    onChange={(updatedPresentation) =>
                      setConversionResult({ ...conversionResult, presentation: updatedPresentation })
                    }
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-100 py-6" id="main-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 AI PDF Office Suite. Chuyển đổi thông minh với Gemini 3.5 Flash.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Info className="h-3.5 w-3.5 text-indigo-500" />
              Công nghệ xuất bản native docx, xlsx & pptx trực tiếp từ trình duyệt.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
