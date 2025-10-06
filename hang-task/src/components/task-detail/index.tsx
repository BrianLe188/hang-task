import { getTask } from "@/actions/task";
import InvalidId from "@/components/error/invalid-id";
import NotExist from "@/components/error/not-exist";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import ActivitiesPanel from "./activities-panel";
import MainDetailPanel from "./main-detail-panel";
import SocketWrapper from "./socket-wrapper";

interface Props {
  id: number;
}

export default async function TaskDetail({ id }: Props) {
  if (isNaN(id)) {
    return <InvalidId type="task" />;
  }

  const task = await getTask(id);

  if (!task) {
    return <NotExist type="task" />;
  }

  return (
    <SocketWrapper>
      <ResizablePanelGroup
        direction="horizontal"
        className="!h-[calc(100vh-120px)]"
      >
        <ResizablePanel
          defaultSize={60}
          minSize={40}
          className="!overflow-y-auto scrollbar-thin [-ms-overflow-style:auto] [scrollbar-width:thin]"
        >
          <MainDetailPanel task={task} />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={40} minSize={40}>
          <ActivitiesPanel task={task} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </SocketWrapper>
  );
}
