import OpenAI from "openai";

export interface VocabularyItem {
  word: string;
  partOfSpeech: string;
  meaning: string;
  frequency: 'high' | 'medium' | 'low';
  level: 'CET-4' | 'CET-6' | 'Other';
  otherForms: string[];
  exampleSentence: string;
}

const getClient = () => {
  const apiKey = localStorage.getItem('apiKey') || '0757a704-8907-4d70-ac4d-2c2fd2d408db';
  const baseURL = localStorage.getItem('baseURL') || 'https://ark.cn-beijing.volces.com/api/v3';
  
  return new OpenAI({
    baseURL: baseURL,
    apiKey: apiKey,
    dangerouslyAllowBrowser: true
  });
};

const getModel = () => {
  const model = localStorage.getItem('selectedModel');
  if (model === 'Doubao_scene_SLM_Doubao_realtime_voice_model2000000650693446978') {
    return 'doubao-seed-2-0-pro-260215';
  }
  return model || 'doubao-seed-2-0-pro-260215';
};

export async function streamTranslation(text: string, onChunk: (chunk: string, reasoningChunk: string) => void): Promise<string> {
  const openai = getClient();
  const response = await openai.chat.completions.create({
    model: getModel(),
    messages: [{ role: "user", content: `请将以下英文课文翻译成高质量的中文。只需输出翻译结果，不要任何多余的解释。\n\n${text}` }],
    stream: true,
  });

  let fullText = "";
  for await (const chunk of response) {
    const content = chunk.choices[0]?.delta?.content || "";
    const reasoning = (chunk.choices[0]?.delta as any)?.reasoning_content || "";
    fullText += content;
    onChunk(content, reasoning);
  }
  return fullText;
}

export async function extractVocabulary(text: string): Promise<VocabularyItem[]> {
  const openai = getClient();
  const prompt = `请提取以下英文课文中近几年来高频考察的四六级词汇。
以JSON格式输出，包含一个键 "vocabulary"，其值为数组。
每个对象包含：
- "word": 英文单词
- "partOfSpeech": 词性
- "meaning": 中文释义
- "frequency": 考频 (必须是 "high", "medium", 或 "low")
- "level": 词汇级别 (必须是 "CET-4", "CET-6", 或 "Other")
- "otherForms": 其他形式的数组 (如过去式、名词形式等，如果没有则为空数组)
- "exampleSentence": 结合"大学工程造价专业"给出的英文例句及中文翻译 (例如: "The estimated cost of the project is... (该项目的估算造价是...)")

课文内容：
${text}`;

  try {
    const response = await openai.chat.completions.create({
      model: getModel(),
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const content = response.choices[0].message.content || "{}";
    // Robust JSON parsing in case the model returns markdown code blocks
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : content;
    return JSON.parse(jsonStr).vocabulary || [];
  } catch (error) {
    console.error("Error extracting vocabulary:", error);
    throw new Error("Failed to extract vocabulary.");
  }
}

export async function findTranslationMatch(fullEnglish: string, fullChinese: string, selectedEnglish: string): Promise<string> {
  const openai = getClient();
  const prompt = `给定英文原文、完整的中文翻译以及用户选中的部分英文句子。
请从完整的中文翻译中，提取出与选中英文完全对应的中文子串。
要求：
1. 只输出该中文子串，不要任何其他内容。
2. 必须是原翻译中原封不动的连续文字，不能自己重新翻译。

英文原文：${fullEnglish}
完整中文翻译：${fullChinese}
选中的英文：${selectedEnglish}`;

  try {
    const response = await openai.chat.completions.create({
      model: getModel(),
      messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content?.trim() || "";
  } catch (error) {
    console.error("Error matching translation:", error);
    return "";
  }
}

export async function streamVoiceChat(
  messages: { role: "user" | "assistant" | "system", content: string }[],
  onChunk: (contentChunk: string) => void
): Promise<void> {
  const openai = getClient();
  try {
    const response = await openai.chat.completions.create({
      model: getModel(),
      messages: messages,
      stream: true,
    });

    for await (const chunk of response) {
      const content = chunk.choices[0]?.delta?.content || "";
      if (content) {
        onChunk(content);
      }
    }
  } catch (error) {
    console.error("Error in streamVoiceChat:", error);
    throw error;
  }
}

export async function streamChatWithAssistant(
  messages: { role: "user" | "assistant" | "system", content: string }[],
  onChunk: (contentChunk: string, reasoningChunk: string) => void
): Promise<void> {
  const openai = getClient();
  try {
    const response = await openai.chat.completions.create({
      model: getModel(),
      messages: [
        { 
          role: "system", 
          content: "你是一个全能的AI助手。请以正常大语言模型的模式回答用户的所有问题，提供专业、准确、有帮助的回答。" 
        },
        ...messages
      ],
      stream: true,
    });

    for await (const chunk of response) {
      const content = chunk.choices[0]?.delta?.content || "";
      const reasoning = (chunk.choices[0]?.delta as any)?.reasoning_content || "";
      onChunk(content, reasoning);
    }
  } catch (error) {
    console.error("Error chatting with assistant:", error);
    throw new Error("Failed to get response from assistant.");
  }
}

export async function streamExerciseAnalysis(
  exerciseText: string,
  onChunk: (contentChunk: string, reasoningChunk: string) => void
): Promise<void> {
  const openai = getClient();
  try {
    const response = await openai.chat.completions.create({
      model: 'deepseek-r1-250528', // Using the specific model requested by the user
      messages: [
        { 
          role: "system", 
          content: "你是一个专业的英语老师。请对用户提供的英语习题进行详细解析。首先给出正确答案，然后对每一道题目进行详细的分析和讲解。请务必使用中文进行解答和解析。" 
        },
        { role: "user", content: exerciseText }
      ],
      stream: true,
    });

    for await (const chunk of response) {
      const content = chunk.choices[0]?.delta?.content || "";
      const reasoning = (chunk.choices[0]?.delta as any)?.reasoning_content || "";
      onChunk(content, reasoning);
    }
  } catch (error) {
    console.error("Error analyzing exercise:", error);
    throw new Error("Failed to analyze exercise.");
  }
}
