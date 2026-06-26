import React from "react";
import { WordDocument, DocSection } from "../types";
import { ArrowUp, ArrowDown, Trash2, Plus, GripVertical, AlignLeft, Heading1, Heading2, List, ListOrdered, Table } from "lucide-react";

interface WordEditorProps {
  data: WordDocument;
  onChange: (updatedData: WordDocument) => void;
}

export const WordEditor: React.FC<WordEditorProps> = ({ data, onChange }) => {
  // Update a single section
  const updateSection = (id: string, fields: Partial<DocSection>) => {
    const updatedSections = data.sections.map((sec) =>
      sec.id === id ? { ...sec, ...fields } : sec
    );
    onChange({ ...data, sections: updatedSections });
  };

  // Reorder: Move Up
  const moveUp = (index: number) => {
    if (index === 0) return;
    const newSections = [...data.sections];
    const temp = newSections[index];
    newSections[index] = newSections[index - 1];
    newSections[index - 1] = temp;
    onChange({ ...data, sections: newSections });
  };

  // Reorder: Move Down
  const moveDown = (index: number) => {
    if (index === data.sections.length - 1) return;
    const newSections = [...data.sections];
    const temp = newSections[index];
    newSections[index] = newSections[index + 1];
    newSections[index + 1] = temp;
    onChange({ ...data, sections: newSections });
  };

  // Delete Section
  const deleteSection = (id: string) => {
    const newSections = data.sections.filter((sec) => sec.id !== id);
    onChange({ ...data, sections: newSections });
  };

  // Add Section of a specific type
  const addSection = (type: DocSection["type"]) => {
    const newSec: DocSection = {
      id: `doc-sec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
    };

    if (type === "heading1") {
      newSec.text = "Tiêu đề lớn mới";
    } else if (type === "heading2") {
      newSec.text = "Tiêu đề phụ mới";
    } else if (type === "paragraph") {
      newSec.text = "Nhấp để nhập nội dung văn bản đoạn văn mới...";
    } else if (type === "bullet_list" || type === "numbered_list") {
      newSec.listItems = ["Ý đầu tiên của danh sách", "Ý thứ hai của danh sách"];
    } else if (type === "table") {
      newSec.tableData = [
        ["Cột 1", "Cột 2", "Cột 3"],
        ["Dữ liệu 1", "Dữ liệu 2", "Dữ liệu 3"],
        ["Dữ liệu 4", "Dữ liệu 5", "Dữ liệu 6"],
      ];
    }

    onChange({ ...data, sections: [...data.sections, newSec] });
  };

  // List Item change helper
  const handleListItemChange = (secId: string, itemIndex: number, newValue: string, listItems: string[]) => {
    const newList = [...listItems];
    newList[itemIndex] = newValue;
    updateSection(secId, { listItems: newList });
  };

  // Add Item to List helper
  const addListItem = (secId: string, listItems: string[]) => {
    updateSection(secId, { listItems: [...listItems, "Dòng danh sách mới"] });
  };

  // Delete Item from List helper
  const deleteListItem = (secId: string, itemIndex: number, listItems: string[]) => {
    const newList = listItems.filter((_, i) => i !== itemIndex);
    updateSection(secId, { listItems: newList });
  };

  // Table Cell edit helper
  const handleTableCellChange = (secId: string, rowIndex: number, colIndex: number, newValue: string, tableData: string[][]) => {
    const newTable = tableData.map((rowArr, rIdx) =>
      rowArr.map((cellText, cIdx) => (rIdx === rowIndex && cIdx === colIndex ? newValue : cellText))
    );
    updateSection(secId, { tableData: newTable });
  };

  // Add Row to Table helper
  const addTableRow = (secId: string, tableData: string[][]) => {
    const colCount = tableData[0]?.length || 3;
    const newRow = Array(colCount).fill("Mới");
    updateSection(secId, { tableData: [...tableData, newRow] });
  };

  // Add Column to Table helper
  const addTableCol = (secId: string, tableData: string[][]) => {
    const newTable = tableData.map((rowArr) => [...rowArr, "Mới"]);
    updateSection(secId, { tableData: newTable });
  };

  // Delete Row from Table helper
  const deleteTableRow = (secId: string, rowIndex: number, tableData: string[][]) => {
    if (tableData.length <= 1) return; // Keep at least one row
    const newTable = tableData.filter((_, rIdx) => rIdx !== rowIndex);
    updateSection(secId, { tableData: newTable });
  };

  return (
    <div className="space-y-6" id="word-editor-container">
      {/* Title block */}
      <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm" id="word-title-block">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Tiêu đề Tài liệu (Word Title)
        </label>
        <input
          id="input-word-title"
          type="text"
          value={data.title}
          onChange={(e) => onChange({ ...data, title: e.target.value })}
          className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-xl text-slate-800"
          placeholder="Nhập tiêu đề Word..."
        />
      </div>

      {/* Sections List */}
      <div className="space-y-4" id="word-sections-list">
        {data.sections.map((section, index) => {
          return (
            <div
              key={section.id}
              className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden transition-all hover:border-indigo-100"
              id={`section-card-${section.id}`}
            >
              {/* Header block controls */}
              <div className="flex items-center justify-between bg-slate-50/80 px-4 py-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <GripVertical className="h-4 w-4 text-slate-400 cursor-move" />
                  <span className="flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-200/60 px-2.5 py-1 rounded-md">
                    {section.type === "heading1" && <Heading1 className="h-3 w-3 text-indigo-600" />}
                    {section.type === "heading2" && <Heading2 className="h-3 w-3 text-indigo-500" />}
                    {section.type === "paragraph" && <AlignLeft className="h-3 w-3 text-emerald-600" />}
                    {section.type === "bullet_list" && <List className="h-3 w-3 text-sky-600" />}
                    {section.type === "numbered_list" && <ListOrdered className="h-3 w-3 text-sky-500" />}
                    {section.type === "table" && <Table className="h-3 w-3 text-amber-600" />}
                    {section.type === "heading1" && "Tiêu đề lớn (H1)"}
                    {section.type === "heading2" && "Tiêu đề nhỏ (H2)"}
                    {section.type === "paragraph" && "Đoạn văn bản"}
                    {section.type === "bullet_list" && "Danh sách tròn"}
                    {section.type === "numbered_list" && "Danh sách số"}
                    {section.type === "table" && "Bảng dữ liệu"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    id={`btn-moveup-${section.id}`}
                    onClick={() => moveUp(index)}
                    disabled={index === 0}
                    className="p-1 text-slate-500 hover:text-indigo-600 hover:bg-white rounded border border-transparent hover:border-slate-200 disabled:opacity-30 disabled:pointer-events-none transition"
                    title="Di chuyển lên"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    id={`btn-movedown-${section.id}`}
                    onClick={() => moveDown(index)}
                    disabled={index === data.sections.length - 1}
                    className="p-1 text-slate-500 hover:text-indigo-600 hover:bg-white rounded border border-transparent hover:border-slate-200 disabled:opacity-30 disabled:pointer-events-none transition"
                    title="Di chuyển xuống"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    id={`btn-delete-${section.id}`}
                    onClick={() => deleteSection(section.id)}
                    className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded border border-transparent hover:border-red-200 transition"
                    title="Xóa phần này"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Editor Fields based on type */}
              <div className="p-5">
                {(section.type === "heading1" || section.type === "heading2") && (
                  <input
                    id={`input-sec-${section.id}`}
                    type="text"
                    value={section.text || ""}
                    onChange={(e) => updateSection(section.id, { text: e.target.value })}
                    className={`w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 ${
                      section.type === "heading1" ? "font-bold text-lg text-slate-800" : "font-semibold text-base text-slate-700"
                    }`}
                  />
                )}

                {section.type === "paragraph" && (
                  <textarea
                    id={`textarea-sec-${section.id}`}
                    value={section.text || ""}
                    onChange={(e) => updateSection(section.id, { text: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm text-slate-600 leading-relaxed"
                  />
                )}

                {(section.type === "bullet_list" || section.type === "numbered_list") && section.listItems && (
                  <div className="space-y-2">
                    {section.listItems.map((item, itemIdx) => (
                      <div key={itemIdx} className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-400 select-none min-w-[20px] text-right">
                          {section.type === "bullet_list" ? "•" : `${itemIdx + 1}.`}
                        </span>
                        <input
                          id={`input-list-${section.id}-${itemIdx}`}
                          type="text"
                          value={item}
                          onChange={(e) => handleListItemChange(section.id, itemIdx, e.target.value, section.listItems!)}
                          className="flex-1 px-3 py-1.5 text-sm border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-600"
                        />
                        <button
                          id={`btn-del-item-${section.id}-${itemIdx}`}
                          onClick={() => deleteListItem(section.id, itemIdx, section.listItems!)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-slate-50 transition"
                          title="Xóa dòng này"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      id={`btn-add-item-${section.id}`}
                      onClick={() => addListItem(section.id, section.listItems!)}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-3 py-1.5 rounded transition border border-dashed border-indigo-200"
                    >
                      <Plus className="h-3.5 w-3.5" /> Thêm dòng mới
                    </button>
                  </div>
                )}

                {section.type === "table" && section.tableData && (
                  <div className="space-y-3">
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full border-collapse text-sm">
                        <tbody>
                          {section.tableData.map((rowArr, rowIdx) => (
                            <tr key={rowIdx} className="border-b border-slate-100 last:border-b-0">
                              {rowArr.map((cellText, colIdx) => (
                                <td key={colIdx} className="p-1 border-r border-slate-100 last:border-r-0 min-w-[120px]">
                                  <input
                                    id={`cell-${section.id}-${rowIdx}-${colIdx}`}
                                    type="text"
                                    value={cellText}
                                    onChange={(e) =>
                                      handleTableCellChange(section.id, rowIdx, colIdx, e.target.value, section.tableData!)
                                    }
                                    className={`w-full px-2 py-1.5 text-xs bg-transparent border-0 focus:bg-white focus:ring-1 focus:ring-indigo-500 rounded text-slate-600 ${
                                      rowIdx === 0 ? "font-semibold bg-slate-50/50" : ""
                                    }`}
                                  />
                                </td>
                              ))}
                              <td className="p-1 w-10 text-center">
                                {rowIdx > 0 && (
                                  <button
                                    id={`btn-del-row-${section.id}-${rowIdx}`}
                                    onClick={() => deleteTableRow(section.id, rowIdx, section.tableData!)}
                                    className="p-1 text-slate-400 hover:text-red-500 rounded"
                                    title="Xóa dòng"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        id={`btn-add-row-${section.id}`}
                        onClick={() => addTableRow(section.id, section.tableData!)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded transition"
                      >
                        <Plus className="h-3 w-3" /> Thêm dòng
                      </button>
                      <button
                        id={`btn-add-col-${section.id}`}
                        onClick={() => addTableCol(section.id, section.tableData!)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded transition"
                      >
                        <Plus className="h-3 w-3" /> Thêm cột
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Toolbar to add section */}
      <div className="bg-slate-50 border border-dashed border-slate-200 p-6 rounded-xl" id="word-add-toolbar">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center mb-4">
          Thêm nội dung tài liệu mới
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            id="btn-add-h1"
            onClick={() => addSection("heading1")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-lg text-sm font-semibold text-slate-600 shadow-sm transition"
          >
            <Heading1 className="h-4 w-4 text-indigo-600" /> Tiêu đề lớn H1
          </button>
          <button
            id="btn-add-h2"
            onClick={() => addSection("heading2")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-lg text-sm font-semibold text-slate-600 shadow-sm transition"
          >
            <Heading2 className="h-4 w-4 text-indigo-500" /> Tiêu đề phụ H2
          </button>
          <button
            id="btn-add-p"
            onClick={() => addSection("paragraph")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-lg text-sm font-semibold text-slate-600 shadow-sm transition"
          >
            <AlignLeft className="h-4 w-4 text-emerald-600" /> Đoạn văn bản
          </button>
          <button
            id="btn-add-bullet"
            onClick={() => addSection("bullet_list")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-lg text-sm font-semibold text-slate-600 shadow-sm transition"
          >
            <List className="h-4 w-4 text-sky-600" /> Danh sách tròn
          </button>
          <button
            id="btn-add-num"
            onClick={() => addSection("numbered_list")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-lg text-sm font-semibold text-slate-600 shadow-sm transition"
          >
            <ListOrdered className="h-4 w-4 text-sky-500" /> Danh sách số
          </button>
          <button
            id="btn-add-tbl"
            onClick={() => addSection("table")}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded-lg text-sm font-semibold text-slate-600 shadow-sm transition"
          >
            <Table className="h-4 w-4 text-amber-600" /> Bảng dữ liệu
          </button>
        </div>
      </div>
    </div>
  );
};
