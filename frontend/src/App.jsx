import { useState, useEffect } from 'react';
import ImageUploader from './components/ImageUploader';
import AdPreview from './components/AdPreview';
import TemplateSelector from './components/TemplateSelector';

function App() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [generatedAd, setGeneratedAd] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [variations, setVariations] = useState([]);
  const [showVariations, setShowVariations] = useState(false);
  const [imageAnalysis, setImageAnalysis] = useState(null);
  const [useAI, setUseAI] = useState(true);
  const [aiAvailable, setAiAvailable] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

  const handleImageUpload = async (imageUrl, analysis = null) => {
    setUploadedImage(imageUrl);
    setGeneratedAd(null);
    setVariations([]);
    setShowVariations(false);
    setImageAnalysis(analysis);
    
    // Fetch templates if not already loaded
    if (templates.length === 0) {
      try {
        const response = await fetch(`${API_URL}/api/templates`);
        const data = await response.json();
        if (data.success) {
          setTemplates(data.templates);
        }
      } catch (error) {
        console.error('Error fetching templates:', error);
      }
    }
  };

  const handleGenerateAd = async (templateId) => {
    if (!uploadedImage) return;

    setLoading(true);
    try {
      const endpoint = useAI && aiAvailable ? '/api/generate-ai-ad' : '/api/generate-ad';
      const body = useAI && aiAvailable 
        ? { imageUrl: uploadedImage, analysis: imageAnalysis, templateId }
        : { imageUrl: uploadedImage, templateId };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (data.success) {
        setGeneratedAd(data.ad);
        setShowVariations(false);
      } else {
        throw new Error(data.error || 'Failed to generate ad');
      }
    } catch (error) {
      console.error('Error generating ad:', error);
      alert(error.message || 'Failed to generate ad. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateVariations = async () => {
    if (!uploadedImage) return;

    setLoading(true);
    try {
      const endpoint = useAI && aiAvailable ? '/api/generate-ai-variations' : '/api/generate-variations';
      const body = useAI && aiAvailable 
        ? { imageUrl: uploadedImage, analysis: imageAnalysis }
        : { imageUrl: uploadedImage };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (data.success) {
        setVariations(data.variations);
        setShowVariations(true);
        setGeneratedAd(null);
        if (data.analysis) {
          setImageAnalysis(data.analysis);
        }
      } else {
        throw new Error(data.error || 'Failed to generate variations');
      }
    } catch (error) {
      console.error('Error generating variations:', error);
      alert(error.message || 'Failed to generate variations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setUploadedImage(null);
    setGeneratedAd(null);
    setSelectedTemplate(null);
    setVariations([]);
    setShowVariations(false);
    setImageAnalysis(null);
  };

  // Check if AI is available
  const checkAIAvailability = async () => {
    try {
      const response = await fetch(`${API_URL}/api/health`);
      if (!response.ok) {
        throw new Error(`Status ${response.status}`);
      }
      const data = await response.json();
      // Health endpoint returns aiConfigured boolean
      setAiAvailable(!!data.aiConfigured);
    } catch (error) {
      console.error('Error checking AI availability:', error);
      setAiAvailable(false);
    }
  };

  // Check AI on mount
  useEffect(() => {
    checkAIAvailability();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Image-to-Ad Generator
          </h1>
          <p className="text-xl text-gray-600">
            Upload your image and create stunning ads {aiAvailable && '✨ powered by AI'}
          </p>
          {aiAvailable && (
            <div className="mt-4 inline-flex items-center gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useAI}
                  onChange={(e) => setUseAI(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-sm text-gray-700">Use AI-Generated Content</span>
              </label>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto">
          {!uploadedImage ? (
            <ImageUploader onImageUpload={handleImageUpload} apiUrl={API_URL} />
          ) : (
            <div className="space-y-8">
              {/* Image Analysis Display */}
              {imageAnalysis && useAI && (
                <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">🤖 AI Analysis</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {imageAnalysis.objects && (
                      <div>
                        <span className="font-semibold">Detected:</span>
                        <span className="ml-2 text-gray-600">{imageAnalysis.objects.join(', ')}</span>
                      </div>
                    )}
                    {imageAnalysis.mood && (
                      <div>
                        <span className="font-semibold">Mood:</span>
                        <span className="ml-2 text-gray-600">{imageAnalysis.mood}</span>
                      </div>
                    )}
                    {imageAnalysis.industry && (
                      <div>
                        <span className="font-semibold">Category:</span>
                        <span className="ml-2 text-gray-600">{imageAnalysis.industry}</span>
                      </div>
                    )}
                    {imageAnalysis.audience && (
                      <div>
                        <span className="font-semibold">Target:</span>
                        <span className="ml-2 text-gray-600">{imageAnalysis.audience}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-center gap-4 flex-wrap">
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Upload New Image
                </button>
                {!showVariations && (
                  <button
                    onClick={handleGenerateVariations}
                    disabled={loading}
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Generating...' : 'Generate All Variations'}
                  </button>
                )}
              </div>

              {/* Template Selector */}
              {!showVariations && (
                <TemplateSelector
                  templates={templates}
                  selectedTemplate={selectedTemplate}
                  onSelectTemplate={(template) => {
                    setSelectedTemplate(template);
                    handleGenerateAd(template.id);
                  }}
                  loading={loading}
                />
              )}

              {/* Single Ad Preview */}
              {generatedAd && !showVariations && (
                <div className="mt-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                    Your Generated Ad
                  </h2>
                  <AdPreview ad={generatedAd} />
                </div>
              )}

              {/* All Variations */}
              {showVariations && variations.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
                    All Ad Variations
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {variations.map((ad) => (
                      <div key={ad.id} className="transform hover:scale-105 transition-transform">
                        <AdPreview ad={ad} compact={true} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-gray-600">
          <p className="text-sm">
            Powered by AI • Create professional ads instantly
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
