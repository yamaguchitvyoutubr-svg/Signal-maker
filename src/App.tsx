/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Copy, Trash2, CheckCircle2, Type, Hash, Binary } from 'lucide-react';
import { motion } from 'motion/react';

const MORSE_MAP: Record<string, string> = {
  'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
  'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
  'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
  'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
  'Y': '-.--', 'Z': '--..',
  '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....',
  '6': '-....', '7': '--...', '8': '---..', '9': '----.', '0': '-----',
  ' ': '/'
};

const REVERSE_MORSE_MAP: Record<string, string> = Object.entries(MORSE_MAP).reduce(
  (acc, [char, code]) => ({ ...acc, [code]: char }),
  {}
);

export default function App() {
  const [englishText, setEnglishText] = useState('');
  const [morseText, setMorseText] = useState('');
  const [numericText, setNumericText] = useState('');
  const [lastCopied, setLastCopied] = useState<'english' | 'morse' | 'numeric' | null>(null);

  // Core Conversion Logic
  const englishToMorse = (text: string) => {
    return text
      .toUpperCase()
      .split('')
      .map(char => MORSE_MAP[char] || '')
      .filter(code => code !== '')
      .join(' ');
  };

  const morseToEnglish = (morse: string) => {
    return morse
      .split(' ')
      .map(code => REVERSE_MORSE_MAP[code] || '')
      .join('')
      .replace(/\//g, ' ');
  };

  const morseToNumeric = (morse: string) => {
    return morse
      .split('')
      .map(char => {
        if (char === '-') return '00';
        if (char === '.') return '11';
        if (char === ' ') return '01';
        return '';
      })
      .join('');
  };

  const numericToMorse = (numeric: string) => {
    let result = '';
    for (let i = 0; i < numeric.length; i += 2) {
      const pair = numeric.substring(i, i + 2);
      if (pair === '00') result += '-';
      else if (pair === '11') result += '.';
      else if (pair === '01') result += ' ';
    }
    return result;
  };

  // Handlers
  const handleEnglishChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setEnglishText(val);
    const morse = englishToMorse(val);
    setMorseText(morse);
    setNumericText(morseToNumeric(morse));
  };

  const handleMorseChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setMorseText(val);
    setEnglishText(morseToEnglish(val));
    setNumericText(morseToNumeric(val));
  };

  const handleNumericChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value.replace(/[^01]/g, '');
    setNumericText(val);
    const morse = numericToMorse(val);
    setMorseText(morse);
    setEnglishText(morseToEnglish(morse));
  };

  const copyToClipboard = async (text: string, type: 'english' | 'morse' | 'numeric') => {
    try {
      await navigator.clipboard.writeText(text);
      setLastCopied(type);
      setTimeout(() => setLastCopied(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const clearAll = () => {
    setEnglishText('');
    setMorseText('');
    setNumericText('');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-black tracking-tighter mb-2 text-slate-900"
          >
            MORSE SYMBOL ENCODER
          </motion.h1>
          <p className="text-slate-500 font-medium">English ↔ Morse ↔ Numeric Converter</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* English Panel */}
          <Panel
            label="English Text"
            icon={<Type size={18} />}
            value={englishText}
            onChange={handleEnglishChange}
            placeholder="Type English here..."
            onCopy={() => copyToClipboard(englishText, 'english')}
            isCopied={lastCopied === 'english'}
          />

          {/* Morse Panel */}
          <Panel
            label="Morse Symbols"
            icon={<Hash size={18} />}
            value={morseText}
            onChange={handleMorseChange}
            placeholder="... --- ..."
            onCopy={() => copyToClipboard(morseText, 'morse')}
            isCopied={lastCopied === 'morse'}
          />

          {/* Numeric Panel */}
          <Panel
            label="Numeric Code"
            icon={<Binary size={18} />}
            value={numericText}
            onChange={handleNumericChange}
            placeholder="111111010000000111111"
            onCopy={() => copyToClipboard(numericText, 'numeric')}
            isCopied={lastCopied === 'numeric'}
          />
        </div>

        <div className="mt-8 flex justify-center">
          <button
            onClick={clearAll}
            className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-full text-sm font-bold text-slate-600 hover:text-rose-500 hover:border-rose-100 transition-all shadow-sm active:scale-95"
          >
            <Trash2 size={16} />
            CLEAR ALL DATA
          </button>
        </div>

        {/* Legend */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">Symbol Mapping</h3>
            <div className="flex gap-4">
              <div className="flex-1 p-4 bg-slate-50 rounded-2xl text-center">
                <div className="text-2xl font-mono mb-1">-</div>
                <div className="text-[10px] text-slate-400 uppercase mb-1">Dash</div>
                <div className="font-bold text-slate-900">00</div>
              </div>
              <div className="flex-1 p-4 bg-slate-50 rounded-2xl text-center">
                <div className="text-2xl font-mono mb-1">.</div>
                <div className="text-[10px] text-slate-400 uppercase mb-1">Dot</div>
                <div className="font-bold text-slate-900">11</div>
              </div>
              <div className="flex-1 p-4 bg-slate-50 rounded-2xl text-center">
                <div className="text-2xl font-mono mb-1">␣</div>
                <div className="text-[10px] text-slate-400 uppercase mb-1">Space</div>
                <div className="font-bold text-slate-900">01</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">Morse Reference (A-Z)</h3>
            <div className="grid grid-cols-6 gap-2 text-[10px] font-mono">
              {Object.entries(MORSE_MAP).filter(([k]) => k !== ' ').map(([char, code]) => (
                <div key={char} className="flex justify-between p-1 bg-slate-50 rounded">
                  <span className="font-bold">{char}</span>
                  <span className="text-slate-400">{code}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Panel({ label, icon, value, onChange, placeholder, onCopy, isCopied }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col gap-3"
    >
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2 text-slate-400">
          {icon}
          <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
        </div>
        <button
          onClick={onCopy}
          className="p-2 hover:bg-white rounded-xl transition-all text-slate-400 hover:text-slate-900"
        >
          {isCopied ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Copy size={16} />}
        </button>
      </div>
      <div className="relative">
        <textarea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full h-80 p-6 bg-white rounded-[2rem] shadow-sm border border-slate-200 focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all resize-none font-mono text-lg leading-relaxed"
        />
        <div className="absolute bottom-6 right-6 px-3 py-1 bg-slate-50 rounded-full text-[10px] font-bold text-slate-300 pointer-events-none">
          {value.length}
        </div>
      </div>
    </motion.div>
  );
}
