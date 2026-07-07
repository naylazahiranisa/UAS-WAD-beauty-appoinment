import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-[#D9E3F6] py-8">
      <div className="max-w-[1280px] mx-auto px-10 flex items-center justify-between">
        <div className="text-lg font-bold text-[#bc95c4]">Beauty Appointment</div>
        <div className="flex gap-6 text-sm text-text-muted">
          <Link href="/contact" className="hover:text-primary-deep transition-colors">Contact Us</Link>
          <Link href="/privacy-policy" className="hover:text-primary-deep transition-colors">Privacy Policy</Link>
          <Link href="/terms-of-service" className="hover:text-primary-deep transition-colors">Terms of Service</Link>
          <Link href="/faq" className="hover:text-primary-deep transition-colors">FAQ</Link>
        </div>
        <div className="text-sm text-text-muted">© 2024 Beauty Appointment. All rights reserved.</div>
      </div>
    </footer>
  );
}
