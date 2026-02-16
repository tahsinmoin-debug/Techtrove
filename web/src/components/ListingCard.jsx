export default function ListingCard({ item }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-gray-100">
        {item.image ? (
          <img
            src={item.image}
            alt={item.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            No Image
          </div>
        )}
      </div>

      <h3 className="mt-3 line-clamp-1 text-lg font-semibold">{item.title}</h3>
      <p className="text-sm text-gray-500">
        {item.brand_name ? `${item.brand_name} • ` : ""}
        {item.category_name || ""}
      </p>

      <div className="mt-2 flex items-center justify-between">
        <span className="text-xl font-bold">৳{Number(item.price).toLocaleString()}</span>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs">
          {item.item_condition}
        </span>
      </div>
    </div>
  );
}
