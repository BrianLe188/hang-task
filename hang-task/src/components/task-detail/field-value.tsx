import { Icon } from "@tabler/icons-react";
import { PropsWithChildren } from "react";

interface Props {
  name: string;
  icon: Icon;
}

export default function FieldValue({
  name,
  children,
  ...props
}: Props & PropsWithChildren) {
  return (
    <div className="grid grid-cols-5 gap-5 min-h-10 items-center">
      <div className="flex col-span-2 items-center gap-2">
        {<props.icon size={15} className="text-gray-400" />}
        <p className="text-sm font-semibold">{name}</p>
      </div>
      <div className="col-span-3">{children}</div>
    </div>
  );
}
