import * as z from 'zod/v4';
import server from './init';
import { Area as things } from '../tools/init';

type addAreaInput = {
  name: string;
  tags?: string[];
};

const addAreaInputSchema = z.object({
  name: z.string().describe('The name of the Area'),
  tags: z.array(z.string()).describe('Tags to associate with the Area').optional(),
});

server.registerTool(
  'addArea',
  {
    description: 'Add an Area to Things 3',
    inputSchema: addAreaInputSchema,
  },
  async (input: addAreaInput) => {
    try {
      await things.addArea({
        name: input.name,
        tags: input.tags,
      });
      return {
        content: [
          {
            type: 'text',
            text: `Area "${input.name}" has been added to Things 3.`,
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: 'text',
            text: `Error adding Area: ${error.message}`,
          },
        ],
      };
    }
  },
);

const getAreaInputSchema = z
  .object({})
  .describe('Input schema for getAreas - currently no parameters');

server.registerTool(
  'getAreas',
  {
    description: 'Get areas from Things 3',
    inputSchema: getAreaInputSchema,
  },
  async () => {
    try {
      const areas = await things.getAreas();
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(areas, null, 2),
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: 'text',
            text: `Error getting Area: ${error.message}`,
          },
        ],
      };
    }
  },
);
