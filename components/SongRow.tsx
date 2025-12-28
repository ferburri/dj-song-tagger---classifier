
import React from 'react';
import { Song } from '../types';

interface SongRowProps {
  song: Song;
  onRemove: (id: string) => void;
  onProcess: (id: string) => void;
}

const SongRow: React.FC<SongRowProps> = ({ song, onRemove, onProcess }) => {
  const isPending = song.status === 'pending';
  const isProcessing = song.status === 'processing';
  const isCompleted = song.status === 'completed';

  return (
    <div className={`p-4 mb-4 rounded-xl border transition-all ${
      isCompleted ? 'bg-indigo-500/5 border-indigo-500/30' : 'bg-white/5 border-white/10 hover:border-white/20'
    }`}>
      <div className="flex flex-col md:flex-row gap-6">
        {/* Step 1: Input File Name */}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2">Source File</div>
          <div className="flex items-start gap-3">
            <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${isCompleted ? 'bg-green-500' : isProcessing ? 'bg-blue-500 animate-ping' : 'bg-slate-700'}`} />
            <p className="text-xs font-mono text-slate-400 break-all">{song.originalFileName}</p>
          </div>
        </div>

        {/* Arrow for visualization */}
        <div className="hidden md:flex items-center text-slate-700">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </div>

        {/* Step 2: Output Script Result */}
        <div className="flex-[1.5] min-w-0">
          {isCompleted ? (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold mb-2">Script Result (Standardized)</div>
              <h3 className="text-sm font-bold text-white mb-2">{song.standardizedName}</h3>
              
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-300">
                  {song.suggestedTags?.genre}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-300">
                  {song.suggestedTags?.year}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-300">
                  {song.suggestedTags?.label}
                </span>
                <span className="px-2 py-0.5 rounded bg-indigo-500/20 border border-indigo-500/30 text-[10px] text-indigo-300 font-mono">
                  {song.suggestedTags?.bpm} BPM
                </span>
              </div>

              <div className="p-2 bg-black/40 rounded border border-white/5">
                <div className="text-[9px] text-slate-500 uppercase font-bold mb-1">Target Path</div>
                <div className="text-xs font-mono text-indigo-300 break-all">{song.suggestedPath}</div>
              </div>
            </div>
          ) : isProcessing ? (
            <div className="flex flex-col gap-2 h-full justify-center">
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 animate-[loading_2s_infinite]" style={{width: '60%'}}></div>
              </div>
              <p className="text-[10px] text-slate-500 animate-pulse uppercase tracking-widest text-center">AI Script Processing...</p>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center border border-dashed border-white/5 rounded-lg py-4">
              <p className="text-xs text-slate-600 italic">Script idle. Click run.</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex md:flex-col items-center justify-center gap-2 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-4">
          {!isCompleted && !isProcessing && (
            <button
              onClick={() => onProcess(song.id)}
              className="flex-1 md:flex-none w-full bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded text-xs font-bold transition-all whitespace-nowrap"
            >
              Run Script
            </button>
          )}
          <button
            onClick={() => onRemove(song.id)}
            className="p-2 text-slate-600 hover:text-red-400 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
      
      {isCompleted && song.reasoning && (
        <div className="mt-3 pt-3 border-t border-white/5">
          <p className="text-[10px] text-slate-500 leading-relaxed italic">
            <span className="text-indigo-500 not-italic font-bold mr-1">Script Reasoning:</span> 
            "{song.reasoning}"
          </p>
        </div>
      )}
    </div>
  );
};

export default SongRow;
