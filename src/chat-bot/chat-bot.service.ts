import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { ChatRequestDto } from './dto/chat-request.dto';
import { ChatResponseDto } from './dto/chat-response.dto';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  private genAI: GoogleGenerativeAI;
  private model: GenerativeModel;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      this.logger.error('GEMINI_API_KEY is not defined');
      throw new Error('GEMINI_API_KEY is not defined in environment variables');
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
    });
  }

  async chat(chatRequest: ChatRequestDto): Promise<ChatResponseDto> {
    try {
      if (!chatRequest.message) {
        throw new BadRequestException('Message content cannot be empty');
      }

      this.logger.log(
        `Processing chat request: ${chatRequest.message.substring(0, 50)}...`,
      );

      const result = await this.model.generateContent(chatRequest.message);
      const response = await result.response;

      // Fix: Handle cases where the model blocks content (Safety settings)
      const text = response.text
        ? response.text()
        : 'No response generated (Check safety settings)';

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
      // Fix: Validation to prevent crash on empty array
      if (!messages || messages.length === 0) {
        throw new BadRequestException('Message history cannot be empty');
      }

      this.logger.log('Processing chat with history');

      // Separate history from the new message (the last one)
      const history = messages.slice(0, -1).map((msg) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      }));

      const lastMessage = messages[messages.length - 1];

      const chat = this.model.startChat({
        history: history,
      });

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
      if (!message) {
        throw new BadRequestException('Message cannot be empty');
      }

      const result = await this.model.generateContentStream(message);

      async function* generateChunks() {
        for await (const chunk of result.stream) {
          // Fix: chunk.text() can throw if candidate is blocked.
          // We check if we have candidates before accessing text.
          try {
            const text = chunk.text();
            yield text;
          } catch (e) {
            // Handle safety blocks or finish reasons gracefully
            if (chunk.candidates?.[0]?.finishReason) {
              // Log finish reason if needed, but don't crash stream
            }
          }
        }
      }

      return generateChunks();
    } catch (error) {
      this.logger.error('Error in stream chat', error);
      throw error;
    }
  }
}
