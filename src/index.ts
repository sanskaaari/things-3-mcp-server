import server from './server_setup/init';
import './server_setup/task';
import './server_setup/area';
import './server_setup/project';
import './server_setup/tag';
import './server_setup/date';
import logger from './logging/logger';
import { StdioServerTransport } from '@modelcontextprotocol/server';

const main = async () => {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    logger.info('Running Things 3 helper app');
};

main().catch(error => {
  logger.error('Error in main execution:', error);
  process.exit(1);
});
