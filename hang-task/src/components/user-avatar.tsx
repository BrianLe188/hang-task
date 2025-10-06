import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn, getInitials, getStaticFilePath } from "@/lib/utils";

interface Props {
  src?: string;
  name: string;
  className?: string;
}

export default function UserAvatar({ src, name, className }: Props) {
  let imagePath = src;

  if (imagePath) {
    try {
      new URL(imagePath);
    } catch {
      imagePath = getStaticFilePath(imagePath);
    }
  }

  return (
    <Avatar className={cn("h-8 w-8 rounded-full", className)}>
      {src && <AvatarImage src={imagePath} alt={name} />}
      <AvatarFallback className="rounded-lg">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
