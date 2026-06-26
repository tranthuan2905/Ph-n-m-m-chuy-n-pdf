import React, { useState } from "react";
import { PptPresentation, PresentationSlide } from "../types";
import { Plus, Trash2, Sliders, Presentation, FileText, Palette, MoveUp, MoveDown } from "lucide-react";

interface PptEditorProps {
  data: PptPresentation;
  onChange: (updatedData: PptPresentation) => void;
}

const BG_PRESETS = [
  { name: "Xanh biển nhạt", hex: "#eff6ff" },
  { name: "Bạc thanh lịch", hex: "#f8fafc" },
  { name: "Cam ấm áp", hex: "#fffbeb" },
  { name: "Lục bảo nhẹ", hex: "#f0fdf4" },
  { name: "Tím mộng mơ", hex: "#faf5ff" },
  { name: "Trắng thuần khiết", hex: "#ffffff" },
];

export const PptEditor: React.FC<PptEditorProps> = ({ data, onChange }) => {
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);

  const activeSlide = data.slides[activeSlideIdx] || data.slides[0];

  // Update fields on the active slide
  const updateActiveSlide = (fields: Partial<PresentationSlide>) => {
    const updatedSlides = data.slides.map((slide, idx) =>
      idx === activeSlideIdx ? { ...slide, ...fields } : slide
    );
    onChange({ slides: updatedSlides });
  };

  // Add slide
  const handleAddSlide = () => {
    const newSlide: PresentationSlide = {
      id: `slide-${Date.now()}`,
      title: "TIÊU ĐỀ SLIDE MỚI",
      bullets: ["Ý chính thứ nhất để thuyết trình", "Ý chính thứ hai để thuyết trình"],
      bgColor: "#f8fafc",
      layout: "content_slide",
      notes: "Nhập ghi chú thuyết trình tại đây...",
    };
    onChange({ slides: [...data.slides, newSlide] });
    setActiveSlideIdx(data.slides.length);
  };

  // Delete slide
  const handleDeleteSlide = (slideIdx: number) => {
    if (data.slides.length <= 1) {
      alert("Bạn phải giữ lại ít nhất 1 slide thuyết trình.");
      return;
    }
    const updatedSlides = data.slides.filter((_, idx) => idx !== slideIdx);
    onChange({ slides: updatedSlides });
    setActiveSlideIdx(Math.max(0, slideIdx - 1));
  };

  // Move slide up
  const handleMoveSlideUp = (slideIdx: number) => {
    if (slideIdx === 0) return;
    const newSlides = [...data.slides];
    const temp = newSlides[slideIdx];
    newSlides[slideIdx] = newSlides[slideIdx - 1];
    newSlides[slideIdx - 1] = temp;
    onChange({ slides: newSlides });
    setActiveSlideIdx(slideIdx - 1);
  };

  // Move slide down
  const handleMoveSlideDown = (slideIdx: number) => {
    if (slideIdx === data.slides.length - 1) return;
    const newSlides = [...data.slides];
    const temp = newSlides[slideIdx];
    newSlides[slideIdx] = newSlides[slideIdx + 1];
    newSlides[slideIdx + 1] = temp;
    onChange({ slides: newSlides });
    setActiveSlideIdx(slideIdx + 1);
  };

  // Update bullet item helper
  const handleBulletChange = (bulletIdx: number, newValue: string, isSecondary = false) => {
    if (isSecondary) {
      const newList = [...(activeSlide.secondaryContent || [])];
      newList[bulletIdx] = newValue;
      updateActiveSlide({ secondaryContent: newList });
    } else {
      const newList = [...activeSlide.bullets];
      newList[bulletIdx] = newValue;
      updateActiveSlide({ bullets: newList });
    }
  };

  // Add bullet point helper
  const handleAddBullet = (isSecondary = false) => {
    if (isSecondary) {
      const newList = [...(activeSlide.secondaryContent || []), "Ý bổ sung mới ở cột phải"];
      updateActiveSlide({ secondaryContent: newList });
    } else {
      const newList = [...activeSlide.bullets, "Ý chính mới cho buổi thuyết trình"];
      updateActiveSlide({ bullets: newList });
    }
  };

  // Delete bullet point helper
  const handleDeleteBullet = (bulletIdx: number, isSecondary = false) => {
    if (isSecondary) {
      const newList = (activeSlide.secondaryContent || []).filter((_, i) => i !== bulletIdx);
      updateActiveSlide({ secondaryContent: newList });
    } else {
      const newList = activeSlide.bullets.filter((_, i) => i !== bulletIdx);
      updateActiveSlide({ bullets: newList });
    }
  };

  if (!activeSlide) {
    return <div className="text-center p-8 text-slate-400">Không tìm thấy slide nào.</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in" id="ppt-editor-layout">
      {/* LEFT SIDEBAR: Slides Thumbnail Deck (4 columns) */}
      <div className="lg:col-span-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col h-[650px]" id="ppt-slides-deck">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Presentation className="h-4 w-4 text-indigo-600" /> Danh sách Slide ({data.slides.length})
          </h3>
          <button
            id="btn-add-slide-sidebar"
            onClick={handleAddSlide}
            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-bold rounded flex items-center gap-1 transition"
          >
            <Plus className="h-3.5 w-3.5" /> Thêm Slide
          </button>
        </div>

        {/* Scrollable Slides Thumbnails */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1" id="ppt-slides-scrollarea">
          {data.slides.map((slide, idx) => (
            <div
              key={slide.id}
              onClick={() => setActiveSlideIdx(idx)}
              className={`group/slide relative p-3 rounded-lg border text-left cursor-pointer transition-all ${
                idx === activeSlideIdx
                  ? "border-indigo-500 bg-indigo-50/20 shadow-sm"
                  : "border-slate-100 hover:border-slate-200 bg-slate-50/50"
              }`}
              id={`slide-thumb-${slide.id}`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold text-slate-400">SLIDE {idx + 1}</span>
                <div className="flex items-center gap-1 opacity-0 group-hover/slide:opacity-100 transition-opacity">
                  <button
                    id={`btn-slide-up-${slide.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMoveSlideUp(idx);
                    }}
                    disabled={idx === 0}
                    className="p-0.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded disabled:opacity-30 transition"
                    title="Lên"
                  >
                    <MoveUp className="h-3 w-3" />
                  </button>
                  <button
                    id={`btn-slide-down-${slide.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMoveSlideDown(idx);
                    }}
                    disabled={idx === data.slides.length - 1}
                    className="p-0.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded disabled:opacity-30 transition"
                    title="Xuống"
                  >
                    <MoveDown className="h-3 w-3" />
                  </button>
                  <button
                    id={`btn-slide-del-${slide.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSlide(idx);
                    }}
                    className="p-0.5 text-slate-400 hover:text-red-500 hover:bg-white rounded transition"
                    title="Xóa slide"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Mock visual slide block preview */}
              <div
                style={{ backgroundColor: slide.bgColor || "#ffffff" }}
                className="w-full h-16 rounded border border-slate-200/60 p-2 flex flex-col justify-between overflow-hidden shadow-sm"
              >
                <div className="text-[10px] font-bold text-slate-700 truncate">{slide.title || "Không có tiêu đề"}</div>
                <div className="space-y-0.5">
                  <div className="w-1/2 h-1 bg-slate-300 rounded"></div>
                  <div className="w-1/3 h-1 bg-slate-300 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT WORKSPACE: Interactive canvas & Slide parameters (8 columns) */}
      <div className="lg:col-span-8 space-y-6 flex flex-col h-[650px]" id="ppt-interactive-canvas">
        {/* Visual WYSIWYG Slide Mockup Preview */}
        <div
          style={{ backgroundColor: activeSlide.bgColor || "#ffffff" }}
          className="aspect-[16/9] w-full rounded-xl border border-slate-200 shadow-sm p-8 flex flex-col justify-between relative overflow-hidden transition-all duration-300"
          id="ppt-slide-wysiwyg"
        >
          {/* Accent decoration for accent_slide */}
          {activeSlide.layout === "accent_slide" && (
            <div className="absolute top-0 right-0 w-32 h-32 bg-sky-400/20 rounded-full blur-2xl transform translate-x-12 -translate-y-12"></div>
          )}

          {/* Title slide layout */}
          {activeSlide.layout === "title_slide" && (
            <div className="my-auto text-center space-y-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-snug">
                {activeSlide.title || "TIÊU ĐỀ SLIDE"}
              </h1>
              <div className="w-20 h-1 bg-indigo-500 mx-auto rounded"></div>
              <ul className="text-sm text-slate-500 space-y-2 inline-block text-left">
                {activeSlide.bullets.map((bullet, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-indigo-500 font-bold">•</span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Standard Content slide layout */}
          {activeSlide.layout === "content_slide" && (
            <div className="h-full flex flex-col">
              <h2 className="text-xl sm:text-2xl font-bold text-indigo-900 border-b border-indigo-100 pb-3 mb-5">
                {activeSlide.title || "TIÊU ĐỀ SLIDE"}
              </h2>
              <ul className="space-y-3 flex-1 text-sm text-slate-600">
                {activeSlide.bullets.map((bullet, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="text-indigo-500 font-bold mt-0.5">•</span>
                    <span className="leading-relaxed">{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Two-Column Layout */}
          {activeSlide.layout === "two_column" && (
            <div className="h-full flex flex-col">
              <h2 className="text-xl sm:text-2xl font-bold text-indigo-900 border-b border-indigo-100 pb-3 mb-5">
                {activeSlide.title || "TIÊU ĐỀ SLIDE"}
              </h2>
              <div className="grid grid-cols-2 gap-6 flex-1 text-sm">
                {/* Column 1 */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-indigo-500 uppercase tracking-wide mb-1">Cột Bên Trái</div>
                  <ul className="space-y-2.5 text-slate-600">
                    {activeSlide.bullets.map((bullet, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-indigo-500 font-bold">•</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Column 2 */}
                <div className="space-y-2 border-l border-slate-200/80 pl-5">
                  <div className="text-xs font-bold text-indigo-500 uppercase tracking-wide mb-1">Cột Bên Phải</div>
                  <ul className="space-y-2.5 text-slate-600">
                    {(activeSlide.secondaryContent || ["Ý bổ sung cột phải"]).map((bullet, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-emerald-500 font-bold">•</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Accent slide layout */}
          {activeSlide.layout === "accent_slide" && (
            <div className="my-auto space-y-5 px-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug text-center">
                {activeSlide.title || "TIÊU ĐỀ KHÁI NIỆM MẠNH"}
              </h1>
              <div className="w-16 h-1 bg-sky-300 mx-auto rounded"></div>
              <ul className="text-sm text-sky-100 space-y-3 max-w-lg mx-auto">
                {activeSlide.bullets.map((bullet, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="text-sky-300 font-bold mt-1">★</span>
                    <span className="leading-relaxed">{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer note display */}
          <div className="text-[10px] text-slate-400 border-t border-slate-100/50 pt-2 flex items-center justify-between">
            <span>Slide {activeSlideIdx + 1} của {data.slides.length}</span>
            <span className="italic">{activeSlide.layout === "accent_slide" ? "Slide Nhấn Mạnh" : "Mẫu Thuyết Trình AI"}</span>
          </div>
        </div>

        {/* Slide Parameter Controls Editor (Scrollable) */}
        <div className="flex-1 overflow-y-auto bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-5" id="ppt-controls-panel">
          {/* Slide metadata input fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Tiêu đề Slide
              </label>
              <input
                id="input-slide-title"
                type="text"
                value={activeSlide.title}
                onChange={(e) => updateActiveSlide({ title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-700"
                placeholder="Nhập tiêu đề slide..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Bố cục slide (Layout)
              </label>
              <select
                id="select-slide-layout"
                value={activeSlide.layout}
                onChange={(e) =>
                  updateActiveSlide({
                    layout: e.target.value as PresentationSlide["layout"],
                    secondaryContent: e.target.value === "two_column" ? activeSlide.secondaryContent || ["Ý bổ sung mới"] : undefined,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold text-slate-600 bg-white"
              >
                <option value="title_slide">Slide Tiêu Đề Đầu Trang (Title Slide)</option>
                <option value="content_slide">Slide Nội Dung Chuẩn (Content Slide)</option>
                <option value="two_column">Slide Hai Cột So Sánh (Two Column)</option>
                <option value="accent_slide">Slide Nhấn Mạnh Nền Đậm (Accent Slide)</option>
              </select>
            </div>
          </div>

          {/* Color pickers */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Palette className="h-3.5 w-3.5" /> Màu nền slide
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {BG_PRESETS.map((p) => (
                <button
                  id={`btn-preset-color-${p.hex}`}
                  key={p.hex}
                  onClick={() => updateActiveSlide({ bgColor: p.hex })}
                  style={{ backgroundColor: p.hex }}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border text-slate-600 transition flex items-center gap-1 ${
                    activeSlide.bgColor === p.hex ? "border-indigo-500 ring-2 ring-indigo-100" : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full border border-slate-300" style={{ backgroundColor: p.hex }}></span>
                  {p.name}
                </button>
              ))}
              <input
                id="input-hex-color"
                type="color"
                value={activeSlide.bgColor || "#ffffff"}
                onChange={(e) => updateActiveSlide({ bgColor: e.target.value })}
                className="w-8 h-7 rounded border border-slate-200 cursor-pointer p-0"
                title="Màu tùy chọn"
              />
            </div>
          </div>

          {/* Bullets List section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column 1 Bullets (or primary list) */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-indigo-500 uppercase tracking-wider flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" /> 
                {activeSlide.layout === "two_column" ? "Các ý chính (Cột Trái)" : "Các ý chính của Slide"}
              </label>
              <div className="space-y-2">
                {activeSlide.bullets.map((bullet, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-300">•</span>
                    <input
                      id={`input-bullet-${idx}`}
                      type="text"
                      value={bullet}
                      onChange={(e) => handleBulletChange(idx, e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-600"
                    />
                    <button
                      id={`btn-del-bullet-${idx}`}
                      onClick={() => handleDeleteBullet(idx)}
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-50 rounded transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  id="btn-add-bullet-col1"
                  onClick={() => handleAddBullet(false)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition"
                >
                  <Plus className="h-3 w-3" /> Thêm ý chính
                </button>
              </div>
            </div>

            {/* Column 2 Bullets (ONLY shown when layout is two_column) */}
            {activeSlide.layout === "two_column" && (
              <div className="space-y-2 border-t md:border-t-0 pt-4 md:pt-0">
                <label className="block text-xs font-semibold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
                  <FileText className="h-3.5 w-3.5" /> Ý chính phụ (Cột Phải)
                </label>
                <div className="space-y-2">
                  {(activeSlide.secondaryContent || ["Ý bổ sung mới"]).map((bullet, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-300">•</span>
                      <input
                        id={`input-secondary-bullet-${idx}`}
                        type="text"
                        value={bullet}
                        onChange={(e) => handleBulletChange(idx, e.target.value, true)}
                        className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-600"
                      />
                      <button
                        id={`btn-del-sec-bullet-${idx}`}
                        onClick={() => handleDeleteBullet(idx, true)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-50 rounded transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    id="btn-add-bullet-col2"
                    onClick={() => handleAddBullet(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-md transition"
                  >
                    <Plus className="h-3 w-3" /> Thêm ý phụ
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Presenter Notes */}
          <div className="border-t border-slate-100 pt-4">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Sliders className="h-3.5 w-3.5" /> Lời thoại thuyết trình (Presenter Notes)
            </label>
            <textarea
              id="textarea-slide-notes"
              value={activeSlide.notes || ""}
              onChange={(e) => updateActiveSlide({ notes: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs text-slate-500 leading-normal"
              placeholder="Ghi chú những gì bạn sẽ nói khi trình chiếu slide này..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};
