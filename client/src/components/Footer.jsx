import React from 'react';
import ChitkaraLogo from './ChitkaraLogo';
import { MapPin, Phone, Mail, ShieldCheck, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-20 border-t-4 border-[#C4161C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: University Identity */}
          <div className="md:col-span-2">
            <ChitkaraLogo light={true} size="md" />
            <p className="mt-4 text-xs text-slate-400 max-w-md leading-relaxed">
              Official Lost and Found Digital Network for Chitkara University Punjab Campus. Built to connect students, faculty, and campus security in reuniting lost belongings across Academic Blocks, Cafeterias, and Hostels.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verified Student Community & Safe Handover Points</span>
            </div>
          </div>

          {/* Col 2: Campus Location */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Campus Address</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C4161C] flex-shrink-0 mt-0.5" />
                <span>Chandigarh-Patiala National Highway (NH-64), Rajpura, Patiala, Punjab - 140401</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C4161C] flex-shrink-0" />
                <span>Security / Caretaker Office: +91 1762 507084</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C4161C] flex-shrink-0" />
                <span>lostandfound@chitkara.edu.in</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Academic Submission Info */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Course Project</h4>
            <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700 text-xs text-slate-300 space-y-1.5">
              <div className="font-semibold text-red-300">24CAI0303 - Back End Engineering</div>
              <div className="text-slate-400">Chitkara University Institute of Engineering & Technology (CUIET)</div>
              <div className="pt-2 border-t border-slate-700 text-[11px] text-slate-400">
                <span className="font-medium text-slate-300">Team:</span> 3 Members Project
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 text-xs flex flex-col sm:flex-row items-center justify-between text-slate-500 gap-4">
          <div>
            © {new Date().getFullYear()} Chitkara University. All rights reserved. Chalkpad ERP Integration.
          </div>
          <div className="flex items-center gap-1">
            <span>Engineered with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 inline fill-red-500" />
            <span>by CUIET Students</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
