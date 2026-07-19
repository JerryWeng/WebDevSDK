import express from "express";
import cors from "cors";
import { menuItemsRouter } from "./routes/menuItems";
import "./db";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json());

app.use("/menu-items", menuItemsRouter);

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`backend listening on http://localhost:${PORT}`);
});
