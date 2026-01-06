const express = require('express');
const os = require('os');
const { Worker } = require('worker_threads');
const client = require('prom-client');

const app = express();

// 1. Create the Prometheus Gauge
// This tracks how many heavy tasks are currently running.
const activeWorkersGauge = new client.Gauge({
  name: 'node_active_workers',
  help: 'Number of active worker threads currently running heavy tasks'
});

// Root Route: Just a quick check to see if the server is up
app.get('/', (req, res) => {
    res.send(`Hello from Server ID: ${os.hostname()}\n`);
});

// Heavy Route: Offloads work to a separate thread
app.get('/heavy', (req, res) => {
    const startTime = new Date().toISOString();
    console.log(`[${startTime}] ⚠️ STARTING heavy task on ${os.hostname()}`);

    // Increment the gauge (We are adding 1 worker)
    activeWorkersGauge.inc();

    // Start the Worker Thread
    // This runs the code in 'worker.js' in a parallel thread
    const worker = new Worker('./worker.js');

    // Listener: When the worker finishes and sends a message back...
    worker.on('message', (msg) => {
        const endTime = new Date().toISOString();
        console.log(`[${endTime}] ✅ FINISHED heavy task on ${os.hostname()}`);
        
        // Decrement the gauge (The worker is done)
        activeWorkersGauge.dec(); 

        // Send the response to the browser ONLY now
        res.send(`Finished heavy task on ${os.hostname()}`);
    });

    // Listener: In case the worker crashes
    worker.on('error', (err) => {
        console.error(err);
        activeWorkersGauge.dec(); // Make sure to decrement even on error
        res.status(500).send("Worker failed");
    });
});

// Metrics Route: Allows Prometheus to scrape our data
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
  } catch (ex) {
    res.status(500).end(ex);
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));