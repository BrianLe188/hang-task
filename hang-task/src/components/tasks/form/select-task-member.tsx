"use client";

import InfiniteScroll from "@/components/ui/infinite-scroll";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectProps,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import UserAvatar from "@/components/user-avatar";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  addMembers,
  changeHasMore,
  changeIsLoading,
  changePage,
  selectMembers,
  selectMembersHasMore,
  selectMembersIsLoading,
  selectMembersPage,
  selectMembersTake,
} from "@/store/slices/member-slice";
import { UserBaseSchemaInfer } from "@/validations/user";
import { IconLoader } from "@tabler/icons-react";
import qs from "query-string";
import { useCallback, memo } from "react";

async function fetchUsers(query: { page?: number; take?: number }) {
  const response = await fetch(`/api/users?${qs.stringify(query)}`);

  const { rows, total, totalPages } = await response.json();

  return {
    rows: (rows as UserBaseSchemaInfer[]).map((item) => ({
      ...item,
      createdAt: new Date(item.createdAt!),
    })),
    total,
    totalPages,
  };
}

export default function SelectTaskMember({
  id,
  placeholder,
  ...props
}: SelectProps & { id?: string; placeholder?: string }) {
  const dispatch = useAppDispatch();

  const members = useAppSelector(selectMembers);
  const page = useAppSelector(selectMembersPage);
  const take = useAppSelector(selectMembersTake);
  const isLoading = useAppSelector(selectMembersIsLoading);
  const hasMore = useAppSelector(selectMembersHasMore);

  const onNext = useCallback(async () => {
    dispatch(changeIsLoading(true));
    try {
      const { rows, totalPages } = await fetchUsers({ page, take });

      if (rows) {
        if (page === totalPages) {
          dispatch(changeHasMore(false));
        }
        dispatch(addMembers(rows));
        dispatch(changePage(page + 1));
      }
    } catch (error) {
      console.error(error);
    } finally {
      dispatch(changeIsLoading(false));
    }
  }, [dispatch, page, take]);

  return (
    <Select {...props}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <InfiniteScroll
          hasMore={hasMore}
          isLoading={isLoading}
          next={onNext}
          threshold={1}
        >
          {members.map((member) => (
            <MemberSelectItem key={member.id} member={member} />
          ))}
          {(hasMore || isLoading) && (
            <div className="flex items-center justify-center flex-1">
              <IconLoader className="animate-spin repeat-infinite" />
            </div>
          )}
        </InfiniteScroll>
      </SelectContent>
    </Select>
  );
}

const MemberSelectItem = memo(({ member }: { member: UserBaseSchemaInfer }) => {
  return (
    <SelectItem key={member.id} value={member.id.toString()}>
      <UserAvatar src={member.picture} name={member.name} />
      {member.name}
    </SelectItem>
  );
});

MemberSelectItem.displayName = "MemberSelectItem";
