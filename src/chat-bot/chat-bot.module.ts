import { Module } from '@nestjs/common';
import { ChatController } from './chat-bot.controller';
import { ChatService } from './chat-bot.service';

@Module({
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatBotModule {}
