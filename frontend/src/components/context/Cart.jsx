import { Children, createContext, useEffect, useState } from "react";
import { apiUrl } from "../common/http";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
   const [cartData, setCartData] = useState(JSON.parse(localStorage.getItem('cart')) || []);
   const [shippingCost, setShippingCost] = useState(0);
   const addToCart = (product, size = null) => {
      let updateCart = [...cartData];

      //if cart data is empty
      if (cartData.length == 0) {
         updateCart.push({
            id: `${product.id}-${Math.floor(Math.random() * 10000000)}`,
            product_id: product.id,
            size: size,
            title: product.title,
            price: product.price,
            qty: 1,
            image_url: product.image_url
         });
      } else {
         //if product and size combination exists
         if (size != null) {
            const isProductExist = updateCart.find(item => item.product_id == product.id && item.size == size)
            if (isProductExist) {
               updateCart = updateCart.map(item => (item.product_id == product.id && item.size == size) ? { ...item, qty: item.qty + 1 } :
                  item
               )
            }
            //if product and size combination does not exist, add as new item in cart
            else {
               updateCart.push({
                  id: `${product.id}-${Math.floor(Math.random() * 10000000)}`,
                  product_id: product.id,
                  size: size,
                  title: product.title,
                  price: product.price,
                  qty: 1,
                  image_url: product.image_url
               });
            }
         }
         else {
            //When size is null

            const isProductExist = updateCart.find(item => item.product_id == product.id)
            if (isProductExist) {
               //When product found in cart
               updateCart = updateCart.map(item => (item.product_id == product.id) ? { ...item, qty: item.qty + 1 } :
                  item
               )
            }
            //if product does not exist, add as new item in cart
            else {
               updateCart.push({
                  id: `${product.id}-${Math.floor(Math.random() * 10000000)}`,
                  product_id: product.id,
                  size: size,
                  title: product.title,
                  price: product.price,
                  qty: 1,
                  image_url: product.image_url
               });
            }


         }
      }

      setCartData(updateCart)
      localStorage.setItem('cart', JSON.stringify(updateCart))
   }



   const shipping = () => {
     let shippingAmout = 0;
      cartData.map(item => {
         shippingAmout += item.qty * shippingCost;
      })
      console.log(shippingAmout);
      return shippingAmout;
   }

   const subTotal = () => {
      let subtotal = 0;
      cartData.map(item => {
         subtotal += item.qty * item.price;
      })
      return subtotal;
   }
   const grandTotal = () => {
      return subTotal() + shipping();
   }

   const updatedCartItems = (itemId, newQty) => {
      let updatedCart = [...cartData];
      updatedCart = updatedCart.map(item => (item.id == itemId) ? { ...item, qty: newQty } : item)
      setCartData(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
   }

   const deleteCartItem = (itemId) => {

      const newCartData = cartData.filter(item => item.id != itemId);
      setCartData(newCartData);
      localStorage.setItem('cart', JSON.stringify(newCartData));

   }

   const getQty = () => {
      let qty = 0;
     
         cartData.map(item => {
         qty += item.qty;
      });
      
      return qty;
   }


   const clearCart = () => {
  setCartData([]); // empty array in state
  localStorage.removeItem("cart"); // remove from storage
};
   useEffect(() => {

     const fetchShipping= async () => {
         try {
            const response = await fetch(`${apiUrl}/get-shipping`, {
               method: "GET",
               headers: {
                  "Content-Type": "application/json",
                  Accept: "application/json",
               },
            });

            const result = await response.json();

            // Check if the HTTP request was successful
            if (!response.ok) {
               throw new Error(result.message || "Failed to fetch shipping charge");
            }
            if (result.status === 200 && result.data != null) {
               setShippingCost(result.data.shipping_charge)

            } else {

               setShippingCost(0)
            }
         } catch (error) {
            console.log(`Error: ${error.message}`);
         }
      }
      fetchShipping();

   }, []);
   return (
      <CartContext.Provider value={{ addToCart,clearCart ,cartData, grandTotal, subTotal, shipping, updatedCartItems, deleteCartItem, getQty }}>
         {children}
      </CartContext.Provider>
   )
}