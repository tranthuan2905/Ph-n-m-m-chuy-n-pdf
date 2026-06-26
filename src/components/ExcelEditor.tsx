import React, { useState } from "react";
import { ExcelWorkbook, SpreadsheetSheet } from "../types";
import { Plus, Trash2, LayoutGrid, FileSpreadsheet, RotateCcw } from "lucide-react";

interface ExcelEditorProps {
  data: ExcelWorkbook;
  onChange: (updatedData: ExcelWorkbook) => void;
}

export const ExcelEditor: React.FC<ExcelEditorProps> = ({ data, onChange }) => {
  const [activeSheetIdx, setActiveSheetIdx] = useState<number>(0);

  const activeSheet = data.sheets[activeSheetIdx] || data.sheets[0];

  // Helper to get Excel column letters (A, B, C... Z, AA, AB...)
  const getColLetter = (index: number): string => {
    let letter = "";
    let temp = index;
    while (temp >= 0) {
      letter = String.fromCharCode((temp % 26) + 65) + letter;
      temp = Math.floor(temp / 26) - 1;
    }
    return letter;
  };

  // Helper to ensure proper grid dimensions (so editing doesn't crash)
  const ensureDimensions = (rows: string[][], minRows = 8, minCols = 6): string[][] => {
    let newRows = rows.map((r) => [...r]);
    // Fill minimum rows
    while (newRows.length < minRows) {
      newRows.push([]);
    }
    // Find max cols
    const maxCols = Math.max(minCols, ...newRows.map((r) => r.length));
    newRows = newRows.map((row) => {
      const newRow = [...row];
      while (newRow.length < maxCols) {
        newRow.push("");
      }
      return newRow;
    });
    return newRows;
  };

  // Safe sheet rows
  const sheetRows = activeSheet ? ensureDimensions(activeSheet.rows) : [];

  // Update rows for active sheet
  const updateActiveSheetRows = (updatedRows: string[][]) => {
    const updatedSheets = data.sheets.map((sheet, idx) =>
      idx === activeSheetIdx ? { ...sheet, rows: updatedRows } : sheet
    );
    onChange({ ...data, sheets: updatedSheets });
  };

  // Change cell value
  const handleCellChange = (rowIdx: number, colIdx: number, value: string) => {
    const newRows = sheetRows.map((row, rIdx) =>
      row.map((cell, cIdx) => (rIdx === rowIdx && cIdx === colIdx ? value : cell))
    );
    updateActiveSheetRows(newRows);
  };

  // Rename current sheet
  const handleRenameSheet = (newName: string) => {
    const updatedSheets = data.sheets.map((sheet, idx) =>
      idx === activeSheetIdx ? { ...sheet, name: newName } : sheet
    );
    onChange({ ...data, sheets: updatedSheets });
  };

  // Add new sheet
  const handleAddSheet = () => {
    const newSheet: SpreadsheetSheet = {
      id: `sheet-${Date.now()}`,
      name: `Trang tính ${data.sheets.length + 1}`,
      rows: [
        ["Tiêu đề cột A", "Tiêu đề cột B", "Tiêu đề cột C"],
        ["", "", ""],
        ["", "", ""],
      ],
    };
    onChange({ ...data, sheets: [...data.sheets, newSheet] });
    setActiveSheetIdx(data.sheets.length);
  };

  // Delete current sheet
  const handleDeleteSheet = () => {
    if (data.sheets.length <= 1) {
      alert("Bạn phải giữ lại ít nhất 1 trang tính.");
      return;
    }
    const updatedSheets = data.sheets.filter((_, idx) => idx !== activeSheetIdx);
    onChange({ ...data, sheets: updatedSheets });
    setActiveSheetIdx(Math.max(0, activeSheetIdx - 1));
  };

  // Add row to active sheet
  const handleAddRow = () => {
    const colCount = sheetRows[0]?.length || 6;
    const newRow = Array(colCount).fill("");
    updateActiveSheetRows([...sheetRows, newRow]);
  };

  // Add column to active sheet
  const handleAddColumn = () => {
    const newRows = sheetRows.map((row) => [...row, ""]);
    updateActiveSheetRows(newRows);
  };

  // Delete row from active sheet
  const handleDeleteRow = (rowIdx: number) => {
    if (sheetRows.length <= 1) return;
    const newRows = sheetRows.filter((_, idx) => idx !== rowIdx);
    updateActiveSheetRows(newRows);
  };

  // Delete last column
  const handleDeleteLastColumn = () => {
    if (sheetRows[0]?.length <= 1) return;
    const newRows = sheetRows.map((row) => row.slice(0, -1));
    updateActiveSheetRows(newRows);
  };

  // Clear sheet data
  const handleClearSheet = () => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa toàn bộ dữ liệu của trang tính này không?")) return;
    const clearedRows = [
      ["A1", "B1", "C1"],
      ["", "", ""],
      ["", "", ""],
    ];
    updateActiveSheetRows(clearedRows);
  };

  if (!activeSheet) {
    return <div className="text-center p-8 text-slate-400">Không tìm thấy trang tính nào.</div>;
  }

  const columnsCount = sheetRows[0]?.length || 6;

  return (
    <div className="space-y-6" id="excel-editor-container">
      {/* Sheets Navigation Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-4" id="excel-sheet-nav">
        <div className="flex flex-wrap items-center gap-1.5">
          {data.sheets.map((sheet, idx) => (
            <button
              id={`tab-sheet-${sheet.id}`}
              key={sheet.id}
              onClick={() => setActiveSheetIdx(idx)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
                idx === activeSheetIdx
                  ? "bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-200"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 border border-transparent"
              }`}
            >
              <FileSpreadsheet className="h-4 w-4" />
              {sheet.name}
            </button>
          ))}
          <button
            id="btn-add-sheet"
            onClick={handleAddSheet}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition"
            title="Thêm trang tính mới"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            id="input-sheet-name"
            type="text"
            value={activeSheet.name}
            onChange={(e) => handleRenameSheet(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 w-44"
            placeholder="Đổi tên trang tính..."
          />
          <button
            id="btn-del-sheet"
            onClick={handleDeleteSheet}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-lg transition"
            title="Xóa trang tính hiện tại"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Spreadsheet Operations Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-3" id="excel-operations-toolbar">
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-add-row"
            onClick={handleAddRow}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Thêm hàng
          </button>
          <button
            id="btn-add-col"
            onClick={handleAddColumn}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Thêm cột
          </button>
          <button
            id="btn-del-col"
            onClick={handleDeleteLastColumn}
            className="px-4 py-2 bg-white border border-slate-200 hover:border-red-200 hover:text-red-600 text-slate-600 text-xs font-semibold rounded-lg transition flex items-center gap-1"
            title="Xóa cột cuối cùng"
          >
            <Trash2 className="h-3.5 w-3.5" /> Xóa cột cuối
          </button>
        </div>

        <button
          id="btn-clear-sheet"
          onClick={handleClearSheet}
          className="px-4 py-2 text-slate-500 hover:text-amber-600 bg-slate-50 hover:bg-amber-50 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 border border-slate-100 hover:border-amber-200"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Xóa dữ liệu trang tính
        </button>
      </div>

      {/* Excel Interactive Grid Container */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden" id="excel-grid-card">
        <div className="overflow-auto max-h-[500px]">
          <table className="w-full border-collapse select-none table-fixed">
            {/* Table Head: Excel Letters */}
            <thead>
              <tr className="bg-slate-50/80 text-xs font-semibold text-slate-500 border-b border-slate-200">
                <th className="w-12 text-center border-r border-slate-200 py-2 sticky top-0 bg-slate-50 z-10 font-bold text-slate-400">
                  #
                </th>
                {Array.from({ length: columnsCount }).map((_, colIdx) => (
                  <th
                    key={colIdx}
                    className="min-w-[150px] text-center border-r border-slate-200 py-2 sticky top-0 bg-slate-50 z-10 font-bold"
                  >
                    {getColLetter(colIdx)}
                  </th>
                ))}
                <th className="w-12 text-center sticky top-0 bg-slate-50 z-10"></th>
              </tr>
            </thead>

            {/* Table Body: Excel cells */}
            <tbody>
              {sheetRows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className="border-b border-slate-100 hover:bg-slate-50/50 group/row"
                >
                  {/* Row index number */}
                  <td className="text-center font-semibold text-xs text-slate-400 border-r border-slate-200 bg-slate-50/30 py-1.5">
                    {rowIdx + 1}
                  </td>

                  {/* Editable cells */}
                  {row.map((cellVal, colIdx) => {
                    const isHeaderRow = rowIdx === 0 || (rowIdx === 2 && colIdx === 0);
                    return (
                      <td key={colIdx} className="border-r border-slate-100 p-0.5">
                        <input
                          id={`excel-cell-${rowIdx}-${colIdx}`}
                          type="text"
                          value={cellVal}
                          onChange={(e) => handleCellChange(rowIdx, colIdx, e.target.value)}
                          className={`w-full h-full px-3 py-1.5 text-xs border-0 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white text-slate-700 bg-transparent rounded ${
                            isHeaderRow ? "font-bold text-slate-800 bg-emerald-50/10" : ""
                          }`}
                        />
                      </td>
                    );
                  })}

                  {/* Row actions */}
                  <td className="text-center p-0.5 border-l border-transparent">
                    <button
                      id={`btn-del-row-${rowIdx}`}
                      onClick={() => handleDeleteRow(rowIdx)}
                      className="p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover/row:opacity-100 hover:bg-red-50 rounded transition"
                      title="Xóa hàng này"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Helper Instructions Footer */}
        <div className="bg-slate-50/60 p-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1 font-medium">
            <LayoutGrid className="h-3.5 w-3.5 text-emerald-500" />
            Nhấp chuột vào bất kỳ ô nào để sửa trực tiếp. Dòng 1 thường được coi là Hàng Tiêu Đề.
          </span>
          <span className="font-mono">
            Kích thước: {sheetRows.length} hàng x {columnsCount} cột
          </span>
        </div>
      </div>
    </div>
  );
};
