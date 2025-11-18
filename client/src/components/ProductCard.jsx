import { Link } from "react-router-dom";
import { placeholder } from "../assets";
import { filterValidImageUrls } from "../utils/imageCleanup";
import { getCategoryName } from "../utils/farmingCategories";

const ProductCard = ({ product }) => {
  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = placeholder;
  };

  // Filter out any blob URLs for safety
  const validImages = filterValidImageUrls(product.images);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="relative h-48 overflow-hidden">
        {validImages && validImages.length > 0 ? (
          <img
            src={validImages[0]}
            alt={product.name}
            onError={handleImageError}
            className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div>
            <img
              src={placeholder}
              alt="placeholder"
              className="w-full h-full object-cover"
            />
          </div>
        )}
        {product.isOrganic && (
          <span className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 text-xs font-semibold rounded-full shadow-md">
            Organic
          </span>
        )}
        <span className={`absolute top-2 left-2 px-3 py-1 text-xs font-semibold rounded-full shadow-md ${product.quantityAvailable > 0
          ? "bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300"
          : "bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300"
          }`}>
          {product.quantityAvailable > 0 ? "In Stock" : "Out of Stock"}
        </span>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-1 truncate text-gray-900 dark:text-white">{product.name}</h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-2">
          {getCategoryName(product.category?._id || product.category) || "General"}
        </p>

        {/* Farmer Information */}
        {product.farmer && (
          <div className="flex items-center gap-2 mb-3 text-sm text-gray-600 dark:text-gray-400">
            <span>by {product.farmer.name}</span>
          </div>
        )}

        <div className="flex justify-between items-center">
          <span className="text-green-600 dark:text-green-400 font-bold text-lg">
            ₨{product.price.toFixed(2)} / {product.unit}
          </span>
          <Link
            to={`/products/${product._id}`}
            className="text-sm text-green-500 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium transition-colors"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
