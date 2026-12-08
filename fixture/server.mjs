import http from 'node:http';

const port = Number(process.env.TESTPILOT_PORT || 8780);
const page = (fault) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>TestPilot fixture</title><style>
*{box-sizing:border-box}body{margin:0;font:16px Arial,sans-serif;background:#f1f5f9;color:#14233a}main{max-width:760px;margin:60px auto;padding:32px;background:white;border-radius:18px;box-shadow:0 10px 30px #1232}h1{font-size:36px;margin:0 0 12px}p{line-height:1.6}.action{display:inline-block;padding:14px 24px;border:0;border-radius:10px;background:${fault ? '#c62828' : '#245bd6'};color:white;font-weight:bold}#result{margin-top:20px;min-height:24px}</style></head><body><main><h1>Sample workspace</h1><p>Run a simple local workflow and confirm the result.</p><button class="action" id="run">Run workflow</button><p id="result" role="status">Ready</p></main><script>document.getElementById('run').addEventListener('click',()=>{document.getElementById('result').textContent='Workflow complete'})</script></body></html>`;

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  if (request.method === 'GET' && url.pathname === '/health') {
    response.writeHead(200, {'Content-Type':'application/json'}).end('{"ok":true}');
  } else if (request.method === 'GET' && url.pathname === '/') {
    response.writeHead(200, {'Content-Type':'text/html; charset=utf-8'}).end(page(url.searchParams.get('fault') === '1'));
  } else if (request.method === 'GET' && url.pathname === '/api/items') {
    response.writeHead(200, {'Content-Type':'application/json'}).end(JSON.stringify({items:['alpha','beta']}));
  } else if (request.method === 'POST' && url.pathname === '/api/echo') {
    let body = '';
    for await (const chunk of request) {
      body += chunk;
      if (body.length > 4096) {response.writeHead(413).end();return;}
    }
    try {
      const data = JSON.parse(body);
      if (typeof data.message !== 'string' || !data.message.trim()) throw new Error('message required');
      response.writeHead(200, {'Content-Type':'application/json'}).end(JSON.stringify({message:data.message}));
    } catch {
      response.writeHead(400, {'Content-Type':'application/json'}).end('{"error":"invalid message"}');
    }
  } else {
    response.writeHead(404).end();
  }
});

server.listen(port, '127.0.0.1');
