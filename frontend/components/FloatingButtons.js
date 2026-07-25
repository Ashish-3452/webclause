export default function FloatingButtons() {
  const phoneNumber = '917061571706';   // 👈 अपना असली नंबर यहाँ डालें (देश कोड के साथ, बिना +)
  const whatsappNumber = '917061571706'; // 👈 WhatsApp नंबर (आमतौर पर वही)

  return (
    <div className="fixed bottom-28 right-6 flex flex-col gap-3 z-40">
      {/* WhatsApp Button */}
      <a
        href={`https://wa.me/${whatsappNumber}?text=Hello%20WebClause%2C%20I%20need%20a%20website!`}
        target="_blank"
        rel="noopener noreferrer"
        className="bg-green-500 hover:bg-green-600 text-white p-3 rounded-full shadow-lg transition text-center text-sm font-medium"
      >
        💬 WhatsApp
      </a>

      {/* Call Now Button */}
      <a
        href={`tel:+${phoneNumber}`}
        className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full shadow-lg transition text-center text-sm font-medium"
      >
        📞 Call Now
      </a>
    </div>
  );
}