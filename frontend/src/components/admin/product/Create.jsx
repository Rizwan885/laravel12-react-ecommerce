import React, { useEffect, useState, useRef, useMemo } from "react";
import Layout from "../../common/Layout";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../../common/Sidebar";
import { set, useForm } from "react-hook-form";
import JoditEditor from "jodit-react";
import { adminToken, apiUrl } from "../../common/http";
import { toast } from "react-toastify";

const Create = ({ placeholder }) => {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const editor = useRef(null);
  const [content, setContent] = useState("");
  const [gallery, setGallery] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [sizesChecked, setSizesChecked] = useState([]);
  const config = useMemo(
    () => ({
      readonly: false, // all options from https://xdsoft.net/jodit/docs/,
      placeholder: placeholder || "Start typings...",
    }),
    [placeholder]
  );
  const fetchCategories = async () => {
    try {
      const response = await fetch(`${apiUrl}/categories`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${adminToken()}`,
        },
      });

      const result = await response.json();

      // Check if the HTTP request was successful
      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch categories");
      }
      if (result.status === 200 && Array.isArray(result.data)) {
        setCategories(result.data);
      } else {
        toast.error(result.message || "Unexpected response");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error(`Error: ${error.message}`);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await fetch(`${apiUrl}/brands`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${adminToken()}`,
        },
      });

      const result = await response.json();

      // Check if the HTTP request was successful
      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch brands");
      }
      if (result.status === 200 && Array.isArray(result.data)) {
        setBrands(result.data);
      } else {
        toast.error(result.message || "Unexpected response");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error(`Error: ${error.message}`);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const saveProduct = async (data) => {
    const formData = { ...data, description: content, gallery: gallery };
    setLoading(true); // start loading
    try {
      const response = await fetch(`${apiUrl}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${adminToken()}`,
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      console.log("Result:", result);

      if (response.ok && result.status === 200) {
        toast.success(result.message);
        reset();
        setTimeout(() => navigate("/admin/products"), 100);
      } else if (response.status === 400 && result.errors) {
        Object.entries(result.errors).forEach(([field, messages]) => {
          setError(field, {
            type: "server",
            message: messages[0],
          });
        });
      } else {
        toast.error(result.message || "Something went wrong.");
      }
    } catch (error) {
      toast.error("Internal server error. Please try again.");
    } finally {
      setLoading(false); // stop loading regardless of outcome
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    setUploading(true); // disable the button
    try {
      const response = await fetch(`${apiUrl}/temp-images`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${adminToken()}`,
        },
        body: formData,
      });
      const result = await response.json();
      if (response.ok && result.status === 200) {
        gallery.push(result.data.id);
        setGallery(gallery);
        galleryImages.push(result.data.image_url);
        setGalleryImages(galleryImages);
        e.target.value = null; // Reset the file input
      } else {
        toast.error(result.message || "Failed to upload image.");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Error uploading image. Please try again.");
    } finally {
      setUploading(false); // re-enable the button
    }
  };

  const fetchSizes = async () => {
    try {
      const response = await fetch(`${apiUrl}/sizes`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${adminToken()}`,
        },
      });

      const result = await response.json();

      // Check if the HTTP request was successful
      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch sizes");
      }
      if (result.status === 200 && Array.isArray(result.data)) {
        setSizes(result.data);
      } else {
        toast.error(result.message || "Unexpected response");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error(`Error: ${error.message}`);
    }
  };
  useEffect(() => {
    fetchSizes();
  }, []);

  return (
    <Layout>
      <div className="container">
        <div className="row">
          <div className="d-flex justify-content-between mt-5 pb-3">
            <h4 className="h4 pb-0 mb-0">Create Product</h4>
            <Link to="/admin/products" className="btn btn-primary">
              Back
            </Link>
          </div>
          <div className="col-md-3">
            <Sidebar />
          </div>
          <div className="col-md-9">
            <form onSubmit={handleSubmit(saveProduct)}>
              <div className="card-body p-4">
                <div className="mb-3">
                  <label htmlFor="" className="form-label">
                    Title
                  </label>
                  <input
                    {...register("title", {
                      required: "The title field is required.",
                    })}
                    type="text"
                    className={`form-control ${
                      errors.title ? "is-invalid" : ""
                    }`}
                    placeholder="Title"
                  />

                  {errors.title && (
                    <p className="invalid-feedback">{errors.title.message}</p>
                  )}
                </div>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="" className="form-label">
                        Categories
                      </label>
                      <select
                        name=""
                        className={`form-control ${
                          errors.category ? "is-invalid" : ""
                        }`}
                        id=""
                        {...register("category", {
                          required: "The category field is required.",
                        })}
                      >
                        <option value="">Select a Category</option>
                        {categories &&
                          categories.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))}
                      </select>

                      {errors.category && (
                        <p className="invalid-feedback">
                          {errors.category.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="" className="form-label">
                        Brands
                      </label>
                      <select
                        name=""
                        className="form-control"
                        {...register("brand")}
                      >
                        <option value="">Select a Brand</option>
                        {brands &&
                          brands.map((brand) => (
                            <option key={brand.id} value={brand.id}>
                              {brand.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="" className="form-label">
                    Short Description
                  </label>
                  <textarea
                    {...register("short_description")}
                    className="form-control"
                    rows={5}
                  ></textarea>
                </div>
                <div className="mb-3">
                  <label htmlFor="" className="form-label">
                    Description
                  </label>
                  <JoditEditor
                    ref={editor}
                    value={content}
                    config={config}
                    tabIndex={1} // tabIndex of textarea
                    onBlur={(newContent) => setContent(newContent)} // preferred to use only this option to update the content for performance reasons
                  />
                </div>

                <h3 className="py-3  border-bottom mb-3">Pricing</h3>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="" className="form-label">
                        Price
                      </label>
                      <input
                        {...register("price", {
                          required: "The price field is required.",
                        })}
                        type="text"
                        className={`form-control ${
                          errors.price ? "is-invalid" : ""
                        }`}
                        placeholder="Price"
                      />
                      {errors.price && (
                        <p className="invalid-feedback">
                          {errors.price.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="" className="form-label">
                        Discount Price
                      </label>
                      <input
                        {...register("compare_price")}
                        type="text"
                        placeholder="Discounted"
                        className="form-control"
                      />
                    </div>
                  </div>
                  <h3 className="py-3  border-bottom mb-3">Inventory</h3>
                </div>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="">SKU</label>
                      <input
                        {...register("sku", {
                          required: "The SKU field is required.",
                        })}
                        type="text"
                        placeholder="SKU"
                        className={`form-control ${
                          errors.sku ? "is-invalid" : ""
                        }`}
                      />

                      {errors.sku && (
                        <p className="invalid-feedback">{errors.sku.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="" className="form-label">
                        Barcode
                      </label>
                      <input
                        {...register("barcode")}
                        type="text"
                        placeholder="Barcode"
                        className="form-control"
                      />
                    </div>
                  </div>
                </div>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="" className="form-label">
                        QTY
                      </label>
                      <input
                        {...register("qty")}
                        type="text"
                        placeholder="QTY"
                        className="form-control"
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="" className="form-label">
                        Status
                      </label>
                      <select
                        name=""
                        className={`form-control ${
                          errors.status ? "is-invalid" : ""
                        }`}
                        id=""
                        {...register("status", {
                          required: "The status field is required.",
                        })}
                      >
                        <option value="">Select a Status</option>
                        <option value="1">Active</option>
                        <option value="0">In Active</option>
                      </select>

                      {errors.status && (
                        <p className="invalid-feedback">
                          {errors.status.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="" className="form-label">
                    Featured
                  </label>
                  <select
                    name=""
                    className={`form-control ${
                      errors.is_featured ? "is-invalid" : ""
                    }`}
                    id=""
                    {...register("is_featured", {
                      required: "The featured field is required.",
                    })}
                  >
                    <option value="">Select Featured</option>
                    <option value="1">Yes</option>
                    <option value="0">No</option>
                  </select>

                  {errors.status && (
                    <p className="invalid-feedback">
                      {errors.is_featured.message}
                    </p>
                  )}
                </div>

                <h3 className="py-3  border-bottom mb-3">Sizes</h3>
                <div className="mb-3">
                  {sizes &&
                    sizes.map((size) => (
                      <div
                        className="form-check-inline ps-2"
                        key={`psize-${size.id}`}
                      >
                        <input
                          {...register("sizes")}
                          className="form-check-input"
                          type="checkbox"
                          value={size.id}
                          id={`size-${size.id}`}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSizesChecked([...sizesChecked, size.id]);
                            } else {
                              setSizesChecked(
                                sizesChecked.filter((sid) => size.id != sid)
                              );
                            }
                          }}
                        />
                        <label
                          className="form-check-label ms-2"
                          htmlFor={`size-${size.id}`}
                        >
                          {size.name}
                        </label>
                      </div>
                    ))}
                </div>

                <h3 className="py-3  border-bottom mb-3">Gallery</h3>

                <div className="mb-4">
                  <label
                    htmlFor="galleryUpload"
                    className="form-label fw-semibold"
                  >
                    Upload Gallery Images
                  </label>
                  <input
                    onChange={handleFile}
                    type="file"
                    id="galleryUpload"
                    accept="image/*"
                    className="form-control"
                  />
                  <div className="form-text text-muted mt-1">
                    Supported formats: JPG, PNG, JPEG. Max size: 2MB.
                  </div>
                </div>

                {galleryImages && galleryImages.length > 0 && (
                  <div className="mb-4">
                    <div className="row g-3">
                      {galleryImages.map((image, index) => (
                        <div
                          className="col-6 col-md-4 col-lg-3"
                          key={`image-${index}`}
                        >
                          <div className="card h-100 shadow-sm border rounded-3 overflow-hidden">
                            <img
                              src={image}
                              alt={`Gallery ${index}`}
                              className="card-img-top"
                              style={{ height: "180px", objectFit: "cover" }}
                            />
                            <div className="card-body p-2 text-center">
                              <button
                                type="button"
                                className="btn btn-sm btn-danger w-100"
                                onClick={() => {
                                  const updatedGallery = [...gallery];
                                  const updatedGalleryImages = [
                                    ...galleryImages,
                                  ];
                                  updatedGallery.splice(index, 1);
                                  updatedGalleryImages.splice(index, 1);
                                  setGallery(updatedGallery);
                                  setGalleryImages(updatedGalleryImages);
                                }}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary mt-3"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      Creating...
                    </>
                  ) : (
                    "Create"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Create;
