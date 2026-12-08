import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import EnquiryForm from '../../components/public/EnquiryForm';

export default function PublicContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-up">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
              Get in Touch
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
              Speak With an EstatePulse Advisor
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Have a question about an available property, financing, or scheduling a private tour?
              Send us an enquiry and our team will respond promptly.
            </p>
          </div>

          <div className="space-y-3">
            <div className="glass-card flex items-start gap-3.5 rounded-2xl p-4">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <p className="text-sm font-semibold text-white">Advisory Office</p>
                <p className="text-xs text-slate-400">500 Brickell Bay Drive, Suite 2400, Miami, FL</p>
              </div>
            </div>

            <div className="glass-card flex items-start gap-3.5 rounded-2xl p-4">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <p className="text-sm font-semibold text-white">Email</p>
                <p className="text-xs text-slate-400">advisory@estatepulse.local</p>
              </div>
            </div>

            <div className="glass-card flex items-start gap-3.5 rounded-2xl p-4">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <p className="text-sm font-semibold text-white">Direct Line</p>
                <p className="text-xs text-slate-400">+1 (305) 555-0199</p>
              </div>
            </div>

            <div className="glass-card flex items-start gap-3.5 rounded-2xl p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <p className="text-sm font-semibold text-white">Consultation Hours</p>
                <p className="text-xs text-slate-400">Mon – Sat: 9:00 AM – 6:30 PM</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm />
        </div>
      </div>
    </div>
  );
}
