"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Upload, FileText, X, CheckCircle, Loader2 } from "lucide-react";
import { v4 } from "uuid";
import qs from "query-string";
import { AttachmentBaseSchemaInfer } from "@/validations/attachment";
import { useTranslations } from "next-intl";

interface Props {
  accept?: string;
  pointerKey: string;
}

interface UploadItem {
  id: string;
  name: string;
  progress: number;
  status: "uploading" | "completed";
}

const MAX_SINGLE_UPLOAD_SIZE = 10 * 1024 * 1024;
const CHUNK_SIZE = 10 * 1024 * 1024;

async function fetchAttachments(query: { pointerKey: string }) {
  const response = await fetch(`/api/attachments?${qs.stringify(query)}`);

  if (response.ok) {
    const { rows }: { rows: AttachmentBaseSchemaInfer[] } =
      await response.json();

    return { rows };
  }

  return { rows: [], total: 0 };
}

async function deleteAttachment(id: number) {
  await fetch(`/api/attachments/${id}`, { method: "DELETE" });
}

export default function FileUpload06({ pointerKey, accept }: Props) {
  const t = useTranslations();

  const [uploads, setUploads] = useState<UploadItem[]>([]);

  const filePickerRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => {
    filePickerRef.current?.click();
  };

  const updateUpload = (id: string, obj: Partial<UploadItem>) => {
    setUploads((current) =>
      current.map((file) => (file.id === id ? { ...file, ...obj } : file)),
    );
  };

  const uploadFile = async (uniqueKey: string, file: File) => {
    const formData = new FormData();

    formData.append("file", file);

    const response = await fetch("/api/attachments/upload", {
      method: "POST",
      body: formData,
      headers: {
        "x-pointer-key": pointerKey,
      },
    });

    if (response.ok) {
      const { attachmentId } = await response.json();
      updateUpload(uniqueKey, {
        id: attachmentId,
        progress: 100,
        status: "completed",
      });
    }
  };

  const uploadFileWithProgress = async (uniqueKey: string, file: File) => {
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

    let successChunks = 0;

    for (let i = 0; i < totalChunks; i++) {
      const from = i * CHUNK_SIZE;
      const to = Math.min(file.size, from + CHUNK_SIZE);
      const chunk = file.slice(from, to);

      const response = await fetch("/api/attachments/upload-chunk", {
        method: "POST",
        body: chunk,
        headers: {
          "x-filename": file.name,
          "x-chunk-index": i.toString(),
          "x-pointer-key": pointerKey,
          "Content-Type": "application/octet-stream",
        },
      });

      if (response.ok) {
        const progress = Math.round(((i + 1) / totalChunks) * 100);
        updateUpload(uniqueKey, {
          progress,
          status: progress === 100 ? "completed" : "uploading",
        });
        successChunks += 1;
      } else {
        break;
      }
    }

    if (successChunks === totalChunks) {
      const mergeResponse = await fetch("/api/attachments/merge-chunks", {
        method: "POST",
        headers: {
          "x-filename": file.name,
          "x-pointer-key": pointerKey,
          "x-total-chunk": totalChunks.toString(),
        },
      });

      if (mergeResponse.ok) {
        const { attachmentId } = await mergeResponse.json();

        updateUpload(uniqueKey, { id: attachmentId });
      }
    }
  };

  const onFilesAdded = (fileList: FileList | null) => {
    if (!fileList) return;
    const files = Array.from(fileList);
    const newUploadItems = files.map((file) => ({
      id: v4(),
      name: file.name,
      progress: 0,
      status: "uploading" as const,
    }));

    setUploads((state) => [...newUploadItems, ...state]);

    Promise.allSettled(
      newUploadItems.map((item, index) => {
        if (files[index].size >= MAX_SINGLE_UPLOAD_SIZE) {
          uploadFileWithProgress(item.id, files[index]);
        } else {
          uploadFile(item.id, files[index]);
        }
      }),
    );
  };

  const onFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onFilesAdded(event.target.files);
  };

  const onDropFiles = (event: React.DragEvent) => {
    event.preventDefault();
    onFilesAdded(event.dataTransfer.files);
  };

  const onDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const removeUploadById = async (id: string) => {
    if (!isNaN(Number(id))) {
      await deleteAttachment(Number(id));
    }
    setUploads(uploads.filter((file) => file.id !== id));
  };

  const activeUploads = uploads.filter((file) => file.status === "uploading");
  const completedUploads = uploads.filter(
    (file) => file.status === "completed",
  );

  useEffect(() => {
    fetchAttachments({ pointerKey }).then(({ rows }) => {
      setUploads(
        rows.map((item) => ({
          id: item.id.toString(),
          name: item.name,
          progress: 100,
          status: "completed" as const,
        })),
      );
    });
  }, [pointerKey]);

  return (
    <div className="mx-auto flex w-full flex-col gap-y-6">
      <Card
        className="group flex max-h-[200px] w-full flex-col items-center justify-center gap-4 py-8 border-dashed text-sm cursor-pointer hover:bg-muted/50 transition-colors"
        onDragOver={onDragOver}
        onDrop={onDropFiles}
        onClick={openFilePicker}
      >
        <div className="grid space-y-3">
          <div className="flex items-center gap-x-2 text-muted-foreground">
            <Upload className="size-5" />
            <div>
              Drop files here or{" "}
              <Button
                variant="link"
                className="text-primary p-0 h-auto font-normal"
                onClick={openFilePicker}
              >
                browse files
              </Button>{" "}
              to add
            </div>
          </div>
        </div>
        <input
          ref={filePickerRef}
          type="file"
          className="hidden"
          accept={accept}
          multiple
          onChange={onFileInputChange}
        />
        <span className="text-base/6 text-muted-foreground group-disabled:opacity-50 mt-2 block sm:text-xs">
          Supported: JPG, PNG, DOCX, XLSX, PDF (max 10 MB)
        </span>
      </Card>

      <div className="flex flex-col gap-y-4">
        {activeUploads.length > 0 && (
          <div>
            <h2 className="text-foreground text-lg flex items-center font-mono font-normal uppercase sm:text-xs mb-4">
              <Loader2 className="size-4 mr-1 animate-spin" />
              {t("task.uploading")}
            </h2>
            <div className="-mt-2 divide-y">
              {activeUploads.map((file) => (
                <div key={file.id} className="group flex items-center py-4">
                  <div className="mr-3 grid size-10 shrink-0 place-content-center rounded border bg-muted">
                    <FileText className="inline size-4 group-hover:hidden" />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hidden size-4 group-hover:inline p-0 h-auto"
                      onClick={() => removeUploadById(file.id)}
                      aria-label="Cancel"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                  <div className="flex flex-col w-full mb-1">
                    <div className="flex justify-between gap-2">
                      <span className="select-none text-base/6 text-foreground group-disabled:opacity-50 sm:text-sm/6">
                        {file.name}
                      </span>
                      <span className="text-muted-foreground text-sm tabular-nums">
                        {file.progress}%
                      </span>
                    </div>
                    <Progress
                      value={file.progress}
                      className="mt-1 h-2 min-w-64"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeUploads.length > 0 && completedUploads.length > 0 && (
          <Separator className="my-0" />
        )}

        {completedUploads.length > 0 && (
          <div>
            <h2 className="text-foreground text-lg flex items-center font-mono font-normal uppercase sm:text-xs mb-4">
              <CheckCircle className="mr-1 size-4" />
              {t("task.finished")}
            </h2>
            <div className="-mt-2 divide-y">
              {completedUploads.map((file) => (
                <div key={file.id} className="group flex items-center py-4">
                  <div className="mr-3 grid size-10 shrink-0 place-content-center rounded border bg-muted">
                    <FileText className="inline size-4 group-hover:hidden" />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hidden size-4 group-hover:inline p-0 h-auto"
                      onClick={() => removeUploadById(file.id)}
                      aria-label="Remove"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                  <div className="flex flex-col w-full mb-1">
                    <div className="flex justify-between gap-2">
                      <span className="select-none text-base/6 text-foreground group-disabled:opacity-50 sm:text-sm/6">
                        {file.name}
                      </span>
                      <span className="text-muted-foreground text-sm tabular-nums">
                        {file.progress}%
                      </span>
                    </div>
                    <Progress
                      value={file.progress}
                      className="mt-1 h-2 min-w-64"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
