'use strict';
// E3 本地夹具 HTTP 服务器：只监听 127.0.0.1 随机端口，仅提供本地夹具页/接口；不访问外网。
// 与既有 tools/fixtures/fixture-server.cjs（8898 端口）互不影响。

const http = require('http');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;

const ROUTES = {
  '/api/sycm-keywords.json': { file: 'sycm-keywords.json', type: 'application/json; charset=utf-8' },
  '/api/sycm-market-rank.json': { file: 'sycm-market-rank.json', type: 'application/json; charset=utf-8' },
  '/api/taobao-sales-top.json': { file: 'taobao-sales-top.json', type: 'application/json; charset=utf-8' },
  '/api/sku-raw.json': { file: 'sku-raw.json', type: 'application/json; charset=utf-8' },
  '/api/reference-detail.json': { file: 'reference-detail.json', type: 'application/json; charset=utf-8' },
  '/pages/collector-network.html': { file: 'collector-network.html', type: 'text/html; charset=utf-8' },
  '/pages/collector-verify.html': { file: 'collector-verify.html', type: 'text/html; charset=utf-8' },
  '/pages/collector-login.html': { file: 'collector-login.html', type: 'text/html; charset=utf-8' },
  '/pages/reference-detail.html': { file: 'reference-detail.html', type: 'text/html; charset=utf-8' }
};

function start(port = 0) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let pathname = '/';
      try {
        pathname = new URL(req.url || '/', 'http://127.0.0.1').pathname;
      } catch (e) {
        pathname = '/';
      }
      const route = ROUTES[pathname];
      if (!route) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('not found');
        return;
      }
      fs.readFile(path.join(DIR, route.file), (err, buf) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('fixture read failed');
          return;
        }
        res.writeHead(200, { 'Content-Type': route.type, 'Content-Length': buf.length });
        res.end(buf);
      });
    });
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      resolve({
        url: 'http://127.0.0.1:' + actualPort,
        port: actualPort,
        close: () => new Promise((res2) => server.close(() => res2()))
      });
    });
  });
}

module.exports = { start, ROUTES };
