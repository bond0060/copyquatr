import { BrowserRouter, Route, Routes } from "react-router-dom";
import { WatchlistProvider } from "@/watchlist/WatchlistContext";
import { HomePage } from "@/pages/HomePage";
import { CompanyPage } from "@/pages/CompanyPage";

export default function App() {
  return (
    <WatchlistProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/company/:id" element={<CompanyPage />} />
        </Routes>
      </BrowserRouter>
    </WatchlistProvider>
  );
}
