import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { TaskStatus } from '../common/enums';

export interface TaskUpdatedEvent {
  taskId: number;
  status: TaskStatus;
  timestamp: string;
  userId: number;
}

@WebSocketGateway({
  cors: {
    origin: 'http://localhost:3000',
    credentials: true,
  },
})
export class TasksGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('TasksGateway');

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  emitTaskUpdated(event: TaskUpdatedEvent) {
    this.server.emit('task:updated', event);
  }

  emitTaskCreated(task: any) {
    this.server.emit('task:created', task);
  }

  emitTaskDeleted(taskId: number, userId: number) {
    this.server.emit('task:deleted', { taskId, userId, timestamp: new Date().toISOString() });
  }
}
