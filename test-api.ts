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
        { role: 'system', content: '你是一个友好的英语口语练习伙伴。请用简短、自然的英语与我对话，帮助我练习口语。' },
        { role: 'user', content: 'hello' }
      ],
      stream: true,
    });

    for await (const chunk of response) {
      console.log(chunk.choices[0]?.delta?.content);
    }
  } catch (e: any) {
    console.error(e.message);
    if (e.response) {
      console.error(e.response.data);
    }
  }
}

test();
