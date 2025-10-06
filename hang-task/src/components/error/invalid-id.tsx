interface Props {
  type: "task" | "user";
}

export default function InvalidId({ type }: Props) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-muted-foreground">
          Invalid {type} ID
        </h1>
        <p className="text-muted-foreground mt-2">
          The provided {type} ID is not valid.
        </p>
      </div>
    </div>
  );
}
