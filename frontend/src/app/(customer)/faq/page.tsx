export default function FAQ() {
  return (
    <div className="max-w-[1280px] mx-auto px-10 py-12">
      <h1 className="text-3xl font-bold text-primary-deep mb-4">Frequently Asked Questions</h1>
      <p className="text-text-muted mb-4">
        <strong>How do I book an appointment?</strong><br />
        Browse our services, select a branch and therapist, choose your preferred date and time, then
        confirm your booking. You'll receive a confirmation email with your booking details and a unique
        booking code.
      </p>
      <p className="text-text-muted mb-4">
        <strong>Can I cancel or reschedule?</strong><br />
        Yes, you can cancel or reschedule pending bookings from your My Bookings page. Cancellations
        made at least 24 hours before the appointment are free of charge.
      </p>
      <p className="text-text-muted">
        <strong>What is my booking code for?</strong><br />
        Your booking code (e.g. BA-28473) helps our staff quickly find your appointment when you arrive
        at the salon. Just mention or show the code at the front desk.
      </p>
    </div>
  );
}
