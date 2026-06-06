const express = require('express');
const app = express();
const port = 9090;

app.use(express.static('public'));

app.listen(port, function () {
    console.log('Server running at http://localhost:' + port + '/');
});