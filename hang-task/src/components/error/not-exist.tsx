interface Props {
  type: "task" | "user";
}

export default function NotExist({ type }: Props) {
  const name = type[0].toUpperCase() + type.slice(1, type.length);

  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-muted-foreground">
          {name} not found
        </h1>
        <p className="text-muted-foreground mt-2">The {type} does not exist.</p>
      </div>
    </div>
  );
}
