// Tumhara cart localStorage mein save ho raha hai (CartContext ke zariye)
// Isliye koi API call nahi — sirf price/helper functions hain

// Sale price ya normal price
export const getItemPrice = (item) =>
  item.isOnSale && item.salePrice ? item.salePrice : item.price;

// Ek item ka subtotal
export const getItemSubtotal = (item) =>
  getItemPrice(item) * item.qty;

// Rs. format
export const formatPrice = (amount) =>
  `Rs. ${Number(amount).toLocaleString()}`;
