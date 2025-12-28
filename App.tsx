
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Song, GenreMapping } from './types';
import { geminiService } from './services/geminiService';
import SongRow from './components/SongRow';
import { DEFAULT_MAPA_DE_GENEROS, getSystemInstruction } from './constants';

const App: React.FC = () => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [isProcessingAll, setIsProcessingAll] = useState(false);
  const [libraryMap, setLibraryMap] = useState<GenreMapping>(DEFAULT_MAPA_DE_GENEROS);
  const [mapInput, setMapInput] = useState(JSON.stringify(DEFAULT_MAPA_DE_GENEROS, null, 2));
  const [showConfig, setShowConfig] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newSongs: Song[] = files.map(file => ({
      id: crypto.randomUUID(),
      originalFileName: file.name,
      artist: '',
      title: '',
      status: 'pending'
    }));
    setSongs(prev => [...newSongs, ...prev]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const processSong = useCallback(async (id: string) => {
    setSongs(prev => prev.map(s => s.id === id ? { ...s, status: 'processing' } : s));

    try {
      const target = songs.find(s => s.id === id);
      if (!target) return;

      const result = await geminiService.processFile(target.originalFileName, libraryMap);
      
      setSongs(prev => prev.map(s => s.id === id ? {
        ...s,
        status: 'completed',
        standardizedName: result.standardizedName,
        artist: result.artist,
        title: result.title,
        version: result.version,
        suggestedTags: result.suggestedTags,
        suggestedPath: result.suggestedPath,
        reasoning: result.reasoning
      } : s));
    } catch (error) {
      setSongs(prev => prev.map(s => s.id === id ? { ...s, status: 'error' } : s));
    }
  }, [songs, libraryMap]);

  const runAll = async () => {
    setIsProcessingAll(true);
    const pendingSongs = songs.filter(s => s.status === 'pending');
    for (const song of pendingSongs) {
      await processSong(song.id);
    }
    setIsProcessingAll(false);
  };

  const updateLibraryMap = () => {
    try {
      const parsed = JSON.parse(mapInput);
      setLibraryMap(parsed);
      setMapError(null);
      setShowConfig(false);
    } catch (e) {
      setMapError("Invalid JSON structure. Please check your syntax.");
    }
  };

  const removeSong = (id: string) => {
    setSongs(prev => prev.filter(s => s.id !== id));
  };

  const clearQueue = () => {
    setSongs([]);
  };

  const pythonScript = `
import os
import shutil
import json
import google.generativeai as genai
from mutagen.easyid3 import EasyID3
from mutagen.mp3 import MP3
from mutagen.flac import FLAC

# --- CONFIGURATION ---
API_KEY = "YOUR_GEMINI_API_KEY" # Replace with your key
SOURCE_DIR = "./downloads"      # Folder to watch/read
LIBRARY_ROOT = "./my_library"   # Folder where songs will be organized

MAPA_DE_GENEROS = ${JSON.stringify(libraryMap, null, 4)}

SYSTEM_PROMPT = """
${getSystemInstruction(libraryMap).replace(/"/g, '\\"')}
"""

genai.configure(api_key=API_KEY)
model = genai.GenerativeModel('gemini-1.5-flash')

def get_ai_metadata(filename):
    prompt = f"Procesa este archivo de audio: {filename}"
    response = model.generate_content(
        prompt,
        generation_config={"response_mime_type": "application/json"},
        system_instruction=SYSTEM_PROMPT
    )
    return json.loads(response.text)

def update_tags(file_path, metadata):
    ext = os.path.splitext(file_path)[1].lower()
    try:
        if ext == '.mp3':
            audio = EasyID3(file_path)
            audio['artist'] = metadata['artist']
            audio['title'] = metadata['standardizedName']
            audio['genre'] = metadata['suggestedTags']['genre']
            audio.save()
        elif ext == '.flac':
            audio = FLAC(file_path)
            audio['artist'] = metadata['artist']
            audio['title'] = metadata['standardizedName']
            audio['genre'] = metadata['suggestedTags']['genre']
            audio.save()
        print(f"  [TAGS] Metadata updated successfully.")
    except Exception as e:
        print(f"  [ERROR] Could not update tags: {e}")

def process_library():
    if not os.path.exists(SOURCE_DIR):
        print(f"Source directory {SOURCE_DIR} not found.")
        return

    for filename in os.listdir(SOURCE_DIR):
        if filename.endswith(('.mp3', '.wav', '.flac', '.m4a', '.aiff')):
            print(f"\\nProcessing: {filename}")
            try:
                data = get_ai_metadata(filename)
                
                # 1. Rename File
                old_path = os.path.join(SOURCE_DIR, filename)
                new_filename = data['standardizedName'] + os.path.splitext(filename)[1]
                
                # 2. Target Path
                target_folder = os.path.join(LIBRARY_ROOT, data['suggestedPath'])
                os.makedirs(target_folder, exist_ok=True)
                
                new_path = os.path.join(target_folder, new_filename)
                
                # 3. Update Tags before moving (if possible)
                update_tags(old_path, data)
                
                # 4. Move File
                shutil.move(old_path, new_path)
                print(f"  [MOVED] -> {data['suggestedPath']}")
                print(f"  [NAME]  -> {data['standardizedName']}")
            except Exception as e:
                print(f"  [ERROR] Failed to process {filename}: {e}")

if __name__ == "__main__":
    process_library()
  `.trim();

  return (
    <div className="min-h-screen pb-20 selection:bg-indigo-500/30">
      <div className="bg-indigo-600 text-white text-[10px] font-bold py-1 px-4 flex justify-between uppercase tracking-[0.2em]">
        <span>Automated DJ Library Processor v4.0</span>
        <span>Mode: Script Generator & Online Sandbox</span>
      </div>

      <header className="border-b border-white/5 bg-black/40 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-lg">
              <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 00-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight uppercase">DJ_Automation.io</h1>
              <p className="text-[10px] text-slate-500 font-mono">GENERATE YOUR PERSONAL SCRIPT</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={() => setShowScript(!showScript)}
              className={`px-4 py-2.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-2 ${showScript ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-indigo-400 hover:bg-white/10'}`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
              Python Script
            </button>
            <button 
              onClick={() => setShowConfig(!showConfig)}
              className={`px-4 py-2.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-2 ${showConfig ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              Library Config
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="bg-white/5 hover:bg-white/10 text-white px-5 py-2.5 rounded-lg text-xs font-bold border border-white/10 transition-all"
            >
              Add Files
            </button>
            <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="audio/*" />
            {songs.length > 0 && (
              <button 
                onClick={runAll}
                disabled={isProcessingAll || songs.every(s => s.status === 'completed')}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-xs font-bold shadow-xl shadow-indigo-600/30 transition-all"
              >
                {isProcessingAll ? 'Processing...' : 'Run Analysis'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-12">
        {/* Python Script Section */}
        {showScript && (
          <div className="mb-10 bg-black/60 border border-indigo-500/30 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="p-6 border-b border-white/5 bg-indigo-500/5">
              <h2 className="text-sm font-bold text-white uppercase tracking-widest mb-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-yellow-400" />
                Your Local Automation Script
              </h2>
              <p className="text-xs text-slate-400">Run this on your computer to process files directly in your hard drive.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                  <div className="text-[10px] text-indigo-400 font-bold mb-1">STEP 1</div>
                  <p className="text-[11px] text-slate-500">Install Python and dependencies: <code className="text-indigo-300">pip install google-generativeai mutagen</code></p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                  <div className="text-[10px] text-indigo-400 font-bold mb-1">STEP 2</div>
                  <p className="text-[11px] text-slate-500">Paste your Gemini API Key in the <code className="text-indigo-300">API_KEY</code> variable.</p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                  <div className="text-[10px] text-indigo-400 font-bold mb-1">STEP 3</div>
                  <p className="text-[11px] text-slate-500">Run the script with <code className="text-indigo-300">python dj_tagger.py</code> in your folder.</p>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute right-4 top-4 z-10">
                 <button 
                  onClick={() => navigator.clipboard.writeText(pythonScript)}
                  className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded text-[10px] font-bold transition-all border border-white/10"
                 >
                   Copy Python Code
                 </button>
              </div>
              <pre className="p-6 bg-black/80 font-mono text-xs text-indigo-300/80 overflow-x-auto max-h-[500px] custom-scrollbar">
                {pythonScript}
              </pre>
            </div>
          </div>
        )}

        {/* Dynamic Config Editor */}
        {showConfig && (
          <div className="mb-10 bg-black/60 border border-indigo-500/30 rounded-2xl p-6 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-indigo-400 uppercase tracking-widest">Library Folder Mapping</h2>
              <p className="text-[10px] text-slate-500 italic">This map is synchronized with the Python script above.</p>
            </div>
            <textarea
              value={mapInput}
              onChange={(e) => setMapInput(e.target.value)}
              className="w-full h-64 bg-black/40 border border-white/10 rounded-xl p-4 font-mono text-xs text-indigo-300 focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="Paste your folder mapping here..."
            />
            {mapError && <p className="text-red-400 text-[10px] mt-2 font-bold">{mapError}</p>}
            <div className="flex justify-end gap-3 mt-4">
              <button 
                onClick={() => { setMapInput(JSON.stringify(DEFAULT_MAPA_DE_GENEROS, null, 2)); setMapError(null); }}
                className="text-xs text-slate-500 hover:text-white transition-colors"
              >
                Reset to Default
              </button>
              <button 
                onClick={updateLibraryMap}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg text-xs font-bold"
              >
                Apply Changes
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Processing Queue</h2>
                <div className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-slate-500 border border-white/10">
                  {songs.length} Files
                </div>
              </div>
              {songs.length > 0 && (
                <button onClick={clearQueue} className="text-[10px] text-slate-600 hover:text-red-400 uppercase font-bold tracking-wider">
                  Purge Queue
                </button>
              )}
            </div>

            {songs.length === 0 ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group cursor-pointer border-2 border-dashed border-white/5 rounded-3xl py-24 flex flex-col items-center justify-center text-slate-600 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all"
              >
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-8 h-8 text-slate-700 group-hover:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <p className="text-sm font-medium">Add files to test the AI classification</p>
                <p className="text-[10px] mt-2 font-mono">Simulates how the Python script will work locally.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {songs.map(song => (
                  <SongRow
                    key={song.id}
                    song={song}
                    onRemove={removeSong}
                    onProcess={processSong}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-8">
            <div className="bg-black/40 border border-white/10 rounded-2xl p-6">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4">Destination Tree</h3>
              <div className="max-h-[500px] overflow-y-auto pr-2 custom-scrollbar space-y-1">
                {Object.entries(libraryMap).sort().map(([genre, path]) => (
                  <div key={genre} className="flex justify-between items-center text-[10px] group border-b border-white/5 py-1.5 last:border-0">
                    <span className="text-slate-500 group-hover:text-indigo-300 transition-colors">{genre}</span>
                    <span className="text-slate-700 font-mono text-[9px]">{path as string}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
};

export default App;
