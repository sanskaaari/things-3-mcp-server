import * as z from 'zod/v4';
import server from './init';
import { Project as things } from '../tools/init';

type addProjectInput = {
  name: string;
  notes?: string;
  deadline?: string;
  tags?: string[];
  area?: string;
};

const addProjectInputSchema = z.object({
  name: z.string().describe('The name of the Project'),
  notes: z.string().describe('Additional notes for the Project').optional(),
  deadline: z.string()
      .describe("Deadline datetime for the task (e.g., 'May 5, 2026 5:00 PM')")
      .optional(),
  tags: z.array(z.string()).describe('Tags to associate with the Project').optional(),
    area: z.string().describe('Area to add the Project to').optional(),
});

server.registerTool(
  'addProject',
  {
    description: 'Add a Project to Things 3',
    inputSchema: addProjectInputSchema,
  },
  async (input: addProjectInput) => {
    try {
      await things.addProject({
        name: input.name,
        notes: input.notes,
        deadline: input.deadline,
        tags: input.tags,
        area: input.area,
      });
      return {
        content: [
          {
            type: 'text',
            text: `Project "${input.name}" has been added to Things 3.`,
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: 'text',
            text: `Error adding Project: ${error.message}`,
          },
        ],
      };
    }
  },
);

const getProjectInputSchema = z
  .object({
    name: z.string().describe('Optional name filter to find specific Projects').optional(),
  })
  .describe('Input schema for getProjects - optional name filter');

server.registerTool(
  'getProjects',
  {
    description: 'Get Projects from Things 3',
    inputSchema: getProjectInputSchema,
  },
  async (input: { name?: string }) => {
    try {
      const projects = await things.getProjects({
        name: input.name,
      });
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(projects, null, 2),
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: 'text',
            text: `Error getting Projects: ${error.message}`,
          },
        ],
      };
    }
  },
);
