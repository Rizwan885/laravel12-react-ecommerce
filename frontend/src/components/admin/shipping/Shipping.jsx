import React, { useState } from 'react'
import Layout from '../../common/Layout'
import Sidebar from '../../common/Sidebar'
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { adminToken, apiUrl } from '../../common/http';
import { toast } from 'react-toastify';

const Shipping = () => {
      const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm(
    {
         defaultValues: async () => {
             try {
               const response = await fetch(`${apiUrl}/shippings`, {
                 method: "GET",
                 headers: {
                   "Content-Type": "application/json",
                   Accept: "application/json",
                   Authorization: `Bearer ${adminToken()}`,
                 },
               });
         
               const result = await response.json();
               console.log(result)
               
               // Check if the HTTP request was successful
               if (!response.ok) {
                 throw new Error(result.message || "Failed to fetch shipping charge");
               }
               if (result.status === 200 && result.data != null) {
                 reset({
                  shipping_charge: result.data.shipping_charge
                });
    
               } 
             } catch (error) {
               toast.error(`Error: ${error.message}`);
             } 
            }
        }
  );

  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const saveShipping = async (data) => {
    setLoading(true); // start loading
    try {
      const response = await fetch(`${apiUrl}/shippings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${adminToken()}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      console.log("Result:", result);

      if (response.ok && result.status === 200) {
        toast.success(result.message);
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
      console.error("🔥 Catch error:", error);
      toast.error("Internal server error. Please try again.");
    } finally {
      setLoading(false); // stop loading regardless of outcome
    }
  };

  return (
      <Layout>
      <div className="container">
        <div className="row">
          <div className="d-flex justify-content-between mt-5 pb-3">
            <h4 className="h4 pb-0 mb-0">Shipping</h4>
            <Link to="/admin/categories" className="btn btn-primary">
              Back
            </Link>
          </div>
          <div className="col-md-3">
            <Sidebar />
          </div>
          <div className="col-md-9">
            <div className="card shadow">
              <form onSubmit={handleSubmit(saveShipping)}>
                <div className="card-body p-4">
                  <div className="mb-3">
                    <label htmlFor="" className="form-label">
                      Shipping Charge
                    </label>
                    <input
                      {...register("shipping_charge", {
                        required: "The shipping charge field is required.",
                      })}
                      type="text"
                      className={`form-control ${
                        errors.shipping_charge ? "is-invalid" : ""
                      }`}
                      placeholder="Shipping Charge"
                    />

                    {errors.shipping_charge && (
                      <p className="invalid-feedback">{errors.shipping_charge.message}</p>
                    )}
                  </div>
                 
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
      </div>
    </Layout>
  )
}

export default Shipping