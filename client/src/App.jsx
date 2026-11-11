/* ===== À DIRE À L'ORAL =====
 * Toutes les routes du site (comme App.js du formateur), avec React Router.
 * AuthProvider et CartProvider entourent tout : chaque page peut lire l'utilisateur connecté et le panier.
 * Layout + Outlet : en-tête et pied de page communs, la page change au milieu.
 * ProtectedRoute et AdminRoute protègent l'AFFICHAGE ; la vraie sécurité est dans l'API.
 * ===== */
//les routes du site (comme App.js du prof)
import {BrowserRouter as Router, Route, Routes} from "react-router-dom";
import {AuthProvider} from "./context/AuthContext";
import {CartProvider} from "./context/CartContext";
import {CLIENT_PATHS} from "./routes/path";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Catalogue from "./pages/Catalogue";
import Room from "./pages/Room";
import Product from "./pages/Product";
import NotFound from "./pages/NotFound";

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <Router>
                    <Routes>
                        <Route element={<Layout/>}>
                            <Route path={CLIENT_PATHS.home} element={<Home/>}/>
                            <Route path={CLIENT_PATHS.catalogue} element={<Catalogue/>}/>
                            <Route path={CLIENT_PATHS.room} element={<Room/>}/>
                            <Route path={CLIENT_PATHS.product} element={<Product/>}/>
                            <Route path="*" element={<NotFound/>}/>
                        </Route>
                    </Routes>
                </Router>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;
