# Nesta MVP

A dual-agent conversational AI tool with immersive real-time visualization.

## Features

- **Dune Canvas**: Infinite animated canvas with GSAP-powered sand background
- **Graphs View**: Force-directed diagram with semantic relationships
- **AI Integration**: Vercel AI SDK with OpenAI GPT-4o-mini
- **Real-time Visualization**: Live concept mapping with ghost → solid node transitions
- **Interactive Nodes**: Click to explore related terms and references

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Animations**: GSAP for canvas animations
- **Visualization**: D3.js for force-directed graphs
- **State Management**: Zustand
- **AI**: Vercel AI SDK with OpenAI
- **Validation**: Zod for runtime schema validation

## Setup

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Set up environment variables**:
   Create a `.env.local` file in the root directory:

   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```

   Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)

3. **Run the development server**:

   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Load Sample Data**: Click "Load Sample Data" to see the visualization in action
2. **Switch Views**: Toggle between "Dune Canvas" and "Graphs View"
3. **Interact with Nodes**: Click on nodes to see detailed information
4. **Start Conversations**: Type in the input field to generate new concept maps
5. **Explore Relationships**: Click on related terms to expand the knowledge graph

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts      # Main conversation endpoint
│   │   └── expand/route.ts    # Node expansion endpoint
│   ├── dune/page.tsx          # Dune Canvas view
│   ├── graphs/page.tsx        # Graphs view
│   └── page.tsx               # Main entry point
├── components/
│   ├── CanvasDune.tsx         # GSAP sand canvas renderer
│   ├── GraphCanvas.tsx        # D3-force graph renderer
│   └── NodeCard.tsx           # Node popover component
└── lib/
    ├── types.ts               # TypeScript interfaces
    ├── store.ts               # Zustand state store
    ├── schema.ts              # Zod validators
    ├── ai.ts                  # Vercel AI SDK config
    ├── useAI.ts               # AI interaction hook
    └── sampleData.ts          # Sample data for testing
```

## Development

- **TypeScript**: Full type safety throughout the application
- **ESLint**: Code quality and consistency
- **Tailwind CSS**: Utility-first styling
- **Hot Reload**: Instant development feedback

## Deployment

The application is ready for deployment on Vercel:

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add your `OPENAI_API_KEY` environment variable
4. Deploy!

## Roadmap

- [ ] User authentication and persistence
- [ ] Enhanced voice interface with Deepgram/ElevenLabs
- [ ] Collaborative multi-user canvas
- [ ] Custom agent settings and prompts
- [ ] Export functionality for concept maps
- [ ] Advanced visualization themes

## License

MIT License - see LICENSE file for details
