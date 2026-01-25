const express = require("express");
const app = express();

const PORT = process.env.PORT || 9090;

app.get("/", (req, res) => {
  res.send("Servidor Node funcionando 🚀");
});

app.listen(PORT, () => {
  console.log(`Servidor listening on port ${PORT}`);
});
