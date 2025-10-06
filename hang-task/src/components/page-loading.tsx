import { Spinner } from "@/components/ui/shadcn-io/spinner";

export default function PageLoading() {
  return (
    <div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2">
      <Spinner variant="bars" size={100} />
    </div>
  );
}
