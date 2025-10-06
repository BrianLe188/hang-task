import { SerializedEditorState } from "lexical";
import { Editor } from "./blocks/editor-x/editor";

export const initialValue = {
  root: {
    children: [
      {
        children: [
          {
            detail: 0,
            format: 0,
            mode: "normal",
            style: "",
            text: "",
            type: "text",
            version: 1,
          },
        ],
        direction: "ltr",
        format: "",
        indent: 0,
        type: "paragraph",
        version: 1,
      },
    ],
    direction: "ltr",
    format: "",
    indent: 0,
    type: "root",
    version: 1,
  },
} as unknown as SerializedEditorState;

interface ContentEditorProps {
  value?: string;
  onChange?: (value: string) => void;
}

export default function ContentEditor({ value, onChange }: ContentEditorProps) {
  const handleChange = (newState: SerializedEditorState) => {
    if (onChange) {
      onChange(JSON.stringify(newState));
    }
  };

  return (
    <Editor
      editorSerializedState={value ? JSON.parse(value) : initialValue}
      onSerializedChange={handleChange}
    />
  );
}
