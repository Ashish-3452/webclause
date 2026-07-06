'use client';

import { Suspense, useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import SignatureCanvas from 'react-signature-canvas';
import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function AgreementContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const router = useRouter();
  const sigRef = useRef({});
  const [agreement, setAgreement] = useState(null);
  const [signed, setSigned] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchAgreement = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/client/agreements`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await res.json();
        const found = data.find(a => a._id === id);
        setAgreement(found);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAgreement();
  }, [id]);

  const handleSign = async () => {
    if (!sigRef.current.isEmpty()) {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/client/agreements/${id}/sign`, {
          method: 'PUT',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (res.ok) {
          setSigned(true);
          setTimeout(() => router.push('/dashboard'), 2000);
        } else {
          alert('Signing failed');
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      alert('Please provide your signature.');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading...</div>;
  }
  if (!agreement) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center">
        <p className="text-xl mb-4">Agreement not found</p>
        <Link href="/dashboard" className="text-blue-400 hover:underline">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">{agreement.title}</h1>
        <div className="bg-gray-800 p-6 rounded-lg mb-8">
          <p className="mb-4"><strong>Scope of Work:</strong> {agreement.scopeOfWork}</p>
          <p className="mb-4"><strong>Payment Terms:</strong> {agreement.paymentTerms}</p>
          <p><strong>Status:</strong> <span className="capitalize">{agreement.status}</span></p>
        </div>
        {agreement.status === 'sent' && !signed && (
          <div className="bg-gray-800 p-6 rounded-lg mb-8">
            <h2 className="text-xl font-bold mb-4">Sign Agreement</h2>
            <SignatureCanvas
              ref={sigRef}
              penColor="black"
              canvasProps={{ className: 'signature-canvas bg-white rounded', width: 500, height: 200 }}
            />
            <button onClick={() => sigRef.current.clear()} className="bg-gray-600 px-4 py-2 rounded mt-2 mr-2">Clear</button>
            <button onClick={handleSign} className="bg-green-600 px-6 py-2 rounded mt-2">Sign & Accept</button>
          </div>
        )}
        {agreement.status === 'signed' && (
          <div className="bg-green-800 p-4 rounded mb-8">
            This agreement has been signed on {new Date(agreement.signedAt).toLocaleDateString()}.
          </div>
        )}
        <Link href="/dashboard" className="text-blue-400 hover:underline">← Back to Dashboard</Link>
      </div>
    </div>
  );
}

export default function AgreementDetail() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading...</div>}>
      <AgreementContent />
    </Suspense>
  );
}