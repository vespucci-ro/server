import fs from 'fs';
import path from 'path';
export { renderers } from '../../renderers.mjs';

const GET = async () => {
  try {
    const serverDir = path.join(process.cwd(), "..");
    const batches = [];
    for (let i = 1; i <= 5; i++) {
      const filePath = path.join(serverDir, `vehicles_gta_batch_${i}.json`);
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, "utf-8");
        const vehicles = JSON.parse(data);
        batches.push(...vehicles);
      }
    }
    return new Response(JSON.stringify(batches), {
      status: 200,
      headers: {
        "Content-Type": "application/json"
      }
    });
  } catch (error) {
    console.error("Error loading vehicle batches:", error);
    return new Response(JSON.stringify({ error: "Failed to load vehicles" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json"
      }
    });
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
