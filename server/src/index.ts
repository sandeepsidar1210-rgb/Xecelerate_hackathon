import { createServer } from 'http';
import app from './web/app';

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 8080;

const server = createServer(app);

server.listen(PORT, () => {
  console.log(`Monitoring backend listening on http://localhost:${PORT}`);
});

