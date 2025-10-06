import {
  Select,
  SelectContent,
  SelectItem,
  SelectProps,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SelectTaskType({
  id,
  ...props
}: SelectProps & { id?: string }) {
  return (
    <Select {...props}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="Table of Contents">Table of Contents</SelectItem>
        <SelectItem value="Executive Summary">Executive Summary</SelectItem>
        <SelectItem value="Technical Approach">Technical Approach</SelectItem>
        <SelectItem value="Design">Design</SelectItem>
        <SelectItem value="Capabilities">Capabilities</SelectItem>
        <SelectItem value="Focus Documents">Focus Documents</SelectItem>
        <SelectItem value="Narrative">Narrative</SelectItem>
        <SelectItem value="Cover Page">Cover Page</SelectItem>
      </SelectContent>
    </Select>
  );
}
