import { Route, Routes } from "react-router-dom";
import { PageShell } from "./components/layout/PageShell";
import { UploadPage } from "./pages/UploadPage";
import { GalleryPage } from "./pages/GalleryPage";
import { AdminPage } from "./pages/AdminPage";

export default function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminPage />} />
      <Route
        path="/*"
        element={
          <PageShell>
            <Routes>
              <Route path="/" element={<UploadPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
            </Routes>
          </PageShell>
        }
      />
    </Routes>
  );
}
