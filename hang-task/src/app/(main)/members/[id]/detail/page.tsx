import MemberDetail from "@/components/member-detail";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const taskId = parseInt(id);

  return <MemberDetail id={taskId} />;
}
