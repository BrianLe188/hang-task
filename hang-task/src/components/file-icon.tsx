export default function FileIcon({ extension }: { extension: string }) {
  switch (extension) {
    case "pdf":
      return (
        <svg
          className="h-6 w-6 text-red-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <rect
            width="20"
            height="24"
            x="2"
            y="0"
            fill="#fff"
            stroke="#e3342f"
            strokeWidth="2"
          />
          <text
            x="12"
            y="17"
            fontSize="10"
            textAnchor="middle"
            fill="#e3342f"
            fontWeight="bold"
          >
            PDF
          </text>
        </svg>
      );
    case "jpg":
    case "jpeg":
    case "png":
    case "gif":
      return (
        <svg
          className="h-6 w-6 text-yellow-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <rect
            width="20"
            height="24"
            x="2"
            y="0"
            fill="#fff"
            stroke="#fbbf24"
            strokeWidth="2"
          />
          <circle cx="8" cy="15" r="2" fill="#fbbf24" />
          <rect x="12" y="9" width="8" height="6" fill="#fbbf24" />
        </svg>
      );
    case "zip":
    case "rar":
    case "7z":
      return (
        <svg
          className="h-6 w-6 text-fuchsia-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <rect
            width="20"
            height="24"
            x="2"
            y="0"
            fill="#fff"
            stroke="#a21caf"
            strokeWidth="2"
          />
          <rect x="6" y="10" width="12" height="2" fill="#a21caf" />
          <text
            x="12"
            y="19"
            fontSize="10"
            textAnchor="middle"
            fill="#a21caf"
            fontWeight="bold"
          >
            ZIP
          </text>
        </svg>
      );
    case "doc":
    case "docx":
      return (
        <svg
          className="h-6 w-6 text-blue-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <rect
            width="20"
            height="24"
            x="2"
            y="0"
            fill="#fff"
            stroke="#2563eb"
            strokeWidth="2"
          />
          <text
            x="12"
            y="17"
            fontSize="10"
            textAnchor="middle"
            fill="#2563eb"
            fontWeight="bold"
          >
            DOC
          </text>
        </svg>
      );
    case "xls":
    case "xlsx":
      return (
        <svg
          className="h-6 w-6 text-green-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <rect
            width="20"
            height="24"
            x="2"
            y="0"
            fill="#fff"
            stroke="#16a34a"
            strokeWidth="2"
          />
          <text
            x="12"
            y="17"
            fontSize="10"
            textAnchor="middle"
            fill="#16a34a"
            fontWeight="bold"
          >
            XLS
          </text>
        </svg>
      );
    case "ppt":
    case "pptx":
      return (
        <svg
          className="h-6 w-6 text-orange-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <rect
            width="20"
            height="24"
            x="2"
            y="0"
            fill="#fff"
            stroke="#ea580c"
            strokeWidth="2"
          />
          <text
            x="12"
            y="17"
            fontSize="10"
            textAnchor="middle"
            fill="#ea580c"
            fontWeight="bold"
          >
            PPT
          </text>
        </svg>
      );
    case "mp4":
    case "mov":
    case "avi":
      return (
        <svg
          className="h-6 w-6 text-teal-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <rect
            width="20"
            height="24"
            x="2"
            y="0"
            fill="#fff"
            stroke="#14b8a6"
            strokeWidth="2"
          />
          <polygon points="10,8 17,12 10,16" fill="#14b8a6" />
        </svg>
      );
    case "js":
    case "ts":
    case "tsx":
    case "json":
    case "py":
      return (
        <svg
          className="h-6 w-6 text-gray-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <rect
            width="20"
            height="24"
            x="2"
            y="0"
            fill="#fff"
            stroke="#6b7280"
            strokeWidth="2"
          />
          <text
            x="12"
            y="17"
            fontSize="10"
            textAnchor="middle"
            fill="#6b7280"
            fontWeight="bold"
          >
            &lt;/&gt;
          </text>
        </svg>
      );
    default:
      // generic file
      return (
        <svg
          className="h-6 w-6 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <rect
            width="20"
            height="24"
            x="2"
            y="0"
            fill="#f3f4f6"
            stroke="#d1d5db"
            strokeWidth="2"
          />
          <path d="M6,8 h12" strokeWidth="1" stroke="#9ca3af" />
        </svg>
      );
  }
}
