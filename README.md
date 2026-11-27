# Image-to-Ad

A full-stack prototype for creating advertising previews from uploaded images. Choose from five visual templates, generate variations, and optionally use OpenAI for image analysis and advertising copy.

**React · Node.js · Express · OpenAI API · Tailwind CSS**

## How it works

1. Upload a JPG, PNG, GIF, or WebP image, up to 5 MB.
2. Choose a template, or use the suggested template when AI analysis succeeds.
3. Generate a headline, description, and call to action.
4. Preview a single ad or compare template variations.

| Mode | Behavior | Requirements |
| --- | --- | --- |
| Template only | Combines the image with predefined copy and one of five layouts. | Local backend and frontend; no model API key. |
| AI assisted | Uses GPT-4o to analyze the image and generate copy, with optional custom instructions. | An OpenAI API key, model access, and an image URL the provider can retrieve. |

AI integration is implemented in the current backend. Provider failures can leave the uploaded image available without analysis. AI generation endpoints report errors when the provider is unavailable; template generation remains a separate path.

## Architecture

The React frontend calls an Express API. Multer stores uploads on the backend filesystem. The backend supplies template definitions and calls OpenAI when configured.

```text
frontend/        React 18, Vite, Tailwind CSS
backend/
  server.js      Default API entry point used by npm start
  uploads/       Locally stored uploaded images
deployment/      Deployment examples
```

The repository also retains `server-ai.js` and `server-static.js`. The instructions below use `server.js`.

## Run locally

Use Node.js 22 LTS and npm. The template-only path is the simplest local demonstration.

### Start the backend

```sh
git clone https://github.com/BASKARUNIBASKARRAJU/image-to-ad.git
cd image-to-ad/backend
npm install
npm start
```

The default backend address is **http://localhost:8080**. Check **http://localhost:8080/api/health** for server status and whether an AI key is configured. For development with automatic restarts, use `npm run dev`.

### Start the frontend

In a second terminal, from the repository root:

```sh
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**. The frontend defaults to the backend on port 8080. For a different backend address, add this to `frontend/.env.local` and restart Vite:

```dotenv
VITE_API_URL=http://localhost:8080
```

### Enable AI generation

Create `backend/.env`, which is ignored by Git, with your own configuration:

```dotenv
PORT=8080
OPENAI_API_KEY=your_key_here
```

Restart the backend. Model calls can incur provider charges. The current implementation passes an image URL to OpenAI: a localhost upload URL is not reachable by the provider. Use an appropriately hosted image endpoint for an AI demonstration; local template previews do not require that access.

## API overview

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Server status and AI configuration flag. |
| `GET /api/templates` | Available template definitions. |
| `POST /api/upload` | Upload an image as multipart field `image`. |
| `POST /api/upload-and-analyze` | Upload and attempt AI analysis. |
| `POST /api/generate-ad` | Generate a template-based ad from `imageUrl` and `templateId`. |
| `POST /api/generate-variations` | Generate predefined template variations. |
| `POST /api/generate-ai-ad` | Generate AI copy; supports analysis, template selection, and custom instructions. |
| `POST /api/generate-ai-variations` | Generate AI copy for multiple templates. |

## Development status

This is an application prototype. Uploads are stored on local disk, and the default API has no authentication layer. Use non-sensitive sample images for demonstrations.

Remaining improvements include image export, saved projects, a custom template editor, and a deployment configuration suitable for sustained use.

To build the frontend:

```sh
cd frontend
npm run build
```

Setup instructions were checked against the committed scripts and source. This documentation update does not establish a new end-to-end or live-provider test result.

## Further documentation

- [AI integration guide](AI_INTEGRATION_GUIDE.md)
- [AWS deployment guide](AWS_DEPLOYMENT_GUIDE.md)
- [Deployment examples](deployment/)

These guides describe additional approaches; use the ports and default entry point above for the current local setup.

## Contributing and licensing

Issues and pull requests are welcome. Include reproduction steps for bugs and describe the behavior a proposed change should provide.

The backend package metadata declares MIT. A standalone repository license file has not yet been added.
