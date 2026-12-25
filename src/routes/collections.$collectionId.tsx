
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { collections } from "@/lib/collections";
import { Button } from "@/components/ui/button";
import { OrderModal } from "@/components/rivi/OrderModal";

type OrderProduct = {
  id: string;
  name: string;
  price: number;
  image: string;
};

export const Route = createFileRoute("/collections/$collectionId")({
  component: CollectionPage,
});

function CollectionPage() {
  const { collectionId } = Route.useParams();
  const [selectedProduct, setSelectedProduct] =
    useState<OrderProduct | null>(null);

  const collection = collections.find(
    (item) => item.id === collectionId
  );

  if (!collection) {
    return (
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-2xl font-bold">
          Collection not found
        </h1>
      </div>
    );
  }

  return (
    <>
      <main className="container mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-8">
          {collection.name}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {collection.products.map((product, index) => (
            <div
              key={product.name}
              className="border rounded-lg overflow-hidden bg-white shadow-sm"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-72 object-cover"
                loading="lazy"
              />

              <div className="p-4">
                <h2 className="text-lg font-semibold">
                  {product.name}
                </h2>

                <p className="mt-2 text-lg font-medium">
                  ₹{product.price.toLocaleString("en-IN")}
                </p>

                <Button
                  variant="rose"
                  className="w-full mt-4"
                  onClick={() =>
                    setSelectedProduct({
                      id: `${collection.id}-${index + 1}`,
                      name: product.name,
                      price: product.price,
                      image: product.image,
                    })
                  }
                >
                  Order Now
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>

      <OrderModal
        key={selectedProduct?.id ?? "closed"}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
}
