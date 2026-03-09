import OpenAI from "openai";

const apiKey = '0757a704-8907-4d70-ac4d-2c2fd2d408db';
const baseURL = 'https://ark.cn-beijing.volces.com/api/v3';

const openai = new OpenAI({
  baseURL: baseURL,
  apiKey: apiKey,
});

async function test() {
  try {
    const response = await openai.chat.completions.create({
      model: 'Doubao_scene_SLM_Doubao_realtime_voice_model2000000650693446978',
      messages: [
        { role: 'user', content: 'hello' }
      ],
    });

    console.log(response.choices[0].message.content);
  } catch (e: any) {
    console.error(e.message);
    if (e.response) {
      console.error(e.response.data);
    }
  }
}

test();
