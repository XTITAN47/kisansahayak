import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { createProduct, resetProductSuccess } from "../../redux/slices/productSlice";
import ProductForm from "../../components/ProductForm";

const AddProductPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    try {
      await dispatch(createProduct(data)).unwrap();
      dispatch(resetProductSuccess());
      navigate("/farmer/products");
    } catch {
      /* toast shown by the slice */
    }
  };

  return (
    <ProductForm
      title="Add a product"
      subtitle="It will be listed in the marketplace right away."
      submitLabel="Add product"
      onSubmit={handleSubmit}
    />
  );
};

export default AddProductPage;
