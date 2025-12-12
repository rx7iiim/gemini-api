import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class ChatRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10000)
  message: string;
}
