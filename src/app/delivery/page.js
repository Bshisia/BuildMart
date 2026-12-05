import PageLayout from '../components/PageLayout';

export default function DeliveryPage() {
  return (
    <PageLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary mb-2">Delivery Information</h1>
        <p className="text-gray-600">Free delivery on orders over KES 50,000. Delivery within 1-3 business days.</p>
      </div>
    </PageLayout>
  );
}
