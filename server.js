const express = require('express');
const app = express();
const port = 3000;

// Serve static files from public folder
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.send('<h1>Welcome to Bhupendra’s E-Commerce App!</h1>');
});

app.listen(port, '0.0.0.0', () => {
  console.log(`✅ Server running on port ${port}`);
});

