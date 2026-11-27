import express from 'express';
const app = express();

app.use(express.json());

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const store = new Map([
  [
    'ef0cc20d-2166-4110-8462-c4b117fbe254',
    {
      id: 'ef0cc20d-2166-4110-8462-c4b117fbe254',
      service: 'chilli',
      status: 'active',
      payload: { enabled: true, version: '1.0.0' },
      updated_at: new Date().toISOString()
    }
  ]
]);

app.get('/v1/chilli/:id', (req, res) => {
  const { id } = req.params;
  if (!UUID_REGEX.test(id)) return res.status(400).json({ error: 'Invalid UUIDv4' });
  const record = store.get(id);
  if (!record) return res.status(404).json({ error: 'UUID not found' });
  res.status(200).json(record);
});

app.post('/v1/chilli/:id', (req, res) => {
  const { id } = req.params;
  if (!UUID_REGEX.test(id)) return res.status(400).json({ error: 'Invalid UUIDv4' });
  const record = {
    id,
    service: 'chilli',
    status: req.body.status || 'created',
    payload: req.body.payload || {},
    updated_at: new Date().toISOString()
  };
  store.set(id, record);
  res.status(201).json(record);
});

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: sans-serif; padding: 16px; }
        button { padding: 12px 16px; font-size: 16px; margin-right: 8px; }
        pre { background: #f4f4f4; padding: 12px; border-radius: 6px; overflow-x: auto; }
      </style>
    </head>
    <body>
      <h3>cn-chilli</h3>
      <button onclick="sendGet()">GET (200)</button>
      <button onclick="sendPost()">POST (201)</button>
      <pre id="output">Click something already!</pre>

      <script>
        const GET_UUID = 'ef0cc20d-2166-4110-8462-c4b117fbe254';
        const POST_UUID = 'cd6198e3-9d25-4579-85fa-b021e442a245';

        async function sendGet() {
          const res = await fetch('/v1/chilli/' + GET_UUID);
          const data = await res.json();
          document.getElementById('output').textContent =
            'GET Status: ' + res.status + '\\n' + JSON.stringify(data, null, 2);
        }

        async function sendPost() {
          const res = await fetch('/v1/chilli/' + POST_UUID, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              status: 'synced',
              payload: { enabled: true, count: 42 }
            })
          });
          const data = await res.json();
          document.getElementById('output').textContent =
            'POST Status: ' + res.status + '\\n' + JSON.stringify(data, null, 2);
        }
      </script>
    </body>
    </html>
  `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(\`cn-chilli running on port \${PORT}\`);
});
