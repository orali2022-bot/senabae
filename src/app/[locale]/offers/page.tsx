'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Offer {
  id: string;
  title: string;
  description: string;
  budget: number;
  category: string;
  deadline: string;
  user: {
    name: string;
  };
}

export default function OffersPage({ 
  params 
}: { 
  params: Promise<{ locale: string }> 
}) {
  const [locale, setLocale] = useState<string>('en');
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const resolvedParams = await params;
      setLocale(resolvedParams.locale);
    })();
  }, [params]);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const response = await fetch('/api/offers');
        const data = await response.json();
        setOffers(data.data.offers);
      } catch (error) {
        console.error('Failed to fetch offers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Offers</h1>
          <Link
            href={`/${locale}/offers/create`}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Create Offer
          </Link>
        </div>

        {offers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">No offers available yet</p>
            <Link
              href={`/${locale}/offers/create`}
              className="text-blue-600 hover:underline"
            >
              Be the first to create one
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {offers.map((offer) => (
              <div key={offer.id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold mb-2">{offer.title}</h2>
                    <p className="text-gray-600 mb-4">{offer.description.substring(0, 150)}...</p>
                    <div className="flex gap-4 flex-wrap">
                      <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                        {offer.category}
                      </span>
                      <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                        ${offer.budget}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/${locale}/offers/${offer.id}`}
                    className="text-blue-600 hover:underline ml-4"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
