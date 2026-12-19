import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { updateProduct, resetProductSuccess } from "../../redux/slices/productSlice";
import axiosInstance from "../../utils/axiosConfig";
import { apiErrorMessage } from "../../utils/format";
import ProductForm from "../../components/ProductForm";
import EmptyState from "../../components/ui/EmptyState";
import { PageLoader } from "../../components/Loader";

const EditProductPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axiosInstance
      .get(`/api/products/${id}`)
      .then(({ data }) => {
        const p = data.data;
        setInitial({
          name: p.name || "",
          // category is stored as a plain id string ("vegetables")
          category: p.category?._id || p.category || "",
          description: p.description || "",
          price: String(p.price ?? ""),
          unit: p.unit || "kg",
          quantityAvailable: String(p.quantityAvailable ?? ""),
          isOrganic: Boolean(p.isOrganic),
        });
      })
      .catch((err) => setError(apiErrorMessage(err, "Product not found")));
  }, [id]);

  const handleSubmit = async (productData) => {
    try {
      await dispatch(updateProduct({ id, productData })).unwrap();
      dispatch(resetProductSuccess());
      navigate("/farmer/products");
    } catch {
      /* toast shown by the slice */
    }
  };

  if (error) {
    return (
      <div className="page max-w-xl">
        <EmptyState
          icon="🤷"
          title="Can't edit this product"
          description={error}
          action={
            <Link to="/farmer/products" className="btn btn-primary">
              Back to my products
            </Link>
          }
        />
      </div>
    );
  }

  if (!initial) return <PageLoader label="Loading product…" />;

  return (
    <ProductForm
      initial={initial}
      title="Edit product"
      subtitle={initial.name}
      submitLabel="Save changes"
      onSubmit={handleSubmit}
    />
  );
};

export default EditProductPage;
