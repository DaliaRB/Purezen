/* ===== À DIRE À L'ORAL =====
 * Le panier, gardé dans le navigateur (localStorage) : il n'y a pas de table panier dans la base (choix de Merise).
 * Quantité limitée au stock et à 10.
 * Le prix affiché n'est qu'une indication : à la commande, seuls l'id et la quantité partent, l'API relit les prix.
 * ===== */
//le panier : gardé dans le navigateur (localStorage), il n'y a pas de table panier dans la base
// seuls l'id et la quantité partiront vers l'API : le prix affiché ici n'est qu'une indication
import {createContext, useCallback, useContext, useEffect, useState} from "react";

const CartContext = createContext();
const STORAGE_KEY = "purezen-cart";

const readCart = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
};

export const CartProvider = ({children}) => {
    const [items, setItems] = useState(readCart);

    //à chaque changement, on enregistre le panier
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }, [items]);

    const addToCart = (product, quantity = 1) => {
        setItems((current) => {
            const existing = current.find((i) => i.product_id === product.product_id);
            if (existing) {
                return current.map((i) => i.product_id === product.product_id
                    ? {...i, quantity: Math.min(i.quantity + quantity, product.stock, 10)}
                    : i);
            }
            return [...current, {
                product_id: product.product_id,
                name: product.name,
                price: Number(product.price),
                image_url: product.image_url,
                image_alt: product.image_alt,
                stock: product.stock,
                quantity: Math.min(quantity, product.stock, 10),
            }];
        });
    };

    const updateQuantity = (productId, quantity) => {
        setItems((current) => current.map((i) => i.product_id === productId
            ? {...i, quantity: Math.max(1, Math.min(quantity, i.stock, 10))}
            : i));
    };

    const removeFromCart = (productId) => {
        setItems((current) => current.filter((i) => i.product_id !== productId));
    };

    //useCallback : la même fonction à chaque rendu, utilisable sans risque dans un useEffect
    const clearCart = useCallback(() => setItems([]), []);

    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    return (
        <CartContext.Provider value={{items, addToCart, updateQuantity, removeFromCart, clearCart, count, total}}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);

