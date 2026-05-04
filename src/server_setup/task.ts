import * as z from 'zod/v4';
import server from './init';
import { Task as things } from '../tools/init';

type ListType = 'Inbox' | 'Today' | 'Upcoming' | 'Anytime' | 'Someday' | 'Logbook' | 'Trash';

type AddTaskInput = {
  title: string;
  notes?: string;
  reminder?: string;
  deadline?: string;
  tags?: string[];
  area?: string;
  project?: string;
  list?: ListType;
};

const addTaskInputSchema = z.object({
  title: z.string().describe('The title of the task'),
  notes: z.string().describe('Additional notes for the task').optional(),
  reminder: z.string()
    .describe("Reminder datetime for the task (e.g., 'May 1, 2026 9:00 AM')")
    .optional(),
  deadline: z.string()
    .describe("Deadline datetime for the task (e.g., 'May 5, 2026 5:00 PM')")
    .optional(),
  tags: z.array(z.string()).describe('Tags to associate with the task').optional(),
  area: z.string().describe('Area to add the Project to (tasks should be rare over here)').optional(),
  project: z.string().describe('Project to add the task to').optional(),
  list: z
    .enum(['Inbox', 'Today', 'Upcoming', 'Anytime', 'Someday', 'Logbook', 'Trash'])
    .describe('Predefined smart lists to add the task to')
    .optional(),
});

server.registerTool(
  'addTask',
  {
    description: 'Add a task to Things 3',
    inputSchema: addTaskInputSchema,
  },
  async (input: AddTaskInput) => {
    try {

      await things.addTask({
        title: input.title,
        notes: input.notes,
        reminder: input.reminder,
        deadline: input.deadline,
        tags: input.tags,
        area: input.area,
        project: input.project,
        list: input.list,
      });
      return {
        content: [
          {
            type: 'text',
            text: `Task "${input.title}" has been added to Things 3.`,
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: 'text',
            text: `Error adding task: ${error.message}`,
          },
        ],
      };
    }
  },
);

type GetTasksInput = {
  area?: string;
  project?: string;
  list?: ListType;
};

const getTasksInputSchema = z.object({
  area: z.string().describe('Area to get tasks from (optional)').optional(),
  project: z.string().describe('Project to get tasks from (optional)').optional(),
  list: z
    .enum(['Inbox', 'Today', 'Upcoming', 'Anytime', 'Someday', 'Logbook', 'Trash'])
    .describe('Predefined lists to get tasks from (optional)')
    .optional(),
});

server.registerTool(
  'getTasks',
  {
    description: 'Get tasks from Things 3',
    inputSchema: getTasksInputSchema,
  },
  async (input: GetTasksInput) => {
    try {
      const tasks = await things.getTasks({
        area: input.area,
        project: input.project,
        list: input.list,
      });
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(tasks, null, 2),
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: 'text',
            text: `Error getting tasks: ${error.message}`,
          },
        ],
      };
    }
  },
);
