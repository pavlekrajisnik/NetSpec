import AppLayout from "@/components/layout/app-layout";
import ShopLayout from "@/components/layout/shop-layout";
import ProtectedRoute from "@/components/shared/protected-route";
import CalendarPage from "@/pages/main/calendar";
import CategoryAttributesPage from "@/pages/main/category-attributes";
import CategoriesPage from "@/pages/main/categories";
import ManufacturersPage from "@/pages/main/manufacturers";
import ProductFormPage from "@/pages/main/products/form";
import ProductsPage from "@/pages/main/products";
import EcommercePage from "@/pages/main/dashboard/ecommerce";
import FormElementsPage from "@/pages/main/forms/form-elements";
import { BlankPage, Error404Page } from "@/pages/main/pages";
import ProfilePage from "@/pages/main/profile";
import BasicTablesPage from "@/pages/main/tables/basic-tables";
import { AuthLayout, SignInPage, SignUpPage } from "@/pages/others/auth";
import BarChartPage from "@/pages/others/charts/bar-chart";
import LineChartPage from "@/pages/others/charts/line-chart";
import Alerts from "@/pages/others/ui-elements/alerts";
import Avatars from "@/pages/others/ui-elements/avatars";
import Badges from "@/pages/others/ui-elements/badges";
import Buttons from "@/pages/others/ui-elements/buttons";
import Images from "@/pages/others/ui-elements/images";
import Videos from "@/pages/others/ui-elements/videos";
import CartPage from "@/pages/shop/cart/page";
import CatalogPage from "@/pages/shop/catalog/page";
import ComparePage from "@/pages/shop/compare/page";
import HomePage from "@/pages/shop/home/page";
import ProductPage from "@/pages/shop/product/page";
import ShopProfilePage from "@/pages/shop/profile/page";
import WishlistPage from "@/pages/shop/wishlist/page";
import "flatpickr/dist/flatpickr.css";
import { Route, Routes } from "react-router";

export default function App() {
  return (
    <Routes>
      {/* ===== Prodavnica (korisnička strana) ===== */}
      <Route element={<ShopLayout />}>
        <Route index element={<HomePage />} />
        <Route path="proizvodi" element={<CatalogPage />} />
        <Route path="kategorija/:categorySlug" element={<CatalogPage />} />
        <Route path="products/:slug" element={<ProductPage />} />
        <Route path="wishlist" element={<WishlistPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="compare" element={<ComparePage />} />

        {/* Profil: samo za prijavljene korisnike */}
        <Route element={<ProtectedRoute />}>
          <Route path="profil" element={<ShopProfilePage />} />
        </Route>
      </Route>

      {/* ===== Prijava i registracija ===== */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<SignInPage />} />
        <Route path="/register" element={<SignUpPage />} />
      </Route>

      {/* ===== Admin panel (/admin/...) – samo za administratore ===== */}
      <Route element={<ProtectedRoute requireAdmin />}>
        <Route path="/admin" element={<AppLayout />}>
          <Route index element={<EcommercePage />} />

          {/* TailAdmin primjeri – ostaju dok ne napravimo prave admin stranice */}
          <Route path="categories" element={<CategoriesPage />} />
          <Route
            path="categories/:categoryId/attributes"
            element={<CategoryAttributesPage />}
          />
          <Route path="manufacturers" element={<ManufacturersPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:productId" element={<ProductFormPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="blank" element={<BlankPage />} />
          <Route path="form-elements" element={<FormElementsPage />} />
          <Route path="basic-tables" element={<BasicTablesPage />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="avatars" element={<Avatars />} />
          <Route path="badge" element={<Badges />} />
          <Route path="buttons" element={<Buttons />} />
          <Route path="images" element={<Images />} />
          <Route path="videos" element={<Videos />} />
          <Route path="line-chart" element={<LineChartPage />} />
          <Route path="bar-chart" element={<BarChartPage />} />
        </Route>
      </Route>

      {/* Nepostojeća adresa → 404 */}
      <Route path="*" element={<Error404Page />} />
    </Routes>
  );
}
