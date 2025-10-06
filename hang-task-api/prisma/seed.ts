import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const tasks = [];

async function createTasks() {
  await prisma.task.createMany({
    data: tasks,
  });
}

function main() {
  void createTasks();
}

main();
