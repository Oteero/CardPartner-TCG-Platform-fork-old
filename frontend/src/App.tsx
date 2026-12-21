import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { HomePage } from '@/pages/HomePage';
import { CardsPage } from '@/pages/CardsPage';
import { CardDetailPage } from '@/pages/CardDetailPage';
import { DecksPage } from '@/pages/DecksPage';
import { DeckDetailPage } from '@/pages/DeckDetailPage';
import { ArticlesPage } from '@/pages/ArticlesPage';
import { TcgsPage } from '@/pages/TcgsPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DeckBuilderPage } from '@/pages/DeckBuilderPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SimulatorPage } from '@/pages/SimulatorPage';
import { PackOpenerPage } from '@/pages/PackOpenerPage';

export default function App() {
  return (
    <AuthProvider>
      <AppLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tcgs" element={<TcgsPage />} />
          <Route path="/cartas" element={<CardsPage />} />
          <Route path="/cartas/:id" element={<CardDetailPage />} />
          <Route path="/mazos" element={<DecksPage tipo="comunidad" />} />
          <Route path="/mazos/meta" element={<DecksPage tipo="oficial" />} />
          <Route path="/mazos/:id" element={<DeckDetailPage />} />
          <Route path="/noticias" element={<ArticlesPage tipo="NOTICIA" />} />
          <Route path="/guias" element={<ArticlesPage tipo="GUIA" />} />
          <Route path="/torneos" element={<ArticlesPage tipo="TORNEO" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/deck-builder" element={<DeckBuilderPage />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="/simulador" element={<SimulatorPage />} />
          <Route path="/sobres" element={<PackOpenerPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </AppLayout>
    </AuthProvider>
  );
}
