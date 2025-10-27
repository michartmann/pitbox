"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { generateEventPackPDF, downloadPDF } from "@/lib/pdf-generator";
import { useToast } from "@/components/ui/Toast";

interface EventPackGeneratorProps {
  registrationId: string;
  eventName: string;
  driverName: string;
  className?: string;
}

export function EventPackGenerator({
  registrationId,
  eventName,
  driverName,
  className,
}: EventPackGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const { showToast } = useToast();

  const handleGenerateAndDownload = async () => {
    setIsGenerating(true);

    try {
      // Call API to create/get event pack data
      const response = await fetch("/api/event-packs/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          registrationId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate event pack");
      }

      const { data } = await response.json();

      // Generate PDF on client side
      const pdfBlob = await generateEventPackPDF(data);

      // Download the PDF
      const filename = `${eventName.replace(/[^a-z0-9]/gi, "-")}_${driverName.replace(/[^a-z0-9]/gi, "-")}_EventPack.pdf`;
      downloadPDF(pdfBlob, filename);

      showToast("Event Pack downloaded successfully!", "success");
    } catch (error) {
      console.error("Error generating event pack:", error);
      showToast(
        error instanceof Error ? error.message : "Failed to generate event pack",
        "error"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Button
      onClick={handleGenerateAndDownload}
      disabled={isGenerating}
      variant="secondary"
      className={className}
    >
      {isGenerating ? (
        <>
          <span className="mr-2">⏳</span>
          Generating...
        </>
      ) : (
        <>
          <span className="mr-2">📄</span>
          Download Event Pack
        </>
      )}
    </Button>
  );
}
