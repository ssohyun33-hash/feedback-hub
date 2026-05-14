import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-slate-50 flex flex-col items-center justify-center z-[100]">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
        className="flex flex-col items-center gap-6"
      >
        <div className="w-16 h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center border border-slate-200">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-extrabold text-slate-800 tracking-tight">Rat Millo</h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Initializing Secure Environment</p>
        </div>
      </motion.div>
    </div>
  );
}
