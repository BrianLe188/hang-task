import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Activity } from '@prisma/client';
import { Namespace, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: '/activities',
  cors: {
    origin: '*',
  },
  transports: ['websocket'],
})
export class ActivityGateway {
  @WebSocketServer()
  namespace: Namespace;

  private readonly connectedClients = new Map<number, string>();

  handleConnection(@ConnectedSocket() client: Socket) {
    const userId = Number(client.handshake.query.userId);

    if (userId) {
      this.connectedClients.set(userId, client.id);
      console.log(
        `User ${userId} connected activities with socket ID: ${client.id}`,
      );
    } else {
      client.disconnect(true);
    }
  }

  handleDisconnect(@ConnectedSocket() client: Socket) {
    for (const [userId, socketId] of this.connectedClients.entries()) {
      if (socketId === client.id) {
        this.connectedClients.delete(userId);
        console.log(
          `User ${userId} disconnected. Activity Socket ID: ${client.id}`,
        );
        break;
      }
    }
  }

  @SubscribeMessage('join-task')
  async handleJoinTask(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { taskId: number },
  ) {
    const { taskId } = data;

    for (const room of client.rooms) {
      if (room !== client.id) {
        await client.leave(room);
      }
    }

    const room = `task_${taskId}`;

    await client.join(room);

    return { event: 'joinedRoom', room };
  }

  namespaceEmitTo(socketId: string) {
    return this.namespace.to(socketId);
  }

  sendActivity(taskId: number, event: string, data: Activity) {
    const room = `task_${taskId}`;
    this.namespaceEmitTo(room).emit(event, data);
  }
}
