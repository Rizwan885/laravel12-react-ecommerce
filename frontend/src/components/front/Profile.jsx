import React, { useState } from 'react'
import Layout from '../common/Layout'
import { Link, useNavigate } from 'react-router-dom'
import UserSidebar from '../common/UserSidebar'
import { useForm } from 'react-hook-form'
import { apiUrl, userToken } from '../common/http'
import { toast } from 'react-toastify'
import Loader from "../common/Loader";

const Profile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
   const {
      register,
      handleSubmit,
      setError,
      reset,
      formState: { errors },
    } = useForm(
      {
           defaultValues: async () => {
             setLoading(true); // start loading
               try {
                 const response = await fetch(`${apiUrl}/get-profile-details`, {
                   method: "GET",
                   headers: {
                     "Content-Type": "application/json",
                     Accept: "application/json",
                     Authorization: `Bearer ${userToken()}`,
                   },
                 });
           
                 const result = await response.json();
                 // Check if the HTTP request was successful
                 if (!response.ok) {
                   throw new Error(result.message || "Failed to fetch profile details");
                 }
                 if (result.status === 200) {
                    reset({
                    name: result.data.name,
                    email: result.data.email,
                    mobile: result.data.mobile,
                    address: result.data.address,
                    city: result.data.city,
                    state: result.data.state,
                    zip: result.data.zip,
                  });
                 
      
                 } else {
                   toast.error(result.message || "Unexpected response");
                 }
               } catch (error) {
                 toast.error(`Error: ${error.message}`);
               } 
               finally {
      setLoading(false); // stop loading regardless of outcome
    }
      }}
    );

const updateProfile=async (data)=>{
 setLoading(true); // start loading
    try {
      const response = await fetch(`${apiUrl}/update-profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${userToken()}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      console.log("Result:", result);

      if (response.ok && result.status === 200) {
        toast.success(result.message);
         reset({
                    name: result.data.name,
                    email: result.data.email,
                    mobile: result.data.mobile,
                    address: result.data.address,
                    city: result.data.city,
                    state: result.data.state,
                    zip: result.data.zip,
                  });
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
      console.error("Catch error:", error);
      toast.error("Internal server error. Please try again.");
    } finally {
      setLoading(false); // stop loading regardless of outcome
    }
}
  return (
    <Layout>
      <div className="container">
        <div className="row">
          <div className="d-flex justify-content-between mt-5 pb-3">
            <h4 className="h4 pb-0 mb-0">My Account</h4>
          </div>
          <div className="col-md-3">
            <UserSidebar />
          </div>
          <div className="col-md-9">
            {
              loading==true && <Loader/>
            }
            {loading==false &&  
             <form onSubmit={handleSubmit(updateProfile)}>
            <div className="card shadow">
              <div className="card-body p-4">
                <div className="row">
                  <div className="mb-3 col-md-6">
                     <label htmlFor="name" className='form-label'>Name</label>
                     <input
                      {...register("name", {
                        required: "The name field is required.",
                      })}
                     id='name' type="text" 
                      className={`form-control ${
                        errors.name ? "is-invalid" : ""
                      }`}
                     placeholder='Enter Name' />
                       {errors.name && (
                      <p className="invalid-feedback">{errors.name.message}</p>
                    )}
                  </div>
                  <div className="mb-3 col-md-6">
                     <label htmlFor="email" className='form-label'
                     >Email</label>
                     <input 
                     
                     id='email' type="text"
                       {...register("email", {
                    required: "The email field is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                        className={`form-control ${errors.email? "is-invalid" : ""}`}
                     
                      />
                       {errors.email && (
                  <p className="invalid-feedback">{errors.email.message}</p>
                )}
                  </div>
                </div>
                <div className="row">
                  <div className="mb-3 col-md-12">
                     <label htmlFor="address" className='form-label'>Address</label>
                     <textarea 
                     name="address" id="address" placeholder='Address'
                      {...register("address", {
                    required: "The address field is required.",
                  })}
                     className={`form-control ${
                    errors.address ? "is-invalid" : ""
                  }`}
                     ></textarea>
                      {errors.address && (
                  <p className="invalid-feedback">{errors.address.message}</p>
                )}
                  </div>
                </div>

                 <div className="row">
                  <div className="mb-3 col-md-6">
                     <label htmlFor="mobile" className='form-label'>Phone</label>
                     <input
                        {...register("mobile", {
                    required: "The mobile field is required.",
                  })}
                     
                     id='mobile' type="text" 
                     
                     placeholder='Enter Phone'
                     
                      className={`form-control ${
                    errors.mobile ? "is-invalid" : ""
                  }`}
                     />

                      {errors.mobile && (
                  <p className="invalid-feedback">{errors.mobile.message}</p>
                )}
                     
              </div>
                  <div className="mb-3 col-md-6">
                     <label htmlFor="city" className='form-label'>City</label>
                     <input

                       {...register("city", {
                    required: "The city field is required.",
                  })}
                     
                      id='city' type="text" placeholder='Enter City '
                      
                       className={`form-control ${
                    errors.city ? "is-invalid" : ""
                  }`}
                      />
                        {errors.city && (
                  <p className="invalid-feedback">{errors.city.message}</p>
                )}
                  </div>
                </div>
                 <div className="row">
                  <div className="mb-3 col-md-6">
                     <label htmlFor="state" className='form-label'>State</label>
                     <input
                       {...register("state", {
                    required: "The state field is required.",
                  })}
                     
                     
                     id='state' type="text"
                      placeholder='Enter State'
                       className={`form-control ${
                    errors.state ? "is-invalid" : ""
                  }`}
                      />
                        {errors.state && (
                  <p className="invalid-feedback">{errors.state.message}</p>
                )}
                  </div>
                  <div className="mb-3 col-md-6">
                     <label htmlFor="zip" className='form-label'>Zip</label>
                     <input 
                        {...register("zip", {
                    required: "The zip field is required.",
                  })}
                     
                     id='zip' type="text"  placeholder='Enter Zip '
                     
                       className={`form-control ${
                    errors.zip ? "is-invalid" : ""
                  }`}
                     />
                        {errors.zip && (
                  <p className="invalid-feedback">{errors.zip.message}</p>
                )}
                  </div>
                </div>
              </div>
            </div>
            <button className='btn btn-primary mt-4 mb-5'>Update</button>
            </form>
            }
           
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Profile