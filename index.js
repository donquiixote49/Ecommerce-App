import express from "express";
import { bootStrap } from "./src/appController.js";

const app = express();
const port = process.env.PORT || 5000;

await bootStrap(app, express);

app.listen(port, () => {
  console.log(`E-commerce app is listening on port ${port}`);
});
