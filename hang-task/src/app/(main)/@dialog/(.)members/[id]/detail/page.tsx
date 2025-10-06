import MemberDetailDialog from "@/components/member-detail-dialog";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  return <MemberDetailDialog id={id} />;
}
