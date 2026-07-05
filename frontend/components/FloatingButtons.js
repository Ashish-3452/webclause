export default function FloatingButtons() {
  return (
    <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50">
      <a href="https://wa.me/919876543210" target="_blank" className="bg-green-500 text-white p-3 rounded-full shadow-lg hover:bg-green-600">
        WhatsApp
      </a>
      <a href="tel:+919876543210" className="bg-blue-500 text-white p-3 rounded-full shadow-lg hover:bg-blue-600">
        Call Now
      </a>
    </div>
  );
}