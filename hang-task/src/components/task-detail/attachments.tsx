import FileIcon from "@/components/file-icon";
import { getFileExtension, getStaticFilePath } from "@/lib/utils";
import { AttachmentBaseSchemaInfer } from "@/validations/attachment";
import { useTranslations } from "next-intl";
import qs from "query-string";
import { memo, useEffect, useState } from "react";

interface Props {
  pointerKey: string;
}

async function fetchAttachments(query: { pointerKey: string }) {
  const response = await fetch(`/api/attachments?${qs.stringify(query)}`);

  if (response.ok) {
    const { rows }: { rows: AttachmentBaseSchemaInfer[] } =
      await response.json();

    return { rows };
  }

  return { rows: [], total: 0 };
}

const Attachments = memo(({ pointerKey }: Props) => {
  const t = useTranslations();

  const [uploads, setUploads] = useState<AttachmentBaseSchemaInfer[]>([]);

  useEffect(() => {
    fetchAttachments({ pointerKey }).then(({ rows }) => {
      setUploads(rows);
    });
  }, [pointerKey]);

  return (
    <div>
      <label className="font-semibold text-xl">{t("task.attachments")}</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
        {uploads.length ? (
          uploads.map((upload) => (
            <div
              key={upload.id}
              className="flex items-center gap-4 p-3 rounded-lg border bg-white hover:shadow transition"
            >
              <div className="flex-shrink-0 bg-gray-200 rounded p-2">
                <FileIcon extension={getFileExtension(upload.name)} />
              </div>
              <div className="flex-grow min-w-0">
                <p className="truncate font-medium">{upload.name}</p>
                {upload.size && (
                  <span className="text-xs text-gray-500">
                    {(upload.size / 1024).toFixed(1)} KB
                  </span>
                )}
              </div>
              <a
                href={getStaticFilePath(upload.path)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline text-sm ml-2"
              >
                {t("task.view")}
              </a>
            </div>
          ))
        ) : (
          <div className="text-gray-500 italic">{t("task.no_attachments")}</div>
        )}
      </div>
    </div>
  );
});

Attachments.displayName = "Attachments";

export default Attachments;
