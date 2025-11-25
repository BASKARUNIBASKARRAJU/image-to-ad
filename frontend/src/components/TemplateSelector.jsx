function TemplateSelector({ templates, selectedTemplate, onSelectTemplate, loading }) {
  if (templates.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Choose a Template</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelectTemplate(template)}
            disabled={loading}
            className={`p-4 rounded-lg border-2 transition-all text-left ${
              selectedTemplate?.id === template.id
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-300 hover:border-blue-400'
            } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <div
              className="w-full h-24 rounded-lg mb-3"
              style={{ backgroundColor: template.style.backgroundColor }}
            >
              <div className="flex items-center justify-center h-full">
                <div
                  className="w-12 h-12 rounded-full"
                  style={{ backgroundColor: template.style.accentColor }}
                ></div>
              </div>
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">{template.name}</h3>
            <p className="text-xs text-gray-600">Layout: {template.style.layout}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export default TemplateSelector;
