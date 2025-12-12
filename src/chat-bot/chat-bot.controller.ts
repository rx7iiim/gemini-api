import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { ChatService } from './chat-bot.service';
import { ChatRequestDto } from './dto/chat-request.dto';
import { ChatWithHistoryDto } from './dto/chat-with-history.dto';
import { ChatResponseDto } from './dto/chat-response.dto';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';

@Controller('chat-bot')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  async chat(@Body() chatRequest: ChatRequestDto): Promise<ChatResponseDto> {
    try {
      return await this.chatService.chat(chatRequest);
    } catch (error) {
      throw new HttpException(
        'Failed to generate chat response',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('with-history')
  async chatWithHistory(
    @Body() chatWithHistoryDto: ChatWithHistoryDto,
  ): Promise<ChatResponseDto> {
    try {
      return await this.chatService.chatWithHistory(
        chatWithHistoryDto.messages,
      );
    } catch (error) {
      throw new HttpException(
        'Failed to generate chat response with history',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Sse('stream')
  async streamChat(
    @Body() chatRequest: ChatRequestDto,
  ): Promise<Observable<MessageEvent>> {
    try {
      const stream = await this.chatService.streamChat(chatRequest.message);

      return from(this.asyncGeneratorToArray(stream)).pipe(
        map(
          (chunk) =>
            ({
              data: chunk,
            }) as MessageEvent,
        ),
      );
    } catch (error) {
      throw new HttpException(
        'Failed to stream chat response',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private async asyncGeneratorToArray(
    generator: AsyncGenerator<string>,
  ): Promise<string[]> {
    const chunks: string[] = [];
    for await (const chunk of generator) {
      chunks.push(chunk);
    }
    return chunks;
  }
}
