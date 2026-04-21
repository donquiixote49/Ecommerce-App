import express from "express";
import { bootStrap } from "./src/appController.js";

const app = express();
const port = process.env.PORT;

await bootStrap(app, express);

app.listen(3000, () => {
  console.log(`E-commerce app is listening on port ${port}`);
});
