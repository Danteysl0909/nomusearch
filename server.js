import { createServer } from 'http';
import handler from './lib/app.js';
const port = process.env.PORT || 3000;
createServer(handler).listen(port, () => console.log(`nomusearch listening on http://localhost:${port}`));
