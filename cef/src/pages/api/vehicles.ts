import type { APIRoute } from 'astro';
import fs from 'fs';
import path from 'path';

export const GET: APIRoute = async () => {
  try {
    const serverDir = path.join(process.cwd(), '..');
    const batches = [];
    
    // Read all vehicle batch files
    for (let i = 1; i <= 5; i++) {
      const filePath = path.join(serverDir, `vehicles_gta_batch_${i}.json`);
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, 'utf-8');
        const vehicles = JSON.parse(data);
        batches.push(...vehicles);
      }
    }
    
    return new Response(JSON.stringify(batches), {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('Error loading vehicle batches:', error);
    return new Response(JSON.stringify({ error: 'Failed to load vehicles' }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }
};
