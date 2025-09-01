import React, { useContext, useState } from "react";
import Layout from "../common/Layout";
import { useForm } from "react-hook-form";
import { apiUrl } from "../common/http";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { AdminAuthContext } from "../context/AdminAuth";

const Login = () => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();
  const {login}=useContext(AdminAuthContext);

  const onSubmit = async (data) => {
    try {
      const response = await fetch(`${apiUrl}/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.status === 200) {
        const adminInfo = {
          token: result.token,
          id: result.id,
          name: result.name,
        };
        localStorage.setItem("adminInfo", JSON.stringify(adminInfo));

        login(adminInfo);
         toast.success(result.message)
        navigate("/admin/dashboard");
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
              <h3 className="mb-3">Admin Login</h3>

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
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default Login;
