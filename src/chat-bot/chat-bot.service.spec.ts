import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { ChatRequestDto } from './dto/chat-request.dto';
import { ChatResponseDto } from './dto/chat-response.dto';

@Injectable()
export class ChatBotService {
  private readonly logger = new Logger(ChatBotService.name);
  private genAI: GoogleGenerativeAI;
  private model: GenerativeModel;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not defined in environment variables');
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  async chat(chatRequest: ChatRequestDto): Promise<ChatResponseDto> {
    try {
      this.logger.log(
        `Processing chat request: ${chatRequest.message.substring(0, 50)}...`,
      );

      const result = await this.model.generateContent(chatRequest.message);
      const response = await result.response;
      const text = response.text();

      this.logger.log('Chat response generated successfully');

      return {
        message: text,
        timestamp: new Date(),
      };
    } catch (error) {
      this.logger.error('Error generating chat response', error);
      throw error;
    }
  }

  async chatWithHistory(
    messages: Array<{ role: string; content: string }>,
  ): Promise<ChatResponseDto> {
    try {
      this.logger.log('Processing chat with history');

      const chat = this.model.startChat({
        history: messages.slice(0, -1).map((msg) => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }],
        })),
      });

      const lastMessage = messages[messages.length - 1];
      const result = await chat.sendMessage(lastMessage.content);
      const response = await result.response;
      const text = response.text();

      return {
        message: text,
        timestamp: new Date(),
      };
    } catch (error) {
      this.logger.error('Error in chat with history', error);
      throw error;
    }
  }

  async streamChat(message: string): Promise<AsyncGenerator<string>> {
    try {
      const result = await this.model.generateContentStream(message);

      async function* generateChunks() {
        for await (const chunk of result.stream) {
          const text = chunk.text();
          yield text;
        }
      }

      return generateChunks();
    } catch (error) {
      this.logger.error('Error in stream chat', error);
      throw error;
    }
  }
}
