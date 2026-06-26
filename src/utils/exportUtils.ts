import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, WidthType } from "docx";
import * as XLSX from "xlsx";
import pptxgen from "pptxgenjs";
import { WordDocument, ExcelWorkbook, PptPresentation } from "../types";

/**
 * Export Word Document (docx)
 */
export const exportToWord = async (docData: WordDocument) => {
  const children: any[] = [];
  
  // Title
  children.push(
    new Paragraph({
      text: docData.title || "TÀI LIỆU CHUYỂN ĐỔI",
      heading: HeadingLevel.TITLE,
      spacing: { after: 400 },
    })
  );

  // Sections
  docData.sections.forEach((section) => {
    if (section.type === "heading1") {
      children.push(
        new Paragraph({
          text: section.text || "",
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 300, after: 120 },
        })
      );
    } else if (section.type === "heading2") {
      children.push(
        new Paragraph({
          text: section.text || "",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        })
      );
    } else if (section.type === "paragraph") {
      children.push(
        new Paragraph({
          children: [new TextRun(section.text || "")],
          spacing: { after: 150, line: 360 }, // 1.5 spacing
        })
      );
    } else if (section.type === "bullet_list") {
      (section.listItems || []).forEach((item) => {
        children.push(
          new Paragraph({
            text: item,
            bullet: { level: 0 },
            spacing: { after: 100 },
          })
        );
      });
    } else if (section.type === "numbered_list") {
      (section.listItems || []).forEach((item, index) => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `${index + 1}. `, bold: true }),
              new TextRun(item)
            ],
            spacing: { after: 100 },
          })
        );
      });
    } else if (section.type === "table" && section.tableData && section.tableData.length > 0) {
      const tableRows = section.tableData.map((rowArr) => {
        return new TableRow({
          children: rowArr.map((cellText) => {
            return new TableCell({
              children: [new Paragraph({ text: cellText })],
              width: { size: Math.max(10, 100 / Math.max(1, rowArr.length)), type: WidthType.PERCENTAGE },
            });
          }),
        });
      });

      children.push(
        new Table({
          rows: tableRows,
          width: { size: 100, type: WidthType.PERCENTAGE },
        })
      );
      
      // Spacing paragraph after table
      children.push(new Paragraph({ text: "", spacing: { after: 200 } }));
    }
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  try {
    const blob = await Packer.toBlob(doc);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    
    // Create friendly file name
    const friendlyName = docData.title 
      ? docData.title.slice(0, 30).toLowerCase().replace(/[^a-z0-9]/gi, "_")
      : "tai_lieu";
    a.download = `${friendlyName}.docx`;
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Lỗi xuất file Word:", err);
    alert("Có lỗi xảy ra khi tạo tệp Word.");
  }
};

/**
 * Export Excel Document (xlsx)
 */
export const exportToExcel = (workbookData: ExcelWorkbook) => {
  try {
    const wb = XLSX.utils.book_new();

    workbookData.sheets.forEach((sheet) => {
      // Ensure rows exist
      if (sheet.rows && sheet.rows.length > 0) {
        const ws = XLSX.utils.aoa_to_sheet(sheet.rows);
        XLSX.utils.book_append_sheet(wb, ws, sheet.name || "Trang Tính");
      }
    });

    XLSX.writeFile(wb, "tai_lieu_export.xlsx");
  } catch (err) {
    console.error("Lỗi xuất file Excel:", err);
    alert("Có lỗi xảy ra khi tạo tệp Excel.");
  }
};

/**
 * Export PowerPoint Presentation (pptx)
 */
export const exportToPowerPoint = async (presentationData: PptPresentation) => {
  try {
    const pptx = new pptxgen();
    pptx.layout = "LAYOUT_16x9";

    presentationData.slides.forEach((slideData) => {
      const slide = pptx.addSlide();

      // Background Color styling (pptxgenjs wants hex WITHOUT hashtag)
      if (slideData.bgColor) {
        const cleanBg = slideData.bgColor.replace("#", "");
        slide.background = { fill: cleanBg };
      } else {
        slide.background = { fill: "FFFFFF" };
      }

      // Add speaker notes
      if (slideData.notes) {
        slide.addNotes(slideData.notes);
      }

      // Render based on Layout type
      if (slideData.layout === "title_slide") {
        // Large title in the middle-top
        slide.addText(slideData.title, {
          x: 1.0,
          y: 1.5,
          w: 8.0,
          h: 1.5,
          fontSize: 32,
          bold: true,
          color: "1E3A8A", // Deep Navy Blue
          align: "center",
        });

        // Large bullets/subtitles list in center
        const bulletsJoined = (slideData.bullets || []).join("\n\n");
        slide.addText(bulletsJoined, {
          x: 1.5,
          y: 3.2,
          w: 7.0,
          h: 2.5,
          fontSize: 16,
          color: "4B5563",
          align: "center",
        });
      } else if (slideData.layout === "two_column") {
        // Title at top
        slide.addText(slideData.title, {
          x: 0.5,
          y: 0.5,
          w: 9.0,
          h: 0.8,
          fontSize: 24,
          bold: true,
          color: "1E3A8A",
        });

        // Column 1 (Left)
        const leftBullets = (slideData.bullets || []).map((bulletStr) => {
          return { text: bulletStr, options: { bullet: true, valign: "top" as any } };
        });
        slide.addText(leftBullets as any, {
          x: 0.5,
          y: 1.5,
          w: 4.3,
          h: 4.5,
          fontSize: 14,
          color: "374151",
        });

        // Column 2 (Right)
        const rightBullets = (slideData.secondaryContent || []).map((bulletStr) => {
          return { text: bulletStr, options: { bullet: true, valign: "top" as any } };
        });
        slide.addText(rightBullets as any, {
          x: 5.2,
          y: 1.5,
          w: 4.3,
          h: 4.5,
          fontSize: 14,
          color: "374151",
        });
      } else if (slideData.layout === "accent_slide") {
        // Fully dark deep accent slide style
        slide.background = { fill: "1E3A8A" }; // Deep solid blue
        
        slide.addText(slideData.title, {
          x: 1.0,
          y: 1.0,
          w: 8.0,
          h: 1.0,
          fontSize: 28,
          bold: true,
          color: "FFFFFF",
          align: "center",
        });

        const accentBullets = (slideData.bullets || []).map((bulletStr) => {
          return { text: bulletStr, options: { bullet: true, color: "E0F2FE" } };
        });
        slide.addText(accentBullets, {
          x: 1.5,
          y: 2.2,
          w: 7.0,
          h: 3.5,
          fontSize: 16,
          color: "E0F2FE", // Light blue font
        });
      } else {
        // Standard bullet content slide
        slide.addText(slideData.title, {
          x: 0.5,
          y: 0.5,
          w: 9.0,
          h: 0.8,
          fontSize: 24,
          bold: true,
          color: "1E3A8A",
        });

        const standardBullets = (slideData.bullets || []).map((bulletStr) => {
          return { text: bulletStr, options: { bullet: true } };
        });
        slide.addText(standardBullets, {
          x: 0.5,
          y: 1.5,
          w: 9.0,
          h: 4.5,
          fontSize: 15,
          color: "374151",
        });
      }
    });

    pptx.writeFile({ fileName: "slide_thuyet_trinh.pptx" });
  } catch (err) {
    console.error("Lỗi xuất file PPTX:", err);
    alert("Có lỗi xảy ra khi tạo tệp PowerPoint.");
  }
};
