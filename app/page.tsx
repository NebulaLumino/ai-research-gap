'use client';
import { useState } from 'react';

const FIELDS = {"fields": [{"name": "researchTopic", "label": "Research Topic", "type": "textarea", "placeholder": "Overall research topic or domain..."}, {"name": "keyFindings", "label": "Key Findings from Literature", "type": "textarea", "placeholder": "Summarize the main findings from existing studies..."}, {"name": "studyCount", "label": "Number of Studies Reviewed", "type": "select", "options": "5-10,11-25,26-50,50+"}, {"name": "methodology", "label": "Primary Methodology", "type": "select", "options": "Quantitative,Qualitative,Mixed Methods,Systematic Review,Meta-Analysis,Other"}]};

export default function Home() {
  const [form, setForm] = useState<Record<string, string>>({});
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const systemPrompt = `You are an expert academic researcher and meta-analyst. Analyze provided research summaries to identify literature gaps and suggest future research directions. Structure your response with: (1) Identified Gaps in the Literature, (2) Understudied Populations or Contexts, (3) Methodological Limitations, (4) Contradictory Findings Needing Resolution, (5) Recommended Future Directions.`;

  const handleChange = (name: string, value: string) => {
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const buildPrompt = () => {
    return Object.entries(form)
      .filter(([, v]) => v)
      .map(([k, v]) => `+${k}: +${v}`)
      .join('
');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOutput('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: buildPrompt(), systemPrompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setOutput(data.content);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderField = (field: typeof FIELDS.fields[0]) => {
    if (field.type === 'textarea') {
      return (
        <textarea
          key={field.name}
          name={field.name}
          placeholder={field.placeholder}
          value={form[field.name] || ''}
          onChange={e => handleChange(field.name, e.target.value)}
          rows={4}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
        />
      );
    }
    if (field.type === 'select') {
      return (
        <select
          key={field.name}
          name={field.name}
          value={form[field.name] || ''}
          onChange={e => handleChange(field.name, e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-accent-500"
        >
          <option value="">Select...</option>
          {field.options.split(',').map(opt => (
            <option key={opt.trim()} value={opt.trim()}>{opt.trim()}</option>
          ))}
        </select>
      );
    }
    return (
      <input
        key={field.name}
        type={field.type || 'text'}
        name={field.name}
        placeholder={field.placeholder}
        value={form[field.name] || ''}
        onChange={e => handleChange(field.name, e.target.value)}
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-500"
      />
    );
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-gray-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-accent-400 mb-2">Literature Gap Analyzer</h1>
          <p className="text-gray-400">AI-powered research tool powered by DeepSeek</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-6 space-y-5">
            {FIELDS.fields.map(field => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-300 mb-2">{field.label}</label>
                {renderField(field)}
              </div>
            ))}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent-600 hover:bg-accent-500 disabled:bg-accent-800 text-white font-semibold py-3 rounded-lg transition-colors duration-200"
          >
            {loading ? 'Generating...' : 'Generate'}
          </button>
        </form>
        {error && (
          <div className="mt-4 p-4 bg-red-900/30 border border-red-800 rounded-lg text-red-300 text-sm">{error}</div>
        )}
        {output && (
          <div className="mt-6">
            <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-accent-400 mb-3">Generated Output</h2>
              <div className="prose prose-invert prose-sm max-w-none text-gray-300 whitespace-pre-wrap">{output}</div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
