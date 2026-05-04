import * as z from 'zod/v4';
import server from './init';
import { Tag as things } from '../tools/init';

const getTagsInputSchema = z.object({}).describe('Input schema for getTags - currently no parameters');

server.registerTool(
  'getTags',
  {
    description: 'Get tags from Things 3',
    inputSchema: getTagsInputSchema,
  },
  async () => {
    try {
      const tags = await things.getTags();
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(tags, null, 2),
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: 'text',
            text: `Error getting tags: ${error.message}`,
          },
        ],
      };
    }
  },
);

const addTagsInputSchema = z.object({
  names: z.array(z.string()).min(0).describe('Tag names to create in Things 3'),
});

server.registerTool(
  'addTags',
  {
    description: 'Add tags to Things 3',
    inputSchema: addTagsInputSchema,
  },
  async (input: { names: string[] }) => {
    try {
      await things.addTags({ names: input.names });
      return {
        content: [
          {
            type: 'text',
            text: `Tags ${input.names.join(', ')} have been added to Things 3.`,
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: 'text',
            text: `Error adding tags: ${error.message}`,
          },
        ],
      };
    }
  },
);