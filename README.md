# Image-to-Ad Generator

A full-stack application that generates professional advertising content from user-uploaded images. Upload any image and instantly create stunning ads with multiple templates and styles.

## Features

- 🖼️ **Image Upload**: Drag & drop or browse to upload images (JPG, PNG, GIF, WebP)
- 🎨 **Multiple Templates**: Choose from 5 professional ad templates with different layouts and styles
- ⚡ **Instant Generation**: Create ads in seconds with AI-powered content generation
- 📱 **Responsive Design**: Beautiful UI built with React and Tailwind CSS
- 🔄 **Multiple Variations**: Generate all template variations at once to compare
- 💾 **Local Storage**: Images stored locally on the server

## Tech Stack

### Backend
- **Node.js** with Express
- **Multer** for file upload handling
- **CORS** enabled for cross-origin requests

### Frontend
- **React 18** with hooks
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Modern ES6+** syntax

## Project Structure

```
cloud-project/
├── backend/
│   ├── server.js          # Express server with API endpoints
│   ├── package.json       # Backend dependencies
│   └── uploads/           # Uploaded images directory
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ImageUploader.jsx    # Image upload component
│   │   │   ├── AdPreview.jsx        # Ad preview component
│   │   │   └── TemplateSelector.jsx # Template selection component
│   │   ├── App.jsx        # Main application component
│   │   ├── main.jsx       # React entry point
│   │   └── index.css      # Global styles with Tailwind
│   ├── index.html         # HTML template
│   ├── package.json       # Frontend dependencies
│   ├── vite.config.js     # Vite configuration
│   └── tailwind.config.js # Tailwind configuration
└── README.md              # This file
```

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the backend server:
```bash
npm start
```

The backend server will run on `http://localhost:3001`

For development with auto-reload:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional):
```bash
echo "VITE_API_URL=http://localhost:3001" > .env
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000` and open automatically in your browser.

## Usage

1. **Upload an Image**:
   - Drag and drop an image file onto the upload area, or
   - Click "Browse Files" to select an image from your computer

2. **Choose a Template**:
   - Browse through the available templates
   - Click on a template to generate an ad with that style

3. **Generate Variations** (Optional):
   - Click "Generate All Variations" to see your image in all available templates
   - Compare different styles and layouts side by side

4. **View Your Ad**:
   - See your generated ad with professional copy and styling
   - Each template includes a headline, description, and call-to-action button

## API Endpoints

### POST `/api/upload`
Upload an image file
- **Body**: FormData with `image` field
- **Response**: `{ success, imageUrl, filename }`

### POST `/api/generate-ad`
Generate a single ad with a specific template
- **Body**: `{ imageUrl, templateId }`
- **Response**: `{ success, ad }`

### GET `/api/templates`
Get all available templates
- **Response**: `{ success, templates }`

### POST `/api/generate-variations`
Generate ads with all templates
- **Body**: `{ imageUrl }`
- **Response**: `{ success, variations }`

## Available Templates

1. **Premium Product Launch** - Dark hero layout with bold CTA
2. **Seasonal Sale** - Split layout with prominent discount messaging
3. **Minimalist Elegance** - Centered layout with clean design
4. **Bold & Vibrant** - Full-bleed layout with overlay text
5. **Professional Service** - Split layout for B2B services

## Building for Production

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
```

The built files will be in the `frontend/dist` directory. You can serve them with any static file server or deploy to platforms like Vercel, Netlify, or AWS.

## Configuration

### Backend Port
Change the port in `backend/server.js`:
```javascript
const PORT = process.env.PORT || 3001;
```

### Frontend API URL
Update the API URL in `frontend/.env`:
```
VITE_API_URL=http://your-backend-url:port
```

## File Upload Limits

- Maximum file size: 5MB
- Allowed formats: JPEG, JPG, PNG, GIF, WebP
- Files are stored in `backend/uploads/` directory

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Hot module replacement enabled
```

## Troubleshooting

**Images not uploading:**
- Check that the backend server is running
- Verify file size is under 5MB
- Ensure file format is supported

**CORS errors:**
- Verify backend CORS is enabled
- Check API URL configuration in frontend

**Template not displaying:**
- Clear browser cache
- Check browser console for errors
- Verify backend is returning correct template data

## Future Enhancements

- [ ] AI-powered copy generation using OpenAI or similar APIs
- [ ] Custom template editor
- [ ] Download ads as images
- [ ] Social media format presets (Instagram, Facebook, etc.)
- [ ] User accounts and saved ads
- [ ] Advanced image editing capabilities
- [ ] Analytics and A/B testing

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ using React, Node.js, and Tailwind CSS
