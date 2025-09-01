import React, { useState } from 'react'
import Sidebar from '../../common/Sidebar'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../common/Layout'
import { toast } from 'react-toastify'
import { adminToken, apiUrl } from '../../common/http'
import { useForm } from 'react-hook-form'

const Edit = () => {
    
    const params= useParams();
    const [category,setCategory]=useState();
    const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = 
  useForm(
    {
     defaultValues: async () => {
         try {
           const response = await fetch(`${apiUrl}/categories/${params.id}`, {
             method: "GET",
             headers: {
               "Content-Type": "application/json",
               Accept: "application/json",
               Authorization: `Bearer ${adminToken()}`,
             },
           });
     
           const result = await response.json();
            reset({
              name: result.data.name,
              status: result.data.status
            });
           // Check if the HTTP request was successful
           if (!response.ok) {
             throw new Error(result.message || "Failed to fetch category");
           }
           if (result.status === 200) {
             setCategory(result.data);

           } else {
             toast.error(result.message || "Unexpected response");
           }
         } catch (error) {
           toast.error(`Error: ${error.message}`);
         } 
        }})


  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const saveCategory = async (data) => {
    setLoading(true); // start loading
    try {
      const response = await fetch(`${apiUrl}/categories/${params.id}`, {
        method: "PUT",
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
        reset();
        setTimeout(() => navigate("/admin/categories"), 100);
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
            <h4 className="h4 pb-0 mb-0">Edit Category</h4>
            <Link to="/admin/categories" className="btn btn-primary">
              Back
            </Link>
          </div>
          <div className="col-md-3">
            <Sidebar />
          </div>
          <div className="col-md-9">
            <div className="card shadow">
 <form onSubmit={handleSubmit(saveCategory)}>
                <div className="card-body p-4">
                  <div className="mb-3">
                    <label htmlFor="" className="form-label">
                      Name
                    </label>
                    <input
                      {...register("name", {
                        required: "The name field is required.",
                      })}
                      type="text"
                      className={`form-control ${
                        errors.name ? "is-invalid" : ""
                      }`}
                      placeholder="Name"
                    />

                    {errors.name && (
                      <p className="invalid-feedback">{errors.name.message}</p>
                    )}
                  </div>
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
                        Updatig...
                      </>
                    ) : (
                      "Update"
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

export default Edit