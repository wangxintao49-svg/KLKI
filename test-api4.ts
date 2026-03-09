import OpenAI from "openai";

const apiKey = '0757a704-8907-4d70-ac4d-2c2fd2d408db';
const baseURL = 'https://ark.cn-beijing.volces.com/api/v3';

const openai = new OpenAI({
  baseURL: baseURL,
  apiKey: apiKey,
});

async function test() {
  try {
    const response = await openai.models.list();
    console.log(response.data.map(m => m.id).join('\n'));
  } catch (e: any) {
    console.error(e.message);
  }
}

test();
