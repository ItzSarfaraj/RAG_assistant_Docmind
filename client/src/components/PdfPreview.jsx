import { useEffect, useState } from "react";
import { API_URL } from "../config";

function PdfPreview({ document, page }) {
  const documentId = document?._id;
  const [file, setFile] = useState({ id: null, url: null, failed: false });

  useEffect(() => {
    if (!documentId) return;

    const controller = new AbortController();
    let objectUrl;

    fetch(`${API_URL}/documents/${documentId}/file`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load file");
        return response.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setFile({ id: documentId, url: objectUrl, failed: false });
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setFile({ id: documentId, url: null, failed: true });
        }
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [documentId]);

  const isCurrent = file.id === documentId;

  if (!documentId || (isCurrent && file.failed)) {
    return (
      <div className="flex h-full items-center justify-center px-8 text-center">
        <div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl shadow-sm">
            📄
          </div>

          <h3 className="mt-4 text-sm font-semibold text-[#22201A]">
            PDF unavailable
          </h3>

          <p className="mt-2 text-xs leading-5 text-[#8A8473]">
            The PDF file could not be loaded.
          </p>
        </div>
      </div>
    );
  }

  if (!isCurrent) {
    return (
      <p className="p-8 text-center text-xs text-[#8A8473]">Loading PDF…</p>
    );
  }

  const fileUrl = file.url;

  const pageNumber =
    typeof page === "number" && !Number.isNaN(page) ? page + 1 : null;

  const previewUrl = pageNumber ? `${fileUrl}#page=${pageNumber}` : fileUrl;

  return (
    <iframe
      key={`${documentId}-${pageNumber || 0}`}
      src={previewUrl}
      title={document.name || "PDF document"}
      className="h-full w-full border-0"
    />
  );
}

export default PdfPreview;
