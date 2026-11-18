/*
 * Toutes les pages du site et leur adresse, avec React Router.
 * AuthProvider et CartProvider entourent tout : chaque page sait qui est connecté et ce qu’il y a dans le panier.
 * Les pages du compte passent par ProtectedRoute, et l’administration par AdminRoute.
 *
 * In English: Declares every page and its URL, wrapped in the auth and cart providers.
 */
//les routes du site
import {lazy, Suspense} from "react";
import {BrowserRouter as Router, Route, Routes} from "react-router-dom";
import {AuthProvider} from "./context/AuthContext";
import {CartProvider} from "./context/CartContext";
import {CLIENT_PATHS} from "./routes/path";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Home from "./pages/Home";
import Catalogue from "./pages/Catalogue";
import Room from "./pages/Room";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

//pages chargées seulement quand on les ouvre (React.lazy) : le visiteur ne télécharge pas l'administration,
//le compte ou les pages légales pour voir l'accueil. Vite en fait des fichiers séparés au moment de la construction.
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const ConfirmEmail = lazy(() => import("./pages/ConfirmEmail"));
const MyOrders = lazy(() => import("./pages/MyOrders"));
const Admin = lazy(() => import("./pages/Admin"));
const LegalNotice = lazy(() => import("./pages/Legal").then((m) => ({default: m.LegalNotice})));
const Privacy = lazy(() => import("./pages/Legal").then((m) => ({default: m.Privacy})));
const Terms = lazy(() => import("./pages/Legal").then((m) => ({default: m.Terms})));

// Le composant racine : il range tout le site dans les « fournisseurs » de données partagées
// (AuthProvider = qui est connecté, CartProvider = le panier), puis déclare chaque adresse et la page qu'elle affiche.
// Layout entoure toutes les pages (en-tête, pied de page) ; ProtectedRoute et AdminRoute gardent les pages privées.
function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <Router>
                    {/*le temps qu'une page chargée à la demande arrive : un simple « Chargement… »*/}
                    <Suspense fallback={<p className="state">Chargement…</p>}>
                    <Routes>
                        <Route element={<Layout/>}>
                            <Route path={CLIENT_PATHS.home} element={<Home/>}/>
                            <Route path={CLIENT_PATHS.catalogue} element={<Catalogue/>}/>
                            <Route path={CLIENT_PATHS.room} element={<Room/>}/>
                            <Route path={CLIENT_PATHS.product} element={<Product/>}/>
                            <Route path={CLIENT_PATHS.cart} element={<Cart/>}/>
                            <Route path={CLIENT_PATHS.login} element={<Login/>}/>
                            <Route path={CLIENT_PATHS.register} element={<Register/>}/>
                            <Route path={CLIENT_PATHS.confirmEmail} element={<ConfirmEmail/>}/>
                            <Route path={CLIENT_PATHS.orderSuccess}
                                   element={<ProtectedRoute><OrderSuccess/></ProtectedRoute>}/>
                            <Route path={CLIENT_PATHS.myOrders}
                                   element={<ProtectedRoute><MyOrders/></ProtectedRoute>}/>
                            <Route path={CLIENT_PATHS.admin}
                                   element={<AdminRoute><Admin/></AdminRoute>}/>
                            <Route path={CLIENT_PATHS.legal} element={<LegalNotice/>}/>
                            <Route path={CLIENT_PATHS.privacy} element={<Privacy/>}/>
                            <Route path={CLIENT_PATHS.terms} element={<Terms/>}/>
                            <Route path="*" element={<NotFound/>}/>
                        </Route>
                    </Routes>
                    </Suspense>
                </Router>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;

/* En résumé : une seule carte de toutes les pages, avec les accès protégés au même endroit. */
