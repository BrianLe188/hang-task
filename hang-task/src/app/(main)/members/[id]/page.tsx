import { getUser } from "@/actions/user";
import InvalidId from "@/components/error/invalid-id";
import NotExist from "@/components/error/not-exist";
import MemberForm from "@/components/member-form";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const userId = parseInt(id);

  if (isNaN(userId)) {
    return <InvalidId type="user" />;
  }

  const user = await getUser(userId);

  if (!user) {
    return <NotExist type="user" />;
  }

  return <MemberForm initialData={user} />;
}
