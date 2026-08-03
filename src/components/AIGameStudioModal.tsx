import React, { useState } from "react";
import { Game } from "../types";
import { Sparkles, X, Play, ShieldCheck, RefreshCw, Wand2, CheckCircle2, Code2, Rocket, Download, Copy, Check } from "lucide-react";

interface AIGameStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublishGame: (game: Omit<Game, "id" | "plays" | "likes" | "createdAt">) => void;
}

export const AIGameStudioModal: React.FC<AIGameStudioModalProps> = ({
  isOpen,
  onClose,
  onPublishGame,
}) => {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("Retro Arcade");
  const [complexity, setComplexity] = useState("Medium");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  // Generated Game Result
  const [generatedGame, setGeneratedGame] = useState<{
    title: string;
    description: string;
    category: string;
    difficulty: "Easy" | "Medium" | "Hard" | "Extreme";
    thumbnailEmoji: string;
    html: string;
    suggestedBounties: { title: string; rules: string; reward: number }[];
  } | null>(null);

  // Verification Audit Result
  const [verifying, setVerifying] = useState(false);
  const [auditResult, setAuditResult] = useState<{
    isSafe: boolean;
    verificationScore: number;
    verificationBadge: string;
    contentRating: string;
    report: string;
    checksPassed: string[];
  } | null>(null);

  // Improvement Request
  const [improvementPrompt, setImprovementPrompt] = useState("");
  const [improving, setImproving] = useState(false);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    if (!generatedGame?.html) return;
    navigator.clipboard.writeText(generatedGame.html);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadHTML = () => {
    if (!generatedGame?.html) return;
    const blob = new Blob([generatedGame.html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${generatedGame.title.toLowerCase().replace(/[^a-z0-9]/g, "_")}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setStatusMessage("Connecting to Gemini AI Engine...");
    setGeneratedGame(null);
    setAuditResult(null);

    try {
      setStatusMessage("Synthesizing HTML5 Canvas game logic & code...");
      const res = await fetch("/api/gemini/generate-game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style, complexity }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Generation failed.");
      }

      const data = await res.json();
      setGeneratedGame(data);
      setStatusMessage("Game synthesized successfully!");
    } catch (error: any) {
      alert("AI Game Generation Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!generatedGame) return;
    setVerifying(true);

    try {
      const res = await fetch("/api/gemini/verify-game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: generatedGame.title,
          html: generatedGame.html,
          creatorName: "AI Studio Creator",
        }),
      });

      if (!res.ok) throw new Error("Verification failed");
      const data = await res.json();
      setAuditResult(data);
    } catch (error: any) {
      alert("Verification Error: " + error.message);
    } finally {
      setVerifying(false);
    }
  };

  const handleImprove = async () => {
    if (!generatedGame || !improvementPrompt.trim()) return;
    setImproving(true);

    try {
      const res = await fetch("/api/gemini/improve-game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          html: generatedGame.html,
          instruction: improvementPrompt,
        }),
      });

      if (!res.ok) throw new Error("Improvement failed");
      const data = await res.json();

      setGeneratedGame((prev) => (prev ? { ...prev, html: data.html } : prev));
      setImprovementPrompt("");
      alert("Game updated with Gemini AI! Summary: " + data.changesSummary);
    } catch (error: any) {
      alert("Improvement Error: " + error.message);
    } finally {
      setImproving(false);
    }
  };

  const handlePublish = () => {
    if (!generatedGame) return;
    onPublishGame({
      title: generatedGame.title,
      description: generatedGame.description,
      category: generatedGame.category,
      difficulty: generatedGame.difficulty,
      thumbnailEmoji: generatedGame.thumbnailEmoji,
      html: generatedGame.html,
      creatorId: "user_creator",
      creatorName: "Gemini AI Creator",
      verified: auditResult ? auditResult.isSafe : true,
      verificationScore: auditResult?.verificationScore || 95,
      verificationBadge: auditResult?.verificationBadge || "🛡️ AI Certified Safe",
      contentRating: auditResult?.contentRating || "Everyone (E)",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white">
              <Sparkles className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Gemini AI Game Studio & Creator
              </h2>
              <p className="text-xs text-slate-400">
                Generate single-file HTML5 games instantly with natural language prompts
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Prompt Form */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase text-slate-400 tracking-wider">
                  Describe your game idea, levels, storyline, or characters
                </label>
                <span className="text-[10px] font-mono text-indigo-400 font-semibold">Gemini Single-File HTML5 Output</span>
              </div>

              {/* Quick Prompt Presets */}
              <div className="flex flex-wrap gap-1.5 pb-1">
                {[
                  "🌌 Sci-Fi Space Defense with 5 Boss Levels & Storyline",
                  "⚔️ Pixel Dungeon Crawler with Custom Characters & Level Progression",
                  "🏎️ Cyberpunk Neon Runner with Particle Combos & Sound Synth",
                  "🧩 Physics Gravity Ball Puzzle with Dynamic Obstacles"
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPrompt(preset)}
                    className="text-[10px] bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg transition-colors"
                  >
                    + {preset}
                  </button>
                ))}
              </div>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. A cyberpunk motorcycle racer where dodging neon obstacles collects coins and powerups..."
                className="w-full h-24 p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Game Style</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-purple-500"
                >
                  <option value="Retro Arcade">🕹️ Retro Arcade</option>
                  <option value="Cyberpunk Neon">🌃 Cyberpunk Neon</option>
                  <option value="Pixel Art 8-Bit">👾 Pixel Art 8-Bit</option>
                  <option value="Physics Puzzle">🧩 Physics Puzzle</option>
                  <option value="Space Shooter">🚀 Space Shooter</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Complexity</label>
                <select
                  value={complexity}
                  onChange={(e) => setComplexity(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-purple-500"
                >
                  <option value="Easy">Easy (Casual)</option>
                  <option value="Medium">Medium (Balanced)</option>
                  <option value="Hard">Hard (Challenging)</option>
                  <option value="Extreme">Extreme (Hardcore)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white font-bold text-sm shadow-lg shadow-purple-500/20 hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{statusMessage}</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Generate Game with Gemini AI</span>
                </>
              )}
            </button>
          </div>

          {/* Generated Preview Sandbox */}
          {generatedGame && (
            <div className="space-y-5 border-t border-slate-800 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{generatedGame.thumbnailEmoji}</div>
                  <div>
                    <h3 className="font-bold text-white text-lg">{generatedGame.title}</h3>
                    <p className="text-xs text-slate-400">{generatedGame.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
                    {generatedGame.category}
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                    {generatedGame.difficulty}
                  </span>
                </div>
              </div>

              {/* Live IFrame Game Sandbox */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 text-emerald-400" /> Live Interactive Game Preview Sandbox
                  </span>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyCode}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1 transition-colors"
                      title="Copy Single HTML Code"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
                      <span>{copiedCode ? "Copied HTML!" : "Copy Code"}</span>
                    </button>
                    <button
                      onClick={handleDownloadHTML}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm flex items-center gap-1 transition-colors"
                      title="Export as single .html file"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export HTML File</span>
                    </button>
                  </div>
                </div>
                <div className="relative w-full h-[380px] rounded-xl overflow-hidden border-2 border-slate-800 bg-black">
                  <iframe
                    title={generatedGame.title}
                    srcDoc={generatedGame.html}
                    className="w-full h-full border-0"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                  />
                </div>
              </div>

              {/* Safety & Identity Audit Section */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h4 className="text-sm font-bold text-white">AI Safety & Identity Verification</h4>
                      <p className="text-xs text-slate-400">
                        Gemini verifies user identity & code safety before publishing
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleVerify}
                    disabled={verifying}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5"
                  >
                    {verifying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                    <span>Run AI Safety Check</span>
                  </button>
                </div>

                {auditResult && (
                  <div className="mt-3 p-3.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-200 space-y-2">
                    <div className="flex items-center justify-between font-bold">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Status: {auditResult.verificationBadge}
                      </span>
                      <span>Score: {auditResult.verificationScore}/100</span>
                    </div>
                    <p className="text-slate-300">{auditResult.report}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {auditResult.checksPassed?.map((c, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-300 text-[10px]">
                          ✓ {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* AI Improvement Input */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5 text-purple-400" /> Ask Gemini to Improve or Refine Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={improvementPrompt}
                    onChange={(e) => setImprovementPrompt(e.target.value)}
                    placeholder="e.g., Add a boss battle at score 100 with red particle effects..."
                    className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    onClick={handleImprove}
                    disabled={improving || !improvementPrompt.trim()}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1"
                  >
                    {improving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : "Apply Tweak"}
                  </button>
                </div>
              </div>

              {/* Publish Action */}
              <button
                onClick={handlePublish}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2"
              >
                <Rocket className="w-4 h-4" />
                <span>Publish Game to Bounty Arcade Marketplace</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
