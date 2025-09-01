import React from 'react'
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from './common/http';
import Layout from './common/Layout';
const Register = () => {
     const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
      } = useForm();
      const navigate = useNavigate();

        const onSubmit = async (data) => {
          try {
            const response = await fetch(`${apiUrl}/account/register`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(data),
            });
      
            const result = await response.json();
      
            if (result.status === 200) {
               toast.success(result.message)
               navigate("/account/login");
            } else if (result.status == 400 && result.errors) {
              Object.entries(result.errors).forEach(([field, messages]) => {
                setError(field, {
                  type: "server",
                  message: messages[0],
                });
              });
            } else {
              toast.error(result.message || "Registration failed");
            }
          } catch (error) {
            toast.error("Internal server error. Please try again.");
          }
        };
  return (
     <Layout>
            <div className="container d-flex justify-content-center py-2" style={{ width: "100%" }}>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card shadow border-0" id="register">
            <div className="card-body">
              <h3 className="border-bottom pb-3 mb-3">Register</h3>
               
              <div className="row">
                 <div className="mb-3 col-md-6">
                <label className="form-label">Name</label>
                <input
                  {...register("name", {
                    required: "The name field is required",
                  })}
                  type="name"
                  className={`form-control ${errors.name? "is-invalid" : ""}`}
                  placeholder="Name"
                />
                {errors.name && (
                  <p className="invalid-feedback">{errors.name.message}</p>
                )}
              </div>

              <div className="mb-3 col-md-6">
                <label className="form-label">Email</label>
                <input
                  {...register("email", {
                    required: "The email field is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                  type="email"
                  className={`form-control ${errors.email? "is-invalid" : ""}`}
                  placeholder="Email"
                />
                {errors.email && (
                  <p className="invalid-feedback">{errors.email.message}</p>
                )}
              </div>

              </div>

              

              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  {...register("password", {
                    required: "The password field is required.",
                  })}
                  type="password"
                  className={`form-control ${
                    errors.password ? "is-invalid" : ""
                  }`}
                  placeholder="Password"
                />
                {errors.password && (
                  <p className="invalid-feedback">{errors.password.message}</p>
                )}
              </div>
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

              <button type="submit" className="w-100  btn btn-secondary">
                Register
              </button>
              <div className="d-flex justify-content-center pb-3 pt-4">
                Already have a account? &nbsp; <Link to="/account/login">Login</Link>
              </div>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  )
}

export default Register