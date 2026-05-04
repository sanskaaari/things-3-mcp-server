import * as z from 'zod/v4';
import server from './init';
import { Date as date } from '../tools/init';

const getDateInputSchema = z
  .object({})
  .describe('Input schema for getDate - no parameters');

server.registerTool(
  'getDate',
  {
    description: 'Get the current date',
    inputSchema: getDateInputSchema,
  },
  async () => {
    const currentDate = date.getDate();
    return {
      content: [
        {
          type: 'text',
          text: `The current date is: ${currentDate}`,
        },
      ],
    };
  },
);
