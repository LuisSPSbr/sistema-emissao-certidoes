import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import BrasaoPrefeitura from './BrasaoPrefeitura';
import {
  LayoutDashboard,
  PlusCircle,
  Search,
  Users,
  UserCog,
  FileText,
  Settings,
  LogOut,
  ClipboardPen,
  ShieldUser,
  Landmark
} from 'lucide-react';

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [nomeUsuario, setNomeUsuario] = useState('Usuário');
  const [perfilUsuario, setPerfilUsuario] = useState('padrao');

  useEffect(() => {
    const userObj = localStorage.getItem('@PrefeituraBarao:usuario');

    if (userObj) {
      try {
        const parsedUser = JSON.parse(userObj);
        const nomeCompleto = parsedUser.servidor?.nome || parsedUser.nome;

        if (nomeCompleto) {
          const primeiroNome = nomeCompleto.split(' ')[0];
          setNomeUsuario(primeiroNome);
        }

        if (parsedUser.perfil) {
          setPerfilUsuario(parsedUser.perfil.toLowerCase());
        }
      } catch (e) {
        console.error('Erro ao ler os dados do usuário');
      }
    }
  }, []);

  const letraAvatar = nomeUsuario.charAt(0).toUpperCase();

  const menuItems = [
    { path: '/inicio', label: 'Página Inicial', icon: <LayoutDashboard size={20} />, adminOnly: false },
    { path: '/emissao', label: 'Nova Certidão', icon: <PlusCircle size={20} />, adminOnly: false },
    { path: '/consultar', label: 'Consultar Certidões', icon: <Search size={20} />, adminOnly: false },
    { path: '/requerimento', label: 'Requerimentos', icon: <ClipboardPen size={20} />, adminOnly: false },
    { path: '/requerentes', label: 'Requerentes', icon: <Users size={20} />, adminOnly: false },
    { path: '/usuarios', label: 'Usuários', icon: <UserCog size={20} />, adminOnly: true },
    { path: '/responsaveis', label: 'Responsável Técnico', icon: <ShieldUser size={20} />, adminOnly: true },
    { path: '/modelos', label: 'Modelos', icon: <FileText size={20} />, adminOnly: true },
    { path: '/mandatos', label: 'Mandatos', icon: <Landmark size={20} />, adminOnly: true },
    { path: '/configuracoes', label: 'Configurações', icon: <Settings size={20} />, adminOnly: true },
  ];

  const handleLogout = () => {
    localStorage.removeItem('@PrefeituraBarao:usuario');
    localStorage.removeItem('@PrefeituraBarao:token');
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' }}>

      <aside style={{ width: '260px', backgroundColor: '#1e293b', color: '#cbd5e1', display: 'flex', flexDirection: 'column' }}>

        <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid #334155', minHeight: '80px', boxSizing: 'border-box' }}>
          <BrasaoPrefeitura tamanho={48} fundoEscuro={true} />
          <div>
            <h1 style={{ margin: 0, fontSize: '18px', color: '#fff', fontWeight: 'bold', letterSpacing: '1px' }}>CERTIDÕES</h1>
            <span style={{ fontSize: '12px', color: '#94a3b8' }}>Portal Administrativo</span>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '20px 0', display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
          {menuItems
            .filter(item => !item.adminOnly || perfilUsuario === 'admin')
            .map((item) => {
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 24px',
                    textDecoration: 'none',
                    color: isActive ? '#fff' : '#cbd5e1',
                    backgroundColor: isActive ? '#334155' : 'transparent',
                    borderLeft: isActive ? '4px solid #3b82f6' : '4px solid transparent',
                    transition: 'all 0.2s ease-in-out'
                  }}
                >
                  {item.icon}
                  <span style={{ fontWeight: isActive ? '600' : '400' }}>{item.label}</span>
                </Link>
              );
            })}
        </nav>
      </aside>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        <header style={{ height: '70px', backgroundColor: '#fff', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px' }}>

          <div style={{ color: '#64748b', fontSize: '14px' }}>
            Sistema de Emissão <span style={{ margin: '0 8px' }}>/</span>
            <span style={{ color: '#0f172a', fontWeight: '600', textTransform: 'capitalize' }}>
              {location.pathname.replace('/', '') || 'Visão Geral'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{ color: '#0f172a', fontWeight: '500', fontSize: '14px' }}>Olá, {nomeUsuario}</span>
                <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '600' }}>
                  {perfilUsuario === 'admin' ? 'Administrador' : 'Padrão'}
                </span>
              </div>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: perfilUsuario === 'admin' ? '#3b82f6' : '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold' }}>
                {letraAvatar}
              </div>
            </div>

            <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', border: '1px solid #ef4444', backgroundColor: 'transparent', color: '#ef4444', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s' }}>
              <LogOut size={16} />
              Sair
            </button>
          </div>
        </header>

        <div style={{ flex: 1, padding: '30px', overflowY: 'auto', backgroundColor: '#f8fafc' }}>
          <Outlet />
        </div>

      </main>
    </div>
  );
}