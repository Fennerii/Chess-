//Web server side using express

import express from 'express';

const app = express();
const PORT = 3000;
//creates app ^

app.use(express.json());
//allows json reading
app.use(express.static('client'))

//confirms running
app.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
    console.log(`Up and Running at ${PORT}`)
    console.log(`http://localhost:${PORT}`)
});
//starter



