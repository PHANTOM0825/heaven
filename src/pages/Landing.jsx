import { useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Brain, LineChart, Heart, Sparkles, Activity, ShieldCheck, ArrowRight } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  
  // Parallax effects
  const y1 = useTransform(scrollY, [0, 1000], [0, -150]);
  const y2 = useTransform(scrollY, [0, 1000], [0, -250]);
  const y3 = useTransform(scrollY, [0, 1000], [0, -100]);
  const opacityFade = useTransform(scrollY, [0, 300], [1, 0]);

  return (
    <div className="bg-[#0B0F1A] min-h-screen text-slate-200 overflow-hidden font-sans selection:bg-primary-500/30">
      
      {/* --- CINEMATIC BACKGROUND --- */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full bg-primary-600/10 blur-[120px] mix-blend-screen animate-blob" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-lavender-600/10 blur-[130px] mix-blend-screen animate-blob animation-delay-2000" />
        <div className="absolute top-[20%] left-[50%] -translate-x-1/2 w-[50vw] h-[50vw] rounded-full bg-calm-500/5 blur-[100px] mix-blend-screen animate-blob animation-delay-4000" />
        
        {/* Subtle grid texture overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA0MCAwIEwgMCAwIDAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsIDI1NSwgMjU1LCAwLjAyKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50" />
      </div>

      {/* --- FLOATING 3D ELEMENTS --- */}
      <div className="fixed inset-0 z-10 pointer-events-none">
        
        {/* Top Right Brain Puck */}
        <motion.div 
          style={{ y: y2 }}
          animate={{ y: [0, -15, 0], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[15%] right-[15%] lg:right-[25%]"
        >
          <div className="relative group">
            <div className="absolute inset-0 bg-primary-500 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity" />
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center shadow-2xl shadow-primary-500/20 transform rotate-12">
              <Brain className="w-10 h-10 md:w-12 md:h-12 text-primary-300" />
            </div>
          </div>
        </motion.div>

        {/* Bottom Left Chart Puck */}
        <motion.div 
          style={{ y: y1 }}
          animate={{ y: [0, 20, 0], rotate: [10, 0, 10] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[60%] left-[10%] lg:left-[20%]"
        >
          <div className="relative group">
            <div className="absolute inset-0 bg-lavender-500 blur-2xl opacity-20" />
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center shadow-2xl shadow-lavender-500/20 transform -rotate-12">
              <LineChart className="w-8 h-8 md:w-10 md:h-10 text-lavender-300" />
            </div>
          </div>
        </motion.div>

        {/* Middle Right Heart Puck */}
        <motion.div 
          style={{ y: y3 }}
          animate={{ y: [0, -25, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-[50%] right-[10%] lg:right-[15%] hidden md:block"
        >
          <div className="w-14 h-14 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-xl shadow-rose-500/10 transform rotate-45">
            <Heart className="w-6 h-6 text-rose-300 -rotate-45" />
          </div>
        </motion.div>
        
        {/* Center Sparkles Puck */}
        <motion.div 
          style={{ y: y2 }}
          animate={{ y: [0, 15, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-[20%] left-[15%] lg:left-[25%] hidden md:block"
        >
          <div className="w-12 h-12 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center shadow-xl shadow-calm-500/10">
            <Sparkles className="w-5 h-5 text-calm-300" />
          </div>
        </motion.div>
      </div>

      {/* --- HERO CONTENT --- */}
      <header className="relative z-20 w-full px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Heaven" className="w-12 h-12 object-contain drop-shadow-lg" />
          <span className="font-bold text-white tracking-wide text-xl font-sans">Heaven</span>
        </div>
        <button 
          onClick={() => navigate('/auth')}
          className="text-sm font-semibold text-slate-300 hover:text-white transition-colors"
        >
          Sign In
        </button>
      </header>

      <main className="relative z-20 flex flex-col items-center justify-center min-h-[85vh] text-center px-4 w-full">
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8"
        >
          <Activity className="w-4 h-4 text-primary-400" />
          <span className="text-sm font-medium text-primary-200">AI-Powered Reflection Engine</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className="text-5xl md:text-7xl lg:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40 mb-6 max-w-4xl tracking-tight leading-tight mix-blend-plus-lighter"
        >
          Understand Your Mind.<br/>Improve Your Life.
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
          className="text-lg md:text-xl text-slate-400 max-w-2xl mb-12 font-light leading-relaxed"
        >
          Track your emotional landscape, discover hidden patterns with AI insights, and practice guided therapeutic journaling in a secure, private space.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <button 
            onClick={() => navigate('/auth')}
            className="group relative px-8 py-4 bg-primary-600 hover:bg-primary-500 text-white rounded-2xl font-bold text-lg shadow-[0_0_40px_rgba(79,70,229,0.4)] hover:shadow-[0_0_60px_rgba(79,70,229,0.6)] transition-all duration-300 hover:scale-105 flex items-center gap-3"
          >
            Get Started
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 rounded-2xl border border-white/20"></div>
          </button>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div 
          style={{ opacity: opacityFade }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Discover</span>
          <div className="w-px h-12 bg-gradient-to-b from-slate-500 to-transparent"></div>
        </motion.div>
      </main>

      {/* --- INFO CARDS SECTION --- */}
      <section className="relative z-20 py-24 pb-32 px-6 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-3 gap-6">
          
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="group p-8 rounded-3xl bg-white/5 backdrop-blur-lg border border-white/10 hover:bg-white/10 transition-colors"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary-500/20 flex items-center justify-center mb-6 border border-primary-500/30 group-hover:scale-110 transition-transform">
              <Brain className="w-7 h-7 text-primary-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">AI Pattern Matching</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Our local rule-based engine detects correlations between your sleep, stress, and mood without ever sending data to the cloud.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="group p-8 rounded-3xl bg-white/5 backdrop-blur-lg border border-white/10 hover:bg-white/10 transition-colors"
          >
            <div className="w-14 h-14 rounded-2xl bg-calm-500/20 flex items-center justify-center mb-6 border border-calm-500/30 group-hover:scale-110 transition-transform">
              <Activity className="w-7 h-7 text-calm-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Therapeutic Journaling</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Practice proven Cognitive Behavioral Therapy (CBT) techniques to identify, challenge, and reframe negative thoughts instantly.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="group p-8 rounded-3xl bg-white/5 backdrop-blur-lg border border-white/10 hover:bg-white/10 transition-colors"
          >
            <div className="w-14 h-14 rounded-2xl bg-lavender-500/20 flex items-center justify-center mb-6 border border-lavender-500/30 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-7 h-7 text-lavender-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">100% Private Offline Core</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Your mental wellness data is highly sensitive. Everything operates locally until you decide to securely sync with your encrypted account.
            </p>
          </motion.div>

        </div>
      </section>

    </div>
  );
}
