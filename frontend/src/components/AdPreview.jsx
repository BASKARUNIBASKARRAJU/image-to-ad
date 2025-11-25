function AdPreview({ ad, compact = false }) {
  if (!ad) return null;

  const { imageUrl, headline, description, cta, style } = ad;

  const renderLayout = () => {
    switch (style.layout) {
      case 'hero':
        return (
          <div className="relative h-full">
            <img 
              src={imageUrl} 
              alt="Ad" 
              className="w-full h-64 object-cover rounded-t-xl"
            />
            <div className="p-6 space-y-4">
              <h2 className="text-2xl font-bold" style={{ color: style.textColor }}>
                {headline}
              </h2>
              <p className="text-base" style={{ color: style.textColor, opacity: 0.9 }}>
                {description}
              </p>
              <button
                className="px-6 py-3 rounded-lg font-semibold text-white shadow-lg hover:shadow-xl transition-shadow"
                style={{ backgroundColor: style.accentColor }}
              >
                {cta}
              </button>
            </div>
          </div>
        );

      case 'split':
        return (
          <div className="grid grid-cols-2 gap-4 p-6 h-full items-center">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold" style={{ color: style.textColor }}>
                {headline}
              </h2>
              <p className="text-sm" style={{ color: style.textColor, opacity: 0.9 }}>
                {description}
              </p>
              <button
                className="px-5 py-2 rounded-lg font-semibold text-white shadow-lg hover:shadow-xl transition-shadow"
                style={{ backgroundColor: style.accentColor }}
              >
                {cta}
              </button>
            </div>
            <img 
              src={imageUrl} 
              alt="Ad" 
              className="w-full h-48 object-cover rounded-lg"
            />
          </div>
        );

      case 'centered':
        return (
          <div className="flex flex-col items-center text-center p-8 space-y-4">
            <img 
              src={imageUrl} 
              alt="Ad" 
              className="w-48 h-48 object-cover rounded-full shadow-xl"
            />
            <h2 className="text-2xl font-bold mt-4" style={{ color: style.textColor }}>
              {headline}
            </h2>
            <p className="text-base max-w-md" style={{ color: style.textColor, opacity: 0.9 }}>
              {description}
            </p>
            <button
              className="px-8 py-3 rounded-lg font-semibold text-white shadow-lg hover:shadow-xl transition-shadow mt-4"
              style={{ backgroundColor: style.accentColor }}
            >
              {cta}
            </button>
          </div>
        );

      case 'full-bleed':
        return (
          <div className="relative h-full">
            <div className="absolute inset-0">
              <img 
                src={imageUrl} 
                alt="Ad" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-40"></div>
            </div>
            <div className="relative z-10 flex flex-col justify-end h-full p-8 space-y-4">
              <h2 className="text-3xl font-bold" style={{ color: style.textColor }}>
                {headline}
              </h2>
              <p className="text-base" style={{ color: style.textColor, opacity: 0.95 }}>
                {description}
              </p>
              <button
                className="px-8 py-3 rounded-lg font-semibold text-white shadow-lg hover:shadow-xl transition-shadow self-start"
                style={{ backgroundColor: style.accentColor }}
              >
                {cta}
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`${compact ? 'max-w-md mx-auto' : 'max-w-3xl mx-auto'}`}>
      {ad.metadata?.aiGenerated && (
        <div className="mb-2 flex justify-center">
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-semibold rounded-full">
            ✨ AI-Generated
          </span>
        </div>
      )}
      <div
        className={`rounded-xl shadow-2xl overflow-hidden ${
          compact ? 'h-96' : 'h-auto min-h-96'
        }`}
        style={{ backgroundColor: style.backgroundColor }}
      >
        {renderLayout()}
      </div>
      
      {!compact && (
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Template: <span className="font-semibold">{ad.template.name}</span>
            {ad.metadata?.aiGenerated && <span className="ml-2">• Powered by AI</span>}
          </p>
        </div>
      )}
    </div>
  );
}

export default AdPreview;
