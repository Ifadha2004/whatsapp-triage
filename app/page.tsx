"use client";

import { useState } from 'react';
import { MessageSquare, AlertCircle, Send, CheckCircle2, Loader2 } from 'lucide-react';

export default function TriageDashboard() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runTriage = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/triage', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      // Check if response is okay before parsing
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Server Error: ${res.status}. Check your API Key and credits.`);
      }

      const data = await res.json();
      setLeads(data.leads || []);
    } catch (err: any) {
      console.error("Failed to fetch triage:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Lead Triage <span className="text-green-600">AI</span>
            </h1>
            <p className="text-slate-500 text-sm font-medium">Automated WhatsApp Lead Qualification</p>
          </div>
          
          <button 
            onClick={runTriage}
            disabled={loading}
            className="flex items-center gap-2 bg-[#25D366] hover:bg-[#20bd5b] text-white px-6 py-3 rounded-full font-bold shadow-md transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <MessageSquare className="w-5 h-5" />
                Process Inbound Leads
              </>
            )}
          </button>
        </header>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 text-sm font-medium">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && leads.length === 0 && !error && (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Send className="text-slate-300 w-8 h-8" />
            </div>
            <h3 className="text-slate-600 font-medium">No messages processed yet</h3>
            <p className="text-slate-400 text-sm">Click the button above to run the AI triage workflow.</p>
          </div>
        )}

        {/* Lead List */}
        <div className="space-y-4">
          {leads.map((lead, i) => (
            <div 
              key={i} 
              className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow animate-in fade-in slide-in-from-bottom-2 duration-300"
            >
              <div className="p-5">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex gap-2">
                    <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      lead.urgency === 'High' 
                        ? 'bg-red-100 text-red-600' 
                        : lead.urgency === 'Medium' 
                        ? 'bg-orange-100 text-orange-600' 
                        : 'bg-blue-100 text-blue-600'
                    }`}>
                      {lead.urgency} Urgency
                    </span>
                    <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      {lead.category}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1 tracking-tight">Inbound Message</p>
                  <p className="text-slate-800 text-base leading-relaxed italic">
                    "{lead.original_message}"
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-[#E7FFDB] p-4 rounded-xl">
                    <p className="text-[10px] text-green-700 font-bold uppercase mb-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> AI Draft Reply
                    </p>
                    <p className="text-slate-800 text-sm">
                      {lead.draft_reply}
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-2">Next Step</p>
                    <p className="text-slate-700 text-sm font-semibold">
                      {lead.next_action}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {leads.length > 0 && (
          <footer className="mt-8 text-center text-slate-400 text-[11px] font-medium uppercase tracking-widest">
            Prototype Complete • Build with AI
          </footer>
        )}
      </div>
    </div>
  );
}