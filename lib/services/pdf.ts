import { jsPDF } from "jspdf";

interface SalesInsights {
  icebreaker: string;
  strategicSignal: string;
  painPoint: string;
}

export async function generateBriefingPdf(data: SalesInsights, domain: string): Promise<Buffer> {
  try {
    // 1. Initialize jsPDF (Standard A4)
    const doc = new jsPDF();
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    let cursorY = 20;

    // 2. Add Branding Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(37, 99, 235); // Vintro Blue
    doc.text("VINTRO", margin, cursorY);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Sales Briefing: ${domain}`, margin, cursorY + 7);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth - margin - 40, cursorY + 7);
    
    cursorY += 25;
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, cursorY, pageWidth - margin, cursorY); // Horizontal separator
    cursorY += 15;

    // 3. Helper to draw sections
    const drawSection = (title: string, content: string) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text(title.toUpperCase(), margin, cursorY);
      cursorY += 8;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      
      const lines = doc.splitTextToSize(content, pageWidth - margin * 2);
      doc.text(lines, margin, cursorY);
      
      cursorY += (lines.length * 6) + 15;
    };

    // 4. Draw the 3 Sales Insights
    drawSection("The Icebreaker", data.icebreaker);
    drawSection("Strategic Signal", data.strategicSignal);
    drawSection("Key Pain Point", data.painPoint);

    // 5. Add Footer
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text("Confidential Sales Intelligence - Powered by Vintro AI", margin, 285);

    // 6. Convert to Buffer
    const arrayBuffer = doc.output("arraybuffer");
    return Buffer.from(arrayBuffer);

  } catch (error) {
    console.error("PDF Generation Service Error:", error);
    throw new Error("Failed to generate PDF document layout.");
  } finally {
    // Optional: Log completion or clear heavy local references if needed
    console.log(`PDF Generation attempt finished for domain: ${domain}`);
  }
}