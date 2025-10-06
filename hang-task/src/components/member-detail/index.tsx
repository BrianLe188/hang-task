import { getUser } from "@/actions/user";
import InvalidId from "@/components/error/invalid-id";
import NotExist from "@/components/error/not-exist";
import UserTasksTable from "@/components/todolist/user-tasks-table";
import UserAvatar from "@/components/user-avatar";

interface Props {
  id: number;
}

export default async function MemberDetail({ id }: Props) {
  if (isNaN(id)) {
    return <InvalidId type="user" />;
  }

  const user = await getUser(id);

  if (!user) {
    return <NotExist type="user" />;
  }

  return (
    <div className="space-y-10">
      <div className="flex gap-5">
        <UserAvatar src={user.picture} name={user.name} className="w-32 h-32" />
        <div className="space-y-5 font-semibold text-2xl">
          <div>{user.name}</div>
          <div className="font-normal text-lg text-gray-500">{user.email}</div>
          <div className="font-normal text-lg text-gray-500">{user.phone}</div>
        </div>
      </div>
      <UserTasksTable id={id} data={[]} />
    </div>
  );
}
