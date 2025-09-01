import React, { useContext } from 'react'
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import Layout from './common/Layout';
import { AuthContext } from './context/Auth';
import { apiUrl } from './common/http';
const Login = () => {
       const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
      } = useForm();
      const navigate = useNavigate();
     const {login} = useContext(AuthContext);
        const onSubmit = async (data) => {
                 try {
                      const response = await fetch(`${apiUrl}/login`, {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                        },
                        body: JSON.stringify(data),
                      });
                
                      const result = await response.json();
                
                      if (result.status === 200) {
                        const userInfo = {
                          token: result.token,
                          id: result.id,
                          name: result.name,
                        };
                        localStorage.setItem("userInfo", JSON.stringify(userInfo));
                
                        login(userInfo);
                        toast.success(result.message)
                
                        navigate("/account");
                      } else if (result.status === 400 && result.errors) {
                        Object.entries(result.errors).forEach(([field, messages]) => {
                          setError(field, {
                            type: "server",
                            message: messages[0],
                          });
                        });
                      } else {
                        toast.error(result.message || "Login failed");
                      }
                    } catch (error) {
                      toast.error("Internal server error. Please try again.");
                    }
              };
  return (
     <Layout>
            <div className="container d-flex justify-content-center py-5">

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card shadow border-0 login">
            <div className="card-body">
              <h3 className="border-bottom pb-3 mb-3">Login</h3>
              <div className="mb-3">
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

              <button type="submit" className="w-100  btn btn-secondary">
                Login
              </button>
              <div className="d-flex justify-content-center pb-3 pt-4">
                Don't have a account? &nbsp; <Link to="/account/register">Register</Link>
              </div>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  )
}

export default Login