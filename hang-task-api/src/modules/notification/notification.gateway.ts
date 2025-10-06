import {
  ConnectedSocket,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Namespace, Socket } from 'socket.io';
import { NotificationService } from './notification.service';

@WebSocketGateway({
  namespace: '/notifications',
  cors: {
    origin: '*',
  },
  transports: ['websocket'],
})
export class NotificationGateway {
  constructor(private readonly notificationService: NotificationService) {}

  @WebSocketServer()
  namespace: Namespace;

  private readonly connectedClients = new Map<number, string>();

  handleConnection(@ConnectedSocket() client: Socket) {
    const userId = Number(client.handshake.query.userId);

    if (userId) {
      this.connectedClients.set(userId, client.id);
      console.log(
        `User ${userId} connected notifications with socket ID: ${client.id}`,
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
          `User ${userId} disconnected. Notification Socket ID: ${client.id}`,
        );
        break;
      }
    }
  }

  getSocketId(userId: number) {
    return this.connectedClients.get(userId);
  }

  namespaceEmitTo(socketId: string) {
    return this.namespace.to(socketId);
  }

  async sendNotification(
    userId: number,
    event: string,
    data: { template: string; extra: object },
  ) {
    const socketId = this.getSocketId(userId);

    if (socketId) {
      const payload = {
        receiverId: userId,
        template: data.template,
        extra: data.extra,
      };

      const notification =
        await this.notificationService.createNotification(payload);

      this.namespaceEmitTo(socketId).emit(event, notification);

      console.log(
        `Event "${event}" sent to User ${userId} via socket ${socketId}`,
      );
    } else {
      console.log(`User ${userId} is not currently connected.`);
    }
  }
}
