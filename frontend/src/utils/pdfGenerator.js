import { jsPDF } from 'jspdf';

export const generateSchemePDF = async (schemeId, schemeTitle) => {
  try {
    const doc = new jsPDF();
    let textContent = '';
    let fileName = 'scheme-application.pdf';

    // Determine which content to load based on scheme
    if (schemeTitle.toLowerCase().includes('pm-kisan') || schemeTitle.toLowerCase().includes('kisan samman')) {
      const response = await fetch('/pdfs/pm-kisan-application.txt');
      if (response.ok) {
        textContent = await response.text();
        fileName = 'PM-KISAN-Application.pdf';
      }
    } else if (schemeTitle.toLowerCase().includes('pmfby') || schemeTitle.toLowerCase().includes('fasal bima')) {
      const response = await fetch('/pdfs/pmfby-application.txt');
      if (response.ok) {
        textContent = await response.text();
        fileName = 'PMFBY-Application.pdf';
      }
    } else {
      // Default to general schemes overview
      const response = await fetch('/pdfs/schemes-overview.txt');
      if (response.ok) {
        textContent = await response.text();
        fileName = 'Government-Schemes-Overview.pdf';
      }
    }

    if (!textContent) {
      throw new Error('Could not load scheme content');
    }

    // PDF Configuration
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const usableWidth = pageWidth - margin * 2;
    const usableHeight = pageHeight - margin * 2;
    const lineHeight = 6;
    let currentY = margin;

    // Set up fonts and styling
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    
    // Add title
    const title = schemeTitle || 'Government Scheme Application';
    const titleLines = doc.splitTextToSize(title.toUpperCase(), usableWidth);
    doc.text(titleLines, margin, currentY);
    currentY += titleLines.length * 8 + 10;

    // Add date and reference
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const currentDate = new Date().toLocaleDateString('en-IN');
    doc.text(`Generated on: ${currentDate}`, margin, currentY);
    doc.text(`Reference: SCH-${Date.now()}`, pageWidth - margin - 60, currentY);
    currentY += 15;

    // Add a line separator
    doc.setLineWidth(0.5);
    doc.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 10;

    // Process and add content
    const sections = textContent.split('\n\n');
    
    for (let i = 0; i < sections.length; i++) {
      const section = sections[i].trim();
      if (!section) continue;

      const lines = section.split('\n');
      
      for (let j = 0; j < lines.length; j++) {
        const line = lines[j].trim();
        if (!line) continue;

        // Check if we need a new page
        if (currentY + lineHeight > pageHeight - margin) {
          doc.addPage();
          currentY = margin;
        }

        // Style headers (lines that are all caps or end with :)
        if (line === line.toUpperCase() && line.length > 3 && !line.includes(':')) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(14);
        } else if (line.endsWith(':') && !line.includes('.')) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(12);
        } else {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(11);
        }

        // Split long lines
        const wrappedLines = doc.splitTextToSize(line, usableWidth);
        
        for (let k = 0; k < wrappedLines.length; k++) {
          if (currentY + lineHeight > pageHeight - margin) {
            doc.addPage();
            currentY = margin;
          }
          
          doc.text(wrappedLines[k], margin, currentY);
          currentY += lineHeight;
        }
        
        currentY += 2; // Add some space between lines
      }
      
      currentY += 5; // Add space between sections
    }

    // Add footer with disclaimer
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.text('This is a system-generated document. For official applications, visit the respective government portals.', 
               margin, pageHeight - 10);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 20, pageHeight - 10);
    }

    // Save the PDF
    doc.save(fileName);
    return true;

  } catch (error) {
    console.error('PDF generation failed:', error);
    throw new Error('Failed to generate PDF. Please try again.');
  }
};

export const downloadSchemeInfo = async (schemeTitle) => {
  try {
    let fileName = 'scheme-info.pdf';
    let url = '/pdfs/schemes-overview.txt';

    // Determine which file to download based on scheme title
    if (schemeTitle.toLowerCase().includes('pm-kisan') || schemeTitle.toLowerCase().includes('kisan samman')) {
      url = '/pdfs/pm-kisan-application.txt';
      fileName = 'PM-KISAN-Information.pdf';
    } else if (schemeTitle.toLowerCase().includes('pmfby') || schemeTitle.toLowerCase().includes('fasal bima')) {
      url = '/pdfs/pmfby-application.txt';
      fileName = 'PMFBY-Information.pdf';
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch scheme information');
    }

    const textContent = await response.text();
    
    // Create a blob and download
    const blob = new Blob([textContent], { type: 'text/plain' });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = fileName.replace('.pdf', '.txt');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);

    return true;
  } catch (error) {
    console.error('Download failed:', error);
    throw new Error('Failed to download scheme information. Please try again.');
  }
};