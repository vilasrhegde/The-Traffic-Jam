const { parentPort } = require('worker_threads');

let i = 0;
while (i < 1e9) { i++; } 

parentPort.postMessage("done");