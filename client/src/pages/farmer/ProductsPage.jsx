import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getFarmerProducts,
  deleteProduct,
} from "../../redux/slices/productSlice";
import { recordSale } from "../../redux/slices/saleSlice";
import Loader from "../../components/Loader";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaBox,
  FaMoneyBillWave,
  FaCalendar,
} from "react-icons/fa";
import { filterValidImageUrls } from "../../utils/imageCleanup";
import { isValidObjectId } from "../../utils/objectId";
import { getCategoryName } from "../../utils/farmingCategories";
import { toast } from "react-toastify";

const ProductsPage = () => {
  const dispatch = useDispatch();
  const { farmerProducts = [], loading } = useSelector((state) => state.products);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [productToSell, setProductToSell] = useState(null);
  const [saleQuantity, setSaleQuantity] = useState("");
  const [saleDate, setSaleDate] = useState("");
  const [dataFetched, setDataFetched] = useState(false);

  // Fetch data only once on component mount
  useEffect(() => {
    let mounted = true;

    if (!dataFetched) {
      dispatch(getFarmerProducts())
        .then(() => {
          if (mounted) {
            setDataFetched(true);
          }
        })
        .catch((error) => {
          console.error('Error fetching farmer products:', error);
          if (mounted) {
            setDataFetched(true);
          }
        });
    }

    // Cleanup function
    return () => {
      mounted = false;
    };
  }, [dispatch, dataFetched]);

  // Filter products only when searchTerm or farmerProducts changes
  useEffect(() => {
    if (Array.isArray(farmerProducts)) {
      setFilteredProducts(
        farmerProducts.filter((product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredProducts([]);
    }
  }, [farmerProducts, searchTerm]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };
  const confirmDelete = () => {
    if (productToDelete && isValidObjectId(productToDelete._id)) {
      dispatch(deleteProduct(productToDelete._id))
        .unwrap()
        .then(() => {
          setShowDeleteModal(false);
          setProductToDelete(null);
        })
        .catch((error) => {
          console.error('Error deleting product:', error);
          // Error already handled by Redux reducer
          setShowDeleteModal(false);
          setProductToDelete(null);
        });
    } else {
      setShowDeleteModal(false);
      setProductToDelete(null);
    }
  };

  const handleSaleClick = (product) => {
    setProductToSell(product);
    setSaleQuantity("");
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    setSaleDate(today);
    setShowSaleModal(true);
  };

  const confirmSale = () => {
    if (!productToSell || !saleQuantity) {
      toast.error("Please enter a valid quantity");
      return;
    }

    if (!saleDate) {
      toast.error("Please select a sale date");
      return;
    }

    const quantity = parseFloat(saleQuantity);
    
    if (quantity <= 0) {
      toast.error("Quantity must be greater than 0");
      return;
    }

    if (quantity > productToSell.quantityAvailable) {
      toast.error(`Only ${productToSell.quantityAvailable} ${productToSell.unit} available`);
      return;
    }

    dispatch(recordSale({
      productId: productToSell._id,
      quantitySold: quantity,
      saleDate: saleDate
    }))
      .unwrap()
      .then((response) => {
        toast.success(`Sale recorded! Revenue: ₹${response.sale.totalRevenue.toFixed(2)}`);
        setShowSaleModal(false);
        setProductToSell(null);
        setSaleQuantity("");
        setSaleDate("");
        // Refresh products to show updated quantity
        dispatch(getFarmerProducts());
      })
      .catch((error) => {
        toast.error(error || "Failed to record sale");
      });
  };

  // Only show loader on initial load
  if (loading && !dataFetched && farmerProducts.length === 0) {
    return <Loader />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">My Products</h1>
          <p className="text-gray-600 dark:text-gray-300">Manage your product inventory</p>
        </div>
        <Link
          to="/farmer/products/add"
          className="mt-4 md:mt-0 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
        >
          <FaPlus />
          <span>Add New Product</span>
        </Link>
      </div>

      <div className="mb-8">
        <div className="relative max-w-md">
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search products..."
            className="w-full px-4 py-2 pl-10 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 focus:border-transparent"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400 dark:text-gray-500" />
          </div>
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="text-center px-6 py-3 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="text-center px-6 py-3 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="text-center px-6 py-3 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="text-center px-6 py-3 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-right px-6 py-3 text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredProducts.map((product) => (
                  <tr key={product._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">                      <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden mr-3">
                        {(() => {
                          const validImages = filterValidImageUrls(product.images);
                          return validImages && validImages.length > 0 ? (
                            <img
                              src={validImages[0] || "/placeholder.svg"}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <FaBox className="text-green-500" />
                            </div>
                          );
                        })()}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {product.name}
                        </div>
                        {product.description && (
                          <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                            {product.description.substring(0, 50)}
                            {product.description.length > 50 ? "..." : ""}
                          </div>
                        )}
                      </div>
                    </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="text-sm font-semibold text-green-600 dark:text-green-400">
                        ₨{product.price.toFixed(2)} / {product.unit}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div
                        className={`text-sm font-bold ${product.quantityAvailable === 0
                          ? "text-red-600 dark:text-red-400"
                          : product.quantityAvailable < 5
                            ? "text-orange-600 dark:text-orange-400"
                            : "text-blue-600 dark:text-blue-400"
                          }`}
                      >
                        {product.quantityAvailable} {product.unit}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="text-sm text-gray-900 dark:text-gray-100 font-medium">
                        {getCategoryName(product.category?._id || product.category) || "General"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${product.isActive
                          ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300"
                          }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => handleSaleClick(product)}
                          className="px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg shadow-md hover:shadow-lg transition-all flex items-center space-x-2 font-semibold disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed"
                          title="Record Sale"
                          disabled={product.quantityAvailable === 0}
                        >
                          <FaMoneyBillWave />
                          <span>SOLD</span>
                        </button>
                        <Link
                          to={`/farmer/products/edit/${product._id}`}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 flex items-center text-xl p-2"
                          title="Edit"
                        >
                          <FaEdit />
                        </Link>
                        <button
                          onClick={() => handleDeleteClick(product)}
                          className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-xl p-2"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <FaBox className="text-green-500 dark:text-green-400 text-5xl mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">No Products Found</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            {searchTerm
              ? "No products match your search criteria."
              : "You haven't added any products yet."}
          </p>
          <Link to="/farmer/products/add" className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all inline-block">
            Add Your First Product
          </Link>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-700 animate-fade-in">
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Confirm Delete</h3>
            <p className="mb-6 text-gray-700 dark:text-gray-300">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-red-600 dark:text-red-400">{productToDelete?.name}</span>? This
              action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-6 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-6 py-2 bg-red-600 dark:bg-red-500 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600 font-medium shadow-md hover:shadow-lg transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sale Modal */}
      {showSaleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-700 animate-fade-in">
            <h3 className="text-xl font-bold mb-4 flex items-center text-gray-900 dark:text-white">
              <FaMoneyBillWave className="text-green-600 dark:text-green-400 mr-2 text-2xl" />
              Record Sale
            </h3>
            
            <div className="mb-6">
              <div className="mb-4 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                <p className="text-gray-700 dark:text-gray-300 mb-2">
                  <span className="font-semibold">Product:</span> <span className="text-gray-900 dark:text-white">{productToSell?.name}</span>
                </p>
                <p className="text-gray-700 dark:text-gray-300 mb-2">
                  <span className="font-semibold">Price per {productToSell?.unit}:</span> <span className="text-green-600 dark:text-green-400 font-bold">₹{productToSell?.price.toFixed(2)}</span>
                </p>
                <p className="text-gray-700 dark:text-gray-300">
                  <span className="font-semibold">Available:</span> <span className="text-blue-600 dark:text-blue-400 font-bold">{productToSell?.quantityAvailable} {productToSell?.unit}</span>
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
                  Quantity Sold ({productToSell?.unit})
                </label>
                <input
                  type="number"
                  value={saleQuantity}
                  onChange={(e) => setSaleQuantity(e.target.value)}
                  placeholder="Enter quantity sold"
                  min="0"
                  max={productToSell?.quantityAvailable}
                  step="0.1"
                  className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400"
                />
              </div>

              <div>
                <label className="flex items-center text-gray-700 dark:text-gray-300 font-semibold mb-2">
                  <FaCalendar className="mr-2 text-green-600 dark:text-green-400" />
                  Sale Date
                </label>
                <input
                  type="date"
                  value={saleDate}
                  onChange={(e) => setSaleDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  required
                  className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Select the date when this product was sold (defaults to today)
                </p>
              </div>

              {saleQuantity && (
                <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/30 rounded-lg border-2 border-green-200 dark:border-green-700">
                  <p className="text-green-800 dark:text-green-300 font-bold text-lg">
                    Total Revenue: <span className="text-2xl">₹{(parseFloat(saleQuantity) * productToSell?.price).toFixed(2)}</span>
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowSaleModal(false);
                  setProductToSell(null);
                  setSaleQuantity("");
                  setSaleDate("");
                }}
                className="px-6 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmSale}
                className="px-6 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg font-semibold shadow-md hover:shadow-lg transition-all"
              >
                Record Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
