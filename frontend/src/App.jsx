import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { NotificacaoProvider } from './contexts/NotificacaoContext';
import PaginaProtegida from './components/PaginaProtegida';
import Layout from './components/Layout';
import Login from './pages/Login';
import CadastroUsuario from './pages/CadastroUsuario';
import Dashboard from './pages/Dashboard';
import CadastroModelo from './pages/CadastroModelo';
import CadastroRequerente from './pages/CadastroRequerente';
import EmissaoCertidao from './pages/EmissaoCertidao';
import ConsultarCertidoes from './pages/ConsultarCertidoes';
import Usuarios from './pages/Usuarios';
import EditarUsuario from './pages/EditarUsuario';
import Requerentes from './pages/Requerentes';
import ResponsaveisTecnicos from './pages/ResponsaveisTecnicos';
import CadastroResponsavel from './pages/CadastroResponsavel';
import Modelos from './pages/Modelos';
import Configuracoes from './pages/Configuracoes';
import Mandatos from './pages/Mandatos';
import Requerimentos from './pages/Requerimentos';
import RecuperarSenha from './pages/RecuperarSenha';
import RedefinirSenha from './pages/RedefinirSenha';
import SolicitarCadastro from './pages/SolicitarCadastro';
import Home from './pages/Home';

export default function App() {
  return (
  <NotificacaoProvider>
   <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/esqueci-senha" element={<RecuperarSenha />} />
        <Route path="/nova-senha" element={<RedefinirSenha />} />
        <Route path="/solicitar-cadastro" element={<SolicitarCadastro />} />

        <Route element={<PaginaProtegida />}>
          <Route element={<Layout />}>
            <Route path="/inicio" element={<Dashboard />} />
            <Route path="/emissao" element={<EmissaoCertidao />} />
            <Route path="/consultar" element={<ConsultarCertidoes />} />
            <Route path="/requerimento" element={<Requerimentos />} />
            
            <Route path="/requerentes" element={<Requerentes />} />
            <Route path="/requerentes/novo" element={<CadastroRequerente />} />
            <Route path="/requerentes/editar/:id" element={<CadastroRequerente />} />
          </Route>
        </Route>

        <Route element={<PaginaProtegida exigeAdmin={true} />}>
          <Route element={<Layout />}>
            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/usuarios/novo" element={<CadastroUsuario />} />
            <Route path="/usuarios/editar/:id" element={<EditarUsuario />} />
            
            <Route path="/responsaveis" element={<ResponsaveisTecnicos />} />
            <Route path="/responsaveis/novo" element={<CadastroResponsavel />} />
            <Route path="/responsaveis/editar/:id" element={<CadastroResponsavel />} />
            
            <Route path="/modelos" element={<Modelos />} />
            <Route path="/modelos/novo" element={<CadastroModelo />} />
            <Route path="/modelos/editar/:id" element={<CadastroModelo />} />
            
            <Route path="/mandatos" element={<Mandatos />} />
            <Route path="/configuracoes" element={<Configuracoes />} />
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  </NotificacaoProvider> 
  );
}