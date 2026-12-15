import { createContext, useState, useContext, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('karmila_cart');
      const parsed = savedCart ? JSON.parse(savedCart) : [];
      // Filter hanya item valid yang memiliki data product dan packaging lengkap
      return Array.isArray(parsed)
        ? parsed.filter((item) => item?.product?._id && item?.packaging?._id)
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('karmila_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, packaging, quantity = 1) => {
    const maxStock = packaging?.sellableStock ?? product?.totalStock ?? 1;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) =>
          item.product._id === product._id &&
          item.packaging._id === packaging._id
      );

      if (existingIndex > -1) {
        const updatedCart = [...prevCart];
        const newQty = updatedCart[existingIndex].quantity + quantity;
        updatedCart[existingIndex].quantity = Math.min(newQty, maxStock);
        return updatedCart;
      }

      return [
        ...prevCart,
        {
          product,
          packaging,
          quantity: Math.min(quantity, maxStock),
        },
      ];
    });
  };

  const updateQuantity = (productId, packagingId, quantity) => {
    // Dukungan fallback jika dipanggil dengan 2 argumen (productId, quantity)
    if (typeof quantity === 'undefined') {
      const newQty = packagingId;
      if (newQty <= 0) {
        removeFromCart(productId);
        return;
      }
      setCart((prevCart) =>
        prevCart.map((item) => {
          if (item.product._id !== productId) return item;
          const maxStock = item.packaging?.sellableStock ?? item.product?.totalStock ?? 99;
          return { ...item, quantity: Math.min(newQty, maxStock) };
        })
      );
      return;
    }

    if (quantity <= 0) {
      removeFromCart(productId, packagingId);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.product._id === productId && item.packaging._id === packagingId) {
          const maxStock = item.packaging?.sellableStock ?? item.product?.totalStock ?? 99;
          return { ...item, quantity: Math.min(quantity, maxStock) };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId, packagingId) => {
    setCart((prevCart) =>
      prevCart.filter((item) =>
        packagingId
          ? !(item.product._id === productId && item.packaging._id === packagingId)
          : item.product._id !== productId
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('karmila_cart');
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + (item.packaging?.price ?? item.product?.price ?? 0) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);