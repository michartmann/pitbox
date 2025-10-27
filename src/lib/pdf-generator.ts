import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import type { Event, DriverProfile, Registration, Track } from "@/types";

interface EventPackData {
  event: Event & { track: Track };
  driver: DriverProfile;
  registration: Registration;
  arrivalTime?: string;
  notes?: string;
}

/**
 * Generate an Event Pack PDF with Nordic design
 * Includes event details, driver info, track map link, and QR code for check-in
 */
export async function generateEventPackPDF(data: EventPackData): Promise<Blob> {
  const { event, driver, registration, arrivalTime, notes } = data;

  // Create new PDF (A4 size)
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  // Colors (Nordic Design Palette)
  const primaryColor = [0, 119, 182] as [number, number, number]; // #0077B6
  const textColor = [30, 30, 30] as [number, number, number]; // #1E1E1E
  const secondaryColor = [245, 247, 250] as [number, number, number]; // #F5F7FA

  let yPosition = margin;

  // Header with primary color background
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 40, "F");

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("Event Pack", margin, yPosition + 10);

  // Event name
  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.text(event.name, margin, yPosition + 20);

  yPosition = 50;

  // Event Details Section
  doc.setTextColor(...textColor);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Event Information", margin, yPosition);
  yPosition += 10;

  // Event details box
  doc.setFillColor(...secondaryColor);
  doc.roundedRect(margin, yPosition, contentWidth, 45, 3, 3, "F");

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  yPosition += 8;

  const eventDetails = [
    { label: "Type:", value: event.event_type === "race_weekend" ? "Race Weekend" : "Practice Day" },
    { label: "Series:", value: event.series_name || "N/A" },
    { label: "Date:", value: `${formatDate(event.start_date)} - ${formatDate(event.end_date)}` },
    { label: "Track:", value: event.track.name },
    { label: "Location:", value: event.track.location },
    { label: "Class:", value: registration.class_selected },
  ];

  eventDetails.forEach((detail) => {
    doc.setFont("helvetica", "bold");
    doc.text(detail.label, margin + 5, yPosition);
    doc.setFont("helvetica", "normal");
    doc.text(detail.value, margin + 35, yPosition);
    yPosition += 7;
  });

  yPosition += 10;

  // Driver Details Section
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Driver Information", margin, yPosition);
  yPosition += 10;

  // Driver details box
  doc.setFillColor(...secondaryColor);
  doc.roundedRect(margin, yPosition, contentWidth, 35, 3, 3, "F");

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  yPosition += 8;

  const driverDetails = [
    { label: "Driver:", value: driver.name },
    { label: "Number:", value: `#${driver.racing_number}` },
    { label: "Class:", value: driver.class },
    { label: "Chassis:", value: driver.chassis_id || "N/A" },
    { label: "Engine:", value: driver.engine_id || "N/A" },
  ];

  driverDetails.forEach((detail) => {
    doc.setFont("helvetica", "bold");
    doc.text(detail.label, margin + 5, yPosition);
    doc.setFont("helvetica", "normal");
    doc.text(detail.value, margin + 35, yPosition);
    yPosition += 7;
  });

  yPosition += 10;

  // Additional Information Section (if provided)
  if (arrivalTime || notes) {
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Additional Details", margin, yPosition);
    yPosition += 10;

    doc.setFillColor(...secondaryColor);
    const additionalHeight = (arrivalTime ? 14 : 0) + (notes ? 20 : 0);
    doc.roundedRect(margin, yPosition, contentWidth, additionalHeight, 3, 3, "F");

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    yPosition += 8;

    if (arrivalTime) {
      doc.setFont("helvetica", "bold");
      doc.text("Arrival Time:", margin + 5, yPosition);
      doc.setFont("helvetica", "normal");
      doc.text(arrivalTime, margin + 35, yPosition);
      yPosition += 7;
    }

    if (notes) {
      doc.setFont("helvetica", "bold");
      doc.text("Notes:", margin + 5, yPosition);
      doc.setFont("helvetica", "normal");
      const splitNotes = doc.splitTextToSize(notes, contentWidth - 40);
      doc.text(splitNotes, margin + 35, yPosition);
      yPosition += 7 * splitNotes.length;
    }

    yPosition += 10;
  }

  // Track Map Link Section
  if (event.track.map_link) {
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Track Information", margin, yPosition);
    yPosition += 10;

    doc.setFillColor(...secondaryColor);
    doc.roundedRect(margin, yPosition, contentWidth, 14, 3, 3, "F");

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    yPosition += 8;

    doc.setFont("helvetica", "bold");
    doc.text("Map Link:", margin + 5, yPosition);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...primaryColor);
    doc.textWithLink(event.track.map_link, margin + 35, yPosition, {
      url: event.track.map_link,
    });
    doc.setTextColor(...textColor);

    yPosition += 14;
  }

  // QR Code for Check-in
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Check-in QR Code", margin, yPosition);
  yPosition += 10;

  // Generate QR code with registration ID
  const qrCodeData = `PITBOX:${registration.registration_id}`;
  const qrCodeDataURL = await QRCode.toDataURL(qrCodeData, {
    width: 400,
    margin: 2,
    color: {
      dark: "#0077B6",
      light: "#FFFFFF",
    },
  });

  // Add QR code to PDF (centered)
  const qrSize = 50;
  const qrX = (pageWidth - qrSize) / 2;
  doc.addImage(qrCodeDataURL, "PNG", qrX, yPosition, qrSize, qrSize);
  yPosition += qrSize + 5;

  // QR code description
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  const qrText = "Scan this code at the track for quick check-in";
  const qrTextWidth = doc.getTextWidth(qrText);
  doc.text(qrText, (pageWidth - qrTextWidth) / 2, yPosition);
  yPosition += 10;

  // Registration Status Badge
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");

  const statusText = `Status: ${registration.status.toUpperCase()}`;
  const statusTextWidth = doc.getTextWidth(statusText);
  const statusX = (pageWidth - statusTextWidth) / 2 - 5;

  if (registration.status === "confirmed") {
    doc.setFillColor(74, 222, 128); // green
    doc.setTextColor(21, 128, 61); // dark green
  } else if (registration.status === "pending") {
    doc.setFillColor(250, 204, 21); // yellow
    doc.setTextColor(161, 98, 7); // dark yellow
  } else {
    doc.setFillColor(209, 213, 219); // gray
    doc.setTextColor(55, 65, 81); // dark gray
  }

  doc.roundedRect(statusX - 3, yPosition - 5, statusTextWidth + 16, 8, 2, 2, "F");
  doc.text(statusText, statusX, yPosition);

  // Footer
  yPosition = pageHeight - 20;
  doc.setTextColor(150, 150, 150);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  const footerText = `Generated by Pitbox • ${new Date().toLocaleDateString()}`;
  const footerWidth = doc.getTextWidth(footerText);
  doc.text(footerText, (pageWidth - footerWidth) / 2, yPosition);

  // Convert to Blob
  const pdfBlob = doc.output("blob");
  return pdfBlob;
}

/**
 * Format date string to readable format
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Download the PDF blob with a given filename
 */
export function downloadPDF(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
