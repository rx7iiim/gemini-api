# 🤖 Gemini AI Chatbot with NestJS

A fully functional chatbot API built with NestJS and Google's Gemini AI. This project provides RESTful endpoints for AI-powered conversations with support for both simple chat and conversation history.

## ✨ Features

- 💬 Simple one-off chat messages
- 🔄 Conversational chat with context/history
- 🎯 Auto-detection of available Gemini models
- 📝 Request validation with DTOs
- 🛡️ Comprehensive error handling
- 📊 Detailed logging
- 🎨 Beautiful HTML test interface included
- ⚡ TypeScript support

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Google Gemini API Key

## 🚀 Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd gemini-chatbot
```

### 2. Install dependencies

```bash
npm install
```

Required packages:
```bash
npm install @nestjs/common @nestjs/core @nestjs/config
npm install @google/generative-ai
npm install class-validator class-transformer
npm install rxjs
```

### 3. Get your Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key" or "Get API Key"
4. Copy your API key (starts with `AIzaSy`)

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_actual_api_key_here
PORT=3000
```

**Important:** 
- No spaces or quotes around the API key
- The key should start with `AIzaSy`
- Don't commit this file to version control

### 5. Start the application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The server will start on `http://localhost:3000`

## 📁 Project Structure

```
src/
├── chat/
│   ├── dto/
│   │   ├── chat-request.dto.ts       # Simple chat request DTO
│   │   ├── chat-response.dto.ts      # Chat response DTO
│   │   └── chat-with-history.dto.ts  # History-based chat DTO
│   ├── chat.controller.ts            # REST API endpoints
│   ├── chat.service.ts               # Gemini AI integration logic
│   └── chat.module.ts                # Chat module definition
├── app.module.ts                     # Main application module
└── main.ts                           # Application entry point
```

## 🔌 API Endpoints

### 1. Simple Chat

Send a single message without context.

**Endpoint:** `POST /chat`

**Request:**
```json
{
  "message": "What is TypeScript?"
}
```

**Response:**
```json
{
  "message": "TypeScript is a strongly typed programming language that builds on JavaScript...",
  "timestamp": "2024-12-12T10:30:00.000Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello, how are you?"}'
```

---

### 2. Chat with History

Send messages with conversation context.

**Endpoint:** `POST /chat/with-history`

**Request:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "My name is Alice"
    },
    {
      "role": "assistant",
      "content": "Nice to meet you, Alice!"
    },
    {
      "role": "user",
      "content": "What is my name?"
    }
  ]
}
```

**Response:**
```json
{
  "message": "Your name is Alice, as you told me earlier.",
  "timestamp": "2024-12-12T10:31:00.000Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/chat/with-history \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "My favorite color is blue"},
      {"role": "assistant", "content": "That'\''s great! Blue is a wonderful color."},
      {"role": "user", "content": "What is my favorite color?"}
    ]
  }'
```

---

### 3. Stream Chat (SSE)

Real-time streaming responses (Server-Sent Events).

**Endpoint:** `GET /chat/stream`

**Note:** This endpoint uses Server-Sent Events for streaming responses.

## 🧪 Testing

### Using the HTML Test Interface

1. Open `gemini-chat-test.html` in your browser
2. Make sure your NestJS server is running
3. Start chatting!

**Features:**
- Switch between Simple and History modes
- Beautiful UI with animations
- Real-time messaging
- Error handling

### Using Postman

1. Import the endpoints into Postman
2. Set the request type to `POST`
3. Add `Content-Type: application/json` header
4. Send your request body

### Using cURL

See the cURL examples in the API Endpoints section above.

## 🛠️ Configuration

### Available Gemini Models

The service automatically detects and uses available models. Common models include:

- `gemini-1.5-pro-latest` - Most capable
- `gemini-1.5-flash-latest` - Faster, efficient
- `gemini-1.5-flash` - Fast responses
- `gemini-1.5-pro` - High quality

The service will automatically select the first available model.

### Changing the Model Manually

Edit `chat.service.ts`:

```typescript
this.model = this.genAI.getGenerativeModel({ 
  model: 'gemini-1.5-pro-latest' 
});
```

## 🐛 Troubleshooting

### API Key Invalid Error

```
Error: API key not valid. Please pass a valid API key.
```

**Solutions:**
1. Verify your API key at [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Check that the key in `.env` has no spaces or quotes
3. Restart your NestJS server after updating `.env`
4. Ensure the key starts with `AIzaSy`

### Model Not Found Error

```
Error: models/gemini-pro is not found
```

**Solutions:**
1. The service now auto-detects available models
2. Make sure you're using the latest version of the service code
3. Check your API key has access to Gemini models

### Module Not Found Error

```
Error: Cannot find module '@google/generative-ai'
```

**Solution:**
```bash
npm install @google/generative-ai
```

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**
- Change the port in `.env` or `main.ts`
- Or kill the process using port 3000

## 📚 Additional Scripts

### Check Available Models

Create `check-models.ts` in your project root and run:

```bash
npx ts-node check-models.ts
```

This will list all Gemini models available with your API key.

### Test API Key

Create `test-api-key.ts`:

```typescript
import * as dotenv from 'dotenv';
dotenv.config();

console.log('API Key:', process.env.GEMINI_API_KEY?.substring(0, 10) + '...');
console.log('Key length:', process.env.GEMINI_API_KEY?.length);
```

Run:
```bash
npx ts-node test-api-key.ts
```

## 🔒 Security Best Practices

1. **Never commit `.env` file** - Add it to `.gitignore`
2. **Use environment variables** for sensitive data
3. **Rotate API keys regularly**
4. **Add rate limiting** in production
5. **Validate all inputs** with DTOs
6. **Use HTTPS** in production

## 📦 Production Deployment

### Build the application

```bash
npm run build
```

### Run in production

```bash
npm run start:prod
```

### Environment Variables for Production

Set these environment variables on your hosting platform:

```
GEMINI_API_KEY=your_production_api_key
PORT=3000
NODE_ENV=production
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [NestJS](https://nestjs.com/) - Progressive Node.js framework
- [Google Gemini AI](https://ai.google.dev/) - AI model provider
- [Google Generative AI SDK](https://www.npmjs.com/package/@google/generative-ai)

## 📞 Support

If you encounter any issues:

1. Check the troubleshooting section
2. Review the error logs in your console
3. Verify your API key is valid
4. Ensure all dependencies are installed

## 🔗 Useful Links

- [Google AI Studio](https://aistudio.google.com/)
- [Gemini API Documentation](https://ai.google.dev/docs)
- [NestJS Documentation](https://docs.nestjs.com/)
- [API Key Management](https://aistudio.google.com/app/apikey)

---

**Made with ❤️ using NestJS and Gemini AI**
