import { useState, useRef } from 'react';

function ImageUploader({ onImageUpload, apiUrl }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileUpload = async (file) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append('image', file);

    // Helper to call plain upload
    const plainUpload = async () => {
      try {
        const resp = await fetch(`${apiUrl}/api/upload`, { method: 'POST', body: formData });
        const json = await resp.json();
        if (json.success) {
          onImageUpload(json.imageUrl, null);
          return true;
        }
        console.error('Plain upload failed response:', json);
        alert(json.error || 'Upload failed');
        return false;
      } catch (e) {
        console.error('Plain upload network error:', e);
        alert('Network error during upload. Check backend server.');
        return false;
      }
    };

    try {
      // First: attempt AI analyze endpoint
      let aiResp;
      try {
        aiResp = await fetch(`${apiUrl}/api/upload-and-analyze`, { method: 'POST', body: formData });
      } catch (networkErr) {
        console.warn('AI analyze network error, falling back:', networkErr);
        await plainUpload();
        return;
      }

      let aiData;
      try {
        aiData = await aiResp.json();
      } catch (parseErr) {
        console.warn('Failed to parse AI response, falling back:', parseErr);
        await plainUpload();
        return;
      }

      if (aiData.success) {
        onImageUpload(aiData.imageUrl, aiData.analysis || null);
      } else if (aiData.error?.includes('AI service')) {
        console.log('AI disabled, using plain upload');
        await plainUpload();
      } else {
        console.warn('AI upload returned error, falling back:', aiData);
        await plainUpload();
      }
    } catch (error) {
      console.error('Unexpected upload error:', error);
      await plainUpload();
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div
        className={`relative border-4 border-dashed rounded-2xl p-12 text-center transition-all ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-white hover:border-gray-400'
        }`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        {uploading ? (
          <div className="space-y-4">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
            <p className="text-lg text-gray-600">Uploading and analyzing your image...</p>
            <p className="text-sm text-gray-500">AI is detecting objects, colors, and context</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-center">
              <svg
                className="w-24 h-24 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
            </div>
            
            <div>
              <p className="text-xl text-gray-700 font-semibold mb-2">
                {isDragging ? 'Drop your image here' : 'Drag & drop your image here'}
              </p>
              <p className="text-gray-500 mb-4">or</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-8 py-3 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
              >
                Browse Files
              </button>
            </div>

            <p className="text-sm text-gray-500 mt-4">
              Supports: JPG, PNG, GIF, WebP (Max 5MB)
            </p>
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center p-6 bg-white rounded-xl shadow-md">
          <div className="text-3xl mb-3">🎨</div>
          <h3 className="font-semibold text-gray-800 mb-2">Multiple Templates</h3>
          <p className="text-sm text-gray-600">Choose from various professional ad templates</p>
        </div>
        <div className="text-center p-6 bg-white rounded-xl shadow-md">
          <div className="text-3xl mb-3">⚡</div>
          <h3 className="font-semibold text-gray-800 mb-2">Instant Generation</h3>
          <p className="text-sm text-gray-600">Create stunning ads in seconds</p>
        </div>
        <div className="text-center p-6 bg-white rounded-xl shadow-md">
          <div className="text-3xl mb-3">📱</div>
          <h3 className="font-semibold text-gray-800 mb-2">Ready to Use</h3>
          <p className="text-sm text-gray-600">Download and use your ads immediately</p>
        </div>
      </div>
    </div>
  );
}

export default ImageUploader;
