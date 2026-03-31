import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TasksGateway } from './tasks.gateway';
import { CreateTaskDto, UpdateTaskDto } from './tasks.dto';
import { TaskStatus } from '../common/enums';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private tasksGateway: TasksGateway,
  ) {}

  async findAll(userId: number) {
    return this.prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: number, dto: CreateTaskDto) {
    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        userId,
      },
    });
    this.tasksGateway.emitTaskCreated(task);
    return task;
  }

  async update(userId: number, taskId: number, dto: UpdateTaskDto) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');
    if (task.userId !== userId) throw new ForbiddenException('Access denied');

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: dto,
    });

    if (dto.status) {
      this.tasksGateway.emitTaskUpdated({
        taskId: updated.id,
        status: updated.status as TaskStatus,
        timestamp: new Date().toISOString(),
        userId,
      });
    }

    return updated;
  }

  async remove(userId: number, taskId: number) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');
    if (task.userId !== userId) throw new ForbiddenException('Access denied');

    await this.prisma.task.delete({ where: { id: taskId } });
    this.tasksGateway.emitTaskDeleted(taskId, userId);
    return { message: 'Task deleted' };
  }
}
