export interface DocSection {
  id: string;
  type: "heading1" | "heading2" | "paragraph" | "bullet_list" | "numbered_list" | "table";
  text?: string;
  listItems?: string[];
  tableData?: string[][]; // Rows and Cells
}

export interface WordDocument {
  title: string;
  sections: DocSection[];
}

export interface SpreadsheetSheet {
  id: string;
  name: string;
  rows: string[][]; // Grid cells [row][col]
}

export interface ExcelWorkbook {
  sheets: SpreadsheetSheet[];
}

export interface PresentationSlide {
  id: string;
  title: string;
  bullets: string[];
  bgColor?: string; // Hex color (e.g. #f8fafc)
  notes?: string;
  layout: "title_slide" | "content_slide" | "two_column" | "accent_slide";
  secondaryContent?: string[]; // secondary bullet list or text for two_column
}

export interface PptPresentation {
  slides: PresentationSlide[];
}

export interface ConversionResult {
  document: WordDocument;
  spreadsheet: ExcelWorkbook;
  presentation: PptPresentation;
}
